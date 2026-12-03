import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CANONICAL_MANIFESTO } from '../data/ecosystemData';
import { MEDIA_ASSETS } from '../data/openatureData';
import { EditorialImage } from '../components/EditorialImage';

export const ManifestoPage: React.FC = () => {
  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <article className="mx-auto max-w-[1100px] px-6 md:px-10 space-y-14">
        {/* Editorial Header */}
        <header className="border-b border-[#111111] pb-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.14em]">
            <span className="bg-[#B7F0B1] text-[#111111] px-2.5 py-1 font-semibold">
              Openature Manifesto · Foundational Brand Artifact
            </span>
            <span className="text-[#5A5A55]">Canonical Draft v0.1</span>
          </div>

          <h1 className="font-editorial text-balance text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.05] text-[#111111]">
            {CANONICAL_MANIFESTO.title}
          </h1>

          <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.08em] text-[#5A5A55]">
            Discover a better way to live and do business.
          </p>
        </header>

        {/* Editorial Ink Artwork Plate */}
        <figure className="border border-[#111111] bg-[#FFFFFF] p-3">
          <div className="aspect-[16/7] overflow-hidden bg-[#F6F6F3]">
            <EditorialImage
              src={MEDIA_ASSETS.inkSpread}
              alt="Editorial botanical ink illustration depicting hands tending seedlings, living rivers, and shared communities"
              className="h-full w-full object-cover"
            />
          </div>
          <figcaption className="mt-2.5 flex items-center justify-between font-mono text-[0.68rem] uppercase text-[#5A5A55]">
            <span>Plate 01 · Living Systems &amp; Shared Care</span>
            <span>Openature Editorial Archive</span>
          </figcaption>
        </figure>

        {/* Complete Approved Canonical Manifesto Reading Column */}
        <section className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] items-start">
          <div className="bg-[#FFFFFF] border border-[#111111] p-7 sm:p-12 space-y-6">
            {CANONICAL_MANIFESTO.paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'font-editorial text-2xl sm:text-3xl leading-snug text-[#111111]'
                    : 'text-base sm:text-[1.05rem] leading-[1.82] text-[#111111]/90 max-w-prose'
                }
              >
                {para}
              </p>
            ))}

            <div className="pt-6 border-t border-[#111111]">
              <p className="font-editorial text-xl sm:text-2xl text-[#111111]">
                <span className="highlight-mint">{CANONICAL_MANIFESTO.signOff}</span>
              </p>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="border border-[#111111] bg-[#0E0E0E] text-white p-6 space-y-4">
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#B7F0B1]">
                From Words to Practice
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-white/80">
                This manifesto is not decorative marketing copy—it directly governs how Openature
                evaluates sources, separates facts from claims, and designs both public discovery
                and B2B research.
              </p>
              <div className="flex flex-col gap-2.5 pt-2">
                <Link
                  to="/discover"
                  className="inline-flex items-center justify-between bg-[#B7F0B1] text-[#111111] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] hover:bg-white transition-colors"
                >
                  <span>Explore the Ecosystem</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/methodology"
                  className="inline-flex items-center justify-between border border-white/30 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-white hover:border-[#B7F0B1] hover:text-[#B7F0B1] transition-colors"
                >
                  <span>Read Methodology</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
        </section>

        {/* Seven Editorial Commitments Derived from the Manifesto */}
        <section aria-labelledby="commitments-heading" className="border-t border-[#111111] pt-12">
          <div className="mb-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55]">
              Operational Governance
            </p>
            <h2 id="commitments-heading" className="mt-1 font-editorial text-3xl sm:text-4xl">
              Seven Editorial Commitments
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#111111] bg-[#FFFFFF]">
            {CANONICAL_MANIFESTO.commitments.map((c) => (
              <div key={c.number} className="border-r border-b border-[#111111] p-6">
                <span className="inline-block bg-[#9AB2FF]/45 text-[#111111] px-2 py-0.5 font-mono text-xs font-semibold tabular-nums">
                  {c.number}
                </span>
                <h3 className="mt-3 font-editorial text-xl text-[#111111]">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5A5A55]">{c.body}</p>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
};
