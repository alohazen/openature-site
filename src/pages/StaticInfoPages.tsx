import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const ContactPage: React.FC = () => (
  <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
    <div className="mx-auto max-w-[1000px] px-6 md:px-10 space-y-10">
      <header className="border-b border-[#111111] pb-8 space-y-4">
        <span className="inline-block bg-[#B7F0B1] text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
          Contact &amp; Inquiries
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl">Get in Touch with Openature</h1>
        <p className="text-base text-[#5A5A55] max-w-2xl leading-relaxed">
          Choose the most direct path below so your note reaches the right desk without delay.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="border border-[#111111] bg-[#FFFFFF] p-6 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs uppercase text-[#5A5A55]">01 · B2B Research</p>
            <h2 className="mt-2 font-editorial text-2xl">Commission a Scan</h2>
            <p className="mt-2 text-sm text-[#5A5A55] leading-relaxed">
              Hospitality procurement, regional supplier shortlists, and ecosystem mapping in
              Thailand and Southeast Asia.
            </p>
          </div>
          <Link
            to="/for-business/research"
            className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase underline underline-offset-4"
          >
            <span>Open Research Form</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="border border-[#111111] bg-[#FFFFFF] p-6 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs uppercase text-[#5A5A55]">02 · Editorial Desk</p>
            <h2 className="mt-2 font-editorial text-2xl">Nominations &amp; Corrections</h2>
            <p className="mt-2 text-sm text-[#5A5A55] leading-relaxed">
              Suggest a verified business, place, community, experience, or report an error on an
              existing profile.
            </p>
          </div>
          <Link
            to="/submit"
            className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase underline underline-offset-4"
          >
            <span>Open Submission Form</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="border border-[#111111] bg-[#FFFFFF] p-6 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs uppercase text-[#5A5A55]">03 · General Desk</p>
            <h2 className="mt-2 font-editorial text-2xl">Partnerships &amp; Press</h2>
            <p className="mt-2 text-sm text-[#5A5A55] leading-relaxed">
              Reach our editorial and founder desk directly regarding field partnerships, research
              exchanges, or press notes.
            </p>
          </div>
          <a
            href="mailto:hello@openature.org"
            className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase underline underline-offset-4"
          >
            <span>hello@openature.org</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  </div>
);

export const PrivacyPage: React.FC = () => (
  <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
    <div className="mx-auto max-w-[900px] px-6 md:px-10 space-y-8">
      <header className="border-b border-[#111111] pb-6 space-y-3">
        <span className="inline-block bg-[#F6D884] text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase">
          Pre-Production Draft · Subject to Legal Review
        </span>
        <h1 className="font-editorial text-4xl">Privacy Policy (Working Principles)</h1>
      </header>
      <div className="border border-[#111111] bg-[#FFFFFF] p-8 space-y-4 text-sm leading-relaxed text-[#5A5A55]">
        <p>
          <strong className="text-[#111111]">No account required for public discovery:</strong>{' '}
          Browsing Openature’s public six-pillar index requires zero registration. Local saved
          bookmarks remain strictly in your browser’s local storage.
        </p>
        <p>
          <strong className="text-[#111111]">Confidentiality of B2B inquiries &amp; submissions:</strong>{' '}
          Work emails, contributor addresses, and private custom research briefs submitted via
          Openature forms are isolated inside private editorial review endpoints and are never
          published or sold.
        </p>
        <p>
          <strong className="text-[#111111]">Respect for public vs. personal contact data:</strong>{' '}
          Openature indexes official organizational URLs and public institutional channels. We do
          not publish private individual phone numbers or personal emails without explicit consent.
        </p>
      </div>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
    <div className="mx-auto max-w-[900px] px-6 md:px-10 space-y-8">
      <header className="border-b border-[#111111] pb-6 space-y-3">
        <span className="inline-block bg-[#F6D884] text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase">
          Pre-Production Draft · Subject to Legal Review
        </span>
        <h1 className="font-editorial text-4xl">Terms of Use (Working Principles)</h1>
      </header>
      <div className="border border-[#111111] bg-[#FFFFFF] p-8 space-y-4 text-sm leading-relaxed text-[#5A5A55]">
        <p>
          <strong className="text-[#111111]">Informational discovery only:</strong> Openature
          provides structured, source-linked sustainability information. Inclusion does not
          constitute legal certification, environmental audit, or commercial guarantee of any
          listed organization or supplier.
        </p>
        <p>
          <strong className="text-[#111111]">Source rights &amp; attribution:</strong> External
          reports, articles, and photographs remain the property of their respective copyright
          holders. Openature links to original documents rather than republishing full copyrighted
          works without permission.
        </p>
        <p>
          <strong className="text-[#111111]">Corrections &amp; removals:</strong> Organizations or
          individuals may request factual updates or removal of inaccurate details at any time via
          our correction workflow.
        </p>
      </div>
    </div>
  </div>
);
