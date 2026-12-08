import { exports } from 'cloudflare:workers';
import { env } from 'cloudflare:test';
import { describe, it, expect } from 'vitest';

const TOKEN = 'test-agent-token';
type J = Record<string, any>;

async function call(path: string, init: RequestInit & { json?: unknown; auth?: string | false } = {}) {
  const headers = new Headers(init.headers);
  if (init.json !== undefined) headers.set('content-type', 'application/json');
  if (init.auth !== false && path.startsWith('/v1/agent')) headers.set('authorization', `Bearer ${init.auth ?? TOKEN}`);
  const res = await (exports as any).default.fetch(
    new Request(`https://api.test${path}`, { ...init, headers, body: init.json !== undefined ? JSON.stringify(init.json) : init.body }),
  );
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: (text ? JSON.parse(text) : null) as J };
}

describe('public read API', () => {
  it('ranks full-text matches with bm25 and returns citable URLs', async () => {
    const r = await call('/v1/search?q=solar');
    expect(r.status).toBe(200);
    expect(r.headers.get('access-control-allow-origin')).toBe('*');
    expect(r.headers.get('cache-control')).toContain('s-maxage');
    const ids = r.body.results.map((e: J) => e.id);
    // Name match ranks above description-only matches; hidden records never appear.
    expect(ids[0]).toBe('ent_T0SOLARCOOP');
    expect(ids).toContain('ent_T0SOLAR101');
    expect(ids).not.toContain('ent_T0HIDDEN');
    expect(r.body.results[0].url).toMatch(/^https:\/\/[^/]+(\/openature-site)?\/businesses\/chiang-mai-solar-cooperative$/);
    expect(r.body.results[0].score).toBeGreaterThan(0);
  });

  it('matches prefixes, aliases and falls back to any word', async () => {
    expect((await call('/v1/search?q=coop')).body.results[0].id).toBe('ent_T0SOLARCOOP');
    expect((await call('/v1/search?q=CM%20Solar%20Coop')).body.results[0].id).toBe('ent_T0SOLARCOOP');
    const any = await call('/v1/search?q=compostable%20zebra');
    expect(any.body.match).toBe('any_word');
    expect(any.body.results[0].id).toBe('ent_T0GREENPACK');
  });

  it('filters by pillar, country (slug or ISO) and topic including sub-topics', async () => {
    expect((await call('/v1/search?q=solar&pillar=knowledge')).body.results.map((e: J) => e.id)).toEqual(['ent_T0SOLAR101']);
    const vn = (await call('/v1/search?country=VN')).body.results.map((e: J) => e.id).sort();
    expect(vn).toEqual(['ent_T0CAFE', 'ent_T0GREENPACK']);
    const energy = (await call('/v1/search?topic=energy')).body.results.map((e: J) => e.id).sort();
    expect(energy).toEqual(['ent_T0SOLAR101', 'ent_T0SOLARCOOP']);
    expect((await call('/v1/search?pillar=robots')).status).toBe(400);
  });

  it('returns an entity with topics, sources, facts and links in both directions', async () => {
    const r = await call('/v1/entities/chiang-mai-solar-cooperative');
    expect(r.status).toBe(200);
    const e = r.body;
    expect(e.id).toBe('ent_T0SOLARCOOP');
    expect(e.country).toEqual({ slug: 'thailand', name: 'Thailand' });
    expect(e.region.slug).toBe('chiang-mai');
    expect(e.topics.map((t: J) => t.slug)).toEqual(['solar-energy']);
    expect(e.sources[0]).toMatchObject({ url: 'https://news.example/solar-coop', quote: expect.stringContaining('40 temples') });
    expect(e.facts[0]).toMatchObject({ key: 'solar_capacity', value: '850', unit: 'kWp' });
    const links = e.links.map((l: J) => `${l.direction}:${l.relation}:${l.entity.id}`).sort();
    // The link from the hidden entity is not shown.
    expect(links).toEqual(['in:works_at:ent_T0PERSON', 'out:partners_with:ent_T0CAFE']);
    expect(e.links.find((l: J) => l.direction === 'in').entity.url).toContain('/people/anan-saelee');
  });

  it('resolves ids and old slugs, and 404s hidden records', async () => {
    expect((await call('/v1/entities/ent_T0SOLARCOOP')).body.slug).toBe('chiang-mai-solar-cooperative');
    expect((await call('/v1/entities/cm-solar-coop')).body.id).toBe('ent_T0SOLARCOOP');
    expect((await call('/v1/entities/hidden-solar-scam')).status).toBe(404);
  });

  it('builds the graph to depth 1 and 2', async () => {
    const d1 = (await call('/v1/entities/ent_T0PERSON/graph?depth=1')).body;
    expect(d1.nodes.map((n: J) => n.id).sort()).toEqual(['ent_T0PERSON', 'ent_T0SOLARCOOP']);
    const d2 = (await call('/v1/entities/ent_T0PERSON/graph?depth=2')).body;
    expect(d2.nodes.map((n: J) => n.id).sort()).toEqual(['ent_T0CAFE', 'ent_T0PERSON', 'ent_T0SOLARCOOP']);
    expect(d2.edges).toHaveLength(2);
    expect(d2.nodes.find((n: J) => n.id === 'ent_T0CAFE').depth).toBe(2);
  });

  it('lists articles, topics, regions and stats', async () => {
    const arts = (await call('/v1/articles?kind=guide')).body.results;
    expect(arts[0]).toMatchObject({ slug: 'how-to-put-solar-on-your-roof', url: expect.stringContaining('/journal/') });
    const art = (await call('/v1/articles/how-to-put-solar-on-your-roof')).body;
    expect(art.body_md).toContain('site survey');
    expect(art.entities[0].id).toBe('ent_T0SOLAR101');
    expect(art.sources[0].url).toBe('https://news.example/solar-coop');
    const topics = (await call('/v1/topics')).body.results;
    expect(topics.find((t: J) => t.slug === 'solar-energy').entity_count).toBe(2);
    const countries = (await call('/v1/regions?kind=country')).body.results;
    expect(countries.map((r: J) => r.slug)).toEqual(['thailand', 'vietnam']);
    const stats = (await call('/v1/stats')).body;
    expect(stats.entities).toBe(5);
    expect(stats.by_pillar.businesses).toBe(3);
    expect(stats.links).toBe(3);
  });

  it('answers CORS preflight', async () => {
    const r = await (exports as any).default.fetch(new Request('https://api.test/mcp', { method: 'OPTIONS' }));
    expect(r.status).toBe(204);
    expect(r.headers.get('access-control-allow-headers')).toContain('Mcp-Protocol-Version');
  });
});

describe('forms', () => {
  it('stores a valid newsletter signup once and rejects bad input', async () => {
    const ok = await call('/v1/forms/newsletter', { method: 'POST', json: { email: 'Someone@Example.org' }, headers: { 'cf-connecting-ip': '1.1.1.1' } });
    expect(ok.status).toBe(201);
    expect(ok.body.id).toMatch(/^sub_/);
    const again = await call('/v1/forms/newsletter', { method: 'POST', json: { email: 'someone@example.org' }, headers: { 'cf-connecting-ip': '1.1.1.2' } });
    expect(again.body.id).toBe(ok.body.id);
    const bad = await call('/v1/forms/newsletter', { method: 'POST', json: { email: 'nope' } });
    expect(bad.status).toBe(400);
    expect(bad.body.error.fields.email).toBeTruthy();
    expect((await call('/v1/forms/love-letter', { method: 'POST', json: {} })).status).toBe(404);
  });

  it('links corrections to the entity and rate-limits per IP', async () => {
    const headers = { 'cf-connecting-ip': '9.9.9.9' };
    const json = { entitySlug: 'mekong-eco-cafe', message: 'They moved to a new street in 2026.' };
    const first = await call('/v1/forms/correction', { method: 'POST', json, headers });
    expect(first.status).toBe(201);
    const row = await env.DB.prepare(`SELECT entity_id, kind FROM submissions WHERE id = ?`).bind(first.body.id).first<J>();
    expect(row).toEqual({ entity_id: 'ent_T0CAFE', kind: 'correction' });
    for (let i = 0; i < 4; i++) expect((await call('/v1/forms/correction', { method: 'POST', json, headers })).status).toBe(201);
    const limited = await call('/v1/forms/correction', { method: 'POST', json, headers });
    expect(limited.status).toBe(429);
  });
});

describe('agent API', () => {
  it('rejects missing or wrong tokens', async () => {
    expect((await call('/v1/agent/runs', { method: 'POST', json: {}, auth: false })).status).toBe(401);
    expect((await call('/v1/agent/runs', { method: 'POST', json: {}, auth: 'wrong' })).status).toBe(401);
    expect((await call('/v1/agent/hide', { method: 'POST', json: { id: 'ent_T0CAFE' }, auth: false })).status).toBe(401);
    const cafe = await env.DB.prepare(`SELECT status FROM entities WHERE id = 'ent_T0CAFE'`).first<J>();
    expect(cafe!.status).toBe('published');
  });

  it('records runs', async () => {
    const run = await call('/v1/agent/runs', { method: 'POST', json: { kind: 'research', brief: { topics: ['solar'] } } });
    expect(run.status).toBe(201);
    expect(run.body.run_id).toMatch(/^run_/);
    const done = await call(`/v1/agent/runs/${run.body.run_id}`, { method: 'PATCH', json: { finished: true, stats: { added: 1 }, summary: 'ok' } });
    expect(done.body.run).toMatchObject({ stats: { added: 1 }, summary: 'ok', finished_at: expect.any(String) });
  });

  it('looks up existing entities by name, alias, dedup key and website domain', async () => {
    const r = await call('/v1/agent/lookup', {
      method: 'POST',
      json: { names: ['Chiang Mai Solar Cooperative Co., Ltd.', 'cm solar coop', 'Unknown Org'], urls: ['https://cmsolarcoop.example/about', 'https://facebook.com/x'] },
    });
    expect(r.status).toBe(200);
    expect(r.body.names[0].matches[0]).toMatchObject({ match: 'dedup_key', entity: { id: 'ent_T0SOLARCOOP' } });
    expect(r.body.names[1].matches[0]).toMatchObject({ match: 'alias', entity: { id: 'ent_T0SOLARCOOP' } });
    expect(r.body.names[2].matches).toEqual([]);
    expect(r.body.urls[0].matches[0].entity.id).toBe('ent_T0SOLARCOOP');
    expect(r.body.urls[1].matches).toEqual([]);
  });

  it('upserts entities idempotently and never creates duplicates', async () => {
    const run = (await call('/v1/agent/runs', { method: 'POST', json: {} })).body.run_id;
    const input = {
      run_id: run, name: 'Saigon Refill Station', pillar: 'businesses', subtype: 'Refill Shop', country: 'VN',
      summary: 'Refill shop for household cleaning products.', website: 'https://saigonrefill.example',
      aliases: ['Saigon Refill'], topics: ['circular-economy', 'not-a-topic'],
      sources: [{ url: 'https://news.example/refill', title: 'Refill shops grow', kind: 'news', quote: 'Customers bring their own bottles.' }],
      facts: [{ key: 'employees', value: 6, unit: 'people', year: 2026, source_url: 'https://news.example/refill' }],
    };
    const a = await call('/v1/agent/entities', { method: 'POST', json: input });
    expect(a.status).toBe(201);
    expect(a.body).toMatchObject({ created: true, slug: 'saigon-refill-station', status: 'published' });
    expect(a.body.warnings).toEqual(['unknown topic "not-a-topic" ignored (see GET /v1/topics)']);

    // Same call again: same id, nothing new.
    const b = await call('/v1/agent/entities', { method: 'POST', json: input });
    expect(b.status).toBe(200);
    expect(b.body).toMatchObject({ id: a.body.id, created: false, matched_by: 'dedup_key' });

    // Different spelling with a legal suffix: same dedup key.
    const c = await call('/v1/agent/entities', { method: 'POST', json: { ...input, name: 'Saigon Refill Station Co., Ltd.', summary: 'Updated summary.' } });
    expect(c.body).toMatchObject({ id: a.body.id, created: false });

    // Known alias, no website: matched by alias.
    const d = await call('/v1/agent/entities', { method: 'POST', json: { name: 'Saigon Refill', pillar: 'businesses', country: 'vietnam', sources: input.sources } });
    expect(d.body).toMatchObject({ id: a.body.id, created: false });

    // Only the website domain is the same: matched by domain, and the new name becomes an alias.
    const e = await call('/v1/agent/entities', {
      method: 'POST', json: { name: 'SRS Vietnam', pillar: 'businesses', country: 'VN', website: 'https://www.saigonrefill.example/shop', sources: input.sources },
    });
    expect(e.body).toMatchObject({ id: a.body.id, created: false, matched_by: 'domain' });

    const counts = await env.DB.prepare(`SELECT
      (SELECT count(*) FROM entities WHERE dedup_key LIKE 'saigon%' OR name LIKE 'SRS%') AS entities,
      (SELECT count(*) FROM entity_sources WHERE entity_id = ?1) AS sources,
      (SELECT count(*) FROM facts WHERE entity_id = ?1) AS facts,
      (SELECT count(*) FROM entity_topics WHERE entity_id = ?1) AS topics,
      (SELECT summary FROM entities WHERE id = ?1) AS summary,
      (SELECT name FROM entities WHERE id = ?1) AS name`).bind(a.body.id).first<J>();
    expect(counts).toEqual({ entities: 1, sources: 1, facts: 1, topics: 1, summary: 'Updated summary.', name: 'Saigon Refill Station Co., Ltd.' });
    const aliases = (await env.DB.prepare(`SELECT alias FROM entity_aliases WHERE entity_id = ? ORDER BY alias`).bind(a.body.id).all<J>()).results.map((r) => r.alias);
    expect(aliases).toEqual(['SRS Vietnam', 'Saigon Refill', 'Saigon Refill Station', 'saigonrefill.example']);

    // It is searchable right away, including by alias (FTS kept in sync by triggers).
    expect((await call('/v1/search?q=SRS')).body.results[0].id).toBe(a.body.id);
  });

  it('requires a source for new entities and validates input', async () => {
    const r = await call('/v1/agent/entities', { method: 'POST', json: { name: 'No Source Org', pillar: 'businesses', country: 'TH' } });
    expect(r.status).toBe(400);
    expect(r.body.error.code).toBe('source_required');
    expect((await call('/v1/agent/entities', { method: 'POST', json: { name: 'X', pillar: 'aliens', sources: ['https://a.example'] } })).body.error.code).toBe('invalid_pillar');
    expect((await call('/v1/agent/entities', { method: 'POST', json: { name: 'X', pillar: 'places', country: 'Atlantis', sources: ['https://a.example'] } })).body.error.code).toBe('unknown_country');
  });

  it('keeps hidden entities hidden on upsert, and hide/unhide is an undo', async () => {
    const r = await call('/v1/agent/entities', {
      method: 'POST', json: { name: 'Hidden Solar Scam', pillar: 'businesses', country: 'TH', status: 'published', sources: ['https://b.example'] },
    });
    expect(r.body).toMatchObject({ id: 'ent_T0HIDDEN', created: false, status: 'hidden' });
    expect((await call('/v1/agent/hide', { method: 'POST', json: { id: 'mekong-eco-cafe' } })).body).toMatchObject({ type: 'entity', status: 'hidden' });
    expect((await call('/v1/entities/mekong-eco-cafe')).status).toBe(404);
    expect((await call('/v1/agent/unhide', { method: 'POST', json: { id: 'ent_T0CAFE' } })).body.status).toBe('published');
    expect((await call('/v1/entities/mekong-eco-cafe')).status).toBe(200);
  });

  it('upserts links without duplicates, treating partners_with as symmetric', async () => {
    const link = { from: 'greenpack-supplies', to: 'chiang-mai-solar-cooperative', relation: 'supplies', note: 'Packaging for events', source_url: 'https://greenpack.example/clients' };
    const a = await call('/v1/agent/links', { method: 'POST', json: link });
    expect(a.status).toBe(201);
    const b = await call('/v1/agent/links', { method: 'POST', json: link });
    expect(b.body).toMatchObject({ id: a.body.id, created: false });
    const rev = await call('/v1/agent/links', { method: 'POST', json: { from: 'ent_T0CAFE', to: 'ent_T0SOLARCOOP', relation: 'partners_with' } });
    expect(rev.body).toMatchObject({ id: 'lnk_T0PART', created: false });
    expect((await call('/v1/agent/links', { method: 'POST', json: { from: 'ent_T0CAFE', to: 'ent_T0CAFE', relation: 'supplies' } })).status).toBe(400);
    const hidden = await call('/v1/agent/hide', { method: 'POST', json: { id: a.body.id } });
    expect(hidden.body.status).toBe('deleted');
  });

  it('upserts articles by slug and candidates by name + url', async () => {
    const art = { title: 'Five refill shops in Saigon', kind: 'article', body_md: 'Text', entities: ['mekong-eco-cafe'], sources: ['https://news.example/refill'], topics: ['circular-economy'] };
    const a = await call('/v1/agent/articles', { method: 'POST', json: art });
    expect(a.status).toBe(201);
    const b = await call('/v1/agent/articles', { method: 'POST', json: { ...art, body_md: 'Better text' } });
    expect(b.body).toMatchObject({ id: a.body.id, created: false });
    expect((await call(`/v1/articles/${a.body.slug}`)).body.body_md).toBe('Better text');

    const cand = { name: 'Bangkok Compost Club', url: 'https://compost.example', country: 'TH', checks: { in_asia: true }, attempt: true };
    const c1 = await call('/v1/agent/candidates', { method: 'POST', json: cand });
    const c2 = await call('/v1/agent/candidates', { method: 'POST', json: { ...cand, status: 'held', reason: 'no second source' } });
    expect(c2.body).toMatchObject({ id: c1.body.id, created: false, attempts: 2 });
    const held = await call('/v1/agent/candidates?status=held');
    expect(held.body.candidates.map((r: J) => r.id)).toContain(c1.body.id);
    // attempts < max_attempts: 2 attempts is excluded at max 2, included at max 3.
    expect((await call('/v1/agent/candidates?status=held&max_attempts=2')).body.candidates.map((r: J) => r.id)).not.toContain(c1.body.id);
    expect((await call('/v1/agent/candidates?status=held&max_attempts=3')).body.candidates.map((r: J) => r.id)).toContain(c1.body.id);
    const set = await call('/v1/agent/candidates', { method: 'POST', json: { id: c1.body.id, name: cand.name, attempts: 0 } });
    expect(set.body.attempts).toBe(0);
  });
});

describe('agent API: shapes used by the research agent client', () => {
  it('lookup accepts dedup_keys and returns a flat matches list; URLs compare by host + path', async () => {
    const r = await call('/v1/agent/lookup', {
      method: 'POST',
      json: { names: ['CM Solar Coop'], urls: ['http://www.news.example/solar-coop/'], dedup_keys: ['greenpack-supplies|vietnam', 'nobody|x'] },
    });
    const flat = r.body.matches.map((m: J) => `${m.matched_on}:${m.query}:${m.id}`).sort();
    expect(flat).toEqual([
      'alias:CM Solar Coop:ent_T0SOLARCOOP',
      'dedup_key:greenpack-supplies|vietnam:ent_T0GREENPACK',
      'url:http://www.news.example/solar-coop/:ent_T0SOLARCOOP',
    ]);
    expect(r.body.matches[0]).toHaveProperty('website');
  });

  it('batch links inherit run_id and report a created count; articles take entity_ids and source_urls', async () => {
    const run = (await call('/v1/agent/runs', { method: 'POST', json: {} })).body.run_id;
    const links = await call('/v1/agent/links', {
      method: 'POST',
      json: { run_id: run, links: [{ from_id: 'ent_T0PERSON', to_id: 'ent_T0CAFE', relation: 'supports', documented: 1, source_url: 'https://news.example/x' }] },
    });
    expect(links.body.created).toBe(1);
    const row = await env.DB.prepare(`SELECT created_run FROM links WHERE id = ?`).bind(links.body.results[0].id).first<J>();
    expect(row!.created_run).toBe(run);
    const art = await call('/v1/agent/articles', {
      method: 'POST', json: { run_id: run, slug: 'weekly-1', kind: 'article', title: 'Weekly', body_md: 'x', entity_ids: ['ent_T0CAFE'], source_urls: ['https://news.example/x'] },
    });
    expect(art.status).toBe(201);
    const full = (await call('/v1/articles/weekly-1')).body;
    expect(full.entities[0].id).toBe('ent_T0CAFE');
    expect(full.sources[0].url).toBe('https://news.example/x');
    expect((await call(`/v1/agent/runs/${run}`, { method: 'PATCH', json: { finished: true } })).body.ok).toBe(true);
  });

  it('lists recently updated full entities with GET /v1/agent/entities?since=', async () => {
    await env.DB.prepare(`UPDATE entities SET updated_at = '2026-01-01T00:00:00.000Z' WHERE id = 'ent_T0GREENPACK'`).run();
    const before = new Date(Date.now() - 1000).toISOString();
    await call('/v1/agent/entities', { method: 'POST', json: { id: 'ent_T0CAFE', name: 'Mekong Eco Cafe', pillar: 'businesses', summary: 'Now with a repair corner.' } });
    const r = await call(`/v1/agent/entities?since=${encodeURIComponent(before)}&limit=10`);
    expect(r.status).toBe(200);
    const cafe = r.body.entities.find((e: J) => e.id === 'ent_T0CAFE');
    expect(cafe.summary).toBe('Now with a repair corner.');
    expect(cafe).toHaveProperty('links');
    expect(cafe).toHaveProperty('sources');
    expect(r.body.entities.map((e: J) => e.id)).not.toContain('ent_T0GREENPACK');
    expect((await call('/v1/agent/entities?since=yesterday')).status).toBe(400);
  });
});

describe('MCP server', () => {
  const rpc = (body: unknown) => call('/mcp', { method: 'POST', json: body, headers: { accept: 'application/json, text/event-stream' } });

  it('initializes and lists tools', async () => {
    const init = await rpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } });
    expect(init.body.result.protocolVersion).toBe('2025-06-18');
    expect(init.body.result.serverInfo.name).toBe('openature');
    const note = await (exports as any).default.fetch(new Request('https://api.test/mcp', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) }));
    expect(note.status).toBe(202);
    const list = await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    expect(list.body.result.tools.map((t: J) => t.name)).toEqual([
      'search', 'get_entity', 'get_graph', 'find_suppliers', 'list_practices', 'get_report_insights', 'list_articles',
    ]);
  });

  it('calls tools and every result carries a citable URL', async () => {
    const s = await rpc({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'search', arguments: { query: 'solar', pillar: 'businesses' } } });
    expect(s.body.result.isError).toBe(false);
    expect(s.body.result.structuredContent.results[0]).toMatchObject({ id: 'ent_T0SOLARCOOP', url: expect.stringMatching(/^https:\/\//) });
    expect(JSON.parse(s.body.result.content[0].text).results[0].url).toContain('chiang-mai-solar-cooperative');

    const sup = await rpc({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'find_suppliers', arguments: { country: 'vietnam' } } });
    expect(sup.body.result.structuredContent.results.map((r: J) => r.id)).toEqual(['ent_T0GREENPACK']);

    const ins = await rpc({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'get_report_insights', arguments: { query: 'greenpack' } } });
    expect(ins.body.result.structuredContent.results[0]).toMatchObject({ key: 'recycled_material', source_url: 'https://greenpack.example/report-2025.pdf', entity: { url: expect.stringContaining('/businesses/greenpack-supplies') } });

    const pr = await rpc({ jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'list_practices', arguments: { query: 'solar' } } });
    expect(pr.body.result.structuredContent.results[0].id).toBe('ent_T0SOLAR101');

    const g = await rpc({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'get_graph', arguments: { id: 'greenpack-supplies' } } });
    expect(g.body.result.structuredContent.edges[0].relation).toBe('supplies');

    const art = await rpc({ jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'list_articles', arguments: { kind: 'guide' } } });
    expect(art.body.result.structuredContent.results[0].url).toContain('/journal/how-to-put-solar-on-your-roof');

    const missing = await rpc({ jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'get_entity', arguments: { id: 'hidden-solar-scam' } } });
    expect(missing.body.result.isError).toBe(true);
  });

  it('returns JSON-RPC errors for unknown methods, tools and bad JSON', async () => {
    expect((await rpc({ jsonrpc: '2.0', id: 10, method: 'nope' })).body.error.code).toBe(-32601);
    expect((await rpc({ jsonrpc: '2.0', id: 11, method: 'tools/call', params: { name: 'nope' } })).body.error.code).toBe(-32602);
    const bad = await (exports as any).default.fetch(new Request('https://api.test/mcp', { method: 'POST', body: '{' }));
    expect(bad.status).toBe(400);
    expect((await (exports as any).default.fetch(new Request('https://api.test/mcp'))).status).toBe(405);
  });
});

describe('open dataset export', () => {
  it('returns every public record with sources, facts, links and articles, and nothing private', async () => {
    const r = await call('/v1/export');
    expect(r.status).toBe(200);
    expect(r.body.licence).toContain('CC BY');
    const ids = r.body.entities.map((e: J) => e.id);
    expect(ids).toContain('ent_T0SOLARCOOP');
    expect(ids).not.toContain('ent_T0HIDDEN');
    const coop = r.body.entities.find((e: J) => e.id === 'ent_T0SOLARCOOP');
    expect(coop.country.slug).toBe('thailand');
    expect(Array.isArray(coop.sources)).toBe(true);
    expect(Array.isArray(coop.topics)).toBe(true);
    expect(typeof coop.attrs).toBe('object');
    // Private columns stay private.
    const text = JSON.stringify(r.body);
    expect(text).not.toContain('dedup_key');
    expect(text).not.toContain('created_run');
    expect(text).not.toContain('submissions');
    // Links only between visible records.
    for (const l of r.body.links) {
      expect(ids).toContain(l.from);
      expect(ids).toContain(l.to);
    }
    expect(r.body.articles.length).toBeGreaterThan(0);
    expect(typeof r.body.articles[0].body_md).toBe('string');
  });
});
