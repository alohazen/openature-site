import type { Config } from './config.ts';
import type { Region, Topic } from './types.ts';
import { rotate } from './util.ts';
import { osmFiltersFor } from './discover/osm.ts';

export type BriefQuery = { topic: string; topicName: string; place: string; placeName: string; country: string; kind: string; iso?: string | null; source: 'wikipedia' | 'osm' };
export type Brief = { seed: number; date: string; queries: BriefQuery[]; news: { topics: string[]; countries: string[] }; reports: string[] };

/**
 * Rotating research brief: topics x places from the database, different every run (seed = days since epoch),
 * plus "new this week" news and sustainability-report searches.
 */
export function buildBrief(cfg: Config, topics: Topic[], regions: Region[], now = new Date()): Brief {
  const seed = Math.floor(now.getTime() / 86400000);
  const tps = topics.length ? topics : cfg.fallbackTopics.map((slug) => ({ id: slug, slug, name: slug.replace(/-/g, ' ') }));
  const countries = regions.filter((r) => r.kind === 'country');
  const ctry = countries.length ? countries : cfg.fallbackCountries.map((slug) => ({ id: slug, slug, name: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), kind: 'country' } as Region));
  const byId = new Map(regions.map((r) => [r.id, r]));
  const countryOf = (r: Region): Region | undefined => {
    let cur: Region | undefined = r;
    for (let i = 0; cur && cur.kind !== 'country' && i < 5; i++) cur = cur.parent_id ? byId.get(cur.parent_id) : undefined;
    return cur?.kind === 'country' ? cur : undefined;
  };
  const places = [...ctry, ...regions.filter((r) => (r.kind === 'city' || r.kind === 'province') && countryOf(r))];

  const n = cfg.limits.briefQueries;
  const ts = rotate(tps, n, seed), ps = rotate(places, n, seed * 3 + 1);
  const queries: BriefQuery[] = [];
  for (let i = 0; i < n; i++) {
    const t = ts[i % ts.length], p = ps[i % ps.length];
    if (!t || !p) break;
    const country = p.kind === 'country' ? p : countryOf(p)!;
    // Alternate sources; OSM only where the topic maps to map tags.
    const source = i % 2 === 1 && osmFiltersFor(t.slug).length ? 'osm' : 'wikipedia';
    queries.push({ topic: t.slug, topicName: t.name, place: p.slug, placeName: p.name, country: country.slug, kind: p.kind, iso: (p.kind === 'country' ? p.iso_code : null) ?? null, source });
  }
  return {
    seed, date: now.toISOString().slice(0, 10), queries,
    news: { topics: tps.map((t) => t.name), countries: ctry.map((c) => c.name) },
    reports: rotate(ctry, cfg.limits.reportQueries, seed).map((c) => c.name),
  };
}

export function wikipediaQuery(q: BriefQuery): string {
  return `${q.topicName} ${q.placeName}`;
}
