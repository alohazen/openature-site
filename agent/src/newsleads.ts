import type { LLM } from './llm.ts';
import type { NewsItem } from './discover/news.ts';
import type { Lead, Region } from './types.ts';

/** Ask a free model which specific named organisations/places/events in Asia the news items are about. */
export async function leadsFromNews(llm: LLM, items: NewsItem[], countries: Region[], max: number): Promise<Lead[]> {
  if (!items.length) return [];
  const names = countries.map((c) => c.name.toLowerCase());
  // Keep items that mention an Asian country we cover (cheap filter before any model call).
  const asian = items.filter((i) => names.some((n) => `${i.title} ${i.summary}`.toLowerCase().includes(n))).slice(0, 30);
  if (!asian.length) return [];
  const list = asian.map((i, n) => `${n}. ${i.title} — ${i.summary.slice(0, 300)}`).join('\n');
  const r = await llm.json<{ items: { index: number; name: string; country: string }[] }>(
    'You read sustainability news headlines and list the specific named organisations, companies, projects, places or events in Asia they are about. Only names that appear in the text. Skip governments, ministries, countries and big generic bodies (UN, World Bank). Reply with JSON only.',
    `Countries (use these slugs): ${JSON.stringify(countries.map((c) => c.slug))}\n\nNEWS:\n${list}\n\nReturn {"items":[{"index": number, "name": string, "country": slug}]} with at most ${max} items.`,
    { maxTokens: 1500, validate: (v) => Array.isArray(v?.items) },
  );
  if (!r) return [];
  return r.value.items.flatMap((x) => {
    const item = asian[Number(x.index)];
    if (!item || !x.name || !`${item.title} ${item.summary}`.toLowerCase().includes(String(x.name).toLowerCase().split(' ')[0])) return [];
    return [{ name: String(x.name), url: item.url, snippet: `${item.title}. ${item.summary}`.slice(0, 800), via: 'rss' as const, country: countries.some((c) => c.slug === x.country) ? x.country : undefined, attrs: { news_published: item.published, feed: item.feed } }];
  }).slice(0, max);
}
