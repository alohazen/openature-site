import type { Fetcher } from '../fetcher.ts';
import type { Lead } from '../types.ts';

/** OpenStreetMap tag filters per topic slug (only places that are named and clearly sustainability-related). */
export const OSM_FILTERS: Record<string, string[]> = {
  'zero-waste': ['["zero_waste"~"^(yes|only)$"]', '["bulk_purchase"~"^(yes|only)$"]'],
  'circular-economy': ['["shop"="second_hand"]', '["repair_cafe"="yes"]', '["amenity"="recycling"]["recycling_type"="centre"]'],
  'sustainable-fashion': ['["shop"="second_hand"]["second_hand"!="no"]'],
  'regenerative-agriculture': ['["organic"="only"]', '["shop"="farm"]', '["landuse"="farmland"]["organic"]'],
  'solar-energy': ['["power"="plant"]["plant:source"="solar"]'],
  conservation: ['["leisure"="nature_reserve"]', '["boundary"="protected_area"]["protect_class"~"^(1a|1b|2|4)$"]'],
  'sustainable-tourism': ['["tourism"]["eco"~"^(yes|only)$"]', '["tourism"]["sustainability"]'],
  'eco-building': ['["building:material"~"bamboo|earth|adobe|rammed_earth"]'],
};

/** OSM area id for a country (ISO code) or for a city via Nominatim. */
async function areaClause(f: Fetcher, place: { name: string; iso?: string | null; kind: string }): Promise<string | null> {
  if (place.kind === 'country' && place.iso) return `area["ISO3166-1"="${place.iso}"][admin_level=2]->.a;`;
  const res = await f.json<any[]>(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q: place.name, format: 'json', limit: '1', featuretype: 'city' })}`);
  const hit = res?.[0];
  if (!hit || hit.osm_type !== 'relation') return null;
  return `area(${3600000000 + Number(hit.osm_id)})->.a;`;
}

export async function osmLeads(
  f: Fetcher, topic: string, place: { name: string; iso?: string | null; kind: string }, limit: number, hint: Partial<Lead>,
): Promise<Lead[]> {
  const filters = OSM_FILTERS[topic];
  if (!filters) return [];
  const area = await areaClause(f, place);
  if (!area) return [];
  const body = `[out:json][timeout:60];${area}(${filters.map((x) => `nwr${x}["name"](area.a);`).join('')});out center tags ${limit * 3};`;
  const data = await f.json<any>('https://overpass-api.de/api/interpreter', {
    method: 'POST', body: new URLSearchParams({ data: body }), headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  const els: any[] = data?.elements ?? [];
  // Prefer places with a website: they can be checked against a second source.
  els.sort((a, b) => Number(!!(b.tags?.website || b.tags?.['contact:website'])) - Number(!!(a.tags?.website || a.tags?.['contact:website'])));
  return els.slice(0, limit).map((e) => {
    const t = e.tags ?? {};
    const name = t['name:en'] ?? t.name;
    const desc = Object.entries(t).filter(([k]) => /^(shop|amenity|tourism|leisure|organic|zero_waste|bulk_purchase|description|operator|power|plant:|addr:city|cuisine|repair)/.test(k))
      .map(([k, v]) => `${k}=${v}`).join(', ');
    return {
      ...hint,
      name,
      url: `https://www.openstreetmap.org/${e.type}/${e.id}`,
      website: t.website ?? t['contact:website'],
      snippet: `OpenStreetMap ${e.type} "${t.name}"${t['name:en'] && t['name:en'] !== t.name ? ` (${t['name:en']})` : ''} in ${place.name}. Tags: ${desc}`.slice(0, 700),
      via: 'osm' as const,
      lat: e.lat ?? e.center?.lat, lng: e.lon ?? e.center?.lon,
      attrs: { osm: `${e.type}/${e.id}`, local_name: t['name:en'] && t['name:en'] !== t.name ? t.name : undefined, addr_city: t['addr:city'] },
    };
  });
}
