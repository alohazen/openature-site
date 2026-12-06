// Private write API for the research agent (Authorization: Bearer AGENT_TOKEN).
// Every write is idempotent: sending the same thing twice never creates a second row.

import { Hono } from 'hono';
import { newId, dedupKey } from '../../../db/ids';
import { getEntity } from './read';
import {
  type Env, HttpError, bad, notFound, str, num, oneOf, optOneOf, isHttpUrl, domainOf, isGenericDomain, slugify,
  nowIso, shortQuote, safeEqual, placeholders, entityUrl, articleUrl, clampInt,
  PILLARS, RELATIONS, SYMMETRIC_RELATIONS, ENTITY_STATUSES, EVIDENCE, SOURCE_KINDS, ARTICLE_KINDS, RUN_KINDS, CANDIDATE_STATUSES,
} from './lib';

type Row = Record<string, unknown>;
type Body = Record<string, unknown>;

export const agent = new Hono<{ Bindings: Env }>();

agent.use('*', async (c, next) => {
  const token = c.env.AGENT_TOKEN;
  if (!token) throw new HttpError(503, 'agent_api_disabled', 'AGENT_TOKEN is not configured on this Worker');
  const header = c.req.header('authorization') ?? '';
  const given = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!given || !safeEqual(given, token)) throw new HttpError(401, 'unauthorized', 'Missing or wrong bearer token');
  await next();
  c.header('Cache-Control', 'no-store');
});

async function body(c: { req: { json: () => Promise<unknown> } }): Promise<Body> {
  let b: unknown;
  try {
    b = await c.req.json();
  } catch {
    throw bad('invalid_json', 'Body must be JSON');
  }
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw bad('invalid_json', 'Body must be a JSON object');
  return b as Body;
}

/** Accept `{ items: [...] }`-style batches as well as a single object. */
function many(b: Body, key: string): Body[] {
  const list = b[key];
  if (Array.isArray(list)) {
    if (list.length > 100) throw bad('too_many', `At most 100 ${key} per call`);
    // A top-level run_id applies to every item that has none.
    return (list as Body[]).map((item) => (b.run_id && item && typeof item === 'object' && !item.run_id ? { ...item, run_id: b.run_id } : item));
  }
  return [b];
}

const asJson = (v: unknown, field: string) => {
  if (v === undefined || v === null) return undefined;
  if (typeof v !== 'object') throw bad('invalid_' + field, `${field} must be a JSON object`);
  return JSON.stringify(v);
};

async function runExists(env: Env, runId: string | undefined) {
  if (!runId) return undefined;
  const r = await env.DB.prepare(`SELECT id FROM runs WHERE id = ?`).bind(runId).first();
  if (!r) throw bad('unknown_run', `run_id ${runId} does not exist`);
  return runId;
}

async function resolveCountry(env: Env, country: unknown) {
  const v = str(country, 'country', 100);
  if (!v) return null;
  const r = await env.DB.prepare(`SELECT id, slug FROM regions WHERE kind = 'country' AND (slug = ? OR iso_code = ? OR lower(name) = ?)`)
    .bind(v.toLowerCase(), v.toUpperCase(), v.toLowerCase()).first<{ id: string; slug: string }>();
  if (!r) throw bad('unknown_country', `Unknown country "${v}". Use a slug or ISO code from GET /v1/regions?kind=country`);
  return r;
}

/** Entity id from an id or slug, any status. */
async function entityIdOf(env: Env, ref: unknown, field: string): Promise<string> {
  const v = str(ref, field, 200);
  if (!v) throw bad('missing_' + field, `${field} is required`);
  const r = await env.DB.prepare(
    `SELECT id FROM entities WHERE id = ?1 OR slug = ?1
     UNION ALL SELECT entity_id FROM entity_aliases WHERE alias = ?1 AND kind = 'slug' LIMIT 1`,
  ).bind(v).first<{ id: string }>();
  if (!r) throw new HttpError(404, 'unknown_entity', `${field}: no entity "${v}"`);
  return r.id;
}

interface SourceInput { url: string; title?: string; publisher?: string; kind?: string; published_at?: string; http_status?: number; language?: string; quote?: string }

function parseSource(s: unknown, i: number): SourceInput {
  const o = (typeof s === 'string' ? { url: s } : s) as Body;
  if (!o || typeof o !== 'object' || !isHttpUrl(o.url)) throw bad('invalid_source', `sources[${i}].url must be an http(s) URL`);
  const kind = typeof o.kind === 'string' && (SOURCE_KINDS as readonly string[]).includes(o.kind) ? o.kind : o.kind ? 'other' : undefined;
  return {
    url: (o.url as string).trim(),
    title: str(o.title, 'source.title', 500),
    publisher: str(o.publisher, 'source.publisher', 200),
    kind,
    published_at: str(o.published_at, 'source.published_at', 40),
    http_status: num(o.http_status, 'source.http_status', 0, 999),
    language: str(o.language, 'source.language', 20),
    quote: shortQuote(str(o.quote, 'source.quote', 1000)),
  };
}

/** Upsert a source by URL (the URL is unique), keeping old values where the new ones are missing. */
function sourceStmt(env: Env, s: SourceInput) {
  return env.DB.prepare(
    `INSERT INTO sources (id, url, title, publisher, kind, published_at, http_status, language)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(url) DO UPDATE SET
       title = coalesce(excluded.title, sources.title), publisher = coalesce(excluded.publisher, sources.publisher),
       kind = coalesce(excluded.kind, sources.kind), published_at = coalesce(excluded.published_at, sources.published_at),
       http_status = coalesce(excluded.http_status, sources.http_status), language = coalesce(excluded.language, sources.language),
       retrieved_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`,
  ).bind(newId('src'), s.url, s.title ?? null, s.publisher ?? null, s.kind ?? null, s.published_at ?? null, s.http_status ?? null, s.language ?? null);
}

async function uniqueSlug(env: Env, table: 'entities' | 'articles', base: string, alt?: string): Promise<string> {
  const tries = [base, ...(alt ? [`${base}-${alt}`] : []), ...Array.from({ length: 20 }, (_, i) => `${base}-${i + 2}`)];
  const { results } = await env.DB.prepare(
    table === 'entities'
      ? `SELECT slug FROM entities WHERE slug IN (${placeholders(tries.length)})
         UNION SELECT alias FROM entity_aliases WHERE kind = 'slug' AND alias IN (${placeholders(tries.length)})`
      : `SELECT slug FROM articles WHERE slug IN (${placeholders(tries.length)})`,
  ).bind(...tries, ...(table === 'entities' ? tries : [])).all<{ slug: string }>();
  const taken = new Set(results.map((r) => r.slug));
  const free = tries.find((t) => !taken.has(t));
  return free ?? `${base}-${newId('ent').slice(-6).toLowerCase()}`;
}

// Runs -----------------------------------------------------------------------------------

agent.post('/runs', async (c) => {
  const b = await body(c);
  const id = newId('run');
  const kind = optOneOf(b.kind, RUN_KINDS, 'kind') ?? 'research';
  await c.env.DB.prepare(`INSERT INTO runs (id, kind, brief) VALUES (?, ?, ?)`)
    .bind(id, kind, b.brief === undefined ? null : typeof b.brief === 'string' ? b.brief : JSON.stringify(b.brief)).run();
  return c.json({ run_id: id }, 201);
});

agent.patch('/runs/:id', async (c) => {
  const b = await body(c);
  const id = c.req.param('id');
  const run = await c.env.DB.prepare(`SELECT id FROM runs WHERE id = ?`).bind(id).first();
  if (!run) throw notFound('No such run');
  const finishedAt = b.finished === true ? nowIso() : str(b.finished_at, 'finished_at', 40);
  await c.env.DB.prepare(
    `UPDATE runs SET finished_at = coalesce(?, finished_at), stats = coalesce(?, stats), summary = coalesce(?, summary) WHERE id = ?`,
  ).bind(finishedAt ?? null, asJson(b.stats, 'stats') ?? null, str(b.summary, 'summary', 20000) ?? null, id).run();
  const row = await c.env.DB.prepare(`SELECT * FROM runs WHERE id = ?`).bind(id).first<Row>();
  return c.json({ ok: true, run: { ...row, stats: JSON.parse((row!.stats as string) || '{}') } });
});

// Lookup (dedup before research) ------------------------------------------------------------

/** The same page written with http/https, with/without www and trailing slash (URLs compare by host + path). */
function urlVariants(url: string): string[] {
  const u = url.trim();
  let host: string, rest: string;
  try {
    const p = new URL(u.includes('://') ? u : `https://${u}`);
    host = p.host.toLowerCase().replace(/^www\./, '');
    rest = (p.pathname.replace(/\/+$/, '') + p.search);
  } catch {
    return [u];
  }
  const out = new Set<string>([u]);
  for (const scheme of ['https://', 'http://']) for (const w of ['', 'www.']) for (const slash of ['', '/']) {
    out.add(`${scheme}${w}${host}${rest}${rest.includes('?') ? '' : slash}`);
  }
  return [...out];
}

const LOOKUP_COLS = `e.id, e.slug, e.name, e.pillar, e.status, e.website, c.slug AS country`;
const LOOKUP_FROM = `entities e LEFT JOIN regions c ON c.id = e.country_id`;

agent.post('/lookup', async (c) => {
  const b = await body(c);
  const names = (Array.isArray(b.names) ? b.names : []).filter((n): n is string => typeof n === 'string' && !!n.trim()).slice(0, 100);
  const urls = (Array.isArray(b.urls) ? b.urls : []).filter((u): u is string => typeof u === 'string' && !!u.trim()).slice(0, 100);
  const keys = (Array.isArray(b.dedup_keys) ? b.dedup_keys : []).filter((k): k is string => typeof k === 'string' && !!k.trim()).slice(0, 100);
  const country = b.country ? await resolveCountry(c.env, b.country) : null;
  const db = c.env.DB;
  const card = (r: Row, match: string) => ({ match, entity: { ...r, url: entityUrl(c.env, r.pillar as string, r.slug as string) } });
  // Flat list of every match, for clients that just need "is this known?".
  const flat: Row[] = [];
  const addFlat = (query: string, r: Row, matchedOn: string) => {
    if (!flat.some((f) => f.query === query && f.id === r.id)) {
      flat.push({ query, matched_on: matchedOn, id: r.id, name: r.name, slug: r.slug, pillar: r.pillar, country: r.country ?? null,
        website: r.website ?? null, status: r.status, url: entityUrl(c.env, r.pillar as string, r.slug as string) });
    }
  };

  const keyResults = [];
  if (keys.length) {
    const { results } = await db.prepare(`SELECT ${LOOKUP_COLS}, e.dedup_key FROM ${LOOKUP_FROM} WHERE e.dedup_key IN (${placeholders(keys.length)})`)
      .bind(...keys).all<Row>();
    for (const k of keys) {
      const ms = results.filter((r) => r.dedup_key === k).map(({ dedup_key: _k, ...r }) => r);
      ms.forEach((r) => addFlat(k, r, 'dedup_key'));
      keyResults.push({ query: k, matches: ms.map((r) => card(r, 'dedup_key')) });
    }
  }

  const nameResults = [];
  for (const name of names) {
    const key = dedupKey(name, country?.slug ?? 'x');
    const base = key.slice(0, key.lastIndexOf('|'));
    const [byKey, byAlias, byName] = await db.batch<Row>([
      country
        ? db.prepare(`SELECT ${LOOKUP_COLS} FROM ${LOOKUP_FROM} WHERE e.dedup_key = ?`).bind(key)
        : db.prepare(`SELECT ${LOOKUP_COLS} FROM ${LOOKUP_FROM} WHERE e.dedup_key LIKE ? ESCAPE '\\'`).bind(base.replace(/[%_\\]/g, '\\$&') + '|%'),
      db.prepare(`SELECT ${LOOKUP_COLS} FROM entity_aliases a JOIN entities e ON e.id = a.entity_id LEFT JOIN regions c ON c.id = e.country_id
        WHERE lower(a.alias) = lower(?) AND a.kind = 'name'`).bind(name.trim()),
      db.prepare(`SELECT ${LOOKUP_COLS} FROM ${LOOKUP_FROM} WHERE lower(e.name) = lower(?1) OR lower(e.local_name) = lower(?1)`).bind(name.trim()),
    ]);
    const seen = new Set<string>();
    const matches = [];
    for (const [rows, kind] of [[byKey, 'dedup_key'], [byAlias, 'alias'], [byName, 'name']] as const) {
      for (const r of rows.results) {
        if (country && r.country && r.country !== country.slug && kind !== 'dedup_key') continue;
        if (!seen.has(r.id as string)) {
          seen.add(r.id as string);
          matches.push(card(r, kind));
          addFlat(name, r, kind);
        }
      }
    }
    nameResults.push({ query: name, matches });
  }

  const urlResults = [];
  for (const url of urls) {
    const domain = domainOf(url);
    const variants = urlVariants(url);
    const ph = placeholders(variants.length);
    const stmts = [
      db.prepare(`SELECT ${LOOKUP_COLS} FROM entity_sources es JOIN sources s ON s.id = es.source_id
        JOIN entities e ON e.id = es.entity_id LEFT JOIN regions c ON c.id = e.country_id
        WHERE s.url IN (${ph})`).bind(...variants),
      db.prepare(`SELECT ${LOOKUP_COLS} FROM ${LOOKUP_FROM} WHERE e.website IN (${ph})`).bind(...variants),
    ];
    if (domain && !isGenericDomain(domain)) {
      stmts.push(db.prepare(`SELECT ${LOOKUP_COLS} FROM ${LOOKUP_FROM}
        WHERE e.id IN (SELECT entity_id FROM entity_aliases WHERE kind = 'domain' AND alias = ?)`).bind(domain));
      stmts.push(db.prepare(`SELECT ${LOOKUP_COLS} FROM ${LOOKUP_FROM} WHERE lower(e.website) LIKE ?`).bind(`%${domain}%`));
    }
    const res = await db.batch<Row>(stmts);
    const seen = new Set<string>();
    const matches = [];
    for (const [i, kind] of ['source_url', 'website', 'domain', 'domain'].entries()) {
      for (const r of res[i]?.results ?? []) {
        // The LIKE query is broad; keep only websites on exactly this domain.
        if (i === 3 && domainOf(r.website as string) !== domain) continue;
        if (!seen.has(r.id as string)) {
          seen.add(r.id as string);
          matches.push(card(r, kind));
          addFlat(url, r, 'url');
        }
      }
    }
    urlResults.push({ query: url, domain, matches });
  }
  return c.json({ matches: flat, names: nameResults, urls: urlResults, dedup_keys: keyResults });
});

// Entities upsert -------------------------------------------------------------------------

agent.post('/entities', async (c) => {
  const b = await body(c);
  const items = many(b, 'entities');
  const results = [];
  for (const item of items) results.push(await upsertEntity(c.env, item));
  return c.json(Array.isArray(b.entities) ? { results } : results[0], results.some((r) => r.created) ? 201 : 200);
});

export async function upsertEntity(env: Env, b: Body) {
  const db = env.DB;
  const name = str(b.name, 'name', 300);
  if (!name) throw bad('missing_name', 'name is required');
  const pillar = oneOf(b.pillar, PILLARS, 'pillar');
  const country = await resolveCountry(env, b.country);
  const runId = await runExists(env, str(b.run_id, 'run_id', 40));
  const warnings: string[] = [];

  let regionId: string | null = null;
  const regionRef = str(b.region, 'region', 100);
  if (regionRef) {
    const r = await db.prepare(`SELECT id FROM regions WHERE slug = ? OR id = ?`).bind(regionRef.toLowerCase(), regionRef).first<{ id: string }>();
    if (r) regionId = r.id;
    else warnings.push(`unknown region "${regionRef}" ignored`);
  }

  const status = optOneOf(b.status, ENTITY_STATUSES, 'status');
  const evidence = optOneOf(b.evidence, EVIDENCE, 'evidence');
  const website = str(b.website, 'website', 500);
  if (website && !isHttpUrl(website)) throw bad('invalid_website', 'website must be an http(s) URL');
  const imageUrl = str(b.image_url, 'image_url', 1000);
  if (imageUrl && !isHttpUrl(imageUrl)) throw bad('invalid_image_url', 'image_url must be an http(s) URL');
  const sources = (Array.isArray(b.sources) ? b.sources : []).map(parseSource);
  const aliasInputs = (Array.isArray(b.aliases) ? b.aliases : [])
    .map((a) => (typeof a === 'string' ? { alias: a, kind: 'name' } : (a as { alias: string; kind?: string })))
    .filter((a) => a && typeof a.alias === 'string' && a.alias.trim())
    .map((a) => ({ alias: a.alias.trim().slice(0, 300), kind: ['name', 'slug', 'domain'].includes(a.kind ?? '') ? a.kind! : 'name' }));
  const countryPart = country?.slug ?? 'global';
  const key = str(b.dedup_key, 'dedup_key', 400) ?? dedupKey(name, countryPart);
  const domain = domainOf(website);

  // 1. Find an existing entity: explicit id, then dedup key of the name or any alias, then name alias, then website domain.
  let existing: Row | null = null;
  let matchedBy: string | null = null;
  const idRef = str(b.id, 'id', 40);
  if (idRef) {
    existing = await db.prepare(`SELECT * FROM entities WHERE id = ?`).bind(idRef).first<Row>();
    if (!existing) throw new HttpError(404, 'unknown_entity', `No entity ${idRef}`);
    matchedBy = 'id';
  }
  if (!existing) {
    const keys = [...new Set([key, ...aliasInputs.filter((a) => a.kind === 'name').map((a) => dedupKey(a.alias, countryPart))])];
    const { results } = await db.prepare(`SELECT * FROM entities WHERE dedup_key IN (${placeholders(keys.length)})`).bind(...keys).all<Row>();
    existing = results.find((r) => r.dedup_key === key) ?? results[0] ?? null;
    if (existing) matchedBy = 'dedup_key';
  }
  if (!existing) {
    const names = [name, ...aliasInputs.filter((a) => a.kind === 'name').map((a) => a.alias)].map((n) => n.toLowerCase());
    existing = await db.prepare(
      `SELECT e.* FROM entities e WHERE e.id IN (SELECT entity_id FROM entity_aliases WHERE kind = 'name' AND lower(alias) IN (${placeholders(names.length)}))
       AND e.pillar = ? AND (e.country_id IS ? OR e.country_id IS NULL OR ? IS NULL) LIMIT 1`,
    ).bind(...names, pillar, country?.id ?? null, country?.id ?? null).first<Row>();
    if (existing) matchedBy = 'alias';
  }
  if (!existing && domain && !isGenericDomain(domain)) {
    existing = await db.prepare(
      `SELECT e.* FROM entities e WHERE e.id IN (SELECT entity_id FROM entity_aliases WHERE kind = 'domain' AND alias = ?)
       AND (e.country_id IS ? OR ? IS NULL) LIMIT 1`,
    ).bind(domain, country?.id ?? null, country?.id ?? null).first<Row>();
    if (existing) matchedBy = 'domain';
  }

  const stmts: D1PreparedStatement[] = [];
  let id: string;
  let created = false;
  let slug: string;
  const now = nowIso();

  if (!existing) {
    // 2a. Create. Rule: every record needs at least one source link.
    if (!sources.length) throw bad('source_required', 'A new entity needs at least one source (sources: [{ url, ... }])');
    id = newId('ent');
    created = true;
    slug = await uniqueSlug(env, 'entities', slugify(str(b.slug, 'slug', 100) ?? name), country?.slug);
    stmts.push(db.prepare(
      `INSERT INTO entities (id, slug, pillar, subtype, name, local_name, summary, description, region_id, country_id, locality,
         lat, lng, website, image_url, attrs, status, evidence, confidence, dedup_key, is_sample, featured, created_run, checked_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    ).bind(
      id, slug, pillar, str(b.subtype, 'subtype', 120) ?? null, name, str(b.local_name, 'local_name', 300) ?? null,
      str(b.summary, 'summary', 1000) ?? null, str(b.description, 'description', 20000) ?? null, regionId ?? country?.id ?? null,
      country?.id ?? null, str(b.locality, 'locality', 200) ?? null, num(b.lat, 'lat', -90, 90) ?? null, num(b.lng, 'lng', -180, 180) ?? null,
      website ?? null, imageUrl ?? null, asJson(b.attrs, 'attrs') ?? '{}', status ?? 'published', evidence ?? 'source_reported',
      num(b.confidence, 'confidence', 0, 1) ?? null, key, b.is_sample ? 1 : 0, b.featured ? 1 : 0, runId ?? null, now,
    ));
  } else {
    // 2b. Update: only fields that were sent; never rename or re-key an entity matched through an alias or domain.
    id = existing.id as string;
    slug = existing.slug as string;
    if (existing.pillar !== pillar) warnings.push(`existing entity is pillar "${existing.pillar}"; pillar not changed`);
    const set: string[] = [];
    const vals: unknown[] = [];
    const put = (col: string, v: unknown) => {
      if (v !== undefined) {
        set.push(`${col} = ?`);
        vals.push(v);
      }
    };
    if (matchedBy === 'id' || matchedBy === 'dedup_key') {
      if (name !== existing.name) {
        put('name', name);
        aliasInputs.push({ alias: existing.name as string, kind: 'name' });
      }
    } else if (name.toLowerCase() !== String(existing.name).toLowerCase()) {
      aliasInputs.push({ alias: name, kind: 'name' });
    }
    put('subtype', str(b.subtype, 'subtype', 120));
    put('local_name', str(b.local_name, 'local_name', 300));
    put('summary', str(b.summary, 'summary', 1000));
    put('description', str(b.description, 'description', 20000));
    if (regionId) put('region_id', regionId);
    if (country && !existing.country_id) put('country_id', country.id);
    put('locality', str(b.locality, 'locality', 200));
    put('lat', num(b.lat, 'lat', -90, 90));
    put('lng', num(b.lng, 'lng', -180, 180));
    put('website', website);
    put('image_url', imageUrl);
    if (b.attrs !== undefined) put('attrs', JSON.stringify({ ...JSON.parse((existing.attrs as string) || '{}'), ...(b.attrs as object) }));
    // A hidden entity stays hidden (only POST /v1/agent/unhide brings it back).
    if (status && existing.status !== 'hidden') put('status', status);
    else if (status && status !== 'hidden') warnings.push('entity is hidden; status not changed');
    put('evidence', evidence);
    put('confidence', num(b.confidence, 'confidence', 0, 1));
    if (b.featured !== undefined) put('featured', b.featured ? 1 : 0);
    if (sources.length) put('checked_at', now);
    put('updated_at', now);
    stmts.push(db.prepare(`UPDATE entities SET ${set.join(', ')} WHERE id = ?`).bind(...vals, id));
  }

  // 3. Children. All INSERT OR IGNORE / ON CONFLICT, so repeating the call changes nothing.
  if (domain && !isGenericDomain(domain)) aliasInputs.push({ alias: domain, kind: 'domain' });
  if (!created && slug !== slugify(name) && str(b.slug, 'slug', 100)) warnings.push('slug is only set on creation');
  for (const a of aliasInputs) {
    if (a.kind === 'name' && a.alias.toLowerCase() === name.toLowerCase() && (created || matchedBy === 'id' || matchedBy === 'dedup_key')) continue;
    stmts.push(db.prepare(`INSERT OR IGNORE INTO entity_aliases (entity_id, alias, kind) VALUES (?, ?, ?)`).bind(id, a.alias, a.kind));
  }

  const topicSlugs = (Array.isArray(b.topics) ? b.topics : []).filter((t): t is string => typeof t === 'string').map((t) => t.toLowerCase());
  if (topicSlugs.length) {
    const { results } = await db.prepare(`SELECT id, slug FROM topics WHERE slug IN (${placeholders(topicSlugs.length)})`)
      .bind(...topicSlugs).all<{ id: string; slug: string }>();
    const known = new Map(results.map((t) => [t.slug, t.id]));
    for (const t of topicSlugs) {
      const tid = known.get(t);
      if (tid) stmts.push(db.prepare(`INSERT OR IGNORE INTO entity_topics (entity_id, topic_id) VALUES (?, ?)`).bind(id, tid));
      else warnings.push(`unknown topic "${t}" ignored (see GET /v1/topics)`);
    }
  }

  const allSources = [...sources];
  const facts = (Array.isArray(b.facts) ? b.facts : []).map((f, i) => {
    const o = f as Body;
    const k = str(o?.key, `facts[${i}].key`, 100);
    const v = o?.value === undefined || o?.value === null ? undefined : String(o.value).trim().slice(0, 2000);
    if (!k || !v) throw bad('invalid_fact', `facts[${i}] needs key and value`);
    const sourceUrl = o.source_url ?? (o.source as Body | undefined)?.url;
    if (sourceUrl !== undefined && !isHttpUrl(sourceUrl)) throw bad('invalid_fact', `facts[${i}].source_url must be an http(s) URL`);
    if (sourceUrl && !allSources.some((s) => s.url === sourceUrl)) allSources.push({ url: sourceUrl as string });
    return { key: k, value: v, unit: str(o.unit, 'unit', 40), year: num(o.year, 'year', 1900, 2200), sourceUrl: sourceUrl as string | undefined };
  });

  for (const s of allSources) stmts.push(sourceStmt(env, s));
  for (const s of sources) {
    stmts.push(db.prepare(
      `INSERT INTO entity_sources (entity_id, source_id, quote) SELECT ?, id, ? FROM sources WHERE url = ?
       ON CONFLICT(entity_id, source_id) DO UPDATE SET quote = coalesce(excluded.quote, entity_sources.quote)`,
    ).bind(id, s.quote ?? null, s.url));
  }
  for (const f of facts) {
    stmts.push(db.prepare(
      `INSERT INTO facts (id, entity_id, key, value, unit, year, source_id, created_run)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, (SELECT id FROM sources WHERE url = ?7), ?8
       WHERE NOT EXISTS (SELECT 1 FROM facts WHERE entity_id = ?2 AND key = ?3 AND value = ?4 AND coalesce(year, -1) = coalesce(?6, -1))`,
    ).bind(newId('fct'), id, f.key, f.value, f.unit ?? null, f.year ?? null, f.sourceUrl ?? null, runId ?? null));
  }

  try {
    await db.batch(stmts);
  } catch (e) {
    if (String(e).includes('UNIQUE') && created) {
      throw new HttpError(409, 'conflict', 'Another write created this entity at the same moment; retry the call');
    }
    throw e;
  }
  const row = await db.prepare(`SELECT status FROM entities WHERE id = ?`).bind(id).first<{ status: string }>();
  return {
    id, slug, created, matched_by: matchedBy, status: row?.status, url: entityUrl(env, (existing?.pillar as string) ?? pillar, slug),
    ...(warnings.length ? { warnings } : {}),
  };
}

// Links ----------------------------------------------------------------------------------

agent.post('/links', async (c) => {
  const b = await body(c);
  const items = many(b, 'links');
  const results = [];
  for (const item of items) results.push(await upsertLink(c.env, item));
  const created = results.filter((r) => r.created).length;
  return c.json(Array.isArray(b.links) ? { created, results } : results[0], created ? 201 : 200);
});

async function upsertLink(env: Env, b: Body) {
  const db = env.DB;
  const from = await entityIdOf(env, b.from ?? b.from_id, 'from');
  const to = await entityIdOf(env, b.to ?? b.to_id, 'to');
  if (from === to) throw bad('self_link', 'from and to are the same entity');
  const relation = oneOf(b.relation, RELATIONS, 'relation');
  const runId = await runExists(env, str(b.run_id, 'run_id', 40));
  const source = b.source ? parseSource(b.source, 0) : isHttpUrl(b.source_url) ? parseSource({ url: b.source_url }, 0) : undefined;
  const note = str(b.note, 'note', 500);
  const documented = b.documented === undefined ? (source ? 1 : 0) : b.documented ? 1 : 0;
  const confidence = num(b.confidence, 'confidence', 0, 1);

  const existing = await db.prepare(
    `SELECT id, from_id, to_id FROM links WHERE relation = ?3 AND ((from_id = ?1 AND to_id = ?2) OR (?4 AND from_id = ?2 AND to_id = ?1))`,
  ).bind(from, to, relation, SYMMETRIC_RELATIONS.has(relation) ? 1 : 0).first<Row>();
  const stmts: D1PreparedStatement[] = [];
  if (source) stmts.push(sourceStmt(env, source));
  const srcExpr = source ? `(SELECT id FROM sources WHERE url = ?)` : `?`;
  if (existing) {
    stmts.push(db.prepare(
      `UPDATE links SET note = coalesce(?, note), documented = max(documented, ?), confidence = coalesce(?, confidence),
         source_id = coalesce(${srcExpr}, source_id) WHERE id = ?`,
    ).bind(note ?? null, documented, confidence ?? null, source?.url ?? null, existing.id));
  } else {
    stmts.push(db.prepare(
      `INSERT INTO links (id, from_id, to_id, relation, note, documented, confidence, source_id, created_run)
       VALUES (?, ?, ?, ?, ?, ?, ?, ${srcExpr}, ?) ON CONFLICT(from_id, to_id, relation) DO NOTHING`,
    ).bind(newId('lnk'), from, to, relation, note ?? null, documented, confidence ?? null, source?.url ?? null, runId ?? null));
  }
  await db.batch(stmts);
  const row = await db.prepare(`SELECT id FROM links WHERE relation = ? AND from_id = ? AND to_id = ?`)
    .bind(relation, existing?.from_id ?? from, existing?.to_id ?? to).first<{ id: string }>();
  return { id: row!.id, created: !existing, from, to, relation };
}

// Articles --------------------------------------------------------------------------------

agent.post('/articles', async (c) => {
  const env = c.env;
  const db = env.DB;
  const b = await body(c);
  const title = str(b.title, 'title', 300);
  const bodyMd = str(b.body_md, 'body_md', 200000);
  if (!title || !bodyMd) throw bad('missing_fields', 'title and body_md are required');
  const kind = optOneOf(b.kind, ARTICLE_KINDS, 'kind') ?? 'article';
  const runId = await runExists(env, str(b.run_id, 'run_id', 40));
  const sources = [...(Array.isArray(b.sources) ? b.sources : []), ...(Array.isArray(b.source_urls) ? b.source_urls : [])].map(parseSource);
  const entityIds: string[] = [];
  for (const ref of [...(Array.isArray(b.entities) ? b.entities : []), ...(Array.isArray(b.entity_ids) ? b.entity_ids : [])]) entityIds.push(await entityIdOf(env, ref, 'entities[]'));
  const status = optOneOf(b.status, ['published', 'held', 'hidden'] as const, 'status');
  const warnings: string[] = [];
  let regionId: string | null = null;
  const regionRef = str(b.region, 'region', 100);
  if (regionRef) {
    const r = await db.prepare(`SELECT id FROM regions WHERE slug = ? OR id = ?`).bind(regionRef.toLowerCase(), regionRef).first<{ id: string }>();
    if (r) regionId = r.id;
    else warnings.push(`unknown region "${regionRef}" ignored`);
  }

  const slugIn = str(b.slug, 'slug', 120);
  const baseSlug = slugify(slugIn ?? title);
  const existing = await db.prepare(`SELECT id, slug, status, published_at FROM articles WHERE slug = ? OR id = ?`)
    .bind(baseSlug, str(b.id, 'id', 40) ?? '').first<Row>();
  const stmts: D1PreparedStatement[] = [];
  const now = nowIso();
  let id: string;
  if (!existing) {
    // Rule: every article cites its database sources.
    if (!sources.length && !entityIds.length) throw bad('source_required', 'An article needs sources or entities to cite');
    id = newId('art');
    const finalStatus = status ?? 'published';
    stmts.push(db.prepare(
      `INSERT INTO articles (id, slug, kind, title, summary, body_md, region_id, status, author, created_run, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(id, baseSlug, kind, title, str(b.summary, 'summary', 1000) ?? null, bodyMd, regionId, finalStatus,
      str(b.author, 'author', 120) ?? 'Openature research agent', runId ?? null,
      str(b.published_at, 'published_at', 40) ?? (finalStatus === 'published' ? now : null)));
  } else {
    id = existing.id as string;
    let newStatus = existing.status as string;
    if (status && existing.status !== 'hidden') newStatus = status;
    else if (status && status !== 'hidden') warnings.push('article is hidden; status not changed');
    stmts.push(db.prepare(
      `UPDATE articles SET kind = ?, title = ?, summary = coalesce(?, summary), body_md = ?, region_id = coalesce(?, region_id),
         status = ?, published_at = coalesce(published_at, ?), updated_at = ? WHERE id = ?`,
    ).bind(kind, title, str(b.summary, 'summary', 1000) ?? null, bodyMd, regionId, newStatus,
      newStatus === 'published' ? now : null, now, id));
  }
  for (const eid of entityIds) stmts.push(db.prepare(`INSERT OR IGNORE INTO article_entities (article_id, entity_id) VALUES (?, ?)`).bind(id, eid));
  for (const s of sources) {
    stmts.push(sourceStmt(env, s));
    stmts.push(db.prepare(`INSERT OR IGNORE INTO article_sources (article_id, source_id) SELECT ?, id FROM sources WHERE url = ?`).bind(id, s.url));
  }
  for (const t of Array.isArray(b.topics) ? b.topics : []) {
    if (typeof t !== 'string') continue;
    const tid = await db.prepare(`SELECT id FROM topics WHERE slug = ?`).bind(t.toLowerCase()).first<{ id: string }>();
    if (tid) stmts.push(db.prepare(`INSERT OR IGNORE INTO article_topics (article_id, topic_id) VALUES (?, ?)`).bind(id, tid.id));
    else warnings.push(`unknown topic "${t}" ignored`);
  }
  await db.batch(stmts);
  const slug = (existing?.slug as string) ?? baseSlug;
  return c.json({ id, slug, created: !existing, url: articleUrl(env, slug), ...(warnings.length ? { warnings } : {}) }, existing ? 200 : 201);
});

// Candidates (the agent's working memory) -------------------------------------------------

agent.post('/candidates', async (c) => {
  const b = await body(c);
  const items = many(b, 'candidates');
  const results = [];
  for (const item of items) results.push(await upsertCandidate(c.env, item));
  return c.json(Array.isArray(b.candidates) ? { results } : results[0], results.some((r) => r.created) ? 201 : 200);
});

async function upsertCandidate(env: Env, b: Body) {
  const db = env.DB;
  const name = str(b.name, 'name', 300);
  if (!name) throw bad('missing_name', 'name is required');
  const url = str(b.url, 'url', 2000);
  const status = optOneOf(b.status, CANDIDATE_STATUSES, 'status');
  const runId = await runExists(env, str(b.run_id, 'run_id', 40));
  const entityId = b.entity_id ? await entityIdOf(env, b.entity_id, 'entity_id') : undefined;
  const idRef = str(b.id, 'id', 40);
  // `attempts: n` sets the count; `attempt: true` adds one.
  const attemptsSet = num(b.attempts, 'attempts', 0, 1000);
  const existing = idRef
    ? await db.prepare(`SELECT id, attempts FROM candidates WHERE id = ?`).bind(idRef).first<Row>()
    : await db.prepare(`SELECT id, attempts FROM candidates WHERE lower(name) = lower(?) AND coalesce(url, '') = ? ORDER BY created_at DESC LIMIT 1`)
        .bind(name, url ?? '').first<Row>();
  if (idRef && !existing) throw notFound('No such candidate');
  const fields = {
    run_id: runId, url, pillar: str(b.pillar, 'pillar', 40), country: str(b.country, 'country', 100),
    payload: asJson(b.payload, 'payload'), checks: asJson(b.checks, 'checks'), score: num(b.score, 'score'),
    status, reason: str(b.reason, 'reason', 2000), entity_id: entityId,
  };
  if (!existing) {
    const id = newId('cnd');
    await db.prepare(
      `INSERT INTO candidates (id, run_id, name, url, pillar, country, payload, checks, score, status, reason, attempts, entity_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(id, fields.run_id ?? null, name, url ?? null, fields.pillar ?? null, fields.country ?? null, fields.payload ?? '{}',
      fields.checks ?? '{}', fields.score ?? null, status ?? 'new', fields.reason ?? null, attemptsSet ?? (b.attempt ? 1 : 0), entityId ?? null).run();
    return { id, created: true, attempts: attemptsSet ?? (b.attempt ? 1 : 0) };
  }
  const set: string[] = [];
  const vals: unknown[] = [];
  for (const [k, v] of Object.entries(fields)) {
    if (v !== undefined) {
      set.push(`${k} = ?`);
      vals.push(v);
    }
  }
  // `attempt: true` counts one more processing attempt (used to stop retrying forever).
  if (attemptsSet !== undefined) {
    set.push(`attempts = ?`);
    vals.push(attemptsSet);
  } else if (b.attempt) set.push(`attempts = attempts + 1`);
  set.push(`updated_at = ?`);
  vals.push(nowIso());
  await db.prepare(`UPDATE candidates SET ${set.join(', ')} WHERE id = ?`).bind(...vals, existing.id).run();
  const row = await db.prepare(`SELECT attempts FROM candidates WHERE id = ?`).bind(existing.id).first<{ attempts: number }>();
  return { id: existing.id as string, created: false, attempts: row!.attempts };
}

agent.get('/candidates', async (c) => {
  const status = optOneOf(c.req.query('status'), CANDIDATE_STATUSES, 'status');
  const maxAttempts = c.req.query('max_attempts');
  const { results } = await c.env.DB.prepare(
    `SELECT * FROM candidates WHERE (?1 IS NULL OR status = ?1) AND (?2 IS NULL OR attempts < ?2)
     ORDER BY updated_at DESC LIMIT ?3`,
  ).bind(status ?? null, maxAttempts ? clampInt(maxAttempts, 3, 0, 1000) : null, clampInt(c.req.query('limit'), 50, 1, 500)).all<Row>();
  return c.json({ candidates: results.map((r) => ({ ...r, payload: JSON.parse((r.payload as string) || '{}'), checks: JSON.parse((r.checks as string) || '{}') })) });
});

// Recent entities (full records), e.g. to write articles from database records only ---------

agent.get('/entities', async (c) => {
  const since = c.req.query('since');
  if (since && Number.isNaN(Date.parse(since))) throw bad('invalid_since', 'since must be an ISO date');
  const { results } = await c.env.DB.prepare(
    `SELECT id FROM entities WHERE status = 'published' AND (?1 IS NULL OR updated_at >= ?1) ORDER BY updated_at DESC LIMIT ?2`,
  ).bind(since ? new Date(since).toISOString() : null, clampInt(c.req.query('limit'), 50, 1, 100)).all<{ id: string }>();
  const entities = [];
  for (const r of results) {
    const e = await getEntity(c.env, r.id);
    if (e) entities.push(e);
  }
  return c.json({ entities });
});

// Hide / unhide (the "remove X" undo) -------------------------------------------------------

async function setVisibility(env: Env, ref: string, hide: boolean) {
  const db = env.DB;
  if (ref.startsWith('lnk_')) {
    if (!hide) throw bad('cannot_unhide_link', 'Hidden links are deleted; post the link again to restore it');
    const link = await db.prepare(`SELECT * FROM links WHERE id = ?`).bind(ref).first<Row>();
    if (!link) throw notFound('No such link');
    await db.prepare(`DELETE FROM links WHERE id = ?`).bind(ref).run();
    return { id: ref, type: 'link', status: 'deleted', deleted: link };
  }
  const status = hide ? 'hidden' : 'published';
  if (ref.startsWith('art_') || (await db.prepare(`SELECT 1 FROM articles WHERE slug = ?`).bind(ref).first())) {
    const r = await db.prepare(`UPDATE articles SET status = ?, updated_at = ? WHERE id = ?3 OR slug = ?3 RETURNING id, slug`)
      .bind(status, nowIso(), ref).first<Row>();
    if (!r) throw notFound('No such article');
    return { id: r.id, type: 'article', status };
  }
  const id = await entityIdOf(env, ref, 'id');
  await db.prepare(`UPDATE entities SET status = ?, updated_at = ? WHERE id = ?`).bind(status, nowIso(), id).run();
  return { id, type: 'entity', status };
}

agent.post('/hide', async (c) => {
  const b = await body(c);
  const ref = str(b.id, 'id', 200);
  if (!ref) throw bad('missing_id', 'id is required');
  return c.json(await setVisibility(c.env, ref, true));
});

agent.post('/unhide', async (c) => {
  const b = await body(c);
  const ref = str(b.id, 'id', 200);
  if (!ref) throw bad('missing_id', 'id is required');
  return c.json(await setVisibility(c.env, ref, false));
});
