import React from 'react';
import {
  BookOpen,
  Building2,
  Compass,
  MapPin,
  UserRound,
  Users,
} from 'lucide-react';
import type { PillarType } from '../types/ecosystem';

interface PillarIconProps {
  pillar: PillarType;
  className?: string;
  strokeWidth?: number;
  framed?: boolean;
  dark?: boolean;
  accentColor?: string;
}

const ICON_MAP: Record<PillarType, React.FC<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>> = {
  businesses: Building2,
  people: UserRound,
  places: MapPin,
  communities: Users,
  experiences: Compass,
  knowledge: BookOpen,
};

export const PillarIcon: React.FC<PillarIconProps> = ({
  pillar,
  className = 'w-4 h-4',
  strokeWidth = 1.85,
  framed = false,
  dark = false,
  accentColor,
}) => {
  const Icon = ICON_MAP[pillar];

  if (!framed) {
    return <Icon className={className} strokeWidth={strokeWidth} aria-hidden={true} />;
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full shrink-0 transition-colors ${
        dark
          ? 'bg-white text-[#111111]'
          : accentColor
          ? 'text-[#111111]'
          : 'bg-[#111111] text-[#FFFFFF]'
      }`}
      style={!dark && accentColor ? { backgroundColor: accentColor } : undefined}
    >
      <Icon className={className} strokeWidth={strokeWidth} aria-hidden={true} />
    </span>
  );
};
