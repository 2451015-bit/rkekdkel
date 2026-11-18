import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { Rarity } from '../types/game';

interface ItemArtProps {
  src?: string;
  name: string;
  rarity?: Rarity;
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
  COMMON: 'border-[#343B48]',
  RARE: 'border-[#4F94D4]/70',
  EPIC: 'border-[#B277E0]/75',
  LEGENDARY: 'border-[#D4A853]/85',
};

export const ItemArt: React.FC<ItemArtProps> = ({
  src,
  name,
  rarity = 'COMMON',
  size = 'md',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg bg-[#14171E] border ${RARITY_BORDER[rarity]} ${SIZE_MAP[size]} ${className}`}
    >
      {!failed && src ? (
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
