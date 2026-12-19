import React, { useState } from 'react';
import { ItemSlot, Rarity, WeaponType } from '../types/game';
import { SmartImg } from './SmartImg';

interface ItemArtProps {
  src?: string;
  name: string;
  rarity?: Rarity;
  slot?: ItemSlot;
  weaponType?: WeaponType;
  isFlag?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  title?: string;
}

const SIZE_MAP: Record<NonNullable<ItemArtProps['size']>, string> = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12',
  md: 'w-14 h-14',
  lg: 'w-16 h-16',
};

const RARITY_BORDER: Record<Rarity, string> = {
  COMMON: 'border-[#7C8594]',
  RARE: 'border-[#4D9EF0]',
  EPIC: 'border-[#B975F5]',
  LEGENDARY: 'border-[#F5B841]',
  MYTHIC: 'border-[#FF5638]',
};

const RARITY_BG: Record<Rarity, string> = {
  COMMON: 'bg-gradient-to-b from-[#232933] to-[#13171E]',
  RARE: 'bg-gradient-to-b from-[#1A3352] to-[#0E1A2B]',
  EPIC: 'bg-gradient-to-b from-[#3B1E54] via-[#28153C] to-[#140D1E]',
  LEGENDARY: 'bg-gradient-to-b from-[#543713] via-[#311F0D] to-[#171009]',
  MYTHIC: 'bg-gradient-to-b from-[#6B1C14] via-[#3A1111] to-[#190909]',
};

const RARITY_GLOW: Record<Rarity, string> = {
  COMMON: 'rgba(158, 164, 176, 0.25)',
  RARE: 'rgba(77, 158, 240, 0.5)',
  EPIC: 'rgba(185, 117, 245, 0.58)',
  LEGENDARY: 'rgba(245, 184, 65, 0.65)',
  MYTHIC: 'rgba(255, 86, 56, 0.78)',
};

function getFlagPalette(name: string, rarity: Rarity) {
  const isFire = name.includes('무쌍') || name.includes('주작') || name.includes('공성') || name.includes('도보');
  const isAzure = name.includes('청룡') || name.includes('경기병') || name.includes('궁병');
  const isSage = name.includes('와룡') || name.includes('책사');

  if (rarity === 'LEGENDARY' || rarity === 'MYTHIC') {
    return {
      pole: '#F2C96B',
      clothA: isFire ? '#9F231E' : isSage ? '#2A4E86' : isAzure ? '#1D6B68' : '#8A241E',
      clothB: '#D49A37',
      trim: '#FFE394',
      emblem: '#FFF4CE',
      glow: rarity === 'MYTHIC' ? 'rgba(255, 94, 58, 0.55)' : 'rgba(245, 188, 72, 0.45)',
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

const EquipmentFallbackArt: React.FC<{
  name: string;
  rarity: Rarity;
  weaponType?: WeaponType;
  slot?: ItemSlot;
}> = ({ name, rarity, weaponType, slot }) => {
  const uid = React.useId().replace(/:/g, '');
  const glow = RARITY_GLOW[rarity];
  const resolvedType: WeaponType =
    weaponType ??
    (slot === 'ARMOR'
      ? name.includes('방패') || name.includes('등갑')
        ? 'SHIELD_ARMOR'
        : name.includes('도포') || name.includes('창의')
        ? 'ROBE'
        : name.includes('명광') || name.includes('황금')
        ? 'HEAVY_ARMOR'
        : 'LIGHT_ARMOR'
      : slot === 'BOOK'
      ? 'BOOK_RELIC'
      : slot === 'HELMET'
      ? 'HELMET'
      : slot === 'GAUNTLET'
      ? 'GAUNTLET'
      : slot === 'SHIP'
      ? 'SHIP'
      : slot === 'HORSE'
      ? 'HORSE'
      : slot === 'RING'
      ? 'RING'
      : 'SWORD');

  return (
    <svg viewBox="0 0 64 64" className="w-full h-full select-none" aria-label={name}>
      <defs>
        <radialGradient id={`eq-glow-${uid}`} cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor={glow} />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <linearGradient id={`eq-gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF2B8" />
          <stop offset="50%" stopColor="#E6B34B" />
          <stop offset="100%" stopColor="#8E5B1A" />
        </linearGradient>
        <linearGradient id={`eq-steel-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="55%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={`eq-jade-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        <linearGradient id={`eq-bronze-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
      </defs>

      <circle cx="32" cy="32" r="27" fill={`url(#eq-glow-${uid})`} />

      {resolvedType === 'SWORD' && (
        <g>
          <polygon
            points="48,10 52,14 26,42 22,38"
            fill={`url(#eq-steel-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="1"
          />
          <line x1="25" y1="39" x2="49" y2="13" stroke="#E2E8F0" strokeWidth="1" />
          <path d="M18 34 L30 46 L27 48 L16 37 Z" fill={`url(#eq-gold-${uid})`} />
          <line x1="22" y1="42" x2="14" y2="50" stroke="#7C2D12" strokeWidth="4" strokeLinecap="round" />
          <circle cx="13" cy="51" r="2.8" fill={`url(#eq-gold-${uid})`} />
        </g>
      )}

      {resolvedType === 'SPEAR' && (
        <g>
          <line x1="13" y1="53" x2="42" y2="24" stroke="#E2E8F0" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="13" y1="53" x2="42" y2="24" stroke={`url(#eq-gold-${uid})`} strokeWidth="1" strokeDasharray="3 3" />
          <polygon
            points="53,11 45,27 38,20"
            fill={`url(#eq-steel-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
          <path d="M35 23 L41 29 L38 32 L32 26 Z" fill={`url(#eq-gold-${uid})`} />
          <path d="M36 27 Q31 35 26 39" fill="none" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="13" cy="53" r="2.2" fill={`url(#eq-gold-${uid})`} />
        </g>
      )}

      {resolvedType === 'HALBERD' && (
        <g>
          <line x1="13" y1="53" x2="42" y2="24" stroke="#7F1D1D" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="13" y1="53" x2="42" y2="24" stroke={`url(#eq-gold-${uid})`} strokeWidth="1" />
          <polygon
            points="54,10 44,27 37,20"
            fill={`url(#eq-steel-${uid})`}
            stroke="#FFE4E6"
            strokeWidth="1.2"
          />
          <path
            d="M36 20 C42 15 51 19 52 29 C46 28 41 26 37 25 Z"
            fill="#FB7185"
            fillOpacity="0.88"
            stroke={`url(#eq-gold-${uid})`}
            strokeWidth="1.3"
          />
          <path d="M33 24 L40 31" stroke={`url(#eq-gold-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="13" cy="53" r="2.5" fill={`url(#eq-gold-${uid})`} />
        </g>
      )}

      {resolvedType === 'THROWING_KNIFE' && (
        <g>
          <g transform="rotate(-18 26 28)">
            <polygon points="32,11 36,28 32,33 28,28" fill={`url(#eq-steel-${uid})`} stroke="#E2E8F0" strokeWidth="0.9" />
            <line x1="32" y1="33" x2="32" y2="44" stroke={`url(#eq-gold-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="32" cy="47" r="2.5" fill="none" stroke={`url(#eq-gold-${uid})`} strokeWidth="1.6" />
          </g>
          <g transform="rotate(18 39 32)">
            <polygon points="39,14 43,31 39,36 35,31" fill={`url(#eq-steel-${uid})`} stroke="#E2E8F0" strokeWidth="0.9" />
            <line x1="39" y1="36" x2="39" y2="47" stroke={`url(#eq-gold-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="39" cy="50" r="2.5" fill="none" stroke={`url(#eq-gold-${uid})`} strokeWidth="1.6" />
          </g>
          <path d="M12 20 Q20 15 27 19" fill="none" stroke="#BAE6FD" strokeWidth="1.4" strokeDasharray="3 2" />
        </g>
      )}

      {resolvedType === 'STAFF' && (
        <g>
          <line x1="20" y1="54" x2="42" y2="18" stroke="#78350F" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="20" y1="54" x2="42" y2="18" stroke={`url(#eq-gold-${uid})`} strokeWidth="1.2" strokeDasharray="4 4" />
          <circle cx="44" cy="16" r="8.5" fill="none" stroke={`url(#eq-gold-${uid})`} strokeWidth="2.2" />
          <polygon points="44,9 49,16 44,23 39,16" fill={`url(#eq-jade-${uid})`} stroke="#D1FAE5" strokeWidth="1" />
          <circle cx="34" cy="11" r="1.4" fill="#A7F3D0" />
          <circle cx="52" cy="23" r="1.4" fill="#A7F3D0" />
          <circle cx="48" cy="7" r="1.1" fill="#FDE68A" />
        </g>
      )}

      {resolvedType === 'SHIELD_ARMOR' && (
        <g>
          <path
            d="M17 16 L32 11 L47 16 L45 36 C44 45 32 52 32 52 C32 52 20 45 19 36 Z"
            fill={`url(#eq-bronze-${uid})`}
            stroke={`url(#eq-gold-${uid})`}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M22 22 H42 M21 30 H43 M23 38 H41 M32 14 V49" stroke="#78350F" strokeWidth="1.4" opacity="0.85" />
          <circle cx="32" cy="30" r="5" fill={`url(#eq-steel-${uid})`} stroke={`url(#eq-gold-${uid})`} strokeWidth="1.6" />
        </g>
      )}

      {(resolvedType === 'LIGHT_ARMOR' || resolvedType === 'HEAVY_ARMOR') && (
        <g>
          <path
            d="M18 16 L26 13 L32 18 L38 13 L46 16 L50 26 L44 29 L43 49 H21 L20 29 L14 26 Z"
            fill={resolvedType === 'HEAVY_ARMOR' ? `url(#eq-gold-${uid})` : `url(#eq-steel-${uid})`}
            stroke={resolvedType === 'HEAVY_ARMOR' ? '#FFF2B8' : '#E2E8F0'}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M23 26 H41 M23 33 H41 M23 40 H41" stroke="#334155" strokeWidth="1.5" />
          <circle cx="32" cy="29" r="3.6" fill={resolvedType === 'HEAVY_ARMOR' ? '#991B1B' : '#1E3A8A'} stroke="#FDE68A" strokeWidth="1.2" />
        </g>
      )}

      {resolvedType === 'ROBE' && (
        <g>
          <path
            d="M22 13 L32 18 L42 13 L51 28 L44 33 L46 52 H18 L20 33 L13 28 Z"
            fill="#1E3A5F"
            stroke="#93C5FD"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M26 16 L32 32 L38 16" fill="none" stroke={`url(#eq-gold-${uid})`} strokeWidth="2.2" />
          <circle cx="32" cy="36" r="5.5" fill="none" stroke={`url(#eq-gold-${uid})`} strokeWidth="1.8" />
          <path d="M32 30.5 A5.5 5.5 0 0 1 32 41.5 A2.75 2.75 0 0 1 32 36 A2.75 2.75 0 0 0 32 30.5 Z" fill="#F8FAFC" />
        </g>
      )}

      {resolvedType === 'AXE' && (
        <g>
          <line x1="20" y1="53" x2="43" y2="14" stroke="#78350F" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M29 20 C38 15 48 18 50 28 C44 32 36 33 28 29 Z" fill={`url(#eq-steel-${uid})`} stroke={`url(#eq-gold-${uid})`} strokeWidth="1.8" />
        </g>
      )}

      {resolvedType === 'CROSSBOW' && (
        <g>
          <path d="M16 26 Q32 12 48 26" fill="none" stroke={`url(#eq-gold-${uid})`} strokeWidth="3" strokeLinecap="round" />
          <line x1="16" y1="26" x2="32" y2="38" stroke="#E2E8F0" strokeWidth="1.2" />
          <line x1="48" y1="26" x2="32" y2="38" stroke="#E2E8F0" strokeWidth="1.2" />
          <line x1="32" y1="14" x2="32" y2="51" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <polygon points="32,10 35,17 29,17" fill="#E2E8F0" />
        </g>
      )}

      {resolvedType === 'BOW' && (
        <g>
          <path d="M24 12 C42 20 42 44 24 52" fill="none" stroke={`url(#eq-gold-${uid})`} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="24" y1="12" x2="24" y2="52" stroke="#E2E8F0" strokeWidth="1.2" />
          <line x1="15" y1="32" x2="47" y2="32" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
          <polygon points="50,32 43,28.5 43,35.5" fill={`url(#eq-steel-${uid})`} stroke="#FFFFFF" strokeWidth="0.8" />
        </g>
      )}

      {resolvedType === 'FAN' && (
        <g>
          <path
            d="M32 40 L12 24 C17 12 28 9 36 11 C45 12 52 20 52 29 Z"
            fill="#F8FAFC"
            stroke={`url(#eq-gold-${uid})`}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M19 20 C25 14 35 14 45 21" fill="none" stroke={`url(#eq-jade-${uid})`} strokeWidth="2" strokeLinecap="round" />
          <path d="M32 40 L18 18 M32 40 L27 13 M32 40 L37 13 M32 40 L46 21" stroke="#CBD5E1" strokeWidth="1.1" />
          <line x1="32" y1="40" x2="32" y2="53" stroke={`url(#eq-gold-${uid})`} strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="40" r="3" fill={`url(#eq-jade-${uid})`} stroke={`url(#eq-gold-${uid})`} strokeWidth="1.3" />
          <path d="M32 53 Q27 56 24 54" fill="none" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {resolvedType === 'GUANDAO' && (
        <g>
          <line x1="13" y1="53" x2="40" y2="26" stroke="#78350F" strokeWidth="3.4" strokeLinecap="round" />
          <path
            d="M36 28 L52 10 C55 18 49 29 41 33 Z"
            fill={`url(#eq-steel-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path d="M34 25 L41 32" stroke={`url(#eq-gold-${uid})`} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="13" cy="53" r="2.4" fill={`url(#eq-gold-${uid})`} />
        </g>
      )}

      {resolvedType === 'TWIN_SWORD' && (
        <g>
          <g transform="rotate(-14 32 32)">
            <polygon points="36,10 39,12 25,40 22,38" fill={`url(#eq-steel-${uid})`} stroke="#FFFFFF" strokeWidth="0.9" />
            <path d="M18 35 L27 42" stroke={`url(#eq-gold-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="22" y1="40" x2="17" y2="49" stroke="#7C2D12" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <g transform="rotate(24 32 32)">
            <polygon points="39,12 42,14 28,42 25,40" fill={`url(#eq-steel-${uid})`} stroke="#FFFFFF" strokeWidth="0.9" />
            <path d="M21 37 L30 44" stroke={`url(#eq-gold-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="25" y1="42" x2="20" y2="51" stroke="#7C2D12" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        </g>
      )}

      {(resolvedType === 'TOME' || resolvedType === 'BOOK_RELIC') && (
        <g>
          <rect
            x="15"
            y="12"
            width="34"
            height="40"
            rx="3.5"
            fill={name.includes('청낭') ? '#134E4A' : name.includes('손자') ? '#312E81' : '#7F1D1D'}
            stroke={`url(#eq-gold-${uid})`}
            strokeWidth="2"
          />
          <rect x="26" y="19" width="16" height="23" rx="1.5" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.2" />
          <line x1="21" y1="12" x2="21" y2="52" stroke="#FDE68A" strokeWidth="1.4" />
          <line x1="30" y1="25" x2="38" y2="25" stroke="#92400E" strokeWidth="1.3" />
          <line x1="30" y1="30" x2="38" y2="30" stroke="#92400E" strokeWidth="1.3" />
          <line x1="30" y1="35" x2="36" y2="35" stroke="#92400E" strokeWidth="1.3" />
        </g>
      )}

      {resolvedType === 'HELMET' && (
        <g>
          <path d="M29 10 C22 10 18 17 22 22 L31 19 Z" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1" />
          <path d="M35 10 C42 10 46 17 42 22 L33 19 Z" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1" />
          <path
            d="M17 34 C17 22 24 16 32 16 C40 16 47 22 47 34 L50 45 L40 48 L38 38 H26 L24 48 L14 45 Z"
            fill={name.includes('백호') ? `url(#eq-steel-${uid})` : `url(#eq-bronze-${uid})`}
            stroke={`url(#eq-gold-${uid})`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M22 29 H42" stroke={`url(#eq-gold-${uid})`} strokeWidth="2.2" />
          <circle cx="32" cy="23" r="3" fill={`url(#eq-gold-${uid})`} stroke="#FFF4CC" strokeWidth="1" />
        </g>
      )}

      {resolvedType === 'GAUNTLET' && (
        <g>
          <path
            d="M21 48 L22 30 L17 24 L21 15 L27 14 L29 22 L32 13 L38 14 L38 23 L42 16 L47 19 L44 33 L42 48 Z"
            fill={name.includes('청룡') ? `url(#eq-jade-${uid})` : `url(#eq-steel-${uid})`}
            stroke={`url(#eq-gold-${uid})`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M22 33 H43 M22 40 H42" stroke={`url(#eq-gold-${uid})`} strokeWidth="1.8" />
          <circle cx="32" cy="28" r="3" fill={`url(#eq-gold-${uid})`} />
        </g>
      )}

      {resolvedType === 'SHIP' && (
        <g>
          <line x1="32" y1="10" x2="32" y2="41" stroke={`url(#eq-gold-${uid})`} strokeWidth="2.2" />
          <path
            d="M32 12 L48 21 L32 34 Z"
            fill={name.includes('몽충') ? '#991B1B' : '#1E3A8A'}
            stroke={`url(#eq-gold-${uid})`}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M12 38 H52 L45 49 H19 Z"
            fill={`url(#eq-bronze-${uid})`}
            stroke={`url(#eq-gold-${uid})`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M12 52 Q22 48 32 52 Q42 56 52 52" fill="none" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {resolvedType === 'HORSE' && (
        <g>
          <path
            d="M18 47 L22 31 L16 27 L24 15 L31 18 L39 13 L42 22 L49 27 L44 35 L37 34 L39 47 Z"
            fill={name.includes('적로') ? '#E2E8F0' : name.includes('절영') ? '#334155' : name.includes('천룡') ? '#7C2D12' : '#92400E'}
            stroke={`url(#eq-gold-${uid})`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M29 19 L38 25" stroke="#F59E0B" strokeWidth="1.6" />
          <circle cx="37" cy="21" r="1.4" fill="#FFFBEB" />
          <path d="M14 51 H50" stroke={`url(#eq-gold-${uid})`} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {resolvedType === 'RING' && (
        <g>
          <circle
            cx="32"
            cy="35"
            r="14"
            fill="none"
            stroke={`url(#eq-gold-${uid})`}
            strokeWidth="5.2"
          />
          <circle
            cx="32"
            cy="35"
            r="14"
            fill="none"
            stroke="#FFF4CE"
            strokeWidth="1"
            opacity="0.7"
          />
          <polygon
            points="32,12 40,20 32,27 24,20"
            fill={
              rarity === 'MYTHIC'
                ? '#FF6B4A'
                : rarity === 'LEGENDARY'
                ? '#FBBF24'
                : `url(#eq-jade-${uid})`
            }
            stroke="#FFF7D6"
            strokeWidth="1.4"
          />
          <circle cx="32" cy="19.5" r="2.2" fill="#FFFFFF" opacity="0.75" />
          <circle cx="19" cy="22" r="1.3" fill="#FDE68A" />
          <circle cx="45" cy="22" r="1.3" fill="#FDE68A" />
        </g>
      )}
    </svg>
  );
};

const ItemArtInner: React.FC<ItemArtProps> = ({
  src,
  name,
  rarity = 'COMMON',
  slot,
  weaponType,
  isFlag = false,
  size = 'md',
  className = '',
  onClick,
  title,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  const hasValidExternalImg = Boolean(src && !failed);
  const showFlagFallback =
    isFlag || slot === 'TROOP' || slot === 'FLAG' || name.includes('군기') || name.includes('깃발');
  const isGearSlot =
    slot === 'WEAPON' ||
    slot === 'ARMOR' ||
    slot === 'BOOK' ||
    slot === 'HELMET' ||
    slot === 'GAUNTLET' ||
    slot === 'SHIP' ||
    slot === 'HORSE' ||
    slot === 'RING' ||
    slot === 'FLAG';

  return (
    <div
      style={{ boxShadow: `0 0 10px ${RARITY_GLOW[rarity]}` }}
      onClick={onClick}
      title={title ?? (onClick ? `${name} 상세정보 보기` : undefined)}
      className={`relative shrink-0 overflow-hidden rounded-lg border-2 ${RARITY_BORDER[rarity]} ${
        isGearSlot ? 'bg-[#19110B]' : RARITY_BG[rarity]
      } ${SIZE_MAP[size]} ${
        onClick ? 'cursor-pointer hover:brightness-110 hover:ring-2 hover:ring-[#E5BC66]/80 transition-all' : ''
      } ${className}`}
    >
      {hasValidExternalImg ? (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none select-none bg-[radial-gradient(circle_at_50%_40%,rgba(212,168,83,0.18)_0%,rgba(20,14,10,0.45)_65%,rgba(10,7,5,0.8)_100%)]"
          />
          <SmartImg
            src={src}
            alt={name}
            onError={() => setFailedSrc(src ?? null)}
            className="relative z-[1] w-full h-full object-contain"
          />
          <div className="pointer-events-none absolute inset-0 z-[2] rounded-[7px] ring-1 ring-inset ring-white/15 bg-gradient-to-b from-white/10 via-transparent to-black/25" />
        </>
      ) : showFlagFallback ? (
        <TroopFlagFallbackArt name={name} rarity={rarity} />
      ) : isGearSlot ? (
        <EquipmentFallbackArt name={name} rarity={rarity} weaponType={weaponType} slot={slot} />
      ) : (
        <SupplyFallbackArt name={name} src={src} rarity={rarity} />
      )}
    </div>
  );
};

export const ItemArt = React.memo(ItemArtInner);
