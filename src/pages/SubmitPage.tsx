import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { CITIES } from '../data/openatureData';
import { TOPIC_DOMAINS } from '../data/ecosystemData';
import type { SubmissionPayload } from '../types/domain';
import { validateSubmissionPayload } from '../lib/directory';
import { SelectField } from '../components/SelectField';

const INITIAL_FORM: SubmissionPayload = {
  kind: 'businesses',
  name: '',
  city: 'Chiang Mai',
  country: 'Thailand',
  category: 'regenerative-food-agriculture',
  description: '',
  sourceUrl: '',
  contactOrJoinUrl: '',
  proposedDate: '',
  timezone: 'Asia/Bangkok',
  accessNotes: '',
  submitterName: '',
  submitterEmail: '',
  consentGiven: false,
};

const PILLAR_KIND_OPTIONS: { id: SubmissionPayload['kind']; label: string }[] = [
  { id: 'businesses', label: 'Business' },
  { id: 'people', label: 'Person' },
  { id: 'places', label: 'Place' },
  { id: 'communities', label: 'Community' },
  { id: 'experiences', label: 'Experience' },
  { id: 'knowledge', label: 'Knowledge' },
  { id: 'update', label: 'Listing Update' },
];

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Bangkok', label: 'Asia/Bangkok (ICT, UTC+7)' },
  { value: 'Asia/Ho_Chi_Minh', label: 'Asia/Ho_Chi_Minh (ICT, UTC+7)' },
  { value: 'Asia/Phnom_Penh', label: 'Asia/Phnom_Penh (ICT, UTC+7)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT, UTC+8)' },
  { value: 'Asia/Makassar', label: 'Asia/Makassar (WITA, UTC+8)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (JST, UTC+9)' },
];

export const SubmitPage: React.FC = () => {
  const [form, setForm] = useState<SubmissionPayload>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{ id: string; message: string } | null>(null);

  const handleField = <K extends keyof SubmissionPayload>(key: K, value: SubmissionPayload[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const clientErrors = validateSubmissionPayload(form);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setServerError(data.error || 'Please review the highlighted fields.');
      } else {
        setReceipt({ id: data.id, message: data.message });
        setForm(INITIAL_FORM);
      }
    } catch {
      setServerError('Unable to reach the Openature server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const topicOptions = TOPIC_DOMAINS.map((t) => ({
    value: t.slug,
    label: `${t.number}. ${t.name}`,
  }));

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <div className="mx-auto max-w-[960px] px-6 md:px-10">
        <header className="border-b border-[#111111] pb-8">
          <span className="inline-block bg-[#B7F0B1] text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
            Open Ecosystem Contribution
          </span>
          <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.04]">
            Nominate a Record
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5A5A55]">
            Nominate a business, practitioner, place, community, public experience, or practical
            knowledge resource—or suggest a correction. All entries enter our private editorial
            review queue and never publish automatically without source checks.
          </p>
        </header>

        {receipt ? (
          <section className="mt-10 border border-[#111111] bg-[#FFFFFF] p-8 md:p-10 space-y-5">
            <div className="inline-flex items-center gap-2.5 bg-[#B7F0B1] text-[#111111] px-2.5 py-1">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em]">
                Submission queued for review
              </span>
            </div>
            <h2 className="font-editorial text-3xl text-[#111111]">
              Thank you for contributing to Openature.
            </h2>
            <p className="text-sm leading-relaxed text-[#5A5A55]">{receipt.message}</p>
            <p className="font-mono text-xs text-[#5A5A55]">Reference ID: {receipt.id}</p>
            <div className="pt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="px-6 py-3 bg-[#111111] text-white font-mono text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer hover:bg-[#B7F0B1] hover:text-[#111111] border border-[#111111] transition-colors"
              >
                Submit another record
              </button>
              <Link
                to="/discover"
                className="px-6 py-3 border border-[#111111] font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:bg-[#ECECE7] transition-colors"
              >
                Return to Discover
              </Link>
            </div>
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-10 space-y-8 bg-[#FFFFFF] border border-[#111111] p-6 sm:p-10"
          >
            {/* Kind */}
            <div>
              <fieldset>
                <legend className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#5A5A55] mb-3">
                  Which ecosystem pillar are you nominating?
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PILLAR_KIND_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleField('kind', opt.id)}
                      className={`py-2.5 px-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                        form.kind === opt.id
                          ? 'bg-[#111111] text-[#B7F0B1] border-[#111111]'
                          : 'bg-[#F6F6F3] text-[#111111] border-[#111111]/25 hover:border-[#111111]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* Name & Topic Domain */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sub-name"
                  className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                >
                  Record name *
                </label>
                <input
                  id="sub-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => handleField('name', e.target.value)}
                  placeholder="e.g. Chiang Mai Organic Refill Collective"
                  className="w-full h-11 px-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
                />
                {errors.name && <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.name}</p>}
              </div>

              <div>
                <SelectField
                  id="sub-category"
                  label="Primary topic domain *"
                  value={form.category}
                  onChange={(val) => handleField('category', val)}
                  options={topicOptions}
                />
                {errors.category && (
                  <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.category}</p>
                )}
              </div>
            </div>

            {/* City & Country */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sub-city"
                  className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                >
                  City or locality *
                </label>
                <input
                  id="sub-city"
                  type="text"
                  list="openature-city-suggestions"
                  value={form.city}
                  onChange={(e) => handleField('city', e.target.value)}
                  placeholder="Chiang Mai, Bangkok, Da Nang, Ubud..."
                  className="w-full h-11 px-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
                />
                <datalist id="openature-city-suggestions">
                  {CITIES.map((c) => (
                    <option key={c.slug} value={c.name} />
                  ))}
                  <option value="Bangkok" />
                  <option value="Chiang Dao" />
                  <option value="Phuket" />
                </datalist>
                {errors.city && <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.city}</p>}
              </div>

              <div>
                <label
                  htmlFor="sub-country"
                  className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                >
                  Country / Region
                </label>
                <input
                  id="sub-country"
                  type="text"
                  value={form.country}
                  onChange={(e) => handleField('country', e.target.value)}
                  placeholder="Thailand, Vietnam, Indonesia..."
                  className="w-full h-11 px-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="sub-description"
                className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
              >
                Summary, practical details &amp; verifiable context *
              </label>
              <textarea
                id="sub-description"
                rows={4}
                value={form.description}
                onChange={(e) => handleField('description', e.target.value)}
                placeholder="Describe what they do, observable practices, how people or businesses can connect, and any relevant evidence links..."
                className="w-full p-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.description}</p>
              )}
            </div>

            {/* Source URL & Join Link */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sub-source-url"
                  className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                >
                  Official primary source URL *
                </label>
                <input
                  id="sub-source-url"
                  type="url"
                  value={form.sourceUrl}
                  onChange={(e) => handleField('sourceUrl', e.target.value)}
                  placeholder="https://official-site.org"
                  className="w-full h-11 px-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
                />
                {errors.sourceUrl && (
                  <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.sourceUrl}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="sub-join-url"
                  className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                >
                  Public registration or contact URL (optional)
                </label>
                <input
                  id="sub-join-url"
                  type="url"
                  value={form.contactOrJoinUrl}
                  onChange={(e) => handleField('contactOrJoinUrl', e.target.value)}
                  placeholder="https://..."
                  className="w-full h-11 px-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
                />
                {errors.contactOrJoinUrl && (
                  <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.contactOrJoinUrl}</p>
                )}
              </div>
            </div>

            {/* Date & Timezone */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sub-date"
                  className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                >
                  Scheduled date &amp; local time (if experience/event)
                </label>
                <input
                  id="sub-date"
                  type="datetime-local"
                  value={form.proposedDate}
                  onChange={(e) => handleField('proposedDate', e.target.value)}
                  className="w-full h-11 px-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>

              <SelectField
                id="sub-timezone"
                label="Local timezone"
                value={form.timezone}
                onChange={(val) => handleField('timezone', val)}
                options={TIMEZONE_OPTIONS}
              />
            </div>

            {/* Accessibility & Safety */}
            <div>
              <label
                htmlFor="sub-access"
                className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
              >
                Access, languages, or participation notes (optional)
              </label>
              <input
                id="sub-access"
                type="text"
                value={form.accessNotes}
                onChange={(e) => handleField('accessNotes', e.target.value)}
                placeholder="e.g. Open to public, book ahead, Thai & English, wheelchair accessible"
                className="w-full h-11 px-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
              />
            </div>

            {/* Private Submitter Details */}
            <div className="pt-6 border-t border-[#111111]/15 space-y-5">
              <p className="text-xs text-[#5A5A55]">
                Your contact information stays strictly private inside the editorial review queue
                and is never displayed publicly.
              </p>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="sub-your-name"
                    className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                  >
                    Your name (optional)
                  </label>
                  <input
                    id="sub-your-name"
                    type="text"
                    value={form.submitterName}
                    onChange={(e) => handleField('submitterName', e.target.value)}
                    placeholder="Optional"
                    className="w-full h-11 px-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sub-your-email"
                    className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                  >
                    Your email (kept private) *
                  </label>
                  <input
                    id="sub-your-email"
                    type="email"
                    value={form.submitterEmail}
                    onChange={(e) => handleField('submitterEmail', e.target.value)}
                    placeholder="name@example.org"
                    className="w-full h-11 px-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
                  />
                  {errors.submitterEmail && (
                    <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.submitterEmail}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="inline-flex items-start gap-3 text-xs text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.consentGiven}
                    onChange={(e) => handleField('consentGiven', e.target.checked)}
                    className="mt-0.5 accent-[#111111]"
                  />
                  <span>
                    I confirm this information comes from a public or authorized source and consent
                    to Openature editors reviewing it before publication. *
                  </span>
                </label>
                {errors.consentGiven && (
                  <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.consentGiven}</p>
                )}
              </div>
            </div>

            {serverError && (
              <div
                role="alert"
                className="p-3.5 bg-[#FEF2F2] border border-[#B91C1C]/40 text-xs text-[#B91C1C]"
              >
                {serverError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="font-mono text-xs text-[#5A5A55]">* Required fields</span>
              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3.5 bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] border border-[#111111] font-mono text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit for editorial review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
