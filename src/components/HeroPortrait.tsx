import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { ELEMENT_INFO } from '../data/gameData';
import { ElementType, HeroPromotionTier } from '../types/game';

interface HeroPortraitProps {
  src: string;
  name: string;
  element?: ElementType;
  promotionTier?: HeroPromotionTier;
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
  0: { text: 'B', color: '#9EA4B0' },
  1: { text: 'A', color: '#4F94D4' },
  2: { text: 'S', color: '#D4A853' },
  3: { text: 'S★', color: '#F5B041' },
  4: { text: 'S★★', color: '#FF6B4A' },
};

export const HeroPortrait: React.FC<HeroPortraitProps> = ({
  src,
  name,
  element,
  promotionTier,
  size = 'md',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const elemColor = element ? ELEMENT_INFO[element].color : '#D4A853';
  const tierMeta = promotionTier !== undefined ? TIER_SHORT_LABEL[promotionTier] : null;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg bg-[#181C22] border border-[#2F3642] ${SIZE_CLASSES[size]} ${className}`}
    >
      {!failed && src ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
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
