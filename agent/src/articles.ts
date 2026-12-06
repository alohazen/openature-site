import type { AgentApi } from './api.ts';
import type { Config } from './config.ts';
import type { LLM } from './llm.ts';
import type { RunLog } from './log.ts';
import type { ArticleIn, EntityOut } from './types.ts';
import { isoWeek, slugify } from './util.ts';

export type ArticleResult = { written: { slug: string; title: string; kind: string; entities: number }[]; skipped?: string };

const placeName = (v: EntityOut['country']) => (v == null ? '' : typeof v === 'string' ? v : v.name ?? v.slug);
const topicSlugs = (e: EntityOut) => (e.topics ?? []).map((t: any) => (typeof t === 'string' ? t : t.slug));

/**
 * Step 7: at most `articlesPerWeek` per ISO week (one per run), written only from database records and their
 * sources. Every link in the text must be one of those source URLs, otherwise the article is not published.
 */
export async function writeArticles(api: AgentApi, llm: LLM, cfg: Config, log: RunLog, runId: string, now = new Date()): Promise<ArticleResult> {
  const week = isoWeek(now);
  const recent = await api.recentArticles(30);
  const thisWeek = recent.filter((a) => a.published_at && isoWeek(new Date(a.published_at)) === week).length;
  const room = Math.min(1, cfg.limits.articlesPerWeek - thisWeek);
  if (room <= 0) return { written: [], skipped: `already ${thisWeek} this week` };

  const since = new Date(now.getTime() - 21 * 86400000).toISOString();
  const ents = (await api.recentEntities(since, 80)).filter((e) => (e.sources ?? []).length);
  const byTopic = new Map<string, EntityOut[]>();
  for (const e of ents) for (const t of topicSlugs(e)) byTopic.set(t, [...(byTopic.get(t) ?? []), e]);
  const usedTopics = new Set(recent.map((a) => a.slug.split('-').slice(0, 3).join('-')));
  const pick = [...byTopic.entries()]
    .filter(([, list]) => list.length >= cfg.limits.minRecordsPerArticle)
    .sort((a, b) => Number(usedTopics.has(a[0])) - Number(usedTopics.has(b[0])) || b[1].length - a[1].length)[0];
  if (!pick) return { written: [], skipped: `no topic with ${cfg.limits.minRecordsPerArticle}+ sourced records in the last 21 days` };

  const [topic, list] = pick;
  const records = list.slice(0, 8);
  const allowed = new Set(records.flatMap((e) => (e.sources ?? []).map((s) => s.url)));
  const kind: ArticleIn['kind'] = records.some((e) => e.pillar === 'knowledge') || topic.includes('practice') ? 'guide' : 'article';
  const facts = records.map((e, i) => [
    `RECORD ${i + 1}: ${e.name} (${e.pillar}, ${[placeName(e.region), placeName(e.country)].filter(Boolean).join(', ')})`,
    `Summary: ${e.summary ?? ''}`, e.description ? `Description: ${e.description}` : '',
    ...(e.facts ?? []).map((f) => `Fact: ${f.key} = ${f.value}${f.unit ? ' ' + f.unit : ''}${f.year ? ` (${f.year})` : ''}`),
    ...(e.sources ?? []).map((s) => `Source: ${s.url}${s.quote ? ` — "${s.quote}"` : ''}`),
  ].filter(Boolean).join('\n')).join('\n\n');

  const r = await llm.json<{ title: string; summary: string; body_md: string }>(
    `You write short, practical ${kind === 'guide' ? 'how-to guides' : 'articles'} for Openature, a database of sustainability in Asia.
Use ONLY the RECORDS below; never add facts, numbers or names that are not in them. Plain, warm, neutral English, no hype.
Cite every record you mention with a markdown link to one of its Source URLs. Use no other links. 350-700 words. Markdown with ## headings.
End with a "## Sources" list of the URLs you cited. Reply with JSON only.`,
    `Topic: ${topic.replace(/-/g, ' ')}\n\n${facts}\n\nReturn {"title": string, "summary": one sentence, "body_md": string}`,
    { maxTokens: 3000, validate: (v) => typeof v?.title === 'string' && typeof v?.body_md === 'string' && v.body_md.length > 400 },
  );
  if (!r) return { written: [], skipped: 'model did not return an article' };

  const links = [...r.value.body_md.matchAll(/\]\((https?:\/\/[^)\s]+)\)|<(https?:\/\/[^>\s]+)>|(?:^|\s)(https?:\/\/\S+)/gm)].map((m) => (m[1] ?? m[2] ?? m[3]).replace(/[.,;)]+$/, ''));
  const foreign = links.filter((u) => !allowed.has(u));
  const cited = [...new Set(links.filter((u) => allowed.has(u)))];
  const citedEntities = records.filter((e) => (e.sources ?? []).some((s) => cited.includes(s.url)));
  if (foreign.length) { log.warn('article.rejected', { reason: 'links outside the database sources', foreign: foreign.slice(0, 5) }); return { written: [], skipped: 'article cited links that are not database sources' }; }
  if (citedEntities.length < cfg.limits.minRecordsPerArticle) return { written: [], skipped: `article cited only ${citedEntities.length} records` };

  const slug = `${slugify(r.value.title).slice(0, 60)}-${week.toLowerCase()}`;
  const a: ArticleIn = {
    run_id: runId, slug, kind, title: r.value.title.slice(0, 140), summary: String(r.value.summary ?? '').slice(0, 300),
    body_md: r.value.body_md, region: null, topics: [topic], entity_ids: citedEntities.map((e) => e.id), source_urls: cited,
  };
  const out = await api.addArticle(a);
  log.info('article.published', { slug: out.slug, title: a.title, entities: citedEntities.length, model: r.model });
  return { written: [{ slug: out.slug, title: a.title, kind, entities: citedEntities.length }] };
}
