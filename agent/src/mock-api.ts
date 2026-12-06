/**
 * Local mock of the Openature agent API (docs/IMPLEMENTATION.md contract), for tests and dry runs
 * until the Cloudflare Worker is deployed. In memory, optionally saved to a JSON file.
 *   bun src/mock-api.ts [--port 8788] [--state mock-state.json] [--token dev-token]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { newId, dedupKey } from '../../db/ids.ts';
import { normUrl, slugify } from './util.ts';

type Row = Record<string, any>;
export type MockState = { runs: Row[]; entities: Row[]; links: Row[]; candidates: Row[]; articles: Row[]; topics: Row[]; regions: Row[] };

const COUNTRIES: [string, string, string, number, number][] = [
  ['thailand', 'Thailand', 'TH', 15.87, 100.99], ['vietnam', 'Vietnam', 'VN', 14.06, 108.28], ['indonesia', 'Indonesia', 'ID', -0.79, 113.92],
  ['malaysia', 'Malaysia', 'MY', 4.21, 101.98], ['philippines', 'Philippines', 'PH', 12.88, 121.77], ['singapore', 'Singapore', 'SG', 1.35, 103.82],
  ['cambodia', 'Cambodia', 'KH', 12.57, 104.99], ['laos', 'Laos', 'LA', 19.86, 102.5], ['india', 'India', 'IN', 20.59, 78.96],
  ['japan', 'Japan', 'JP', 36.2, 138.25], ['south-korea', 'South Korea', 'KR', 35.91, 127.77], ['taiwan', 'Taiwan', 'TW', 23.7, 120.96],
  ['sri-lanka', 'Sri Lanka', 'LK', 7.87, 80.77], ['nepal', 'Nepal', 'NP', 28.39, 84.12], ['bangladesh', 'Bangladesh', 'BD', 23.68, 90.36],
];
const CITIES: [string, string, string][] = [
  ['bangkok', 'Bangkok', 'thailand'], ['chiang-mai', 'Chiang Mai', 'thailand'], ['ho-chi-minh-city', 'Ho Chi Minh City', 'vietnam'],
  ['hanoi', 'Hanoi', 'vietnam'], ['bali', 'Bali', 'indonesia'], ['jakarta', 'Jakarta', 'indonesia'], ['kuala-lumpur', 'Kuala Lumpur', 'malaysia'],
  ['manila', 'Manila', 'philippines'], ['bengaluru', 'Bengaluru', 'india'], ['tokyo', 'Tokyo', 'japan'], ['seoul', 'Seoul', 'south-korea'],
];
const TOPICS: [string, string][] = [
  ['solar-energy', 'Solar energy'], ['circular-economy', 'Circular economy'], ['zero-waste', 'Zero waste'],
  ['regenerative-agriculture', 'Regenerative agriculture'], ['sustainable-tourism', 'Sustainable tourism'], ['eco-building', 'Eco building'],
  ['clean-transport', 'Clean transport'], ['conservation', 'Conservation'], ['sustainable-fashion', 'Sustainable fashion'], ['water', 'Water'],
];

export function seedState(): MockState {
  const regions: Row[] = [{ id: newId('reg'), slug: 'asia', name: 'Asia', kind: 'continent', parent_id: null }];
  for (const [slug, name, iso, lat, lng] of COUNTRIES) regions.push({ id: newId('reg'), slug, name, kind: 'country', parent_id: regions[0].id, iso_code: iso, lat, lng });
  for (const [slug, name, country] of CITIES) regions.push({ id: newId('reg'), slug, name, kind: 'city', parent_id: regions.find((r) => r.slug === country)!.id });
  const topics = TOPICS.map(([slug, name]) => ({ id: newId('top'), slug, name, parent_id: null }));
  const entities: Row[] = [{
    id: newId('ent'), slug: 'xindeng-mindful-peace-academy', pillar: 'communities', name: 'Xindeng Mindful Peace Academy',
    summary: 'Existing record (seed).', country: 'thailand', region: 'chiang-mai', website: null, status: 'published',
    dedup_key: dedupKey('Xindeng Mindful Peace Academy', 'thailand'), aliases: [], topics: [], sources: [], facts: [], created_at: new Date(0).toISOString(),
  }];
  return { runs: [], entities, links: [], candidates: [], articles: [], topics, regions };
}

export function createMockHandler(state: MockState, token = 'dev-token', onChange: () => void = () => {}) {
  const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'Content-Type': 'application/json' } });
  const now = () => new Date().toISOString();

  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    const p = url.pathname, m = req.method;
    const body: any = m === 'GET' ? null : await req.json().catch(() => ({}));

    if (m === 'GET' && p === '/v1/topics') return json({ results: state.topics });
    if (m === 'GET' && p === '/v1/regions') return json({ results: state.regions });
    if (m === 'GET' && p === '/v1/articles') return json({ results: state.articles.slice(-Number(url.searchParams.get('limit') ?? 20)).reverse() });
    if (m === 'GET' && p === '/v1/stats') return json({ entities: state.entities.length, links: state.links.length, articles: state.articles.length });

    if (!p.startsWith('/v1/agent/')) return json({ error: 'not found' }, 404);
    if (req.headers.get('authorization') !== `Bearer ${token}`) return json({ error: 'unauthorized' }, 401);
    const changed = (v: Response) => { onChange(); return v; };

    if (m === 'POST' && p === '/v1/agent/runs') {
      const run = { id: newId('run'), kind: body.kind ?? 'research', brief: body.brief, started_at: now(), stats: {}, summary: null };
      state.runs.push(run); return changed(json({ run_id: run.id }));
    }
    const runMatch = p.match(/^\/v1\/agent\/runs\/(run_[A-Z0-9]+)$/);
    if (m === 'PATCH' && runMatch) {
      const run = state.runs.find((r) => r.id === runMatch[1]);
      if (!run) return json({ error: 'no such run' }, 404);
      Object.assign(run, { finished_at: body.finished ? now() : run.finished_at, stats: body.stats ?? run.stats, summary: body.summary ?? run.summary });
      return changed(json({ ok: true }));
    }
    if (m === 'POST' && p === '/v1/agent/lookup') {
      const matches: Row[] = [];
      const visible = state.entities.filter((e) => e.status !== 'hidden');
      const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      for (const q of body.names ?? []) for (const e of visible) {
        if (norm(e.name) === norm(q)) matches.push({ ...pick(e), matched_on: 'name', query: q });
        else if ((e.aliases ?? []).some((a: Row) => norm(a.alias) === norm(q))) matches.push({ ...pick(e), matched_on: 'alias', query: q });
      }
      for (const q of body.urls ?? []) for (const e of visible) {
        const urls = [e.website, ...(e.sources ?? []).map((s: Row) => s.url)].filter(Boolean).map(normUrl);
        if (urls.includes(normUrl(q))) matches.push({ ...pick(e), matched_on: 'url', query: q });
      }
      for (const q of body.dedup_keys ?? []) for (const e of visible) if (e.dedup_key === q) matches.push({ ...pick(e), matched_on: 'dedup_key', query: q });
      return json({ matches });
    }
    if (m === 'POST' && p === '/v1/agent/entities') {
      const err = validateEntity(body, state);
      if (err) return json({ error: { code: err.startsWith('at least one source') ? 'source_required' : err.startsWith('unknown country') ? 'unknown_country' : 'invalid', message: err } }, 422);
      const existing = state.entities.find((e) => e.dedup_key === body.dedup_key);
      if (existing) { Object.assign(existing, { ...body, id: existing.id, slug: existing.slug, updated_at: now() }); return changed(json({ id: existing.id, slug: existing.slug, created: false })); }
      let slug = slugify(body.name) || 'entity';
      if (state.entities.some((e) => e.slug === slug)) slug = `${slug}-${slugify(body.country)}`;
      const e = { ...body, id: newId('ent'), slug, created_run: body.run_id, created_at: now(), updated_at: now() };
      state.entities.push(e); return changed(json({ id: e.id, slug, created: true }, 201));
    }
    if (m === 'POST' && p === '/v1/agent/links') {
      let created = 0;
      for (const l of body.links ?? []) {
        if (!state.entities.some((e) => e.id === l.from_id) || !state.entities.some((e) => e.id === l.to_id)) continue;
        if (state.links.some((x) => x.from_id === l.from_id && x.to_id === l.to_id && x.relation === l.relation)) continue;
        state.links.push({ ...l, id: newId('lnk'), created_run: body.run_id, created_at: now() }); created++;
      }
      return changed(json({ created }));
    }
    if (m === 'POST' && p === '/v1/agent/candidates') {
      const existing = body.id && state.candidates.find((c) => c.id === body.id);
      if (existing) { Object.assign(existing, body, { updated_at: now() }); return changed(json({ id: existing.id })); }
      const c = { ...body, id: newId('cnd'), created_at: now(), updated_at: now() };
      state.candidates.push(c); return changed(json({ id: c.id }, 201));
    }
    if (m === 'GET' && p === '/v1/agent/candidates') {
      const status = url.searchParams.get('status') ?? 'held';
      const max = Number(url.searchParams.get('max_attempts') ?? 3), limit = Number(url.searchParams.get('limit') ?? 50);
      return json({ candidates: state.candidates.filter((c) => c.status === status && (c.attempts ?? 0) < max).slice(0, limit) });
    }
    if (m === 'GET' && p === '/v1/agent/entities') {
      const since = url.searchParams.get('since') ?? '1970-01-01', limit = Number(url.searchParams.get('limit') ?? 50);
      return json({ entities: state.entities.filter((e) => e.status === 'published' && (e.updated_at ?? e.created_at) >= since).slice(-limit) });
    }
    if (m === 'POST' && p === '/v1/agent/articles') {
      if (!body.title || !body.body_md || !(body.source_urls ?? []).length) return json({ error: 'title, body_md and source_urls are required' }, 422);
      const a = { ...body, id: newId('art'), status: 'published', published_at: now() };
      state.articles.push(a); return changed(json({ id: a.id, slug: a.slug }, 201));
    }
    if (m === 'POST' && p === '/v1/agent/hide') {
      const e = state.entities.find((x) => x.id === body.id) ?? state.articles.find((x) => x.id === body.id);
      if (!e) return json({ error: 'not found' }, 404);
      e.status = 'hidden'; return changed(json({ ok: true }));
    }
    return json({ error: 'not found' }, 404);
  };
}

const pick = (e: Row) => ({ id: e.id, name: e.name, slug: e.slug, pillar: e.pillar, country: e.country, website: e.website ?? null });

/** Same rules the real API should enforce, so the mock catches agent bugs. */
export function validateEntity(b: any, state: MockState): string | null {
  const pillars = ['businesses', 'people', 'places', 'communities', 'experiences', 'knowledge'];
  if (!b.name || !b.dedup_key || !b.summary) return 'name, dedup_key and summary are required';
  if (!pillars.includes(b.pillar)) return `bad pillar ${b.pillar}`;
  if (!state.regions.some((r) => r.slug === b.country && r.kind === 'country')) return `unknown country ${b.country}`;
  if (b.region && !state.regions.some((r) => r.slug === b.region)) return `unknown region ${b.region}`;
  if (!Array.isArray(b.sources) || !b.sources.length) return 'at least one source is required';
  for (const s of b.sources) { try { new URL(s.url); } catch { return `bad source url ${s.url}`; } if (s.quote && s.quote.split(/\s+/).length > 30) return 'quote over 30 words'; }
  for (const t of b.topics ?? []) if (!state.topics.some((x) => x.slug === t)) return `unknown topic ${t}`;
  return null;
}

if (import.meta.main) {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
  const port = Number(arg('--port', '8788')), file = arg('--state', ''), token = arg('--token', process.env.AGENT_TOKEN || 'dev-token');
  const state: MockState = file && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : seedState();
  const save = () => { if (file) writeFileSync(file, JSON.stringify(state, null, 1)); };
  save();
  Bun.serve({ port, hostname: '127.0.0.1', fetch: createMockHandler(state, token, save) });
  console.log(`mock agent API on http://127.0.0.1:${port} (token ${token === 'dev-token' ? 'dev-token' : 'from env'})${file ? `, state in ${file}` : ''}`);
}
