import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { SAMPLE_SHORTLIST_ROWS } from '../data/ecosystemData';
import { validateResearchRequest } from '../lib/ecosystem';
import type { ResearchRequestPayload } from '../types/ecosystem';
import { EvidenceBadge } from '../components/EvidenceBadge';
import { SelectField } from '../components/SelectField';

interface ForBusinessPageProps {
  section?: 'overview' | 'research' | 'intelligence' | 'data';
}

const INITIAL_RESEARCH: ResearchRequestPayload = {
  workEmail: '',
  organization: '',
  region: 'Thailand (Northern Thailand & Bangkok)',
  objective: '',
  desiredOutput: 'Structured supplier shortlist (CSV + PDF brief)',
  timeframe: '2–3 weeks',
  budgetRange: '$250–$1,000 (Pilot hypothesis)',
  consentGiven: false,
};

export const ForBusinessPage: React.FC<ForBusinessPageProps> = ({ section = 'overview' }) => {
  const [form, setForm] = useState<ResearchRequestPayload>(INITIAL_RESEARCH);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{ id: string; message: string } | null>(null);
  const [serverError, setServerError] = useState('');

  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistStatus, setWaitlistStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [waitlistMsg, setWaitlistMsg] = useState('');

  const handleResearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    const clientErrors = validateResearchRequest(form);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch('/api/research-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setServerError(data.error || 'Please check the highlighted fields.');
        return;
      }
      setReceipt({ id: data.id, message: data.message });
      setForm(INITIAL_RESEARCH);
    } catch {
      setServerError('Network error while submitting inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWaitlist = async (
    e: React.FormEvent,
    interest: 'intelligence_waitlist' | 'data_api_waitlist'
  ) => {
    e.preventDefault();
    setWaitlistStatus('submitting');
    setWaitlistMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: waitlistEmail, interest }),
      });
      const data = await res.json();
      if (!res.ok) {
        setWaitlistStatus('error');
        setWaitlistMsg(data.error || 'Enter a valid work email.');
        return;
      }
      setWaitlistStatus('done');
      setWaitlistMsg('Added to early-access waitlist. We only build self-serve access once pilot demand is validated.');
      setWaitlistEmail('');
    } catch {
      setWaitlistStatus('error');
      setWaitlistMsg('Unable to submit waitlist signup right now.');
    }
  };

  const subTabs = [
    { id: 'overview', label: 'Overview & Sample', to: '/for-business' },
    { id: 'research', label: 'Custom Research (Pilot Live)', to: '/for-business/research' },
    { id: 'intelligence', label: 'Intelligence (Waitlist)', to: '/for-business/intelligence' },
    { id: 'data', label: 'Data / API / MCP (Planned)', to: '/for-business/data' },
  ] as const;

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 space-y-12">
        {/* Header & Sub-Nav */}
        <header className="border-b border-[#111111] pb-8 space-y-6">
          <div className="max-w-3xl">
            <span className="inline-block bg-[#9AB2FF] text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
              Openature for Business · Source-Linked Regional Intelligence
            </span>
            <h1 className="mt-4 font-editorial text-balance text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.04]">
              Find the right sustainability suppliers, partners &amp; solutions.
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5A5A55]">
              Built first for hospitality groups, procurement teams, consultancies, and investors
              operating in Thailand and Southeast Asia. Every deliverable is human-reviewed,
              source-cited, and honest about limitations.
            </p>
          </div>

          <nav aria-label="For Business sections" className="flex flex-wrap gap-2">
            {subTabs.map((t) => {
              const active = section === t.id;
              return (
                <Link
                  key={t.id}
                  to={t.to}
                  className={`px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] border transition-colors ${
                    active
                      ? 'bg-[#111111] text-white border-[#111111] font-semibold'
                      : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/25 hover:border-[#111111]'
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* OVERVIEW VIEW */}
        {section === 'overview' && (
          <div className="space-y-14">
            {/* Customer Outcomes */}
            <section className="grid gap-0 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#111111] bg-[#FFFFFF]">
              {[
                {
                  num: '01',
                  title: 'Discover Local Suppliers',
                  body: 'Plastic-free packaging, refillable amenities, organic produce, and waste solutions tailored to your operating region.',
                },
                {
                  num: '02',
                  title: 'Map Regional Markets',
                  body: 'Structured landscapes of active circular-economy startups and social enterprises across Thailand and Vietnam.',
                },
                {
                  num: '03',
                  title: 'Find Credible Partners',
                  body: 'Connect hospitality or corporate programs with genuine conservation collectives and community workshops.',
                },
                {
                  num: '04',
                  title: 'Verify Before Contracting',
                  body: 'Separate confirmed operational facts from self-reported claims—saving weeks of cold screening.',
                },
              ].map((item) => (
                <div key={item.num} className="border-r border-b border-[#111111] p-6">
                  <div className="font-mono text-xs font-semibold text-[#5A5A55]">{item.num}</div>
                  <h2 className="mt-2 font-editorial text-xl text-[#111111]">{item.title}</h2>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#5A5A55]">
                    {item.body}
                  </p>
                </div>
              ))}
            </section>

            {/* Sample Deliverable Table */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#5A5A55]">
                    Example Customer Request · Hospitality Wedge (Thailand)
                  </p>
                  <h2 className="mt-1 font-editorial text-3xl text-[#111111]">
                    Sample Deliverable: Thailand Hospitality Supplier Shortlist
                  </h2>
                  <p className="mt-2 max-w-3xl text-sm text-[#5A5A55]">
                    Prompt: <em>“Find relevant Thailand-based suppliers and community partners for a hotel seeking plastic-free amenities, circular coffee, local biomaterials, and meaningful guest conservation experiences.”</em>
                  </p>
                </div>
                <Link
                  to="/for-business/research"
                  className="inline-flex items-center gap-2 bg-[#B7F0B1] hover:bg-[#111111] text-[#111111] hover:text-white border border-[#111111] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
                >
                  <span>Request Your Own Scan</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="overflow-x-auto border border-[#111111] bg-[#FFFFFF]">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="bg-[#0E0E0E] text-white font-mono text-[0.68rem] uppercase tracking-[0.1em]">
                      <th className="p-4 border-r border-white/15">Candidate</th>
                      <th className="p-4 border-r border-white/15">Solution &amp; Offer</th>
                      <th className="p-4 border-r border-white/15">Evidence &amp; Source</th>
                      <th className="p-4 border-r border-white/15">Commercial Fit</th>
                      <th className="p-4">Open Uncertainties</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#111111]/15 text-xs">
                    {SAMPLE_SHORTLIST_ROWS.map((row) => (
                      <tr key={row.supplierName} className="align-top hover:bg-[#F6F6F3]">
                        <td className="p-4 border-r border-[#111111]/12">
                          {row.entitySlug ? (
                            <Link
                              to={
                                row.entitySlug === 'chiang-dao-conservation-initiatives'
                                  ? `/communities/${row.entitySlug}`
                                  : `/businesses/${row.entitySlug}`
                              }
                              className="font-editorial text-base text-[#111111] hover:underline"
                            >
                              {row.supplierName}
                            </Link>
                          ) : (
                            <span className="font-editorial text-base text-[#111111]">
                              {row.supplierName}
                            </span>
                          )}
                          <div className="mt-1 font-mono text-[0.66rem] text-[#5A5A55]">
                            {row.location}
                          </div>
                          <div className="mt-1 text-[0.7rem] text-[#111111]/80">
                            {row.solutionCategory}
                          </div>
                        </td>
                        <td className="p-4 border-r border-[#111111]/12 text-[#111111]/85 leading-relaxed">
                          {row.whatTheyOffer}
                        </td>
                        <td className="p-4 border-r border-[#111111]/12 space-y-2">
                          <EvidenceBadge state={row.evidenceState} />
                          <div className="font-mono text-[0.66rem] text-[#5A5A55]">
                            {row.sourceLabel}
                          </div>
                        </td>
                        <td className="p-4 border-r border-[#111111]/12 text-[#111111]/85 leading-relaxed">
                          {row.commercialFitNote}
                        </td>
                        <td className="p-4 text-[#5A5A55] leading-relaxed">{row.uncertainties}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="font-mono text-[0.7rem] text-[#5A5A55]">
                Note: This is an illustrative public sample showing format and evidence honesty—not
                an exhaustive market census and not a guarantee of supplier performance.
              </p>
            </section>

            {/* Transparent Release Roadmap (Honest availability labels) */}
            <section className="space-y-4">
              <h2 className="font-editorial text-2xl sm:text-3xl">
                Service Availability &amp; Experimental Pricing Hypotheses
              </h2>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="border border-[#111111] bg-[#B7F0B1] p-6 flex flex-col justify-between">
                  <div>
                    <span className="inline-block bg-[#111111] text-white px-2 py-0.5 font-mono text-[0.62rem] uppercase font-bold">
                      Available Now · Manual Pilot
                    </span>
                    <h3 className="mt-3 font-editorial text-2xl">Openature Research</h3>
                    <p className="mt-2 font-mono text-xs font-semibold">
                      $250–$2,000 / project (pilot range)
                    </p>
                    <p className="mt-3 text-sm text-[#111111]/85 leading-relaxed">
                      Custom supplier shortlists, regional ecosystem mapping, and partnership
                      scouting delivered as human-reviewed CSV/PDF briefs via manual invoicing.
                    </p>
                  </div>
                  <Link
                    to="/for-business/research"
                    className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] underline underline-offset-4"
                  >
                    <span>Request a Pilot Quote</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="border border-[#111111] bg-[#FFFFFF] p-6 flex flex-col justify-between">
                  <div>
                    <span className="inline-block bg-[#ECECE7] text-[#111111] px-2 py-0.5 font-mono text-[0.62rem] uppercase font-bold">
                      Preview · Waitlist Only
                    </span>
                    <h3 className="mt-3 font-editorial text-2xl">Openature Intelligence</h3>
                    <p className="mt-2 font-mono text-xs text-[#5A5A55]">
                      Planned after repeat pilot demand ($49–$299/mo hypothesis)
                    </p>
                    <p className="mt-3 text-sm text-[#5A5A55] leading-relaxed">
                      Self-serve professional search, saved queries, freshness monitoring, and
                      structured exports. Not currently sold as a live subscription.
                    </p>
                  </div>
                  <Link
                    to="/for-business/intelligence"
                    className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#111111] underline underline-offset-4"
                  >
                    <span>Join Preview Waitlist</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="border border-[#111111] bg-[#FFFFFF] p-6 flex flex-col justify-between">
                  <div>
                    <span className="inline-block bg-[#ECECE7] text-[#111111] px-2 py-0.5 font-mono text-[0.62rem] uppercase font-bold">
                      Planned · Not Live
                    </span>
                    <h3 className="mt-3 font-editorial text-2xl">Openature Data (API &amp; MCP)</h3>
                    <p className="mt-2 font-mono text-xs text-[#5A5A55]">
                      Planned after licensing &amp; rights validation
                    </p>
                    <p className="mt-3 text-sm text-[#5A5A55] leading-relaxed">
                      Scoped REST API and authenticated MCP tools returning evidence-attributed
                      sustainability records for enterprise software and AI assistants.
                    </p>
                  </div>
                  <Link
                    to="/for-business/data"
                    className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#111111] underline underline-offset-4"
                  >
                    <span>Inspect Planned Spec</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* RESEARCH INQUIRY VIEW */}
        {section === 'research' && (
          <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] items-start">
            <div className="border border-[#111111] bg-[#FFFFFF] p-6 sm:p-10">
              {receipt ? (
                <div className="space-y-5 py-6">
                  <div className="inline-flex items-center gap-2 bg-[#B7F0B1] text-[#111111] px-3 py-1 font-mono text-xs font-semibold uppercase">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Confidential Inquiry Received</span>
                  </div>
                  <h2 className="font-editorial text-3xl text-[#111111]">
                    Thank you. Reference ID: <span className="font-mono">{receipt.id}</span>
                  </h2>
                  <p className="text-sm leading-relaxed text-[#5A5A55]">{receipt.message}</p>
                  <p className="text-xs text-[#5A5A55]">
                    Your request is stored privately in our research intake queue and is never
                    published on public pages.
                  </p>
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="px-5 py-2.5 bg-[#111111] text-white font-mono text-xs uppercase tracking-[0.1em] cursor-pointer hover:bg-[#B7F0B1] hover:text-[#111111]"
                  >
                    Submit another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleResearchSubmit} noValidate className="space-y-5">
                  <div className="border-b border-[#111111]/15 pb-4">
                    <h2 className="font-editorial text-2xl sm:text-3xl text-[#111111]">
                      Request Custom Regional Research
                    </h2>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#5A5A55]">
                      Start with a scoped pilot such as the Thailand Sustainable Supplier &amp;
                      Innovation Scan. No upfront card charge—we confirm scope and source
                      feasibility first.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="b2b-email"
                        className="block font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                      >
                        Work Email *
                      </label>
                      <input
                        id="b2b-email"
                        type="email"
                        required
                        value={form.workEmail}
                        onChange={(e) => setForm({ ...form, workEmail: e.target.value })}
                        placeholder="procurement@hotelgroup.com"
                        className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#111111]/25 focus:border-[#111111] text-sm focus:outline-none"
                      />
                      {errors.workEmail && (
                        <p className="mt-1 text-xs text-[#B91C1C]">{errors.workEmail}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="b2b-org"
                        className="block font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                      >
                        Organization *
                      </label>
                      <input
                        id="b2b-org"
                        type="text"
                        required
                        value={form.organization}
                        onChange={(e) => setForm({ ...form, organization: e.target.value })}
                        placeholder="Company, hotel, consultancy, or fund"
                        className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#111111]/25 focus:border-[#111111] text-sm focus:outline-none"
                      />
                      {errors.organization && (
                        <p className="mt-1 text-xs text-[#B91C1C]">{errors.organization}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField
                      id="b2b-region"
                      label="Target Region *"
                      value={form.region}
                      onChange={(v) => setForm({ ...form, region: v })}
                      options={[
                        { value: 'Thailand (Northern Thailand & Bangkok)', label: 'Thailand (Northern TH & Bangkok)' },
                        { value: 'Thailand (Nationwide)', label: 'Thailand (Nationwide)' },
                        { value: 'Vietnam (Da Nang, HCMC, Mekong)', label: 'Vietnam (Da Nang, HCMC, Mekong)' },
                        { value: 'Southeast Asia (Multi-country)', label: 'Southeast Asia (Multi-country)' },
                        { value: 'Other Asia-Pacific', label: 'Other Asia-Pacific' },
                      ]}
                    />

                    <SelectField
                      id="b2b-output"
                      label="Desired Output *"
                      value={form.desiredOutput}
                      onChange={(v) => setForm({ ...form, desiredOutput: v })}
                      options={[
                        { value: 'Structured supplier shortlist (CSV + PDF brief)', label: 'Supplier shortlist (CSV + PDF)' },
                        { value: 'Regional market & ecosystem landscape', label: 'Ecosystem landscape report' },
                        { value: 'Community / experience partner vetting', label: 'Community & experience vetting' },
                        { value: 'Source & claim verification check', label: 'Source & claim verification' },
                      ]}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="b2b-objective"
                      className="block font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                    >
                      Research Objective *
                    </label>
                    <textarea
                      id="b2b-objective"
                      rows={4}
                      required
                      value={form.objective}
                      onChange={(e) => setForm({ ...form, objective: e.target.value })}
                      placeholder="Describe the suppliers, innovations, partners, or questions you need answered, including any geography or volume constraints..."
                      className="w-full p-3.5 bg-[#FFFFFF] border border-[#111111]/25 focus:border-[#111111] text-sm focus:outline-none"
                    />
                    {errors.objective && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{errors.objective}</p>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField
                      id="b2b-timeframe"
                      label="Optional Timeframe"
                      value={form.timeframe}
                      onChange={(v) => setForm({ ...form, timeframe: v })}
                      options={[
                        { value: '1–2 weeks', label: '1–2 weeks' },
                        { value: '2–3 weeks', label: '2–3 weeks' },
                        { value: '1 month', label: '1 month' },
                        { value: 'Flexible', label: 'Flexible' },
                      ]}
                    />

                    <SelectField
                      id="b2b-budget"
                      label="Optional Budget Range (Pilot Hypothesis)"
                      value={form.budgetRange}
                      onChange={(v) => setForm({ ...form, budgetRange: v })}
                      options={[
                        { value: '$250–$1,000 (Pilot hypothesis)', label: '$250–$1,000 (Focused scan)' },
                        { value: '$1,000–$2,000 (Extended landscape)', label: '$1,000–$2,000 (Extended landscape)' },
                        { value: 'To be scoped after call', label: 'To be scoped' },
                      ]}
                    />
                  </div>

                  <div className="pt-2">
                    <label className="flex items-start gap-3 text-xs text-[#5A5A55] cursor-pointer">
                      <input
                        id="b2b-consent"
                        type="checkbox"
                        checked={form.consentGiven}
                        onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })}
                        className="mt-0.5 accent-[#111111]"
                      />
                      <span>
                        I confirm Openature may review and respond to this confidential inquiry.
                        Private customer requests and deliverables are access-controlled and never
                        published to the public directory without explicit permission.
                      </span>
                    </label>
                    {errors.consentGiven && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{errors.consentGiven}</p>
                    )}
                  </div>

                  {serverError && <p className="text-xs font-medium text-[#B91C1C]">{serverError}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-7 py-3.5 bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] border border-[#111111] font-mono text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer transition-colors disabled:opacity-50"
                  >
                    {submitting ? 'Submitting inquiry...' : 'Send Research Inquiry'}
                  </button>
                </form>
              )}
            </div>

            <aside className="space-y-5">
              <div className="border border-[#111111] bg-[#0E0E0E] text-white p-6 space-y-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#B7F0B1]">
                  How Manual Pilots Work
                </h3>
                <ol className="space-y-3 text-xs sm:text-sm text-white/80">
                  <li>
                    <strong className="text-white font-mono">01. Intake &amp; Scope:</strong> We
                    review your brief and verify what primary sources exist in your target market.
                  </li>
                  <li>
                    <strong className="text-white font-mono">02. Source Extraction:</strong> Our
                    desk gathers, deduplicates, and checks suppliers against primary websites and
                    local reports.
                  </li>
                  <li>
                    <strong className="text-white font-mono">03. Human-Reviewed Delivery:</strong>{' '}
                    You receive a structured CSV/PDF shortlist with evidence states, commercial fit,
                    and explicit uncertainties—never a raw AI dump.
                  </li>
                </ol>
              </div>

              <div className="border border-[#111111] bg-[#FFFFFF] p-6 text-xs text-[#5A5A55] space-y-2">
                <h3 className="font-mono uppercase font-semibold text-[#111111]">
                  Confidentiality &amp; Billing Notice
                </h3>
                <p>
                  No online checkout or automated subscriptions are active during the pilot phase.
                  Approved pilot scopes are billed manually once scope and invoicing details are
                  mutually confirmed.
                </p>
              </div>
            </aside>
          </section>
        )}

        {/* INTELLIGENCE WAITLIST VIEW */}
        {section === 'intelligence' && (
          <section className="max-w-3xl border border-[#111111] bg-[#FFFFFF] p-8 sm:p-10 space-y-6">
            <span className="inline-block bg-[#F6D884] text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em]">
              Product Preview · Not Currently Sold as Self-Serve
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl">Openature Intelligence</h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#5A5A55]">
              Planned workspace for recurring procurement and research teams: advanced structured
              filtering, saved monitoring queries, CSV exports, and periodic regional briefings.
              Openature will only build self-serve subscriptions after manual research pilots
              demonstrate repeat customer demand.
            </p>

            <form
              onSubmit={(e) => handleWaitlist(e, 'intelligence_waitlist')}
              className="space-y-3 pt-2"
            >
              <label
                htmlFor="intel-waitlist-email"
                className="block font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#5A5A55]"
              >
                Register Interest for Pilot / Early Workspace Access
              </label>
              <div className="flex flex-col sm:flex-row border border-[#111111]">
                <input
                  id="intel-waitlist-email"
                  type="email"
                  required
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  placeholder="you@organization.com"
                  className="flex-1 px-4 py-3 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={waitlistStatus === 'submitting'}
                  className="bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer transition-colors"
                >
                  Join Waitlist
                </button>
              </div>
              {waitlistMsg && <p className="text-xs font-medium text-[#111111]">{waitlistMsg}</p>}
            </form>
          </section>
        )}

        {/* DATA / API / MCP PLANNED SPEC VIEW */}
        {section === 'data' && (
          <section className="space-y-8">
            <div className="border border-[#111111] bg-[#0E0E0E] text-white p-8 sm:p-10 space-y-5">
              <span className="inline-block bg-[#F6D884] text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-bold uppercase tracking-[0.12em]">
                Planned Future Interface · Not Live for Production Use
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl">
                Openature Data — Scoped REST API &amp; Authenticated MCP
              </h2>
              <p className="max-w-3xl text-sm sm:text-base leading-relaxed text-white/75">
                Customers never receive direct database credentials. Once usage, source licensing,
                and access controls are validated, Openature plans to expose an authenticated
                service layer returning structured sustainability entities with source attribution,
                freshness timestamps, and uncertainty metadata.
              </p>

              <div className="grid gap-6 md:grid-cols-2 pt-3">
                <div className="border border-white/20 bg-[#161616] p-5 space-y-3">
                  <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[#B7F0B1]">
                    Proposed REST Endpoints (Planned)
                  </h3>
                  <ul className="space-y-2 font-mono text-xs text-white/85">
                    <li>GET /v1/entities</li>
                    <li>GET /v1/entities/{'{id}'}</li>
                    <li>GET /v1/entities/{'{id}'}/relationships</li>
                    <li>GET /v1/topics</li>
                    <li>POST /v1/search</li>
                    <li>POST /v1/research-requests</li>
                  </ul>
                </div>

                <div className="border border-white/20 bg-[#161616] p-5 space-y-3">
                  <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[#9AB2FF]">
                    Proposed MCP Tools (Planned)
                  </h3>
                  <ul className="space-y-2 font-mono text-xs text-white/85">
                    <li>search_entities</li>
                    <li>get_entity_profile</li>
                    <li>find_suppliers</li>
                    <li>explore_relationships</li>
                    <li>search_knowledge</li>
                    <li>get_source_evidence</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="max-w-2xl border border-[#111111] bg-[#FFFFFF] p-6 sm:p-8 space-y-4">
              <h3 className="font-editorial text-2xl">Interested in Licensed Data Access?</h3>
              <p className="text-sm text-[#5A5A55]">
                Leave your work email to join the technical design-partner list. We will only launch
                programmatic endpoints after licensing, rate-limiting, and security audits are
                complete.
              </p>
              <form
                onSubmit={(e) => handleWaitlist(e, 'data_api_waitlist')}
                className="flex flex-col sm:flex-row border border-[#111111]"
              >
                <label htmlFor="data-waitlist-email" className="sr-only">
                  Work email for API/MCP waitlist
                </label>
                <input
                  id="data-waitlist-email"
                  type="email"
                  required
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  placeholder="engineering@company.com"
                  className="flex-1 px-4 py-3 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={waitlistStatus === 'submitting'}
                  className="bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer transition-colors"
                >
                  Request Early Spec
                </button>
              </form>
              {waitlistMsg && <p className="text-xs font-medium text-[#111111]">{waitlistMsg}</p>}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
