import { describe, expect, test } from 'bun:test';
import { createMockHandler, seedState, type MockState } from '../src/mock-api.ts';
import { HttpApi, DryRunApi } from '../src/api.ts';
import { loadConfig } from '../src/config.ts';
import { RunLog } from '../src/log.ts';
import { runResearch } from '../src/research.ts';
import { writeArticles } from '../src/articles.ts';
import { summaryText, type RunStats } from '../src/notify.ts';
import type { Decision, Question } from '../src/jev.ts';
import { tmpdir } from 'node:os';

const PAGE = (name: string) => `${name} is a community-run zero waste refill shop in Chiang Mai, Thailand, founded in 2020. It has diverted 3,000 kg of plastic. It partners with Xindeng Mindful Peace Academy for workshops.`;

/** Fake web: discovery returns three leads; every page describes the lead. No network. */
function fakeFetcher() {
  const names = ['Refill Hub Chiang Mai', 'Lanna Zero Waste Co-op', 'Spam Listing Ltd'];
  return {
    async json(url: string) {
      if (url.includes('list=search')) return { query: { search: names.map((t) => ({ title: t, snippet: '' })) } };
      if (url.includes('page/summary')) { const t = decodeURIComponent(url.split('/').pop()!).replace(/_/g, ' '); return { title: t, description: 'zero waste refill shop business in Thailand', extract: PAGE(t), content_urls: { desktop: { page: `https://en.wikipedia.org/wiki/${t.replace(/ /g, '_')}` } } }; }
      return null;
    },
    async get(url: string) {
      if (url.includes('feed') || url.includes('gdelt')) return { url, finalUrl: url, status: 200, contentType: 'application/xml', body: '<rss></rss>', text: '' };
      const t = decodeURIComponent(url.split('/wiki/')[1] ?? '').replace(/_/g, ' ');
      return { url, finalUrl: url, status: 200, contentType: 'text/html', body: '', title: t, text: PAGE(t) };
    },
    async alive() { return 200; },
  } as any;
}

/** Fake models: Jev says yes except for the spam lead; the extractor copies from the page. */
function fakeModels() {
  const decider = {
    jevDisabled: null,
    stats: { jev: 0, fallback: 0, failed: 0, costUsd: 0 },
    async decide(state: string, qs: Record<string, Question>): Promise<Decision> {
      const spam = state.includes('Spam');
      const a: any = {};
      for (const [k, q] of Object.entries(qs)) {
        if (q.type === 'noul') a[k] = { type: 'noul', noul: spam && k === 'sustainability' ? 0.1 : 0.95 };
        if (q.type === 'choice') a[k] = { type: 'choice', choice: k === 'pillar' ? 'businesses' : 'zero-waste' };
        if (q.type === 'score') a[k] = { type: 'score', score: 7 };
      }
      return { answers: a, via: 'fake-jev', cost: 0 };
    },
  } as any;
  const llm = {
    usage: { calls: 0, failures: 0, byModel: {}, costUsd: 0 },
    async json(system: string, user: string) {
      if (system.includes('extract database records')) {
        const name = user.match(/CANDIDATE: (.+?)(?: \(|,|\n)/)![1];
        return { model: 'fake', value: { name, pillar: 'businesses', subtype: 'Refill shop', summary: `${name} is a zero waste refill shop in Chiang Mai.`, country: 'thailand', region: 'chiang-mai', topics: ['zero-waste'],
          facts: [{ key: 'plastic_diverted', value: '3,000', unit: 'kg', source: 1 }, { key: 'revenue', value: '9 million', unit: 'USD', source: 1 }],
          quotes: [{ source: 1, quote: 'It has diverted 3,000 kg of plastic.' }],
          related: [{ name: 'Xindeng Mindful Peace Academy', relation: 'partners_with', note: 'workshops', source: 1 }] } };
      }
      if (system.includes('how-to guides') || system.includes('articles')) {
        const urls = [...user.matchAll(/Source: (\S+)/g)].map((m) => m[1]);
        return { model: 'fake', value: { title: 'Refill shops in Chiang Mai', summary: 'Where to refill.', body_md: `## Refill\n${urls.map((u) => `A shop [source](${u}).`).join('\n')}\n${'Plain words. '.repeat(40)}\n## Sources\n${urls.map((u) => `- ${u}`).join('\n')}` } };
      }
      return null;
    },
  } as any;
  return { decider, llm };
}

function newStats(dry = false): RunStats {
  return { run_id: '', dry_run: dry, started_at: new Date().toISOString(), leads: 0, duplicates: 0, rejected: 0, researched: 0, published: 0, held: 0, retried: 0, links: 0, articles: 0, errors: 0, checks_via: {}, jev_cost_usd: 0, llm_calls: 0, added: [], connections: [], articles_written: [], held_back: [], notes: [] };
}

async function setup(state: MockState) {
  const server = Bun.serve({ port: 0, hostname: '127.0.0.1', fetch: createMockHandler(state, 'tkn') });
  const log = new RunLog(tmpdir(), true);
  return { server, log, api: new HttpApi(`http://127.0.0.1:${server.port}`, 'tkn', log) };
}

describe('pipeline against the mock API', () => {
  test('publishes checked records with sources, links them, rejects spam, writes an article', async () => {
    const state = seedState();
    const { server, log, api } = await setup(state);
    const cfg = { ...loadConfig(), rss: ['https://x/feed'] };
    cfg.limits = { ...cfg.limits, briefQueries: 1, reportQueries: 0, minRecordsPerArticle: 2 };
    const { decider, llm } = fakeModels();
    const topics = await api.topics(), regions = await api.regions();
    const runId = await api.createRun({});
    const stats = newStats(); stats.run_id = runId;
    const brief = { seed: 1, date: '', news: { topics: [], countries: [] }, reports: [], queries: [{ topic: 'zero-waste', topicName: 'Zero waste', place: 'chiang-mai', placeName: 'Chiang Mai', country: 'thailand', kind: 'city', source: 'wikipedia' as const }] };
    await runResearch({ api, cfg, log, fetcher: fakeFetcher(), llm, decider, deadline: Date.now() + 60000 }, runId, brief, topics, regions, stats);

    expect(stats.published).toBe(2);
    expect(stats.rejected).toBe(1);
    const ents = state.entities.filter((e) => e.created_run === runId);
    expect(ents.map((e) => e.name).sort()).toEqual(['Lanna Zero Waste Co-op', 'Refill Hub Chiang Mai']);
    for (const e of ents) {
      expect(e.sources.length).toBeGreaterThan(0);
      expect(e.facts.map((f: any) => f.key)).toEqual(['plastic_diverted']); // invented revenue dropped
    }
    expect(state.links.length).toBe(2); // both linked to the existing seed entity
    expect(state.candidates.find((c) => c.name === 'Spam Listing Ltd')?.status).toBe('rejected');

    const art = await writeArticles(api, llm, cfg, log, runId);
    expect(art.written).toHaveLength(1);
    expect(state.articles[0].source_urls.length).toBe(2);

    // A second run finds the same leads: all duplicates now.
    const stats2 = newStats();
    await runResearch({ api, cfg, log, fetcher: fakeFetcher(), llm, decider, deadline: Date.now() + 60000 }, await api.createRun({}), brief, topics, regions, stats2);
    expect(stats2.published).toBe(0);
    expect(stats2.duplicates).toBeGreaterThanOrEqual(2);
    expect(summaryText(stats)).toContain('Added 2');
    server.stop(true);
  });

  test('dry run writes nothing', async () => {
    const state = seedState();
    const { server, log, api } = await setup(state);
    const dry = new DryRunApi(api, log);
    const cfg = { ...loadConfig(), rss: [] };
    cfg.limits = { ...cfg.limits, reportQueries: 0 };
    const { decider, llm } = fakeModels();
    const stats = newStats(true);
    const brief = { seed: 1, date: '', news: { topics: [], countries: [] }, reports: [], queries: [{ topic: 'zero-waste', topicName: 'Zero waste', place: 'chiang-mai', placeName: 'Chiang Mai', country: 'thailand', kind: 'city', source: 'wikipedia' as const }] };
    await runResearch({ api: dry, cfg, log, fetcher: fakeFetcher(), llm, decider, deadline: Date.now() + 60000 }, await dry.createRun({}), brief, await dry.topics(), await dry.regions(), stats);
    expect(stats.published).toBe(2);
    expect(state.entities.length).toBe(1);
    expect(state.candidates.length).toBe(0);
    expect(dry.writes.filter((w) => w.call === 'POST /v1/agent/entities')).toHaveLength(2);
    server.stop(true);
  });

  test('held candidates are retried and given up after max attempts', async () => {
    const state = seedState();
    const { server, log, api } = await setup(state);
    const cfg = loadConfig();
    const id = await api.saveCandidate({ run_id: 'run_x', name: 'Old Lead', payload: { lead: { name: 'Old Lead', snippet: 'x', via: 'wikipedia' } }, checks: {}, status: 'held', attempts: 2 });
    const held = await api.heldCandidates(cfg.limits.maxAttempts, 10);
    expect(held.map((h) => h.id)).toEqual([id]);
    state.candidates[0].attempts = 3;
    expect(await api.heldCandidates(cfg.limits.maxAttempts, 10)).toHaveLength(0);
    server.stop(true);
  });

  test('mock API enforces sources and auth', async () => {
    const state = seedState();
    const { server, api } = await setup(state);
    await expect(api.upsertEntity({ run_id: 'r', dedup_key: 'x|thailand', pillar: 'places', name: 'X', summary: 's', country: 'thailand', status: 'published', evidence: 'source_reported', confidence: 1, aliases: [], topics: [], sources: [], facts: [] })).rejects.toThrow('422');
    const res = await fetch(`http://127.0.0.1:${server.port}/v1/agent/runs`, { method: 'POST', body: '{}' });
    expect(res.status).toBe(401);
    server.stop(true);
  });
});

describe('fieldbook leads', () => {
  test('uses specific pages, skips generic catalog rows, keeps imported payload, links to the event', async () => {
    const state = seedState();
    const expo = state.entities[0];
    const mk = (name: string, url: string | null, row: Record<string, string>) => ({ id: `cnd_${name.replace(/\W/g, '')}`, run_id: 'run_import', name, url, pillar: 'businesses', country: 'Thailand', payload: { origin: 'SX2026/Проекты', row, related: { entity_id: expo.id, source: 'Sustainability Expo 2026' } }, checks: {}, status: 'new', attempts: 0 });
    state.candidates.push(
      mk('Refill Hub Chiang Mai', 'https://en.wikipedia.org/wiki/Refill_Hub_Chiang_Mai', { 'Приоритет Openature': 'Высокий' }),
      mk('Booth Only', 'https://www.sustainabilityexpo.com/sx/market_place', { 'Описание проекта': 'Не установлено' }),
      mk('No Url', null, {}),
    );
    const { server, log, api } = await setup(state);
    const cfg = { ...loadConfig(), rss: [] };
    cfg.limits = { ...cfg.limits, reportQueries: 0 };
    const { decider, llm } = fakeModels();
    const runId = await api.createRun({});
    const stats = newStats(); stats.run_id = runId;
    const brief = { seed: 1, date: '', news: { topics: [], countries: [] }, reports: [], queries: [] };
    await runResearch({ api, cfg, log, fetcher: fakeFetcher(), llm, decider, deadline: Date.now() + 60000 }, runId, brief, await api.topics(), await api.regions(), stats);
    expect(stats.published).toBe(1);
    const c = state.candidates.find((x) => x.name === 'Refill Hub Chiang Mai')!;
    expect(c.status).toBe('published');
    expect(c.payload.origin).toBe('SX2026/Проекты');
    expect(state.candidates.find((x) => x.name === 'Booth Only')!.status).toBe('new');
    expect(state.links.some((l) => l.to_id === expo.id && l.relation === 'presented_at')).toBe(true);
    server.stop(true);
  });
});
