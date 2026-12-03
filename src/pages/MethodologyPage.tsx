import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EvidenceBadge } from '../components/EvidenceBadge';
import type { EvidenceState } from '../types/ecosystem';

const EVIDENCE_GUIDE: Array<{
  title: string;
  state: EvidenceState;
  isSample?: boolean;
  isArchived?: boolean;
  meaning: string;
}> = [
  {
    title: 'Verified',
    state: 'independently_verified',
    meaning:
      'Confirmed through independent documentation, field verification, or two or more credible public sources.',
  },
  {
    title: 'From source',
    state: 'source_reported',
    meaning:
      'Taken directly from an organization’s own official website or publication and treated as self-reported rather than audited proof.',
  },
  {
    title: 'Needs review',
    state: 'unreviewed',
    meaning:
      'Indexed as an early research lead—or flagged for clarification—awaiting primary-source confirmation.',
  },
  {
    title: 'Outdated',
    state: 'outdated',
    meaning:
      'Previous source details have aged past their refresh window and need re-checking before relying on them.',
  },
  {
    title: 'Preview entry',
    state: 'unreviewed',
    isSample: true,
    meaning:
      'Illustrative profile showing how Openature structures data before named consent or direct verification completes.',
  },
  {
    title: 'Archived',
    state: 'source_reported',
    isArchived: true,
    meaning:
      'Concluded exhibition or past program kept for research reference with active booking buttons turned off.',
  },
];

export const MethodologyPage: React.FC = () => {
  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <div className="mx-auto max-w-[1200px] px-6 md:px-10 space-y-14">
        <header className="pb-6 max-w-3xl space-y-4">
          <span className="inline-block bg-[#9AB2FF]/45 text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
            Curation, Verification &amp; Disclosure
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.05]">
            Openature Methodology
          </h1>
          <p className="text-base leading-relaxed text-[#5A5A55]">
            Openature is a discovery and sustainability intelligence platform—not a certification
            authority, carbon accounting system, or universal ESG rating agency. Being listed never
            equates to independent sustainability certification.
          </p>
        </header>

        {/* Simplified Humanized Status Guide */}
        <section className="space-y-5">
          <h2 className="font-editorial text-3xl">How We Label Source Confidence</h2>
          <p className="text-sm text-[#5A5A55] max-w-2xl">
            Every card shows strictly one plain-language status label so readers immediately know
            where information came from without needing technical audit jargon.
          </p>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {EVIDENCE_GUIDE.map((item) => (
              <div
                key={item.title}
                className="border border-[#111111]/10 bg-[#FFFFFF] p-5 space-y-2.5"
              >
                <EvidenceBadge
                  state={item.state}
                  isSample={item.isSample}
                  isArchived={item.isArchived}
                />
                <p className="text-sm leading-relaxed text-[#5A5A55]">{item.meaning}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Governance Rules */}
        <section className="grid gap-4 md:grid-cols-2 pt-4">
          {[
            {
              num: '01',
              title: 'What Inclusion Means (and Does Not Mean)',
              body: 'Inclusion indicates that a business, place, person, community, experience, or resource is relevant to the sustainable economy and has an identifiable source trail. It is not an endorsement or environmental audit.',
            },
            {
              num: '02',
              title: 'Research Leads & Preview Data Discipline',
              body: 'Exhibition workbooks (such as SX2026) and published corporate reports (such as the 4P’s 2025 Sustainability Report) are treated as research leads—never pre-certified records. Illustrative previews are explicitly tagged.',
            },
            {
              num: '03',
              title: 'Commercial Independence & Disclosure',
              body: 'Paid B2B research funds our underlying open research infrastructure. Payment never purchases editorial ranking or an unqualified sustainability endorsement. Any future referral or sponsorship will be disclosed clearly.',
            },
            {
              num: '04',
              title: 'Corrections, Privacy & Refresh Policy',
              body: 'Every detail page offers a direct Report Correction path. Submissions enter a private editorial review queue and never publish automatically. Private personal contact data and client B2B inquiries are never exposed publicly.',
            },
          ].map((rule) => (
            <div key={rule.num} className="border border-[#111111]/10 bg-[#FFFFFF] p-6 space-y-2">
              <span className="font-mono text-xs font-semibold text-[#5A5A55]">{rule.num}</span>
              <h3 className="font-editorial text-xl text-[#111111]">{rule.title}</h3>
              <p className="text-sm leading-relaxed text-[#5A5A55]">{rule.body}</p>
            </div>
          ))}
        </section>

        <section className="bg-[#B7F0B1] p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#111111]">
              Spot an outdated link or missing source?
            </h2>
            <p className="mt-2 text-sm text-[#111111]/85">
              Help keep regional records accurate by nominating an update or source correction.
            </p>
          </div>
          <Link
            to="/submit"
            className="inline-flex items-center gap-2 bg-[#111111] text-white hover:bg-white hover:text-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] whitespace-nowrap transition-colors"
          >
            <span>Submit Update / Nomination</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
};
