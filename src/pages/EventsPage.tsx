import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Clock, MapPin } from 'lucide-react';
import { CATEGORIES, CITIES, EVENTS } from '../data/openatureData';
import type { BookmarkItem, CategorySlug, PriceType } from '../types/domain';
import { filterEvents, formatEventDateInTimezone } from '../lib/directory';
import { CategoryLine, ProvenanceMeta } from '../components/EditorialMeta';
import { EditorialImage } from '../components/EditorialImage';
import { SelectField } from '../components/SelectField';

interface EventsPageProps {
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const EventsPage: React.FC<EventsPageProps> = ({ isBookmarked, toggleBookmark }) => {
  const [citySlug, setCitySlug] = useState('all');
  const [category, setCategory] = useState<CategorySlug | 'all'>('all');
  const [price, setPrice] = useState<PriceType | 'all'>('all');
  const [includeDemo, setIncludeDemo] = useState(true);

  const upcomingEvents = useMemo(
    () =>
      filterEvents(EVENTS, CITIES, {
        citySlug,
        category,
        price,
        includeDemo,
        includeHistorical: false,
      }),
    [citySlug, category, price, includeDemo]
  );

  const historicalAndPast = useMemo(
    () =>
      EVENTS.filter((e) => {
        const isArchive = e.lifecycleStatus === 'date_unknown' || e.lifecycleStatus === 'completed';
        if (!isArchive) return false;
        if (citySlug !== 'all' && e.citySlug !== citySlug) return false;
        if (category !== 'all' && !e.categories.includes(category)) return false;
        return true;
      }),
    [citySlug, category]
  );

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-32 pb-20">
      <section className="mx-auto max-w-[1440px] px-6 md:px-12 pb-10 border-b border-[#111111]/20">
        <p className="text-xs uppercase tracking-[0.18em] text-[#5A5A55]">
          Real-world participation
        </p>
        <h1 className="mt-2 font-editorial text-5xl sm:text-6xl leading-[1.02]">
          Events &amp; Programs
        </h1>
        <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5A5A55]">
          Upcoming verified opportunities appear with local timezone, cost, language, and direct
          organizer joining paths. Historical programs from research reports and concluded forums
          are separated below so no past or unconfirmed activity appears as open registration.
        </p>

        {/* Filters */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] items-end pt-6 border-t border-[#111111]/12">
          <SelectField
            id="events-city"
            label="City"
            value={citySlug}
            onChange={(val) => setCitySlug(val)}
            options={[
              { value: 'all', label: 'All cities' },
              ...CITIES.map((c) => ({ value: c.slug, label: `${c.name} (${c.country})` })),
            ]}
          />

          <SelectField
            id="events-category"
            label="Topic"
            value={category}
            onChange={(val) => setCategory(val as CategorySlug | 'all')}
            options={[
              { value: 'all', label: 'All categories' },
              ...CATEGORIES.map((cat) => ({ value: cat.slug, label: cat.name })),
            ]}
          />

          <SelectField
            id="events-price"
            label="Cost"
            value={price}
            onChange={(val) => setPrice(val as PriceType | 'all')}
            options={[
              { value: 'all', label: 'Any cost' },
              { value: 'free', label: 'Free' },
              { value: 'donation', label: 'Suggested contribution' },
              { value: 'paid', label: 'Paid' },
              { value: 'unknown', label: 'Unconfirmed' },
            ]}
          />

          <label className="h-11 inline-flex items-center gap-2 text-xs text-[#111111] cursor-pointer px-2">
            <input
              type="checkbox"
              checked={includeDemo}
              onChange={(e) => setIncludeDemo(e.target.checked)}
              className="accent-[#111111]"
            />
            <span>Include demo previews</span>
          </label>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-6 md:px-12 py-12 space-y-16">
        {/* Upcoming & Ongoing */}
        <section>
          <div className="flex items-baseline justify-between border-b border-[#111111]/20 pb-3 mb-6">
            <h2 className="font-editorial text-3xl text-[#111111]">Upcoming &amp; Ongoing</h2>
            <span className="font-mono text-xs text-[#5A5A55] tabular-nums">
              {upcomingEvents.length} opportunities
            </span>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="border border-[#111111]/20 bg-white/80 p-8 md:p-10">
              <p className="font-editorial text-2xl text-[#111111]">
                No verified upcoming events match your filter right now.
              </p>
              <p className="mt-2 max-w-xl text-sm text-[#5A5A55]">
                Opportunities are curated and verified with local hosts before publication. Explore
                our evergreen practices, browse local organizations, or submit an activity.
              </p>
              <div className="mt-5 flex flex-wrap gap-4">
                <Link
                  to="/organizations"
                  className="px-5 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em]"
                >
                  Browse organizations
                </Link>
                <Link
                  to="/submit"
                  className="px-5 py-2.5 border border-[#111111] text-xs uppercase tracking-[0.14em] text-[#111111]"
                >
                  Suggest an event
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((ev) => {
                const saved = isBookmarked('event', ev.slug);
                return (
                  <article
                    key={ev.slug}
                    className="border border-[#111111]/18 bg-white flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[16/10] overflow-hidden bg-[#ECECE7]">
                        <EditorialImage
                          src={ev.image}
                          alt={ev.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-6">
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
                            className={`p-1 cursor-pointer ${
                              saved ? 'text-[#111111]' : 'text-[#5A5A55] hover:text-[#111111]'
                            }`}
                          >
                            <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                          </button>
                        </div>

                        <Link to={`/events/${ev.slug}`} className="block mt-3 group">
                          <h3 className="font-editorial text-2xl leading-snug text-[#111111] group-hover:text-[#111111]">
                            {ev.title}
                          </h3>
                        </Link>

                        <div className="mt-3 space-y-1.5 text-xs text-[#5A5A55]">
                          <p className="inline-flex items-center gap-1.5 font-medium text-[#111111]">
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {ev.startIso
                                ? formatEventDateInTimezone(ev.startIso, ev.timezone)
                                : ev.scheduleNote}
                            </span>
                          </p>
                          <p className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {ev.cityLabel}, {ev.country}
                            </span>
                          </p>
                        </div>

                        <p className="mt-3 text-sm text-[#5A5A55] leading-relaxed">{ev.summary}</p>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-[#111111]/12 flex items-center justify-between gap-3">
                      <ProvenanceMeta verificationStatus={ev.verificationStatus} />
                      <Link
                        to={`/events/${ev.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:underline shrink-0"
                      >
                        <span>Open</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Historical Programs & Past Events (Explicitly segregated) */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#111111]/20 pb-3 mb-6">
            <h2 className="font-editorial text-3xl text-[#111111]">
              Historical Programs &amp; Past Events Archive
            </h2>
            <span className="text-xs text-[#5A5A55]">
              Past or unscheduled records — omitted from upcoming search by default
            </span>
          </div>

          <div className="divide-y divide-[#111111]/15 border-y border-[#111111]/15 bg-[#ECECE7]/45">
            {historicalAndPast.map((ev) => (
              <div
                key={ev.slug}
                className="grid gap-4 p-5 md:grid-cols-[1.5fr_1fr_auto] md:items-center"
              >
                <div>
                  <div className="text-xs font-mono text-[#5A5A55]">
                    {ev.lifecycleStatus === 'completed' ? 'Completed event' : 'Historical report program'} ·{' '}
                    {ev.cityLabel}, {ev.country}
                  </div>
                  <Link
                    to={`/events/${ev.slug}`}
                    className="mt-1 block font-editorial text-2xl text-[#111111] hover:text-[#111111]"
                  >
                    {ev.title}
                  </Link>
                  <p className="mt-1 text-xs text-[#5A5A55]">{ev.summary}</p>
                </div>
                <div className="text-xs text-[#5A5A55]">{ev.scheduleNote}</div>
                <Link
                  to={`/events/${ev.slug}`}
                  className="text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:text-[#111111] underline underline-offset-4 whitespace-nowrap"
                >
                  Learn more
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
