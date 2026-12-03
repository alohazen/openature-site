import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, ExternalLink, Flag } from 'lucide-react';
import { CITIES, EVENTS, ORGANIZATIONS, PRACTICES } from '../data/openatureData';
import type { BookmarkItem } from '../types/domain';
import { formatEventDateInTimezone } from '../lib/directory';
import { CategoryLine, ProvenanceMeta } from '../components/EditorialMeta';
import { EditorialImage } from '../components/EditorialImage';
import { CorrectionModal } from '../components/CorrectionModal';

interface EventDetailPageProps {
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const EventDetailPage: React.FC<EventDetailPageProps> = ({
  isBookmarked,
  toggleBookmark,
}) => {
  const { slug } = useParams();
  const [correctionOpen, setCorrectionOpen] = useState(false);

  const event = EVENTS.find((e) => e.slug === slug);
  if (!event) {
    return (
      <div className="pt-32 pb-24 mx-auto max-w-2xl px-6 text-center">
        <h1 className="font-editorial text-4xl">Event not found</h1>
        <Link to="/events" className="mt-6 inline-block text-sm text-[#111111] underline">
          Return to Events
        </Link>
      </div>
    );
  }

  const city = CITIES.find((c) => c.slug === event.citySlug);
  const organizers = ORGANIZATIONS.filter((o) => event.organizationSlugs.includes(o.slug));
  const practices = PRACTICES.filter((p) => event.practiceSlugs.includes(p.slug));
  const saved = isBookmarked('event', event.slug);

  const isHistoricalOrPast =
    event.lifecycleStatus === 'completed' || event.lifecycleStatus === 'date_unknown';

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-32 pb-24">
      <article className="mx-auto max-w-[1160px] px-6 md:px-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-[#5A5A55] flex flex-wrap items-center gap-2 mb-6">
          <Link to="/events" className="hover:text-[#111111] underline underline-offset-4">
            Events
          </Link>
          <span aria-hidden="true">/</span>
          {city && (
            <>
              <Link
                to={`/explore/${city.countrySlug}/${city.slug}`}
                className="hover:text-[#111111] underline underline-offset-4"
              >
                {city.name}
              </Link>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span className="text-[#111111]">{event.format}</span>
        </nav>

        {/* Demo / Historical Notice Banner (Honest labeling — no fake registration) */}
        {(event.isDemo || isHistoricalOrPast) && (
          <div className="mb-8 border border-[#111111]/25 bg-[#ECECE7] px-5 py-4 text-xs sm:text-sm text-[#111111]">
            {event.isDemo ? (
              <p>
                <strong>Illustrative Demo Preview:</strong> This sample event demonstrates how
                verified participation details, local timezone, and safety guidance are presented on
                Openature. It is not an active public registration.
              </p>
            ) : (
              <p>
                <strong>
                  {event.lifecycleStatus === 'completed'
                    ? 'Completed Event Archive:'
                    : 'Historical Program Reference:'}
                </strong>{' '}
                {event.scheduleNote} No active registration is implied.
              </p>
            )}
          </div>
        )}

        {/* Header */}
        <header className="grid gap-10 lg:grid-cols-[1.25fr_0.95fr] items-start border-b border-[#111111]/20 pb-10">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <CategoryLine categorySlug={event.categories[0]} />
              <span className="text-xs text-[#5A5A55]">{event.format}</span>
              <span className="text-xs text-[#5A5A55]">
                {event.cityLabel}, {event.country}
              </span>
            </div>

            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.05] text-[#111111]">
              {event.title}
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#5A5A55]">
              {event.summary}
            </p>

            <div className="mt-6">
              <ProvenanceMeta
                verificationStatus={event.verificationStatus}
                checkedDate={event.sources[0]?.checkedDate}
              />
            </div>

            {/* Primary Participation CTA + Bookmark */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              {event.officialUrl ? (
                <a
                  href={event.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-[#111111] text-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#2B2B2B] transition-colors"
                >
                  <span>{event.actionLabel}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <span className="inline-flex items-center px-6 py-3.5 border border-[#111111]/25 text-xs uppercase tracking-[0.14em] text-[#5A5A55]">
                  {event.actionLabel}
                </span>
              )}

              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    type: 'event',
                    slug: event.slug,
                    title: event.title,
                    subtitle: `${event.cityLabel} · ${event.format}`,
                  })
                }
                className="inline-flex items-center gap-2 border border-[#111111]/25 bg-white px-5 py-3.5 text-xs font-medium uppercase tracking-[0.12em] text-[#111111] hover:border-[#111111] cursor-pointer"
              >
                <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                <span>{saved ? 'Saved' : 'Save for later'}</span>
              </button>
            </div>
            {event.officialUrl && !isHistoricalOrPast && (
              <p className="mt-2.5 text-[0.72rem] text-[#5A5A55]">
                Opens the organizer’s external website. Clicking out does not complete registration
                on Openature.
              </p>
            )}
          </div>

          <div className="aspect-[4/3] overflow-hidden bg-[#ECECE7]">
            <EditorialImage
              src={event.image}
              alt={event.title}
              className="h-full w-full object-cover"
            />
          </div>
        </header>

        {/* Practical Participation Details Grid (Most Prominent Section per Brief) */}
        <section className="py-12 border-b border-[#111111]/20 grid gap-10 lg:grid-cols-[1.2fr_0.9fr]">
          <div className="space-y-8">
            <div>
              <h2 className="font-editorial text-3xl text-[#111111]">What will happen</h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#111111]/85">
                {event.whatHappens}
              </p>
            </div>
            <div>
              <h2 className="font-editorial text-3xl text-[#111111]">Why it matters</h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#111111]/85">
                {event.whyItMatters}
              </p>
            </div>
            {event.whatToBring && (
              <div>
                <h2 className="font-editorial text-2xl text-[#111111]">What to bring</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5A5A55]">{event.whatToBring}</p>
              </div>
            )}
          </div>

          {/* Definition List: Plan your visit */}
          <div className="bg-white border border-[#111111]/18 p-6 md:p-8">
            <h2 className="font-editorial text-2xl text-[#111111] pb-4 border-b border-[#111111]/15">
              Practical Information
            </h2>
            <dl className="divide-y divide-[#111111]/10 text-sm">
              {[
                {
                  dt: 'When',
                  dd: event.startIso
                    ? formatEventDateInTimezone(event.startIso, event.timezone)
                    : event.scheduleNote,
                },
                { dt: 'Timezone', dd: event.timezone },
                { dt: 'Where', dd: `${event.venueName} (${event.cityLabel}, ${event.country})` },
                { dt: 'Cost', dd: event.priceNote },
                { dt: 'Access & Booking', dd: event.accessNote },
                { dt: 'Who can join', dd: event.eligibility },
                { dt: 'Languages', dd: event.languages.join(', ') },
                { dt: 'Accessibility', dd: event.accessibilityNote },
                { dt: 'Safety notes', dd: event.safetyNote },
              ].map((row) => (
                <div key={row.dt} className="py-3 grid gap-1 sm:grid-cols-[8.5rem_1fr]">
                  <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[#5A5A55]">
                    {row.dt}
                  </dt>
                  <dd className="text-sm text-[#111111]">{row.dd}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Connected Organizations & Practices */}
        <section className="py-12 border-b border-[#111111]/20 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-editorial text-2xl text-[#111111] mb-4">Organizer &amp; Context</h2>
            <div className="space-y-3">
              {organizers.map((org) => (
                <Link
                  key={org.slug}
                  to={`/organizations/${org.slug}`}
                  className="block border border-[#111111]/18 bg-white p-5 hover:border-[#111111] transition-colors"
                >
                  <div className="font-editorial text-xl text-[#111111]">{org.name}</div>
                  <div className="mt-1 text-xs text-[#5A5A55]">
                    {org.cityLabel}, {org.country} · {org.type}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-editorial text-2xl text-[#111111] mb-4">Related Practices</h2>
            <div className="space-y-3">
              {practices.map((practice) => (
                <Link
                  key={practice.slug}
                  to={`/practices/${practice.slug}`}
                  className="block border border-[#111111]/18 bg-white p-5 hover:border-[#111111] transition-colors"
                >
                  <CategoryLine categorySlug={practice.category} />
                  <div className="mt-1.5 font-editorial text-xl text-[#111111]">
                    {practice.title}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Source Provenance & Correction Trigger */}
        <footer className="pt-10 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5A5A55]">
              Sources &amp; Verification
            </h2>
            {event.sources.map((src, idx) => (
              <div key={idx} className="text-sm text-[#111111]">
                {src.url ? (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-4 hover:text-[#111111]"
                  >
                    {src.title}
                  </a>
                ) : (
                  <span>{src.title}</span>
                )}
                <span className="text-xs font-mono text-[#5A5A55] ml-2">
                  (Checked {src.checkedDate})
                </span>
                {src.reportCitation && (
                  <p className="text-xs text-[#5A5A55] mt-0.5">{src.reportCitation}</p>
                )}
                {src.note && <p className="text-xs text-[#5A5A55] mt-0.5">{src.note}</p>}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCorrectionOpen(true)}
            className="inline-flex items-center gap-2 text-xs text-[#5A5A55] hover:text-[#111111] underline underline-offset-4 cursor-pointer shrink-0"
          >
            <Flag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Report a correction or schedule change</span>
          </button>
        </footer>
      </article>

      <CorrectionModal
        open={correctionOpen}
        onClose={() => setCorrectionOpen(false)}
        entityType="event"
        entitySlug={event.slug}
        entityTitle={event.title}
      />
    </div>
  );
};
