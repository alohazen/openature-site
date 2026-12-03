import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PillarType } from '../types/ecosystem';
import {
  CANONICAL_MANIFESTO,
  ECOSYSTEM_ENTITIES,
  JOURNAL_POSTS,
  PILLARS,
  REGIONS,
  SAMPLE_SHORTLIST_ROWS,
  TOPIC_DOMAINS,
} from '../data/ecosystemData';
import { MEDIA_ASSETS, WORKBOOK_TOTAL_ENTRIES } from '../data/openatureData';
import { EditorialImage } from '../components/EditorialImage';
import { EntityCard } from '../components/EntityCard';
import { EvidenceBadge } from '../components/EvidenceBadge';
import { PillarIcon } from '../components/PillarIcon';
import { TreeBranchList, type TreeBranchItem } from '../components/TreeBranchList';

const PILLAR_BRANCHES: Record<PillarType, TreeBranchItem[]> = {
  businesses: [
    { label: 'Circular materials', detail: 'Packaging & textiles' },
    { label: 'Regenerative food', detail: 'Coffee & organic goods' },
    { label: 'B2B suppliers', detail: 'Hospitality & sourcing' },
  ],
  people: [
    { label: 'Founders & makers', detail: 'Applied circular craft' },
    { label: 'Researchers', detail: 'Ecology & materials' },
    { label: 'Practitioners', detail: 'Regional field leaders' },
  ],
  places: [
    { label: 'Refill & craft spaces', detail: 'Zero-waste retail' },
    { label: 'Organic farms', detail: 'Regenerative agriculture' },
    { label: 'Eco-stay sanctuaries', detail: 'Low-impact hospitality' },
  ],
  communities: [
    { label: 'Local networks', detail: 'Growers & artisans' },
    { label: 'Action collectives', detail: 'Waste & watershed care' },
    { label: 'Civic alliances', detail: 'Regional collaborations' },
  ],
  experiences: [
    { label: 'Field workshops', detail: 'Hands-on learning' },
    { label: 'Farm & studio visits', detail: 'In-person immersion' },
    { label: 'Exhibitions', detail: 'Verified dates & archive' },
  ],
  knowledge: [
    { label: 'Supplier scans', detail: 'Source-linked briefs' },
    { label: 'Field guides', detail: 'Practical playbooks' },
    { label: 'Regional reports', detail: 'Southeast Asia data' },
  ],
};

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [activeRegionIdx, setActiveRegionIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const activeRegion = REGIONS[activeRegionIdx] || REGIONS[0];

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterState('submitting');
    setNewsletterMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail, interest: 'public_digest' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNewsletterState('error');
        setNewsletterMsg(data.error || 'Enter a valid email address.');
        return;
      }
      setNewsletterState('done');
      setNewsletterMsg(data.message || 'Subscribed.');
      setNewsletterEmail('');
    } catch {
      setNewsletterState('error');
      setNewsletterMsg('Unable to submit right now.');
    }
  };

  const featuredEntities = useMemo(
    () => ECOSYSTEM_ENTITIES.filter((e) => e.featured && e.pillar !== 'knowledge').slice(0, 4),
    []
  );

  const priorityTopics = useMemo(
    () => TOPIC_DOMAINS.filter((t) => t.launchPriority),
    []
  );

  const upcomingExperiences = useMemo(
    () => ECOSYSTEM_ENTITIES.filter((e) => e.pillar === 'experiences' && !e.isArchived),
    []
  );

  const researchItems = useMemo(
    () => ECOSYSTEM_ENTITIES.filter((e) => e.pillar === 'knowledge').slice(0, 4),
    []
  );

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-16 overflow-x-clip">
      {/* 1. HERO: Clean Editorial Typography Gateway (No highlight boxes, no search bar) */}
      <section className="bg-[#0E0E0E] text-[#FFFFFF]">
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px]">
          {/* Left Stage: Pure Typographic Headline + Focused Primary Actions */}
          <div className="relative min-w-0 min-h-[500px] lg:min-h-[560px] overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
            <EditorialImage
              src={activeRegion.heroImage || MEDIA_ASSETS.heroCommunity}
              alt={`${activeRegion.name} sustainable economy landscape`}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-45 transition-all duration-500"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0E0E0E] via-[#0E0E0E]/65 to-[#0E0E0E]/40"
            />

            <div className="relative z-10 max-w-3xl">
              <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#B7F0B1]">
                Openature · Discovery &amp; Sustainability Intelligence
              </p>

              <h1 className="mt-5 font-editorial text-[2.25rem] sm:text-5xl xl:text-[3.35rem] leading-[1.1] tracking-[-0.03em] text-white">
                Discover a better way
                <br />
                to live and do business.
              </h1>

              <p className="mt-5 max-w-lg text-sm sm:text-base leading-relaxed text-white/75">
                Source-linked businesses, people, places, communities, experiences, and practical
                sustainability intelligence across Southeast Asia.
              </p>
            </div>

            {/* Clean Focused Navigation Buttons */}
            <div className="relative z-10 mt-10 flex flex-wrap items-center gap-3">
              <Link
                to="/discover"
                className="inline-flex items-center gap-2 bg-[#B7F0B1] hover:bg-[#FFFFFF] text-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap"
              >
                <span>Explore Ecosystem</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/for-business"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white hover:text-[#111111] text-white border border-white/25 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap"
              >
                <span>For Business</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/manifesto"
                className="inline-flex items-center gap-1.5 px-3 py-3 font-mono text-xs uppercase tracking-[0.1em] text-white/75 hover:text-[#B7F0B1] transition-colors whitespace-nowrap"
              >
                <span>Read Manifesto</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Rail: Regional Coverage Switcher */}
          <aside
            aria-label="Regional ecosystem coverage"
            className="min-w-0 flex flex-col bg-[#0E0E0E] text-white"
          >
            <div className="border-b border-white/10 px-5 py-4 flex items-center justify-between">
              <div>
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">
                  Regional Focus
                </h2>
                <p className="mt-0.5 text-[0.72rem] text-white/55">
                  Source-linked coverage across Asia
                </p>
              </div>
              <span className="font-mono text-[0.66rem] text-[#B7F0B1] uppercase">
                SE Asia
              </span>
            </div>

            <ul className="flex-1 divide-y divide-white/10">
              {REGIONS.map((region, idx) => {
                const isActive = idx === activeRegionIdx;
                const count = ECOSYSTEM_ENTITIES.filter((e) => e.regionSlug === region.slug).length;
                return (
                  <li key={region.slug}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveRegionIdx(idx)}
                      onFocus={() => setActiveRegionIdx(idx)}
                      onClick={() => navigate(`/regions/${region.slug}`)}
                      className={`w-full flex items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#B7F0B1] text-[#111111]'
                          : 'bg-[#0E0E0E] text-white hover:bg-white/8'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono text-[0.68rem] font-semibold tabular-nums ${
                              isActive ? 'text-[#111111]/70' : 'text-[#B7F0B1]'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <span className="font-editorial text-lg leading-tight truncate">
                            {region.name}
                          </span>
                          {region.coverageStatus === 'launch_focus' && (
                            <span
                              className={`px-1.5 py-0.5 font-mono text-[0.58rem] font-bold uppercase tracking-[0.06em] ${
                                isActive
                                  ? 'bg-[#111111] text-[#B7F0B1]'
                                  : 'bg-[#B7F0B1] text-[#111111]'
                              }`}
                            >
                              Launch Focus
                            </span>
                          )}
                        </div>
                        <p
                          className={`mt-1 text-xs line-clamp-1 ${
                            isActive ? 'text-[#111111]/75' : 'text-white/50'
                          }`}
                        >
                          {region.subregions.join(' · ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 font-mono text-xs tabular-nums">
                        <span className={isActive ? 'text-[#111111]' : 'text-white/50'}>
                          {count}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-[#141414] font-mono">
              <div className="p-3.5 text-center">
                <div className="text-lg font-bold text-white tabular-nums">06</div>
                <div className="text-[0.62rem] uppercase tracking-[0.1em] text-white/50">
                  Pillars
                </div>
              </div>
              <div className="p-3.5 text-center">
                <div className="text-lg font-bold text-[#B7F0B1] tabular-nums">
                  {String(ECOSYSTEM_ENTITIES.length).padStart(2, '0')}
                </div>
                <div className="text-[0.62rem] uppercase tracking-[0.1em] text-white/50">
                  Records
                </div>
              </div>
              <div className="p-3.5 text-center">
                <div className="text-lg font-bold text-[#9AB2FF] tabular-nums">10</div>
                <div className="text-[0.62rem] uppercase tracking-[0.1em] text-white/50">
                  Topics
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 2. SIX ECOSYSTEM PILLARS: Icon Header + Tree-Branch Enumeration Cards */}
      <section className="bg-[#FFFFFF] border-b border-[#111111]/10">
        <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55] mb-2">
                Connected Architecture · Six Core Pillars
              </p>
              <h2 className="font-editorial text-balance text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.08] text-[#111111]">
                One connected database across six entry points.
              </h2>
            </div>
            <Link
              to="/discover"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] hover:underline underline-offset-4"
            >
              <span>Browse full index</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PILLARS.map((pillar) => {
              const count = ECOSYSTEM_ENTITIES.filter((e) => e.pillar === pillar.slug).length;
              return (
                <Link
                  key={pillar.slug}
                  to={`/${pillar.slug}`}
                  className="group flex flex-col justify-between border border-[#111111]/10 hover:border-[#111111]/35 bg-[#F6F6F3]/60 hover:bg-[#FFFFFF] p-6 transition-all"
                >
                  <div>
                    {/* Parent Node: Circular Pillar Icon + Bold Title + Muted Count */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <PillarIcon
                          pillar={pillar.slug}
                          framed
                          accentColor={pillar.accentColor}
                          className="w-4 h-4"
                        />
                        <div className="flex flex-wrap items-baseline gap-x-2 min-w-0">
                          <h3 className="font-editorial text-xl text-[#111111] group-hover:underline underline-offset-4">
                            {pillar.label}
                          </h3>
                          <span className="font-mono text-[0.7rem] text-[#5A5A55] tabular-nums">
                            / {count} indexed
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 text-[#5A5A55] group-hover:text-[#111111] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                        aria-hidden="true"
                      />
                    </div>

                    {/* Indented Tree-Branch Enumeration */}
                    <TreeBranchList
                      items={PILLAR_BRANCHES[pillar.slug]}
                      className="mt-3"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURED ECOSYSTEM PROFILES & JOURNAL STORIES (Minimal Cards) */}
      <section className="bg-[#F6F6F3] border-b border-[#111111]/10">
        <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55] mb-2">
                Curated Selection · Zero Paid Placement
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
                Featured Profiles &amp; Field Stories
              </h2>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/discover"
                className="inline-flex items-center gap-1.5 bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
              >
                <span>Discover All</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/journal"
                className="inline-flex items-center gap-1.5 bg-[#FFFFFF] hover:bg-[#111111] text-[#111111] hover:text-white border border-[#111111]/15 hover:border-[#111111] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
              >
                <span>Read Journal</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredEntities.map((entity) => (
              <EntityCard key={entity.id} entity={entity} minimal />
            ))}
          </div>

          {/* Minimal Journal Strip (Titles + Metadata only; full stories inside) */}
          <div className="mt-10 border border-[#111111]/12 bg-[#FFFFFF]">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#111111]/10 bg-[#F3F3F0]">
              <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                Latest from Openature Journal
              </span>
              <Link
                to="/journal"
                className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-[#111111] hover:underline inline-flex items-center gap-1"
              >
                <span>All stories ({JOURNAL_POSTS.length})</span>
                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#111111]/10">
              {JOURNAL_POSTS.slice(0, 3).map((post) => (
                <Link
                  key={post.id}
                  to={`/journal/${post.slug}`}
                  className="group p-5 hover:bg-[#F6F6F3] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.08em] text-[#5A5A55]">
                      <span className="text-[#111111] font-semibold">{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{post.publishedDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="mt-2.5 font-editorial text-lg leading-snug text-[#111111] group-hover:underline underline-offset-4">
                      {post.title}
                    </h3>
                  </div>
                  <div className="mt-4 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-[#111111] inline-flex items-center gap-1">
                    <span>Read story</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. EXPLORE BY TOPIC: Tree-Branch Subtopic Enumeration */}
      <section className="bg-[#FFFFFF] border-b border-[#111111]/10">
        <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55] mb-2">
                Controlled Topic Taxonomy · EN / TH / VI Aliases
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
                Explore by Priority Theme
              </h2>
            </div>
            <Link
              to="/topics"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] hover:underline underline-offset-4"
            >
              <span>View all 10 topic domains</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {priorityTopics.map((topic) => {
              const count = ECOSYSTEM_ENTITIES.filter((e) => e.topicSlugs.includes(topic.slug)).length;
              const branchItems: TreeBranchItem[] = topic.subtopics.slice(0, 3).map((sub) => ({
                label: sub,
              }));
              return (
                <Link
                  key={topic.slug}
                  to={`/topics/${topic.slug}`}
                  className="group relative flex flex-col justify-between border border-[#111111]/10 hover:border-[#111111]/35 bg-[#FFFFFF] hover:bg-[#F6F6F3]/70 p-6 transition-all"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-[3px]"
                    style={{ backgroundColor: topic.sdgColor }}
                  />
                  <div>
                    <div className="flex items-center justify-between pt-0.5 mb-2 font-mono text-xs">
                      <span className="inline-flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: topic.sdgColor }}
                        />
                        <span className="font-semibold tabular-nums text-[#111111]">
                          {topic.number}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[0.68rem] uppercase text-[#5A5A55] group-hover:text-[#111111] tabular-nums">
                        {count} linked
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </span>
                    </div>

                    <h3 className="font-editorial text-xl text-[#111111] group-hover:underline underline-offset-4">
                      {topic.name}
                    </h3>

                    <TreeBranchList items={branchItems} className="mt-3" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FROM OUR RESEARCH (Carbon Ink Dark Band — Minimal Knowledge Cards) */}
      <section className="bg-[#0E0E0E] text-[#FFFFFF]">
        <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#B7F0B1] mb-2">
                Knowledge Library · Reports, Collections &amp; Guides
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-white">
                From Our Research
              </h2>
            </div>
            <Link
              to="/knowledge"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#B7F0B1] hover:underline underline-offset-4"
            >
              <span>Open Knowledge Library ({researchItems.length})</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {researchItems.map((item) => (
              <EntityCard key={item.id} entity={item} dark minimal />
            ))}
          </div>
        </div>
      </section>

      {/* 6. UPCOMING EXPERIENCES & REGIONAL GATEWAY */}
      <section className="bg-[#F6F6F3] border-b border-[#111111]/10">
        <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Ongoing & Sample Experiences */}
            <div>
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55] mb-1.5">
                    Participate in Person
                  </p>
                  <h2 className="font-editorial text-3xl text-[#111111]">
                    Ongoing &amp; Sample Experiences
                  </h2>
                </div>
                <Link
                  to="/experiences"
                  className="font-mono text-xs uppercase tracking-[0.08em] text-[#111111] hover:underline inline-flex items-center gap-1"
                >
                  <span>All experiences</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {upcomingExperiences.map((exp) => (
                  <EntityCard key={exp.id} entity={exp} compact minimal />
                ))}
              </div>
              <p className="mt-3 text-xs text-[#5A5A55]">
                Past exhibitions remain in the{' '}
                <Link to="/experiences?archive=1" className="text-[#111111] underline underline-offset-4">
                  archived experiences view
                </Link>
                .
              </p>
            </div>

            {/* Explore by Place / Region */}
            <div className="border border-[#111111]/12 bg-[#FFFFFF] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55] mb-2">
                  Explore by Place
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#111111]">
                  Thailand &amp; Southeast Asia
                </h2>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {REGIONS.map((region) => (
                    <Link
                      key={region.slug}
                      to={`/regions/${region.slug}`}
                      className="group flex flex-col justify-between bg-[#F6F6F3] hover:bg-[#B7F0B1] border border-[#111111]/10 hover:border-[#111111]/35 p-4 transition-colors"
                    >
                      <div className="flex items-center justify-between font-mono text-[0.65rem] uppercase text-[#5A5A55] group-hover:text-[#111111]">
                        <span>
                          {region.coverageStatus === 'launch_focus'
                            ? 'Launch Focus'
                            : region.coverageStatus === 'active_research'
                            ? 'Active Research'
                            : 'Early Coverage'}
                        </span>
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </div>
                      <div className="mt-3">
                        <div className="font-editorial text-lg text-[#111111]">{region.name}</div>
                        <div className="text-xs text-[#5A5A55] group-hover:text-[#111111]/80">
                          {region.localName}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FOR BUSINESS: B2B Research Proposition & Minimal Sample Shortlist */}
      <section className="bg-[#FFFFFF] border-b border-[#111111]/10">
        <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] items-start">
            <div>
              <span className="inline-block bg-[#9AB2FF]/40 text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
                Openature Research · For Business
              </span>
              <h2 className="mt-4 font-editorial text-balance text-3xl sm:text-4xl leading-[1.08] text-[#111111]">
                Verified regional suppliers—without months of cold research.
              </h2>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="border border-[#111111]/10 bg-[#F6F6F3]/80 p-4">
                  <div className="font-mono text-[0.66rem] uppercase tracking-[0.1em] text-[#5A5A55]">
                    Pilot Scope
                  </div>
                  <div className="mt-1 font-editorial text-base text-[#111111]">
                    Thailand Supplier Scan
                  </div>
                  <TreeBranchList
                    className="mt-2.5"
                    items={[
                      { label: '$250–$2,000', detail: 'Pilot range' },
                      { label: 'Hospitality & ESG', detail: 'Primary wedge' },
                    ]}
                  />
                </div>
                <div className="border border-[#111111]/10 bg-[#F6F6F3]/80 p-4">
                  <div className="font-mono text-[0.66rem] uppercase tracking-[0.1em] text-[#5A5A55]">
                    Deliverable
                  </div>
                  <div className="mt-1 font-editorial text-base text-[#111111]">
                    Human-Reviewed Brief
                  </div>
                  <TreeBranchList
                    className="mt-2.5"
                    items={[
                      { label: 'CSV + PDF brief', detail: 'Source-linked' },
                      { label: 'Fit & open checks', detail: 'Explicit gaps' },
                    ]}
                  />
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/for-business/research"
                  className="inline-flex items-center gap-2 bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
                >
                  <span>Request Custom Research</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/for-business"
                  className="inline-flex items-center gap-1.5 border border-[#111111]/20 hover:border-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] hover:bg-[#F6F6F3] transition-colors"
                >
                  <span>Full B2B Overview</span>
                </Link>
              </div>
            </div>

            {/* Clean Sample Shortlist Preview with Data Source Count & Unlock CTA */}
            <div className="border border-[#111111]/12 bg-[#F6F6F3]">
              <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-[#111111] text-white">
                <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.12em]">
                  Database Preview · {ECOSYSTEM_ENTITIES.length} Open / {WORKBOOK_TOTAL_ENTRIES} Indexed
                </span>
                <span className="bg-[#B7F0B1] text-[#111111] px-2 py-0.5 font-mono text-[0.62rem] font-bold uppercase tabular-nums">
                  {WORKBOOK_TOTAL_ENTRIES - ECOSYSTEM_ENTITIES.length} Full-Access
                </span>
              </div>
              <div className="divide-y divide-[#111111]/10 bg-[#FFFFFF]">
                {SAMPLE_SHORTLIST_ROWS.slice(0, 3).map((row) => (
                  <div key={row.supplierName} className="p-4 sm:p-5 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-editorial text-base text-[#111111]">
                          {row.supplierName}
                        </span>
                        <span className="ml-2 font-mono text-[0.68rem] text-[#5A5A55]">
                          {row.location}
                        </span>
                      </div>
                      <EvidenceBadge state={row.evidenceState} />
                    </div>
                    <p className="text-xs text-[#5A5A55] line-clamp-1">{row.whatTheyOffer}</p>
                  </div>
                ))}
              </div>
              <div className="px-5 py-3 border-t border-[#111111]/10 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.68rem] uppercase text-[#5A5A55]">
                <span>Full CSV / JSON database access available</span>
                <Link to="/for-business" className="text-[#111111] font-semibold hover:underline">
                  Unlock all {WORKBOOK_TOTAL_ENTRIES} records ↗
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. MANIFESTO EXCERPT WITH EDITORIAL INK PLATE */}
      <section className="bg-[#F6F6F3] border-b border-[#111111]/10">
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="border-b lg:border-b-0 lg:border-r border-[#111111]/10 bg-[#FFFFFF] p-6 sm:p-10 flex flex-col justify-between">
            <div className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#5A5A55]">
              <span>Foundational Artifact</span>
              <span className="bg-[#B7F0B1] text-[#111111] px-2 py-0.5 font-semibold">
                Manifesto
              </span>
            </div>
            <div className="my-6 aspect-[16/9] overflow-hidden bg-[#F6F6F3]">
              <EditorialImage
                src={MEDIA_ASSETS.inkSpread}
                alt="Editorial botanical ink drawing representing interconnected living systems"
                className="h-full w-full object-cover"
              />
            </div>
            <p className="font-mono text-xs text-[#5A5A55]">{CANONICAL_MANIFESTO.signOff}</p>
          </div>

          <div className="bg-[#FFFFFF] p-6 sm:p-10 lg:p-14 flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55]">
                Openature Manifesto
              </p>
              <h2 className="mt-3 font-editorial text-3xl sm:text-4xl leading-tight text-[#111111]">
                {CANONICAL_MANIFESTO.title}
              </h2>
              <p className="mt-5 text-base font-medium text-[#111111]">
                {CANONICAL_MANIFESTO.paragraphs[0]}
              </p>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5A5A55] max-w-prose">
                {CANONICAL_MANIFESTO.paragraphs[4]}
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#111111]/10 flex flex-wrap items-center justify-between gap-4">
              <Link
                to="/manifesto"
                className="inline-flex items-center gap-2 bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
              >
                <span>Read the Full Manifesto</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/methodology"
                className="font-mono text-xs uppercase tracking-[0.08em] text-[#5A5A55] hover:text-[#111111] underline underline-offset-4"
              >
                Methodology &amp; Sources
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. NEWSLETTER & COMMUNITY CONTRIBUTION SPLIT */}
      <section className="bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-2">
          {/* Left: Botanical Mint Contribution Block */}
          <div className="bg-[#B7F0B1] text-[#111111] p-8 sm:p-12 lg:p-14 flex flex-col justify-between gap-6">
            <div>
              <span className="inline-block bg-[#111111] text-[#FFFFFF] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em]">
                Open Contribution
              </span>
              <h2 className="mt-4 font-editorial text-3xl sm:text-4xl leading-[1.08] text-[#111111]">
                Nominate a business, place, community, or correction.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#111111]/80">
                Submissions enter our private review queue until primary sources are verified.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/submit"
                className="inline-flex items-center gap-2 bg-[#111111] hover:bg-[#FFFFFF] text-[#FFFFFF] hover:text-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
              >
                <span>Submit an Entry</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/methodology"
                className="inline-flex items-center gap-1.5 border border-[#111111]/30 hover:border-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#111111] hover:text-white transition-colors"
              >
                <span>Evidence Policy</span>
              </Link>
            </div>
          </div>

          {/* Right: Crisp Newsletter Dispatch Signup */}
          <div className="bg-[#F6F6F3] p-8 sm:p-12 lg:p-14 flex flex-col justify-between gap-6">
            <div>
              <span className="inline-block bg-[#9AB2FF] text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em]">
                Openature Dispatch
              </span>
              <h2 className="mt-4 font-editorial text-3xl sm:text-4xl leading-[1.08] text-[#111111]">
                Regional discoveries, field stories &amp; research notes.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#5A5A55]">
                Curated Southeast Asia ecosystem updates and public research samples.
              </p>
            </div>

            <form onSubmit={handleNewsletter} className="space-y-2.5 max-w-lg">
              <div className="flex flex-col sm:flex-row border border-[#111111]/20 bg-[#FFFFFF]">
                <label htmlFor="home-newsletter-input" className="sr-only">
                  Email address for Openature Dispatch
                </label>
                <input
                  id="home-newsletter-input"
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  className="flex-1 bg-transparent px-4 py-3 text-sm text-[#111111] placeholder:text-[#5A5A55] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={newsletterState === 'submitting'}
                  className="bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {newsletterState === 'submitting' ? 'Subscribing...' : 'Subscribe'}
                </button>
              </div>
              {newsletterMsg && (
                <p
                  className={`text-xs font-medium ${
                    newsletterState === 'error' ? 'text-[#B91C1C]' : 'text-[#111111]'
                  }`}
                >
                  {newsletterMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

