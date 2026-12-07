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


// Privacy, terms and credits. Drafts written from what the code actually does (7 Dec 2026); not yet reviewed by a
// lawyer. Update the date and the text when the newsletter service, analytics or payments are added.
const POLICY_UPDATED = '7 December 2026';

const PolicyPage: React.FC<{ title: string; intro: string; children: React.ReactNode }> = ({ title, intro, children }) => (
  <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
    <div className="mx-auto max-w-[900px] px-6 md:px-10 space-y-8">
      <header className="border-b border-[#111111] pb-6 space-y-3">
        <span className="inline-block bg-[#F6D884] text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase">
          Draft · Last updated {POLICY_UPDATED}
        </span>
        <h1 className="font-editorial text-4xl">{title}</h1>
        <p className="text-sm leading-relaxed text-[#5A5A55] max-w-2xl">{intro}</p>
      </header>
      <div className="border border-[#111111] bg-[#FFFFFF] p-8 space-y-8 text-sm leading-relaxed text-[#5A5A55]">
        {children}
      </div>
    </div>
  </div>
);

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-3">
    <h2 className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-[#111111]">{title}</h2>
    {children}
  </section>
);

const ContactLink: React.FC = () => (
  <Link to="/contact" className="text-[#111111] underline underline-offset-4">
    contact page
  </Link>
);

const ExternalLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#111111] underline underline-offset-4">
    {children}
  </a>
);

export const PrivacyPage: React.FC = () => (
  <PolicyPage
    title="Privacy Policy"
    intro="Openature is a public, source-linked guide to sustainability in Asia. You can use it without an account. This page explains the little personal data we handle and why."
  >
    <Section title="Browsing the site">
      <p>
        No account, no advertising and no tracking cookies. Records you save are kept only in your own browser
        (local storage) and never reach us. Our hosting provider, Cloudflare, processes standard request data
        such as your IP address and browser type to deliver the site and protect it from abuse.
      </p>
    </Section>
    <Section title="What you send us through forms">
      <ul className="list-disc space-y-2 pl-5">
        <li><strong className="text-[#111111]">Newsletter:</strong> your email address and the topic you chose.</li>
        <li><strong className="text-[#111111]">Suggest a record:</strong> the details you give about the initiative, its links, your email and, if you add it, your name.</li>
        <li><strong className="text-[#111111]">Corrections:</strong> your email and the correction.</li>
        <li><strong className="text-[#111111]">Research requests:</strong> your contact details and your brief.</li>
      </ul>
      <p>
        To limit spam we also store a one-way, salted fingerprint of your IP address (not the address itself) and
        your browser's user-agent with each form.
      </p>
    </Section>
    <Section title="How we use it">
      <p>
        Only to do what you asked: review your suggestion or correction, reply to your request, or send the
        newsletter you signed up for. Every newsletter has an unsubscribe link. We don't sell personal data or
        share it, except with the service providers that run Openature for us: Cloudflare (hosting and database)
        and, once the newsletter starts, our email service, which will be named here.
      </p>
    </Section>
    <Section title="People and organisations in the directory">
      <p>
        Records describe organisations, places and public work, and every record links to its sources. For people,
        we only include professional information that is already public, and we never publish private phone
        numbers or personal email addresses without consent. Records are researched and checked with automated
        tools, including AI models. If a record about you or your organisation is wrong, or you want it removed,
        use the correction link on the record or our <ContactLink />.
      </p>
    </Section>
    <Section title="How long we keep it">
      <p>
        Newsletter addresses until you unsubscribe. Form submissions while they are useful for the request, then
        deleted. Database backups are kept for up to 12 months.
      </p>
    </Section>
    <Section title="Your choices">
      <p>
        You can ask to see, correct or delete the personal data we hold about you through our <ContactLink />.
      </p>
    </Section>
  </PolicyPage>
);

export const TermsPage: React.FC = () => (
  <PolicyPage
    title="Terms of Use"
    intro="Openature is free to read. These terms explain what you can rely on, how you may reuse it, and what we ask in return."
  >
    <Section title="Information, not certification">
      <p>
        Openature collects source-linked information about sustainability initiatives. A listing is not a
        certification, an environmental audit, an endorsement or a guarantee of any organisation, product or event.
        Records are researched with automated tools and may contain mistakes: check the linked sources before you
        rely on them, and tell us when something is wrong.
      </p>
    </Section>
    <Section title="No pay-to-rank">
      <p>
        Nobody can pay to be listed, ranked or selected. Any future commercial relationship will be disclosed
        clearly on the record it concerns.
      </p>
    </Section>
    <Section title="Reusing Openature">
      <p>
        You may quote and link to Openature pages with a credit and a link back. The sources, articles and images
        we link to belong to their owners; we quote only short excerpts and link to the originals. A licence for
        bulk reuse of the dataset will be published separately.
      </p>
    </Section>
    <Section title="API, MCP and automated access">
      <p>
        AI assistants and other tools are welcome to read and cite Openature through the public pages, the API and
        the MCP server. Respect the rate limits, identify your crawler, and don't use the data to send spam or to
        harass the people and organisations listed.
      </p>
    </Section>
    <Section title="What you send us">
      <p>
        When you suggest a record or a correction, you confirm the information is accurate to your knowledge and
        that you may share it. You allow us to publish the facts and links you provide. We may edit, verify or
        decline any submission.
      </p>
    </Section>
    <Section title="Links and availability">
      <p>
        We link to other websites we don't control. Openature is provided as it is, without warranties, and we may
        change or remove content at any time. To report a problem, use the correction link on any record or our{' '}
        <ContactLink />.
      </p>
    </Section>
  </PolicyPage>
);

export const CreditsPage: React.FC = () => (
  <PolicyPage
    title="Sources and Credits"
    intro="Openature is built on open data and on the work of the organisations it describes. Every record links to its own sources; this page credits the datasets and tools behind the whole site."
  >
    <Section title="Open data">
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong className="text-[#111111]">OpenStreetMap:</strong> place data © OpenStreetMap contributors,
          available under the <ExternalLink href="https://www.openstreetmap.org/copyright">Open Database Licence</ExternalLink>.
        </li>
        <li>
          <strong className="text-[#111111]">Wikipedia:</strong> some summaries draw on Wikipedia articles, available
          under <ExternalLink href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</ExternalLink>. The
          article is linked on each record that uses it.
        </li>
        <li>
          <strong className="text-[#111111]">Wikidata:</strong> official websites and identifiers, available under{' '}
          <ExternalLink href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</ExternalLink>.
        </li>
      </ul>
    </Section>
    <Section title="News, reports and websites">
      <p>
        Facts on each record come from the sources listed on that record: official websites, news reports,
        research papers and organisation reports. We quote only short excerpts and always link to the original.
      </p>
    </Section>
    <Section title="Images">
      <p>
        When an image comes from someone else, its author, licence and source are shown with it. We only use images
        we have permission to use: openly licensed images, images provided by the organisation, or our own.
      </p>
    </Section>
    <Section title="Fonts and icons">
      <p>
        Inter and Geist Mono (SIL Open Font Licence). Icons from Lucide (ISC licence).
      </p>
    </Section>
    <Section title="Something missing?">
      <p>
        If we used your work without the right credit, tell us through our <ContactLink /> and we will fix it.
      </p>
    </Section>
  </PolicyPage>
);
