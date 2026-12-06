// Shared helpers: environment, errors, URLs, small parsers.

export interface Env {
  DB: D1Database;
  SITE_URL: string;
  EDGE_CACHE?: string;
  AGENT_TOKEN?: string;
  IP_SALT?: string;
}

export const PILLARS = ['businesses', 'people', 'places', 'communities', 'experiences', 'knowledge'] as const;
export type Pillar = (typeof PILLARS)[number];

export const RELATIONS = [
  'founded_by', 'works_at', 'member_of', 'operates_in', 'located_in', 'presented_at',
  'organises', 'hosts', 'developed', 'supplies', 'customer_of', 'partners_with',
  'funds', 'supports', 'researches', 'documented_by', 'practises', 'related_to',
] as const;
/** Relations that mean the same thing in both directions: A–B and B–A are one link. */
export const SYMMETRIC_RELATIONS = new Set(['partners_with', 'related_to']);

export const ENTITY_STATUSES = ['published', 'held', 'hidden', 'archived'] as const;
export const EVIDENCE = ['independently_verified', 'corroborated', 'source_reported', 'unreviewed', 'disputed', 'outdated'] as const;
export const SOURCE_KINDS = ['official', 'news', 'report', 'directory', 'social', 'academic', 'other'] as const;
export const ARTICLE_KINDS = ['article', 'guide', 'report_digest'] as const;
export const RUN_KINDS = ['research', 'import', 'articles', 'maintenance'] as const;
export const CANDIDATE_STATUSES = ['new', 'published', 'held', 'rejected', 'duplicate'] as const;
export const FORM_KINDS = ['newsletter', 'submission', 'correction', 'research_request'] as const;

export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) {
    super(message);
  }
}

export const bad = (code: string, message: string, details?: unknown) => new HttpError(400, code, message, details);
export const notFound = (what = 'Not found') => new HttpError(404, 'not_found', what);

export function oneOf<T extends string>(value: unknown, allowed: readonly T[], field: string): T {
  if (typeof value !== 'string' || !(allowed as readonly string[]).includes(value)) {
    throw bad('invalid_' + field, `${field} must be one of: ${allowed.join(', ')}`);
  }
  return value as T;
}

export function optOneOf<T extends string>(value: unknown, allowed: readonly T[], field: string): T | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  return oneOf(value, allowed, field);
}

/** Trimmed string or undefined; throws if it is not a string or too long. */
export function str(value: unknown, field: string, max = 5000): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw bad('invalid_' + field, `${field} must be a string`);
  const v = value.trim();
  if (v.length > max) throw bad('invalid_' + field, `${field} is longer than ${max} characters`);
  return v === '' ? undefined : v;
}

export function num(value: unknown, field: string, min = -Infinity, max = Infinity): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || n < min || n > max) throw bad('invalid_' + field, `${field} must be a number between ${min} and ${max}`);
  return n;
}

export function clampInt(value: string | undefined | number | null, def: number, min: number, max: number): number {
  const n = typeof value === 'number' ? value : value ? parseInt(value, 10) : NaN;
  if (!Number.isFinite(n)) return def;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

export function isHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2000) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

/** 'https://www.Example.com/path' -> 'example.com' */
export function domainOf(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url.includes('://') ? url : `https://${url}`).hostname.toLowerCase().replace(/^www\./, '') || null;
  } catch {
    return null;
  }
}

/** Shared platforms: many unrelated organisations live on these, so a domain match there is not a duplicate signal. */
const GENERIC_DOMAINS = new Set([
  'facebook.com', 'm.facebook.com', 'instagram.com', 'linkedin.com', 'twitter.com', 'x.com', 'youtube.com', 'tiktok.com',
  'google.com', 'maps.google.com', 'goo.gl', 'sites.google.com', 'linktr.ee', 'medium.com', 'wordpress.com', 'blogspot.com',
  'wixsite.com', 'line.me', 'wa.me', 'bit.ly', 'github.io', 'notion.site', 'substack.com', 'tripadvisor.com', 'wikipedia.org',
  'en.wikipedia.org', 'eventbrite.com', 'meetup.com', 'lu.ma',
]);
export const isGenericDomain = (d: string | null) =>
  !d || GENERIC_DOMAINS.has(d) || [...GENERIC_DOMAINS].some((g) => d.endsWith('.' + g));

export function slugify(text: string): string {
  return (
    text
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80)
      .replace(/-+$/g, '') || 'item'
  );
}

export function parseJson<T = unknown>(text: string | null | undefined, fallback: T): T {
  if (!text) return fallback;
  try {
    return JSON.parse(text) as T;
  } catch {
    return fallback;
  }
}

export const nowIso = () => new Date().toISOString();

/** Keep supporting quotes short (rule: under 30 words). */
export function shortQuote(q: string | undefined): string | undefined {
  if (!q) return undefined;
  const words = q.split(/\s+/).filter(Boolean);
  return words.length <= 30 ? words.join(' ') : words.slice(0, 29).join(' ') + ' …';
}

/** Public website URLs, used everywhere a result must be citable. */
export const site = (env: Env) => (env.SITE_URL || 'https://alohazen.github.io/openature-site').replace(/\/$/, '');
export const entityUrl = (env: Env, pillar: string, slug: string) => `${site(env)}/${pillar}/${slug}`;
export const articleUrl = (env: Env, slug: string) => `${site(env)}/journal/${slug}`;
export const topicUrl = (env: Env, slug: string) => `${site(env)}/topics/${slug}`;
export const regionUrl = (env: Env, slug: string) => `${site(env)}/regions/${slug}`;

/** D1 allows at most 100 bound parameters per statement. */
export function chunks<T>(items: T[], size = 90): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
export const placeholders = (n: number) => Array.from({ length: n }, () => '?').join(',');

/** Build an FTS5 MATCH expression from free text: every word quoted, last word as a prefix. */
export function ftsQuery(q: string, mode: 'and' | 'or' = 'and'): string | null {
  const words = (q.match(/[\p{L}\p{N}]+/gu) ?? []).slice(0, 10);
  if (!words.length) return null;
  const parts = words.map((w, i) => (i === words.length - 1 && w.length >= 2 ? `"${w}"*` : `"${w}"`));
  return parts.join(mode === 'and' ? ' ' : ' OR ');
}

/** Constant-time string comparison for the agent token. */
export function safeEqual(a: string, b: string): boolean {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
