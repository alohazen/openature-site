// GET /v1/export: every public record in one JSON document.
// Used by the website build (scripts/fetch-data.ts) and as the open dataset.
// Only `published` and `archived` entities and `published` articles are included; private columns
// (dedup keys, run IDs, confidence, submissions, candidates) never are.
//
// One request is fine while the database is small (a few MB). Past ~50k records, page this
// (?after=<id>) or write the file to R2 on a schedule instead.

import { type Env, parseJson, site } from './lib';

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? null : String(v));

export async function buildExport(env: Env) {
  const db = env.DB;
  const visible = `e.status IN ('published','archived')`;
  const [regions, topics, entities, aliases, etopics, esources, facts, links, articles, aents, atopics, asources] =
    await db.batch<Row>([
      db.prepare(`SELECT r.slug, r.name, r.kind, p.slug AS parent FROM regions r LEFT JOIN regions p ON p.id = r.parent_id ORDER BY r.slug`),
      db.prepare(`SELECT t.slug, t.name, t.description, p.slug AS parent FROM topics t LEFT JOIN topics p ON p.id = t.parent_id ORDER BY t.slug`),
      db.prepare(
        `SELECT e.id, e.slug, e.pillar, e.subtype, e.name, e.local_name, e.summary, e.description, e.locality, e.lat, e.lng,
                e.website, e.image_url, e.attrs, e.status, e.evidence, e.is_sample, e.featured, e.created_at, e.updated_at,
                e.checked_at, c.slug AS country, c.name AS country_name, r.slug AS region, r.name AS region_name
         FROM entities e LEFT JOIN regions c ON c.id = e.country_id LEFT JOIN regions r ON r.id = e.region_id
         WHERE ${visible} ORDER BY e.id`,
      ),
      db.prepare(`SELECT a.entity_id, a.alias, a.kind FROM entity_aliases a JOIN entities e ON e.id = a.entity_id WHERE ${visible}`),
      db.prepare(`SELECT et.entity_id, t.slug FROM entity_topics et JOIN topics t ON t.id = et.topic_id JOIN entities e ON e.id = et.entity_id WHERE ${visible}`),
      db.prepare(
        `SELECT es.entity_id, es.quote, so.url, so.title, so.publisher, so.kind, so.published_at, so.retrieved_at
         FROM entity_sources es JOIN sources so ON so.id = es.source_id JOIN entities e ON e.id = es.entity_id WHERE ${visible}`,
      ),
      db.prepare(
        `SELECT f.entity_id, f.key, f.value, f.unit, f.year, so.url AS source_url, so.title AS source_title
         FROM facts f LEFT JOIN sources so ON so.id = f.source_id JOIN entities e ON e.id = f.entity_id WHERE ${visible} ORDER BY f.id`,
      ),
      db.prepare(
        `SELECT l.from_id, l.to_id, l.relation, l.note, l.documented, so.url AS source_url
         FROM links l LEFT JOIN sources so ON so.id = l.source_id
         JOIN entities a ON a.id = l.from_id JOIN entities b ON b.id = l.to_id
         WHERE a.status IN ('published','archived') AND b.status IN ('published','archived') ORDER BY l.id`,
      ),
      db.prepare(
        `SELECT a.id, a.slug, a.kind, a.title, a.summary, a.body_md, a.author, a.published_at, a.updated_at, r.slug AS region
         FROM articles a LEFT JOIN regions r ON r.id = a.region_id WHERE a.status = 'published'
         ORDER BY coalesce(a.published_at, a.updated_at) DESC`,
      ),
      db.prepare(
        `SELECT ae.article_id, ae.entity_id FROM article_entities ae JOIN articles a ON a.id = ae.article_id
         JOIN entities e ON e.id = ae.entity_id WHERE a.status = 'published' AND ${visible}`,
      ),
      db.prepare(`SELECT at.article_id, t.slug FROM article_topics at JOIN topics t ON t.id = at.topic_id JOIN articles a ON a.id = at.article_id WHERE a.status = 'published'`),
      db.prepare(
        `SELECT ars.article_id, so.url, so.title, so.publisher, so.kind, so.published_at
         FROM article_sources ars JOIN sources so ON so.id = ars.source_id JOIN articles a ON a.id = ars.article_id WHERE a.status = 'published'`,
      ),
    ]);

  const group = <T>(rows: Row[], key: string, map: (r: Row) => T) => {
    const m = new Map<string, T[]>();
    for (const r of rows) {
      const k = r[key] as string;
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(map(r));
    }
    return m;
  };
  const aliasBy = group(aliases.results, 'entity_id', (r) => ({ alias: r.alias as string, kind: r.kind as string }));
  const topicBy = group(etopics.results, 'entity_id', (r) => r.slug as string);
  const sourceBy = group(esources.results, 'entity_id', (r) => ({
    url: r.url as string, title: s(r.title), publisher: s(r.publisher), kind: s(r.kind),
    published_at: s(r.published_at), retrieved_at: s(r.retrieved_at), quote: s(r.quote),
  }));
  const factBy = group(facts.results, 'entity_id', (r) => ({
    key: r.key as string, value: r.value as string, unit: s(r.unit), year: (r.year as number) ?? null,
    source_url: s(r.source_url), source_title: s(r.source_title),
  }));
  const artEnt = group(aents.results, 'article_id', (r) => r.entity_id as string);
  const artTop = group(atopics.results, 'article_id', (r) => r.slug as string);
  const artSrc = group(asources.results, 'article_id', (r) => ({
    url: r.url as string, title: s(r.title), publisher: s(r.publisher), kind: s(r.kind), published_at: s(r.published_at),
  }));

  return {
    name: 'Openature open dataset',
    site: site(env),
    licence: 'CC BY 4.0: credit Openature and link to the record URL',
    generated_at: new Date().toISOString(),
    regions: regions.results.map((r) => ({ slug: r.slug, name: r.name, kind: r.kind, parent: s(r.parent) })),
    topics: topics.results.map((r) => ({ slug: r.slug, name: r.name, description: s(r.description), parent: s(r.parent) })),
    entities: entities.results.map((r) => ({
      id: r.id as string,
      slug: r.slug as string,
      pillar: r.pillar as string,
      subtype: s(r.subtype),
      name: r.name as string,
      local_name: s(r.local_name),
      summary: s(r.summary),
      description: s(r.description),
      country: r.country ? { slug: r.country as string, name: r.country_name as string } : null,
      region: r.region ? { slug: r.region as string, name: r.region_name as string } : null,
      locality: s(r.locality),
      lat: (r.lat as number) ?? null,
      lng: (r.lng as number) ?? null,
      website: s(r.website),
      image_url: s(r.image_url),
      attrs: parseJson(r.attrs as string, {}) as Record<string, unknown>,
      status: r.status as string,
      evidence: r.evidence as string,
      is_sample: !!r.is_sample,
      featured: !!r.featured,
      created_at: r.created_at as string,
      updated_at: r.updated_at as string,
      checked_at: s(r.checked_at),
      aliases: aliasBy.get(r.id as string) ?? [],
      topics: topicBy.get(r.id as string) ?? [],
      sources: sourceBy.get(r.id as string) ?? [],
      facts: factBy.get(r.id as string) ?? [],
    })),
    links: links.results.map((r) => ({
      from: r.from_id as string, to: r.to_id as string, relation: r.relation as string, note: s(r.note),
      documented: !!r.documented, source_url: s(r.source_url),
    })),
    articles: articles.results.map((r) => ({
      id: r.id as string,
      slug: r.slug as string,
      kind: r.kind as string,
      title: r.title as string,
      summary: s(r.summary),
      body_md: r.body_md as string,
      author: r.author as string,
      region: s(r.region),
      published_at: s(r.published_at),
      updated_at: r.updated_at as string,
      entities: artEnt.get(r.id as string) ?? [],
      topics: artTop.get(r.id as string) ?? [],
      sources: artSrc.get(r.id as string) ?? [],
    })),
  };
}

export type OpenatureExport = Awaited<ReturnType<typeof buildExport>>;
