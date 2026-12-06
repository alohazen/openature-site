import type { AgentApi } from '../api.ts';
import type { CandidateIn, Lead, Region } from '../types.ts';

/** A catalog page that lists hundreds of exhibitors says nothing specific about any one of them. */
const GENERIC = /\/market_place\/?$|\/exhibitors?\/?$|\/catalog(ue)?\/?$/i;

type Cand = CandidateIn & { id: string };

/** Fieldbook research imported as `new` candidates: verify, enrich and publish them like any other lead. */
export function fieldbookToLeads(cands: Cand[], regions: Region[], limit: number): { leads: Lead[]; skipped: number } {
  const countries = regions.filter((r) => r.kind === 'country');
  const places = regions.filter((r) => r.kind !== 'country' && r.kind !== 'continent');
  const findCountry = (s: string) => countries.find((c) => s.toLowerCase().includes(c.name.toLowerCase()) || s.toLowerCase() === c.slug);
  const rank = (c: Cand) => {
    const row = ((c.payload as any)?.row ?? {}) as Record<string, string>;
    const text = Object.values(row).join(' ');
    let s = 0;
    if (c.url && !GENERIC.test(c.url)) s += 2;
    if (/Высокий|High/i.test(text)) s += 1;
    if (/Не установлено|not found/i.test(text)) s -= 1;
    return s;
  };
  // Leads without any specific page cannot be sourced yet: leave them as `new` for a later source (web search).
  const usable = cands.filter((c) => c.url && !GENERIC.test(c.url));
  const leads = usable.sort((a, b) => rank(b) - rank(a)).slice(0, limit).map((c) => {
    const p = (c.payload ?? {}) as any;
    const row = (p.row ?? {}) as Record<string, string>;
    const rowText = Object.entries(row).filter(([k]) => !/URL|Printed|PDF/i.test(k)).map(([k, v]) => `${k}: ${v}`).join('; ');
    const all = `${c.country ?? ''} ${Object.values(row).join(' ')}`;
    const country = findCountry(c.country ?? '') ?? findCountry(all);
    const place = places.find((r) => all.toLowerCase().includes(r.name.toLowerCase()));
    return {
      name: c.name, url: c.url ?? undefined, via: 'fieldbook' as const,
      snippet: `Imported research note (${p.origin ?? 'Fieldbook'}): ${rowText}`.slice(0, 900),
      country: country?.slug, region: place?.slug,
      candidateId: c.id, attempts: c.attempts ?? 0,
      attrs: { fieldbook: { origin: p.origin, row, related: p.related }, pillar_hint: c.pillar },
    };
  });
  return { leads, skipped: cands.length - usable.length };
}
