import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, RotateCcw, Search } from 'lucide-react';
import type { EvidenceState, PillarType, TopicDomainSlug } from '../types/ecosystem';
import type { BookmarkItem } from '../types/domain';
import { ECOSYSTEM_ENTITIES, PILLARS, REGIONS, TOPIC_DOMAINS } from '../data/ecosystemData';
import { filterEcosystemEntities, type SortMode } from '../lib/ecosystem';
import { EntityCard } from '../components/EntityCard';
import { PillarIcon } from '../components/PillarIcon';
import { SelectField } from '../components/SelectField';

interface PillarDirectoryPageProps {
  pillar: PillarType;
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const PillarDirectoryPage: React.FC<PillarDirectoryPageProps> = ({
  pillar,
  isBookmarked,
  toggleBookmark,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const pillarMeta = PILLARS.find((p) => p.slug === pillar)!;

  const query = searchParams.get('q') || '';
  const regionSlug = searchParams.get('region') || 'all';
  const topicSlug = (searchParams.get('topic') || 'all') as TopicDomainSlug | 'all';
  const evidenceState = (searchParams.get('evidence') || 'all') as EvidenceState | 'all';
  const costType = (searchParams.get('cost') || 'all') as
    | 'all'
    | 'free'
    | 'paid'
    | 'donation'
    | 'unconfirmed';
  const sort = (searchParams.get('sort') || 'relevance') as SortMode;
  const includeSamples = searchParams.get('samples') !== '0';
  const includeArchived = searchParams.get('archive') === '1' || pillar !== 'experiences';

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || (key === 'sort' && value === 'relevance')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => setSearchParams({}, { replace: true });

  const matched = useMemo(
    () =>
      filterEcosystemEntities(ECOSYSTEM_ENTITIES, TOPIC_DOMAINS, {
        pillar,
        query,
        regionSlug,
        topicSlug,
        evidenceState,
        costType: pillar === 'experiences' ? costType : 'all',
        includeSamples,
        includeArchived,
        sort,
      }),
    [pillar, query, regionSlug, topicSlug, evidenceState, costType, includeSamples, includeArchived, sort]
  );

  const hasActiveFilters =
    Boolean(query) ||
    regionSlug !== 'all' ||
    topicSlug !== 'all' ||
    evidenceState !== 'all' ||
    costType !== 'all' ||
    sort !== 'relevance' ||
    !includeSamples ||
    (pillar === 'experiences' && searchParams.get('archive') === '1');

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      {/* Header Band */}
      <section className="mx-auto max-w-[1440px] px-6 md:px-10 pb-10 border-b border-[#111111]/12">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.12em]">
              <PillarIcon pillar={pillar} framed accentColor={pillarMeta.accentColor} className="w-4 h-4" />
              <span className="font-semibold text-[#111111] tabular-nums">
                Pillar {pillarMeta.number}
              </span>
              <span className="text-[#5A5A55]">· Ecosystem Directory</span>
            </div>
            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.04] text-[#111111]">
              {pillarMeta.label}
            </h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5A5A55]">
              {pillarMeta.description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col lg:items-end gap-3">
            <div className="font-mono text-sm font-semibold tabular-nums text-[#111111]">
              {matched.length} {matched.length === 1 ? 'record' : 'records'} shown
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-[0.08em]">
              <Link
                to="/submit"
                className="inline-flex items-center gap-1 text-[#111111] underline underline-offset-4 hover:bg-[#B7F0B1] px-1 -mx-1"
              >
                <span>Nominate a {pillarMeta.singular}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/methodology"
                className="text-[#5A5A55] hover:text-[#111111] underline underline-offset-4"
              >
                Evidence criteria
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Cross-Pillar Switcher */}
        <div className="mt-8 pt-5 border-t border-[#111111]/10 flex flex-wrap items-center gap-2">
          {PILLARS.map((p) => {
            const active = p.slug === pillar;
            return (
              <Link
                key={p.slug}
                to={`/${p.slug}`}
                className={`inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.08em] border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#111111] text-[#FFFFFF] border-[#111111] font-semibold'
                    : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/15 hover:border-[#111111]/50'
                }`}
              >
                <PillarIcon pillar={p.slug} className="w-3.5 h-3.5 shrink-0" />
                <span>{p.number} {p.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Filter & Sort Toolbar (All crisp SelectField dropdowns!) */}
      <section className="border-b border-[#111111]/12 bg-[#ECECE7]/55">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10 py-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_0.9fr_auto]">
            <div>
              <label
                htmlFor={`search-${pillar}`}
                className="block font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
              >
                Search {pillarMeta.label}
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#5A5A55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id={`search-${pillar}`}
                  type="search"
                  value={query}
                  onChange={(e) => updateParam('q', e.target.value || null)}
                  placeholder="Keyword, locality, EN/TH/VI topic..."
                  className="w-full h-11 pl-10 pr-3.5 bg-[#FFFFFF] border border-[#111111]/25 hover:border-[#111111] focus:border-[#111111] text-sm text-[#111111] placeholder:text-[#5A5A55]/75 focus:outline-none"
                />
              </div>
            </div>

            <SelectField
              id={`region-${pillar}`}
              label="Geography"
              value={regionSlug}
              onChange={(val) => updateParam('region', val)}
              options={[
                { value: 'all', label: `All regions (${REGIONS.length})` },
                ...REGIONS.map((r) => ({ value: r.slug, label: r.name })),
              ]}
            />

            <SelectField
              id={`topic-${pillar}`}
              label="Topic Domain"
              value={topicSlug}
              onChange={(val) => updateParam('topic', val)}
              options={[
                { value: 'all', label: 'All 10 topic domains' },
                ...TOPIC_DOMAINS.map((t) => ({ value: t.slug, label: `${t.number}. ${t.name}` })),
              ]}
            />

            {pillar === 'experiences' ? (
              <SelectField
                id={`cost-${pillar}`}
                label="Participation Cost"
                value={costType}
                onChange={(val) => updateParam('cost', val)}
                options={[
                  { value: 'all', label: 'Any cost' },
                  { value: 'free', label: 'Free' },
                  { value: 'donation', label: 'Optional contribution' },
                  { value: 'paid', label: 'Paid' },
                  { value: 'unconfirmed', label: 'Unconfirmed' },
                ]}
              />
            ) : (
              <SelectField
                id={`evidence-${pillar}`}
                label="Verification Status"
                value={evidenceState}
                onChange={(val) => updateParam('evidence', val)}
                options={[
                  { value: 'all', label: 'All statuses' },
                  { value: 'independently_verified', label: 'Verified (direct)' },
                  { value: 'corroborated', label: 'Verified (multi-source)' },
                  { value: 'source_reported', label: 'From source' },
                  { value: 'unreviewed', label: 'Needs review' },
                ]}
              />
            )}

            <SelectField
              id={`sort-${pillar}`}
              label="Sort by"
              value={sort}
              onChange={(val) => updateParam('sort', val)}
              options={[
                { value: 'relevance', label: 'Relevance' },
                { value: 'freshness', label: 'Recently reviewed' },
                { value: 'name', label: 'Name (A–Z)' },
              ]}
            />

            <div className="flex items-end">
              <button
                type="button"
                onClick={resetFilters}
                disabled={!hasActiveFilters}
                className="h-11 px-4 inline-flex items-center justify-center gap-2 border border-[#111111]/25 bg-[#FFFFFF] hover:bg-[#111111] hover:text-white font-mono text-xs font-medium uppercase tracking-[0.1em] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#111111]/12 text-xs text-[#111111]">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSamples}
                  onChange={(e) => updateParam('samples', e.target.checked ? null : '0')}
                  className="accent-[#111111]"
                />
                <span>Include clearly labeled sample records</span>
              </label>

              {pillar === 'experiences' && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={searchParams.get('archive') === '1'}
                    onChange={(e) => updateParam('archive', e.target.checked ? '1' : null)}
                    className="accent-[#111111]"
                  />
                  <span>Include archived past experiences</span>
                </label>
              )}
            </div>

            <span className="font-mono text-[0.68rem] uppercase text-[#5A5A55]">
              Listing never implies independent certification
            </span>
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section className="mx-auto max-w-[1440px] px-6 md:px-10 pt-12">
        {matched.length === 0 ? (
          <div className="border border-[#111111] bg-[#FFFFFF] p-10 text-center max-w-2xl mx-auto">
            <p className="font-editorial text-2xl text-[#111111]">
              No {pillarMeta.label.toLowerCase()} matched your current filters.
            </p>
            <p className="mt-2 text-sm text-[#5A5A55]">
              Openature publishes only verified or transparently labeled research leads—never filler
              records. Try clearing a filter or nominate a verified local record for our desk to
              review.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 border border-[#111111] font-mono text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#111111] hover:text-white cursor-pointer transition-colors"
              >
                Reset filters
              </button>
              <Link
                to="/submit"
                className="px-5 py-2.5 bg-[#B7F0B1] border border-[#111111] font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
              >
                Nominate a record
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {matched.map((entity) => (
              <EntityCard
                key={entity.id}
                entity={entity}
                saved={isBookmarked(entity.pillar, entity.slug)}
                onToggleSave={() =>
                  toggleBookmark({
                    type: entity.pillar,
                    slug: entity.slug,
                    title: entity.name,
                    subtitle: `${pillarMeta.singular} · ${entity.locality}`,
                  })
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
