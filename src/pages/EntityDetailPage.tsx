import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Briefcase,
  ExternalLink,
  Flag,
  MapPin,
} from 'lucide-react';
import type { PillarType } from '../types/ecosystem';
import type { BookmarkItem } from '../types/domain';
import {
  ECOSYSTEM_ENTITIES,
  ENTITY_RELATIONSHIPS,
  PILLARS,
  TOPIC_DOMAINS,
} from '../data/ecosystemData';
import { resolveEntityRelationships } from '../lib/ecosystem';
import { EditorialImage } from '../components/EditorialImage';
import { EvidenceBadge } from '../components/EvidenceBadge';
import { PillarIcon } from '../components/PillarIcon';
import { RelatedEntitiesBlock } from '../components/RelatedEntitiesBlock';
import { CorrectionModal } from '../components/CorrectionModal';

interface EntityDetailPageProps {
  pillar: PillarType;
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const EntityDetailPage: React.FC<EntityDetailPageProps> = ({
  pillar,
  isBookmarked,
  toggleBookmark,
}) => {
  const { slug } = useParams<{ slug: string }>();
  const [correctionOpen, setCorrectionOpen] = useState(false);

  const entity = useMemo(
    () =>
      ECOSYSTEM_ENTITIES.find((e) => e.slug === slug && e.pillar === pillar) ||
      ECOSYSTEM_ENTITIES.find((e) => e.slug === slug),
    [slug, pillar]
  );

  const pillarMeta = PILLARS.find((p) => p.slug === (entity?.pillar || pillar))!;

  const relationships = useMemo(
    () =>
      entity
        ? resolveEntityRelationships(entity, ECOSYSTEM_ENTITIES, ENTITY_RELATIONSHIPS)
        : [],
    [entity]
  );

  if (!entity) {
    return (
      <div className="bg-[#F6F6F3] text-[#111111] pt-28 pb-24">
        <div className="mx-auto max-w-2xl px-6 text-center space-y-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55]">
            Record Not Found
          </p>
          <h1 className="font-editorial text-4xl">We couldn’t locate that profile.</h1>
          <p className="text-sm text-[#5A5A55]">
            It may have been archived, renamed, or moved to another ecosystem pillar.
          </p>
          <Link
            to={`/${pillar}`}
            className="inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-3 font-mono text-xs uppercase tracking-[0.1em]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to {pillarMeta.label}</span>
          </Link>
        </div>
      </div>
    );
  }

  const saved = isBookmarked(entity.pillar, entity.slug);
  const isPerson = entity.pillar === 'people';
  const portraitSrc = entity.personMeta?.portraitUrl || entity.image;
  const topics = entity.topicSlugs
    .map((s) => TOPIC_DOMAINS.find((t) => t.slug === s))
    .filter(Boolean);

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 space-y-10">
        {/* Breadcrumb & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3">
          <Link
            to={`/${entity.pillar}`}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-[#5A5A55] hover:text-[#111111]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All {pillarMeta.label}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                toggleBookmark({
                  type: entity.pillar,
                  slug: entity.slug,
                  title: entity.name,
                  subtitle: `${pillarMeta.singular} · ${entity.locality}`,
                })
              }
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 border font-mono text-xs uppercase tracking-[0.08em] cursor-pointer transition-colors ${
                saved
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/12 hover:border-[#111111]/40'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCorrectionOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 border border-[#111111]/12 hover:border-[#111111]/40 bg-[#FFFFFF] font-mono text-xs uppercase tracking-[0.08em] text-[#111111] cursor-pointer transition-colors"
            >
              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Report Correction</span>
            </button>
          </div>
        </div>

        {/* Archived or Preview Honest Banner */}
        {(entity.isArchived || entity.isSample) && (
          <div className="bg-[#F6D884] px-5 py-4 text-xs sm:text-sm text-[#111111]">
            {entity.isArchived ? (
              <p>
                <strong className="font-mono uppercase mr-2">Archived:</strong>
                This event window has concluded. Active booking actions are disabled; preserved for
                research continuity and linked participant leads.
              </p>
            ) : (
              <p>
                <strong className="font-mono uppercase mr-2">Preview entry:</strong>
                This entry demonstrates Openature’s structured profile template while primary source
                verification or direct practitioner consent is pending.
              </p>
            )}
          </div>
        )}

        {/* DISTINCT HERO TEMPLATE FOR PEOPLE (Compact Circular Portrait + LinkedIn Card) */}
        {isPerson ? (
          <section className="bg-[#FFFFFF] p-6 sm:p-10 grid gap-8 lg:grid-cols-[auto_1fr_auto] lg:items-center">
            <div className="flex items-center gap-6">
              <div className="relative h-28 w-28 sm:h-32 sm:w-32 rounded-full overflow-hidden bg-[#ECECE7] ring-1 ring-[#111111]/12 shrink-0">
                <EditorialImage
                  src={portraitSrc}
                  alt={entity.name}
                  className="h-full w-full object-cover object-top scale-[1.04]"
                />
              </div>
              <div className="lg:hidden space-y-1.5">
                <div className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-[#5A5A55]">
                  <PillarIcon pillar="people" className="w-3.5 h-3.5 text-[#111111]" />
                  <span>Practitioner Profile</span>
                </div>
                <h1 className="font-editorial text-2xl sm:text-3xl leading-[1.1] text-[#111111]">
                  {entity.name}
                </h1>
              </div>
            </div>

            <div className="space-y-4 min-w-0">
              <div className="hidden lg:flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.1em]">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 font-semibold text-[#111111]"
                  style={{ backgroundColor: pillarMeta.accentColor }}
                >
                  <PillarIcon pillar="people" className="w-3.5 h-3.5" />
                  <span>{pillarMeta.singular}</span>
                </span>
                <span className="text-[#5A5A55]">{entity.entitySubtype}</span>
              </div>

              <h1 className="hidden lg:block font-editorial text-balance text-3xl sm:text-4xl leading-[1.1] text-[#111111]">
                {entity.name}
              </h1>

              {entity.personMeta && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#111111]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Briefcase className="w-4 h-4 text-[#5A5A55]" aria-hidden="true" />
                    <span>{entity.personMeta.role}</span>
                  </span>
                  <span className="text-[#5A5A55]">·</span>
                  <span className="text-[#5A5A55]">{entity.personMeta.affiliation}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#5A5A55]">
                <Link
                  to={`/regions/${entity.regionSlug}`}
                  className="inline-flex items-center gap-1.5 text-[#111111] font-medium hover:underline underline-offset-4"
                >
                  <MapPin className="w-4 h-4 text-[#5A5A55]" aria-hidden="true" />
                  <span>{entity.locality}</span>
                </Link>
                <span aria-hidden="true">·</span>
                <EvidenceBadge
                  state={entity.evidenceState}
                  isSample={entity.isSample}
                  isArchived={entity.isArchived}
                  lastReviewed={entity.lastReviewed}
                />
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-[#5A5A55] max-w-2xl">
                {entity.summary}
              </p>

              {/* Topics Row */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {topics.map(
                  (t) =>
                    t && (
                      <Link
                        key={t.slug}
                        to={`/topics/${t.slug}`}
                        className="inline-flex items-center gap-2 bg-[#F6F6F3] hover:bg-[#ECECE7] px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-[#111111] transition-colors"
                      >
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: t.sdgColor }}
                        />
                        <span>{t.shortName}</span>
                      </Link>
                    )
                )}
              </div>
            </div>

            {/* LinkedIn & Official Institutional Actions */}
            <div className="flex flex-col gap-2.5 lg:items-end shrink-0">
              {entity.personMeta?.linkedinUrl && (
                <a
                  href={entity.personMeta.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#111111] hover:bg-[#9AB2FF] text-white hover:text-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap"
                >
                  <span>View LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
              {entity.officialUrl && (
                <a
                  href={entity.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#F6F6F3] hover:bg-[#ECECE7] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#111111] transition-colors whitespace-nowrap"
                >
                  <span>{entity.participationLabel || 'Official directory'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </section>
        ) : (
          /* STANDARD HERO FOR BUSINESSES, PLACES, COMMUNITIES, EXPERIENCES, KNOWLEDGE */
          <section className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] items-start">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.1em]">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 font-semibold text-[#111111]"
                  style={{ backgroundColor: pillarMeta.accentColor }}
                >
                  <PillarIcon pillar={entity.pillar} className="w-3.5 h-3.5" />
                  <span>{pillarMeta.singular}</span>
                </span>
                <span className="text-[#5A5A55]">{entity.entitySubtype}</span>
              </div>

              <h1 className="font-editorial text-balance text-4xl sm:text-5xl leading-[1.06] text-[#111111]">
                {entity.name}
              </h1>

              {entity.localName && (
                <p className="font-mono text-sm text-[#5A5A55]">{entity.localName}</p>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#5A5A55]">
                <Link
                  to={`/regions/${entity.regionSlug}`}
                  className="inline-flex items-center gap-1.5 text-[#111111] font-medium hover:underline underline-offset-4"
                >
                  <MapPin className="w-4 h-4 text-[#5A5A55]" aria-hidden="true" />
                  <span>{entity.locality}</span>
                </Link>
                <span aria-hidden="true">·</span>
                <EvidenceBadge
                  state={entity.evidenceState}
                  isSample={entity.isSample}
                  isArchived={entity.isArchived}
                  lastReviewed={entity.lastReviewed}
                />
              </div>

              <p className="text-base sm:text-lg leading-relaxed text-[#111111]/90 max-w-prose">
                {entity.summary}
              </p>

              {/* Topics Row */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {topics.map(
                  (t) =>
                    t && (
                      <Link
                        key={t.slug}
                        to={`/topics/${t.slug}`}
                        className="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#111111]/10 hover:border-[#111111]/35 px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-[#111111] transition-colors"
                      >
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: t.sdgColor }}
                        />
                        <span>{t.shortName}</span>
                      </Link>
                    )
                )}
              </div>

              {/* Official Outbound Link */}
              <div className="pt-3 flex flex-wrap items-center gap-3">
                {entity.officialUrl && !entity.isArchived && (
                  <a
                    href={entity.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
                  >
                    <span>{entity.participationLabel || 'Visit official website'}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
                {entity.officialUrl && entity.isArchived && (
                  <a
                    href={entity.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#111111]/15 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] hover:bg-[#ECECE7] transition-colors"
                  >
                    <span>View Official Event Archive</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
                {entity.pillar === 'businesses' && (
                  <Link
                    to="/for-business/research"
                    className="inline-flex items-center gap-1.5 bg-[#FFFFFF] border border-[#111111]/15 hover:bg-[#9AB2FF]/35 px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#111111] transition-colors"
                  >
                    <span>Include in B2B Supplier Scan</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            {/* Right Media Frame without Heavy Black Border */}
            <figure className="bg-[#FFFFFF] p-3">
              <div className="aspect-[16/11] overflow-hidden bg-[#ECECE7]">
                <EditorialImage
                  src={entity.image}
                  alt={entity.imageCaption || entity.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-2.5 flex items-start justify-between gap-3 text-[0.72rem] leading-relaxed text-[#5A5A55]">
                <span>{entity.imageCaption}</span>
                {entity.imageIsIllustrative && (
                  <span className="font-mono text-[0.62rem] uppercase bg-[#ECECE7] text-[#111111] px-1.5 py-0.5 shrink-0">
                    Illustrative
                  </span>
                )}
              </figcaption>
            </figure>
          </section>
        )}

        {/* Main Content + Calm Borderless Structured Fact Sheet & Sources */}
        <section className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] pt-6">
          <div className="space-y-9">
            <div>
              <h2 className="font-editorial text-2xl text-[#111111]">Overview &amp; Context</h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5A5A55] max-w-prose">
                {entity.whatTheyDo}
              </p>
            </div>

            <div>
              <h2 className="font-editorial text-2xl text-[#111111]">
                {isPerson ? 'Areas of Work & Practice' : 'Concrete Practices & Activities'}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {entity.concretePractices.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#111111]/90"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-[#111111]/60 shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {entity.knowledgeMeta && (
              <div className="bg-[#FFFFFF] p-6">
                <h2 className="font-editorial text-xl text-[#111111]">Key Research Takeaways</h2>
                <ul className="mt-3 space-y-2.5">
                  {entity.knowledgeMeta.keyTakeaways.map((takeaway) => (
                    <li
                      key={takeaway}
                      className="text-sm leading-relaxed text-[#5A5A55] flex items-start gap-2.5"
                    >
                      <span className="font-mono text-xs text-[#111111] font-semibold">—</span>
                      <span>{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Claims vs Evidence Breakdown (Soft paper cards, no black borders) */}
            <div>
              <h2 className="font-editorial text-2xl text-[#111111]">
                Claims, Facts &amp; Source Notes
              </h2>
              <p className="mt-1.5 text-xs text-[#5A5A55]">
                Openature separates confirmed factual details from statements reported by the
                organization itself.
              </p>
              <div className="mt-4 space-y-3">
                {entity.claims.map((claim, idx) => (
                  <div key={idx} className="bg-[#FFFFFF] p-4 sm:p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.66rem] uppercase tracking-[0.08em]">
                      <span className="bg-[#F6F6F3] text-[#111111] px-2 py-0.5 font-semibold">
                        {claim.claimType.replace(/_/g, ' ')}
                      </span>
                      <EvidenceBadge state={claim.evidenceState} lastReviewed={claim.dateChecked} />
                    </div>
                    <p className="text-sm text-[#111111]">{claim.statement}</p>
                    <p className="font-mono text-[0.68rem] text-[#5A5A55]">
                      Source: {claim.sourceTitle}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Borderless Structured Fact Sheet & Primary Sources (No black borders, no header dividers) */}
          <aside className="space-y-6">
            <div className="bg-[#FFFFFF] p-6 sm:p-7 space-y-5">
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#111111]">
                Structured Profile Details
              </h2>

              <dl className="space-y-4 text-xs sm:text-sm">
                {entity.businessMeta && (
                  <>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Business Model
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">{entity.businessMeta.businessModel}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Solutions / Products
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.businessMeta.productTypes.join(' · ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Service Areas
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.businessMeta.serviceRegions.join(', ')}
                      </dd>
                    </div>
                    <div className="pt-1">
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        B2B Sourcing Relevance
                      </dt>
                      <dd className="mt-1 text-[#111111]">{entity.businessMeta.b2bRelevance}</dd>
                    </div>
                  </>
                )}

                {entity.personMeta && (
                  <>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">Role</dt>
                      <dd className="mt-0.5 text-[#111111]">{entity.personMeta.role}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Affiliation
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">{entity.personMeta.affiliation}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Areas of Expertise
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.personMeta.expertise.join(' · ')}
                      </dd>
                    </div>
                  </>
                )}

                {entity.placeMeta && (
                  <>
                    {entity.placeMeta.address && (
                      <div>
                        <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                          Address / Area
                        </dt>
                        <dd className="mt-0.5 text-[#111111]">{entity.placeMeta.address}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Visit Details
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">{entity.placeMeta.visitDetails}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Accessibility
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">{entity.placeMeta.accessibility}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Activities
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.placeMeta.activities.join(' · ')}
                      </dd>
                    </div>
                  </>
                )}

                {entity.communityMeta && (
                  <>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">Focus</dt>
                      <dd className="mt-0.5 text-[#111111]">{entity.communityMeta.focus}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Participation
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.communityMeta.participationDetails}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Newcomers
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.communityMeta.openToNewcomers}
                      </dd>
                    </div>
                  </>
                )}

                {entity.experienceMeta && (
                  <>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Organizer
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.experienceMeta.organizerName}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Schedule &amp; Timezone
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.experienceMeta.dateDisplay} ({entity.experienceMeta.timezone})
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">Format</dt>
                      <dd className="mt-0.5 text-[#111111]">{entity.experienceMeta.format}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">Cost</dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.experienceMeta.costDisplay}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Participation Notes
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.experienceMeta.bookingNote}
                      </dd>
                    </div>
                  </>
                )}

                {entity.knowledgeMeta && (
                  <>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Resource Type
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.knowledgeMeta.resourceType}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">Author</dt>
                      <dd className="mt-0.5 text-[#111111]">{entity.knowledgeMeta.author}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Published
                      </dt>
                      <dd className="mt-0.5 text-[#111111] tabular-nums">
                        {entity.knowledgeMeta.publishedDate}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                        Access &amp; Rights
                      </dt>
                      <dd className="mt-0.5 text-[#111111]">
                        {entity.knowledgeMeta.accessRights}
                      </dd>
                    </div>
                  </>
                )}
              </dl>
            </div>

            {/* Primary Sources List (Borderless, zero header divider) */}
            <div className="bg-[#FFFFFF] p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#111111]">
                  Sources &amp; Provenance
                </h2>
                <span className="font-mono text-[0.68rem] text-[#5A5A55] tabular-nums">
                  {entity.sources.length} cited
                </span>
              </div>

              <ul className="space-y-4">
                {entity.sources.map((src, idx) => (
                  <li key={idx} className="text-xs space-y-1">
                    <div className="font-semibold text-[#111111]">
                      {src.url ? (
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[#111111]"
                        >
                          <span>{src.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        src.title
                      )}
                    </div>
                    <div className="font-mono text-[0.66rem] text-[#5A5A55]">
                      {src.publisher} · Accessed {src.accessedDate}
                    </div>
                    {src.note && <p className="text-[#5A5A55] leading-relaxed">{src.note}</p>}
                  </li>
                ))}
              </ul>

              <p className="pt-2 text-[0.72rem] text-[#5A5A55]">
                Being indexed on Openature does not certify sustainability. Spotted an error or
                updated official link?{' '}
                <button
                  type="button"
                  onClick={() => setCorrectionOpen(true)}
                  className="text-[#111111] underline underline-offset-4 cursor-pointer"
                >
                  Send a correction
                </button>
                .
              </p>
            </div>
          </aside>
        </section>

        {/* Linked Cross-Pillar Relationships */}
        <RelatedEntitiesBlock relationships={relationships} />
      </div>

      <CorrectionModal
        open={correctionOpen}
        onClose={() => setCorrectionOpen(false)}
        entityType={entity.pillar}
        entitySlug={entity.slug}
        entityTitle={entity.name}
      />
    </div>
  );
};
