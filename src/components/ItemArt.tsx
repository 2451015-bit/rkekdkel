import React, { useState } from 'react';
import { ItemSlot, Rarity, WeaponType } from '../types/game';

interface ItemArtProps {
  src?: string;
  name: string;
  rarity?: Rarity;
  slot?: ItemSlot;
  weaponType?: WeaponType;
  isFlag?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP: Record<NonNullable<ItemArtProps['size']>, string> = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12',
  md: 'w-14 h-14',
  lg: 'w-16 h-16',
};

const RARITY_BORDER: Record<Rarity, string> = {
  COMMON: 'border-[#656C78]',
  RARE: 'border-[#4F94D4]',
  EPIC: 'border-[#B277E0]',
  LEGENDARY: 'border-[#E5B85C]',
};

const RARITY_BG: Record<Rarity, string> = {
  COMMON: 'bg-gradient-to-b from-[#232933] to-[#13171E]',
  RARE: 'bg-gradient-to-b from-[#1A3352] to-[#0E1A2B]',
  EPIC: 'bg-gradient-to-b from-[#3B1E54] via-[#28153C] to-[#140D1E]',
  LEGENDARY: 'bg-gradient-to-b from-[#543713] via-[#311F0D] to-[#171009]',
};

const RARITY_GLOW: Record<Rarity, string> = {
  COMMON: 'rgba(158, 164, 176, 0.2)',
  RARE: 'rgba(79, 148, 212, 0.45)',
  EPIC: 'rgba(178, 119, 224, 0.5)',
  LEGENDARY: 'rgba(245, 184, 72, 0.58)',
};

function getFlagPalette(name: string, rarity: Rarity) {
  const isFire = name.includes('무쌍') || name.includes('주작') || name.includes('공성') || name.includes('도보');
  const isAzure = name.includes('청룡') || name.includes('경기병') || name.includes('궁병');
  const isSage = name.includes('와룡') || name.includes('책사');

  if (rarity === 'LEGENDARY') {
    return {
      pole: '#F2C96B',
      clothA: isFire ? '#9F231E' : isSage ? '#2A4E86' : isAzure ? '#1D6B68' : '#8A241E',
      clothB: '#D49A37',
      trim: '#FFE394',
      emblem: '#FFF4CE',
      glow: 'rgba(245, 188, 72, 0.45)',
    };
  }
  if (rarity === 'EPIC') {
    return {
      pole: '#DFC389',
      clothA: isAzure ? '#1D6B68' : isSage ? '#2A4E86' : '#5B2C84',
      clothB: isAzure ? '#2E9B84' : isSage ? '#4A7BC0' : '#8A48BF',
      trim: '#E2B4FA',
      emblem: '#FAF0FF',
      glow: 'rgba(178, 119, 224, 0.35)',
    };
  }
  if (rarity === 'RARE') {
    return {
      pole: '#C4AA80',
      clothA: isFire ? '#7D2929' : '#244F82',
      clothB: isFire ? '#A63A3A' : '#3C7EC4',
      trim: '#8AC2F8',
      emblem: '#EAF5FF',
      glow: 'rgba(79, 148, 212, 0.28)',
    };
  }
  return {
    pole: '#9C8A70',
    clothA: '#3A4352',
    clothB: '#535F72',
    trim: '#A8B2C2',
    emblem: '#EAE6DF',
    glow: 'rgba(158, 164, 176, 0.15)',
  };
}

const TroopFlagFallbackArt: React.FC<{ name: string; rarity: Rarity }> = ({ name, rarity }) => {
  const pal = getFlagPalette(name, rarity);
  const uid = React.useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 64 64"
      className="w-full h-full select-none"
      aria-label={`${name} 깃발`}
    >
      <defs>
        <linearGradient id={`cloth-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={pal.clothA} />
          <stop offset="100%" stopColor={pal.clothB} />
        </linearGradient>
        <radialGradient id={`halo-${uid}`} cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor={pal.glow} />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>

      <circle cx="34" cy="30" r="24" fill={`url(#halo-${uid})`} />

      <path
        d="M18 12 L55 15 L48 22 L56 29 L48 35 L54 42 L18 44 Z"
        fill={`url(#cloth-${uid})`}
        stroke={pal.trim}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M27 28 L33 20 L39 28 L33 36 Z"
        fill={pal.emblem}
        stroke={pal.trim}
        strokeWidth="1"
      />
      <line
        x1="18"
        y1="8"
        x2="18"
        y2="57"
        stroke={pal.pole}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <polygon points="18,4 21.5,10.5 14.5,10.5" fill="#FFE394" />
    </svg>
  );
};

type FallbackKind = 'WINE' | 'STONES' | 'SCROLL' | 'BOOK' | 'HORSE' | 'FEED' | 'HOOF';

function inferFallbackKind(name: string, src?: string): FallbackKind {
  const s = `${name} ${src ?? ''}`.toLowerCase();
  if (s.includes('마패') || s.includes('군마') || s.includes('소환패')) return 'HORSE';
  if (s.includes('먹이') || s.includes('건초')) return 'FEED';
  if (s.includes('말굽') || s.includes('편자')) return 'HOOF';
  if (s.includes('명주') || s.includes('두강주') || s.includes('술') || s.includes('wine')) return 'WINE';
  if (s.includes('수련석') || s.includes('제련석') || s.includes('백련') || s.includes('stone')) return 'STONES';
  if (s.includes('병서') || s.includes('book')) return 'BOOK';
  return 'SCROLL';
}

const SupplyFallbackArt: React.FC<{ name: string; src?: string; rarity: Rarity }> = ({
  name,
  src,
  rarity,
}) => {
  const kind = inferFallbackKind(name, src);
  const uid = React.useId().replace(/:/g, '');
  const glow = RARITY_GLOW[rarity];

  return (
    <svg viewBox="0 0 64 64" className="w-full h-full select-none" aria-label={name}>
      <defs>
        <radialGradient id={`g-${uid}`} cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor={glow} />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF2B8" />
          <stop offset="50%" stopColor="#E6B34B" />
          <stop offset="100%" stopColor="#8E5B1A" />
        </linearGradient>
        <linearGradient id={`crimson-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F56E59" />
          <stop offset="55%" stopColor="#AF2B21" />
          <stop offset="100%" stopColor="#58130E" />
        </linearGradient>
      </defs>

      <circle cx="32" cy="32" r="26" fill={`url(#g-${uid})`} />

      {kind === 'HORSE' && (
        <g>
          <circle cx="32" cy="32" r="20" fill="#2B1C10" stroke={`url(#gold-${uid})`} strokeWidth="2.4" />
          <path
            d="M23 43 L25 29 L20 26 L26 17 L32 20 L38 16 L40 24 L45 27 L41 34 L36 33 L38 43 Z"
            fill={`url(#gold-${uid})`}
            stroke="#FFF4CC"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      )}

      {kind === 'FEED' && (
        <g>
          <path
            d="M16 44 C18 28, 28 20, 44 18 C46 30, 38 44, 20 46 Z"
            fill="#65A30D"
            stroke="#D9F99D"
            strokeWidth="1.8"
          />
          <path d="M18 46 L42 20" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
          <circle cx="44" cy="40" r="7" fill="#D97706" stroke="#FDE68A" strokeWidth="1.6" />
        </g>
      )}

      {kind === 'HOOF' && (
        <g>
          <path
            d="M21 44 C17 34, 20 18, 32 16 C44 18, 47 34, 43 44 L37 42 C40 34, 38 23, 32 22 C26 23, 24 34, 27 42 Z"
            fill="#94A3B8"
            stroke="#E2E8F0"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="32" r="1.6" fill="#0F172A" />
          <circle cx="32" cy="19" r="1.6" fill="#0F172A" />
          <circle cx="40" cy="32" r="1.6" fill="#0F172A" />
        </g>
      )}

      {kind === 'WINE' && (
        <g>
          <path
            d="M27 13 H37 L35 20 C43 24, 46 35, 42 46 C39 51, 25 51, 22 46 C18 35, 21 24, 29 20 Z"
            fill={`url(#crimson-${uid})`}
            stroke={`url(#gold-${uid})`}
            strokeWidth="1.8"
          />
          <rect x="27" y="10" width="10" height="4" rx="1" fill={`url(#gold-${uid})`} />
        </g>
      )}

      {kind === 'STONES' && (
        <g>
          <polygon points="32,12 46,24 41,47 23,47 18,24" fill="#3B82F6" stroke="#BAE6FD" strokeWidth="1.8" />
          <polygon points="32,12 46,24 32,33 18,24" fill="#93C5FD" fillOpacity="0.6" />
        </g>
      )}

      {(kind === 'SCROLL' || kind === 'BOOK') && (
        <g>
          <rect
            x="16"
            y="14"
            width="32"
            height="36"
            rx="3"
            fill={`url(#crimson-${uid})`}
            stroke={`url(#gold-${uid})`}
            strokeWidth="1.8"
          />
          <rect x="28" y="21" width="14" height="14" rx="1.5" fill="#F2E4C6" stroke="#A67A34" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};

export const ItemArt: React.FC<ItemArtProps> = ({
  src,
  name,
  rarity = 'COMMON',
  slot,
  isFlag = false,
  size = 'md',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const hasValidExternalImg = Boolean(src && !failed);
  const showFlagFallback = isFlag || slot === 'TROOP' || name.includes('군기') || name.includes('깃발');

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg border ${RARITY_BORDER[rarity]} ${
        slot === 'WEAPON' ? 'bg-[#19110B]' : RARITY_BG[rarity]
      } ${SIZE_MAP[size]} ${className}`}
    >
      {hasValidExternalImg ? (
        <>
          <img
            src={src}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover ${slot === 'WEAPON' ? 'scale-[1.13]' : 'scale-[1.06]'}`}
          />
          <div className="pointer-events-none absolute inset-0 rounded-[7px] ring-1 ring-inset ring-white/15 bg-gradient-to-b from-white/10 via-transparent to-black/25" />
        </>
      ) : showFlagFallback ? (
        <TroopFlagFallbackArt name={name} rarity={rarity} />
      ) : (
        <SupplyFallbackArt name={name} src={src} rarity={rarity} />
      )}
    </div>
  );
};
