import type { Fetcher } from '../fetcher.ts';
import type { Lead } from '../types.ts';
import { decodeEntities } from '../fetcher.ts';

const API = 'https://en.wikipedia.org/w/api.php';
const SKIP = /^(list of|history of|outline of|index of|timeline of|category:|.* in (asia|the world)$)|disambiguation/i;

/** Wikipedia full-text search, then page summary + Wikidata (official website, coordinates). */
export async function wikipediaLeads(f: Fetcher, query: string, limit: number, hint: Partial<Lead>): Promise<Lead[]> {
  const q = new URLSearchParams({ action: 'query', list: 'search', srsearch: query, format: 'json', srlimit: String(limit), srnamespace: '0' });
  const data = await f.json<any>(`${API}?${q}`);
  const hits: { title: string; snippet: string }[] = data?.query?.search ?? [];
  const leads: Lead[] = [];
  for (const h of hits) {
    if (SKIP.test(h.title)) continue;
    const sum = await f.json<any>(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(h.title.replace(/ /g, '_'))}`);
    if (!sum || sum.type === 'disambiguation') continue;
    const lead: Lead = {
      ...hint,
      name: sum.title ?? h.title,
      url: sum.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(h.title.replace(/ /g, '_'))}`,
      snippet: [sum.description, sum.extract].filter(Boolean).join('. ').slice(0, 900) || decodeEntities(h.snippet.replace(/<[^>]+>/g, '')),
      via: 'wikipedia',
      lat: sum.coordinates?.lat, lng: sum.coordinates?.lon,
      attrs: { wikidata: sum.wikibase_item ?? null },
    };
    if (sum.wikibase_item) lead.website = await wikidataWebsite(f, sum.wikibase_item);
    leads.push(lead);
  }
  return leads;
}

export async function wikidataWebsite(f: Fetcher, qid: string): Promise<string | undefined> {
  const d = await f.json<any>(`https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${qid}&property=P856&format=json`);
  const v = d?.claims?.P856?.[0]?.mainsnak?.datavalue?.value;
  return typeof v === 'string' ? v : undefined;
}
