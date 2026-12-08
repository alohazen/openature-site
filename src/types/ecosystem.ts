export type PillarType =
  | 'businesses'
  | 'people'
  | 'places'
  | 'communities'
  | 'experiences'
  | 'knowledge';

export type EvidenceState =
  | 'independently_verified'
  | 'corroborated'
  | 'source_reported'
  | 'unreviewed'
  | 'disputed'
  | 'outdated';

export type RelationshipType =
  | 'founded_by'
  | 'operates_in'
  | 'presented_at'
  | 'developed'
  | 'supplies'
  | 'partners_with'
  | 'hosts'
  | 'researches'
  | 'supports'
  | 'documented_by'
  | 'located_in'
  | 'related_to'
  | 'works_at'
  | 'member_of'
  | 'organises'
  | 'customer_of'
  | 'funds'
  | 'practises';

export type TopicDomainSlug =
  | 'circular-economy'
  | 'food-and-agriculture'
  | 'materials-and-design'
  | 'nature-and-biodiversity'
  | 'sustainable-living'
  | 'architecture-and-hospitality'
  | 'education'
  | 'community-development'
  | 'climate-and-technology'
  | 'business-and-governance';

export interface PillarMeta {
  slug: PillarType;
  number: string;
  label: string;
  singular: string;
  tagline: string;
  description: string;
  commercialNote: string;
  accentColor: string;
}

export interface SourceLink {
  title: string;
  publisher: string;
  url?: string;
  publishedDate?: string;
  accessedDate: string;
  sourceType: 'official_site' | 'sustainability_report' | 'event_program' | 'field_note' | 'public_research' | 'news' | 'directory' | 'social';
  note?: string;
}

export interface ClaimRecord {
  statement: string;
  claimType: 'factual_attribute' | 'self_reported_claim' | 'editorial_observation';
  evidenceState: EvidenceState;
  sourceTitle: string;
  dateChecked: string;
}

export interface EntityRelationship {
  id: string;
  sourceSlug: string;
  sourcePillar: PillarType;
  type: RelationshipType;
  targetSlug: string;
  targetPillar: PillarType;
  evidenceNote: string;
  documented: boolean; // false = suggested / exploratory, true = source-documented
}

export interface EcosystemEntity {
  id: string;
  slug: string;
  pillar: PillarType;
  name: string;
  localName?: string;
  aliases: string[];
  entitySubtype: string; // e.g., "Circular Materials Supplier", "Eco-Space", "Research Report"
  regionSlug: string;
  country: string;
  locality: string;
  topicSlugs: TopicDomainSlug[];
  summary: string;
  whatTheyDo: string;
  concretePractices: string[];
  evidenceState: EvidenceState;
  isSample?: boolean;
  isArchived?: boolean;
  featured?: boolean;
  lastReviewed: string; // YYYY-MM-DD
  officialUrl?: string;
  participationLabel?: string;
  image: string;
  imageCaption: string;
  imageIsIllustrative?: boolean; // True when image illustrates theme/region rather than verified entity photo
  sources: SourceLink[];
  claims: ClaimRecord[];
  // Pillar-specific optional attributes
  businessMeta?: {
    businessModel: string;
    productTypes: string[];
    serviceRegions: string[];
    b2bRelevance: string;
  };
  personMeta?: {
    role: string;
    expertise: string[];
    affiliation: string;
    linkedinUrl?: string;
    portraitUrl?: string;
  };
  placeMeta?: {
    address?: string;
    visitDetails: string;
    accessibility: string;
    activities: string[];
  };
  communityMeta?: {
    focus: string;
    participationDetails: string;
    openToNewcomers: string;
  };
  experienceMeta?: {
    organizerName: string;
    dateDisplay: string;
    startIso?: string;
    endIso?: string;
    timezone: string;
    format: string;
    costDisplay: string;
    costType: 'free' | 'paid' | 'donation' | 'unconfirmed';
    bookingNote: string;
  };
  knowledgeMeta?: {
    resourceType: 'Report Synthesis' | 'Field Guide' | 'Research Collection' | 'Sample Landscape' | 'Methodology';
    author: string;
    publishedDate: string;
    accessRights: string;
    keyTakeaways: string[];
  };
}

export interface TopicDomain {
  slug: TopicDomainSlug;
  number: string;
  name: string;
  shortName: string;
  sdgColor: string; // Semantic SDG color accent only (no SDG icons/logos)
  aliases: {
    en: string[];
    th?: string[];
    vi?: string[];
  };
  definition: string;
  subtopics: string[];
  launchPriority: boolean;
  editorialInsight: string;
}

export interface RegionProfile {
  slug: string;
  name: string;
  localName: string;
  subregions: string[];
  coverageStatus: 'launch_focus' | 'active_research' | 'early_coverage';
  summary: string;
  ecosystemBrief: string;
  keyOpportunities: string[];
  heroImage: string;
  lastUpdated: string;
}

export interface JournalPost {
  id: string;
  slug: string;
  category: 'Field Story' | 'Interview' | 'Research Note' | 'Ecosystem Essay' | 'Field Guide';
  title: string;
  deck: string;
  author: string;
  publishedDate: string;
  updatedDate: string;
  readTime: string;
  regionSlug: string;
  topicSlugs: TopicDomainSlug[];
  relatedEntitySlugs: Array<{ pillar: PillarType; slug: string }>;
  disclosure: string;
  image: string;
  imageCaption: string;
  bodyParagraphs: string[];
  /** Agent-written articles are Markdown; when set, the page renders this instead of bodyParagraphs. */
  bodyMarkdown?: string;
  sources: SourceLink[];
}

export interface SampleShortlistRow {
  supplierName: string;
  entitySlug?: string;
  location: string;
  solutionCategory: string;
  whatTheyOffer: string;
  evidenceState: EvidenceState;
  sourceLabel: string;
  commercialFitNote: string;
  uncertainties: string;
}

export interface ResearchRequestPayload {
  workEmail: string;
  organization: string;
  region: string;
  objective: string;
  desiredOutput: string;
  timeframe: string;
  budgetRange: string;
  consentGiven: boolean;
}
