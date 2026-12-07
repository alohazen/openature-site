import type { Fetcher } from '../fetcher.ts';
import type { Lead } from '../types.ts';
import { decodeEntities } from '../fetcher.ts';

const API = 'https://en.wikipedia.org/w/api.php';
const SKIP = /^(list of|history of|outline of|index of|timeline of|geography of|wildlife of|economy of|culture of|politics of|demographics of|category:)|disambiguation| in [A-Z][a-z]+$/i;
/** Page descriptions that mean "a specific organisation, person, place, event or project". */
const SPECIFIC = /\b(organi[sz]ation|company|corporation|enterprise|business|brand|manufacturer|cooperative|co-op|foundation|ngo|non-profit|nonprofit|charity|association|network|institute|university|school|initiative|project|programme|program|movement|park|reserve|sanctuary|forest|farm|garden|resort|hotel|lodge|village|festival|conference|award|activist|environmentalist|conservationist|ecologist|entrepreneur|architect|farmer|scientist|researcher|engineer|designer|chef|founder|politician|journalist|power station|plant|wind farm|solar)\b/i;
const GENERAL = /\b(country|sovereign state|province|region of|period|empire|dynasty|era|species|genus|family of|concept|practice of|process|branch of|field of|history|geography|language|ethnic group|island in|river in|mountain in)\b/i;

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
    const desc = String(sum.description ?? '');
    // Skip general topics (countries, periods, species, concepts): only specific, nameable things become leads.
    if (GENERAL.test(desc) || (desc && !SPECIFIC.test(desc)) || (!desc && !SPECIFIC.test(String(sum.extract ?? '').slice(0, 200)))) continue;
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
