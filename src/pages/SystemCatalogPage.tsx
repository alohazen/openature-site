import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Layers,
  Lock,
  Moon,
  Sun,
} from 'lucide-react';
import type { EvidenceState, PillarType } from '../types/ecosystem';
import {
  ECOSYSTEM_ENTITIES,
  JOURNAL_POSTS,
  PILLARS,
  TOPIC_DOMAINS,
} from '../data/ecosystemData';
import {
  BLOCK_CATALOG,
  BLOCK_CATEGORIES,
  computeDatabaseCoverage,
  type BlockCategory,
  type SystemBlockSpec,
} from '../data/blockSystemData';
import { EntityCard } from '../components/EntityCard';
import { EvidenceBadge } from '../components/EvidenceBadge';
import { PillarIcon } from '../components/PillarIcon';
import { TreeBranchList } from '../components/TreeBranchList';
import {
  ArticleEcosystemIndex,
  ArticleInterlinkParagraph,
} from '../components/ArticleInterlinkText';
import {
  DatasetCoverageBanner,
  LockedDatabasePreviewBlock,
  PaymentPlansBlock,
} from '../components/DatabaseAccessBlocks';

const HUMANIZED_BADGE_PREVIEW: {
  label: string;
  state: EvidenceState;
  isSample?: boolean;
  isArchived?: boolean;
}[] = [
  { label: 'Verified (Direct / Multi-source)', state: 'independently_verified' },
  { label: 'From source (Official site)', state: 'source_reported' },
  { label: 'Needs review (Lead / Check)', state: 'unreviewed' },
  { label: 'Outdated (Needs refresh)', state: 'outdated' },
  { label: 'Preview entry (Illustrative)', state: 'unreviewed', isSample: true },
  { label: 'Archived (Past event)', state: 'source_reported', isArchived: true },
];

export const SystemCatalogPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<BlockCategory | 'all'>('all');
  const [blockThemes, setBlockThemes] = useState<Record<string, 'light' | 'dark'>>(() => {
    const initial: Record<string, 'light' | 'dark'> = {};
    for (const b of BLOCK_CATALOG) {
      initial[b.id] = b.surface === 'dark' ? 'dark' : 'light';
    }
    return initial;
  });

  // Live interactive preview states
  const [savedPreviewSlugs, setSavedPreviewSlugs] = useState<Record<string, boolean>>({});
  const [heroPreviewRegion, setHeroPreviewRegion] = useState<'Thailand' | 'Vietnam' | 'Japan'>('Thailand');
  const [discoverMenuOpen, setDiscoverMenuOpen] = useState(true);
  const [selectedPillarPreview, setSelectedPillarPreview] = useState<PillarType>('businesses');

  const paymentSectionRef = useRef<HTMLElement>(null);
  const coverage = useMemo(() => computeDatabaseCoverage(), []);

  const filteredBlocks = useMemo(() => {
    if (activeCategory === 'all') return BLOCK_CATALOG;
    return BLOCK_CATALOG.filter((b) => b.category === activeCategory);
  }, [activeCategory]);

  const sampleBusiness = ECOSYSTEM_ENTITIES.find((e) => e.slug === 'hillkoff') || ECOSYSTEM_ENTITIES[0];
  const samplePerson =
    ECOSYSTEM_ENTITIES.find((e) => e.slug === 'northern-thailand-agroforestry-lead') ||
    ECOSYSTEM_ENTITIES.find((e) => e.pillar === 'people') ||
    ECOSYSTEM_ENTITIES[0];
  const sampleKnowledge =
    ECOSYSTEM_ENTITIES.find((e) => e.pillar === 'knowledge') || ECOSYSTEM_ENTITIES[0];
  const sampleExperience =
    ECOSYSTEM_ENTITIES.find((e) => e.pillar === 'experiences' && !e.isArchived) ||
    ECOSYSTEM_ENTITIES[0];
  const sampleTopic = TOPIC_DOMAINS[0];
  const samplePillar = PILLARS[0];
  const sampleLinkedEntities = useMemo(
    () =>
      [
        ECOSYSTEM_ENTITIES.find((e) => e.slug === 'hillkoff'),
        ECOSYSTEM_ENTITIES.find((e) => e.slug === 'northern-thailand-agroforestry-lead'),
        ECOSYSTEM_ENTITIES.find((e) => e.slug === 'xindeng-mindful-peace-academy'),
        ECOSYSTEM_ENTITIES.find((e) => e.slug === 'thailand-sustainable-hospitality-supplier-sample'),
      ].filter((e): e is NonNullable<typeof e> => Boolean(e)),
    []
  );

  const toggleSavePreview = (slug: string) => {
    setSavedPreviewSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const setBlockTheme = (id: string, theme: 'light' | 'dark') => {
    setBlockThemes((prev) => ({ ...prev, [id]: theme }));
  };

  const scrollToPaymentBlocks = () => {
    setActiveCategory('all');
    setTimeout(() => {
      paymentSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const renderBlockPreview = (block: SystemBlockSpec, isDark: boolean) => {
    switch (block.id) {
      case 'BLK-01':
        return (
          <div
            className={`p-6 sm:p-8 flex flex-col justify-between min-h-[250px] border transition-colors ${
              isDark
                ? 'bg-[#0E0E0E] text-white border-white/12'
                : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/10'
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`font-mono text-[0.65rem] uppercase tracking-[0.16em] ${
                    isDark ? 'text-[#B7F0B1]' : 'text-[#5A5A55]'
                  }`}
                >
                  Openature · {heroPreviewRegion} Discovery
                </p>
                <div className="inline-flex gap-1 font-mono text-[0.62rem]">
                  {(['Thailand', 'Vietnam', 'Japan'] as const).map((region) => (
                    <button
                      key={region}
                      type="button"
                      onClick={() => setHeroPreviewRegion(region)}
                      className={`px-2 py-0.5 border transition-colors cursor-pointer ${
                        heroPreviewRegion === region
                          ? isDark
                            ? 'bg-[#B7F0B1] text-[#111111] border-[#B7F0B1] font-semibold'
                            : 'bg-[#111111] text-white border-[#111111] font-semibold'
                          : isDark
                          ? 'border-white/15 text-white/60 hover:text-white'
                          : 'border-[#111111]/12 text-[#5A5A55] hover:text-[#111111]'
                      }`}
                    >
                      {region}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 font-editorial text-2xl sm:text-3xl leading-[1.1] tracking-[-0.02em]">
                Discover a better way
                <br />
                to live and do business.
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                to="/discover"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] transition-colors ${
                  isDark
                    ? 'bg-[#B7F0B1] hover:bg-white text-[#111111]'
                    : 'bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111]'
                }`}
              >
                Explore Ecosystem <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/for-business"
                className={`inline-flex items-center gap-1.5 border px-3.5 py-2 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] transition-colors ${
                  isDark
                    ? 'bg-white/10 hover:bg-white hover:text-[#111111] border-white/25 text-white'
                    : 'bg-[#F6F6F3] hover:bg-[#111111] hover:text-white border-[#111111]/15 text-[#111111]'
                }`}
              >
                For Business <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/manifesto"
                className={`inline-flex items-center gap-1 px-2 py-2 font-mono text-[0.68rem] uppercase transition-colors ${
                  isDark ? 'text-white/70 hover:text-[#B7F0B1]' : 'text-[#5A5A55] hover:text-[#111111]'
                }`}
              >
                Read Manifesto <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        );

      case 'BLK-02':
        return (
          <div
            className={`border p-4 transition-colors ${
              isDark
                ? 'bg-[#141414] border-white/12 text-white'
                : 'bg-[#FFFFFF] border-[#111111]/12 text-[#111111]'
            }`}
            onMouseLeave={() => setDiscoverMenuOpen(false)}
          >
            <div
              className={`flex items-center justify-between pb-3 border-b font-mono text-[0.65rem] uppercase ${
                isDark ? 'border-white/10 text-white/60' : 'border-[#111111]/10 text-[#5A5A55]'
              }`}
            >
              <button
                type="button"
                onMouseEnter={() => setDiscoverMenuOpen(true)}
                onClick={() => setDiscoverMenuOpen((prev) => !prev)}
                aria-expanded={discoverMenuOpen}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                  discoverMenuOpen
                    ? isDark
                      ? 'bg-[#B7F0B1] text-[#111111]'
                      : 'bg-[#111111] text-white'
                    : isDark
                    ? 'bg-white/10 text-white hover:bg-white/20'
                    : 'bg-[#F6F6F3] text-[#111111] hover:bg-[#ECECE7]'
                }`}
              >
                <span>Hover / Click: Discover</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${discoverMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              <span>6 Pillars · Interactive Drawer</span>
            </div>

            {discoverMenuOpen ? (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PILLARS.map((p) => (
                  <Link
                    key={p.slug}
                    to={`/${p.slug}`}
                    className={`border p-3 flex flex-col gap-2 transition-all hover:-translate-y-0.5 ${
                      isDark
                        ? 'border-white/10 bg-[#1B1B1B] hover:border-[#B7F0B1]/60'
                        : 'border-[#111111]/8 bg-[#F6F6F3]/70 hover:bg-[#FFFFFF] hover:border-[#111111]/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <PillarIcon
                        pillar={p.slug}
                        framed
                        dark={isDark}
                        accentColor={p.accentColor}
                        className="w-3.5 h-3.5"
                      />
                      <span
                        className={`font-mono text-[0.62rem] tabular-nums ${
                          isDark ? 'text-white/55' : 'text-[#5A5A55]'
                        }`}
                      >
                        {p.number}
                      </span>
                    </div>
                    <div className="font-editorial text-sm">{p.label}</div>
                  </Link>
                ))}
              </div>
            ) : (
              <div
                className={`mt-3 py-8 text-center font-mono text-xs ${
                  isDark ? 'text-white/55' : 'text-[#5A5A55]'
                }`}
              >
                Hover or click “Discover” above to open the 6-pillar menu.
              </div>
            )}
          </div>
        );

      case 'BLK-03':
        return (
          <Link
            to={`/${samplePillar.slug}`}
            className={`group block max-w-sm border p-6 transition-all hover:-translate-y-0.5 ${
              isDark
                ? 'border-white/12 bg-[#141414] text-white hover:border-[#B7F0B1]/60'
                : 'border-[#111111]/10 bg-[#FFFFFF] text-[#111111] hover:border-[#111111]/30 hover:shadow-[0_10px_24px_rgba(17,17,17,0.06)]'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <PillarIcon
                  pillar={samplePillar.slug}
                  framed
                  dark={isDark}
                  accentColor={samplePillar.accentColor}
                  className="w-4 h-4"
                />
                <div className="flex items-baseline gap-2">
                  <span className="font-editorial text-xl group-hover:underline underline-offset-4">
                    {samplePillar.label}
                  </span>
                  <span
                    className={`font-mono text-[0.68rem] ${
                      isDark ? 'text-white/55' : 'text-[#5A5A55]'
                    }`}
                  >
                    / 7 indexed
                  </span>
                </div>
              </div>
              <ArrowUpRight
                className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                  isDark ? 'text-[#B7F0B1]' : 'text-[#5A5A55]'
                }`}
                aria-hidden="true"
              />
            </div>
            <TreeBranchList
              dark={isDark}
              className="mt-3.5"
              items={[
                { label: 'Circular materials', detail: 'Packaging & textiles' },
                { label: 'Regenerative food', detail: 'Coffee & organic goods' },
                { label: 'B2B suppliers', detail: 'Hospitality & sourcing' },
              ]}
            />
          </Link>
        );

      case 'BLK-04':
        return (
          <div className="max-w-xs">
            <EntityCard
              entity={sampleBusiness}
              dark={isDark}
              minimal
              saved={!!savedPreviewSlugs['BLK-04']}
              onToggleSave={() => toggleSavePreview('BLK-04')}
            />
          </div>
        );

      case 'BLK-05':
        return (
          <div className="max-w-sm">
            <EntityCard
              entity={sampleBusiness}
              dark={isDark}
              saved={!!savedPreviewSlugs['BLK-05']}
              onToggleSave={() => toggleSavePreview('BLK-05')}
            />
          </div>
        );

      case 'BLK-06':
        return (
          <div className="max-w-xs">
            <EntityCard
              entity={sampleKnowledge}
              dark={isDark}
              minimal
              saved={!!savedPreviewSlugs['BLK-06']}
              onToggleSave={() => toggleSavePreview('BLK-06')}
            />
          </div>
        );

      case 'BLK-07':
        return (
          <div className="max-w-sm">
            <EntityCard
              entity={sampleExperience}
              dark={isDark}
              compact
              minimal
              saved={!!savedPreviewSlugs['BLK-07']}
              onToggleSave={() => toggleSavePreview('BLK-07')}
            />
          </div>
        );

      case 'BLK-08':
        return (
          <Link
            to={`/topics/${sampleTopic.slug}`}
            className={`group relative block max-w-sm border p-6 transition-all hover:-translate-y-0.5 ${
              isDark
                ? 'border-white/12 bg-[#141414] text-white hover:border-[#B7F0B1]/60'
                : 'border-[#111111]/10 bg-[#FFFFFF] text-[#111111] hover:border-[#111111]/30 hover:shadow-[0_10px_24px_rgba(17,17,17,0.06)]'
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-[3px]"
              style={{ backgroundColor: sampleTopic.sdgColor }}
            />
            <div className="flex items-center justify-between mb-2 font-mono text-xs">
              <span className="inline-flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: sampleTopic.sdgColor }}
                />
                <span className="font-semibold">{sampleTopic.number}</span>
              </span>
              <span
                className={`text-[0.68rem] uppercase ${
                  isDark ? 'text-[#B7F0B1]' : 'text-[#5A5A55]'
                }`}
              >
                14 linked ↗
              </span>
            </div>
            <div className="font-editorial text-xl group-hover:underline underline-offset-4">
              {sampleTopic.name}
            </div>
            <TreeBranchList
              dark={isDark}
              className="mt-3"
              items={sampleTopic.subtopics.slice(0, 3).map((s) => ({ label: s }))}
            />
          </Link>
        );

      case 'BLK-09':
        return (
          <div
            className={`border transition-colors ${
              isDark
                ? 'border-white/12 bg-[#141414] text-white'
                : 'border-[#111111]/10 bg-[#FFFFFF] text-[#111111]'
            }`}
          >
            <div
              className={`px-4 py-2.5 border-b font-mono text-[0.66rem] font-semibold uppercase tracking-[0.12em] ${
                isDark
                  ? 'border-white/10 bg-white/[0.04] text-[#B7F0B1]'
                  : 'border-[#111111]/8 bg-[#F3F3F0] text-[#111111]'
              }`}
            >
              Latest from Openature Journal
            </div>
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x ${
                isDark ? 'divide-white/10' : 'divide-[#111111]/8'
              }`}
            >
              {JOURNAL_POSTS.slice(0, 2).map((post) => (
                <Link
                  key={post.id}
                  to={`/journal/${post.slug}`}
                  className={`group p-4 transition-colors ${
                    isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-[#F6F6F3]/75'
                  }`}
                >
                  <div
                    className={`font-mono text-[0.62rem] uppercase ${
                      isDark ? 'text-white/60' : 'text-[#5A5A55]'
                    }`}
                  >
                    <span className={isDark ? 'text-[#B7F0B1] font-semibold' : 'text-[#111111] font-semibold'}>
                      {post.category}
                    </span>{' '}
                    · {post.readTime}
                  </div>
                  <div className="mt-2 font-editorial text-base leading-snug group-hover:underline underline-offset-4">
                    {post.title}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        );

      case 'BLK-10':
        return <DatasetCoverageBanner dark={isDark} onUnlockClick={scrollToPaymentBlocks} />;

      case 'BLK-11':
        return <LockedDatabasePreviewBlock dark={isDark} onUnlockClick={scrollToPaymentBlocks} />;

      case 'BLK-12':
        return <PaymentPlansBlock dark={isDark} />;

      case 'BLK-13': {
        const activeMeta = PILLARS.find((p) => p.slug === selectedPillarPreview) || PILLARS[0];
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PILLARS.map((p) => {
                const selected = p.slug === selectedPillarPreview;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => setSelectedPillarPreview(p.slug)}
                    className={`flex items-center gap-2.5 border p-3 text-left transition-all cursor-pointer ${
                      selected
                        ? isDark
                          ? 'border-[#B7F0B1] bg-[#1D1D1D] text-white'
                          : 'border-[#111111] bg-[#FFFFFF] text-[#111111] shadow-[0_6px_16px_rgba(17,17,17,0.06)]'
                        : isDark
                        ? 'border-white/10 bg-[#141414] text-white/80 hover:border-white/30'
                        : 'border-[#111111]/10 bg-[#FFFFFF] text-[#111111] hover:border-[#111111]/30'
                    }`}
                  >
                    <PillarIcon
                      pillar={p.slug}
                      framed
                      dark={isDark}
                      accentColor={p.accentColor}
                      className="w-4 h-4"
                    />
                    <div className="min-w-0">
                      <div
                        className={`font-mono text-[0.62rem] ${
                          isDark ? 'text-white/55' : 'text-[#5A5A55]'
                        }`}
                      >
                        {p.number}
                      </div>
                      <div className="font-editorial text-sm truncate">{p.label}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div
              className={`px-3.5 py-2.5 font-mono text-[0.68rem] flex items-center justify-between gap-2 ${
                isDark ? 'bg-[#141414] text-white/75' : 'bg-[#FFFFFF] text-[#5A5A55]'
              }`}
            >
              <span>
                Selected {activeMeta.number} · {activeMeta.label}: {activeMeta.tagline}
              </span>
              <Link
                to={`/${activeMeta.slug}`}
                className={`shrink-0 underline ${isDark ? 'text-[#B7F0B1]' : 'text-[#111111]'}`}
              >
                Open ↗
              </Link>
            </div>
          </div>
        );
      }

      case 'BLK-14':
        return (
          <div
            className={`border p-5 space-y-3 transition-colors ${
              isDark
                ? 'border-white/12 bg-[#141414] text-white'
                : 'border-[#111111]/10 bg-[#FFFFFF] text-[#111111]'
            }`}
          >
            <div
              className={`font-mono text-[0.65rem] uppercase tracking-[0.1em] ${
                isDark ? 'text-white/60' : 'text-[#5A5A55]'
              }`}
            >
              Humanized Confidence Labels (Strictly 1 Per Card)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {HUMANIZED_BADGE_PREVIEW.map((item) => (
                <div
                  key={item.label}
                  className={`border p-3 space-y-2 ${
                    isDark
                      ? 'border-white/10 bg-[#1B1B1B]'
                      : 'border-[#111111]/8 bg-[#F6F6F3]/60'
                  }`}
                >
                  <div
                    className={`font-mono text-[0.6rem] uppercase ${
                      isDark ? 'text-white/55' : 'text-[#5A5A55]'
                    }`}
                  >
                    {item.label}
                  </div>
                  <EvidenceBadge
                    state={item.state}
                    isSample={item.isSample}
                    isArchived={item.isArchived}
                    invert={isDark}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case 'BLK-15':
        return (
          <div
            className={`border p-6 max-w-md transition-colors ${
              isDark
                ? 'border-white/12 bg-[#141414] text-white'
                : 'border-[#111111]/10 bg-[#FFFFFF] text-[#111111]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <PillarIcon
                pillar={isDark ? 'knowledge' : 'businesses'}
                framed
                dark={isDark}
                accentColor={isDark ? undefined : '#B7F0B1'}
                className="w-4 h-4"
              />
              <span className="font-editorial text-lg">
                Solid Light-Grey Connectors{' '}
                <span className={`font-mono text-xs ${isDark ? 'text-white/50' : 'text-[#5A5A55]'}`}>
                  / zero overlap
                </span>
              </span>
            </div>
            <TreeBranchList
              dark={isDark}
              className="mt-3"
              items={[
                { label: `${coverage.sheets[1]?.entries ?? 86} organizations`, detail: 'Suppliers & makers' },
                { label: `${coverage.sheets[2]?.entries ?? 71} activities`, detail: 'Programs & guides' },
                { label: `${coverage.totalSourceRecords} total records`, detail: 'Full SE Asia dataset' },
              ]}
            />
          </div>
        );

      case 'BLK-16':
        return (
          <div className="max-w-sm">
            <EntityCard
              entity={samplePerson}
              dark={isDark}
              saved={!!savedPreviewSlugs['BLK-16']}
              onToggleSave={() => toggleSavePreview('BLK-16')}
            />
          </div>
        );

      case 'BLK-17':
        return (
          <div className="space-y-4">
            <div
              className={`border p-5 text-sm leading-[1.8] transition-colors ${
                isDark
                  ? 'border-white/12 bg-[#141414] text-white/90'
                  : 'border-[#111111]/10 bg-[#FFFFFF] text-[#111111]/90'
              }`}
            >
              <ArticleInterlinkParagraph
                dark={isDark}
                entities={ECOSYSTEM_ENTITIES}
                text="In Northern Thailand, circular coffee supplier HILLKOFF collaborates with Northern Thailand agroforestry specialists and sanctuaries like Xindeng Mindful Peace Academy—all indexed inside our Thailand Sustainable Hospitality brief."
              />
            </div>
            <ArticleEcosystemIndex
              dark={isDark}
              compact
              title="Article Ecosystem Index (Interactive)"
              entities={sampleLinkedEntities}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F6F3] text-[#111111] overflow-x-clip">
      {/* Standalone Top Bar (Completely separate from public marketing Header) */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#111111]/12">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-8 w-8 items-center justify-center bg-[#111111] text-[#B7F0B1] font-mono text-xs font-bold shrink-0">
              OS
            </span>
            <div className="min-w-0">
              <div className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] truncate">
                Openature · Block System &amp; Monetization Blueprint
              </div>
              <div className="hidden sm:block font-mono text-[0.65rem] uppercase tracking-[0.08em] text-[#5A5A55]">
                Standalone Internal Architecture · {BLOCK_CATALOG.length} Repeatable Blocks ·{' '}
                {coverage.totalSourceRecords} Source Records
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={scrollToPaymentBlocks}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 px-3.5 bg-[#B7F0B1] hover:bg-[#111111] text-[#111111] hover:text-white font-mono text-[0.7rem] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Payment Blocks</span>
            </button>
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 px-3.5 border border-[#111111]/15 hover:border-[#111111] bg-[#FFFFFF] font-mono text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[#111111] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Site</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 md:py-16 space-y-16">
        {/* 1. Architecture Overview & Database Source Inventory */}
        <section className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] items-end">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#5A5A55]">
                <Layers className="w-3.5 h-3.5 text-[#111111]" aria-hidden="true" />
                <span>Repeatable Design System · Separate Spec Workspace</span>
              </p>
              <h1 className="mt-3 font-editorial text-3xl sm:text-5xl leading-[1.08] tracking-[-0.03em] text-[#111111]">
                Every card, block, and payment pattern—systematized for purpose.
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5A5A55]">
                Inspect every live block interactively, toggle Light and Dark surface themes
                independently per component, and keep page templates consistent across discovery,
                articles, and B2B monetization.
              </p>
            </div>

            {/* Quick System Counters */}
            <div className="grid grid-cols-3 border border-[#111111]/10 bg-[#FFFFFF] divide-x divide-[#111111]/10 font-mono">
              <div className="p-4">
                <div className="text-2xl font-bold text-[#111111] tabular-nums">
                  {BLOCK_CATALOG.length}
                </div>
                <div className="mt-0.5 text-[0.65rem] uppercase tracking-[0.08em] text-[#5A5A55]">
                  System Blocks
                </div>
              </div>
              <div className="p-4">
                <div className="text-2xl font-bold text-[#111111] tabular-nums">
                  {coverage.publicPreviewRecords}
                </div>
                <div className="mt-0.5 text-[0.65rem] uppercase tracking-[0.08em] text-[#5A5A55]">
                  Open Preview
                </div>
              </div>
              <div className="p-4 bg-[#0E0E0E] text-white">
                <div className="text-2xl font-bold text-[#B7F0B1] tabular-nums">
                  {coverage.totalSourceRecords}
                </div>
                <div className="mt-0.5 text-[0.65rem] uppercase tracking-[0.08em] text-white/60">
                  Total in Data
                </div>
              </div>
            </div>
          </div>

          {/* Live Data Source Inventory Banner */}
          <DatasetCoverageBanner onUnlockClick={scrollToPaymentBlocks} />
        </section>

        {/* 2. Categorized Repeatable Block Catalog */}
        <section aria-labelledby="catalog-heading" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#111111]/10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55]">
                System Inventory · Filter by Purpose
              </p>
              <h2 id="catalog-heading" className="mt-1.5 font-editorial text-2xl sm:text-3xl text-[#111111]">
                Catalog of Repeatable Blocks ({filteredBlocks.length})
              </h2>
            </div>

            <div role="tablist" aria-label="Filter blocks by category" className="flex flex-wrap gap-1.5">
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'all'}
                onClick={() => setActiveCategory('all')}
                className={`px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                  activeCategory === 'all'
                    ? 'bg-[#111111] text-white border-[#111111] font-semibold'
                    : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/15 hover:border-[#111111]/50'
                }`}
              >
                All ({BLOCK_CATALOG.length})
              </button>
              {BLOCK_CATEGORIES.map((cat) => {
                const count = BLOCK_CATALOG.filter((b) => b.category === cat.id).length;
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#111111] text-white border-[#111111] font-semibold'
                        : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/15 hover:border-[#111111]/50'
                    }`}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spec + Live Interactive Rendered Preview Cards with Per-Block Light/Dark Controller */}
          <div className="space-y-6">
            {filteredBlocks.map((block) => {
              const catMeta = BLOCK_CATEGORIES.find((c) => c.id === block.category);
              const activeTheme = blockThemes[block.id] || 'light';
              const isDark = activeTheme === 'dark';

              return (
                <article
                  key={block.id}
                  data-catalog-block={block.id}
                  className="border border-[#111111]/10 bg-[#FFFFFF] grid grid-cols-1 lg:grid-cols-[0.78fr_1.22fr]"
                >
                  {/* Left: Structured Purpose & Repeatability Specification */}
                  <div className="p-6 sm:p-7 border-b lg:border-b-0 lg:border-r border-[#111111]/8 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.66rem] uppercase tracking-[0.1em]">
                        <span className="bg-[#111111] text-[#B7F0B1] px-2 py-0.5 font-semibold tabular-nums">
                          {block.id}
                        </span>
                        <span className="text-[#5A5A55]">{catMeta?.label}</span>
                      </div>

                      <h3 className="mt-3 font-editorial text-2xl text-[#111111] leading-snug">
                        {block.name}
                      </h3>

                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#5A5A55]">
                        {block.purpose}
                      </p>

                      {/* How to Repeat */}
                      <div className="mt-5">
                        <div className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#111111] mb-2">
                          Where &amp; How to Repeat
                        </div>
                        <TreeBranchList items={block.repeatLocations} />
                      </div>

                      {/* Consistency Guardrails */}
                      <div className="mt-4">
                        <div className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#111111] mb-2">
                          Consistency Rules
                        </div>
                        <TreeBranchList items={block.consistencyRules} />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#111111]/8 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.65rem] text-[#5A5A55]">
                      <span>Data: {block.dataSource}</span>
                      <span className="uppercase">Default: {block.surface}</span>
                    </div>
                  </div>

                  {/* Right: Live Interactive Preview Stage with Per-Block Light/Dark Theme Switch */}
                  <div
                    className={`p-6 sm:p-8 flex flex-col justify-between min-w-0 transition-colors ${
                      isDark ? 'bg-[#090909] text-white' : 'bg-[#F6F6F3]/80 text-[#111111]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <span
                        className={`font-mono text-[0.62rem] uppercase tracking-[0.12em] ${
                          isDark ? 'text-white/55' : 'text-[#5A5A55]'
                        }`}
                      >
                        Live Interactive Preview · {isDark ? 'Dark Surface' : 'Light Surface'}
                      </span>

                      <div
                        role="group"
                        aria-label={`Surface theme switcher for ${block.name}`}
                        className={`inline-flex border p-0.5 font-mono text-[0.62rem] uppercase tracking-[0.08em] ${
                          isDark
                            ? 'border-white/15 bg-[#161616]'
                            : 'border-[#111111]/12 bg-[#FFFFFF]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setBlockTheme(block.id, 'light')}
                          aria-pressed={!isDark}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 transition-colors cursor-pointer ${
                            !isDark
                              ? 'bg-[#111111] text-white font-semibold'
                              : 'text-white/60 hover:text-white'
                          }`}
                        >
                          <Sun className="w-3 h-3" aria-hidden="true" />
                          <span>Light</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setBlockTheme(block.id, 'dark')}
                          aria-pressed={isDark}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 transition-colors cursor-pointer ${
                            isDark
                              ? 'bg-[#B7F0B1] text-[#111111] font-semibold'
                              : 'text-[#5A5A55] hover:text-[#111111]'
                          }`}
                        >
                          <Moon className="w-3 h-3" aria-hidden="true" />
                          <span>Dark</span>
                        </button>
                      </div>
                    </div>

                    <div className="my-auto">{renderBlockPreview(block, isDark)}</div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. Dedicated Full-Width Payment & Database Access Showcase */}
        <section
          id="payment-blocks"
          ref={paymentSectionRef}
          aria-labelledby="payment-blueprint-heading"
          className="pt-8 border-t border-[#111111]/10 space-y-10"
        >
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#5A5A55]">
              Monetization Architecture · Reusable Payment Blocks
            </p>
            <h2
              id="payment-blueprint-heading"
              className="mt-2 font-editorial text-3xl sm:text-4xl text-[#111111]"
            >
              How Openature Represents Database Volume &amp; Paid Access
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#5A5A55]">
              Three composable blocks designed to work together: show exact data-source coverage,
              let visitors inspect verified sample rows before gating the remaining{' '}
              {coverage.lockedFullAccessRecords} records, and present transparent access plans
              without compromising editorial independence.
            </p>
          </div>

          <LockedDatabasePreviewBlock />

          <PaymentPlansBlock />
        </section>
      </main>
    </div>
  );
};
