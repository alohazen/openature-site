import test from 'node:test';
import assert from 'node:assert/strict';
import { CITIES, EVENTS, ORGANIZATIONS, PRACTICES, WORKBOOK_TOTAL_ENTRIES } from '../data/openatureData';
import {
  filterEvents,
  filterOrganizations,
  filterPractices,
  formatEventDateInTimezone,
  isUpcomingOrOngoingEvent,
  validateSubmissionPayload,
} from './directory';

const FIXED_NOW = new Date('2026-11-25T18:00:00.000Z');

test('accounts for all 769 workbook research entries in staging summary', () => {
  assert.equal(WORKBOOK_TOTAL_ENTRIES, 769);
});

test('excludes completed and historical events from upcoming public results', () => {
  const upcoming = filterEvents(EVENTS, CITIES, { includeDemo: true, includeHistorical: false }, FIXED_NOW);
  assert.ok(upcoming.every((e) => e.lifecycleStatus !== 'completed' && e.lifecycleStatus !== 'date_unknown'));
  assert.ok(!upcoming.some((e) => e.slug === 'adb-sustainable-tourism-forum-2026'));
  assert.ok(!upcoming.some((e) => e.slug === 'historical-tour-4ps-farm-visits'));
  assert.ok(upcoming.some((e) => e.slug === 'xindeng-meditation-and-study-visit'));
});

test('strictly segregates demo preview events when includeDemo is false', () => {
  const verifiedOnly = filterEvents(EVENTS, CITIES, { includeDemo: false, includeHistorical: false }, FIXED_NOW);
  assert.ok(verifiedOnly.every((e) => !e.isDemo));
  assert.equal(verifiedOnly.filter((e) => e.citySlug === 'da-nang').length, 0);
});

test('matches organizations using Vietnamese diacritics and local city aliases', () => {
  const results = filterOrganizations(ORGANIZATIONS, CITIES, { query: 'Đà Nẵng' });
  assert.ok(results.some((o) => o.slug === 'binks-botanical-inks'));
  assert.ok(results.some((o) => o.slug === 'glassia-da-nang'));

  const aliasResults = filterOrganizations(ORGANIZATIONS, CITIES, { query: 'Saigon' });
  assert.ok(aliasResults.some((o) => o.slug === 'vietharvest'));
});

test('filters practices by category and related categories', () => {
  const circular = filterPractices(PRACTICES, { category: 'waste-circular' });
  assert.ok(circular.some((p) => p.slug === 'botanical-ink-natural-pigments'));
  assert.ok(circular.some((p) => p.slug === 'coastal-plastic-recovery'));
});

test('formats ISO dates in local IANA timezone without dropping timezone label', () => {
  const formatted = formatEventDateInTimezone('2026-12-06T02:00:00.000Z', 'Asia/Ho_Chi_Minh');
  assert.ok(formatted.includes('09:00'), `Expected 09:00 local ICT time, got: ${formatted}`);
  assert.ok(formatted.includes('Ho Chi Minh'));
  assert.equal(formatEventDateInTimezone(undefined, 'Asia/Bangkok'), 'Schedule via organizer');
});

test('upcoming check rejects completed event even if startIso exists', () => {
  const adb = EVENTS.find((e) => e.slug === 'adb-sustainable-tourism-forum-2026')!;
  assert.equal(isUpcomingOrOngoingEvent(adb, FIXED_NOW), false);
});

test('submission validation rejects empty/invalid inputs and accepts valid submission', () => {
  const invalidErrors = validateSubmissionPayload({
    name: 'Ab',
    city: '',
    category: '',
    description: 'Too short',
    sourceUrl: 'ftp://bad-protocol.example',
    submitterEmail: 'not-an-email',
    consentGiven: false,
  });
  assert.ok(invalidErrors.name);
  assert.ok(invalidErrors.city);
  assert.ok(invalidErrors.category);
  assert.ok(invalidErrors.description);
  assert.ok(invalidErrors.sourceUrl);
  assert.ok(invalidErrors.submitterEmail);
  assert.ok(invalidErrors.consentGiven);

  const validErrors = validateSubmissionPayload({
    kind: 'organization',
    name: 'Da Nang Community Composting Hub',
    city: 'Da Nang',
    country: 'Vietnam',
    category: 'waste-circular',
    description: 'Neighborhood aerobic composting drop-off and weekend soil-building workshop for residents.',
    sourceUrl: 'https://example.org/compost-danang',
    contactOrJoinUrl: 'https://example.org/join',
    proposedDate: '',
    timezone: 'Asia/Ho_Chi_Minh',
    accessNotes: 'Open Saturday mornings',
    submitterName: 'Linh',
    submitterEmail: 'linh@example.org',
    consentGiven: true,
  });
  assert.deepEqual(validErrors, {});
});
