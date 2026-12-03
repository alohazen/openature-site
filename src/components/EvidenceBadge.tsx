import React from 'react';
import type { EvidenceState } from '../types/ecosystem';
import { resolveSingleEvidenceBadge, type SingleBadgeKind } from '../lib/ecosystem';

interface EvidenceBadgeProps {
  state: EvidenceState;
  isSample?: boolean;
  isArchived?: boolean;
  lastReviewed?: string;
  invert?: boolean;
  className?: string;
}

const BADGE_STYLES: Record<
  SingleBadgeKind,
  { bg: string; fg: string; darkBg: string; darkFg: string }
> = {
  verified: {
    bg: 'bg-[#B7F0B1]',
    fg: 'text-[#111111]',
    darkBg: 'bg-[#B7F0B1]',
    darkFg: 'text-[#111111]',
  },
  from_source: {
    bg: 'bg-[#ECECE7]',
    fg: 'text-[#111111]',
    darkBg: 'bg-white/15',
    darkFg: 'text-white',
  },
  needs_review: {
    bg: 'bg-[#9AB2FF]/45',
    fg: 'text-[#111111]',
    darkBg: 'bg-[#9AB2FF]',
    darkFg: 'text-[#111111]',
  },
  outdated: {
    bg: 'bg-[#ECECE7]',
    fg: 'text-[#5A5A55]',
    darkBg: 'bg-white/10',
    darkFg: 'text-white/70',
  },
  sample: {
    bg: 'bg-[#F6D884]',
    fg: 'text-[#111111]',
    darkBg: 'bg-[#F6D884]',
    darkFg: 'text-[#111111]',
  },
  archived: {
    bg: 'bg-[#ECECE7]',
    fg: 'text-[#5A5A55]',
    darkBg: 'bg-white/12',
    darkFg: 'text-white/75',
  },
};

export const EvidenceBadge: React.FC<EvidenceBadgeProps> = ({
  state,
  isSample = false,
  isArchived = false,
  lastReviewed,
  invert = false,
  className = '',
}) => {
  const resolved = resolveSingleEvidenceBadge(state, { isSample, isArchived });
  const style = BADGE_STYLES[resolved.kind];

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.65rem] ${
        invert ? 'text-white/60' : 'text-[#5A5A55]'
      } ${className}`}
    >
      <span
        data-evidence-badge="true"
        title={resolved.description}
        className={`inline-block px-2 py-0.5 uppercase tracking-[0.06em] font-semibold ${
          invert ? `${style.darkBg} ${style.darkFg}` : `${style.bg} ${style.fg}`
        }`}
      >
        {resolved.label}
      </span>
      {lastReviewed && (
        <>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Checked {lastReviewed}</span>
        </>
      )}
    </div>
  );
};

