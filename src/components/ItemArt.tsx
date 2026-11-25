import React, { useState } from 'react';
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

      <circle cx="34" cy="30" r="24" fill={`url(#halo-${uid})`} />

      {rarity === 'COMMON' && (
        <>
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
          <path
            d="M18 13 L53 16 L47 24 L54 31 L46 37 L52 43 L18 41 Z"
            fill={`url(#cloth-${uid})`}
            stroke={pal.trim}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M23 19 L42 21 M23 35 L41 34" stroke={pal.trim} strokeOpacity="0.65" strokeWidth="1.1" />
          <polygon points="31,21 36,27 31,33 26,27" fill={pal.emblem} fillOpacity="0.9" />
          <path d="M18 14 L14 23" stroke="#E05A47" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {rarity === 'EPIC' && (
        <>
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
          <path
            d="M27 28 L33 20 L39 28 L33 36 Z"
            fill={pal.emblem}
            stroke={pal.trim}
            strokeWidth="1"
          />
          <circle cx="33" cy="28" r="2.2" fill={pal.clothA} />
          <path d="M18 13 L12 22 M18 15 L14 27" stroke="#E5BC66" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}

      {rarity === 'LEGENDARY' && (
        <>
          <path d="M20 44 Q35 52 54 55 L46 47 Z" fill="#D49A37" opacity="0.9" />
          <path d="M20 14 Q42 8 56 11 L48 16 Z" fill="#E05A47" opacity="0.9" />
          <path
            d="M18 12 L56 15 L49 22 L57 28 L49 34 L56 41 L43 44 L18 46 Z"
            fill={`url(#cloth-${uid})`}
            stroke={pal.trim}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M22 17 L47 19 L44 39 L22 41 Z"
            fill="none"
            stroke="#FFE394"
            strokeWidth="1.1"
            strokeDasharray="2.5 1.5"
          />
          <circle cx="34" cy="29" r="7.5" fill="none" stroke="#FFE394" strokeWidth="1.4" />
          <polygon points="34,21 37.5,27 42,29 37.5,31 34,37 30.5,31 26,29 30.5,27" fill="#FFF4CE" />
          <path d="M18 13 L11 23 M18 15 L12 29" stroke="#FF5E47" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      <line x1="18" y1="8" x2="18" y2="57" stroke={pal.pole} strokeWidth={rarity === 'LEGENDARY' ? '3.2' : '2.6'} strokeLinecap="round" />
      <rect x="15.5" y="11" width="5" height="2.4" rx="1" fill={pal.trim} />
      {rarity === 'LEGENDARY' ? (
        <>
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

type ArtKind =
  | 'HALBERD'
  | 'SWORD'
  | 'BOW'
  | 'FAN'
  | 'ARMOR'
  | 'ROBE'
  | 'SCROLL'
  | 'JADE_SEAL'
  | 'GEUKDAECHON'
  | 'MOUNT'
  | 'WINE'
  | 'STONES'
  | 'COIN';

function inferArtKind(name: string, src?: string, slot?: ItemSlot): ArtKind {
  const s = `${name} ${src ?? ''}`.toLowerCase();
  if (s.includes('극대천') || s.includes('geukdaecheon')) return 'GEUKDAECHON';
  if (s.includes('명주') || s.includes('두강주') || s.includes('술') || s.includes('wine')) return 'WINE';
  if (s.includes('제련석') || s.includes('백련') || s.includes('stone')) return 'STONES';
  if (s.includes('은화') || s.includes('동전') || s.includes('coin')) return 'COIN';
  if (slot === 'MOUNT' || s.includes('적토') || s.includes('적로') || s.includes('절영') || s.includes('사영') || s.includes('백마') || s.includes('명마') || s.includes('mount')) return 'MOUNT';
  if (s.includes('활') || s.includes('궁') || s.includes('연주') || s.includes('노') || s.includes('bow')) return 'BOW';
  if (s.includes('부채') || s.includes('우선') || s.includes('선') || s.includes('fan')) return 'FAN';
  if (s.includes('도') || s.includes('창') || s.includes('극') || s.includes('모') || s.includes('부') || s.includes('방천') || s.includes('청룡') || s.includes('guandao')) return 'HALBERD';
  if (slot === 'WEAPON' || s.includes('검') || s.includes('sword')) return 'SWORD';
  if (s.includes('도포') || s.includes('학창') || s.includes('법의') || s.includes('robe')) return 'ROBE';
  if (slot === 'ARMOR' || s.includes('갑') || s.includes('포') || s.includes('투구') || s.includes('armor')) return 'ARMOR';
  if (s.includes('옥새') || s.includes('병부') || s.includes('인장') || s.includes('패') || s.includes('seal')) return 'JADE_SEAL';
  if (slot === 'RELIC' || s.includes('서') || s.includes('교본') || s.includes('비서') || s.includes('병법') || s.includes('scroll')) return 'SCROLL';
  return 'SWORD';
}

const IllustratedItemArt: React.FC<{ name: string; src?: string; slot?: ItemSlot; rarity: Rarity }> = ({
  name,
  src,
  slot,
  rarity,
}) => {
  const kind = inferArtKind(name, src, slot);
  const uid = React.useId().replace(/:/g, '');
  const glow = RARITY_GLOW[rarity];
  const isRedHare = name.includes('적토');
  const isWhiteHorse = name.includes('적로') || name.includes('백');

  return (
    <svg viewBox="0 0 64 64" className="w-full h-full select-none" aria-label={name}>
      <defs>
        <radialGradient id={`g-${uid}`} cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor={glow} />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <linearGradient id={`steel-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4F8FF" />
          <stop offset="55%" stopColor="#A6B9D2" />
          <stop offset="100%" stopColor="#5D6F8A" />
        </linearGradient>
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
        <linearGradient id={`jade-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="55%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#0E6B4B" />
        </linearGradient>
      </defs>

      <circle cx="32" cy="32" r="26" fill={`url(#g-${uid})`} />

      {kind === 'HALBERD' && (
        <g>
          <line x1="12" y1="54" x2="46" y2="18" stroke={`url(#gold-${uid})`} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M40 24 C44 12, 54 10, 56 12 C51 20, 48 27, 42 28 Z" fill={`url(#steel-${uid})`} stroke="#FFF4D2" strokeWidth="1" />
          <path d="M44 18 L55 8 L50 22 Z" fill={`url(#steel-${uid})`} />
          <path d="M36 22 Q29 22 28 16 Q35 16 40 22 Z" fill={`url(#gold-${uid})`} />
          <path d="M38 26 Q32 35 24 38 Q30 32 35 25 Z" fill="#E05A47" />
        </g>
      )}

      {kind === 'SWORD' && (
        <g>
          <path d="M18 46 L48 12 L53 11 L52 16 L22 50 Z" fill={`url(#steel-${uid})`} stroke="#FFF7DF" strokeWidth="1" />
          <line x1="23" y1="45" x2="49" y2="15" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1" />
          <path d="M14 40 L26 52 L23 55 L11 43 Z" fill={`url(#gold-${uid})`} />
          <line x1="11" y1="53" x2="19" y2="45" stroke="#8C261E" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="10" cy="54" r="2.6" fill={`url(#gold-${uid})`} />
        </g>
      )}

      {kind === 'BOW' && (
        <g>
          <path d="M22 10 Q48 18 46 32 Q48 46 22 54" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="4" strokeLinecap="round" />
          <line x1="22" y1="11" x2="22" y2="53" stroke="#E5ECF6" strokeWidth="1.2" />
          <line x1="15" y1="32" x2="53" y2="32" stroke={`url(#steel-${uid})`} strokeWidth="2.2" />
          <polygon points="55,32 48,28 50,32 48,36" fill="#FFE6A3" />
          <path d="M16 32 L12 29 M16 32 L12 35" stroke="#E05A47" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {kind === 'FAN' && (
        <g>
          <path d="M32 46 L14 24 C20 14, 44 14, 50 24 Z" fill="#F5F3EB" stroke={`url(#gold-${uid})`} strokeWidth="1.8" />
          <path d="M32 46 L21 18 M32 46 L27 16 M32 46 L32 15 M32 46 L37 16 M32 46 L43 18" stroke="#9AA9BE" strokeWidth="1" />
          <line x1="32" y1="44" x2="32" y2="57" stroke={`url(#gold-${uid})`} strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="45" r="2.4" fill="#E05A47" />
        </g>
      )}

      {kind === 'ARMOR' && (
        <g>
          <path d="M20 16 L27 13 L32 17 L37 13 L44 16 L51 24 L46 31 L43 28 L44 50 L20 50 L21 28 L18 31 L13 24 Z" fill={`url(#steel-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M24 22 L40 22 M23 31 L41 31 M22 40 L42 40" stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
          <circle cx="32" cy="27" r="4.5" fill={`url(#crimson-${uid})`} stroke="#FFE29A" strokeWidth="1.2" />
        </g>
      )}

      {kind === 'ROBE' && (
        <g>
          <path d="M22 14 L32 22 L42 14 L52 24 L47 33 L44 30 L47 52 L17 52 L20 30 L17 33 L12 24 Z" fill="#1F4D78" stroke="#D8C294" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M26 17 L32 32 L38 17" fill="none" stroke="#F6E2AD" strokeWidth="2.2" />
          <rect x="21" y="34" width="22" height="4" rx="1" fill={`url(#gold-${uid})`} />
        </g>
      )}

      {kind === 'SCROLL' && (
        <g>
          <rect x="16" y="14" width="32" height="36" rx="3" fill={`url(#crimson-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.8" />
          <rect x="20" y="14" width="4" height="36" fill="#2A120F" />
          <rect x="28" y="21" width="14" height="14" rx="1.5" fill="#F2E4C6" stroke="#A67A34" strokeWidth="1" />
          <path d="M31 25 H39 M31 28 H39 M31 31 H36" stroke="#4D2E18" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      )}

      {kind === 'JADE_SEAL' && (
        <g>
          <rect x="16" y="28" width="32" height="22" rx="3" fill={`url(#jade-${uid})`} stroke="#D1FAE5" strokeWidth="1.4" />
          <path d="M23 28 C23 18, 41 18, 41 28" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="32" cy="21" r="4" fill={`url(#gold-${uid})`} />
          <rect x="22" y="34" width="20" height="10" rx="1" fill="none" stroke="#ECFDF5" strokeOpacity="0.65" strokeWidth="1.2" />
        </g>
      )}

      {kind === 'GEUKDAECHON' && (
        <g>
          <circle cx="32" cy="32" r="20" fill="none" stroke="#F5B041" strokeWidth="1.4" strokeDasharray="4 2" />
          <path d="M16 48 L48 16 M48 48 L16 16" stroke={`url(#gold-${uid})`} strokeWidth="4" strokeLinecap="round" />
          <polygon points="32,12 37,26 51,32 37,38 32,52 27,38 13,32 27,26" fill={`url(#crimson-${uid})`} stroke="#FFE8A3" strokeWidth="1.4" />
          <circle cx="32" cy="32" r="5" fill="#FFF7D6" />
        </g>
      )}

      {kind === 'MOUNT' && (
        <g>
          <path
            d="M17 50 C17 38, 22 27, 29 21 L27 13 L33 17 L38 11 L40 19 C47 23, 51 29, 49 35 C45 36, 40 34, 37 31 C36 39, 40 44, 42 50 Z"
            fill={isRedHare ? `url(#crimson-${uid})` : isWhiteHorse ? '#EAF0F8' : '#3C4757'}
            stroke={`url(#gold-${uid})`}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M29 22 Q20 26 16 37" fill="none" stroke="#F5B041" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="39" cy="23" r="1.6" fill="#FFE699" />
          <path d="M35 28 L46 31" stroke={`url(#gold-${uid})`} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {kind === 'WINE' && (
        <g>
          <path d="M27 13 H37 L35 20 C43 24, 46 35, 42 46 C39 51, 25 51, 22 46 C18 35, 21 24, 29 20 Z" fill={`url(#crimson-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.8" />
          <rect x="27" y="10" width="10" height="4" rx="1" fill={`url(#gold-${uid})`} />
          <rect x="25" y="29" width="14" height="12" rx="1.5" fill="#F3E5C4" stroke="#8F672A" strokeWidth="1" />
          <circle cx="32" cy="35" r="3" fill="#B22222" />
        </g>
      )}

      {kind === 'STONES' && (
        <g>
          <polygon points="32,12 46,24 41,47 23,47 18,24" fill="#3B82F6" stroke="#BAE6FD" strokeWidth="1.8" />
          <polygon points="32,12 46,24 32,33 18,24" fill="#93C5FD" fillOpacity="0.6" />
          <polygon points="32,33 46,24 41,47 32,47" fill="#1D4ED8" fillOpacity="0.7" />
        </g>
      )}

      {kind === 'COIN' && (
        <g>
          <circle cx="32" cy="32" r="20" fill={`url(#gold-${uid})`} stroke="#FFF4C8" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="15" fill="none" stroke="#8C5918" strokeWidth="1.4" />
          <rect x="27" y="27" width="10" height="10" fill="#1A130D" stroke="#FFF4C8" strokeWidth="1.2" />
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
  const renderAsFlag =
    isFlag ||
    slot === 'TROOP' ||
    name.includes('인장') ||
    name.includes('군부') ||
    name.includes('백마 철현');

  const hasValidExternalImg = Boolean(src && !failed && !src.includes('/assets/images/item_'));

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg border ${RARITY_BORDER[rarity]} ${RARITY_BG[rarity]} ${SIZE_MAP[size]} ${className}`}
    >
      {renderAsFlag ? (
        <TroopFlagArt name={name} rarity={rarity} />
      ) : hasValidExternalImg ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <IllustratedItemArt name={name} src={src} slot={slot} rarity={rarity} />
      )}
    </div>
  );
};
