import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Database, Download, Lock, ShieldCheck } from 'lucide-react';
import { SAMPLE_SHORTLIST_ROWS } from '../data/ecosystemData';
import { computeDatabaseCoverage } from '../data/blockSystemData';
import { EvidenceBadge } from './EvidenceBadge';
import { TreeBranchList } from './TreeBranchList';

interface LockedPreviewRow {
  maskedName: string;
  region: string;
  category: string;
  evidence: 'independently_verified' | 'corroborated' | 'source_reported';
}

const LOCKED_PREVIEW_ROWS: LockedPreviewRow[] = [
  {
    maskedName: 'Chiang Mai Bio-Fiber Packaging Co.',
    region: 'Northern Thailand',
    category: 'Compostable hospitality amenities & bulk refills',
    evidence: 'independently_verified',
  },
  {
    maskedName: 'Mekong Circular Glass Recovery',
    region: 'Ho Chi Minh City, Vietnam',
    category: 'Closed-loop bottle sanitization & F&B collection',
    evidence: 'corroborated',
  },
  {
    maskedName: 'Andaman Regenerative Textiles',
    region: 'Southern Thailand',
    category: 'Natural-dyed resort linens & smallholder cotton',
    evidence: 'source_reported',
  },
];

/**
 * BLK-10: Dataset Coverage & Source Inventory Meter
 * Clearly highlights total data-source records vs. free public preview.
 */
export const DatasetCoverageBanner: React.FC<{
  onUnlockClick?: () => void;
  dark?: boolean;
  className?: string;
}> = ({ onUnlockClick, dark = true, className = '' }) => {
  const coverage = computeDatabaseCoverage();

  return (
    <div
      data-block-id="BLK-10"
      className={`border p-6 sm:p-8 transition-colors ${
        dark
          ? 'bg-[#0E0E0E] text-[#FFFFFF] border-white/12'
          : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/12'
      } ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="max-w-xl">
          <div
            className={`inline-flex items-center gap-2 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] ${
              dark ? 'text-[#B7F0B1]' : 'text-[#5A5A55]'
            }`}
          >
            <Database className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Openature Research Dataset · Live Inventory</span>
          </div>
          <h3
            className={`mt-2.5 font-editorial text-2xl sm:text-3xl leading-tight ${
              dark ? 'text-white' : 'text-[#111111]'
            }`}
          >
            {coverage.totalSourceRecords} structured research entries indexed across Southeast Asia.
          </h3>
          <p className={`mt-2 text-xs sm:text-sm ${dark ? 'text-white/65' : 'text-[#5A5A55]'}`}>
            {coverage.publicPreviewRecords} open profiles are available to browse free. Unlock all{' '}
            {coverage.lockedFullAccessRecords} additional staged records, scoped impact metrics,
            and structured CSV/JSON exports with Full Database Access.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <div
            className={`font-mono text-3xl sm:text-4xl font-bold tabular-nums ${
              dark ? 'text-[#B7F0B1]' : 'text-[#111111]'
            }`}
          >
            {coverage.totalSourceRecords}
            <span
              className={`text-sm font-normal ml-1.5 ${
                dark ? 'text-white/50' : 'text-[#5A5A55]'
              }`}
            >
              total records
            </span>
          </div>
          {onUnlockClick ? (
            <button
              type="button"
              onClick={onUnlockClick}
              className={`inline-flex items-center gap-2 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                dark
                  ? 'bg-[#B7F0B1] hover:bg-white text-[#111111]'
                  : 'bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unlock Full Access</span>
            </button>
          ) : (
            <Link
              to="/for-business/research"
              className={`inline-flex items-center gap-2 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                dark
                  ? 'bg-[#B7F0B1] hover:bg-white text-[#111111]'
                  : 'bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unlock Full Access</span>
            </Link>
          )}
        </div>
      </div>

      {/* Coverage Ratio Bar */}
      <div className={`mt-6 pt-5 border-t ${dark ? 'border-white/10' : 'border-[#111111]/10'}`}>
        <div className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.08em] mb-2">
          <span className={`tabular-nums ${dark ? 'text-[#B7F0B1]' : 'text-[#111111] font-semibold'}`}>
            Open Public Preview · {coverage.publicPreviewRecords} ({coverage.publicRatioPercent}%)
          </span>
          <span className={`tabular-nums ${dark ? 'text-white/65' : 'text-[#5A5A55]'}`}>
            Full Database &amp; Research Vault · {coverage.lockedFullAccessRecords} locked
          </span>
        </div>
        <div className={`h-2 w-full overflow-hidden flex ${dark ? 'bg-white/10' : 'bg-[#ECECE7]'}`}>
          <div
            className={`h-full ${dark ? 'bg-[#B7F0B1]' : 'bg-[#111111]'}`}
            style={{ width: `${Math.max(4, coverage.publicRatioPercent)}%` }}
          />
          <div className={`h-full flex-1 ${dark ? 'bg-white/20' : 'bg-[#D6D6D0]'}`} />
        </div>

        {/* Source Sheet Breakdown */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {coverage.sheets.map((sheet) => (
            <div
              key={sheet.sheet}
              className={`border px-3.5 py-3 ${
                dark ? 'bg-[#161616] border-white/10' : 'bg-[#F6F6F3] border-[#111111]/8'
              }`}
            >
              <div
                className={`font-mono text-lg font-bold tabular-nums ${
                  dark ? 'text-white' : 'text-[#111111]'
                }`}
              >
                {sheet.entries}
              </div>
              <div
                className={`mt-0.5 font-mono text-[0.65rem] uppercase tracking-[0.08em] ${
                  dark ? 'text-[#B7F0B1]' : 'text-[#5A5A55]'
                }`}
              >
                {sheet.sheet}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * BLK-11: Inline Locked Database Preview & Paywall Gate
 * Shows 3 verified open sample rows followed by locked blurred rows + unlock overlay.
 */
export const LockedDatabasePreviewBlock: React.FC<{
  onUnlockClick?: () => void;
  dark?: boolean;
  className?: string;
}> = ({ onUnlockClick, dark = false, className = '' }) => {
  const coverage = computeDatabaseCoverage();

  return (
    <div
      data-block-id="BLK-11"
      className={`border overflow-hidden transition-colors ${
        dark
          ? 'border-white/12 bg-[#141414] text-white'
          : 'border-[#111111]/12 bg-[#FFFFFF] text-[#111111]'
      } ${className}`}
    >
      {/* Top Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 ${
          dark ? 'bg-[#0A0A0A] text-white border-b border-white/10' : 'bg-[#111111] text-white'
        }`}
      >
        <div className="flex items-center gap-2 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.12em]">
          <Database className="w-3.5 h-3.5 text-[#B7F0B1]" aria-hidden="true" />
          <span>Thailand &amp; SE Asia Sustainability Database</span>
        </div>
        <span className="font-mono text-[0.66rem] text-[#B7F0B1] tabular-nums uppercase">
          Showing 3 of {coverage.totalSourceRecords} records
        </span>
      </div>

      {/* 3 Open Sample Rows */}
      <div className={`divide-y ${dark ? 'divide-white/10' : 'divide-[#111111]/10'}`}>
        {SAMPLE_SHORTLIST_ROWS.slice(0, 3).map((row) => (
          <div
            key={row.supplierName}
            className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className={`font-editorial text-base ${dark ? 'text-white' : 'text-[#111111]'}`}>
                  {row.supplierName}
                </span>
                <span className={`font-mono text-[0.68rem] ${dark ? 'text-white/55' : 'text-[#5A5A55]'}`}>
                  {row.location}
                </span>
              </div>
              <p className={`mt-0.5 text-xs line-clamp-1 ${dark ? 'text-white/65' : 'text-[#5A5A55]'}`}>
                {row.whatTheyOffer}
              </p>
            </div>
            <div className="shrink-0">
              <EvidenceBadge state={row.evidenceState} invert={dark} />
            </div>
          </div>
        ))}
      </div>

      {/* Blurred Locked Rows + Clean Editorial Paywall Card */}
      <div
        className={`relative border-t ${
          dark ? 'border-white/10 bg-[#0E0E0E]' : 'border-[#111111]/10 bg-[#F6F6F3]'
        }`}
      >
        <div
          aria-hidden="true"
          className={`divide-y select-none pointer-events-none blur-[5px] opacity-45 ${
            dark ? 'divide-white/10' : 'divide-[#111111]/10'
          }`}
        >
          {LOCKED_PREVIEW_ROWS.map((row) => (
            <div
              key={row.maskedName}
              className="px-5 py-4 flex items-center justify-between gap-3"
            >
              <div>
                <div className={`font-editorial text-base ${dark ? 'text-white' : 'text-[#111111]'}`}>
                  {row.maskedName}
                </div>
                <div className={`text-xs ${dark ? 'text-white/60' : 'text-[#5A5A55]'}`}>
                  {row.region} · {row.category}
                </div>
              </div>
              <EvidenceBadge state={row.evidence} invert={dark} />
            </div>
          ))}
        </div>

        {/* Centered Unlock Gate Card */}
        <div
          className={`absolute inset-0 flex items-center justify-center p-4 bg-gradient-to-b ${
            dark
              ? 'from-[#0E0E0E]/40 via-[#0E0E0E]/85 to-[#0E0E0E]'
              : 'from-[#F6F6F3]/40 via-[#F6F6F3]/85 to-[#F6F6F3]'
          }`}
        >
          <div
            className={`w-full max-w-lg border shadow-[0_16px_40px_rgba(17,17,17,0.12)] p-5 sm:p-6 ${
              dark
                ? 'bg-[#181818] border-white/15 text-white'
                : 'bg-[#FFFFFF] border-[#111111]/15 text-[#111111]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full shrink-0 ${
                  dark ? 'bg-[#B7F0B1] text-[#111111]' : 'bg-[#111111] text-[#B7F0B1]'
                }`}
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <div className="font-editorial text-lg leading-snug">
                  +{coverage.lockedFullAccessRecords} more records in Full Database
                </div>
                <div
                  className={`font-mono text-[0.65rem] uppercase tracking-[0.08em] ${
                    dark ? 'text-white/60' : 'text-[#5A5A55]'
                  }`}
                >
                  Direct URLs · Scoped metrics · CSV / JSON export
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {onUnlockClick ? (
                <button
                  type="button"
                  onClick={onUnlockClick}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                    dark
                      ? 'bg-[#B7F0B1] hover:bg-white text-[#111111]'
                      : 'bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111]'
                  }`}
                >
                  <span>Unlock Full Access · $149</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <Link
                  to="/for-business/data"
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
                    dark
                      ? 'bg-[#B7F0B1] hover:bg-white text-[#111111]'
                      : 'bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111]'
                  }`}
                >
                  <span>Unlock Full Access · $149</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
              <Link
                to="/for-business/research"
                className={`inline-flex items-center gap-1.5 border px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
                  dark
                    ? 'border-white/25 hover:border-white text-white'
                    : 'border-[#111111]/20 hover:border-[#111111] text-[#111111]'
                }`}
              >
                <span>Request Custom Scan</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export type BillingCycle = 'one_time' | 'annual';

/**
 * BLK-12: Tiered Database & Research Payment Cards
 * Repeatable monetization block with One-Time vs Annual toggle and TreeBranchList inclusions.
 */
export const PaymentPlansBlock: React.FC<{
  dark?: boolean;
  className?: string;
}> = ({ dark = false, className = '' }) => {
  const coverage = computeDatabaseCoverage();
  const [billing, setBilling] = useState<BillingCycle>('one_time');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const dbPrice = billing === 'one_time' ? '$149' : '$39';
  const dbPeriod = billing === 'one_time' ? '/ one-time snapshot' : '/ month (billed annually)';

  return (
    <div data-block-id="BLK-12" className={`space-y-6 ${className}`}>
      {/* Header + Billing Toggle */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p
            className={`font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] ${
              dark ? 'text-[#B7F0B1]' : 'text-[#5A5A55]'
            }`}
          >
            Transparent Access Tiers · Editorial Independence Preserved
          </p>
          <h3 className={`mt-1.5 font-editorial text-2xl sm:text-3xl ${dark ? 'text-white' : 'text-[#111111]'}`}>
            Access the Openature Sustainability Database
          </h3>
        </div>

        <div
          role="group"
          aria-label="Database billing cycle"
          className={`inline-flex border p-1 font-mono text-[0.7rem] uppercase tracking-[0.08em] ${
            dark ? 'border-white/15 bg-[#161616]' : 'border-[#111111]/15 bg-[#FFFFFF]'
          }`}
        >
          <button
            type="button"
            onClick={() => setBilling('one_time')}
            aria-pressed={billing === 'one_time'}
            className={`px-3.5 py-1.5 transition-colors cursor-pointer ${
              billing === 'one_time'
                ? dark
                  ? 'bg-[#B7F0B1] text-[#111111] font-semibold'
                  : 'bg-[#111111] text-white font-semibold'
                : dark
                ? 'text-white/60 hover:text-white'
                : 'text-[#5A5A55] hover:text-[#111111]'
            }`}
          >
            One-Time Dataset
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            aria-pressed={billing === 'annual'}
            className={`px-3.5 py-1.5 transition-colors cursor-pointer ${
              billing === 'annual'
                ? dark
                  ? 'bg-[#B7F0B1] text-[#111111] font-semibold'
                  : 'bg-[#111111] text-white font-semibold'
                : dark
                ? 'text-white/60 hover:text-white'
                : 'text-[#5A5A55] hover:text-[#111111]'
            }`}
          >
            Annual Intelligence
          </button>
        </div>
      </div>

      {/* 3 Repeatable Payment Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Tier 1: Open Public Explorer */}
        <div
          className={`flex flex-col justify-between border p-6 ${
            dark ? 'border-white/12 bg-[#141414] text-white' : 'border-[#111111]/12 bg-[#FFFFFF] text-[#111111]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.1em]">
              <span className={dark ? 'text-white/60' : 'text-[#5A5A55]'}>01 · Public Access</span>
              <span
                className={`px-2 py-0.5 font-semibold ${
                  dark ? 'bg-white/12 text-white' : 'bg-[#ECECE7] text-[#111111]'
                }`}
              >
                Open
              </span>
            </div>
            <h4 className="mt-3 font-editorial text-2xl">Public Explorer</h4>
            <div className="mt-3 flex items-baseline gap-1.5 font-mono">
              <span className="text-3xl font-bold tabular-nums">$0</span>
              <span className={`text-xs ${dark ? 'text-white/60' : 'text-[#5A5A55]'}`}>
                / always free
              </span>
            </div>

            <TreeBranchList
              dark={dark}
              className="mt-5"
              items={[
                { label: `${coverage.publicPreviewRecords} open profiles`, detail: 'Full detail views' },
                { label: '6 pillar directories', detail: 'EN / TH / VI search' },
                { label: 'Journal & Manifesto', detail: 'Public field stories' },
              ]}
            />
          </div>

          <div className={`mt-6 pt-5 border-t ${dark ? 'border-white/10' : 'border-[#111111]/10'}`}>
            <Link
              to="/discover"
              className={`flex w-full items-center justify-center gap-2 border py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                dark
                  ? 'border-white/20 hover:border-white text-white hover:bg-white/10'
                  : 'border-[#111111]/20 hover:border-[#111111] text-[#111111] hover:bg-[#F6F6F3]'
              }`}
            >
              <span>Browse Free Directory</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Tier 2: Full Database Access (Featured Primary Payment Card) */}
        <div
          className={`relative flex flex-col justify-between border p-6 ${
            dark
              ? 'border-[#B7F0B1]/45 bg-[#191919] text-white'
              : 'border-[#111111]/25 bg-[#0E0E0E] text-white'
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-1 bg-[#B7F0B1]"
          />
          <div>
            <div className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.1em]">
              <span className="text-[#B7F0B1]">02 · Full Dataset</span>
              <span className="bg-[#B7F0B1] text-[#111111] px-2 py-0.5 font-semibold">
                {coverage.totalSourceRecords} Records
              </span>
            </div>
            <h4 className="mt-3 font-editorial text-2xl text-white">Full Database Access</h4>
            <div className="mt-3 flex items-baseline gap-1.5 font-mono">
              <span className="text-3xl font-bold text-[#B7F0B1] tabular-nums" data-testid="db-tier-price">
                {dbPrice}
              </span>
              <span className="text-xs text-white/60">{dbPeriod}</span>
            </div>

            <TreeBranchList
              dark
              className="mt-5"
              items={[
                { label: `All ${coverage.totalSourceRecords} source entries`, detail: '5 workbook sheets' },
                { label: '86 orgs + 59 impact metrics', detail: 'Scoped & source-linked' },
                { label: 'CSV & JSON export', detail: billing === 'annual' ? 'Quarterly updates' : 'Instant download' },
                { label: '510 topic aliases', detail: 'EN / TH / VI taxonomy' },
              ]}
            />
          </div>

          <div className="mt-6 pt-5 border-t border-white/12">
            <button
              type="button"
              onClick={() => setSelectedPlan(`Full Database Access (${dbPrice} ${dbPeriod})`)}
              className="flex w-full items-center justify-center gap-2 bg-[#B7F0B1] hover:bg-white text-[#111111] py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unlock Full Database</span>
            </button>
          </div>
        </div>

        {/* Tier 3: Custom Human-Verified Research */}
        <div
          className={`flex flex-col justify-between border p-6 ${
            dark ? 'border-white/12 bg-[#141414] text-white' : 'border-[#111111]/12 bg-[#FFFFFF] text-[#111111]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.1em]">
              <span className={dark ? 'text-white/60' : 'text-[#5A5A55]'}>03 · B2B Research</span>
              <span className="bg-[#9AB2FF]/45 text-[#111111] px-2 py-0.5 font-semibold">
                Human Desk
              </span>
            </div>
            <h4 className="mt-3 font-editorial text-2xl">Custom Research Sprint</h4>
            <div className="mt-3 flex items-baseline gap-1.5 font-mono">
              <span className="text-3xl font-bold tabular-nums">$250–$2k</span>
              <span className={`text-xs ${dark ? 'text-white/60' : 'text-[#5A5A55]'}`}>
                / scoped pilot
              </span>
            </div>

            <TreeBranchList
              dark={dark}
              className="mt-5"
              items={[
                { label: 'Tailored supplier scan', detail: 'Thailand & SE Asia' },
                { label: 'Direct source checks', detail: 'Commercial fit & MOQs' },
                { label: 'Open uncertainties log', detail: 'Zero greenwash claims' },
                { label: 'Brief + structured CSV', detail: '1–2 week turnaround' },
              ]}
            />
          </div>

          <div className={`mt-6 pt-5 border-t ${dark ? 'border-white/10' : 'border-[#111111]/10'}`}>
            <Link
              to="/for-business/research"
              className={`flex w-full items-center justify-center gap-2 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                dark
                  ? 'bg-white text-[#111111] hover:bg-[#B7F0B1]'
                  : 'bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111]'
              }`}
            >
              <span>Commission Research</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Selection Confirmation Preview + Trust Bar */}
      {selectedPlan && (
        <div
          role="status"
          className={`border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            dark
              ? 'border-[#B7F0B1]/40 bg-[#B7F0B1]/15 text-white'
              : 'border-[#111111]/15 bg-[#B7F0B1]/25 text-[#111111]'
          }`}
        >
          <div className="flex items-start gap-3">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[#B7F0B1] shrink-0 mt-0.5">
              <Check className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <div className="font-editorial text-base">Selected: {selectedPlan}</div>
              <p className={`text-xs mt-0.5 ${dark ? 'text-white/75' : 'text-[#5A5A55]'}`}>
                Payment checkout prototype state. Proceed to our B2B Research &amp; Data Desk to
                request invoice onboarding and receive your export package.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/for-business/research"
              className="inline-flex items-center gap-1.5 bg-[#111111] text-white px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] hover:bg-[#111111]/85"
            >
              <span>Continue to Request</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setSelectedPlan(null)}
              className={`px-3 py-2 font-mono text-xs uppercase cursor-pointer ${
                dark ? 'text-white/70 hover:text-white' : 'text-[#5A5A55] hover:text-[#111111]'
              }`}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div
        className={`flex flex-wrap items-center justify-between gap-3 pt-1 font-mono text-[0.68rem] uppercase tracking-[0.08em] ${
          dark ? 'text-white/60' : 'text-[#5A5A55]'
        }`}
      >
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck
            className={`w-3.5 h-3.5 ${dark ? 'text-[#B7F0B1]' : 'text-[#111111]'}`}
            aria-hidden="true"
          />
          <span>Editorial firewall: Paid database access never alters public search rankings</span>
        </span>
        <Link
          to="/methodology"
          className={`hover:underline underline-offset-4 ${dark ? 'text-white' : 'text-[#111111]'}`}
        >
          Read verification methodology ↗
        </Link>
      </div>
    </div>
  );
};
