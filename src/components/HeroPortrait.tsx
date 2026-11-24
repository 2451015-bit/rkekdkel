import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { ELEMENT_INFO } from '../data/gameData';
import { ElementType, HeroPromotionTier } from '../types/game';

interface HeroPortraitProps {
  src: string;
  name: string;
  element?: ElementType;
  promotionTier?: HeroPromotionTier;
  awakened?: boolean;
  masterGrade?: number;
  zhaoyunMasterGrade?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<HeroPortraitProps['size']>, string> = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-32 h-32',
};

const TIER_SHORT_LABEL: Record<HeroPromotionTier, { text: string; color: string }> = {
  0: { text: 'C', color: '#9EA4B0' },
  1: { text: 'B', color: '#63B3ED' },
  2: { text: 'A', color: '#A78BFA' },
  3: { text: 'S', color: '#D4A853' },
  4: { text: 'S★', color: '#F5B041' },
  5: { text: 'S★★', color: '#FF6B4A' },
};

const ROMAN_GRADES = ['', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'];

export const PORTRAIT_FOCUS_MAP: Record<string, React.CSSProperties> = {
  '/assets/aistudio/IMG_8460_df406245.png': {
    objectPosition: '1.5% 42%',
    transform: 'scale(1.68)',
    transformOrigin: '50% 42%',
  },
};

export function getPortraitImgStyle(
  src?: string,
  variant: 'square' | 'tall' = 'square'
): React.CSSProperties | undefined {
  if (!src) return undefined;
  if (src === '/assets/aistudio/IMG_8460_df406245.png') {
    return variant === 'tall'
      ? {
          objectPosition: '9.5% 44%',
          transform: 'scale(1.56)',
          transformOrigin: '50% 44%',
        }
      : PORTRAIT_FOCUS_MAP[src];
  }
  return PORTRAIT_FOCUS_MAP[src];
}

export const HeroPortrait: React.FC<HeroPortraitProps> = ({
  src,
  name,
  element,
  promotionTier,
  awakened = false,
  masterGrade,
  zhaoyunMasterGrade,
  size = 'md',
  className = '',
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  const elemColor = element ? ELEMENT_INFO[element].color : '#D4A853';
  const tierMeta = promotionTier !== undefined ? TIER_SHORT_LABEL[promotionTier] : null;
  const customImgStyle = getPortraitImgStyle(src, 'square');
  const mGrade = Math.max(0, Math.min(5, masterGrade ?? zhaoyunMasterGrade ?? (awakened ? 5 : 0)));

  const frameClass = awakened || mGrade >= 5
    ? 'border-2 border-[#F5B041] ring-2 ring-[#E05A47]/80 shadow-[0_0_16px_rgba(245,176,65,0.55)]'
    : mGrade >= 3
    ? 'border-2 border-[#D4A853] ring-1 ring-[#F5D689]/55 shadow-[0_0_12px_rgba(212,168,83,0.4)]'
    : mGrade >= 1
    ? 'border-2 border-[#7CC4FA] shadow-[0_0_8px_rgba(124,196,250,0.3)]'
    : 'border border-[#2F3642]';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg bg-[#181C22] ${frameClass} ${SIZE_CLASSES[size]} ${className}`}
    >
      {!failed && src ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          style={customImgStyle}
          className={`w-full h-full object-cover ${customImgStyle ? '' : 'object-top'}`}
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center gap-1"
          style={{
            background: `radial-gradient(circle at 50% 35%, ${elemColor}22, #15181E 75%)`,
          }}
        >
          <Shield className="w-5 h-5" style={{ color: elemColor }} />
          <span className="text-[11px] font-semibold text-[#EAE6DF]">{name.slice(0, 2)}</span>
        </div>
      )}

      {(awakened || mGrade >= 3) && (
        <div
          className="pointer-events-none absolute inset-0 rounded-lg"
          style={{
            boxShadow:
              awakened || mGrade >= 5
                ? 'inset 0 0 12px rgba(224, 90, 71, 0.45), inset 0 0 4px rgba(245, 176, 65, 0.75)'
                : 'inset 0 0 8px rgba(212, 168, 83, 0.35)',
          }}
        />
      )}

      {(awakened || mGrade >= 1) && size !== 'xs' && (
        <div
          className={`absolute top-0 left-0 px-1 py-0.5 rounded-br text-[8.5px] font-black tracking-tight leading-none shadow ${
            awakened || mGrade >= 5
              ? 'bg-gradient-to-r from-[#C93B3B] to-[#D4A853] text-[#FFF7E6]'
              : mGrade >= 3
              ? 'bg-gradient-to-r from-[#8C5E1A] to-[#D4A853] text-[#FFF7E6]'
              : 'bg-gradient-to-r from-[#1D4E7A] to-[#4A90D9] text-[#EBF6FF]'
          }`}
        >
          {awakened || mGrade >= 5 ? '무쌍' : `명장${ROMAN_GRADES[mGrade]}`}
        </div>
      )}

      {tierMeta && size !== 'xs' && (
        <div
          className="absolute bottom-0 right-0 px-1 py-0.5 bg-[#0E1014]/90 border-t border-l border-[#2F3642] rounded-tl text-[9px] font-bold font-mono-num leading-none"
          style={{ color: tierMeta.color }}
        >
          {tierMeta.text}
        </div>
      )}
    </div>
  );
};

