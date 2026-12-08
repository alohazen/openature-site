// Builds db/seed/out/seed.sql from everything Openature already knows:
//   1. the website's data (src/data/*.ts)            -> published entities, links, articles
//   2. the old private site's catalog (7 records)     -> published entities
//   3. the Fieldbook research spreadsheets (JSON)      -> facts + candidates for the research agent
// Run: BASE_URL=/ bun db/import/build-seed.ts [path/to/fieldbook.json]
// The spreadsheets are converted to JSON first (see db/import/README.md).
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { CATEGORIES, CITIES, EVENTS, ORGANIZATIONS, PRACTICES } from '../../src/data/openatureData';
import {
  STATIC_ECOSYSTEM_ENTITIES as ECOSYSTEM_ENTITIES, STATIC_ENTITY_RELATIONSHIPS as ENTITY_RELATIONSHIPS,
  STATIC_JOURNAL_POSTS as JOURNAL_POSTS, REGIONS, TOPIC_DOMAINS,
} from '../../src/data/ecosystemData';
import { dedupKey, newId } from '../ids';
import { OLD_CATALOG } from './old-catalog';

type Pillar = 'businesses' | 'people' | 'places' | 'communities' | 'experiences' | 'knowledge';
const out: string[] = [];
const q = (v: unknown): string =>
  v === undefined || v === null || v === '' ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const insert = (table: string, row0: Record<string, unknown>, verb = 'INSERT') => {
  const row = Object.fromEntries(Object.entries(row0).filter(([, v]) => v !== undefined && v !== null && v !== ''));
  out.push(`${verb} INTO ${table} (${Object.keys(row).join(',')}) VALUES (${Object.values(row).map(q).join(',')});`);
};
const slugify = (s: string) =>
  s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const stripBase = (u?: string) => (u ? u.replace(/^(undefined|\/)?assets\//, '/assets/') : undefined);

const run = newId('run');
insert('runs', { id: run, kind: 'import', brief: JSON.stringify({ sources: ['site src/data', 'old catalog', 'fieldbook xlsx'] }) });

// Regions ------------------------------------------------------------------------
const ISO: Record<string, string> = {
  thailand: 'TH', vietnam: 'VN', indonesia: 'ID', japan: 'JP', singapore: 'SG', cambodia: 'KH', malaysia: 'MY',
  philippines: 'PH', india: 'IN', laos: 'LA', myanmar: 'MM', 'south-korea': 'KR', taiwan: 'TW', china: 'CN', 'hong-kong': 'HK',
};
const regionId = new Map<string, string>(); // slug -> id
const regionByName = new Map<string, string>(); // lower name -> slug
const asia = newId('reg');
insert('regions', { id: asia, slug: 'asia', name: 'Asia', kind: 'continent' });
regionId.set('asia', asia);
function ensureCountry(nameOrSlug: string): string {
  const slug = slugify(nameOrSlug);
  if (!regionId.has(slug)) {
    const id = newId('reg');
    regionId.set(slug, id);
    regionByName.set(nameOrSlug.toLowerCase(), slug);
    const name = REGIONS.find((r) => r.slug === slug)?.name ?? nameOrSlug.replace(/\b\w/g, (c) => c.toUpperCase());
    insert('regions', { id, slug, name, kind: 'country', parent_id: asia, iso_code: ISO[slug] });
  }
  return regionId.get(slug)!;
}
for (const r of REGIONS) ensureCountry(r.slug);
for (const c of CITIES) {
  const parent = ensureCountry(c.countrySlug);
  const slug = c.slug === c.countrySlug ? `${c.slug}-city` : c.slug;
  const id = newId('reg');
  regionId.set(slug, id);
  regionByName.set(c.name.toLowerCase(), slug);
  for (const a of c.aliases ?? []) regionByName.set(a.toLowerCase(), slug);
  insert('regions', { id, slug, name: c.name, kind: 'city', parent_id: parent });
}
const citySlugFor = (slug: string) => (CITIES.find((c) => c.slug === slug && c.slug === c.countrySlug) ? `${slug}-city` : slug);
function cityFromLocality(locality: string | undefined): string | undefined {
  if (!locality) return;
  const l = locality.toLowerCase();
  for (const [name, slug] of regionByName) if (regionId.has(slug) && CITIES.some((c) => citySlugFor(c.slug) === slug) && l.includes(name)) return regionId.get(slug);
}

// Topics -------------------------------------------------------------------------
const topicId = new Map<string, string>();
function ensureTopic(slug: string, name: string, description?: string) {
  if (topicId.has(slug)) return topicId.get(slug)!;
  const id = newId('top');
  topicId.set(slug, id);
  insert('topics', { id, slug, name, description });
  return id;
}
for (const t of TOPIC_DOMAINS) ensureTopic(t.slug, t.name, t.definition);
for (const c of CATEGORIES) ensureTopic(c.slug, c.name, c.description);
const CATALOG_TOPIC: Record<string, string> = {
  Climate: 'climate-and-technology', Education: 'education', Hospitality: 'architecture-and-hospitality',
  Policy: 'business-and-governance', Community: 'community-development',
};

// Sources ------------------------------------------------------------------------
const sourceId = new Map<string, string>(); // url -> id
function ensureSource(s: { url?: string; title?: string; publisher?: string; kind?: string; published?: string; retrieved?: string }) {
  const url = s.url || `urn:openature:source:${slugify(`${s.publisher ?? ''} ${s.title ?? 'untitled'}`)}`;
  if (sourceId.has(url)) return sourceId.get(url)!;
  const id = newId('src');
  sourceId.set(url, id);
  insert('sources', { id, url, title: s.title, publisher: s.publisher, kind: s.kind, published_at: s.published, retrieved_at: s.retrieved });
  return id;
}
const SOURCE_KIND: Record<string, string> = {
  official_site: 'official', sustainability_report: 'report', event_program: 'official', field_note: 'other', public_research: 'academic',
};

// Entities -----------------------------------------------------------------------
interface EntityIn {
  pillar: Pillar; name: string; slug: string; country: string; oldIds: string[]; subtype?: string; localName?: string;
  summary?: string; description?: string; locality?: string; citySlug?: string; website?: string; image?: string;
  attrs?: Record<string, unknown>; evidence?: string; isSample?: boolean; featured?: boolean; archived?: boolean;
  aliases?: string[]; topics?: string[]; checkedAt?: string;
}
const entityByKey = new Map<string, string>(); // dedup key -> id
const entityBySlug = new Map<string, string>(); // any old slug or id (and pillar:slug) -> id
const usedSlugs = new Set<string>();
const aliasSeen = new Set<string>();
const topicSeen = new Set<string>();
const linkSeen = new Set<string>();
const srcSeen = new Set<string>();
const counts = { entities: 0, merged: 0, links: 0, facts: 0, articles: 0, candidates: 0, candidateDuplicates: 0 };

function addAlias(id: string, alias: string, kind = 'name') {
  const k = `${id}|${alias}`;
  if (!alias || aliasSeen.has(k)) return;
  aliasSeen.add(k);
  insert('entity_aliases', { entity_id: id, alias, kind });
}
function addTopic(id: string, slug: string) {
  const t = topicId.get(slug);
  if (!t || topicSeen.has(`${id}|${t}`)) return;
  topicSeen.add(`${id}|${t}`);
  insert('entity_topics', { entity_id: id, topic_id: t });
}
function addEntitySource(id: string, src: string, quote?: string) {
  if (srcSeen.has(`${id}|${src}`)) return;
  srcSeen.add(`${id}|${src}`);
  insert('entity_sources', { entity_id: id, source_id: src, quote: quote && quote.split(/\s+/).length <= 30 ? quote : undefined });
}
function upsertEntity(e: EntityIn): string {
  const key = dedupKey(e.name, slugify(e.country));
  let id = entityByKey.get(key);
  if (id) {
    counts.merged++;
  } else {
    id = newId('ent');
    entityByKey.set(key, id);
    let slug = e.slug;
    for (let n = 2; usedSlugs.has(slug); n++) slug = `${e.slug}-${n}`;
    usedSlugs.add(slug);
    const country = ensureCountry(e.country);
    const region = (e.citySlug && regionId.get(citySlugFor(e.citySlug))) || cityFromLocality(e.locality) || country;
    insert('entities', {
      id, slug, pillar: e.pillar, subtype: e.subtype, name: e.name, local_name: e.localName, summary: e.summary,
      description: e.description, region_id: region, country_id: country, locality: e.locality, website: e.website,
      image_url: stripBase(e.image), attrs: JSON.stringify(e.attrs ?? {}),
      status: e.archived ? 'archived' : 'published', evidence: e.evidence ?? 'source_reported', dedup_key: key,
      is_sample: e.isSample ? 1 : 0, featured: e.featured ? 1 : 0, checked_at: e.checkedAt,
    });
    counts.entities++;
  }
  for (const s of [e.slug, ...e.oldIds]) { entityBySlug.set(s, id); entityBySlug.set(`${e.pillar}:${s}`, id); if (s) addAlias(id, s, 'slug'); }
  for (const a of e.aliases ?? []) addAlias(id, a);
  if (e.website) addAlias(id, e.website.replace(/^https?:\/\/(www\.)?/, '').split('/')[0], 'domain');
  for (const t of e.topics ?? []) addTopic(id, t);
  return id;
}
function addLink(from: string | undefined, to: string | undefined, relation: string, note?: string, documented = true, source?: string) {
  if (!from || !to || from === to) return;
  const k = `${from}|${to}|${relation}`;
  if (linkSeen.has(k)) return;
  linkSeen.add(k);
  insert('links', { id: newId('lnk'), from_id: from, to_id: to, relation, note, documented: documented ? 1 : 0, source_id: source });
  counts.links++;
}

// 1a. Ecosystem entities (the six pillars)
for (const e of ECOSYSTEM_ENTITIES) {
  const country = REGIONS.find((r) => r.slug === e.regionSlug)?.name ?? e.country;
  const id = upsertEntity({
    pillar: e.pillar as Pillar, name: e.name, slug: e.slug, country, oldIds: [e.id], subtype: e.entitySubtype,
    localName: e.localName, summary: e.summary, description: e.whatTheyDo, locality: e.locality, website: e.officialUrl,
    image: e.image, evidence: e.evidenceState, isSample: e.isSample, featured: e.featured, archived: e.isArchived,
    aliases: e.aliases, topics: e.topicSlugs, checkedAt: e.lastReviewed,
    attrs: {
      concretePractices: e.concretePractices, participationLabel: e.participationLabel, imageCaption: e.imageCaption,
      imageIsIllustrative: e.imageIsIllustrative, businessMeta: e.businessMeta, personMeta: e.personMeta,
      placeMeta: e.placeMeta, communityMeta: e.communityMeta, experienceMeta: e.experienceMeta, knowledgeMeta: e.knowledgeMeta,
    },
  });
  const srcByTitle = new Map<string, string>();
  for (const s of e.sources ?? []) {
    const sid = ensureSource({ url: s.url, title: s.title, publisher: s.publisher, kind: SOURCE_KIND[s.sourceType], published: s.publishedDate, retrieved: s.accessedDate });
    srcByTitle.set(s.title, sid);
    addEntitySource(id, sid, s.note);
  }
  for (const c of e.claims ?? []) {
    const src = srcByTitle.get(c.sourceTitle) ?? [...srcByTitle.values()].find((_, i) => (e.sources?.[i]?.title ?? '').startsWith(c.sourceTitle));
    insert('facts', { id: newId('fct'), entity_id: id, key: c.claimType === 'factual_attribute' ? 'fact' : c.claimType === 'self_reported_claim' ? 'claim' : 'observation', value: c.statement, source_id: src });
    counts.facts++;
  }
}

// 1b. Organizations, practices and events from the city-companion data
const ORG_PILLAR: Record<string, Pillar> = {
  Community: 'communities', 'Social Enterprise': 'businesses', Organization: 'communities', Farm: 'places',
  Company: 'businesses', 'Research & Policy': 'communities', Place: 'places',
};
const refSource = (r: { title: string; url?: string; checkedDate: string; reportCitation?: string }) =>
  ensureSource({ url: r.url, title: r.reportCitation ? `${r.title} (${r.reportCitation})` : r.title, retrieved: r.checkedDate, kind: r.reportCitation ? 'report' : 'official' });
for (const o of ORGANIZATIONS) {
  const id = upsertEntity({
    pillar: ORG_PILLAR[o.type] ?? 'communities', name: o.name, slug: o.slug, country: o.country, oldIds: [o.id],
    subtype: o.type, summary: o.summary, description: o.reportedContext, citySlug: o.citySlug, locality: o.cityLabel,
    website: o.websiteUrl, image: o.image, aliases: o.aliases, topics: o.categories,
    isSample: o.verificationStatus === 'demo_preview', archived: o.editorialState === 'archived',
    evidence: o.verificationStatus === 'research_lead' ? 'unreviewed' : 'source_reported',
    attrs: { address: o.address, statedMission: o.statedMission, contactLabel: o.contactLabel, verificationStatus: o.verificationStatus },
  });
  for (const s of o.sources ?? []) addEntitySource(id, refSource(s), s.note);
}
for (const p of PRACTICES) {
  const id = upsertEntity({
    pillar: 'knowledge', name: p.title, slug: p.slug, country: 'Asia', oldIds: [p.id], subtype: 'Practice guide',
    summary: p.summary, description: p.whyItMatters, image: p.image, aliases: p.tags, topics: [p.category, ...p.relatedCategories],
    attrs: { number: p.number, subtitle: p.subtitle, howItWorks: p.howItWorks, responsibleWaysToStart: p.responsibleWaysToStart, culturalContext: p.culturalContext, formats: p.formats },
  });
  for (const s of p.sources ?? []) addEntitySource(id, refSource(s), s.note);
}
for (const p of PRACTICES) for (const o of p.organizationSlugs) addLink(entityBySlug.get(o), entityBySlug.get(p.slug), 'practises');
for (const o of ORGANIZATIONS) for (const p of o.practiceSlugs) addLink(entityBySlug.get(o.slug), entityBySlug.get(p), 'practises');
for (const ev of EVENTS) {
  const id = upsertEntity({
    pillar: 'experiences', name: ev.title, slug: ev.slug, country: ev.country, oldIds: [ev.id], subtype: ev.format,
    summary: ev.summary, description: ev.whatHappens, citySlug: ev.citySlug, locality: ev.cityLabel, topics: ev.categories,
    attrs: { ...Object.fromEntries(Object.entries(ev).filter(([k]) => !['id', 'slug', 'title', 'summary', 'whatHappens', 'sources', 'categories', 'practiceSlugs', 'organizationSlugs'].includes(k))) },
  });
  for (const s of (ev as { sources?: Array<{ title: string; url?: string; checkedDate: string; note?: string }> }).sources ?? []) addEntitySource(id, refSource(s), s.note);
  for (const o of ev.organizationSlugs) addLink(entityBySlug.get(o), id, 'organises');
  for (const p of ev.practiceSlugs) addLink(id, entityBySlug.get(p), 'related_to');
}

// 1c. Documented relationships between ecosystem entities
for (const r of ENTITY_RELATIONSHIPS) {
  addLink(entityBySlug.get(`${r.sourcePillar}:${r.sourceSlug}`) ?? entityBySlug.get(r.sourceSlug),
    entityBySlug.get(`${r.targetPillar}:${r.targetSlug}`) ?? entityBySlug.get(r.targetSlug), r.type, r.evidenceNote, r.documented);
}

// 1d. Journal posts -> articles
for (const j of JOURNAL_POSTS) {
  const id = newId('art');
  insert('articles', {
    id, slug: j.slug, kind: 'article', title: j.title, summary: j.deck, body_md: j.bodyParagraphs.join('\n\n'),
    region_id: regionId.get(j.regionSlug), author: j.author, published_at: j.publishedDate, updated_at: j.updatedDate,
  });
  counts.articles++;
  for (const t of j.topicSlugs) if (topicId.has(t)) insert('article_topics', { article_id: id, topic_id: topicId.get(t) });
  const seen = new Set<string>();
  for (const r of j.relatedEntitySlugs) {
    const e = entityBySlug.get(`${r.pillar}:${r.slug}`) ?? entityBySlug.get(r.slug);
    if (e && !seen.has(e)) { seen.add(e); insert('article_entities', { article_id: id, entity_id: e }); }
  }
  const ss = new Set<string>();
  for (const s of j.sources) {
    const sid = ensureSource({ url: s.url, title: s.title, publisher: s.publisher, kind: SOURCE_KIND[s.sourceType], published: s.publishedDate, retrieved: s.accessedDate });
    if (!ss.has(sid)) { ss.add(sid); insert('article_sources', { article_id: id, source_id: sid }); }
  }
}

// 2. Old private catalog
const CAT_PILLAR: Record<string, Pillar> = { Company: 'businesses', Place: 'places', Event: 'experiences', Organization: 'communities' };
for (const c of OLD_CATALOG) {
  const id = upsertEntity({
    pillar: CAT_PILLAR[c.type], name: c.name, slug: c.id, country: c.country, oldIds: [], locality: c.city,
    website: c.type === 'Event' ? undefined : c.sourceUrl, topics: [CATALOG_TOPIC[c.topic]],
    archived: c.status === 'Event archived', attrs: c.date ? { dateDisplay: c.date } : {},
  });
  addEntitySource(id, ensureSource({ url: c.sourceUrl, title: c.sourceName, kind: 'official', retrieved: '2026-11-20' }));
}

// 3. Fieldbook research: facts on known entities, everything else becomes a candidate for the agent
const fieldbookPath = process.argv[2];
if (fieldbookPath && existsSync(fieldbookPath)) {
  const fb: Record<string, Array<Record<string, string>>> = JSON.parse(readFileSync(fieldbookPath, 'utf8'));
  const report = ensureSource({
    url: 'urn:openature:report:4ps-corporation-2025-sustainability-report', title: '4P’s Corporation 2025 Sustainability Report',
    publisher: '4P’s Corporation', kind: 'report', published: '2026-04-22',
  });
  const fourPs = entityBySlug.get('pizza-4ps') ?? [...entityByKey.entries()].find(([k]) => k.startsWith('pizza-4p'))?.[1]
    ?? upsertEntity({ pillar: 'businesses', name: 'Pizza 4P’s', slug: 'pizza-4ps', country: 'Vietnam', oldIds: [], subtype: 'Restaurant group', website: 'https://pizza4ps.com/', topics: ['food-and-agriculture', 'circular-economy'], summary: 'Restaurant group founded in Ho Chi Minh City that publishes an annual sustainability report on regenerative sourcing, waste and education.' });
  addEntitySource(fourPs, report);
  for (const m of fb['4Ps/Impact Metrics'] ?? []) {
    insert('facts', {
      id: newId('fct'), entity_id: fourPs, key: slugify(`${m['Theme']} ${m['Metric / practice']}`).slice(0, 80),
      value: m['Reported value'] || m['Metric / practice'], unit: m['Unit / measure'], year: /^\d{4}$/.test(m['Period']) ? Number(m['Period']) : undefined, source_id: report,
    });
    counts.facts++;
  }
  const sxUrls = Object.fromEntries((fb['SX2026/Источники'] ?? []).map((r) => [r['Код'], r['URL']]));
  const sxSource = ensureSource({ url: sxUrls.summary ?? 'https://www.sustainabilityexpo.com/sx/en', title: 'Sustainability Expo 2026 summary', publisher: 'Sustainability Expo', kind: 'official' });
  const sx = upsertEntity({
    pillar: 'experiences', name: 'Sustainability Expo 2026 (SX2026)', slug: 'sustainability-expo-2026-bangkok', country: 'Thailand', oldIds: [],
    subtype: 'Expo', locality: 'QSNCC, Bangkok', website: 'https://www.sustainabilityexpo.com/', topics: ['circular-economy', 'sustainable-living', 'business-and-governance'],
    summary: 'Large public sustainability exhibition in Bangkok (6–15 November 2026) with a marketplace, innovation stands, talks and partner pavilions.',
    archived: true, attrs: { dateDisplay: '6–15 Nov 2026', venue: 'Queen Sirikit National Convention Center (QSNCC)' },
  });
  addEntitySource(sx, sxSource);
  for (const m of fb['SX2026/Охваты и метрики'] ?? []) {
    insert('facts', { id: newId('fct'), entity_id: sx, key: slugify(m['Показатель']).slice(0, 80) || 'metric', value: `${m['Точность'] ? m['Точность'] + ' ' : ''}${m['Значение']}`, unit: m['Единица'], year: 2026, source_id: ensureSource({ url: m['Источник URL'] || undefined, title: 'Sustainability Expo 2026', publisher: 'Sustainability Expo', kind: 'official' }) });
    counts.facts++;
  }
  const sheets: Array<[string, string, string | undefined, string]> = [
    // sheet, name column, country hint, pillar hint
    ['4Ps/Organizations', 'Organization / venue', undefined, 'businesses'],
    ['4Ps/People', 'Name', undefined, 'people'],
    ['4Ps/Activities', 'Program / activity', undefined, 'experiences'],
    ['SX2026/Проекты', 'Участник / проект', 'Thailand', 'businesses'],
    ['SX2026/Каталог стендов', 'Название в каталоге', 'Thailand', 'businesses'],
    ['SX2026/Люди', 'Имя', 'Thailand', 'people'],
    ['SX2026/Партнеры', 'Организация', 'Thailand', 'businesses'],
  ];
  for (const [sheet, col, country, pillar] of sheets) {
    for (const row of fb[sheet] ?? []) {
      const name = row[col];
      if (!name) continue;
      const url = row['Источник URL'] || undefined;
      const existing = entityByKey.get(dedupKey(name, slugify(country ?? 'vietnam'))) ?? entityByKey.get(dedupKey(name, slugify(country ?? 'thailand')));
      insert('candidates', {
        id: newId('cnd'), run_id: run, name, url, pillar, country,
        payload: JSON.stringify({ origin: sheet, row, related: sheet.startsWith('4Ps') ? { entity_id: fourPs, source: '4P’s Corporation 2025 Sustainability Report' } : { entity_id: sx, source: 'Sustainability Expo 2026' } }),
        status: existing ? 'duplicate' : 'new', entity_id: existing, reason: existing ? 'already in database' : 'imported from Fieldbook research; agent should verify, enrich and publish',
      });
      existing ? counts.candidateDuplicates++ : counts.candidates++;
    }
  }
}

out.push(`UPDATE runs SET finished_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), stats = ${q(JSON.stringify(counts))}, summary = 'Initial import of existing Openature data' WHERE id = ${q(run)};`);
mkdirSync(new URL('../seed/out/', import.meta.url), { recursive: true });
writeFileSync(new URL('../seed/out/seed.sql', import.meta.url), out.join('\n') + '\n');
console.log(JSON.stringify(counts));
