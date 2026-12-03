export type CategorySlug =
  | 'waste-circular'
  | 'nature-restoration'
  | 'food-farming'
  | 'climate-water'
  | 'places-design'
  | 'learning-creativity'
  | 'community-care'
  | 'conscious-living';

export type EditorialState = 'draft' | 'in_review' | 'published' | 'rejected' | 'archived';

export type VerificationStatus =
  | 'source_checked'
  | 'organizer_confirmed'
  | 'research_lead'
  | 'demo_preview';

export type EventLifecycle =
  | 'scheduled'
  | 'ongoing'
  | 'completed'
  | 'cancelled'
  | 'date_unknown';

export type AccessType = 'public' | 'book_ahead' | 'invitation_only' | 'unknown';

export type PriceType = 'free' | 'paid' | 'donation' | 'unknown';

export interface SourceReference {
  title: string;
  url?: string;
  checkedDate: string; // YYYY-MM-DD
  reportCitation?: string; // e.g., "4P's 2025 Sustainability Report · pp. 148, 150–153"
  note?: string;
}

export interface Category {
  slug: CategorySlug;
  number: string; // "01".."08"
  name: string;
  shortName: string;
  sdgColor: string; // Semantic accent hex from SDG color reference (no SDG icons/logos)
  description: string;
  subtopics: string[];
}

export interface CityHub {
  slug: string;
  countrySlug: string;
  name: string;
  localName: string;
  country: string;
  region: string;
  timezone: string; // IANA timezone
  aliases: string[];
  summary: string;
  editorialIntro: string;
  heroImage: string;
  sourceNote: string;
  featuredInHero?: boolean;
}

export interface Organization {
  id: string;
  slug: string;
  name: string;
  aliases: string[];
  type: 'Community' | 'Social Enterprise' | 'Organization' | 'Farm' | 'Company' | 'Research & Policy' | 'Place';
  citySlug: string;
  country: string;
  cityLabel: string;
  address?: string;
  categories: CategorySlug[];
  practiceSlugs: string[];
  summary: string;
  reportedContext: string;
  statedMission?: string;
  websiteUrl?: string;
  contactLabel: string;
  editorialState: EditorialState;
  verificationStatus: VerificationStatus;
  sources: SourceReference[];
  image: string;
}

export interface Practice {
  id: string;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: CategorySlug;
  relatedCategories: CategorySlug[];
  summary: string;
  whyItMatters: string;
  howItWorks: string[];
  responsibleWaysToStart: string[];
  culturalContext: string;
  formats: string[];
  tags: string[];
  organizationSlugs: string[];
  sources: SourceReference[];
  image: string;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  whatHappens: string;
  whyItMatters: string;
  format: 'Workshop' | 'Cleanup' | 'Farm Visit' | 'Exhibition' | 'Forum' | 'Meditation & Study' | 'Field Walk';
  citySlug: string;
  cityLabel: string;
  country: string;
  venueName: string;
  categories: CategorySlug[];
  practiceSlugs: string[];
  organizationSlugs: string[];
  startIso?: string; // UTC ISO timestamp when known
  endIso?: string;
  timezone: string;
  scheduleNote: string;
  priceType: PriceType;
  priceNote: string;
  accessType: AccessType;
  accessNote: string;
  languages: string[];
  eligibility: string;
  whatToBring?: string;
  accessibilityNote: string;
  safetyNote: string;
  officialUrl?: string;
  actionLabel: string;
  editorialState: EditorialState;
  verificationStatus: VerificationStatus;
  lifecycleStatus: EventLifecycle;
  isDemo: boolean;
  sources: SourceReference[];
  image: string;
}

export interface EditorialPrinciple {
  number: string;
  title: string;
  subtitle: string;
  body: string;
  shift: string;
  provenanceNote: string;
}

export interface WorkbookSheetSummary {
  sheet: string;
  entries: number;
  mappedRole: string;
  notes: string;
}

export interface BookmarkItem {
  type:
    | 'organization'
    | 'practice'
    | 'event'
    | 'businesses'
    | 'people'
    | 'places'
    | 'communities'
    | 'experiences'
    | 'knowledge';
  slug: string;
  title: string;
  subtitle: string;
  savedAt: string;
}

export interface SubmissionPayload {
  kind:
    | 'businesses'
    | 'people'
    | 'places'
    | 'communities'
    | 'experiences'
    | 'knowledge'
    | 'update'
    | 'organization'
    | 'event'
    | 'practice';
  name: string;
  city: string;
  country: string;
  category: string;
  description: string;
  sourceUrl: string;
  contactOrJoinUrl: string;
  proposedDate: string;
  timezone: string;
  accessNotes: string;
  submitterName: string;
  submitterEmail: string;
  consentGiven: boolean;
}
