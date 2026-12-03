import React from 'react';
import { CATEGORIES } from '../data/openatureData';
import type { CategorySlug, VerificationStatus } from '../types/domain';

interface CategoryLineProps {
  categorySlug: CategorySlug;
  className?: string;
  invert?: boolean;
}

/**
 * Semantic SDG color indicator without using SDG icons or logos.
 */
export const CategoryLine: React.FC<CategoryLineProps> = ({
  categorySlug,
  className = '',
  invert = false,
}) => {
  const category = CATEGORIES.find((c) => c.slug === categorySlug);
  if (!category) return null;

  return (
    <span
      className={`inline-flex items-center gap-2 font-mono text-[0.68rem] font-medium uppercase tracking-[0.08em] ${
        invert ? 'text-white' : 'text-[#111111]'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="inline-block h-2.5 w-2.5 shrink-0"
        style={{ backgroundColor: category.sdgColor }}
      />
      <span>{category.shortName}</span>
    </span>
  );
};

interface ProvenanceMetaProps {
  verificationStatus: VerificationStatus;
  checkedDate?: string;
  extra?: string;
  className?: string;
}

const STATUS_LABELS: Record<VerificationStatus, { text: string; bg: string; fg: string }> = {
  organizer_confirmed: { text: 'Organizer confirmed', bg: 'bg-[#B7F0B1]', fg: 'text-[#111111]' },
  source_checked: { text: 'Source reviewed', bg: 'bg-[#111111]', fg: 'text-[#FFFFFF]' },
  research_lead: { text: 'Research lead', bg: 'bg-[#ECECE7]', fg: 'text-[#111111]' },
  demo_preview: { text: 'Demo preview', bg: 'bg-[#F6D884]', fg: 'text-[#111111]' },
};

export const ProvenanceMeta: React.FC<ProvenanceMetaProps> = ({
  verificationStatus,
  checkedDate,
  extra,
  className = '',
}) => {
  const badge = STATUS_LABELS[verificationStatus];
  return (
    <div
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.68rem] text-[#5A5A55] ${className}`}
    >
      <span
        className={`inline-block px-1.5 py-0.5 uppercase tracking-[0.06em] font-semibold ${badge.bg} ${badge.fg}`}
      >
        {badge.text}
      </span>
      {extra && <span>{extra}</span>}
      {checkedDate && (
        <>
          <span aria-hidden="true">/</span>
          <span className="tabular-nums">Checked {checkedDate}</span>
        </>
      )}
    </div>
  );
};
