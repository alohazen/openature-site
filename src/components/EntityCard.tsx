import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark, ExternalLink, MapPin } from 'lucide-react';
import type { EcosystemEntity } from '../types/ecosystem';
import { PILLARS, TOPIC_DOMAINS } from '../data/ecosystemData';
import { getEntityCanonicalPath } from '../lib/ecosystem';
import { EditorialImage } from './EditorialImage';
import { EvidenceBadge } from './EvidenceBadge';
import { PillarIcon } from './PillarIcon';

interface EntityCardProps {
  entity: EcosystemEntity;
  saved?: boolean;
  onToggleSave?: () => void;
  dark?: boolean;
  compact?: boolean;
  minimal?: boolean;
}

export const EntityCard: React.FC<EntityCardProps> = ({
  entity,
  saved = false,
  onToggleSave,
  dark = false,
  compact = false,
  minimal = false,
}) => {
  const pillar = PILLARS.find((p) => p.slug === entity.pillar);
  const primaryTopic = TOPIC_DOMAINS.find((t) => t.slug === entity.topicSlugs[0]);
  const href = getEntityCanonicalPath(entity.pillar, entity.slug);
  const isPerson = entity.pillar === 'people';
  const portraitSrc = entity.personMeta?.portraitUrl || entity.image;

  return (
    <article
      className={`group relative flex flex-col justify-between border transition-all duration-200 ${
        dark
          ? 'border-white/12 bg-[#141414] text-white hover:border-[#B7F0B1]/70 hover:-translate-y-0.5'
          : 'border-[#111111]/10 bg-[#FFFFFF] text-[#111111] hover:border-[#111111]/30 hover:shadow-[0_10px_28px_rgba(17,17,17,0.06)] hover:-translate-y-0.5'
      }`}
    >
      {/* Semantic SDG top color rule (strictly color rule, zero SDG icons) */}
      {primaryTopic && (
        <span
          aria-hidden="true"
          className="block h-[3px] w-full"
          style={{ backgroundColor: primaryTopic.sdgColor }}
        />
      )}

      <div className={compact ? 'p-4' : 'p-5'}>
        {/* Distinct Compact Circular Avatar Header for People vs Landscape Media for Businesses/Places */}
        {isPerson ? (
          <div className="mb-4">
            <div
              className={`flex items-center justify-between gap-2 font-mono text-[0.68rem] uppercase tracking-[0.08em] mb-4 ${
                dark ? 'text-white/60' : 'text-[#5A5A55]'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <PillarIcon
                  pillar={entity.pillar}
                  className={`w-3.5 h-3.5 shrink-0 ${dark ? 'text-[#9AB2FF]' : 'text-[#111111]'}`}
                />
                <span className={dark ? 'text-[#9AB2FF] font-semibold' : 'text-[#111111] font-semibold'}>
                  {pillar?.singular || 'Person'}
                </span>
                {entity.personMeta?.linkedinUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">LinkedIn Profile</span>
                  </>
                )}
              </div>

              {onToggleSave && (
                <button
                  type="button"
                  onClick={onToggleSave}
                  aria-label={saved ? `Remove ${entity.name} from saved` : `Save ${entity.name}`}
                  className={`p-1 cursor-pointer transition-colors shrink-0 ${
                    saved
                      ? dark
                        ? 'text-[#B7F0B1]'
                        : 'text-[#111111]'
                      : dark
                      ? 'text-white/45 hover:text-white'
                      : 'text-[#5A5A55] hover:text-[#111111]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                </button>
              )}
            </div>

            <div className="flex items-start gap-4">
              <Link
                to={href}
                className={`relative h-16 w-16 rounded-full overflow-hidden shrink-0 ring-1 transition-transform duration-300 group-hover:scale-105 ${
                  dark ? 'bg-white/10 ring-white/20' : 'bg-[#ECECE7] ring-[#111111]/12'
                }`}
              >
                <EditorialImage
                  src={portraitSrc}
                  alt={entity.name}
                  className="h-full w-full object-cover object-top scale-[1.04]"
                />
              </Link>
              <div className="min-w-0">
                <Link to={href} className="block">
                  <h3
                    className={`font-editorial text-lg sm:text-xl leading-snug group-hover:underline underline-offset-4 ${
                      dark ? 'text-white group-hover:text-[#B7F0B1]' : 'text-[#111111]'
                    }`}
                  >
                    {entity.name}
                  </h3>
                </Link>
                {entity.personMeta?.affiliation && (
                  <p
                    className={`mt-1 text-xs font-medium truncate ${
                      dark ? 'text-white/75' : 'text-[#5A5A55]'
                    }`}
                  >
                    {entity.personMeta.affiliation}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            {!compact && (
              <Link to={href} className="block aspect-[16/10] w-full overflow-hidden bg-[#ECECE7] mb-4">
                <EditorialImage
                  src={entity.image}
                  alt={entity.imageCaption || entity.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            )}

            {/* Quiet unboxed metadata line with PillarIcon + subtype */}
            <div
              className={`flex items-center justify-between gap-2 font-mono text-[0.68rem] uppercase tracking-[0.08em] ${
                dark ? 'text-white/60' : 'text-[#5A5A55]'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <PillarIcon
                  pillar={entity.pillar}
                  className={`w-3.5 h-3.5 shrink-0 ${dark ? 'text-[#B7F0B1]' : 'text-[#111111]'}`}
                />
                <span className={dark ? 'text-[#B7F0B1] font-semibold' : 'text-[#111111] font-semibold'}>
                  {pillar?.singular || entity.pillar}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{entity.entitySubtype}</span>
              </div>

              {onToggleSave && (
                <button
                  type="button"
                  onClick={onToggleSave}
                  aria-label={saved ? `Remove ${entity.name} from saved` : `Save ${entity.name}`}
                  className={`p-1 cursor-pointer transition-colors shrink-0 ${
                    saved
                      ? dark
                        ? 'text-[#B7F0B1]'
                        : 'text-[#111111]'
                      : dark
                      ? 'text-white/45 hover:text-white'
                      : 'text-[#5A5A55] hover:text-[#111111]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                </button>
              )}
            </div>

            <Link to={href} className="block mt-2.5">
              <h3
                className={`font-editorial text-xl leading-snug group-hover:underline underline-offset-4 ${
                  dark ? 'text-white group-hover:text-[#B7F0B1]' : 'text-[#111111]'
                }`}
              >
                {entity.name}
              </h3>
            </Link>
          </>
        )}

        <div
          className={`mt-2 flex items-center gap-1.5 text-xs ${
            dark ? 'text-white/60' : 'text-[#5A5A55]'
          }`}
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{entity.locality}</span>
        </div>

        {entity.experienceMeta && (
          <p
            className={`mt-1.5 font-mono text-[0.68rem] ${
              dark ? 'text-[#B7F0B1]' : 'text-[#111111]/80'
            }`}
          >
            {entity.experienceMeta.dateDisplay}
          </p>
        )}

        {minimal && primaryTopic && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.06em] ${
                dark
                  ? 'bg-white/8 text-white/75'
                  : 'bg-[#F3F3F0] text-[#5A5A55]'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: primaryTopic.sdgColor }}
              />
              <span>{primaryTopic.shortName}</span>
            </span>
          </div>
        )}

        {!minimal && (
          <p
            className={`mt-3 text-xs sm:text-[0.84rem] leading-relaxed line-clamp-3 ${
              dark ? 'text-white/75' : 'text-[#5A5A55]'
            }`}
          >
            {entity.summary}
          </p>
        )}
      </div>

      <div
        className={`mt-auto px-5 py-3.5 border-t flex items-center justify-between gap-3 ${
          dark ? 'border-white/10' : 'border-[#111111]/8'
        }`}
      >
        <EvidenceBadge
          state={entity.evidenceState}
          isSample={entity.isSample}
          isArchived={entity.isArchived}
          invert={dark}
        />

        <div className="flex items-center gap-3 shrink-0">
          {isPerson && entity.personMeta?.linkedinUrl && (
            <a
              href={entity.personMeta.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${entity.name} on LinkedIn`}
              className={`inline-flex items-center gap-1 font-mono text-[0.65rem] uppercase tracking-[0.06em] ${
                dark ? 'text-white/60 hover:text-[#B7F0B1]' : 'text-[#5A5A55] hover:text-[#111111]'
              }`}
            >
              <span>in</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
          <Link
            to={href}
            className={`inline-flex items-center gap-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] whitespace-nowrap shrink-0 ${
              dark ? 'text-[#B7F0B1] hover:underline' : 'text-[#111111] hover:underline'
            }`}
          >
            <span>Profile</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};
