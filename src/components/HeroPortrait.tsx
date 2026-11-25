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

export const PORTRAIT_FOCUS_MAP: Record<string, React.CSSProperties> = {};

export function getPortraitImgStyle(
  src?: string,
  variant: 'square' | 'tall' = 'square'
): React.CSSProperties | undefined {
  if (!src) return undefined;
  if (PORTRAIT_FOCUS_MAP[src]) return PORTRAIT_FOCUS_MAP[src];
  return {
    objectPosition: variant === 'tall' ? '50% 18%' : '50% 18%',
  };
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
    ? 'border border-[#F5B041]/90 ring-1 ring-[#E05A47]/70 shadow-[0_4px_16px_rgba(245,176,65,0.32)]'
    : mGrade >= 3
    ? 'border border-[#D4A853]/85 ring-1 ring-[#F5D689]/40 shadow-[0_4px_12px_rgba(212,168,83,0.24)]'
    : mGrade >= 1
    ? 'border border-[#7CC4FA]/80 shadow-[0_4px_10px_rgba(124,196,250,0.2)]'
    : 'border border-[#4B3D2D]/90 shadow-[0_3px_10px_rgba(0,0,0,0.45)]';

  return (
    <div
      className={`group/portrait relative shrink-0 overflow-hidden rounded-lg bg-[#14110E] ${frameClass} ${SIZE_CLASSES[size]} ${className}`}
    >
      {!failed && src ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          style={customImgStyle}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover/portrait:scale-[1.04]"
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

      {/* Subtle studio vignette + crisp inner metallic hairline */}
      <div
        className="pointer-events-none absolute inset-0 rounded-lg"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,235,195,0.06) 0%, transparent 28%, rgba(8,7,6,0.42) 100%)',
          boxShadow:
            awakened || mGrade >= 5
              ? 'inset 0 0 0 1px rgba(255,224,138,0.45), inset 0 0 12px rgba(224, 90, 71, 0.35)'
              : mGrade >= 3
              ? 'inset 0 0 0 1px rgba(245,214,137,0.35), inset 0 0 8px rgba(212, 168, 83, 0.25)'
              : 'inset 0 0 0 1px rgba(255,244,218,0.1)',
        }}
      />

      {(awakened || mGrade >= 1) && size !== 'xs' && (
        <div
          className={`absolute top-1 left-1 px-1.5 py-[2px] rounded text-[8.5px] font-bold tracking-tight leading-none backdrop-blur-md border ${
            awakened || mGrade >= 5
              ? 'bg-[#8F2420]/85 border-[#F5B041]/70 text-[#FFF4DC]'
              : mGrade >= 3
              ? 'bg-[#6E4916]/85 border-[#E5BC66]/65 text-[#FFF5DD]'
              : 'bg-[#173B61]/85 border-[#7CC4FA]/60 text-[#EBF6FF]'
          }`}
        >
          {awakened || mGrade >= 5 ? '무쌍' : `명장${ROMAN_GRADES[mGrade]}`}
        </div>
      )}

      {tierMeta && size !== 'xs' && (
        <div
          className="absolute bottom-1 right-1 px-1.5 py-[2px] bg-[#0D0B09]/80 backdrop-blur-md border border-white/10 rounded text-[9px] font-bold font-mono-num leading-none shadow-sm"
          style={{ color: tierMeta.color }}
        >
          {tierMeta.text}
        </div>
      )}
    </div>
  );
};

