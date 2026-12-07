import type { Config } from './config.ts';
import type { Fetcher, Page } from './fetcher.ts';
import { htmlLinks } from './fetcher.ts';
import type { LLM } from './llm.ts';
import type { FactIn, Lead, Pillar, Region, Relation, SourceIn } from './types.ts';
import { PILLARS, RELATIONS } from './types.ts';
import { hostOf, shortQuote } from './util.ts';

export type Gathered = { pages: (Page & { n: number; kind: SourceIn['kind'] })[] };

const sourceKind = (url: string, lead: Lead): SourceIn['kind'] => {
  const h = hostOf(url);
  if (lead.website && h === hostOf(lead.website)) return 'official';
  if (/wikipedia\.org$|openstreetmap\.org$/.test(h)) return 'directory';
  if (/\.(gov|go|gob|govt)(\.[a-z]{2})?$|\.edu|\.ac\.[a-z]{2}$|\.int$|un\.org$/.test(h)) return /\.edu|\.ac\./.test(h) ? 'academic' : 'official';
  if (/facebook|instagram|linkedin|twitter|x\.com|tiktok|youtube/.test(h)) return 'social';
  if (/news|times|post|mongabay|eco-business|dialogue\.earth|reuters|bbc|guardian|nation|tribune|herald|inquirer|straits/.test(h)) return 'news';
  return 'other';
};

/** Fetch the evidence page, the official website and its "about" page (robots.txt respected). */
export async function gatherSources(f: Fetcher, cfg: Config, lead: Lead): Promise<Gathered> {
  const urls: string[] = [];
  if (lead.url) urls.push(lead.url);
  if (lead.website && !urls.includes(lead.website)) urls.push(/^https?:/.test(lead.website) ? lead.website : `https://${lead.website}`);
  const pages: Gathered['pages'] = [];
  for (let i = 0; i < urls.length && pages.length < cfg.limits.maxPagesPerCandidate; i++) {
    const p = await f.get(urls[i]);
    if (!p || p.status >= 400 || !(p.text ?? '').trim()) continue;
    pages.push({ ...p, n: pages.length + 1, kind: sourceKind(p.finalUrl, lead) });
    // From the official homepage, also read an About page when there is room.
    if (lead.website && hostOf(p.finalUrl) === hostOf(lead.website) && urls.length < cfg.limits.maxPagesPerCandidate) {
      const about = htmlLinks(p.body, p.finalUrl).find((l) => hostOf(l.url) === hostOf(p.finalUrl) && /about|who-we-are|our-story|tentang|gioi-thieu|เกี่ยวกับ/i.test(l.url + ' ' + l.text));
      if (about && !urls.includes(about.url)) urls.push(about.url);
    }
  }
  return { pages };
}

export function sourcesText(g: Gathered, chars: number): string {
  const per = Math.floor(chars / Math.max(1, g.pages.length));
  return g.pages.map((p) => `[S${p.n}] ${p.finalUrl}\nTitle: ${p.title ?? ''}\n${(p.text ?? '').slice(0, per)}`).join('\n\n');
}

export type Extracted = {
  name: string; local_name?: string | null; pillar: Pillar; subtype?: string | null;
  summary: string; description?: string | null; country: string; region?: string | null; locality?: string | null;
  website?: string | null; topics: string[];
  facts: FactIn[]; quotes: { source: number; quote: string }[];
  related: { name: string; relation: Relation; note?: string; source: number }[];
  dropped: string[];
};

const SYSTEM = `You extract database records for Openature, a source-linked database of sustainability in Asia.
Rules:
- Use ONLY the numbered SOURCES. Never add facts from memory. If something is not in the sources, leave it out or null.
- name: the proper name of the organisation, person, place, event or publication, as short as the sources allow. Never a headline or a sentence.
- Plain, neutral English. No marketing words ("leading", "innovative", "best").
- summary: 1-2 sentences. description: 2-5 sentences on what it does, where, since when (if stated).
- facts: concrete numbers or dates only (capacity, area, people, year founded, tonnes, etc.) with unit and year when stated, and the source number.
- quotes: up to 2 short quotes copied EXACTLY from a source (under 25 words), with the source number.
- related: other named organisations, people, places or events the sources connect it to, with a relation type.
Reply with one JSON object only.`;

export async function extractRecord(llm: LLM, lead: Lead, pillarHint: Pillar | null, g: Gathered, cfg: Config, countries: Region[], places: Region[], topicSlugs: string[]): Promise<Extracted | null> {
  const src = sourcesText(g, cfg.limits.pageChars);
  const user = `CANDIDATE: ${lead.name}${pillarHint ? ` (probably: ${pillarHint})` : ''}${lead.country ? `, searched in ${lead.country}` : ''}

SOURCES:
${src}

Return JSON:
{"name": string, "local_name": string|null, "pillar": one of ${JSON.stringify(PILLARS)}, "subtype": short label e.g. "Refill shop", "NGO", "Solar installer",
 "summary": string, "description": string|null,
 "country": one of ${JSON.stringify(countries.map((c) => c.slug))},
 "region": one of ${JSON.stringify(places.slice(0, 80).map((p) => p.slug))} or null, "locality": town/district text or null,
 "website": official website URL from the sources or null,
 "topics": up to 3 of ${JSON.stringify(topicSlugs.slice(0, 60))},
 "facts": [{"key": snake_case, "value": string, "unit": string|null, "year": number|null, "source": number}],
 "quotes": [{"source": number, "quote": string}],
 "related": [{"name": string, "relation": one of ${JSON.stringify(RELATIONS)}, "note": string, "source": number}]}`;
  const r = await llm.json<any>(SYSTEM, user, { maxTokens: 2500, validate: (v) => v && typeof v.name === 'string' && typeof v.summary === 'string' });
  if (!r) return null;
  return verifyExtraction(r.value, g, countries, places, topicSlugs);
}

/** The prompt labels pages [S1], [S2]…; models answer 1, "1", "S1" or "[S1]". */
export const srcNum = (x: unknown): number => Number(String(x ?? '').trim().replace(/^\[?s/i, '').replace(/\]$/, ''));

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Remove anything the sources cannot back: quotes not found verbatim, facts whose value is not in their source, unknown slugs. */
export function verifyExtraction(v: any, g: Gathered, countries: Region[], places: Region[], topicSlugs: string[]): Extracted | null {
  const dropped: string[] = [];
  const page = (n: unknown) => g.pages.find((p) => p.n === srcNum(n));
  const allText = norm(g.pages.map((p) => `${p.title ?? ''} ${p.text ?? ''}`).join(' '));
  if (!v?.name || !v.summary) return null;
  // A name is a name, not a headline or a sentence.
  if (String(v.name).length > 90 || String(v.name).split(/\s+/).length > 12) return null;
  const pillar: Pillar = PILLARS.includes(v.pillar) ? v.pillar : 'businesses';
  if (!PILLARS.includes(v.pillar)) dropped.push(`pillar ${v.pillar}`);
  const country = countries.find((c) => c.slug === v.country)?.slug;
  if (!country) return null;
  const region = places.find((p) => p.slug === v.region)?.slug ?? null;
  // The name itself must appear in the sources (first two words at least).
  const nameWords = norm(v.name).split(' ').slice(0, 2).join(' ');
  if (nameWords && !allText.includes(nameWords)) return null;

  const quotes = (Array.isArray(v.quotes) ? v.quotes : []).filter((q: any) => {
    const p = page(q?.source); const ok = p && typeof q.quote === 'string' && q.quote.split(/\s+/).length <= 30 && norm(p.text ?? '').includes(norm(q.quote));
    if (!ok) dropped.push(`quote "${String(q?.quote).slice(0, 40)}"`);
    return ok;
  }).map((q: any) => ({ source: srcNum(q.source), quote: shortQuote(q.quote)! }));

  const facts: FactIn[] = (Array.isArray(v.facts) ? v.facts : []).flatMap((f: any) => {
    const p = page(f?.source);
    const value = String(f?.value ?? '').trim();
    const digits = value.match(/\d[\d,.]*/)?.[0]?.replace(/,/g, '');
    const text = (p?.text ?? '').replace(/,/g, '');
    const ok = p && f.key && value && (digits ? text.includes(digits) : norm(text).includes(norm(value)));
    if (!ok) { dropped.push(`fact ${f?.key}=${value}`); return []; }
    const year = Number(f.year);
    return [{ key: String(f.key).toLowerCase().replace(/[^a-z0-9_]+/g, '_').slice(0, 40), value: value.slice(0, 120), unit: f.unit ? String(f.unit).slice(0, 20) : null, year: Number.isInteger(year) && year > 1800 && year < 2100 ? year : null, source_url: p!.finalUrl }];
  });

  const related = (Array.isArray(v.related) ? v.related : []).filter((x: any) => {
    const ok = x?.name && RELATIONS.includes(x.relation) && page(x.source) && norm(page(x.source)!.text ?? '').includes(norm(x.name));
    if (!ok && x?.name) dropped.push(`related ${x.name}`);
    return ok;
  }).map((x: any) => ({ ...x, source: srcNum(x.source) })).slice(0, 10);

  const topics = (Array.isArray(v.topics) ? v.topics : []).filter((t: string) => topicSlugs.includes(t)).slice(0, 3);
  let website: string | null = null;
  if (typeof v.website === 'string' && /^https?:\/\//.test(v.website) && allText.includes(norm(hostOf(v.website)).split(' ')[0])) website = v.website;

  return {
    name: String(v.name).slice(0, 160), local_name: v.local_name ? String(v.local_name).slice(0, 160) : null, pillar,
    subtype: v.subtype ? String(v.subtype).slice(0, 60) : null,
    summary: String(v.summary).slice(0, 400), description: v.description ? String(v.description).slice(0, 1500) : null,
    country, region, locality: v.locality ? String(v.locality).slice(0, 80) : null, website, topics, facts, quotes, related, dropped,
  };
}
