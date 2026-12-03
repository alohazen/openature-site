import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EDITORIAL_PRINCIPLES, MEDIA_ASSETS } from '../data/openatureData';
import { EditorialImage } from '../components/EditorialImage';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      {/* Header */}
      <section className="mx-auto max-w-[1200px] px-6 md:px-10 pb-14 border-b border-[#111111]">
        <span className="inline-block bg-[#111111] text-[#B7F0B1] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
          About Openature · Southeast Asia Ecosystem Platform
        </span>
        <h1 className="mt-5 font-editorial text-balance text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.06] text-[#111111]">
          <span className="highlight-mint">Discover a better way</span> to live and do business.
        </h1>
        <p className="mt-6 max-w-3xl text-base sm:text-lg leading-relaxed text-[#5A5A55]">
          Openature is a public, source-aware discovery and knowledge platform mapping the people,
          businesses, places, communities, experiences, and practical research shaping a more
          regenerative future across Thailand and Southeast Asia.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/manifesto"
            className="inline-flex items-center gap-2 bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] border border-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
          >
            <span>Read the Manifesto</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <Link
            to="/methodology"
            className="inline-flex items-center gap-2 bg-[#FFFFFF] hover:bg-[#ECECE7] text-[#111111] border border-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
          >
            <span>Methodology &amp; Evidence States</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <Link
            to="/for-business"
            className="inline-flex items-center gap-2 bg-[#FFFFFF] hover:bg-[#ECECE7] text-[#111111] border border-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
          >
            <span>For Business</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* What Openature Is & Is Not */}
      <section className="mx-auto max-w-[1200px] px-6 md:px-10 py-14 border-b border-[#111111]">
        <div className="grid gap-0 md:grid-cols-2 border-t border-l border-[#111111] bg-[#FFFFFF]">
          <div className="border-r border-b border-[#111111] p-7 sm:p-9">
            <span className="inline-block bg-[#B7F0B1] text-[#111111] px-2 py-0.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em]">
              01 · What Openature Is
            </span>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#5A5A55]">
              <li>
                <strong className="text-[#111111]">A connected public ecosystem index</strong> across
                six pillars: Businesses, People, Places, Communities, Experiences, and Knowledge.
              </li>
              <li>
                <strong className="text-[#111111]">An independent editorial publication</strong>{' '}
                (Journal) telling human-centered stories alongside verifiable public records.
              </li>
              <li>
                <strong className="text-[#111111]">A research-backed partner for organizations</strong>{' '}
                needing source-checked supplier shortlists and regional ecosystem briefs in Thailand
                and Southeast Asia.
              </li>
              <li>
                <strong className="text-[#111111]">A Thailand-first wedge</strong> expanding steadily
                with Vietnam and regional field research rather than thin, unverified global lists.
              </li>
            </ul>
          </div>

          <div className="border-r border-b border-[#111111] p-7 sm:p-9">
            <span className="inline-block bg-[#F6D884] text-[#111111] px-2 py-0.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em]">
              02 · What Openature Is Not
            </span>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#5A5A55]">
              <li>
                <strong className="text-[#111111]">Not a pay-to-play ranking or ESG certifier.</strong>{' '}
                Commercial research inquiries never alter public directory inclusion or evidence
                states.
              </li>
              <li>
                <strong className="text-[#111111]">Not an automated booking marketplace.</strong>{' '}
                Local hosts, farms, and organizations retain direct ownership of their bookings and
                community ties.
              </li>
              <li>
                <strong className="text-[#111111]">Not an inflated metric billboard.</strong> We
                never invent CO₂ savings, fake live counters, unverified testimonials, or fabricated
                dates.
              </li>
              <li>
                <strong className="text-[#111111]">Not a finished archive.</strong> Records evolve
                openly through primary-source review and public correction requests.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Editorial Ink Plate & Six Core Shifts */}
      <section className="mx-auto max-w-[1200px] px-6 md:px-10 py-14 border-b border-[#111111]">
        <div className="aspect-[16/7] overflow-hidden border border-[#111111] bg-[#FFFFFF]">
          <EditorialImage
            src={MEDIA_ASSETS.inkSpread}
            alt="Editorial ink drawing of interconnected hands, river gardens, and coastal life"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {EDITORIAL_PRINCIPLES.map((item) => (
            <div
              key={item.number}
              className="border border-[#111111] bg-[#FFFFFF] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="inline-block bg-[#B7F0B1] text-[#111111] px-2 py-0.5 font-mono text-xs font-semibold tabular-nums">
                  {item.number}
                </div>
                <h2 className="mt-3 font-editorial text-xl text-[#111111]">{item.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5A5A55]">{item.body}</p>
              </div>
              <p className="mt-4 pt-3 border-t border-[#111111]/12 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-[#5A5A55]">
                {item.shift}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Early-Stage Editorial Note (Zero fabricated bios) */}
      <section className="mx-auto max-w-[1200px] px-6 md:px-10 pt-14">
        <div className="border border-[#111111] bg-[#0E0E0E] text-[#F6F6F3] p-8 sm:p-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center">
          <div>
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#B7F0B1]">
              Transparency Note · Early-Stage Build
            </p>
            <h2 className="mt-3 font-editorial text-2xl sm:text-3xl leading-tight text-white">
              Independent editorial research, built in the open.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              Openature is currently in its active Thailand and Southeast Asia research phase. We
              intentionally publish only named contributors who have consented to be listed, rather
              than placeholder team profiles. Every public record displays its source trail, review
              date, and evidence state—and anyone can challenge or update an entry.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              to="/submit"
              className="inline-flex items-center justify-between bg-[#B7F0B1] hover:bg-white text-[#111111] px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
            >
              <span>Nominate a Record</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-between border border-white/25 hover:border-white text-white px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
            >
              <span>Contact Editorial Desk</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
