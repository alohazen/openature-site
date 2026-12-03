import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  className?: string;
  selectClassName?: string;
  ariaLabel?: string;
  compact?: boolean;
  dark?: boolean;
}

/**
 * Polished 0px Swiss select control with `appearance-none` and a pixel-centered
 * custom ChevronDown icon so dropdown indicators align crisply across all browsers.
 */
export const SelectField: React.FC<SelectFieldProps> = ({
  id,
  label,
  value,
  onChange,
  options,
  className = '',
  selectClassName = '',
  ariaLabel,
  compact = false,
  dark = false,
}) => {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id}
          className={`block font-mono text-[0.68rem] uppercase tracking-[0.12em] mb-1.5 ${
            dark ? 'text-white/60' : 'text-[#5A5A55]'
          }`}
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <select
          id={id}
          aria-label={ariaLabel || label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full appearance-none cursor-pointer transition-colors focus:outline-none ${
            compact ? 'h-9 pl-3 pr-8 text-xs font-mono' : 'h-11 pl-3.5 pr-10 text-sm'
          } ${
            dark
              ? 'bg-[#161616] text-white border border-white/25 hover:border-white/60 focus:border-[#B7F0B1]'
              : 'bg-[#FFFFFF] text-[#111111] border border-[#111111]/25 hover:border-[#111111] focus:border-[#111111]'
          } ${selectClassName}`}
        >
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              className={dark ? 'bg-[#161616] text-white' : 'bg-[#FFFFFF] text-[#111111]'}
            >
              {opt.label}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-0 top-0 bottom-0 flex items-center justify-center border-l ${
            compact ? 'w-8' : 'w-10'
          } ${
            dark
              ? 'border-white/15 text-white/75'
              : 'border-[#111111]/12 text-[#111111]'
          }`}
        >
          <ChevronDown className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} strokeWidth={1.85} />
        </span>
      </div>
    </div>
  );
};
