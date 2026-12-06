// Public read queries. Shared by the REST API (/v1) and the MCP tools (/mcp).
// Only `published` rows are ever returned here.

import {
  type Env, PILLARS, ARTICLE_KINDS, bad, chunks, entityUrl, articleUrl, topicUrl, regionUrl,
  ftsQuery, parseJson, placeholders,
} from './lib';

type Row = Record<string, unknown>;

const CARD_COLUMNS = `
  e.id, e.slug, e.pillar, e.subtype, e.name, e.local_name, e.summary, e.locality, e.website, e.image_url,
  e.evidence, e.is_sample, e.featured, e.updated_at,
  c.slug AS country_slug, c.name AS country_name, r.slug AS region_slug, r.name AS region_name`;
const CARD_FROM = `entities e LEFT JOIN regions c ON c.id = e.country_id LEFT JOIN regions r ON r.id = e.region_id`;

export function entityCard(env: Env, r: Row) {
  return {
    id: r.id as string,
    slug: r.slug as string,
    pillar: r.pillar as string,
    subtype: (r.subtype as string) ?? null,
    name: r.name as string,
    local_name: (r.local_name as string) ?? null,
    summary: (r.summary as string) ?? null,
    country: r.country_slug ? { slug: r.country_slug as string, name: r.country_name as string } : null,
    region: r.region_slug ? { slug: r.region_slug as string, name: r.region_name as string } : null,
    locality: (r.locality as string) ?? null,
    website: (r.website as string) ?? null,
    image_url: (r.image_url as string) ?? null,
    evidence: r.evidence as string,
    is_sample: !!r.is_sample,
    updated_at: r.updated_at as string,
    url: entityUrl(env, r.pillar as string, r.slug as string),
  };
}
export type EntityCard = ReturnType<typeof entityCard>;

// Search ---------------------------------------------------------------------------------

export interface SearchParams {
  q?: string;
  pillar?: string;
  country?: string;
  topic?: string;
  limit?: number;
  offset?: number;
  /** Extra SQL condition on `e` (trusted, built in code only) and its params. */
  extraWhere?: string;
  extraParams?: unknown[];
}

export async function searchEntities(env: Env, p: SearchParams) {
  if (p.pillar && !(PILLARS as readonly string[]).includes(p.pillar)) {
    throw bad('invalid_pillar', `pillar must be one of: ${PILLARS.join(', ')}`);
  }
  const limit = p.limit ?? 20;
  const offset = p.offset ?? 0;
  const run = async (match: string | null) => {
    const where: string[] = [`e.status = 'published'`];
    const params: unknown[] = [];
    let from = CARD_FROM;
    let rank = `0`;
    if (match) {
      from = `entities_fts JOIN entities e ON e.id = entities_fts.entity_id
        LEFT JOIN regions c ON c.id = e.country_id LEFT JOIN regions r ON r.id = e.region_id`;
      where.push(`entities_fts MATCH ?`);
      params.push(match);
      // Column weights: entity_id, name, local_name, aliases, summary, description.
      rank = `bm25(entities_fts, 0.0, 10.0, 8.0, 8.0, 3.0, 1.0)`;
    }
    if (p.pillar) {
      where.push(`e.pillar = ?`);
      params.push(p.pillar);
    }
    if (p.country) {
      where.push(`(c.slug = ? OR c.iso_code = ?)`);
      params.push(p.country.toLowerCase(), p.country.toUpperCase());
    }
    if (p.topic) {
      // A topic also matches its child topics.
      where.push(`EXISTS (SELECT 1 FROM entity_topics et JOIN topics t ON t.id = et.topic_id
        LEFT JOIN topics tp ON tp.id = t.parent_id WHERE et.entity_id = e.id AND (t.slug = ? OR tp.slug = ?))`);
      params.push(p.topic, p.topic);
    }
    if (p.extraWhere) {
      where.push(p.extraWhere);
      params.push(...(p.extraParams ?? []));
    }
    const sql = `SELECT ${CARD_COLUMNS}, ${rank} AS rank FROM ${from} WHERE ${where.join(' AND ')}
      ORDER BY ${match ? 'rank, ' : ''}e.featured DESC, e.updated_at DESC LIMIT ? OFFSET ?`;
    const { results } = await env.DB.prepare(sql).bind(...params, limit, offset).all<Row>();
    return results.map((r) => ({ ...entityCard(env, r), ...(match ? { score: -(r.rank as number) } : {}) }));
  };

  const q = p.q?.trim();
  if (!q) return { query: null, results: await run(null) };
  const strict = ftsQuery(q, 'and');
  if (!strict) return { query: q, results: await run(null) };
  let results = await run(strict);
  let mode = 'all_words';
  if (!results.length && /\s/.test(q)) {
    // Nothing matched every word: fall back to any word, still ranked by bm25.
    results = await run(ftsQuery(q, 'or'));
    mode = 'any_word';
  }
  return { query: q, match: mode, results };
}

// One entity -------------------------------------------------------------------------------

async function resolveEntityId(env: Env, idOrSlug: string): Promise<string | null> {
  const row = await env.DB.prepare(
    `SELECT id FROM entities WHERE (id = ?1 OR slug = ?1) AND status = 'published'
     UNION ALL
     SELECT e.id FROM entity_aliases a JOIN entities e ON e.id = a.entity_id
       WHERE a.alias = ?1 AND a.kind = 'slug' AND e.status = 'published'
     LIMIT 1`,
  ).bind(idOrSlug).first<{ id: string }>();
  return row?.id ?? null;
}

export async function getEntity(env: Env, idOrSlug: string) {
  const id = await resolveEntityId(env, idOrSlug);
  if (!id) return null;
  const db = env.DB;
  const linkCols = `l.id, l.relation, l.note, l.documented, l.confidence, s.url AS source_url,
    o.id AS o_id, o.slug AS o_slug, o.name AS o_name, o.pillar AS o_pillar, o.subtype AS o_subtype`;
  const [main, aliases, topics, sources, facts, out, inn] = await db.batch<Row>([
    db.prepare(`SELECT ${CARD_COLUMNS}, e.description, e.lat, e.lng, e.attrs, e.confidence, e.created_at, e.checked_at
      FROM ${CARD_FROM} WHERE e.id = ?`).bind(id),
    db.prepare(`SELECT alias, kind FROM entity_aliases WHERE entity_id = ? ORDER BY kind, alias`).bind(id),
    db.prepare(`SELECT t.id, t.slug, t.name FROM entity_topics et JOIN topics t ON t.id = et.topic_id
      WHERE et.entity_id = ? ORDER BY t.name`).bind(id),
    db.prepare(`SELECT s.id, s.url, s.title, s.publisher, s.kind, s.published_at, s.retrieved_at, es.quote
      FROM entity_sources es JOIN sources s ON s.id = es.source_id WHERE es.entity_id = ? ORDER BY s.published_at DESC`).bind(id),
    db.prepare(`SELECT f.id, f.key, f.value, f.unit, f.year, s.url AS source_url FROM facts f
      LEFT JOIN sources s ON s.id = f.source_id WHERE f.entity_id = ? ORDER BY f.key, f.year DESC`).bind(id),
    db.prepare(`SELECT ${linkCols} FROM links l JOIN entities o ON o.id = l.to_id LEFT JOIN sources s ON s.id = l.source_id
      WHERE l.from_id = ? AND o.status = 'published' ORDER BY l.relation, o.name`).bind(id),
    db.prepare(`SELECT ${linkCols} FROM links l JOIN entities o ON o.id = l.from_id LEFT JOIN sources s ON s.id = l.source_id
      WHERE l.to_id = ? AND o.status = 'published' ORDER BY l.relation, o.name`).bind(id),
  ]);
  const r = main.results[0];
  if (!r) return null;
  const link = (direction: 'out' | 'in') => (l: Row) => ({
    id: l.id,
    direction,
    relation: l.relation,
    note: l.note ?? null,
    documented: !!l.documented,
    confidence: l.confidence ?? null,
    source_url: l.source_url ?? null,
    entity: {
      id: l.o_id, slug: l.o_slug, name: l.o_name, pillar: l.o_pillar, subtype: l.o_subtype ?? null,
      url: entityUrl(env, l.o_pillar as string, l.o_slug as string),
    },
  });
  return {
    ...entityCard(env, r),
    description: r.description ?? null,
    lat: r.lat ?? null,
    lng: r.lng ?? null,
    attrs: parseJson(r.attrs as string, {}),
    confidence: r.confidence ?? null,
    created_at: r.created_at,
    checked_at: r.checked_at ?? null,
    aliases: aliases.results,
    topics: topics.results.map((t) => ({ ...t, url: topicUrl(env, t.slug as string) })),
    sources: sources.results,
    facts: facts.results,
    links: [...out.results.map(link('out')), ...inn.results.map(link('in'))],
  };
}

// Graph ------------------------------------------------------------------------------------

const GRAPH_MAX_NODES = 150;

export async function getGraph(env: Env, idOrSlug: string, depth: 1 | 2) {
  const rootId = await resolveEntityId(env, idOrSlug);
  if (!rootId) return null;
  const depthOf = new Map<string, number>([[rootId, 0]]);
  const edges = new Map<string, Row>();
  let frontier = [rootId];
  for (let d = 1; d <= depth && frontier.length; d++) {
    const next: string[] = [];
    for (const part of chunks(frontier, 45)) {
      const ph = placeholders(part.length);
      const { results } = await env.DB.prepare(
        `SELECT l.id, l.from_id, l.to_id, l.relation, l.note, l.documented FROM links l
         JOIN entities a ON a.id = l.from_id AND a.status = 'published'
         JOIN entities b ON b.id = l.to_id AND b.status = 'published'
         WHERE l.from_id IN (${ph}) OR l.to_id IN (${ph}) LIMIT 1000`,
      ).bind(...part, ...part).all<Row>();
      for (const l of results) {
        edges.set(l.id as string, l);
        for (const end of [l.from_id as string, l.to_id as string]) {
          if (!depthOf.has(end) && depthOf.size < GRAPH_MAX_NODES) {
            depthOf.set(end, d);
            next.push(end);
          }
        }
      }
    }
    frontier = next;
  }
  const ids = [...depthOf.keys()];
  const nodes: (EntityCard & { depth: number })[] = [];
  for (const part of chunks(ids)) {
    const { results } = await env.DB.prepare(`SELECT ${CARD_COLUMNS} FROM ${CARD_FROM} WHERE e.id IN (${placeholders(part.length)})`)
      .bind(...part).all<Row>();
    for (const r of results) nodes.push({ ...entityCard(env, r), depth: depthOf.get(r.id as string)! });
  }
  nodes.sort((a, b) => a.depth - b.depth || a.name.localeCompare(b.name));
  return {
    root: rootId,
    depth,
    truncated: depthOf.size >= GRAPH_MAX_NODES,
    nodes,
    edges: [...edges.values()]
      .filter((l) => depthOf.has(l.from_id as string) && depthOf.has(l.to_id as string))
      .map((l) => ({ id: l.id, from: l.from_id, to: l.to_id, relation: l.relation, note: l.note ?? null, documented: !!l.documented })),
  };
}

// Articles ---------------------------------------------------------------------------------

function articleCard(env: Env, r: Row) {
  return {
    id: r.id as string,
    slug: r.slug as string,
    kind: r.kind as string,
    title: r.title as string,
    summary: (r.summary as string) ?? null,
    region: r.region_slug ? { slug: r.region_slug as string, name: r.region_name as string } : null,
    author: r.author as string,
    published_at: (r.published_at as string) ?? null,
    updated_at: r.updated_at as string,
    url: articleUrl(env, r.slug as string),
  };
}
const ARTICLE_COLS = `a.id, a.slug, a.kind, a.title, a.summary, a.author, a.published_at, a.updated_at,
  r.slug AS region_slug, r.name AS region_name`;

export async function listArticles(env: Env, p: { kind?: string; topic?: string; q?: string; limit?: number; offset?: number }) {
  if (p.kind && !(ARTICLE_KINDS as readonly string[]).includes(p.kind)) {
    throw bad('invalid_kind', `kind must be one of: ${ARTICLE_KINDS.join(', ')}`);
  }
  const where = [`a.status = 'published'`];
  const params: unknown[] = [];
  if (p.kind) {
    where.push(`a.kind = ?`);
    params.push(p.kind);
  }
  if (p.topic) {
    where.push(`EXISTS (SELECT 1 FROM article_topics at JOIN topics t ON t.id = at.topic_id WHERE at.article_id = a.id AND t.slug = ?)`);
    params.push(p.topic);
  }
  const match = p.q ? ftsQuery(p.q, 'or') : null;
  if (match) {
    where.push(`a.id IN (SELECT article_id FROM articles_fts WHERE articles_fts MATCH ?)`);
    params.push(match);
  }
  const { results } = await env.DB.prepare(
    `SELECT ${ARTICLE_COLS} FROM articles a LEFT JOIN regions r ON r.id = a.region_id WHERE ${where.join(' AND ')}
     ORDER BY coalesce(a.published_at, a.updated_at) DESC LIMIT ? OFFSET ?`,
  ).bind(...params, p.limit ?? 20, p.offset ?? 0).all<Row>();
  return results.map((r) => articleCard(env, r));
}

export async function getArticle(env: Env, slugOrId: string) {
  const db = env.DB;
  const r = await db.prepare(
    `SELECT ${ARTICLE_COLS}, a.body_md FROM articles a LEFT JOIN regions r ON r.id = a.region_id
     WHERE (a.slug = ?1 OR a.id = ?1) AND a.status = 'published'`,
  ).bind(slugOrId).first<Row>();
  if (!r) return null;
  const [ents, topics, sources] = await db.batch<Row>([
    db.prepare(`SELECT ${CARD_COLUMNS} FROM article_entities ae JOIN entities e ON e.id = ae.entity_id
      LEFT JOIN regions c ON c.id = e.country_id LEFT JOIN regions r ON r.id = e.region_id
      WHERE ae.article_id = ? AND e.status = 'published' ORDER BY e.name`).bind(r.id),
    db.prepare(`SELECT t.id, t.slug, t.name FROM article_topics at JOIN topics t ON t.id = at.topic_id WHERE at.article_id = ?`).bind(r.id),
    db.prepare(`SELECT s.id, s.url, s.title, s.publisher, s.kind, s.published_at FROM article_sources ars
      JOIN sources s ON s.id = ars.source_id WHERE ars.article_id = ?`).bind(r.id),
  ]);
  return {
    ...articleCard(env, r),
    body_md: r.body_md as string,
    entities: ents.results.map((e) => entityCard(env, e)),
    topics: topics.results.map((t) => ({ ...t, url: topicUrl(env, t.slug as string) })),
    sources: sources.results,
  };
}

// Taxonomies and stats ------------------------------------------------------------------------

export async function listTopics(env: Env) {
  const { results } = await env.DB.prepare(
    `SELECT t.id, t.slug, t.name, t.description, t.parent_id, p.slug AS parent_slug,
       (SELECT count(*) FROM entity_topics et JOIN entities e ON e.id = et.entity_id
         WHERE et.topic_id = t.id AND e.status = 'published') AS entity_count
     FROM topics t LEFT JOIN topics p ON p.id = t.parent_id ORDER BY t.name`,
  ).all<Row>();
  return results.map((t) => ({ ...t, url: topicUrl(env, t.slug as string) }));
}

export async function listRegions(env: Env, kind?: string) {
  const { results } = await env.DB.prepare(
    `SELECT g.id, g.slug, g.name, g.kind, g.iso_code, g.lat, g.lng, g.parent_id, p.slug AS parent_slug,
       (SELECT count(*) FROM entities e WHERE (e.country_id = g.id OR e.region_id = g.id) AND e.status = 'published') AS entity_count
     FROM regions g LEFT JOIN regions p ON p.id = g.parent_id
     WHERE (?1 IS NULL OR g.kind = ?1) ORDER BY g.kind, g.name`,
  ).bind(kind ?? null).all<Row>();
  return results.map((g) => ({ ...g, url: regionUrl(env, g.slug as string) }));
}

export async function getStats(env: Env) {
  const db = env.DB;
  const [pillars, totals, lastRun] = await db.batch<Row>([
    db.prepare(`SELECT pillar, count(*) AS n FROM entities WHERE status = 'published' GROUP BY pillar`),
    db.prepare(`SELECT
      (SELECT count(*) FROM entities WHERE status = 'published') AS entities,
      (SELECT count(*) FROM links l JOIN entities a ON a.id = l.from_id AND a.status = 'published'
         JOIN entities b ON b.id = l.to_id AND b.status = 'published') AS links,
      (SELECT count(*) FROM sources) AS sources,
      (SELECT count(*) FROM facts) AS facts,
      (SELECT count(*) FROM articles WHERE status = 'published') AS articles,
      (SELECT count(*) FROM topics) AS topics,
      (SELECT count(DISTINCT country_id) FROM entities WHERE status = 'published' AND country_id IS NOT NULL) AS countries,
      (SELECT max(updated_at) FROM entities WHERE status = 'published') AS last_updated`),
    db.prepare(`SELECT id, kind, started_at, finished_at FROM runs WHERE finished_at IS NOT NULL ORDER BY finished_at DESC LIMIT 1`),
  ]);
  const by_pillar: Record<string, number> = Object.fromEntries(PILLARS.map((p) => [p, 0]));
  for (const r of pillars.results) by_pillar[r.pillar as string] = r.n as number;
  return { ...totals.results[0], by_pillar, last_run: lastRun.results[0] ?? null };
}

// MCP-oriented helpers ----------------------------------------------------------------------

/** Businesses that supply things: subtype mentions supplier, or they have a `supplies` link. */
export function findSuppliers(env: Env, p: { q?: string; country?: string; topic?: string; limit?: number }) {
  return searchEntities(env, {
    ...p,
    pillar: 'businesses',
    extraWhere: `(lower(coalesce(e.subtype, '')) LIKE '%supplier%' OR lower(coalesce(e.subtype, '')) LIKE '%manufacturer%'
      OR EXISTS (SELECT 1 FROM links ls WHERE ls.from_id = e.id AND ls.relation = 'supplies'))`,
  });
}

/** Facts (numbers and claims), including insights extracted from sustainability reports. */
export async function reportInsights(
  env: Env,
  p: { q?: string; entity?: string; key?: string; country?: string; year?: number; limit?: number },
) {
  const where = [`e.status = 'published'`];
  const params: unknown[] = [];
  if (p.entity) {
    where.push(`(e.id = ? OR e.slug = ?)`);
    params.push(p.entity, p.entity);
  }
  if (p.key) {
    where.push(`f.key = ?`);
    params.push(p.key);
  }
  if (p.year) {
    where.push(`f.year = ?`);
    params.push(p.year);
  }
  if (p.country) {
    where.push(`(c.slug = ? OR c.iso_code = ?)`);
    params.push(p.country.toLowerCase(), p.country.toUpperCase());
  }
  const match = p.q ? ftsQuery(p.q, 'or') : null;
  if (p.q) {
    const like = `%${p.q.toLowerCase().slice(0, 100)}%`;
    where.push(`(${match ? `e.id IN (SELECT entity_id FROM entities_fts WHERE entities_fts MATCH ?) OR ` : ''}lower(f.key) LIKE ? OR lower(f.value) LIKE ?)`);
    if (match) params.push(match);
    params.push(like, like);
  }
  const { results } = await env.DB.prepare(
    `SELECT f.id, f.key, f.value, f.unit, f.year, s.url AS source_url, s.title AS source_title,
       e.id AS e_id, e.slug AS e_slug, e.name AS e_name, e.pillar AS e_pillar, e.subtype AS e_subtype, c.slug AS country_slug
     FROM facts f JOIN entities e ON e.id = f.entity_id LEFT JOIN regions c ON c.id = e.country_id
     LEFT JOIN sources s ON s.id = f.source_id
     WHERE ${where.join(' AND ')} ORDER BY f.year DESC, f.created_at DESC LIMIT ?`,
  ).bind(...params, p.limit ?? 20).all<Row>();
  return results.map((r) => ({
    id: r.id, key: r.key, value: r.value, unit: r.unit ?? null, year: r.year ?? null,
    source_url: r.source_url ?? null, source_title: r.source_title ?? null,
    entity: {
      id: r.e_id, slug: r.e_slug, name: r.e_name, pillar: r.e_pillar, subtype: r.e_subtype ?? null,
      country: r.country_slug ?? null, url: entityUrl(env, r.e_pillar as string, r.e_slug as string),
    },
  }));
}
