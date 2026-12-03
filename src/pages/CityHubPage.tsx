import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Clock, ExternalLink, MapPin } from 'lucide-react';
import { CITIES, EVENTS, ORGANIZATIONS, PRACTICES } from '../data/openatureData';
import { filterEvents, formatEventDateInTimezone } from '../lib/directory';
import { EditorialImage } from '../components/EditorialImage';
import { CategoryLine, ProvenanceMeta } from '../components/EditorialMeta';

export const CityHubPage: React.FC = () => {
  const { city: citySlug } = useParams();
  const [includeDemo, setIncludeDemo] = useState(true);

  const city = CITIES.find((c) => c.slug === citySlug);

  const cityOrgs = useMemo(
    () => (city ? ORGANIZATIONS.filter((o) => o.citySlug === city.slug) : []),
    [city]
  );

  const cityUpcomingEvents = useMemo(
    () =>
      city
        ? filterEvents(EVENTS, CITIES, {
            citySlug: city.slug,
            includeDemo,
            includeHistorical: false,
          })
        : [],
    [city, includeDemo]
  );

  const cityHistoricalEvents = useMemo(
    () =>
      city
        ? EVENTS.filter(
            (e) =>
              e.citySlug === city.slug &&
              (e.lifecycleStatus === 'date_unknown' || e.lifecycleStatus === 'completed')
          )
        : [],
    [city]
  );

  const relatedPractices = useMemo(() => {
    const slugSet = new Set(cityOrgs.flatMap((o) => o.practiceSlugs));
    const direct = PRACTICES.filter((p) => slugSet.has(p.slug));
    return direct.length > 0 ? direct : PRACTICES.slice(0, 3);
  }, [cityOrgs]);

  if (!city) {
    return (
      <div className="pt-32 pb-24 mx-auto max-w-2xl px-6 text-center">
        <h1 className="font-editorial text-4xl text-[#111111]">City hub not found</h1>
        <p className="mt-4 text-sm text-[#5A5A55]">
          We don’t have a published hub for that route yet. Browse our current Asian city hubs or
          suggest a local initiative.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            to="/explore"
            className="px-6 py-3 bg-[#111111] text-white text-xs uppercase tracking-[0.14em]"
          >
            Browse all cities
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-20">
      {/* City Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] items-stretch border-b border-[#111111]/20">
        <div className="bg-[#111111] text-white px-6 py-14 md:px-14 md:py-20 flex flex-col justify-between">
          <div>
            <nav aria-label="Breadcrumb" className="text-xs text-white/70 flex items-center gap-2">
              <Link to="/explore" className="hover:text-white underline underline-offset-4">
                Explore
              </Link>
              <span aria-hidden="true">/</span>
              <span>{city.country}</span>
              <span aria-hidden="true">/</span>
              <span className="text-white">{city.name}</span>
            </nav>

            <h1 className="mt-6 font-editorial text-5xl sm:text-6xl leading-[1.02] text-white">
              {city.name}
            </h1>
            <p className="mt-2 font-mono text-xs text-white/70">
              {city.localName} · {city.country} · {city.timezone}
            </p>
            <p className="mt-6 max-w-xl text-sm sm:text-base leading-relaxed text-white/85">
              {city.editorialIntro}
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 text-xs text-white/75">
            <span>{city.sourceNote}</span>
            <Link
              to={`/explore?city=${city.slug}`}
              className="text-white underline underline-offset-4 hover:text-white/80 shrink-0"
            >
              Filter in full directory
            </Link>
          </div>
        </div>

        <div className="relative min-h-[300px] lg:min-h-[420px] overflow-hidden bg-[#0E0E0E]">
          <EditorialImage
            src={city.heroImage}
            alt={`${city.name}, ${city.country}`}
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* Switch Other City Hubs */}
      <div className="border-b border-[#111111]/15 bg-[#ECECE7]/60">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12 py-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <span className="uppercase tracking-[0.14em] text-[#5A5A55]">Switch hub:</span>
          {CITIES.map((item) => (
            <Link
              key={item.slug}
              to={`/explore/${item.countrySlug}/${item.slug}`}
              className={
                item.slug === city.slug
                  ? 'font-semibold text-[#111111] underline underline-offset-4'
                  : 'text-[#111111] hover:text-[#111111]'
              }
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-6 md:px-12 py-14 space-y-16">
        {/* Upcoming & Ongoing Opportunities */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#111111]/20 pb-4 mb-6">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
                Opportunities in {city.name}
              </h2>
              <p className="mt-1 text-xs text-[#5A5A55]">
                All times shown in local timezone ({city.timezone}).
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={includeDemo}
                onChange={(e) => setIncludeDemo(e.target.checked)}
                className="accent-[#111111]"
              />
              <span>Show illustrative demo previews</span>
            </label>
          </div>

          {cityUpcomingEvents.length === 0 ? (
            <div className="border border-[#111111]/20 bg-white/80 p-8 md:p-10">
              <h3 className="font-editorial text-2xl text-[#111111]">
                No verified upcoming events in {city.name} yet.
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5A5A55]">
                We only publish dated events once an official schedule and participation link are
                confirmed. Explore local organizations and evergreen practices below, or share a
                local activity for review.
              </p>
              <Link
                to="/submit"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] hover:bg-[#2B2B2B]"
              >
                <span>Suggest an activity in {city.name}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {cityUpcomingEvents.map((ev) => (
                <article
                  key={ev.slug}
                  className="border border-[#111111]/18 bg-white p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <CategoryLine categorySlug={ev.categories[0]} />
                      <span className="text-xs text-[#5A5A55]">{ev.format}</span>
                    </div>
                    <Link to={`/events/${ev.slug}`} className="block mt-3 group">
                      <h3 className="font-editorial text-2xl text-[#111111] group-hover:text-[#111111]">
                        {ev.title}
                      </h3>
                    </Link>
                    <div className="mt-3 space-y-1 text-xs text-[#5A5A55]">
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
                        <span>{ev.venueName}</span>
                      </p>
                    </div>
                    <p className="mt-3 text-sm text-[#5A5A55] leading-relaxed">{ev.summary}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#111111]/12 flex items-center justify-between gap-4">
                    <ProvenanceMeta verificationStatus={ev.verificationStatus} />
                    <Link
                      to={`/events/${ev.slug}`}
                      className="text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:underline shrink-0"
                    >
                      View details →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {cityHistoricalEvents.length > 0 && (
            <div className="mt-8 border-t border-[#111111]/12 pt-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5A5A55] mb-4">
                Historical &amp; Report-Derived Programs (Not Active Schedules)
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                {cityHistoricalEvents.map((ev) => (
                  <Link
                    key={ev.slug}
                    to={`/events/${ev.slug}`}
                    className="border border-[#111111]/15 bg-[#ECECE7]/50 p-5 hover:bg-[#ECECE7] transition-colors"
                  >
                    <div className="text-xs font-mono text-[#5A5A55]">{ev.scheduleNote}</div>
                    <div className="mt-1 font-editorial text-xl text-[#111111]">{ev.title}</div>
                    <p className="mt-1.5 text-xs text-[#5A5A55] line-clamp-2">{ev.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Local Organizations */}
        <section>
          <div className="flex items-baseline justify-between gap-4 border-b border-[#111111]/20 pb-3 mb-6">
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
              Organizations &amp; Local Leads
            </h2>
            <span className="font-mono text-xs text-[#5A5A55] tabular-nums">
              {cityOrgs.length} listed
            </span>
          </div>

          {cityOrgs.length === 0 ? (
            <div className="border border-[#111111]/18 bg-white/80 p-8">
              <p className="text-sm text-[#5A5A55]">
                Local organizations in {city.name} are currently being verified with community
                hosts.{' '}
                <Link to="/submit" className="text-[#111111] underline underline-offset-4">
                  Submit a local organization or community group
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {cityOrgs.map((org) => (
                <article
                  key={org.slug}
                  className="border border-[#111111]/18 bg-white p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <CategoryLine categorySlug={org.categories[0]} />
                      <span className="text-xs text-[#5A5A55]">{org.type}</span>
                    </div>
                    <Link to={`/organizations/${org.slug}`} className="block mt-3 group">
                      <h3 className="font-editorial text-2xl text-[#111111] group-hover:text-[#111111]">
                        {org.name}
                      </h3>
                    </Link>
                    <p className="mt-2 text-sm leading-relaxed text-[#5A5A55]">{org.summary}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#111111]/12 space-y-3">
                    <ProvenanceMeta
                      verificationStatus={org.verificationStatus}
                      checkedDate={org.sources[0]?.checkedDate}
                    />
                    <div className="flex items-center justify-between gap-3">
                      <Link
                        to={`/organizations/${org.slug}`}
                        className="text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:underline"
                      >
                        Full profile →
                      </Link>
                      {org.websiteUrl && (
                        <a
                          href={org.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#5A5A55] hover:text-[#111111]"
                        >
                          <span>Official site</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Connected Evergreen Practices */}
        <section>
          <div className="flex items-baseline justify-between gap-4 border-b border-[#111111]/20 pb-3 mb-6">
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
              Practices Connected to {city.name}
            </h2>
            <Link to="/practices" className="text-xs uppercase tracking-[0.14em] text-[#111111] hover:underline">
              All practices →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {relatedPractices.map((practice) => (
              <Link
                key={practice.slug}
                to={`/practices/${practice.slug}`}
                className="group border border-[#111111]/18 bg-white p-6 hover:border-[#111111] transition-colors"
              >
                <CategoryLine categorySlug={practice.category} />
                <h3 className="mt-3 font-editorial text-2xl text-[#111111] group-hover:text-[#111111]">
                  {practice.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5A5A55]">{practice.subtitle}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
