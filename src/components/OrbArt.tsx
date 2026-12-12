import React from 'react';
import { ORB_DEFS } from '../data/gameData';
import { OrbGrade } from '../types/game';

interface OrbArtProps {
  grade: OrbGrade;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  title?: string;
}

const SIZE_CLASSES: Record<NonNullable<OrbArtProps['size']>, string> = {
  xs: 'w-8 h-8',
  sm: 'w-11 h-11',
  md: 'w-14 h-14',
  lg: 'w-16 h-16',
};

const FRAME_CLASSES: Record<OrbGrade, string> = {
  COMMON: 'border-[#7E899E] bg-[#141820]',
  RARE: 'border-[#4BA3E3] bg-[#0D1A2B]',
  EPIC: 'border-[#A855F7] bg-[#1C102B]',
  LEGENDARY: 'border-[#E5A93C] bg-[#24180A]',
  MYTHIC: 'border-[#FF5E42] bg-[#290D0B]',
};

const PALETTE: Record<
  OrbGrade,
  {
    coreLight: string;
    coreMid: string;
    coreDark: string;
    halo: string;
    ring: string;
    spark: string;
  }
> = {
  COMMON: {
    coreLight: '#F1F5F9',
    coreMid: '#94A3B8',
    coreDark: '#334155',
    halo: 'rgba(148, 163, 184, 0.32)',
    ring: '#CBD5E1',
    spark: '#FFFFFF',
  },
  RARE: {
    coreLight: '#E0F2FE',
    coreMid: '#38BDF8',
    coreDark: '#0369A1',
    halo: 'rgba(56, 189, 248, 0.45)',
    ring: '#7DD3FC',
    spark: '#F0F9FF',
  },
  EPIC: {
    coreLight: '#F3E8FF',
    coreMid: '#A855F7',
    coreDark: '#581C87',
    halo: 'rgba(168, 85, 247, 0.52)',
    ring: '#D8B4FE',
    spark: '#FAF5FF',
  },
  LEGENDARY: {
    coreLight: '#FEF9C3',
    coreMid: '#F59E0B',
    coreDark: '#92400E',
    halo: 'rgba(245, 158, 11, 0.58)',
    ring: '#FDE047',
    spark: '#FFFBEB',
  },
  MYTHIC: {
    coreLight: '#FFE4E6',
    coreMid: '#EF4444',
    coreDark: '#7F1D1D',
    halo: 'rgba(255, 94, 66, 0.68)',
    ring: '#FDBA74',
    spark: '#FFF7ED',
  },
};

export const OrbArt: React.FC<OrbArtProps> = ({ grade, size = 'md', className = '', onClick, title }) => {
  const uid = React.useId().replace(/:/g, '');
  const pal = PALETTE[grade];
  const def = ORB_DEFS[grade];

  return (
    <div
      onClick={onClick}
      className={`relative shrink-0 rounded-xl border p-0.5 flex items-center justify-center overflow-hidden shadow-inner ${SIZE_CLASSES[size]} ${FRAME_CLASSES[grade]} ${
        onClick ? 'cursor-pointer hover:brightness-110 hover:ring-2 hover:ring-[#E5BC66]/80 transition-all' : ''
      } ${className}`}
      title={title ?? `${def.name} (${def.hanja}) · 능력치 +${def.statGain}${onClick ? ' (클릭 시 상세정보)' : ''}`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full select-none" aria-label={def.name}>
        <defs>
          <radialGradient id={`orb-halo-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={pal.halo} />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
          <radialGradient id={`orb-sphere-${uid}`} cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor={pal.coreLight} />
            <stop offset="48%" stopColor={pal.coreMid} />
            <stop offset="100%" stopColor={pal.coreDark} />
          </radialGradient>
        </defs>

        <circle cx="32" cy="32" r="28" fill={`url(#orb-halo-${uid})`} />

        {(grade === 'EPIC' || grade === 'LEGENDARY' || grade === 'MYTHIC') && (
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="10"
            transform="rotate(-24 32 32)"
            fill="none"
            stroke={pal.ring}
            strokeWidth={grade === 'MYTHIC' ? '2' : '1.4'}
            strokeDasharray={grade === 'EPIC' ? '4 2' : undefined}
            opacity="0.85"
          />
        )}

        {grade === 'MYTHIC' && (
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="10"
            transform="rotate(24 32 32)"
            fill="none"
            stroke="#FDE047"
            strokeWidth="1.5"
            opacity="0.8"
          />
        )}

        <circle
          cx="32"
          cy="32"
          r="17.5"
          fill={`url(#orb-sphere-${uid})`}
          stroke={pal.ring}
          strokeWidth="1.6"
        />

        {/* Inner Star-Soul Crest */}
        <path
          d="M32 21 L35 29 L43 32 L35 35 L32 43 L29 35 L21 32 L29 29 Z"
          fill={pal.spark}
          fillOpacity={grade === 'COMMON' ? '0.45' : '0.78'}
        />

        {/* Glossy Highlight */}
        <ellipse
          cx="25.5"
          cy="24.5"
          rx="5"
          ry="2.8"
          transform="rotate(-32 25.5 24.5)"
          fill="#FFFFFF"
          fillOpacity="0.65"
        />

        {(grade === 'LEGENDARY' || grade === 'MYTHIC') && (
          <>
            <circle cx="15" cy="18" r="1.5" fill={pal.spark} />
            <circle cx="50" cy="46" r="1.7" fill={pal.spark} />
            <circle cx="48" cy="16" r="1.3" fill="#FDE047" />
          </>
        )}
      </svg>
    </div>
  );
};
