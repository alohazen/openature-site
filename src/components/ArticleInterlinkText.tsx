import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { EcosystemEntity, PillarType } from '../types/ecosystem';
import { PILLARS } from '../data/ecosystemData';
import { getEntityCanonicalPath } from '../lib/ecosystem';
import { PillarIcon } from './PillarIcon';

interface InterlinkMatch {
  entity: EcosystemEntity;
  terms: string[];
}

const INTERLINK_ALIASES: Record<string, string[]> = {
  'hillkoff': ['HILLKOFF'],
  'patom-organic-living': ['Patom Organic Living'],
  'patom-organic-living-thonglor': ['Patom Organic Living Thonglor'],
  'pileatha': ['PiLeatha'],
  'binks-botanical-inks': ['BINKS'],
  'sokfarm': ['Sokfarm'],
  'tontoton': ['TONTOTON'],
  'xindeng-mindful-peace-academy': ['Xindeng Mindful Peace Academy', 'Xindeng Academy'],
  'chiang-dao-conservation-initiatives': ['Chiang Dao Forest & Watershed Network', 'Chiang Dao conservation'],
  'sustainability-expo-2026-bangkok': ['Sustainability EXPO Bangkok', 'Sustainability EXPO 2026', 'SX2026'],
  'thailand-sustainable-hospitality-supplier-sample': ['Thailand Sustainable Hospitality'],
  '4ps-2025-sustainability-report-research-collection': ['4P’s 2025 Sustainability Report', '4P’s Corporation'],
  'unu-ias-sustainability-research-desk': ['UNU-IAS'],
  'northern-thailand-agroforestry-lead': ['Northern Thailand agroforestry'],
  'southeast-asia-biomaterials-researcher': ['biomaterials designer', 'packaging specialist'],
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface InlineEntityLinkProps {
  entity: EcosystemEntity;
  matchedText: string;
  dark?: boolean;
  onNavigate?: (entity: EcosystemEntity) => void;
}

const InlineEntityLink: React.FC<InlineEntityLinkProps> = ({
  entity,
  matchedText,
  dark = false,
  onNavigate,
}) => {
  const [hovered, setHovered] = useState(false);
  const pillarMeta = PILLARS.find((p) => p.slug === entity.pillar);
  const href = getEntityCanonicalPath(entity.pillar, entity.slug);

  const linkEl = (
    <span
      className="relative inline-block"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <Link
        to={href}
        onClick={(e) => {
          if (onNavigate) {
            e.preventDefault();
            onNavigate(entity);
          }
        }}
        className={`inline-flex items-baseline gap-1 font-medium underline underline-offset-4 decoration-1 transition-colors ${
          dark
            ? 'text-[#B7F0B1] decoration-[#B7F0B1]/45 hover:decoration-[#B7F0B1] hover:text-white'
            : 'text-[#111111] decoration-[#111111]/30 hover:decoration-[#111111]'
        }`}
      >
        <PillarIcon
          pillar={entity.pillar}
          className={`w-3.5 h-3.5 self-center shrink-0 ${
            dark ? 'text-[#B7F0B1]' : 'text-[#111111]/80'
          }`}
        />
        <span>{matchedText}</span>
      </Link>

      {hovered && (
        <span
          role="tooltip"
          className={`absolute left-0 top-full mt-2 z-30 w-64 p-3.5 text-left pointer-events-none shadow-[0_12px_32px_rgba(17,17,17,0.14)] border ${
            dark
              ? 'bg-[#181818] text-white border-white/15'
              : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/12'
          }`}
        >
          <span
            className={`flex items-center justify-between gap-2 font-mono text-[0.6rem] uppercase tracking-[0.1em] ${
              dark ? 'text-[#B7F0B1]' : 'text-[#5A5A55]'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <PillarIcon pillar={entity.pillar} className="w-3 h-3" />
              <span>{pillarMeta?.singular || entity.pillar}</span>
            </span>
            <span className="inline-flex items-center gap-0.5">
              <MapPin className="w-2.5 h-2.5" aria-hidden="true" />
              <span className="truncate max-w-[100px]">{entity.locality.split(',')[0]}</span>
            </span>
          </span>
          <span className="block mt-1.5 font-editorial text-sm font-medium leading-snug">
            {entity.name}
          </span>
          <span
            className={`block mt-1 text-[0.72rem] leading-relaxed line-clamp-2 ${
              dark ? 'text-white/70' : 'text-[#5A5A55]'
            }`}
          >
            {entity.summary}
          </span>
        </span>
      )}
    </span>
  );

  return linkEl;
};

/**
 * Renders article prose with Wikipedia-style inline ecosystem links
 * prefixed by the matching PillarIcon + hover summary card.
 */
export const ArticleInterlinkParagraph: React.FC<{
  text: string;
  entities: EcosystemEntity[];
  dark?: boolean;
  className?: string;
  onNavigate?: (entity: EcosystemEntity) => void;
}> = ({ text, entities, dark = false, className = '', onNavigate }) => {
  const segments = useMemo(() => {
    const matchers: InterlinkMatch[] = entities.map((entity) => {
      const explicit = INTERLINK_ALIASES[entity.slug] || [];
      const terms = Array.from(new Set([entity.name, ...explicit])).filter((t) => t.length >= 4);
      return { entity, terms };
    });

    const termMap = new Map<string, EcosystemEntity>();
    const allTerms: string[] = [];
    for (const m of matchers) {
      for (const t of m.terms) {
        if (!termMap.has(t.toLowerCase())) {
          termMap.set(t.toLowerCase(), m.entity);
          allTerms.push(t);
        }
      }
    }

    allTerms.sort((a, b) => b.length - a.length);
    if (allTerms.length === 0) {
      return [{ type: 'text' as const, value: text }];
    }

    const pattern = new RegExp(`(${allTerms.map(escapeRegExp).join('|')})`, 'gi');
    const parts: Array<
      | { type: 'text'; value: string }
      | { type: 'link'; value: string; entity: EcosystemEntity }
    > = [];

    const seenSlugs = new Set<string>();
    let lastIndex = 0;

    for (const match of text.matchAll(pattern)) {
      const idx = match.index ?? 0;
      const matchedStr = match[0];
      const entity = termMap.get(matchedStr.toLowerCase());

      if (idx > lastIndex) {
        parts.push({ type: 'text', value: text.slice(lastIndex, idx) });
      }

      if (entity && !seenSlugs.has(entity.slug)) {
        seenSlugs.add(entity.slug);
        parts.push({ type: 'link', value: matchedStr, entity });
      } else {
        parts.push({ type: 'text', value: matchedStr });
      }

      lastIndex = idx + matchedStr.length;
    }

    if (lastIndex < text.length) {
      parts.push({ type: 'text', value: text.slice(lastIndex) });
    }

    return parts;
  }, [text, entities]);

  return (
    <p className={className}>
      {segments.map((seg, i) =>
        seg.type === 'link' ? (
          <InlineEntityLink
            key={`${seg.entity.slug}-${i}`}
            entity={seg.entity}
            matchedText={seg.value}
            dark={dark}
            onNavigate={onNavigate}
          />
        ) : (
          <React.Fragment key={i}>{seg.value}</React.Fragment>
        )
      )}
    </p>
  );
};

/**
 * Wikipedia-style bottom Ecosystem Index grouping every article link
 * across Businesses, People, Places, Communities, Experiences, and Knowledge.
 */
export const ArticleEcosystemIndex: React.FC<{
  entities: EcosystemEntity[];
  dark?: boolean;
  title?: string;
  compact?: boolean;
  onNavigate?: (entity: EcosystemEntity) => void;
}> = ({
  entities,
  dark = false,
  title = 'Explore Linked Ecosystem Records',
  compact = false,
  onNavigate,
}) => {
  const grouped = useMemo(() => {
    const byPillar = new Map<PillarType, EcosystemEntity[]>();
    for (const ent of entities) {
      const list = byPillar.get(ent.pillar) || [];
      if (!list.some((existing) => existing.slug === ent.slug)) {
        list.push(ent);
        byPillar.set(ent.pillar, list);
      }
    }
    return PILLARS.map((p) => ({
      pillar: p,
      items: byPillar.get(p.slug) || [],
    })).filter((g) => g.items.length > 0);
  }, [entities]);

  if (grouped.length === 0) return null;

  return (
    <section
      aria-label={title}
      className={`p-5 sm:p-6 transition-colors ${
        dark
          ? 'bg-[#141414] text-white border border-white/10'
          : 'bg-[#FFFFFF] text-[#111111] border border-[#111111]/8'
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
        <div>
          <p
            className={`font-mono text-[0.64rem] uppercase tracking-[0.14em] ${
              dark ? 'text-[#B7F0B1]' : 'text-[#5A5A55]'
            }`}
          >
            Cross-Pillar Index · Further Discovery
          </p>
          <h2 className="mt-1 font-editorial text-xl sm:text-2xl">{title}</h2>
        </div>
        <span
          className={`font-mono text-[0.68rem] tabular-nums ${
            dark ? 'text-white/55' : 'text-[#5A5A55]'
          }`}
        >
          {entities.length} linked records
        </span>
      </div>

      <div className={`grid gap-4 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {grouped.map(({ pillar, items }) => (
          <div
            key={pillar.slug}
            className={`p-4 ${
              dark ? 'bg-white/[0.03]' : 'bg-[#F6F6F3]/75'
            }`}
          >
            <div className="flex items-center gap-2 mb-3">
              <PillarIcon
                pillar={pillar.slug}
                framed
                dark={dark}
                accentColor={pillar.accentColor}
                className="w-3.5 h-3.5"
              />
              <span className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.1em]">
                {pillar.label}
              </span>
            </div>
            <ul className="space-y-2.5">
              {items.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={getEntityCanonicalPath(item.pillar, item.slug)}
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate(item);
                      }
                    }}
                    className={`group flex items-start justify-between gap-2 text-xs transition-colors ${
                      dark ? 'hover:text-[#B7F0B1]' : 'hover:text-[#111111]'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="font-editorial text-sm block group-hover:underline underline-offset-4">
                        {item.name}
                      </span>
                      <span
                        className={`block font-mono text-[0.62rem] truncate ${
                          dark ? 'text-white/50' : 'text-[#5A5A55]'
                        }`}
                      >
                        {item.locality}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 shrink-0 mt-1 opacity-55 group-hover:opacity-100 transition-opacity"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};
