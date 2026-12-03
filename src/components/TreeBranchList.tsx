import React from 'react';

export interface TreeBranchItem {
  label: string;
  detail?: string;
}

interface TreeBranchListProps {
  items: TreeBranchItem[];
  dark?: boolean;
  className?: string;
}

/**
 * Clean vertical tree-branch enumeration with rounded-L connectors,
 * replacing dense prose paragraphs on overview cards with scannable items.
 */
export const TreeBranchList: React.FC<TreeBranchListProps> = ({
  items,
  dark = false,
  className = '',
}) => {
  if (!items.length) return null;

  const lineBorder = dark ? 'border-[#3A3A3A]' : 'border-[#D6D6D0]';
  const labelColor = dark ? 'text-white/95' : 'text-[#111111]';
  const detailColor = dark ? 'text-white/50' : 'text-[#5A5A55]';

  return (
    <ul className={`space-y-1.5 pl-3.5 ${className}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <li key={`${item.label}-${idx}`} className="relative pl-5 text-xs sm:text-[0.8rem] leading-snug">
            {/* Continuing vertical trunk starting cleanly below the rounded curve */}
            {!isLast && (
              <span
                aria-hidden="true"
                className={`absolute left-0 top-[0.65rem] -bottom-2 border-l ${lineBorder}`}
              />
            )}
            {/* Smooth rounded-L branch curve into this row */}
            <span
              aria-hidden="true"
              className={`absolute left-0 -top-1.5 h-[1.05rem] w-3.5 border-l border-b rounded-bl-[6px] ${lineBorder}`}
            />
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
              <span className={`font-medium ${labelColor}`}>{item.label}</span>
              {item.detail && (
                <span className={`truncate ${detailColor}`}>{item.detail}</span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
};
