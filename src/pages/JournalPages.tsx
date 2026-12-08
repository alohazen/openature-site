import React from 'react';
import { MarkdownBody } from '../components/MarkdownBody';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ExternalLink } from 'lucide-react';
import { ECOSYSTEM_ENTITIES, JOURNAL_POSTS, TOPIC_DOMAINS } from '../data/ecosystemData';
import { getEntityCanonicalPath } from '../lib/ecosystem';
import { EditorialImage } from '../components/EditorialImage';
import {
  ArticleEcosystemIndex,
  ArticleInterlinkParagraph,
} from '../components/ArticleInterlinkText';
import { PillarIcon } from '../components/PillarIcon';

export const JournalIndexPage: React.FC = () => {
  const [lead, ...rest] = JOURNAL_POSTS;

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 space-y-12">
        <header className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end border-b border-[#111111]/12 pb-10">
          <div>
            <span className="inline-block bg-[#111111] text-[#B7F0B1] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
              Openature Journal · Editorial Publication
            </span>
            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.04]">
              Field Stories, Interviews &amp; Research Notes
            </h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5A5A55]">
              Chronological editorial reporting examining what works, what does not, and where
              evidence is still emerging. Looking for reports, field guides, or research
              collections? Visit the{' '}
              <Link to="/knowledge" className="text-[#111111] underline underline-offset-4 font-medium">
                Knowledge Library
              </Link>
              .
            </p>
          </div>
          <div className="lg:text-right font-mono text-xs text-[#5A5A55]">
            No sponsored rankings · Interlinked with live ecosystem profiles
          </div>
        </header>

        {/* Lead Feature */}
        {lead && (
          <Link
            to={`/journal/${lead.slug}`}
            className="group grid gap-0 lg:grid-cols-[1.15fr_0.85fr] border border-[#111111]/10 bg-[#FFFFFF] hover:border-[#111111]/30 hover:shadow-[0_12px_30px_rgba(17,17,17,0.06)] transition-all"
          >
            <div className="aspect-[16/10] lg:aspect-auto overflow-hidden bg-[#ECECE7]">
              <EditorialImage
                src={lead.image}
                alt={lead.imageCaption}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-[#5A5A55]">
                  <span className="bg-[#B7F0B1] text-[#111111] px-2 py-0.5 font-semibold">
                    {lead.category}
                  </span>
                  <span className="tabular-nums">{lead.publishedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lead.readTime}</span>
                </div>
                <h2 className="mt-4 font-editorial text-2xl sm:text-3xl leading-snug text-[#111111] group-hover:underline underline-offset-4">
                  {lead.title}
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5A5A55]">
                  {lead.deck}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#111111]/8 flex items-center justify-between font-mono text-xs uppercase text-[#111111]">
                <span>By {lead.author}</span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  Read Essay <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </Link>
        )}

        {/* Secondary Stories */}
        <div className="grid gap-5 md:grid-cols-3">
          {rest.map((post) => (
            <Link
              key={post.id}
              to={`/journal/${post.slug}`}
              className="group flex flex-col justify-between border border-[#111111]/10 bg-[#FFFFFF] hover:border-[#111111]/30 hover:shadow-[0_10px_24px_rgba(17,17,17,0.06)] transition-all p-5"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-[#ECECE7] mb-4">
                  <EditorialImage
                    src={post.image}
                    alt={post.imageCaption}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center gap-2 font-mono text-[0.66rem] uppercase text-[#5A5A55]">
                  <span className="text-[#111111] font-semibold">{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{post.publishedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="mt-2.5 font-editorial text-xl leading-snug text-[#111111] group-hover:underline underline-offset-4">
                  {post.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#5A5A55] line-clamp-3">
                  {post.deck}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#111111]/8 flex items-center justify-between font-mono text-[0.68rem] uppercase text-[#111111]">
                <span>{post.author}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export const JournalDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = JOURNAL_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="bg-[#F6F6F3] text-[#111111] pt-28 pb-24 text-center px-6">
        <h1 className="font-editorial text-3xl">Article not found.</h1>
        <Link to="/journal" className="mt-4 inline-block font-mono text-xs underline">
          Back to Journal
        </Link>
      </div>
    );
  }

  const relatedEntities = post.relatedEntitySlugs
    .map((ref) => ECOSYSTEM_ENTITIES.find((e) => e.slug === ref.slug))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <article className="mx-auto max-w-[1140px] px-6 md:px-10 space-y-10">
        <header className="space-y-5 pb-4">
          <Link
            to="/journal"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] text-[#5A5A55] hover:text-[#111111]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Openature Journal</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.08em] text-[#5A5A55]">
            <span className="bg-[#B7F0B1] text-[#111111] px-2 py-0.5 font-semibold">
              {post.category}
            </span>
            <span>Published {post.publishedDate}</span>
            <span aria-hidden="true">·</span>
            <span>Updated {post.updatedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
          </div>

          <h1 className="font-editorial text-balance text-3xl sm:text-5xl leading-[1.08] text-[#111111]">
            {post.title}
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-[#5A5A55] max-w-3xl">
            {post.deck}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 font-mono text-xs text-[#5A5A55]">
            <span>By {post.author}</span>
            <div className="flex flex-wrap gap-3">
              {post.topicSlugs.map((ts) => {
                const t = TOPIC_DOMAINS.find((d) => d.slug === ts);
                return (
                  t && (
                    <Link
                      key={t.slug}
                      to={`/topics/${t.slug}`}
                      className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-[#111111]"
                    >
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: t.sdgColor }}
                      />
                      <span>{t.shortName}</span>
                    </Link>
                  )
                );
              })}
            </div>
          </div>
        </header>

        <figure className="bg-[#FFFFFF] p-3">
          <div className="aspect-[16/8] overflow-hidden bg-[#ECECE7]">
            <EditorialImage
              src={post.image}
              alt={post.imageCaption}
              className="h-full w-full object-cover"
            />
          </div>
          <figcaption className="mt-2 font-mono text-[0.7rem] text-[#5A5A55]">
            {post.imageCaption}
          </figcaption>
        </figure>

        {/* Asymmetric Reading Grid: Wikipedia-Style Interlinked Prose + Margin Index & Sources */}
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] items-start">
          <div className="space-y-6 text-base leading-[1.8] text-[#111111]/90 max-w-prose">
            {post.bodyMarkdown ? (
              <MarkdownBody markdown={post.bodyMarkdown} />
            ) : (
              post.bodyParagraphs.map((para, idx) => (
                <ArticleInterlinkParagraph
                  key={idx}
                  text={para}
                  entities={ECOSYSTEM_ENTITIES}
                />
              ))
            )}

            <div className="mt-8 bg-[#FFFFFF] p-5 text-xs text-[#5A5A55]">
              <strong className="font-mono uppercase text-[#111111] mr-2">Disclosure:</strong>
              {post.disclosure}
            </div>
          </div>

          <aside className="space-y-6">
            {relatedEntities.length > 0 && (
              <div className="bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#111111]">
                  Quick Ecosystem Links
                </h2>
                <ul className="space-y-3">
                  {relatedEntities.map(
                    (ent) =>
                      ent && (
                        <li key={ent.id}>
                          <Link
                            to={getEntityCanonicalPath(ent.pillar, ent.slug)}
                            className="group flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="inline-flex items-center gap-1.5 font-mono text-[0.64rem] uppercase text-[#5A5A55]">
                                <PillarIcon pillar={ent.pillar} className="w-3 h-3 text-[#111111]" />
                                <span>{ent.pillar}</span>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">{ent.locality}</span>
                              </div>
                              <div className="font-editorial text-base text-[#111111] group-hover:underline underline-offset-4">
                                {ent.name}
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0 mt-1" aria-hidden="true" />
                          </Link>
                        </li>
                      )
                  )}
                </ul>
              </div>
            )}

            <div className="bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#111111]">
                Cited Sources
              </h2>
              <ul className="space-y-3 text-xs">
                {post.sources.map((src, idx) => (
                  <li key={idx}>
                    {src.url ? (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[#111111] underline inline-flex items-center gap-1"
                      >
                        <span>{src.title}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-medium text-[#111111]">{src.title}</span>
                    )}
                    <div className="font-mono text-[0.65rem] text-[#5A5A55]">
                      {src.publisher} · Accessed {src.accessedDate}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Wikipedia-Style Bottom Ecosystem Index Grouped by Pillar */}
        <ArticleEcosystemIndex entities={relatedEntities} />
      </article>
    </div>
  );
};
