import type { Fetcher } from '../fetcher.ts';
import { decodeEntities } from '../fetcher.ts';

export type NewsItem = { title: string; url: string; summary: string; published?: string; feed: string };

/** RSS/Atom items from sustainability news feeds, newest first. */
export async function rssItems(f: Fetcher, feeds: string[], sinceDays: number): Promise<NewsItem[]> {
  const since = Date.now() - sinceDays * 86400000;
  const out: NewsItem[] = [];
  for (const feed of feeds) {
    const p = await f.get(feed, 'application/rss+xml,application/atom+xml,application/xml,text/xml');
    if (!p || p.status >= 400) continue;
    const xml = p.body;
    const blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? xml.match(/<entry\b[\s\S]*?<\/entry>/gi) ?? [];
    for (const b of blocks) {
      const tag = (n: string) => b.match(new RegExp(`<${n}\\b[^>]*>([\\s\\S]*?)<\\/${n}>`, 'i'))?.[1];
      const clean = (s?: string) => decodeEntities((s ?? '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
      const link = clean(tag('link')) || b.match(/<link[^>]+href=["']([^"']+)/i)?.[1] || '';
      const date = clean(tag('pubDate') ?? tag('published') ?? tag('updated') ?? tag('dc:date'));
      const t = Date.parse(date);
      if (Number.isFinite(t) && t < since) continue;
      if (!/^https?:\/\//.test(link)) continue;
      out.push({ title: clean(tag('title')), url: link, summary: clean(tag('description') ?? tag('summary')).slice(0, 500), published: Number.isFinite(t) ? new Date(t).toISOString() : undefined, feed });
    }
  }
  return out.sort((a, b) => (b.published ?? '').localeCompare(a.published ?? ''));
}

/** GDELT DOC API (free, no key). It throttles hard (one request per 5 s per IP); a throttle reply returns []. */
export async function gdeltItems(f: Fetcher, query: string, max: number): Promise<NewsItem[]> {
  const q = new URLSearchParams({ query, mode: 'artlist', format: 'json', maxrecords: String(max), timespan: '1w', sort: 'datedesc' });
  const p = await f.get(`https://api.gdeltproject.org/api/v2/doc/doc?${q}`, 'application/json');
  if (!p || p.status >= 400 || !p.body.trim().startsWith('{')) return [];
  try {
    const d = JSON.parse(p.body);
    return (d.articles ?? []).map((a: any) => ({ title: a.title, url: a.url, summary: `${a.domain ?? ''} ${a.sourcecountry ?? ''}`.trim(), published: a.seendate, feed: 'gdelt' }));
  } catch { return []; }
}
