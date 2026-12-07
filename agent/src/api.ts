import type { ArticleIn, CandidateIn, EntityIn, EntityOut, LinkIn, Match, Region, Topic } from './types.ts';
import type { RunLog } from './log.ts';
import { newId } from '../../db/ids.ts';

/** The agent API from docs/IMPLEMENTATION.md (plus two read endpoints, see agent/README.md). */
export interface AgentApi {
  createRun(brief: unknown): Promise<string>;
  finishRun(id: string, stats: unknown, summary: string): Promise<void>;
  topics(): Promise<Topic[]>;
  regions(): Promise<Region[]>;
  lookup(names: string[], urls: string[], dedupKeys?: string[]): Promise<Match[]>;
  upsertEntity(e: EntityIn): Promise<{ id: string; slug: string; created: boolean }>;
  addLinks(runId: string, links: LinkIn[]): Promise<number>;
  saveCandidate(c: CandidateIn): Promise<string>;
  heldCandidates(maxAttempts: number, limit: number): Promise<(CandidateIn & { id: string })[]>;
  newCandidates(maxAttempts: number, limit: number): Promise<(CandidateIn & { id: string })[]>;
  recentEntities(sinceIso: string, limit: number): Promise<EntityOut[]>;
  recentArticles(limit: number): Promise<{ slug: string; kind: string; title: string; published_at?: string | null }[]>;
  addArticle(a: ArticleIn): Promise<{ id: string; slug: string }>;
}

export class HttpApi implements AgentApi {
  constructor(private base: string, private token: string | undefined, private log: RunLog) {}

  private async req<T>(method: string, path: string, body?: unknown, auth = true): Promise<T> {
    let lastErr = '';
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(this.base.replace(/\/$/, '') + path, {
          method,
          signal: AbortSignal.timeout(30_000),
          headers: {
            'Content-Type': 'application/json',
            ...(auth && this.token ? { Authorization: `Bearer ${this.token}` } : {}),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        if (res.status >= 500 || res.status === 429) { lastErr = `HTTP ${res.status}`; await new Promise((r) => setTimeout(r, 2000 * (attempt + 1))); continue; }
        const text = await res.text();
        if (!res.ok) throw new Error(`${method} ${path} → HTTP ${res.status}: ${text.slice(0, 300)}`); // errors: { error: { code, message } }
        return (text ? JSON.parse(text) : {}) as T;
      } catch (e) {
        lastErr = String(e);
        if (String(e).includes('→ HTTP 4')) throw e;
      }
    }
    throw new Error(`${method} ${path} failed: ${lastErr}`);
  }

  async createRun(brief: unknown) { return (await this.req<{ run_id: string }>('POST', '/v1/agent/runs', { kind: 'research', brief })).run_id; }
  async finishRun(id: string, stats: unknown, summary: string) { await this.req('PATCH', `/v1/agent/runs/${id}`, { finished: true, stats, summary }); }
  async topics() { const r = await this.req<{ results?: Topic[]; topics?: Topic[] }>('GET', '/v1/topics', undefined, false); return r.results ?? r.topics ?? []; }
  async regions() { const r = await this.req<{ results?: Region[]; regions?: Region[] }>('GET', '/v1/regions', undefined, false); return r.results ?? r.regions ?? []; }
  async lookup(names: string[], urls: string[], dedup_keys: string[] = []) {
    return (await this.req<{ matches: Match[] }>('POST', '/v1/agent/lookup', { names, urls, dedup_keys })).matches ?? [];
  }
  async upsertEntity(e: EntityIn) { return this.req<{ id: string; slug: string; created: boolean }>('POST', '/v1/agent/entities', e); }
  async addLinks(run_id: string, links: LinkIn[]) {
    if (!links.length) return 0;
    return (await this.req<{ created: number }>('POST', '/v1/agent/links', { run_id, links })).created ?? 0;
  }
  async saveCandidate(c: CandidateIn) { return (await this.req<{ id: string }>('POST', '/v1/agent/candidates', c)).id; }
  private async candidates(status: string, maxAttempts: number, limit: number) {
    try {
      return (await this.req<{ candidates: (CandidateIn & { id: string })[] }>('GET', `/v1/agent/candidates?status=${status}&max_attempts=${maxAttempts}&limit=${limit}`)).candidates ?? [];
    } catch (e) { this.log.warn('api.candidates_unavailable', { status, error: String(e) }); return []; }
  }
  heldCandidates(maxAttempts: number, limit: number) { return this.candidates('held', maxAttempts, limit); }
  newCandidates(maxAttempts: number, limit: number) { return this.candidates('new', maxAttempts, limit); }
  async recentEntities(since: string, limit: number) {
    try {
      return (await this.req<{ entities: EntityOut[] }>('GET', `/v1/agent/entities?since=${encodeURIComponent(since)}&limit=${limit}`)).entities ?? [];
    } catch (e) { this.log.warn('api.recent_unavailable', { error: String(e) }); return []; }
  }
  async recentArticles(limit: number) {
    try { const r = await this.req<{ results?: any[]; articles?: any[] }>('GET', `/v1/articles?limit=${limit}`, undefined, false); return r.results ?? r.articles ?? []; }
    catch { return []; }
  }
  async addArticle(a: ArticleIn) { return this.req<{ id: string; slug: string }>('POST', '/v1/agent/articles', a); }
}

/**
 * Dry run: reads go to the real (or mock) API when reachable, writes are recorded and printed instead of sent.
 * Fake ids keep the pipeline going so links and articles can be shown too.
 */
export class DryRunApi implements AgentApi {
  writes: { call: string; body: unknown }[] = [];
  private fakeEntities: EntityOut[] = [];
  constructor(private inner: AgentApi | null, private log: RunLog) {}

  private record(call: string, body: unknown) { this.writes.push({ call, body }); this.log.info('dry_run.would_write', { call }); }
  private async read<T>(fn: (a: AgentApi) => Promise<T>, fallback: T): Promise<T> {
    if (!this.inner) return fallback;
    try { return await fn(this.inner); } catch (e) { this.log.warn('dry_run.read_failed', { error: String(e).slice(0, 200) }); return fallback; }
  }

  async createRun(brief: unknown) { this.record('POST /v1/agent/runs', { kind: 'research', brief }); return newId('run'); }
  async finishRun(id: string, stats: unknown, summary: string) { this.record(`PATCH /v1/agent/runs/${id}`, { stats, summary }); }
  topics() { return this.read((a) => a.topics(), []); }
  regions() { return this.read((a) => a.regions(), []); }
  lookup(n: string[], u: string[], k?: string[]) { return this.read((a) => a.lookup(n, u, k), []); }
  async upsertEntity(e: EntityIn) {
    this.record('POST /v1/agent/entities', e);
    const id = newId('ent');
    this.fakeEntities.push({ id, slug: e.dedup_key.split('|')[0], name: e.name, pillar: e.pillar, summary: e.summary, description: e.description, country: e.country, region: e.region, website: e.website, topics: e.topics, sources: e.sources.map((s) => ({ url: s.url, title: s.title, quote: s.quote })), facts: e.facts });
    return { id, slug: e.dedup_key.split('|')[0], created: true };
  }
  async addLinks(run_id: string, links: LinkIn[]) { if (links.length) this.record('POST /v1/agent/links', { run_id, links }); return links.length; }
  async saveCandidate(c: CandidateIn) { this.record('POST /v1/agent/candidates', c); return c.id ?? newId('cnd'); }
  heldCandidates(m: number, l: number) { return this.read((a) => a.heldCandidates(m, l), []); }
  newCandidates(m: number, l: number) { return this.read((a) => a.newCandidates(m, l), []); }
  async recentEntities(since: string, limit: number) {
    const real = await this.read((a) => a.recentEntities(since, limit), [] as EntityOut[]);
    return [...this.fakeEntities, ...real].slice(0, limit);
  }
  recentArticles(l: number) { return this.read((a) => a.recentArticles(l), []); }
  async addArticle(a: ArticleIn) { this.record('POST /v1/agent/articles', a); return { id: newId('art'), slug: a.slug }; }
}
