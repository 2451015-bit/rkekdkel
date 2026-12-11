import React, { useState } from 'react';
import { ELEMENT_INFO } from '../data/gameData';
import { ElementType, HeroPromotionTier } from '../types/game';
import { SmartImg } from './SmartImg';

interface HeroPortraitProps {
  src: string;
  name: string;
  element?: ElementType;
  promotionTier?: HeroPromotionTier;
  gongsunMasterRank?: number;
  isMaster?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fit?: 'cover' | 'contain';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<HeroPortraitProps['size']>, string> = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-32 h-32',
};

const TIER_SHORT_LABEL: Record<HeroPromotionTier, { text: string; color: string; border: string; glow: string }> = {
  0: { text: 'D', color: '#B4BCC9', border: '#8E96A4', glow: 'rgba(142,150,164,0.28)' },
  1: { text: 'C', color: '#5FD69B', border: '#4CA97E', glow: 'rgba(76,169,126,0.34)' },
  2: { text: 'B', color: '#6CB7F7', border: '#4F94D4', glow: 'rgba(79,148,212,0.38)' },
  3: { text: 'A', color: '#BD94F5', border: '#9B72CF', glow: 'rgba(155,114,207,0.44)' },
  4: { text: 'S', color: '#FF7D5F', border: '#FF6B4A', glow: 'rgba(255,107,74,0.52)' },
  5: { text: 'S', color: '#FF7D5F', border: '#FF6B4A', glow: 'rgba(255,107,74,0.52)' },
};

export const PORTRAIT_FOCUS_MAP: Record<string, React.CSSProperties> = {
  '/src/assets/images/hero_zhouyu_1795863799347.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_sunshangxiang_1795863799928.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/hero_zhaoyun_1795863800090.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_liubei_1795863800504.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_guanyu_1795863801776.jpg': { objectPosition: '50% 15%' },
  '/src/assets/images/hero_zhangfei_1795863802643.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/enemy_zhangjiao_1795868625447.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/enemy_xiahoudun_1795868626602.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/enemy_xiangyu_1795868626645.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_female_dian_1795879314878.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_xusheng_1795921288912.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_haozhao_1795921288159.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_zhugeliang_1795924982789.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_caocao_1795924983314.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_lubu_1795924983978.jpg': { objectPosition: '50% 16%' },
  '/src/assets/images/hero_simayi_1795924984448.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_gongsunzan_1795924985127.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_diaochan_1795924985678.jpg': { objectPosition: '50% 18%' },
  '/assets/aistudio/IMG_8594_444c7da1.jpeg': { objectPosition: '50% 16%' },
  '/src/assets/images/hero_wangyun_1795974371180.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_machao_1795974372973.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_zhanghe_1795974373406.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_zhangxingcai_1795974373206.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_guanyinping_1795974374408.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_wangyuanji_1795974376180.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_zhangliang_1796836302967.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/en_guojia_1796747249673.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/en_guojia_1796747249673.webp': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_guojia_young_1797000110891.jpg': { objectPosition: '50% 18%' },
};

export function getPortraitImgStyle(
  src?: string,
  variant: 'square' | 'tall' = 'square'
): React.CSSProperties | undefined {
  if (!src) return undefined;
  if (PORTRAIT_FOCUS_MAP[src]) return PORTRAIT_FOCUS_MAP[src];
  return {
    objectPosition: variant === 'tall' ? '50% 12%' : '50% 10%',
  };
}

const HeroPortraitInner: React.FC<HeroPortraitProps> = ({
  src,
  name,
  element,
  promotionTier,
  gongsunMasterRank = 0,
  isMaster = false,
  size = 'md',
  fit = 'cover',
  className = '',
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  const elemColor = element ? ELEMENT_INFO[element].color : '#D4A853';
  const tierMeta = promotionTier !== undefined ? TIER_SHORT_LABEL[promotionTier] : null;
  const customImgStyle = getPortraitImgStyle(src, 'square');
  const gRank = Math.max(0, Math.min(8, Math.floor(gongsunMasterRank || 0)));
  const masterHighlighted =
    isMaster || gRank >= 1 || name === '공손찬' || name === '장량' || name === '곽가';

  const borderStyle: React.CSSProperties = masterHighlighted
    ? {
        border: '2px solid #E5BC66',
        boxShadow: '0 0 0 1px rgba(255,240,185,0.42), 0 4px 14px rgba(229,188,102,0.38)',
      }
    : tierMeta
    ? {
        border: `2px solid ${tierMeta.border}`,
        boxShadow: `0 3px 10px ${tierMeta.glow}`,
      }
    : {
        border: '1.5px solid #4B3D2D',
        boxShadow: '0 3px 10px rgba(0,0,0,0.45)',
      };

  return (
    <div
      style={borderStyle}
      className={`group/portrait relative shrink-0 overflow-hidden rounded-lg bg-[#14110E] ${SIZE_CLASSES[size]} ${className}`}
    >
      {!failed && src ? (
        <SmartImg
          src={src}
          alt={name}
          onError={() => setFailedSrc(src)}
          style={fit === 'contain' ? { objectPosition: '50% 50%' } : customImgStyle}
          className={`w-full h-full ${
            fit === 'contain' ? 'object-contain' : 'object-cover'
          } transition-transform duration-300 ease-out group-hover/portrait:scale-[1.03]`}
        />
      ) : (
        <div
          className="w-full h-full relative flex flex-col items-center justify-center overflow-hidden"
          style={{
            background: `radial-gradient(circle at 50% 32%, ${elemColor}36 0%, #211812 58%, #110E0C 100%)`,
          }}
        >
          <svg
            viewBox="0 0 64 64"
            className="w-full h-full absolute inset-0 opacity-35 pointer-events-none"
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="24" fill="none" stroke={elemColor} strokeWidth="1.2" strokeDasharray="3 2" />
            <polygon points="32,10 38,24 52,24 41,33 45,48 32,39 19,48 23,33 12,24 26,24" fill={elemColor} fillOpacity="0.22" />
          </svg>
          <div
            className="relative z-10 w-[56%] h-[56%] rounded-full border flex items-center justify-center shadow-inner"
            style={{
              borderColor: `${elemColor}88`,
              background: 'linear-gradient(180deg, rgba(35,27,20,0.92), rgba(16,13,10,0.96))',
            }}
          >
            <span
              className="font-display font-black leading-none select-none"
              style={{
                color: '#F5E4BF',
                fontSize: size === 'xs' ? '10px' : size === 'sm' ? '13px' : '18px',
                textShadow: `0 1px 4px ${elemColor}99`,
              }}
            >
              {name.slice(0, 1)}
            </span>
          </div>
          {size !== 'xs' && (
            <span className="relative z-10 mt-0.5 text-[9.5px] font-bold tracking-tight text-[#EDE1CB] leading-none">
              {name.slice(0, 3)}
            </span>
          )}
        </div>
      )}

      {/* Subtle studio vignette + crisp inner metallic hairline */}
      <div
        className="pointer-events-none absolute inset-0 rounded-lg"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,235,195,0.06) 0%, transparent 28%, rgba(8,7,6,0.42) 100%)',
          boxShadow:
            gRank >= 6
              ? 'inset 0 0 0 1px rgba(255,148,122,0.5), inset 0 0 12px rgba(224, 90, 71, 0.35)'
              : gRank >= 3
              ? 'inset 0 0 0 1px rgba(245,214,137,0.4), inset 0 0 8px rgba(212, 168, 83, 0.25)'
              : 'inset 0 0 0 1px rgba(255,244,218,0.1)',
        }}
      />

      {masterHighlighted && size !== 'xs' && (
        <div className="absolute top-1 left-1 px-1.5 py-[2px] rounded text-[10px] font-bold tracking-tight leading-none backdrop-blur-md border bg-[#6E4916]/90 border-[#E5BC66]/85 text-[#FFF5DD]">
          {gRank >= 1 ? `명장 ${gRank}성` : '명장'}
        </div>
      )}

      {tierMeta && size !== 'xs' && (
        <div
          className="absolute bottom-1 right-1 px-1.5 py-[2px] bg-[#0D0B09]/85 backdrop-blur-md border border-white/15 rounded text-[10px] font-bold font-mono-num leading-none shadow-sm"
          style={{ color: masterHighlighted ? '#F5D689' : tierMeta.color }}
        >
          {tierMeta.text}
        </div>
      )}
    </div>
  );
};

export const HeroPortrait = React.memo(HeroPortraitInner);

