import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Bookmark, MapPin, RotateCcw, Search } from 'lucide-react';
import { CATEGORIES, CITIES, EVENTS, ORGANIZATIONS, PRACTICES } from '../data/openatureData';
import type { BookmarkItem, CategorySlug, PriceType } from '../types/domain';
import {
  filterEvents,
  filterOrganizations,
  filterPractices,
  formatEventDateInTimezone,
} from '../lib/directory';
import { CategoryLine, ProvenanceMeta } from '../components/EditorialMeta';
import { EditorialImage } from '../components/EditorialImage';
import { SelectField } from '../components/SelectField';

interface ExplorePageProps {
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

type EntityTab = 'all' | 'events' | 'organizations' | 'practices';

export const ExplorePage: React.FC<ExplorePageProps> = ({ isBookmarked, toggleBookmark }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const citySlug = searchParams.get('city') || 'all';
  const category = (searchParams.get('category') || 'all') as CategorySlug | 'all';
  const tab = (searchParams.get('tab') || 'all') as EntityTab;
  const price = (searchParams.get('price') || 'all') as PriceType | 'all';
  const includeDemo = searchParams.get('demo') !== '0';
  const includeHistorical = searchParams.get('archive') === '1';

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => setSearchParams({}, { replace: true });

  const filters = useMemo(
    () => ({
      query,
      citySlug,
      category,
      price,
      includeDemo,
      includeHistorical,
    }),
    [query, citySlug, category, price, includeDemo, includeHistorical]
  );

  const matchedEvents = useMemo(() => filterEvents(EVENTS, CITIES, filters), [filters]);
  const matchedOrgs = useMemo(() => filterOrganizations(ORGANIZATIONS, CITIES, filters), [filters]);
  const matchedPractices = useMemo(() => filterPractices(PRACTICES, filters), [filters]);

  const totalCount =
    (tab === 'all' || tab === 'events' ? matchedEvents.length : 0) +
    (tab === 'all' || tab === 'organizations' ? matchedOrgs.length : 0) +
    (tab === 'all' || tab === 'practices' ? matchedPractices.length : 0);

  const hasActiveFilters =
    Boolean(query) ||
    citySlug !== 'all' ||
    category !== 'all' ||
    price !== 'all' ||
    !includeDemo ||
    includeHistorical;

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-32 pb-20">
      {/* Editorial Header */}
      <section className="mx-auto max-w-[1440px] px-6 md:px-12 pb-10 border-b border-[#111111]/20">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr] lg:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5A5A55]">
              Location-based discovery
            </p>
            <h1 className="mt-2 font-editorial text-5xl sm:text-6xl leading-[1.02] text-[#111111]">
              Explore Local Action
            </h1>
            <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5A5A55]">
              Search across Asian city hubs, organizations, evergreen practices, and upcoming
              participation opportunities. Select any city directly—no account or geolocation
              required.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 lg:justify-end text-xs text-[#5A5A55]">
            <span className="font-mono tabular-nums text-sm font-medium text-[#111111]">
              {totalCount} matching records
            </span>
            <Link
              to="/submit"
              className="text-[#111111] font-medium underline underline-offset-4 hover:text-[#111111]"
            >
              Suggest a local initiative
            </Link>
          </div>
        </div>

        {/* City Hub Strip */}
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#111111]/12 pt-5 text-sm">
          <span className="text-xs uppercase tracking-[0.14em] text-[#5A5A55]">City hubs:</span>
          {CITIES.map((city) => (
            <Link
              key={city.slug}
              to={`/explore/${city.countrySlug}/${city.slug}`}
              className="text-[#111111] hover:text-[#111111] underline decoration-[#111111]/25 underline-offset-4 transition-colors"
            >
              {city.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Filter Bar */}
      <section className="mx-auto max-w-[1440px] px-6 md:px-12 py-8 border-b border-[#111111]/15 bg-[#ECECE7]/55">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_0.9fr_auto]">
          {/* Search input */}
          <div>
            <label htmlFor="explore-search" className="block text-[0.7rem] uppercase tracking-[0.14em] text-[#5A5A55] mb-1.5">
              Keyword, city alias, or topic
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#5A5A55] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="explore-search"
                type="search"
                value={query}
                onChange={(e) => updateParam('q', e.target.value || null)}
                placeholder="e.g. BINKS, Đà Nẵng, Saigon, composting..."
                className="w-full h-11 pl-9 pr-3 bg-white border border-[#111111]/20 text-sm text-[#111111] placeholder:text-[#5A5A55]/70 focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          {/* City select */}
          <SelectField
            id="explore-city"
            label="City"
            value={citySlug}
            onChange={(val) => updateParam('city', val)}
            options={[
              { value: 'all', label: `All cities (${CITIES.length})` },
              ...CITIES.map((city) => ({
                value: city.slug,
                label: `${city.name} — ${city.country}`,
              })),
            ]}
          />

          {/* Category select */}
          <SelectField
            id="explore-category"
            label="Category"
            value={category}
            onChange={(val) => updateParam('category', val)}
            options={[
              { value: 'all', label: 'All 8 categories' },
              ...CATEGORIES.map((cat) => ({
                value: cat.slug,
                label: `${cat.number}. ${cat.name}`,
              })),
            ]}
          />

          {/* Price select */}
          <SelectField
            id="explore-price"
            label="Event Cost"
            value={price}
            onChange={(val) => updateParam('price', val)}
            options={[
              { value: 'all', label: 'Any cost' },
              { value: 'free', label: 'Free' },
              { value: 'donation', label: 'Suggested contribution' },
              { value: 'paid', label: 'Paid' },
              { value: 'unknown', label: 'Cost unconfirmed' },
            ]}
          />

          {/* Reset */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              disabled={!hasActiveFilters}
              className="h-11 px-4 inline-flex items-center gap-2 border border-[#111111]/25 bg-white text-xs font-medium uppercase tracking-[0.12em] text-[#111111] hover:bg-[#111111] hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Entity Tabs + Provenance Toggles */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#111111]/10">
          <div role="tablist" aria-label="Filter by record type" className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All (${matchedEvents.length + matchedOrgs.length + matchedPractices.length})` },
                { id: 'events', label: `Events (${matchedEvents.length})` },
                { id: 'organizations', label: `Organizations (${matchedOrgs.length})` },
                { id: 'practices', label: `Practices (${matchedPractices.length})` },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateParam('tab', item.id === 'all' ? null : item.id)}
                  className={`px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white'
                      : 'bg-white/80 text-[#111111] border border-[#111111]/15 hover:bg-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#111111]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeDemo}
                onChange={(e) => updateParam('demo', e.target.checked ? null : '0')}
                className="accent-[#111111]"
              />
              <span>Include demo preview events</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeHistorical}
                onChange={(e) => updateParam('archive', e.target.checked ? '1' : null)}
                className="accent-[#111111]"
              />
              <span>Include historical / past archive</span>
            </label>
          </div>
        </div>
      </section>

      {/* Results */}
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 py-12 space-y-16">
        {/* EVENTS SECTION */}
        {(tab === 'all' || tab === 'events') && (
          <section aria-labelledby="explore-events-heading">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#111111]/20 pb-3 mb-6">
              <h2 id="explore-events-heading" className="font-editorial text-3xl text-[#111111]">
                Opportunities &amp; Events
              </h2>
              <span className="font-mono text-xs text-[#5A5A55] tabular-nums">
                {matchedEvents.length} shown
              </span>
            </div>

            {matchedEvents.length === 0 ? (
              <div className="border border-[#111111]/20 bg-white/70 p-8 text-center">
                <p className="font-editorial text-2xl text-[#111111]">
                  No verified upcoming events match these filters yet.
                </p>
                <p className="mt-2 mx-auto max-w-lg text-sm text-[#5A5A55]">
                  Openature never invents dates or unconfirmed schedules. Explore local
                  organizations and evergreen practices below, or suggest a verified community
                  activity.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-4">
                  <Link
                    to="/submit"
                    className="px-5 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] hover:bg-[#2B2B2B]"
                  >
                    Suggest an activity
                  </Link>
                  {!includeHistorical && (
                    <button
                      type="button"
                      onClick={() => updateParam('archive', '1')}
                      className="px-5 py-2.5 border border-[#111111] text-xs uppercase tracking-[0.14em] text-[#111111] hover:bg-[#ECECE7] cursor-pointer"
                    >
                      Show 2025 archive programs
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {matchedEvents.map((ev) => {
                  const saved = isBookmarked('event', ev.slug);
                  return (
                    <article
                      key={ev.slug}
                      className="flex flex-col justify-between border border-[#111111]/18 bg-white p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <CategoryLine categorySlug={ev.categories[0]} />
                          <button
                            type="button"
                            onClick={() =>
                              toggleBookmark({
                                type: 'event',
                                slug: ev.slug,
                                title: ev.title,
                                subtitle: `${ev.cityLabel} · ${ev.format}`,
                              })
                            }
                            aria-label={saved ? `Remove ${ev.title} from saved` : `Save ${ev.title}`}
                            className={`p-1.5 cursor-pointer transition-colors ${
                              saved ? 'text-[#111111]' : 'text-[#5A5A55] hover:text-[#111111]'
                            }`}
                          >
                            <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                          </button>
                        </div>

                        <Link to={`/events/${ev.slug}`} className="group block mt-3">
                          <h3 className="font-editorial text-2xl leading-snug text-[#111111] group-hover:text-[#111111] transition-colors">
                            {ev.title}
                          </h3>
                        </Link>

                        <div className="mt-3 space-y-1 text-xs text-[#5A5A55]">
                          <p className="font-medium text-[#111111]">
                            {ev.startIso
                              ? formatEventDateInTimezone(ev.startIso, ev.timezone)
                              : ev.scheduleNote}
                          </p>
                          <p className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {ev.venueName} · {ev.cityLabel}
                            </span>
                          </p>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[#5A5A55] line-clamp-3">
                          {ev.summary}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#111111]/12 flex items-center justify-between gap-3">
                        <ProvenanceMeta
                          verificationStatus={ev.verificationStatus}
                          extra={ev.priceNote.split('(')[0].trim()}
                        />
                        <Link
                          to={`/events/${ev.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:underline whitespace-nowrap shrink-0"
                        >
                          <span>Details</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ORGANIZATIONS SECTION */}
        {(tab === 'all' || tab === 'organizations') && (
          <section aria-labelledby="explore-orgs-heading">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#111111]/20 pb-3 mb-6">
              <h2 id="explore-orgs-heading" className="font-editorial text-3xl text-[#111111]">
                Organizations &amp; Initiatives
              </h2>
              <span className="font-mono text-xs text-[#5A5A55] tabular-nums">
                {matchedOrgs.length} shown
              </span>
            </div>

            {matchedOrgs.length === 0 ? (
              <p className="text-sm text-[#5A5A55]">
                No organizations matched your current query. Try clearing one filter.
              </p>
            ) : (
              <div className="divide-y divide-[#111111]/15 border-y border-[#111111]/15 bg-white/75">
                {matchedOrgs.map((org) => {
                  const saved = isBookmarked('organization', org.slug);
                  return (
                    <div
                      key={org.slug}
                      className="grid gap-4 p-5 md:grid-cols-[1.5fr_0.8fr_0.9fr_auto] md:items-center hover:bg-[#ECECE7]/40 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <CategoryLine categorySlug={org.categories[0]} />
                          <span className="text-xs text-[#5A5A55]">{org.type}</span>
                        </div>
                        <Link
                          to={`/organizations/${org.slug}`}
                          className="mt-1.5 block font-editorial text-2xl text-[#111111] hover:text-[#111111] transition-colors"
                        >
                          {org.name}
                        </Link>
                        <p className="mt-1 text-xs sm:text-sm text-[#5A5A55] line-clamp-2">
                          {org.summary}
                        </p>
                      </div>

                      <div className="text-xs text-[#111111]">
                        <div className="inline-flex items-center gap-1.5 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-[#5A5A55]" aria-hidden="true" />
                          <span>
                            {org.cityLabel}, {org.country}
                          </span>
                        </div>
                      </div>

                      <div>
                        <ProvenanceMeta
                          verificationStatus={org.verificationStatus}
                          checkedDate={org.sources[0]?.checkedDate}
                        />
                      </div>

                      <div className="flex items-center gap-3 justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            toggleBookmark({
                              type: 'organization',
                              slug: org.slug,
                              title: org.name,
                              subtitle: `${org.cityLabel}, ${org.country}`,
                            })
                          }
                          aria-label={saved ? `Remove ${org.name} from saved` : `Save ${org.name}`}
                          className={`p-2 cursor-pointer ${
                            saved ? 'text-[#111111]' : 'text-[#5A5A55] hover:text-[#111111]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                        </button>
                        <Link
                          to={`/organizations/${org.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:underline whitespace-nowrap"
                        >
                          <span>View record</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* PRACTICES SECTION */}
        {(tab === 'all' || tab === 'practices') && (
          <section aria-labelledby="explore-practices-heading">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#111111]/20 pb-3 mb-6">
              <h2 id="explore-practices-heading" className="font-editorial text-3xl text-[#111111]">
                Evergreen Practices
              </h2>
              <span className="font-mono text-xs text-[#5A5A55] tabular-nums">
                {matchedPractices.length} shown
              </span>
            </div>

            {matchedPractices.length === 0 ? (
              <p className="text-sm text-[#5A5A55]">
                No practices matched this search term.
              </p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {matchedPractices.map((practice) => (
                  <Link
                    key={practice.slug}
                    to={`/practices/${practice.slug}`}
                    className="group border border-[#111111]/18 bg-white flex flex-col justify-between hover:border-[#111111] transition-colors"
                  >
                    <div>
                      <div className="aspect-[4/3] overflow-hidden bg-[#ECECE7]">
                        <EditorialImage
                          src={practice.image}
                          alt={practice.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2">
                          <CategoryLine categorySlug={practice.category} />
                          <span className="font-mono text-xs text-[#5A5A55]">
                            {practice.number}
                          </span>
                        </div>
                        <h3 className="mt-2 font-editorial text-xl text-[#111111] group-hover:text-[#111111] transition-colors">
                          {practice.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#5A5A55] line-clamp-3">
                          {practice.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 py-3 border-t border-[#111111]/10 text-xs text-[#111111] font-medium flex items-center justify-between">
                      <span>Read practice guide</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
