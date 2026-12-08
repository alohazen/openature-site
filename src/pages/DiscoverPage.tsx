import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, RotateCcw, Search } from 'lucide-react';
import type { EvidenceState, PillarType, TopicDomainSlug } from '../types/ecosystem';
import type { BookmarkItem } from '../types/domain';
import {
  ECOSYSTEM_ENTITIES,
  JOURNAL_POSTS,
  PILLARS,
  REGIONS,
  TOPIC_DOMAINS,
} from '../data/ecosystemData';
import { filterEcosystemEntities, normalizeText, type SortMode } from '../lib/ecosystem';
import { EntityCard } from '../components/EntityCard';
import { PillarIcon } from '../components/PillarIcon';
import { SelectField } from '../components/SelectField';

interface DiscoverPageProps {
  mode: 'discover' | 'search';
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  mode,
  isBookmarked,
  toggleBookmark,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const pillar = (searchParams.get('pillar') || 'all') as PillarType | 'all';
  const regionSlug = searchParams.get('region') || 'all';
  const topicSlug = (searchParams.get('topic') || 'all') as TopicDomainSlug | 'all';
  const evidenceState = (searchParams.get('evidence') || 'all') as EvidenceState | 'all';
  const sort = (searchParams.get('sort') || 'relevance') as SortMode;
  const includeSamples = searchParams.get('samples') !== '0';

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

  const matchedEntities = useMemo(
    () =>
      filterEcosystemEntities(ECOSYSTEM_ENTITIES, TOPIC_DOMAINS, {
        query,
        pillar,
        regionSlug,
        topicSlug,
        evidenceState,
        includeSamples,
        includeArchived: true,
        sort,
      }),
    [query, pillar, regionSlug, topicSlug, evidenceState, includeSamples, sort]
  );

  const matchedJournal = useMemo(() => {
    const q = normalizeText(query);
    if (!q && mode !== 'search') return [];
    return JOURNAL_POSTS.filter((post) => {
      if (regionSlug !== 'all' && post.regionSlug !== regionSlug) return false;
      if (topicSlug !== 'all' && !post.topicSlugs.includes(topicSlug)) return false;
      if (!q) return true;
      const corpus = normalizeText(
        [post.title, post.deck, post.category, ...post.bodyParagraphs, post.bodyMarkdown ?? ''].join(' ')
      );
      return q.split(/\s+/).every((tok) => corpus.includes(tok));
    });
  }, [query, regionSlug, topicSlug, mode]);

  const hasActiveFilters =
    Boolean(query) ||
    pillar !== 'all' ||
    regionSlug !== 'all' ||
    topicSlug !== 'all' ||
    evidenceState !== 'all' ||
    sort !== 'relevance' ||
    !includeSamples;

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      {/* Header */}
      <section className="mx-auto max-w-[1440px] px-6 md:px-10 pb-10 border-b border-[#111111]/12">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
          <div>
            <p className="inline-block bg-[#B7F0B1] text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
              {mode === 'search' ? 'Global Search · All Pillars & Journal' : 'Cross-Pillar Index'}
            </p>
            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.04] text-[#111111]">
              {mode === 'search' ? 'Search Openature' : 'Discover the Ecosystem'}
            </h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5A5A55]">
              Filter across businesses, people, places, communities, experiences, and knowledge—
              supporting English, Thai, and Vietnamese topic aliases without requiring an account.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col lg:items-end gap-2">
            <span className="font-mono text-sm font-semibold tabular-nums text-[#111111]">
              {matchedEntities.length} ecosystem records
              {matchedJournal.length > 0 ? ` · ${matchedJournal.length} journal stories` : ''}
            </span>
            <Link
              to="/submit"
              className="font-mono text-xs uppercase tracking-[0.08em] text-[#111111] underline underline-offset-4 hover:bg-[#B7F0B1] px-1 -mx-1"
            >
              Nominate a missing record ↗
            </Link>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="border-b border-[#111111]/12 bg-[#ECECE7]/55">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10 py-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_0.9fr_auto]">
            <div>
              <label
                htmlFor="discover-search-input"
                className="block font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
              >
                Search Keyword or Alias
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#5A5A55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="discover-search-input"
                  type="search"
                  value={query}
                  onChange={(e) => updateParam('q', e.target.value || null)}
                  placeholder="HILLKOFF, Chiang Mai, biomaterials, เกษตรอินทรีย์..."
                  className="w-full h-11 pl-10 pr-3.5 bg-[#FFFFFF] border border-[#111111]/25 hover:border-[#111111] focus:border-[#111111] text-sm text-[#111111] placeholder:text-[#5A5A55]/75 focus:outline-none"
                />
              </div>
            </div>

            <SelectField
              id="discover-region"
              label="Region"
              value={regionSlug}
              onChange={(v) => updateParam('region', v)}
              options={[
                { value: 'all', label: `All regions (${REGIONS.length})` },
                ...REGIONS.map((r) => ({ value: r.slug, label: r.name })),
              ]}
            />

            <SelectField
              id="discover-topic"
              label="Topic Domain"
              value={topicSlug}
              onChange={(v) => updateParam('topic', v)}
              options={[
                { value: 'all', label: 'All 10 topics' },
                ...TOPIC_DOMAINS.map((t) => ({ value: t.slug, label: `${t.number}. ${t.name}` })),
              ]}
            />

            <SelectField
              id="discover-evidence"
              label="Evidence State"
              value={evidenceState}
              onChange={(v) => updateParam('evidence', v)}
              options={[
                { value: 'all', label: 'All evidence states' },
                { value: 'independently_verified', label: 'Independently verified' },
                { value: 'corroborated', label: 'Corroborated' },
                { value: 'source_reported', label: 'Source-reported' },
                { value: 'unreviewed', label: 'Research lead' },
              ]}
            />

            <SelectField
              id="discover-sort"
              label="Sort"
              value={sort}
              onChange={(v) => updateParam('sort', v)}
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
                className="h-11 px-4 inline-flex items-center justify-center gap-2 border border-[#111111]/25 bg-[#FFFFFF] hover:bg-[#111111] hover:text-white font-mono text-xs uppercase tracking-[0.1em] disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Pillar Segmented Tabs + Sample Toggle */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-[#111111]/12">
            <div role="tablist" aria-label="Filter by ecosystem pillar" className="flex flex-wrap gap-1.5">
              <button
                type="button"
                role="tab"
                aria-selected={pillar === 'all'}
                onClick={() => updateParam('pillar', 'all')}
                className={`px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                  pillar === 'all'
                    ? 'bg-[#111111] text-white border-[#111111] font-semibold'
                    : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/20 hover:border-[#111111]'
                }`}
              >
                All ({ECOSYSTEM_ENTITIES.length})
              </button>
              {PILLARS.map((p) => {
                const active = pillar === p.slug;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => updateParam('pillar', p.slug)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#111111] text-white border-[#111111] font-semibold'
                        : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/15 hover:border-[#111111]/50'
                    }`}
                  >
                    <PillarIcon pillar={p.slug} className="w-3.5 h-3.5 shrink-0" />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={includeSamples}
                onChange={(e) => updateParam('samples', e.target.checked ? null : '0')}
                className="accent-[#111111]"
              />
              <span>Include clearly labeled sample records</span>
            </label>
          </div>
        </div>
      </section>

      {/* Results */}
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 pt-12 space-y-14">
        {matchedEntities.length === 0 && matchedJournal.length === 0 ? (
          <div className="border border-[#111111] bg-[#FFFFFF] p-10 text-center max-w-2xl mx-auto">
            <p className="font-editorial text-2xl text-[#111111]">No matching records found.</p>
            <p className="mt-2 text-sm text-[#5A5A55]">
              Try searching a broader theme (e.g. Thailand, circular, organic, biomaterials) or
              reset active filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 bg-[#111111] text-white font-mono text-xs uppercase tracking-[0.1em] cursor-pointer hover:bg-[#B7F0B1] hover:text-[#111111]"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <>
            {matchedEntities.length > 0 && (
              <section aria-labelledby="discover-entities-heading">
                <div className="flex items-baseline justify-between border-b border-[#111111]/20 pb-3 mb-6">
                  <h2 id="discover-entities-heading" className="font-editorial text-2xl sm:text-3xl">
                    Ecosystem Profiles
                  </h2>
                  <span className="font-mono text-xs text-[#5A5A55] tabular-nums">
                    {matchedEntities.length} shown
                  </span>
                </div>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {matchedEntities.map((entity) => (
                    <EntityCard
                      key={entity.id}
                      entity={entity}
                      saved={isBookmarked(entity.pillar, entity.slug)}
                      onToggleSave={() =>
                        toggleBookmark({
                          type: entity.pillar,
                          slug: entity.slug,
                          title: entity.name,
                          subtitle: `${entity.entitySubtype} · ${entity.locality}`,
                        })
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            {matchedJournal.length > 0 && (
              <section aria-labelledby="discover-journal-heading">
                <div className="flex items-baseline justify-between border-b border-[#111111]/20 pb-3 mb-6">
                  <h2 id="discover-journal-heading" className="font-editorial text-2xl sm:text-3xl">
                    Matching Journal Stories
                  </h2>
                  <span className="font-mono text-xs text-[#5A5A55] tabular-nums">
                    {matchedJournal.length} stories
                  </span>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {matchedJournal.map((post) => (
                    <Link
                      key={post.id}
                      to={`/journal/${post.slug}`}
                      className="group border border-[#111111] bg-[#FFFFFF] p-6 hover:shadow-[4px_4px_0px_#111111] transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2 font-mono text-[0.68rem] uppercase text-[#5A5A55]">
                          <span className="text-[#111111] font-semibold">{post.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{post.publishedDate}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.readTime}</span>
                        </div>
                        <h3 className="mt-2 font-editorial text-xl text-[#111111] group-hover:underline underline-offset-4">
                          {post.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#5A5A55] leading-relaxed">{post.deck}</p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-[#111111]/12 inline-flex items-center gap-1 font-mono text-xs uppercase text-[#111111]">
                        <span>Read story</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};
