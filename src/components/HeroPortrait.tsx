import React, { useState } from 'react';
import { ELEMENT_INFO } from '../data/gameData';
import { ElementType, HeroPromotionTier } from '../types/game';

interface HeroPortraitProps {
  src: string;
  name: string;
  element?: ElementType;
  promotionTier?: HeroPromotionTier;
  gongsunMasterRank?: number;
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
};

export function getPortraitImgStyle(
  src?: string,
  variant: 'square' | 'tall' = 'square'
): React.CSSProperties | undefined {
  if (!src) return undefined;
  if (PORTRAIT_FOCUS_MAP[src]) return PORTRAIT_FOCUS_MAP[src];
  if (src.endsWith('.svg')) {
    return { objectPosition: variant === 'tall' ? '50% 22%' : '50% 26%' };
  }
  return {
    objectPosition: variant === 'tall' ? '50% 15%' : '50% 15%',
  };
}

export const HeroPortrait: React.FC<HeroPortraitProps> = ({
  src,
  name,
  element,
  promotionTier,
  gongsunMasterRank = 0,
  size = 'md',
  className = '',
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  const elemColor = element ? ELEMENT_INFO[element].color : '#D4A853';
  const tierMeta = promotionTier !== undefined ? TIER_SHORT_LABEL[promotionTier] : null;
  const customImgStyle = getPortraitImgStyle(src, 'square');
  const gRank = Math.max(0, Math.min(8, Math.floor(gongsunMasterRank || 0)));

  const frameClass = gRank >= 6
    ? 'border border-[#E05A47]/90 ring-1 ring-[#F5B041]/70 shadow-[0_4px_16px_rgba(224,90,71,0.34)]'
    : gRank >= 3
    ? 'border border-[#D4A853]/90 ring-1 ring-[#F5D689]/45 shadow-[0_4px_12px_rgba(212,168,83,0.26)]'
    : gRank >= 1
    ? 'border border-[#C98049]/85 shadow-[0_4px_10px_rgba(201,128,73,0.22)]'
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

      {gRank >= 1 && size !== 'xs' && (
        <div
          className={`absolute top-1 left-1 px-1.5 py-[2px] rounded text-[8.5px] font-bold tracking-tight leading-none backdrop-blur-md border ${
            gRank >= 6
              ? 'bg-[#8F2420]/85 border-[#FF9B82]/75 text-[#FFF4DC]'
              : gRank >= 3
              ? 'bg-[#6E4916]/85 border-[#E5BC66]/70 text-[#FFF5DD]'
              : 'bg-[#5E381C]/85 border-[#D68D54]/65 text-[#FFF2E2]'
          }`}
        >
          {gRank >= 6 ? '적 명장' : gRank >= 3 ? '금 명장' : '동 명장'}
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

