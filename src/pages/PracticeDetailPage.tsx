import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Bookmark, Flag } from 'lucide-react';
import { EVENTS, ORGANIZATIONS, PRACTICES } from '../data/openatureData';
import type { BookmarkItem } from '../types/domain';
import { CategoryLine, ProvenanceMeta } from '../components/EditorialMeta';
import { EditorialImage } from '../components/EditorialImage';
import { CorrectionModal } from '../components/CorrectionModal';

interface PracticeDetailPageProps {
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const PracticeDetailPage: React.FC<PracticeDetailPageProps> = ({
  isBookmarked,
  toggleBookmark,
}) => {
  const { slug } = useParams();
  const [correctionOpen, setCorrectionOpen] = useState(false);

  const practice = PRACTICES.find((p) => p.slug === slug);
  if (!practice) {
    return (
      <div className="pt-32 pb-24 mx-auto max-w-2xl px-6 text-center">
        <h1 className="font-editorial text-4xl">Practice guide not found</h1>
        <Link to="/practices" className="mt-6 inline-block text-sm text-[#111111] underline">
          Return to Practices Library
        </Link>
      </div>
    );
  }

  const relatedOrgs = ORGANIZATIONS.filter((o) => practice.organizationSlugs.includes(o.slug));
  const relatedEvents = EVENTS.filter((e) => e.practiceSlugs.includes(practice.slug));
  const saved = isBookmarked('practice', practice.slug);

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-32 pb-24">
      <article className="mx-auto max-w-[1160px] px-6 md:px-12">
        <nav aria-label="Breadcrumb" className="text-xs text-[#5A5A55] flex items-center gap-2 mb-6">
          <Link to="/practices" className="hover:text-[#111111] underline underline-offset-4">
            Practices Library
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-mono">{practice.number}</span>
        </nav>

        <header className="grid gap-10 lg:grid-cols-[1.25fr_0.9fr] items-start border-b border-[#111111]/20 pb-10">
          <div>
            <div className="flex items-center gap-4">
              <CategoryLine categorySlug={practice.category} />
              <span className="font-mono text-xs text-[#5A5A55]">Evergreen Guide {practice.number}</span>
            </div>
            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.04]">
              {practice.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[#5A5A55]">{practice.subtitle}</p>
            <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#111111]/90 max-w-prose">
              {practice.summary}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                aria-pressed={saved}
                onClick={() =>
                  toggleBookmark({
                    type: 'practice',
                    slug: practice.slug,
                    title: practice.title,
                    subtitle: practice.formats[0],
                  })
                }
                className="inline-flex items-center gap-2 border border-[#111111]/25 bg-white px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] hover:border-[#111111] cursor-pointer"
              >
                <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                <span>{saved ? 'Saved in bookmarks' : 'Save practice guide'}</span>
              </button>
              <Link
                to={`/explore?category=${practice.category}`}
                className="text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] underline underline-offset-4"
              >
                Explore related listings →
              </Link>
            </div>
          </div>

          <div className="aspect-[4/4.2] overflow-hidden bg-[#ECECE7]">
            <EditorialImage
              src={practice.image}
              alt={practice.title}
              className="h-full w-full object-cover"
            />
          </div>
        </header>

        {/* Long-form Editorial Body */}
        <section className="py-12 border-b border-[#111111]/20 grid gap-12 lg:grid-cols-[1.35fr_0.85fr]">
          <div className="space-y-10 max-w-prose">
            <div>
              <h2 className="font-editorial text-3xl text-[#111111]">Why it matters</h2>
              <p className="mt-3 text-base leading-relaxed text-[#111111]/85">
                {practice.whyItMatters}
              </p>
            </div>

            <div>
              <h2 className="font-editorial text-3xl text-[#111111]">How it works</h2>
              <ol className="mt-4 space-y-4">
                {practice.howItWorks.map((step, i) => (
                  <li key={i} className="grid grid-cols-[2rem_1fr] gap-3 text-sm sm:text-base leading-relaxed">
                    <span className="font-mono text-xs pt-1 text-[#111111] tabular-nums">
                      0{i + 1}
                    </span>
                    <span className="text-[#111111]/90">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h2 className="font-editorial text-3xl text-[#111111]">
                Safe &amp; responsible ways to start
              </h2>
              <ul className="mt-4 space-y-3 list-disc pl-5 text-sm sm:text-base leading-relaxed text-[#111111]/85">
                {practice.responsibleWaysToStart.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="space-y-8">
            <div className="border border-[#111111]/18 bg-white p-6">
              <h2 className="font-editorial text-2xl text-[#111111]">Regional &amp; Cultural Context</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5A5A55]">
                {practice.culturalContext}
              </p>
              <div className="mt-5 pt-4 border-t border-[#111111]/12">
                <div className="text-[0.7rem] uppercase tracking-[0.14em] text-[#5A5A55]">
                  Common participation formats
                </div>
                <div className="mt-2 text-xs text-[#111111]">{practice.formats.join(' · ')}</div>
              </div>
            </div>

            <div className="border border-[#111111]/18 bg-[#ECECE7]/60 p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5A5A55]">
                Source Evidence
              </h2>
              <div className="mt-3 space-y-3">
                {practice.sources.map((src, i) => (
                  <div key={i} className="text-xs text-[#111111] leading-relaxed">
                    <div className="font-medium">{src.title}</div>
                    {src.reportCitation && <div className="text-[#5A5A55]">{src.reportCitation}</div>}
                    <div className="font-mono text-[0.7rem] text-[#5A5A55]">
                      Checked {src.checkedDate}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>

        {/* Linked Organizations & Events */}
        <section className="py-12 border-b border-[#111111]/20 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-editorial text-3xl text-[#111111] mb-5">
              Organizations Practicing This
            </h2>
            <div className="space-y-4">
              {relatedOrgs.map((org) => (
                <Link
                  key={org.slug}
                  to={`/organizations/${org.slug}`}
                  className="block border border-[#111111]/18 bg-white p-5 hover:border-[#111111] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-editorial text-2xl text-[#111111]">{org.name}</span>
                    <ArrowRight className="w-4 h-4 text-[#111111] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 text-xs text-[#5A5A55]">{org.cityLabel}, {org.country}</p>
                  <div className="mt-2">
                    <ProvenanceMeta verificationStatus={org.verificationStatus} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-editorial text-3xl text-[#111111] mb-5">
              Related Events &amp; Programs
            </h2>
            {relatedEvents.length === 0 ? (
              <p className="text-sm text-[#5A5A55]">
                No upcoming verified events linked to this practice yet.{' '}
                <Link to="/submit" className="text-[#111111] underline underline-offset-4">
                  Suggest a workshop or field walk
                </Link>
                .
              </p>
            ) : (
              <div className="space-y-4">
                {relatedEvents.map((ev) => (
                  <Link
                    key={ev.slug}
                    to={`/events/${ev.slug}`}
                    className="block border border-[#111111]/18 bg-white p-5 hover:border-[#111111] transition-colors"
                  >
                    <div className="font-editorial text-xl text-[#111111]">{ev.title}</div>
                    <p className="mt-1 text-xs text-[#5A5A55]">
                      {ev.cityLabel} · {ev.scheduleNote}
                    </p>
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
            <span>Suggest an improvement or citation</span>
          </button>
        </div>
      </article>

      <CorrectionModal
        open={correctionOpen}
        onClose={() => setCorrectionOpen(false)}
        entityType="practice"
        entitySlug={practice.slug}
        entityTitle={practice.title}
      />
    </div>
  );
};
