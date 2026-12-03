import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { ECOSYSTEM_ENTITIES, JOURNAL_POSTS, TOPIC_DOMAINS } from '../data/ecosystemData';
import type { BookmarkItem } from '../types/domain';
import { EntityCard } from '../components/EntityCard';

export const TopicsIndexPage: React.FC = () => {
  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 space-y-12">
        <header className="border-b border-[#111111] pb-10 max-w-3xl">
          <span className="inline-block bg-[#9AB2FF]/45 text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
            Controlled Taxonomy · 10 Domains
          </span>
          <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.04]">
            Topics Across the Ecosystem
          </h1>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5A5A55]">
            Topics form a second discovery axis across all six pillars. Each domain uses controlled
            terms with English, Thai, and Vietnamese aliases—synonyms are mapped rather than
            duplicated. Launch focus domains are marked clearly.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[#111111] bg-[#FFFFFF]">
          {TOPIC_DOMAINS.map((topic) => {
            const linkedCount = ECOSYSTEM_ENTITIES.filter((e) =>
              e.topicSlugs.includes(topic.slug)
            ).length;
            return (
              <Link
                key={topic.slug}
                to={`/topics/${topic.slug}`}
                className="group relative flex flex-col justify-between border-r border-b border-[#111111] p-6 sm:p-8 hover:bg-[#F6F6F3] transition-colors"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1.5"
                  style={{ backgroundColor: topic.sdgColor }}
                />

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold tabular-nums" style={{ color: topic.sdgColor }}>
                        {topic.number}
                      </span>
                      {topic.launchPriority && (
                        <span className="bg-[#B7F0B1] text-[#111111] px-1.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em]">
                          Launch Focus
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[0.7rem] uppercase text-[#5A5A55] group-hover:text-[#111111] tabular-nums">
                      {linkedCount} linked
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>

                  <h2 className="mt-3 font-editorial text-2xl sm:text-3xl text-[#111111] group-hover:underline underline-offset-4">
                    {topic.name}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5A5A55]">{topic.definition}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {topic.subtopics.map((sub) => (
                      <span
                        key={sub}
                        className="nts-tag text-[#111111]/75 border-[#111111]/20 bg-[#F6F6F3]"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                {(topic.aliases.th || topic.aliases.vi) && (
                  <div className="mt-5 pt-3 border-t border-[#111111]/12 font-mono text-[0.68rem] text-[#5A5A55] space-y-1">
                    {topic.aliases.th && <div>TH: {topic.aliases.th.join(' · ')}</div>}
                    {topic.aliases.vi && <div>VI: {topic.aliases.vi.join(' · ')}</div>}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface TopicDetailPageProps {
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const TopicDetailPage: React.FC<TopicDetailPageProps> = ({
  isBookmarked,
  toggleBookmark,
}) => {
  const { slug } = useParams<{ slug: string }>();
  const topic = TOPIC_DOMAINS.find((t) => t.slug === slug);

  if (!topic) {
    return (
      <div className="bg-[#F6F6F3] text-[#111111] pt-28 pb-24 text-center px-6">
        <h1 className="font-editorial text-3xl">Topic not found.</h1>
        <Link to="/topics" className="mt-4 inline-block font-mono text-xs underline">
          Return to all topics
        </Link>
      </div>
    );
  }

  const entities = ECOSYSTEM_ENTITIES.filter((e) => e.topicSlugs.includes(topic.slug));
  const stories = JOURNAL_POSTS.filter((p) => p.topicSlugs.includes(topic.slug));

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 space-y-12">
        <div className="border-b border-[#111111] pb-10">
          <Link
            to="/topics"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] text-[#5A5A55] hover:text-[#111111]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All 10 Topic Domains</span>
          </Link>

          <div className="mt-5 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0"
              style={{ backgroundColor: topic.sdgColor }}
            />
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55]">
              Topic Domain {topic.number}
            </span>
            {topic.launchPriority && (
              <span className="bg-[#B7F0B1] text-[#111111] px-2 py-0.5 font-mono text-[0.64rem] font-bold uppercase">
                Launch Focus
              </span>
            )}
          </div>

          <h1 className="mt-3 font-editorial text-4xl sm:text-5xl text-[#111111]">{topic.name}</h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#5A5A55]">
            {topic.definition}
          </p>

          <div className="mt-6 grid gap-4 lg:grid-cols-2 border border-[#111111] bg-[#FFFFFF] p-6">
            <div>
              <h2 className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55]">
                Regional Insight
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#111111]">{topic.editorialInsight}</p>
            </div>
            <div className="lg:border-l lg:border-[#111111]/15 lg:pl-6 space-y-2">
              <h2 className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55]">
                Controlled Subtopics &amp; Multilingual Aliases
              </h2>
              <p className="text-xs text-[#111111]">{topic.subtopics.join(' · ')}</p>
              {topic.aliases.th && (
                <p className="font-mono text-[0.68rem] text-[#5A5A55]">
                  TH: {topic.aliases.th.join(' · ')}
                </p>
              )}
              {topic.aliases.vi && (
                <p className="font-mono text-[0.68rem] text-[#5A5A55]">
                  VI: {topic.aliases.vi.join(' · ')}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Connected Entities Across Pillars */}
        <section>
          <div className="flex items-baseline justify-between border-b border-[#111111]/20 pb-3 mb-6">
            <h2 className="font-editorial text-2xl sm:text-3xl">
              Related Ecosystem Records ({entities.length})
            </h2>
            <Link
              to="/for-business/research"
              className="font-mono text-xs uppercase tracking-[0.08em] text-[#111111] underline underline-offset-4"
            >
              Commission research on {topic.shortName} ↗
            </Link>
          </div>
          {entities.length === 0 ? (
            <p className="text-sm text-[#5A5A55]">
              Coverage for this topic is currently in research staging. Nominate a verified record
              to expand this domain.
            </p>
          ) : (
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
          )}
        </section>

        {stories.length > 0 && (
          <section>
            <h2 className="font-editorial text-2xl border-b border-[#111111]/20 pb-3 mb-6">
              Related Journal Stories
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {stories.map((post) => (
                <Link
                  key={post.id}
                  to={`/journal/${post.slug}`}
                  className="border border-[#111111] bg-[#FFFFFF] p-6 hover:bg-[#F6F6F3] transition-colors"
                >
                  <div className="font-mono text-[0.68rem] uppercase text-[#5A5A55]">
                    {post.category} · {post.publishedDate}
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
