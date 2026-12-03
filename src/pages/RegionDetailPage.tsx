import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { ECOSYSTEM_ENTITIES, JOURNAL_POSTS, PILLARS, REGIONS } from '../data/ecosystemData';
import type { BookmarkItem } from '../types/domain';
import { EntityCard } from '../components/EntityCard';
import { EditorialImage } from '../components/EditorialImage';

interface RegionDetailPageProps {
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const RegionDetailPage: React.FC<RegionDetailPageProps> = ({
  isBookmarked,
  toggleBookmark,
}) => {
  const { slug } = useParams<{ slug: string }>();
  const region = REGIONS.find((r) => r.slug === slug);

  if (!region) {
    return (
      <div className="bg-[#F6F6F3] text-[#111111] pt-28 pb-24 text-center px-6">
        <h1 className="font-editorial text-3xl">Regional ecosystem page not found.</h1>
        <Link to="/discover" className="mt-4 inline-block font-mono text-xs underline">
          Explore all regions
        </Link>
      </div>
    );
  }

  const entities = ECOSYSTEM_ENTITIES.filter((e) => e.regionSlug === region.slug);
  const stories = JOURNAL_POSTS.filter((p) => p.regionSlug === region.slug);

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 space-y-12">
        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] border-b border-[#111111] pb-12 items-start">
          <div>
            <Link
              to="/discover"
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] text-[#5A5A55] hover:text-[#111111]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Regions &amp; Discover</span>
            </Link>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.12em]">
              <span
                className={`px-2 py-0.5 font-semibold ${
                  region.coverageStatus === 'launch_focus'
                    ? 'bg-[#B7F0B1] text-[#111111]'
                    : region.coverageStatus === 'active_research'
                    ? 'bg-[#9AB2FF] text-[#111111]'
                    : 'bg-[#ECECE7] text-[#111111]'
                }`}
              >
                {region.coverageStatus === 'launch_focus'
                  ? 'Launch Focus'
                  : region.coverageStatus === 'active_research'
                  ? 'Active Research'
                  : 'Early Coverage'}
              </span>
              <span className="text-[#5A5A55] tabular-nums">Updated {region.lastUpdated}</span>
            </div>

            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.04]">
              {region.name} <span className="text-[#5A5A55] font-normal">({region.localName})</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#5A5A55] max-w-2xl">
              {region.ecosystemBrief}
            </p>

            <div className="mt-6 border border-[#111111] bg-[#FFFFFF] p-5 space-y-2.5">
              <h2 className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55]">
                Key Regional Research &amp; Sourcing Focus
              </h2>
              <ul className="space-y-2 text-sm text-[#111111]">
                {region.keyOpportunities.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 bg-[#111111] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/for-business/research"
                className="inline-flex items-center gap-2 bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] border border-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
              >
                <span>Request {region.name} Research</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/submit"
                className="inline-flex items-center gap-1.5 border border-[#111111] bg-[#FFFFFF] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#ECECE7] transition-colors"
              >
                <span>Nominate a {region.name} Record</span>
              </Link>
            </div>
          </div>

          <div className="border border-[#111111] bg-[#FFFFFF] p-3">
            <div className="aspect-[16/10] overflow-hidden bg-[#ECECE7]">
              <EditorialImage
                src={region.heroImage}
                alt={`${region.name} regional sustainability ecosystem`}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.68rem] text-[#5A5A55]">
              <span>Subregions: {region.subregions.join(' · ')}</span>
              <span className="tabular-nums font-semibold text-[#111111]">
                {entities.length} records
              </span>
            </div>
          </div>
        </section>

        {/* Pillar Breakdown */}
        <section>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-t border-l border-[#111111] bg-[#FFFFFF] mb-10">
            {PILLARS.map((p) => {
              const count = entities.filter((e) => e.pillar === p.slug).length;
              return (
                <Link
                  key={p.slug}
                  to={`/${p.slug}?region=${region.slug}`}
                  className="border-r border-b border-[#111111] p-4 hover:bg-[#B7F0B1] transition-colors"
                >
                  <div className="font-mono text-2xl font-bold tabular-nums text-[#111111]">
                    {String(count).padStart(2, '0')}
                  </div>
                  <div className="mt-1 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-[#5A5A55]">
                    {p.label}
                  </div>
                </Link>
              );
            })}
          </div>

          <h2 className="font-editorial text-2xl sm:text-3xl mb-6">
            Indexed Records in {region.name}
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {entities.map((entity) => (
              <EntityCard
                key={entity.id}
                entity={entity}
                saved={isBookmarked(entity.pillar, entity.slug)}
                onToggleSave={() =>
                  toggleBookmark({
                    type: entity.pillar,
                    slug: entity.slug,
                    title: entity.name,
                    subtitle: `${entity.entitySubtype} · ${entity.locality}`,
                  })
                }
              />
            ))}
          </div>
        </section>

        {stories.length > 0 && (
          <section className="border-t border-[#111111] pt-10">
            <h2 className="font-editorial text-2xl mb-6">
              Journal Reporting from {region.name}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {stories.map((post) => (
                <Link
                  key={post.id}
                  to={`/journal/${post.slug}`}
                  className="border border-[#111111] bg-[#FFFFFF] p-6 hover:shadow-[4px_4px_0px_#111111] transition-all"
                >
                  <div className="font-mono text-[0.68rem] uppercase text-[#5A5A55]">
                    {post.category} · {post.publishedDate} · {post.readTime}
                  </div>
                  <h3 className="mt-2 font-editorial text-xl text-[#111111]">{post.title}</h3>
                  <p className="mt-2 text-sm text-[#5A5A55]">{post.deck}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
