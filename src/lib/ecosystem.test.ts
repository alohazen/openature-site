import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_MANIFESTO,
  ECOSYSTEM_ENTITIES,
  ENTITY_RELATIONSHIPS,
  PILLARS,
  TOPIC_DOMAINS,
} from '../data/ecosystemData';
import {
  filterEcosystemEntities,
  getEntityCanonicalPath,
  resolveEntityRelationships,
  resolveSingleEvidenceBadge,
  validateResearchRequest,
} from './ecosystem';
import {
  BLOCK_CATALOG,
  BLOCK_CATEGORIES,
  computeDatabaseCoverage,
} from '../data/blockSystemData';

test('defines all six ecosystem pillars and ten controlled topic domains', () => {
  assert.equal(PILLARS.length, 6);
  assert.deepEqual(
    PILLARS.map((p) => p.slug),
    ['businesses', 'people', 'places', 'communities', 'experiences', 'knowledge']
  );
  assert.equal(TOPIC_DOMAINS.length, 10);
  assert.ok(CANONICAL_MANIFESTO.paragraphs.length >= 10);
  assert.equal(CANONICAL_MANIFESTO.commitments.length, 7);
});

test('every pillar has at least two canonical entities with unique slugs', () => {
  const seen = new Set<string>();
  for (const entity of ECOSYSTEM_ENTITIES) {
    assert.ok(!seen.has(entity.slug), `Duplicate slug: ${entity.slug}`);
    seen.add(entity.slug);
  }
  for (const pillar of PILLARS) {
    const count = ECOSYSTEM_ENTITIES.filter((e) => e.pillar === pillar.slug).length;
    assert.ok(count >= 2, `Expected >= 2 entities for pillar ${pillar.slug}, got ${count}`);
  }
});

test('matches entities using Thai and Vietnamese topic aliases and diacritics', () => {
  const thaiOrganic = filterEcosystemEntities(ECOSYSTEM_ENTITIES, TOPIC_DOMAINS, {
    query: 'เกษตรอินทรีย์',
  });
  assert.ok(thaiOrganic.some((e) => e.slug === 'patom-organic-living'));

  const viCircular = filterEcosystemEntities(ECOSYSTEM_ENTITIES, TOPIC_DOMAINS, {
    query: 'kinh te tuan hoan',
  });
  assert.ok(viCircular.some((e) => e.slug === 'binks-botanical-inks'));
});

test('filters out sample and archived records cleanly when requested', () => {
  const noSamples = filterEcosystemEntities(ECOSYSTEM_ENTITIES, TOPIC_DOMAINS, {
    pillar: 'experiences',
    includeSamples: false,
    includeArchived: false,
  });
  assert.ok(noSamples.every((e) => !e.isSample && !e.isArchived));
  assert.ok(noSamples.some((e) => e.slug === 'xindeng-mindful-study-sessions'));
  assert.ok(!noSamples.some((e) => e.slug === 'sustainability-expo-2026-bangkok'));
});

test('resolves bidirectional cross-pillar relationships accurately', () => {
  const patom = ECOSYSTEM_ENTITIES.find((e) => e.slug === 'patom-organic-living')!;
  const rels = resolveEntityRelationships(patom, ECOSYSTEM_ENTITIES, ENTITY_RELATIONSHIPS);
  assert.ok(rels.some((r) => r.relatedEntity.slug === 'patom-organic-living-thonglor' && r.direction === 'outgoing'));
  assert.ok(rels.some((r) => r.relatedEntity.slug === 'thailand-sustainable-hospitality-supplier-sample'));

  const glasshouse = ECOSYSTEM_ENTITIES.find((e) => e.slug === 'patom-organic-living-thonglor')!;
  const incoming = resolveEntityRelationships(glasshouse, ECOSYSTEM_ENTITIES, ENTITY_RELATIONSHIPS);
  assert.ok(incoming.some((r) => r.relatedEntity.slug === 'patom-organic-living' && r.direction === 'incoming'));
  assert.equal(getEntityCanonicalPath('businesses', 'hillkoff'), '/businesses/hillkoff');
});

test('validates B2B research inquiry payload strictly', () => {
  const invalid = validateResearchRequest({
    workEmail: 'bad-email',
    organization: 'A',
    region: '',
    objective: 'Too short',
    desiredOutput: '',
    consentGiven: false,
  });
  assert.ok(invalid.workEmail);
  assert.ok(invalid.organization);
  assert.ok(invalid.region);
  assert.ok(invalid.objective);
  assert.ok(invalid.desiredOutput);
  assert.ok(invalid.consentGiven);

  const valid = validateResearchRequest({
    workEmail: 'sourcing@chiangmaihotel.co.th',
    organization: 'Lanna Courtyard Hotel',
    region: 'Northern Thailand',
    objective: 'Identify verified plastic-free bath amenity suppliers and organic coffee partners in Chiang Mai.',
    desiredOutput: 'Structured supplier shortlist (CSV + PDF)',
    timeframe: '2 weeks',
    budgetRange: '$500–$1,000',
    consentGiven: true,
  });
  assert.deepEqual(valid, {});
});

test('resolves evidence states and record flags into strictly one humanized badge', () => {
  assert.deepEqual(
    {
      kind: resolveSingleEvidenceBadge('independently_verified').kind,
      label: resolveSingleEvidenceBadge('independently_verified').label,
    },
    {
      kind: 'verified',
      label: 'Verified',
    }
  );
  assert.deepEqual(
    {
      kind: resolveSingleEvidenceBadge('corroborated').kind,
      label: resolveSingleEvidenceBadge('corroborated').label,
    },
    {
      kind: 'verified',
      label: 'Verified',
    }
  );
  assert.deepEqual(
    {
      kind: resolveSingleEvidenceBadge('source_reported').kind,
      label: resolveSingleEvidenceBadge('source_reported').label,
    },
    {
      kind: 'from_source',
      label: 'From source',
    }
  );
  assert.deepEqual(
    {
      kind: resolveSingleEvidenceBadge('unreviewed').kind,
      label: resolveSingleEvidenceBadge('unreviewed').label,
    },
    {
      kind: 'needs_review',
      label: 'Needs review',
    }
  );
  assert.deepEqual(
    {
      kind: resolveSingleEvidenceBadge('disputed').kind,
      label: resolveSingleEvidenceBadge('disputed').label,
    },
    {
      kind: 'needs_review',
      label: 'Needs review',
    }
  );
  assert.deepEqual(
    {
      kind: resolveSingleEvidenceBadge('outdated').kind,
      label: resolveSingleEvidenceBadge('outdated').label,
    },
    {
      kind: 'outdated',
      label: 'Outdated',
    }
  );
  // Preview entry and archived collapse into a single badge rather than stacking 2–3 badges
  assert.deepEqual(
    {
      kind: resolveSingleEvidenceBadge('unreviewed', { isSample: true }).kind,
      label: resolveSingleEvidenceBadge('unreviewed', { isSample: true }).label,
    },
    {
      kind: 'sample',
      label: 'Preview entry',
    }
  );
  assert.deepEqual(
    {
      kind: resolveSingleEvidenceBadge('source_reported', { isArchived: true }).kind,
      label: resolveSingleEvidenceBadge('source_reported', { isArchived: true }).label,
    },
    {
      kind: 'archived',
      label: 'Archived',
    }
  );
});

test('systematized block catalog covers all categories and computes accurate database coverage', () => {
  const ids = new Set<string>();
  for (const block of BLOCK_CATALOG) {
    assert.ok(!ids.has(block.id), `Duplicate block id: ${block.id}`);
    ids.add(block.id);
    assert.ok(block.purpose.length > 15);
    assert.ok(block.repeatLocations.length >= 1);
    assert.ok(block.consistencyRules.length >= 1);
  }
  assert.ok(BLOCK_CATALOG.length >= 17);
  for (const cat of BLOCK_CATEGORIES) {
    assert.ok(
      BLOCK_CATALOG.some((b) => b.category === cat.id),
      `Expected at least one block in category ${cat.id}`
    );
  }
  const coverage = computeDatabaseCoverage();
  assert.equal(coverage.totalSourceRecords, 769);
  assert.equal(
    coverage.publicPreviewRecords + coverage.lockedFullAccessRecords,
    coverage.totalSourceRecords
  );
  assert.equal(coverage.sheets.length, 5);
});

