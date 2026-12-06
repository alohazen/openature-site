import type { AgentApi } from './api.ts';
import type { Config } from './config.ts';
import type { Decider } from './jev.ts';
import type { Fetcher } from './fetcher.ts';
import type { LLM } from './llm.ts';
import type { RunLog } from './log.ts';
import type { RunStats } from './notify.ts';
import type { CandidateIn, EntityIn, Lead, LinkIn, Region, Topic } from './types.ts';
import { buildBrief, wikipediaQuery, type Brief } from './brief.ts';
import { wikipediaLeads } from './discover/wikipedia.ts';
import { osmLeads } from './discover/osm.ts';
import { gdeltItems, rssItems } from './discover/news.ts';
import { leadsFromNews } from './newsleads.ts';
import { fieldbookToLeads } from './discover/fieldbook.ts';
import { quickCheck, finalCheck } from './checks.ts';
import { extractRecord, gatherSources, sourcesText } from './extract.ts';
import { dedupKey } from '../../db/ids.ts';
import { normUrl } from './util.ts';

export type Ctx = { api: AgentApi; cfg: Config; log: RunLog; fetcher: Fetcher; llm: LLM; decider: Decider; deadline: number; maxLeads?: number };

const timeUp = (c: Ctx) => Date.now() > c.deadline;

/** Take one lead from each source in turn, so one noisy query cannot fill the whole run. */
export function interleave(groups: Lead[][]): Lead[] {
  const out: Lead[] = [];
  const g = groups.map((x) => [...x]);
  while (g.some((x) => x.length)) for (const x of g) { const l = x.shift(); if (l) out.push(l); }
  return out;
}

/** Candidate payload: keep what was imported (Fieldbook origin, row, related) and add the lead. */
export function payloadFor(lead: Lead): Record<string, unknown> {
  const fb = (lead.attrs?.fieldbook ?? null) as Record<string, unknown> | null;
  return { ...(fb ?? {}), lead };
}

export async function discover(c: Ctx, brief: Brief, topics: Topic[], regions: Region[]): Promise<Lead[][]> {
  const { cfg, fetcher: f, log } = c;
  const groups: Lead[][] = [];
  const countries = regions.filter((r) => r.kind === 'country');
  for (const q of brief.queries) {
    if (timeUp(c)) break;
    const hint: Partial<Lead> = { country: q.country, region: q.kind === 'country' ? undefined : q.place, topic: q.topic };
    try {
      const found = q.source === 'osm'
        ? await osmLeads(f, q.topic, { name: q.placeName, iso: q.iso, kind: q.kind }, cfg.limits.resultsPerQuery, hint)
        : await wikipediaLeads(f, wikipediaQuery(q), cfg.limits.resultsPerQuery, hint);
      log.info('discover.query', { source: q.source, topic: q.topic, place: q.place, found: found.length });
      groups.push(found);
    } catch (e) { log.warn('discover.failed', { source: q.source, error: String(e) }); }
  }
  // News of the week (RSS) and sustainability reports (GDELT, when it answers).
  if (!timeUp(c)) {
    const items = await rssItems(f, cfg.rss, 7);
    for (const country of brief.reports) items.push(...(await gdeltItems(f, `"sustainability report" ${country}`, 10)));
    log.info('discover.news', { items: items.length });
    const news = await leadsFromNews(c.llm, items, countries.length ? countries : [], cfg.limits.newsQueries * 5);
    log.info('discover.news_leads', { leads: news.length });
    groups.push(news);
  }
  return groups;
}

/** Turn held candidates from earlier runs back into leads. */
export function heldToLeads(held: (CandidateIn & { id: string })[]): Lead[] {
  return held.map((h) => {
    const p = (h.payload ?? {}) as any;
    return { ...(p.lead ?? {}), name: h.name, url: h.url ?? p.lead?.url, via: 'held', snippet: p.lead?.snippet ?? '', country: h.country ?? p.lead?.country, candidateId: h.id, attempts: h.attempts };
  });
}

export async function runResearch(c: Ctx, runId: string, brief: Brief, topics: Topic[], regions: Region[], stats: RunStats): Promise<void> {
  const { api, cfg, log } = c;
  const topicSlugs = topics.map((t) => t.slug);
  const countries = regions.filter((r) => r.kind === 'country');
  const places = regions.filter((r) => r.kind !== 'country' && r.kind !== 'continent');

  // 1. Leads: held candidates first (retry), then fresh discovery.
  const held = heldToLeads(await api.heldCandidates(cfg.limits.maxAttempts, cfg.limits.maxHeldRetriesPerRun));
  stats.retried = held.length;
  const fb = fieldbookToLeads(await api.newCandidates(cfg.limits.maxAttempts, 600), regions, cfg.limits.fieldbookPerRun);
  log.info('discover.fieldbook', { leads: fb.leads.length, waiting_for_a_specific_source: fb.skipped });
  const fresh = await discover(c, brief, topics, regions);
  const seen = new Set<string>();
  let leads = [...held, ...interleave([fb.leads, ...fresh])].filter((l) => {
    const k = l.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!k || seen.has(k)) return false; seen.add(k); return true;
  }).slice(0, c.maxLeads ?? cfg.limits.maxCandidatesPerRun);
  stats.leads = leads.length;

  // 2. Dedup through the API (names, urls, websites, dedup keys).
  const matches = await api.lookup(
    leads.map((l) => l.name),
    leads.flatMap((l) => [l.website, l.via === 'wikipedia' || l.via === 'osm' ? l.url : undefined].filter(Boolean) as string[]),
    leads.filter((l) => l.country).map((l) => dedupKey(l.name, l.country!)),
  );
  const known = new Set(matches.map((m) => m.query.toLowerCase()));
  const isKnown = (l: Lead) => known.has(l.name.toLowerCase()) || (l.website && [...known].some((k) => normUrl(k) === normUrl(l.website!))) || (l.country && known.has(dedupKey(l.name, l.country)));
  const dupes = leads.filter(isKnown);
  stats.duplicates = dupes.length;
  for (const d of dupes.filter((x) => x.candidateId)) await api.saveCandidate({ id: d.candidateId, run_id: runId, name: d.name, url: d.url, payload: payloadFor(d), checks: {}, status: 'duplicate', attempts: (d.attempts ?? 0) + 1 });
  leads = leads.filter((l) => !isKnown(l));
  log.info('dedup', { remaining: leads.length, duplicates: dupes.length });

  // 3. Quick checks (Jev, free-model fallback).
  const passed: { lead: Lead; q: Awaited<ReturnType<typeof quickCheck>> }[] = [];
  for (const lead of leads) {
    if (timeUp(c)) break;
    const q = await quickCheck(c.decider, cfg, lead, topicSlugs);
    stats.checks_via[String(q.checks.via ?? 'none')] = (stats.checks_via[String(q.checks.via ?? 'none')] ?? 0) + 1;
    log.info('check.quick', { name: lead.name, pass: q.pass, reason: q.reason, evidence: q.evidence, pillar: q.pillar });
    if (q.pass) { passed.push({ lead, q }); continue; }
    if (q.reason === 'checks unavailable') { stats.errors++; await hold(c, runId, lead, q.checks, 'checks unavailable', stats); continue; }
    stats.rejected++;
    await api.saveCandidate({ id: lead.candidateId, run_id: runId, name: lead.name, url: lead.url, pillar: q.pillar, country: lead.country, payload: payloadFor(lead), checks: q.checks, score: q.evidence, status: 'rejected', reason: q.reason, attempts: (lead.attempts ?? 0) + 1 });
  }

  // 4. Deep research on the strongest candidates.
  passed.sort((a, b) => b.q.evidence - a.q.evidence);
  for (const { lead, q } of passed.slice(0, cfg.limits.maxDeepResearchPerRun)) {
    if (timeUp(c)) { await hold(c, runId, lead, q.checks, 'time limit reached', stats, false); continue; }
    stats.researched++;
    try {
      await researchOne(c, runId, lead, q, countries, places, topicSlugs, stats);
    } catch (e) {
      stats.errors++;
      log.error('research.failed', { name: lead.name, error: String(e).slice(0, 300) });
      await hold(c, runId, lead, q.checks, `error: ${String(e).slice(0, 120)}`, stats);
    }
  }
  for (const { lead, q } of passed.slice(cfg.limits.maxDeepResearchPerRun)) await hold(c, runId, lead, q.checks, 'over this run\'s research limit', stats, false);
}

async function hold(c: Ctx, runId: string, lead: Lead, checks: Record<string, unknown>, reason: string, stats: RunStats, countAttempt = true) {
  const attempts = (lead.attempts ?? 0) + (countAttempt ? 1 : 0);
  const giveUp = attempts >= c.cfg.limits.maxAttempts;
  await c.api.saveCandidate({ id: lead.candidateId, run_id: runId, name: lead.name, url: lead.url, pillar: (checks.pillar as string) ?? null, country: lead.country, payload: payloadFor(lead), checks, status: giveUp ? 'rejected' : 'held', reason: giveUp ? `gave up after ${attempts} attempts: ${reason}` : reason, attempts });
  if (giveUp) stats.rejected++; else { stats.held++; stats.held_back.push({ name: lead.name, reason }); }
}

async function researchOne(c: Ctx, runId: string, lead: Lead, q: Awaited<ReturnType<typeof quickCheck>>, countries: Region[], places: Region[], topicSlugs: string[], stats: RunStats) {
  const { api, cfg, log, fetcher } = c;
  const g = await gatherSources(fetcher, cfg, lead);
  if (!g.pages.length) return hold(c, runId, lead, q.checks, 'no source page could be fetched', stats);

  const rec = await extractRecord(c.llm, lead, q.pillar ?? ((lead.attrs?.pillar_hint as any) ?? null), g, cfg, countries, places, topicSlugs);
  if (!rec) return hold(c, runId, lead, q.checks, 'could not extract a record backed by the sources', stats);
  if (rec.dropped.length) log.info('extract.dropped_unsupported', { name: rec.name, dropped: rec.dropped });

  const recordText = [`${rec.name} (${rec.pillar}${rec.subtype ? ', ' + rec.subtype : ''}), ${rec.locality ?? ''} ${rec.region ?? ''} ${rec.country}`, rec.summary, rec.description ?? '', ...rec.facts.map((f) => `${f.key}: ${f.value} ${f.unit ?? ''} ${f.year ?? ''}`)].join('\n');
  const fin = await finalCheck(c.decider, cfg, recordText, sourcesText(g, 16000));
  log.info('check.final', { name: rec.name, publish: fin.publish, reason: fin.reason, evidence: fin.evidence });
  const checks = { quick: q.checks, final: fin.checks };

  // At least one source must answer with a working status right now.
  const statuses = await Promise.all(g.pages.map(async (p) => ({ p, status: p.status < 400 ? p.status : await fetcher.alive(p.finalUrl) })));
  const working = statuses.filter((s) => s.status >= 200 && s.status < 400);
  if (!working.length) return hold(c, runId, lead, checks, 'no working source link', stats);
  if (!fin.publish) return hold(c, runId, lead, { ...checks, extracted: rec }, fin.reason, stats);

  // Re-check duplicates with the final name, website and dedup key.
  const key = dedupKey(rec.name, rec.country);
  const again = await api.lookup([rec.name, ...(rec.local_name ? [rec.local_name] : [])], rec.website ? [rec.website] : [], [key]);
  if (again.length) {
    stats.duplicates++;
    await api.saveCandidate({ id: lead.candidateId, run_id: runId, name: rec.name, url: lead.url, pillar: rec.pillar, country: rec.country, payload: payloadFor(lead), checks, status: 'duplicate', reason: `matches ${again[0].id}`, attempts: (lead.attempts ?? 0) + 1, entity_id: again[0].id });
    return;
  }

  const quoteFor = (n: number) => rec.quotes.find((x) => x.source === n)?.quote ?? null;
  const entity: EntityIn = {
    run_id: runId, dedup_key: key, pillar: rec.pillar, subtype: rec.subtype, name: rec.name, local_name: rec.local_name ?? (lead.attrs?.local_name as string) ?? null,
    summary: rec.summary, description: rec.description, country: rec.country, region: rec.region ?? lead.region ?? null, locality: rec.locality,
    lat: lead.lat ?? null, lng: lead.lng ?? null, website: rec.website ?? lead.website ?? null,
    attrs: { found_via: lead.via, ...(lead.attrs?.osm ? { osm: lead.attrs.osm } : {}), ...(lead.attrs?.wikidata ? { wikidata: lead.attrs.wikidata } : {}) },
    status: 'published', evidence: working.length > 1 && new Set(working.map((w) => new URL(w.p.finalUrl).host)).size > 1 ? 'corroborated' : 'source_reported',
    confidence: fin.confidence,
    aliases: rec.local_name ? [{ alias: rec.local_name, kind: 'name' }] : [],
    topics: [...new Set([...rec.topics, ...(q.topic && topicSlugs.includes(q.topic) ? [q.topic] : [])])].slice(0, 3),
    sources: working.map(({ p, status }) => ({ url: p.finalUrl, title: p.title, kind: p.kind, http_status: status, quote: quoteFor(p.n) })),
    facts: rec.facts.filter((f) => working.some((w) => w.p.finalUrl === f.source_url)),
  };
  const out = await api.upsertEntity(entity);
  stats.published++;
  stats.added.push({ name: rec.name, pillar: rec.pillar, country: rec.country, slug: out.slug, url: entity.website ?? undefined });
  await api.saveCandidate({ id: lead.candidateId, run_id: runId, name: rec.name, url: lead.url, pillar: rec.pillar, country: rec.country, payload: payloadFor(lead), checks, score: fin.evidence, status: 'published', reason: 'passed automatic checks', attempts: (lead.attempts ?? 0) + 1, entity_id: out.id });
  log.info('publish', { name: rec.name, id: out.id, created: out.created, sources: entity.sources.length, facts: entity.facts.length });

  // Fieldbook leads came from a known event or report (for example Sustainability Expo 2026).
  const fbRel = (lead.attrs?.fieldbook as any)?.related;
  if (fbRel?.entity_id && fbRel.entity_id !== out.id) {
    const origin = String((lead.attrs?.fieldbook as any)?.origin ?? '');
    const relation = origin.startsWith('SX') ? 'presented_at' : 'related_to';
    const n = await api.addLinks(runId, [{ from_id: out.id, to_id: fbRel.entity_id, relation, note: `Listed in ${fbRel.source ?? origin}`, documented: lead.url ? 1 : 0, confidence: fin.confidence, source_url: lead.url }]);
    if (n) { stats.links += n; stats.connections.push({ from: rec.name, relation, to: fbRel.source ?? fbRel.entity_id }); }
  }

  // Connections to entities already in the database (documented by a source).
  if (rec.related.length) {
    const found = await api.lookup(rec.related.map((r) => r.name), []);
    const links: LinkIn[] = [];
    for (const r of rec.related) {
      const m = found.find((x) => x.query.toLowerCase() === r.name.toLowerCase());
      if (!m || m.id === out.id) continue;
      const src = g.pages.find((p) => p.n === r.source);
      links.push({ from_id: out.id, to_id: m.id, relation: r.relation, note: r.note?.slice(0, 200), documented: 1, confidence: fin.confidence, source_url: src?.finalUrl });
      stats.connections.push({ from: rec.name, relation: r.relation, to: m.name });
    }
    stats.links += await api.addLinks(runId, links);
  }
}
