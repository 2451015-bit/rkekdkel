import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { ItemSlot, Rarity } from '../types/game';

interface ItemArtProps {
  src?: string;
  name: string;
  rarity?: Rarity;
  slot?: ItemSlot;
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
  COMMON: 'border-[#495162]',
  RARE: 'border-[#4F94D4]/80',
  EPIC: 'border-[#B277E0]/85',
  LEGENDARY: 'border-[#E5B85C]',
};

const RARITY_BG: Record<Rarity, string> = {
  COMMON: 'bg-gradient-to-b from-[#1E232D] to-[#12151B]',
  RARE: 'bg-gradient-to-b from-[#17283E] to-[#0F1724]',
  EPIC: 'bg-gradient-to-b from-[#2A1C3D] to-[#14101E]',
  LEGENDARY: 'bg-gradient-to-b from-[#3A2811] via-[#24190C] to-[#140F0A]',
};

function getFlagPalette(name: string, rarity: Rarity) {
  const isWhiteHorse = name.includes('백마');
  const isHyohui = name.includes('효희');
  const isFire = name.includes('극살') || name.includes('패왕') || name.includes('적');
  const isAzure = name.includes('청룡') || name.includes('백이');
  const isSage = name.includes('천사') || name.includes('복룡') || name.includes('와룡');

  if (rarity === 'LEGENDARY') {
    if (isHyohui) {
      return {
        pole: '#F5CB6C',
        clothA: '#9B1D4E',
        clothB: '#E15B78',
        trim: '#FFE394',
        emblem: '#FFF4CE',
        glow: 'rgba(244, 114, 182, 0.45)',
      };
    }
    return {
      pole: '#F2C96B',
      clothA: isFire ? '#9F231E' : '#8A241E',
      clothB: '#D49A37',
      trim: '#FFE394',
      emblem: '#FFF4CE',
      glow: 'rgba(245, 188, 72, 0.45)',
    };
  }
  if (rarity === 'EPIC') {
    return {
      pole: '#DFC389',
      clothA: isWhiteHorse ? '#D8E3F2' : isAzure ? '#1D6B68' : isSage ? '#2A4E86' : '#5B2C84',
      clothB: isWhiteHorse ? '#6784A8' : isAzure ? '#2E9B84' : isSage ? '#4A7BC0' : '#8A48BF',
      trim: isWhiteHorse ? '#E5BC66' : '#E2B4FA',
      emblem: isWhiteHorse ? '#1B283A' : '#FAF0FF',
      glow: isWhiteHorse ? 'rgba(180, 212, 255, 0.35)' : 'rgba(178, 119, 224, 0.35)',
    };
  }
  if (rarity === 'RARE') {
    return {
      pole: '#C4AA80',
      clothA: isWhiteHorse ? '#CFD9E6' : isFire ? '#7D2929' : '#244F82',
      clothB: isWhiteHorse ? '#7A90AC' : isFire ? '#A63A3A' : '#3C7EC4',
      trim: '#8AC2F8',
      emblem: isWhiteHorse ? '#1E2A3A' : '#EAF5FF',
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

const TroopFlagArt: React.FC<{ name: string; rarity: Rarity }> = ({ name, rarity }) => {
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

      {/* Ambient Rarity Halo */}
      <circle cx="34" cy="30" r="24" fill={`url(#halo-${uid})`} />

      {/* Flag Banner Shape Differs by Rarity */}
      {rarity === 'COMMON' && (
        <>
          {/* Single swallowtail pennant */}
          <path
            d="M18 14 L50 18 L43 26 L50 34 L18 38 Z"
            fill={`url(#cloth-${uid})`}
            stroke={pal.trim}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="22" y1="20" x2="40" y2="22" stroke={pal.trim} strokeOpacity="0.45" strokeWidth="1" />
          <circle cx="30" cy="26" r="4" fill="none" stroke={pal.emblem} strokeWidth="1.5" />
        </>
      )}

      {rarity === 'RARE' && (
        <>
          {/* Twin-tailed war banner + tassel */}
          <path
            d="M18 13 L53 16 L47 24 L54 31 L46 37 L52 43 L18 41 Z"
            fill={`url(#cloth-${uid})`}
            stroke={pal.trim}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M23 19 L42 21 M23 35 L41 34" stroke={pal.trim} strokeOpacity="0.65" strokeWidth="1.1" />
          <polygon points="31,21 36,27 31,33 26,27" fill={pal.emblem} fillOpacity="0.9" />
          {/* Bronze ring tassel */}
          <path d="M18 14 L14 23" stroke="#E05A47" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {rarity === 'EPIC' && (
        <>
          {/* Serrated dragon-edge battle standard + dual streamers */}
          <path d="M18 42 Q32 48 49 52 L44 46 Z" fill={pal.clothB} opacity="0.85" />
          <path
            d="M18 12 L55 14 L48 21 L55 26 L47 32 L54 38 L44 42 L18 44 Z"
            fill={`url(#cloth-${uid})`}
            stroke={pal.trim}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M22 17 L46 18 L43 38 L22 39 Z"
            fill="none"
            stroke={pal.trim}
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          {/* Winged crest */}
          <path
            d="M27 28 L33 20 L39 28 L33 36 Z"
            fill={pal.emblem}
            stroke={pal.trim}
            strokeWidth="1"
          />
          <circle cx="33" cy="28" r="2.2" fill={pal.clothA} />
          {/* Plumed tassels */}
          <path d="M18 13 L12 22 M18 15 L14 27" stroke="#E5BC66" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}

      {rarity === 'LEGENDARY' && (
        <>
          {/* Imperial triple-streamer grand war standard */}
          <path d="M20 44 Q35 52 54 55 L46 47 Z" fill="#D49A37" opacity="0.9" />
          <path d="M20 14 Q42 8 56 11 L48 16 Z" fill="#E05A47" opacity="0.9" />
          <path
            d="M18 12 L56 15 L49 22 L57 28 L49 34 L56 41 L43 44 L18 46 Z"
            fill={`url(#cloth-${uid})`}
            stroke={pal.trim}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Inner brocade border */}
          <path
            d="M22 17 L47 19 L44 39 L22 41 Z"
            fill="none"
            stroke="#FFE394"
            strokeWidth="1.1"
            strokeDasharray="2.5 1.5"
          />
          {/* Sun-dragon emblem */}
          <circle cx="34" cy="29" r="7.5" fill="none" stroke="#FFE394" strokeWidth="1.4" />
          <polygon points="34,21 37.5,27 42,29 37.5,31 34,37 30.5,31 26,29 30.5,27" fill="#FFF4CE" />
          {/* Crimson royal tassels */}
          <path d="M18 13 L11 23 M18 15 L12 29" stroke="#FF5E47" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {/* Pole & Finial (Grade differentiated) */}
      <line x1="18" y1="8" x2="18" y2="57" stroke={pal.pole} strokeWidth={rarity === 'LEGENDARY' ? '3.2' : '2.6'} strokeLinecap="round" />
      <rect x="15.5" y="11" width="5" height="2.4" rx="1" fill={pal.trim} />
      {rarity === 'LEGENDARY' ? (
        <>
          {/* Trident finial */}
          <path d="M18 3 L21.5 9.5 L18 8 L14.5 9.5 Z" fill="#FFE394" />
          <path d="M13 7 L15.5 10.5 M23 7 L20.5 10.5" stroke="#FFE394" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : rarity === 'EPIC' ? (
        <path d="M18 3.5 L21.5 10 L18 9 L14.5 10 Z" fill="#FFE394" />
      ) : rarity === 'RARE' ? (
        <polygon points="18,4 21,10 15,10" fill={pal.trim} />
      ) : (
        <circle cx="18" cy="7" r="2.2" fill={pal.trim} />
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
  const renderAsFlag =
    isFlag ||
    slot === 'TROOP' ||
    name.includes('인장') ||
    name.includes('군부') ||
    name.includes('백마 철현');

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg border ${RARITY_BORDER[rarity]} ${RARITY_BG[rarity]} ${SIZE_MAP[size]} ${className}`}
    >
      {renderAsFlag ? (
        <TroopFlagArt name={name} rarity={rarity} />
      ) : !failed && src ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#181C24]">
          <Shield className="w-4 h-4 text-[#8E96A4]" />
        </div>
      )}
    </div>
  );
};
