// Turns the database export (src/data/generated/snapshot.json, written by scripts/fetch-data.ts) into the
// shapes the pages already use. The database decides WHICH records, links and articles exist and what they
// say; the hand-written files in ecosystemData.ts only add presentation for records they already know
// (image, caption, practices list, journal category).
//
// Imported by ecosystemData.ts. Not imported by db/import/build-seed.ts, which seeds from the static files.
import snapshotJson from './generated/snapshot.json';
import type {
  ClaimRecord,
  EcosystemEntity,
  EntityRelationship,
  EvidenceState,
  JournalPost,
  PillarType,
  RelationshipType,
  SourceLink,
  TopicDomainSlug,
} from '../types/ecosystem';

// Export shape (see workers/api/src/export.ts) ----------------------------------------------------------

interface SnapSource {
  url: string;
  title: string | null;
  publisher: string | null;
  kind: string | null;
  published_at: string | null;
  retrieved_at?: string | null;
  quote?: string | null;
}
interface SnapEntity {
  id: string;
  slug: string;
  pillar: string;
  subtype: string | null;
  name: string;
  local_name: string | null;
  summary: string | null;
  description: string | null;
  country: { slug: string; name: string } | null;
  region: { slug: string; name: string } | null;
  locality: string | null;
  website: string | null;
  image_url: string | null;
  attrs: Record<string, unknown>;
  status: string;
  evidence: string;
  is_sample: boolean;
  featured: boolean;
  updated_at: string;
  checked_at: string | null;
  aliases: Array<{ alias: string; kind: string }>;
  topics: string[];
  sources: SnapSource[];
  facts: Array<{ key: string; value: string; unit: string | null; year: number | null; source_url: string | null; source_title: string | null }>;
}
interface SnapLink {
  from: string;
  to: string;
  relation: string;
  note: string | null;
  documented: boolean;
}
interface SnapArticle {
  id: string;
  slug: string;
  kind: string;
  title: string;
  summary: string | null;
  body_md: string;
  author: string;
  region: string | null;
  published_at: string | null;
  updated_at: string;
  entities: string[];
  topics: string[];
  sources: SnapSource[];
}
export interface Snapshot {
  entities: SnapEntity[];
  links: SnapLink[];
  articles: SnapArticle[];
}

const snapshot = snapshotJson as unknown as Partial<Snapshot>;

// Mapping helpers -------------------------------------------------------------------------------------

const PILLAR_SET = new Set<PillarType>(['businesses', 'people', 'places', 'communities', 'experiences', 'knowledge']);
const TOPIC_SET = new Set<TopicDomainSlug>([
  'circular-economy', 'food-and-agriculture', 'materials-and-design', 'nature-and-biodiversity', 'sustainable-living',
  'architecture-and-hospitality', 'education', 'community-development', 'climate-and-technology', 'business-and-governance',
]);
/** The older city-companion categories, folded into the ten topic domains. */
const CATEGORY_TOPIC: Record<string, TopicDomainSlug> = {
  'waste-circular': 'circular-economy',
  'food-farming': 'food-and-agriculture',
  'climate-water': 'climate-and-technology',
  'nature-restoration': 'nature-and-biodiversity',
  'community-care': 'community-development',
  'learning-creativity': 'education',
  'places-design': 'architecture-and-hospitality',
  'conscious-living': 'sustainable-living',
};
const EVIDENCE_SET = new Set<EvidenceState>([
  'independently_verified', 'corroborated', 'source_reported', 'unreviewed', 'disputed', 'outdated',
]);
const RELATION_SET = new Set<RelationshipType>([
  'founded_by', 'operates_in', 'presented_at', 'developed', 'supplies', 'partners_with', 'hosts', 'researches',
  'supports', 'documented_by', 'located_in', 'related_to', 'works_at', 'member_of', 'organises', 'customer_of',
  'funds', 'practises',
]);
const SOURCE_TYPE: Record<string, SourceLink['sourceType']> = {
  official: 'official_site',
  report: 'sustainability_report',
  academic: 'public_research',
  news: 'news',
  directory: 'directory',
  social: 'social',
  other: 'field_note',
};

const day = (iso: string | null | undefined) => (iso ? iso.slice(0, 10) : '');
const str = (v: unknown) => (typeof v === 'string' ? v : undefined);
const strList = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const isRealUrl = (u: string | null | undefined): boolean => !!u && /^https?:\/\//.test(u);

/** Database image paths are site-relative (/assets/...); prefix the deploy base path. */
function imageUrl(u: string | null): string {
  if (!u) return '';
  if (isRealUrl(u)) return u;
  const base = String(import.meta.env?.BASE_URL ?? '/');
  return `${base.replace(/\/$/, '')}/${u.replace(/^\//, '')}`;
}

function topicSlugs(slugs: string[]): TopicDomainSlug[] {
  const out = new Set<TopicDomainSlug>();
  for (const s of slugs) {
    if (TOPIC_SET.has(s as TopicDomainSlug)) out.add(s as TopicDomainSlug);
    else if (CATEGORY_TOPIC[s]) out.add(CATEGORY_TOPIC[s]);
  }
  return [...out];
}

function sourceLink(s: SnapSource): SourceLink {
  return {
    title: s.title || s.publisher || 'Source',
    publisher: s.publisher || (isRealUrl(s.url) ? new URL(s.url).hostname.replace(/^www\./, '') : 'Openature'),
    // Internal urn: placeholders (sources without a public URL) are shown without a link.
    url: isRealUrl(s.url) ? s.url : undefined,
    publishedDate: day(s.published_at) || undefined,
    accessedDate: day(s.retrieved_at) || '',
    sourceType: SOURCE_TYPE[s.kind ?? 'other'] ?? 'field_note',
    note: s.quote || undefined,
  };
}

function claims(e: SnapEntity, evidence: EvidenceState): ClaimRecord[] {
  return e.facts.map((f) => ({
    statement: f.unit || f.year ? `${f.value}${f.unit ? ` ${f.unit}` : ''}${f.year ? ` (${f.year})` : ''}` : f.value,
    claimType: f.key === 'claim' ? 'self_reported_claim' : f.key === 'observation' ? 'editorial_observation' : 'factual_attribute',
    evidenceState: evidence,
    sourceTitle: f.source_title ?? '',
    dateChecked: day(e.checked_at) || day(e.updated_at),
  }));
}

/** "green-school-bali-2" is a duplicate of "green-school-bali" when both exist in the same country. */
function duplicateOf(e: SnapEntity, bySlug: Map<string, SnapEntity>): SnapEntity | undefined {
  const m = /^(.+)-(\d+)$/.exec(e.slug);
  if (!m) return;
  const main = bySlug.get(m[1]);
  return main && main.country?.slug === e.country?.slug ? main : undefined;
}

// Public API ------------------------------------------------------------------------------------------

export interface DbData {
  entities: EcosystemEntity[];
  relationships: EntityRelationship[];
  posts: JournalPost[];
}

/**
 * Builds site data from the snapshot, or returns null when there is no usable snapshot (the site then
 * keeps the hand-written data).
 */
export function loadDbData(staticEntities: EcosystemEntity[], staticPosts: JournalPost[]): DbData | null {
  if (!Array.isArray(snapshot.entities) || snapshot.entities.length === 0) return null;
  const staticBySlug = new Map(staticEntities.map((e) => [e.slug, e]));
  const staticPostBySlug = new Map(staticPosts.map((p) => [p.slug, p]));

  const raw = snapshot.entities.filter((e) => PILLAR_SET.has(e.pillar as PillarType));
  const bySlug = new Map(raw.map((e) => [e.slug, e]));
  // Merge duplicate copies into their main record: same page, links re-pointed, sources and aliases kept.
  const mergedInto = new Map<string, SnapEntity>();
  for (const e of raw) {
    const main = duplicateOf(e, bySlug);
    if (main) mergedInto.set(e.id, main);
  }
  const extraSources = new Map<string, SnapSource[]>();
  const extraAliases = new Map<string, string[]>();
  for (const [dupId, main] of mergedInto) {
    const dup = raw.find((e) => e.id === dupId)!;
    extraSources.set(main.id, [...(extraSources.get(main.id) ?? []), ...dup.sources]);
    extraAliases.set(main.id, [...(extraAliases.get(main.id) ?? []), dup.name]);
  }

  const byId = new Map<string, EcosystemEntity>();
  const entities: EcosystemEntity[] = [];
  for (const e of raw) {
    if (mergedInto.has(e.id)) continue;
    const known = staticBySlug.get(e.slug);
    const a = e.attrs ?? {};
    const evidence = EVIDENCE_SET.has(e.evidence as EvidenceState) ? (e.evidence as EvidenceState) : 'source_reported';
    const seenUrls = new Set<string>();
    const sources = [...e.sources, ...(extraSources.get(e.id) ?? [])].filter((s) => {
      if (seenUrls.has(s.url)) return false;
      seenUrls.add(s.url);
      return true;
    });
    const aliases = [
      ...new Set([...e.aliases.filter((x) => x.kind === 'name').map((x) => x.alias), ...(extraAliases.get(e.id) ?? [])]),
    ].filter((x) => x !== e.name);
    const image = known?.image || imageUrl(e.image_url);
    const entity: EcosystemEntity = {
      id: e.id,
      slug: e.slug,
      pillar: e.pillar as PillarType,
      name: e.name,
      localName: e.local_name ?? undefined,
      aliases,
      entitySubtype: e.subtype ?? '',
      regionSlug: e.country?.slug ?? 'asia',
      country: e.country?.name ?? 'Asia',
      locality: e.locality ?? e.region?.name ?? '',
      topicSlugs: topicSlugs(e.topics),
      summary: e.summary ?? '',
      whatTheyDo: e.description ?? e.summary ?? '',
      concretePractices: strList(a.concretePractices).length ? strList(a.concretePractices) : known?.concretePractices ?? [],
      evidenceState: evidence,
      isSample: e.is_sample || undefined,
      isArchived: e.status === 'archived' || undefined,
      featured: e.featured || undefined,
      lastReviewed: day(e.checked_at) || day(e.updated_at),
      officialUrl: e.website ?? undefined,
      participationLabel: str(a.participationLabel) ?? known?.participationLabel,
      image,
      imageCaption: str(a.imageCaption) ?? known?.imageCaption ?? (image ? e.name : ''),
      imageIsIllustrative: (a.imageIsIllustrative as boolean | undefined) ?? known?.imageIsIllustrative ?? (image ? undefined : true),
      sources: sources.map(sourceLink),
      claims: claims(e, evidence),
      businessMeta: (a.businessMeta as EcosystemEntity['businessMeta']) ?? known?.businessMeta,
      personMeta: (a.personMeta as EcosystemEntity['personMeta']) ?? known?.personMeta,
      placeMeta: (a.placeMeta as EcosystemEntity['placeMeta']) ?? known?.placeMeta,
      communityMeta: (a.communityMeta as EcosystemEntity['communityMeta']) ?? known?.communityMeta,
      experienceMeta: (a.experienceMeta as EcosystemEntity['experienceMeta']) ?? known?.experienceMeta,
      knowledgeMeta: (a.knowledgeMeta as EcosystemEntity['knowledgeMeta']) ?? known?.knowledgeMeta,
    };
    entities.push(entity);
    byId.set(e.id, entity);
  }
  const resolve = (id: string) => byId.get(id) ?? byId.get(mergedInto.get(id)?.id ?? '');

  const seenRel = new Set<string>();
  const relationships: EntityRelationship[] = [];
  for (const l of snapshot.links ?? []) {
    const from = resolve(l.from);
    const to = resolve(l.to);
    if (!from || !to || from === to) continue;
    const type = RELATION_SET.has(l.relation as RelationshipType) ? (l.relation as RelationshipType) : 'related_to';
    const key = `${from.id}|${to.id}|${type}`;
    if (seenRel.has(key)) continue;
    seenRel.add(key);
    relationships.push({
      id: `rel-${relationships.length + 1}`,
      sourceSlug: from.slug,
      sourcePillar: from.pillar,
      type,
      targetSlug: to.slug,
      targetPillar: to.pillar,
      evidenceNote: l.note ?? '',
      documented: l.documented,
    });
  }

  const posts: JournalPost[] = (snapshot.articles ?? []).map((a) => {
    const known = staticPostBySlug.get(a.slug);
    const words = a.body_md.split(/\s+/).length;
    const related = [...new Set(a.entities)].map(resolve).filter((e): e is EcosystemEntity => !!e);
    const firstImage = related.find((e) => e.image)?.image ?? '';
    return {
      id: a.id,
      slug: a.slug,
      category: known?.category ?? (a.kind === 'guide' ? 'Field Guide' : a.kind === 'report_digest' ? 'Research Note' : 'Ecosystem Essay'),
      title: a.title,
      deck: a.summary ?? '',
      author: a.author,
      publishedDate: day(a.published_at) || day(a.updated_at),
      updatedDate: day(a.updated_at),
      readTime: known?.readTime ?? `${Math.max(1, Math.round(words / 220))} min read`,
      regionSlug: a.region ?? known?.regionSlug ?? 'asia',
      topicSlugs: topicSlugs(a.topics),
      relatedEntitySlugs: related.map((e) => ({ pillar: e.pillar, slug: e.slug })),
      disclosure:
        known?.disclosure ??
        'Written by the Openature research agent from the sourced records linked on this page. Every statement links to its source; report anything wrong with the correction link.',
      image: known?.image ?? firstImage,
      imageCaption: known?.imageCaption ?? (firstImage ? related.find((e) => e.image)?.imageCaption ?? '' : ''),
      // Seeded posts keep their hand-written paragraphs; agent posts are Markdown.
      bodyParagraphs: known ? a.body_md.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : [],
      bodyMarkdown: known ? undefined : a.body_md,
      sources: a.sources.map(sourceLink),
    };
  });

  return { entities, relationships, posts };
}
