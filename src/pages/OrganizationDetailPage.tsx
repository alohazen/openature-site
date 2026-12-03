import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, ExternalLink, Flag, MapPin } from 'lucide-react';
import { CITIES, EVENTS, ORGANIZATIONS, PRACTICES } from '../data/openatureData';
import type { BookmarkItem } from '../types/domain';
import { CategoryLine, ProvenanceMeta } from '../components/EditorialMeta';
import { EditorialImage } from '../components/EditorialImage';
import { CorrectionModal } from '../components/CorrectionModal';

interface OrganizationDetailPageProps {
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const OrganizationDetailPage: React.FC<OrganizationDetailPageProps> = ({
  isBookmarked,
  toggleBookmark,
}) => {
  const { slug } = useParams();
  const [correctionOpen, setCorrectionOpen] = useState(false);

  const org = ORGANIZATIONS.find((o) => o.slug === slug);
  if (!org) {
    return (
      <div className="pt-32 pb-24 mx-auto max-w-2xl px-6 text-center">
        <h1 className="font-editorial text-4xl">Organization not found</h1>
        <Link to="/organizations" className="mt-6 inline-block text-sm text-[#111111] underline">
          Return to Organizations
        </Link>
      </div>
    );
  }

  const city = CITIES.find((c) => c.slug === org.citySlug);
  const linkedPractices = PRACTICES.filter((p) => org.practiceSlugs.includes(p.slug));
  const linkedEvents = EVENTS.filter((e) => e.organizationSlugs.includes(org.slug));
  const saved = isBookmarked('organization', org.slug);

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-32 pb-24">
      <article className="mx-auto max-w-[1160px] px-6 md:px-12">
        <nav aria-label="Breadcrumb" className="text-xs text-[#5A5A55] flex flex-wrap items-center gap-2 mb-6">
          <Link to="/organizations" className="hover:text-[#111111] underline underline-offset-4">
            Organizations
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
          <span className="text-[#111111]">{org.name}</span>
        </nav>

        <header className="grid gap-10 lg:grid-cols-[1.25fr_0.9fr] items-start border-b border-[#111111]/20 pb-10">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              {org.categories.map((cat) => (
                <CategoryLine key={cat} categorySlug={cat} />
              ))}
              <span className="text-xs text-[#5A5A55]">{org.type}</span>
            </div>

            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.05]">
              {org.name}
            </h1>

            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-[#5A5A55]">
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {org.address || `${org.cityLabel}, ${org.country}`}
              </span>
            </p>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#111111]/90">
              {org.summary}
            </p>

            <div className="mt-5">
              <ProvenanceMeta
                verificationStatus={org.verificationStatus}
                checkedDate={org.sources[0]?.checkedDate}
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {org.websiteUrl ? (
                <a
                  href={org.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-[#111111] text-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#2B2B2B] transition-colors"
                >
                  <span>{org.contactLabel}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <span className="inline-flex items-center border border-[#111111]/25 px-5 py-3 text-xs text-[#5A5A55]">
                  {org.contactLabel}
                </span>
              )}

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
                className="inline-flex items-center gap-2 border border-[#111111]/25 bg-white px-5 py-3.5 text-xs font-medium uppercase tracking-[0.12em] hover:border-[#111111] cursor-pointer"
              >
                <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                <span>{saved ? 'Saved' : 'Save organization'}</span>
              </button>
            </div>
          </div>

          <div className="aspect-[4/3] overflow-hidden bg-[#ECECE7]">
            <EditorialImage
              src={org.image}
              alt={org.name}
              className="h-full w-full object-cover"
            />
          </div>
        </header>

        {/* Reported Context vs Stated Mission */}
        <section className="py-12 border-b border-[#111111]/20 grid gap-8 md:grid-cols-2">
          <div className="border border-[#111111]/18 bg-white p-6 md:p-8">
            <h2 className="font-editorial text-2xl text-[#111111]">Reported Context</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5A5A55]">{org.reportedContext}</p>
            {org.statedMission && (
              <div className="mt-5 pt-4 border-t border-[#111111]/12">
                <div className="text-[0.7rem] uppercase tracking-[0.14em] text-[#5A5A55]">
                  Organization’s own stated note
                </div>
                <p className="mt-1.5 text-sm text-[#111111] italic">“{org.statedMission}”</p>
              </div>
            )}
          </div>

          <div className="border border-[#111111]/18 bg-[#ECECE7]/60 p-6 md:p-8">
            <h2 className="font-editorial text-2xl text-[#111111]">Source Provenance</h2>
            <p className="mt-2 text-xs text-[#5A5A55]">
              Listing on Openature does not imply endorsement or formal partnership. Personal
              contacts from reports are never published.
            </p>
            <div className="mt-4 space-y-3">
              {org.sources.map((src, i) => (
                <div key={i} className="text-sm">
                  {src.url ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#111111] underline underline-offset-4"
                    >
                      {src.title}
                    </a>
                  ) : (
                    <span className="font-medium text-[#111111]">{src.title}</span>
                  )}
                  <div className="text-xs font-mono text-[#5A5A55] mt-0.5">
                    Checked {src.checkedDate}
                  </div>
                  {src.reportCitation && (
                    <div className="text-xs text-[#5A5A55] mt-0.5">{src.reportCitation}</div>
                  )}
                  {src.note && <div className="text-xs text-[#5A5A55] mt-0.5">{src.note}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Related Practices & Events */}
        <section className="py-12 border-b border-[#111111]/20 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-editorial text-2xl text-[#111111] mb-4">Related Practices</h2>
            <div className="space-y-3">
              {linkedPractices.map((practice) => (
                <Link
                  key={practice.slug}
                  to={`/practices/${practice.slug}`}
                  className="block border border-[#111111]/18 bg-white p-5 hover:border-[#111111]"
                >
                  <CategoryLine categorySlug={practice.category} />
                  <div className="mt-1.5 font-editorial text-xl">{practice.title}</div>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-editorial text-2xl text-[#111111] mb-4">
              Linked Programs &amp; Events
            </h2>
            {linkedEvents.length === 0 ? (
              <p className="text-sm text-[#5A5A55]">
                No confirmed upcoming public events listed for this organization yet. Check their
                official channels or{' '}
                <Link to="/submit" className="text-[#111111] underline underline-offset-4">
                  submit an event update
                </Link>
                .
              </p>
            ) : (
              <div className="space-y-3">
                {linkedEvents.map((ev) => (
                  <Link
                    key={ev.slug}
                    to={`/events/${ev.slug}`}
                    className="block border border-[#111111]/18 bg-white p-5 hover:border-[#111111]"
                  >
                    <div className="font-editorial text-xl text-[#111111]">{ev.title}</div>
                    <p className="mt-1 text-xs text-[#5A5A55]">{ev.scheduleNote}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="pt-8 flex justify-end">
          <button
            type="button"
            onClick={() => setCorrectionOpen(true)}
            className="inline-flex items-center gap-2 text-xs text-[#5A5A55] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Claim, update, or report a correction</span>
          </button>
        </div>
      </article>

      <CorrectionModal
        open={correctionOpen}
        onClose={() => setCorrectionOpen(false)}
        entityType="organization"
        entitySlug={org.slug}
        entityTitle={org.name}
      />
    </div>
  );
};
