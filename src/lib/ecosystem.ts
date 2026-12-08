import type {
  EcosystemEntity,
  EntityRelationship,
  EvidenceState,
  PillarType,
  ResearchRequestPayload,
  TopicDomain,
  TopicDomainSlug,
} from '../types/ecosystem';

export type SortMode = 'relevance' | 'freshness' | 'name';

export interface EcosystemFilterOptions {
  query?: string;
  pillar?: PillarType | 'all';
  regionSlug?: string;
  topicSlug?: TopicDomainSlug | 'all';
  evidenceState?: EvidenceState | 'all';
  subtype?: string;
  costType?: 'all' | 'free' | 'paid' | 'donation' | 'unconfirmed';
  includeSamples?: boolean;
  includeArchived?: boolean;
  sort?: SortMode;
}

export function normalizeText(input?: string): string {
  return (input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function buildEntitySearchCorpus(
  entity: EcosystemEntity,
  topicsBySlug: Map<TopicDomainSlug, TopicDomain>
): string {
  const topicAliases = entity.topicSlugs.flatMap((slug) => {
    const topic = topicsBySlug.get(slug);
    if (!topic) return [slug];
    return [
      topic.name,
      topic.shortName,
      ...topic.subtopics,
      ...topic.aliases.en,
      ...(topic.aliases.th || []),
      ...(topic.aliases.vi || []),
    ];
  });

  const parts = [
    entity.name,
    entity.localName,
    ...entity.aliases,
    entity.entitySubtype,
    entity.country,
    entity.locality,
    entity.regionSlug,
    entity.summary,
    entity.whatTheyDo,
    ...entity.concretePractices,
    ...(entity.businessMeta?.productTypes || []),
    ...(entity.businessMeta?.serviceRegions || []),
    ...(entity.personMeta?.expertise || []),
    ...(entity.placeMeta?.activities || []),
    entity.communityMeta?.focus,
    entity.experienceMeta?.organizerName,
    entity.experienceMeta?.format,
    entity.knowledgeMeta?.resourceType,
    ...topicAliases,
  ];

  return normalizeText(parts.filter(Boolean).join(' '));
}

export function filterEcosystemEntities(
  entities: EcosystemEntity[],
  topics: TopicDomain[],
  options: EcosystemFilterOptions
): EcosystemEntity[] {
  const topicsBySlug = new Map(topics.map((t) => [t.slug, t]));
  const queryNorm = normalizeText(options.query);
  const queryTokens = queryNorm ? queryNorm.split(/\s+/).filter(Boolean) : [];
  const includeSamples = options.includeSamples ?? true;
  const includeArchived = options.includeArchived ?? true;

  const matched = entities.filter((entity) => {
    if (options.pillar && options.pillar !== 'all' && entity.pillar !== options.pillar) {
      return false;
    }
    if (!includeSamples && entity.isSample) {
      return false;
    }
    if (!includeArchived && entity.isArchived) {
      return false;
    }
    if (options.regionSlug && options.regionSlug !== 'all' && entity.regionSlug !== options.regionSlug) {
      return false;
    }
    if (
      options.topicSlug &&
      options.topicSlug !== 'all' &&
      !entity.topicSlugs.includes(options.topicSlug)
    ) {
      return false;
    }
    if (
      options.evidenceState &&
      options.evidenceState !== 'all' &&
      entity.evidenceState !== options.evidenceState
    ) {
      return false;
    }
    if (options.subtype && options.subtype !== 'all' && entity.entitySubtype !== options.subtype) {
      return false;
    }
    if (
      options.costType &&
      options.costType !== 'all' &&
      entity.experienceMeta &&
      entity.experienceMeta.costType !== options.costType
    ) {
      return false;
    }

    if (queryTokens.length > 0) {
      const corpus = buildEntitySearchCorpus(entity, topicsBySlug);
      if (!queryTokens.every((tok) => corpus.includes(tok))) {
        return false;
      }
    }

    return true;
  });

  const sortMode = options.sort || 'relevance';
  return [...matched].sort((a, b) => {
    if (sortMode === 'name') {
      return a.name.localeCompare(b.name);
    }
    if (sortMode === 'freshness') {
      return b.lastReviewed.localeCompare(a.lastReviewed);
    }
    // relevance: exact name match first when querying, then featured, then non-sample, then freshness
    if (queryNorm) {
      const aName = normalizeText(a.name).includes(queryNorm) ? 1 : 0;
      const bName = normalizeText(b.name).includes(queryNorm) ? 1 : 0;
      if (aName !== bName) return bName - aName;
    }
    const aFeat = a.featured ? 1 : 0;
    const bFeat = b.featured ? 1 : 0;
    if (aFeat !== bFeat) return bFeat - aFeat;
    const aNonSample = a.isSample ? 0 : 1;
    const bNonSample = b.isSample ? 0 : 1;
    if (aNonSample !== bNonSample) return bNonSample - aNonSample;
    return b.lastReviewed.localeCompare(a.lastReviewed);
  });
}

export interface ResolvedRelationship {
  id: string;
  direction: 'outgoing' | 'incoming';
  relationshipLabel: string;
  relatedEntity: EcosystemEntity;
  evidenceNote: string;
  documented: boolean;
}

const RELATIONSHIP_LABELS: Record<
  EntityRelationship['type'],
  { outgoing: string; incoming: string }
> = {
  founded_by: { outgoing: 'Founded by', incoming: 'Founder of' },
  operates_in: { outgoing: 'Operates in', incoming: 'Hosts operations of' },
  presented_at: { outgoing: 'Presented at', incoming: 'Featured presenter' },
  developed: { outgoing: 'Developed', incoming: 'Developed by' },
  supplies: { outgoing: 'Supplies', incoming: 'Supplied by' },
  partners_with: { outgoing: 'Partners with', incoming: 'Partners with' },
  hosts: { outgoing: 'Hosts', incoming: 'Hosted by' },
  researches: { outgoing: 'Researches', incoming: 'Researched by' },
  supports: { outgoing: 'Supports', incoming: 'Supported by' },
  documented_by: { outgoing: 'Documented in', incoming: 'Documents' },
  located_in: { outgoing: 'Located in', incoming: 'Location of' },
  related_to: { outgoing: 'Related to', incoming: 'Related to' },
  works_at: { outgoing: 'Works at', incoming: 'Team member' },
  member_of: { outgoing: 'Member of', incoming: 'Member' },
  organises: { outgoing: 'Organises', incoming: 'Organised by' },
  customer_of: { outgoing: 'Customer of', incoming: 'Customer' },
  funds: { outgoing: 'Funds', incoming: 'Funded by' },
  practises: { outgoing: 'Practises', incoming: 'Practised by' },
};

export function resolveEntityRelationships(
  entity: EcosystemEntity,
  allEntities: EcosystemEntity[],
  relationships: EntityRelationship[]
): ResolvedRelationship[] {
  const bySlug = new Map(allEntities.map((e) => [e.slug, e]));
  const results: ResolvedRelationship[] = [];

  for (const rel of relationships) {
    if (rel.sourceSlug === entity.slug) {
      const target = bySlug.get(rel.targetSlug);
      if (target) {
        results.push({
          id: rel.id,
          direction: 'outgoing',
          relationshipLabel: RELATIONSHIP_LABELS[rel.type].outgoing,
          relatedEntity: target,
          evidenceNote: rel.evidenceNote,
          documented: rel.documented,
        });
      }
    } else if (rel.targetSlug === entity.slug) {
      const source = bySlug.get(rel.sourceSlug);
      if (source) {
        results.push({
          id: rel.id,
          direction: 'incoming',
          relationshipLabel: RELATIONSHIP_LABELS[rel.type].incoming,
          relatedEntity: source,
          evidenceNote: rel.evidenceNote,
          documented: rel.documented,
        });
      }
    }
  }

  return results;
}

export function getEntityCanonicalPath(pillar: PillarType, slug: string): string {
  return `/${pillar}/${slug}`;
}

export function validateResearchRequest(
  payload: Partial<ResearchRequestPayload>
): Record<string, string> {
  const errors: Record<string, string> = {};
  const workEmail = (payload.workEmail || '').trim();
  const organization = (payload.organization || '').trim();
  const region = (payload.region || '').trim();
  const objective = (payload.objective || '').trim();
  const desiredOutput = (payload.desiredOutput || '').trim();

  if (!workEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
    errors.workEmail = 'Enter a valid work email address.';
  }
  if (organization.length < 2) {
    errors.organization = 'Enter your organization or company name.';
  }
  if (!region) {
    errors.region = 'Select a target region or market.';
  }
  if (objective.length < 25) {
    errors.objective = 'Describe your sourcing, partnership, or research objective (at least 25 characters).';
  }
  if (!desiredOutput) {
    errors.desiredOutput = 'Select a preferred output format.';
  }
  if (!payload.consentGiven) {
    errors.consentGiven = 'Please confirm that Openature may respond to your confidential research inquiry.';
  }

  return errors;
}

export type SingleBadgeKind = 'verified' | 'from_source' | 'needs_review' | 'outdated' | 'sample' | 'archived';

export interface ResolvedEvidenceBadge {
  kind: SingleBadgeKind;
  label: string;
  description: string;
}

const EVIDENCE_MAP: Record<EvidenceState, { kind: SingleBadgeKind; label: string; description: string }> = {
  independently_verified: {
    kind: 'verified',
    label: 'Verified',
    description: 'Checked against primary or independent documentation.',
  },
  corroborated: {
    kind: 'verified',
    label: 'Verified',
    description: 'Confirmed across two or more independent public sources.',
  },
  source_reported: {
    kind: 'from_source',
    label: 'From source',
    description: 'Reported directly on the organization’s own website or report.',
  },
  unreviewed: {
    kind: 'needs_review',
    label: 'Needs review',
    description: 'Early research lead awaiting primary source verification.',
  },
  disputed: {
    kind: 'needs_review',
    label: 'Needs review',
    description: 'Flagged for clarification or updated source check.',
  },
  outdated: {
    kind: 'outdated',
    label: 'Outdated',
    description: 'Source details require a fresh seasonal or annual update.',
  },
};

/**
 * Resolves any entity's evidence state and record flags into strictly ONE
 * plain-language badge so cards never display confusing jargon or stacked pills.
 */
export function resolveSingleEvidenceBadge(
  state: EvidenceState,
  options?: { isSample?: boolean; isArchived?: boolean }
): ResolvedEvidenceBadge {
  if (options?.isSample) {
    return {
      kind: 'sample',
      label: 'Preview entry',
      description: 'Illustrative example showing profile structure while consent or source review is pending.',
    };
  }
  if (options?.isArchived) {
    return {
      kind: 'archived',
      label: 'Archived',
      description: 'Concluded event or past program preserved for reference.',
    };
  }
  return EVIDENCE_MAP[state];
}

