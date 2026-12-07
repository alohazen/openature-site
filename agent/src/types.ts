export const PILLARS = ['businesses', 'people', 'places', 'communities', 'experiences', 'knowledge'] as const;
export type Pillar = (typeof PILLARS)[number];

export const RELATIONS = [
  'founded_by', 'works_at', 'member_of', 'operates_in', 'located_in', 'presented_at', 'organises', 'hosts',
  'developed', 'supplies', 'customer_of', 'partners_with', 'funds', 'supports', 'researches', 'documented_by',
  'practises', 'related_to',
] as const;
export type Relation = (typeof RELATIONS)[number];

export type Topic = { id: string; slug: string; name: string; parent_id?: string | null };
export type Region = { id: string; slug: string; name: string; kind: string; parent_id?: string | null; iso_code?: string | null; lat?: number | null; lng?: number | null };

/** Something found by discovery, not yet checked. */
export type Lead = {
  name: string;
  url?: string;           // page that mentions it (evidence)
  website?: string;       // its own site, if known
  snippet: string;
  via: 'wikipedia' | 'osm' | 'rss' | 'gdelt' | 'held' | 'fieldbook';
  country?: string;       // region slug
  region?: string;        // region slug (city)
  topic?: string;         // topic slug from the brief
  lat?: number; lng?: number;
  attrs?: Record<string, unknown>;
  candidateId?: string;   // set when retrying a held candidate
  attempts?: number;
};

export type SourceIn = { url: string; title?: string; publisher?: string; kind?: string; http_status?: number; quote?: string | null; published_at?: string };
export type FactIn = { key: string; value: string; unit?: string | null; year?: number | null; source_url: string };

export type EntityIn = {
  run_id: string; dedup_key: string; pillar: Pillar; subtype?: string | null; name: string; local_name?: string | null;
  summary: string; description?: string | null; country: string; region?: string | null; locality?: string | null;
  lat?: number | null; lng?: number | null; website?: string | null; attrs?: Record<string, unknown>;
  status: 'published' | 'held'; evidence: 'source_reported' | 'corroborated'; confidence: number;
  aliases: { alias: string; kind: 'name' | 'slug' | 'domain' }[]; topics: string[]; sources: SourceIn[]; facts: FactIn[];
};

export type LinkIn = { from_id: string; to_id: string; relation: Relation; note?: string; documented: 0 | 1; confidence?: number; source_url?: string };

export type CandidateIn = {
  id?: string; run_id: string; name: string; url?: string | null; pillar?: string | null; country?: string | null;
  payload: Record<string, unknown>; checks: Record<string, unknown>; score?: number | null;
  status: 'new' | 'published' | 'held' | 'rejected' | 'duplicate'; reason?: string; attempts: number; entity_id?: string | null;
};

export type ArticleIn = {
  run_id: string; slug: string; kind: 'article' | 'guide'; title: string; summary: string; body_md: string;
  region?: string | null; topics: string[]; entity_ids: string[]; source_urls: string[];
};

export type Match = { id: string; name: string; slug: string; pillar: string; country?: string | null; website?: string | null; matched_on: string; query: string };

export type EntityOut = {
  id: string; slug: string; name: string; pillar: Pillar; summary?: string | null; description?: string | null;
  country?: string | { slug: string; name: string } | null; region?: string | { slug: string; name: string } | null; website?: string | null; created_at?: string;
  topics?: { slug: string; name?: string }[] | string[];
  sources?: { url: string; title?: string | null; quote?: string | null }[];
  facts?: { key: string; value: string; unit?: string | null; year?: number | null; source_url?: string | null }[];
};
