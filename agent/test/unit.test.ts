import { describe, expect, test } from 'bun:test';
import { parseJsonLoose, normUrl, shortQuote, isoWeek, rotate } from '../src/util.ts';
import { parseRobots, htmlToText, htmlLinks } from '../src/fetcher.ts';
import { verifyExtraction } from '../src/extract.ts';
import { buildBrief } from '../src/brief.ts';
import { loadConfig } from '../src/config.ts';
import { seedState } from '../src/mock-api.ts';

describe('util', () => {
  test('parseJsonLoose reads fenced and prose-wrapped JSON', () => {
    expect(parseJsonLoose('Sure!\n```json\n{"a":1,"b":"}"}\n```')).toEqual({ a: 1, b: '}' });
    expect(parseJsonLoose('answer: {"x":[1,2]} thanks')).toEqual({ x: [1, 2] });
    expect(parseJsonLoose('no json')).toBeNull();
  });
  test('normUrl ignores scheme, www and trailing slash', () => {
    expect(normUrl('https://www.Example.org/about/')).toBe(normUrl('http://example.org/about'));
  });
  test('shortQuote keeps quotes under 30 words', () => {
    expect(shortQuote(Array(40).fill('w').join(' '))!.split(' ').length).toBe(29);
  });
  test('isoWeek', () => { expect(isoWeek(new Date('2026-12-07T10:00:00Z'))).toBe('2026-W50'); });
  test('rotate changes with the seed', () => { expect(rotate([1, 2, 3, 4, 5], 2, 0)).not.toEqual(rotate([1, 2, 3, 4, 5], 2, 1)); });
});

describe('fetcher helpers', () => {
  test('robots.txt: specific agent group wins over *', () => {
    const txt = 'User-agent: *\nDisallow: /private\n\nUser-agent: OpenatureResearchBot\nDisallow: /no-bots\n';
    expect(parseRobots(txt, 'OpenatureResearchBot')).toEqual(['/no-bots']);
    expect(parseRobots('User-agent: *\nDisallow: /search\n', 'OpenatureResearchBot')).toEqual(['/search']);
    expect(parseRobots('User-agent: *\nAllow: /\n', 'OpenatureResearchBot')).toEqual([]);
  });
  test('htmlToText drops scripts and keeps text', () => {
    expect(htmlToText('<p>Hello&nbsp;<b>world</b></p><script>bad()</script>')).toBe('Hello world');
  });
  test('htmlLinks resolves relative links', () => {
    expect(htmlLinks('<a href="/about-us">About</a>', 'https://x.org/')[0]).toEqual({ url: 'https://x.org/about-us', text: 'About' });
  });
});

describe('verifyExtraction (never invent facts)', () => {
  const s = seedState();
  const countries = s.regions.filter((r) => r.kind === 'country') as any;
  const places = s.regions.filter((r) => r.kind === 'city') as any;
  const g = { pages: [{ n: 1, url: 'https://refill.example/', finalUrl: 'https://refill.example/', status: 200, contentType: 'text/html', body: '', kind: 'official' as const,
    title: 'Green Refill Station', text: 'Green Refill Station is a refill shop in Chiang Mai founded in 2019. We have saved 12,000 plastic bottles. Bring your own jar and pay by weight.' }] };
  const base = { name: 'Green Refill Station', pillar: 'businesses', summary: 'A refill shop.', country: 'thailand', region: 'chiang-mai', topics: ['zero-waste', 'made-up'] };

  test('rejects a headline instead of a name', () => {
    expect(verifyExtraction({ ...base, name: 'Green Refill Station is a refill shop in Chiang Mai founded in 2019 that saves bottles' }, g, countries, places, ['zero-waste'])).toBeNull();
  });

  test('accepts source labels written as "S1" or "[S1]"', () => {
    const r = verifyExtraction({ ...base,
      facts: [{ key: 'bottles_saved', value: '12,000', source: 'S1' }],
      quotes: [{ source: '[S1]', quote: 'Bring your own jar and pay by weight.' }],
      related: [{ name: 'Chiang Mai', relation: 'located_in', source: 'S1' }],
    }, g, countries, places, ['zero-waste'])!;
    expect(r.facts).toHaveLength(1);
    expect(r.quotes).toEqual([{ source: 1, quote: 'Bring your own jar and pay by weight.' }]);
    expect(r.related[0].source).toBe(1);
  });

  test('keeps supported facts and quotes, drops invented ones', () => {
    const r = verifyExtraction({ ...base,
      facts: [{ key: 'bottles_saved', value: '12,000', unit: 'bottles', source: 1 }, { key: 'employees', value: '45', source: 1 }, { key: 'founded', value: '2019', year: 2019, source: 2 }],
      quotes: [{ source: 1, quote: 'Bring your own jar and pay by weight.' }, { source: 1, quote: 'The best refill shop in Asia.' }],
      related: [{ name: 'Chiang Mai', relation: 'located_in', source: 1 }, { name: 'Unknown Corp', relation: 'partners_with', source: 1 }],
    }, g, countries, places, ['zero-waste'])!;
    expect(r.facts.map((f) => f.key)).toEqual(['bottles_saved']);
    expect(r.quotes).toHaveLength(1);
    expect(r.related.map((x) => x.name)).toEqual(['Chiang Mai']);
    expect(r.topics).toEqual(['zero-waste']);
    expect(r.dropped.length).toBe(4);
  });
  test('rejects a record whose name is not in the sources or with unknown country', () => {
    expect(verifyExtraction({ ...base, name: 'Invented Org' }, g, countries, places, [])).toBeNull();
    expect(verifyExtraction({ ...base, country: 'atlantis' }, g, countries, places, [])).toBeNull();
  });
});

describe('brief', () => {
  test('rotates topics x places from the database', () => {
    const s = seedState();
    const cfg = loadConfig();
    const a = buildBrief(cfg, s.topics as any, s.regions as any, new Date('2026-12-07'));
    const b = buildBrief(cfg, s.topics as any, s.regions as any, new Date('2026-12-10'));
    expect(a.queries.length).toBe(cfg.limits.briefQueries);
    expect(a.queries.every((q) => s.regions.some((r) => r.slug === q.country && r.kind === 'country'))).toBe(true);
    expect(JSON.stringify(a.queries)).not.toBe(JSON.stringify(b.queries));
  });
});

describe('discovery helpers', () => {
  test('OSM filters match database topic slugs by keyword', async () => {
    const { osmFiltersFor } = await import('../src/discover/osm.ts');
    expect(osmFiltersFor('waste-circular').length).toBeGreaterThan(0);
    expect(osmFiltersFor('food-farming').length).toBeGreaterThan(0);
    expect(osmFiltersFor('education')).toEqual([]);
  });
  test('interleave takes one lead per source in turn', async () => {
    const { interleave } = await import('../src/research.ts');
    const l = (n: string) => ({ name: n, snippet: '', via: 'osm' as const });
    expect(interleave([[l('a1'), l('a2'), l('a3')], [l('b1')], [l('c1'), l('c2')]]).map((x) => x.name)).toEqual(['a1', 'b1', 'c1', 'a2', 'c2', 'a3']);
  });
});
