import type {
  CategorySlug,
  CityHub,
  EventItem,
  Organization,
  Practice,
  PriceType,
  SubmissionPayload,
} from '../types/domain';

export interface DirectoryFilters {
  query?: string;
  citySlug?: string;
  category?: CategorySlug | 'all';
  price?: PriceType | 'all';
  includeDemo?: boolean;
  includeHistorical?: boolean;
}

export function normalizeQuery(input?: string): string {
  return (input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function matchesSearch(haystackParts: Array<string | undefined>, rawQuery?: string): boolean {
  const q = normalizeQuery(rawQuery);
  if (!q) return true;
  const combined = normalizeQuery(haystackParts.filter(Boolean).join(' '));
  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.every((token) => combined.includes(token));
}

/**
 * Determines whether an event is eligible for "Upcoming & Ongoing" public discovery.
 * Past/completed/cancelled events are strictly excluded from upcoming results.
 */
export function isUpcomingOrOngoingEvent(
  event: EventItem,
  now: Date = new Date('2026-11-25T18:00:00.000Z')
): boolean {
  if (event.editorialState !== 'published') return false;
  if (event.lifecycleStatus === 'cancelled' || event.lifecycleStatus === 'completed') {
    return false;
  }
  if (event.lifecycleStatus === 'ongoing') return true;
  if (event.lifecycleStatus === 'scheduled' && event.startIso) {
    const compareTime = event.endIso ? new Date(event.endIso) : new Date(event.startIso);
    return compareTime.getTime() >= now.getTime();
  }
  return false;
}

export function filterOrganizations(
  orgs: Organization[],
  cities: CityHub[],
  filters: DirectoryFilters
): Organization[] {
  const cityBySlug = new Map(cities.map((c) => [c.slug, c]));
  return orgs.filter((org) => {
    if (org.editorialState !== 'published') return false;
    if (filters.citySlug && filters.citySlug !== 'all' && org.citySlug !== filters.citySlug) {
      return false;
    }
    if (filters.category && filters.category !== 'all' && !org.categories.includes(filters.category)) {
      return false;
    }
    const city = cityBySlug.get(org.citySlug);
    return matchesSearch(
      [
        org.name,
        ...org.aliases,
        org.type,
        org.cityLabel,
        org.country,
        org.summary,
        org.reportedContext,
        ...(city ? [city.name, city.localName, ...city.aliases] : []),
      ],
      filters.query
    );
  });
}

export function filterPractices(practices: Practice[], filters: DirectoryFilters): Practice[] {
  return practices.filter((practice) => {
    if (
      filters.category &&
      filters.category !== 'all' &&
      practice.category !== filters.category &&
      !practice.relatedCategories.includes(filters.category)
    ) {
      return false;
    }
    return matchesSearch(
      [
        practice.title,
        practice.subtitle,
        practice.summary,
        practice.culturalContext,
        ...practice.tags,
        ...practice.formats,
      ],
      filters.query
    );
  });
}

export function filterEvents(
  events: EventItem[],
  cities: CityHub[],
  filters: DirectoryFilters,
  now: Date = new Date('2026-11-25T18:00:00.000Z')
): EventItem[] {
  const cityBySlug = new Map(cities.map((c) => [c.slug, c]));
  const includeDemo = filters.includeDemo ?? true;
  const includeHistorical = filters.includeHistorical ?? false;

  return events.filter((evt) => {
    if (evt.editorialState !== 'published') return false;
    if (!includeDemo && evt.isDemo) return false;
    if (!includeHistorical && !isUpcomingOrOngoingEvent(evt, now)) return false;

    if (filters.citySlug && filters.citySlug !== 'all' && evt.citySlug !== filters.citySlug) {
      return false;
    }
    if (filters.category && filters.category !== 'all' && !evt.categories.includes(filters.category)) {
      return false;
    }
    if (filters.price && filters.price !== 'all' && evt.priceType !== filters.price) {
      return false;
    }

    const city = cityBySlug.get(evt.citySlug);
    return matchesSearch(
      [
        evt.title,
        evt.summary,
        evt.format,
        evt.cityLabel,
        evt.country,
        evt.venueName,
        ...(city ? [city.name, city.localName, ...city.aliases] : []),
      ],
      filters.query
    );
  });
}

export function formatEventDateInTimezone(iso: string | undefined, timezone: string): string {
  if (!iso) return 'Schedule via organizer';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Schedule via organizer';
  try {
    // Assemble from parts: engines join date and time differently ("," vs " at"), which would
    // make pre-rendered HTML differ from the browser render.
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
    const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '';
    const formatted = `${part('weekday')}, ${part('day')} ${part('month')} ${part('year')}, ${part('hour')}:${part('minute')}`;
    return `${formatted} (${timezone.split('/').pop()?.replace(/_/g, ' ') || timezone})`;
  } catch {
    return date.toUTCString();
  }
}

export function getVerificationLabel(status: Organization['verificationStatus']): string {
  switch (status) {
    case 'organizer_confirmed':
      return 'Organizer confirmed';
    case 'source_checked':
      return 'Source reviewed';
    case 'research_lead':
      return 'Research lead · 4P’s 2025 Report';
    case 'demo_preview':
      return 'Demo preview · Illustrative';
  }
}

export function validateSubmissionPayload(payload: Partial<SubmissionPayload>): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = (payload.name || '').trim();
  const city = (payload.city || '').trim();
  const category = (payload.category || '').trim();
  const description = (payload.description || '').trim();
  const sourceUrl = (payload.sourceUrl || '').trim();
  const contactOrJoinUrl = (payload.contactOrJoinUrl || '').trim();
  const email = (payload.submitterEmail || '').trim();

  if (name.length < 3) {
    errors.name = 'Enter the initiative or organization name (at least 3 characters).';
  }
  if (!city) {
    errors.city = 'Enter a city or locality.';
  }
  if (!category) {
    errors.category = 'Select a primary category.';
  }
  if (description.length < 20) {
    errors.description = 'Describe what happens and why it matters (at least 20 characters).';
  }

  const checkUrl = (val: string) => {
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  if (!sourceUrl || !checkUrl(sourceUrl)) {
    errors.sourceUrl = 'Provide a valid official source URL starting with https:// or http://.';
  }
  if (contactOrJoinUrl && !checkUrl(contactOrJoinUrl)) {
    errors.contactOrJoinUrl = 'Optional registration or contact URL must start with https:// or http://.';
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.submitterEmail = 'Provide a valid email address for editorial clarification (kept private).';
  }
  if (!payload.consentGiven) {
    errors.consentGiven = 'Confirm permission for Openature editors to review this submission.';
  }

  return errors;
}
