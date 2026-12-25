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
  isEnemy?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fit?: 'cover' | 'contain';
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  title?: string;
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
  5: { text: 'EX', color: '#22D3EE', border: '#22D3EE', glow: 'rgba(34,211,238,0.56)' },
};

export const PORTRAIT_FOCUS_MAP: Record<string, React.CSSProperties> = {
  // Core & Starter Heroes
  '/src/assets/images/hero_zhouyu_1795863799347.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/zhouyu_patch_hd_1798127996653.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_sunshangxiang_1795863799928.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/sunshangxiang_patch_hd_1798127996965.jpg': { objectPosition: '50% 30%' },
  '/src/assets/images/hero_zhaoyun_1795863800090.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_zhaoyun_cutout.png': { objectPosition: '50% 14%' },
  '/src/assets/images/hero_liubei_1795863800504.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/liubei_patch_hd_1798129380354.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/hero_guanyu_1795863801776.jpg': { objectPosition: '50% 15%' },
  '/src/assets/images/guanyu_patch_hd_1798129379911.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_guanyu_dynamic_1798200685699.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/hero_zhangfei_1795863802643.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/zhangfei_patch_hd_1798129380663.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/hero_female_dian_1795879314878.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_xusheng_1795921288912.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_haozhao_1795921288159.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_zhugeliang_1795924982789.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/zhugeliang_patch_hd_1798129381117.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/hero_zhugeliang_dynamic_1798200686976.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/legend_yuji_weather_1798200682005.jpg': { objectPosition: '50% 34%' },
  '/src/assets/images/legend_zuoci_illusion_1798200681017.jpg': { objectPosition: '50% 28%' },
  '/src/assets/images/legend_nanhua_flame_1798200684602.jpg': { objectPosition: '50% 26%' },
  '/src/assets/images/legend_zixu_oracle_1798200685004.jpg': { objectPosition: '50% 26%' },
  '/src/assets/images/hero_caocao_1795924983314.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_lubu_1795924983978.jpg': { objectPosition: '50% 16%' },
  '/src/assets/images/hero_simayi_1795924984448.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_gongsunzan_1795924985127.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_diaochan_1795924985678.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_zhaoyun_manhwa_1798207378425.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_caocao_manhwa_1798207378732.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_lubu_manhwa_1798207381264.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_simayi_manhwa_1798207377142.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_diaochan_manhwa_1798207380911.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_gongsunzan_manhwa_1798207382212.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_xiaoqiao_manhwa_1798208642448.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_daqiao_manhwa_1798208643816.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_zhenji_manhwa_1798208642279.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_huangyueying_manhwa_1798208643900.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_lvlingqi_manhwa_1798208660181.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_wangyuanji_manhwa_1798208641935.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_sunquan_manhwa_1798209737233.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_zhangliao_manhwa_1798209738673.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_luxun_manhwa_1798209737850.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_xunyu_manhwa_1798209738841.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_guojia_manhwa_1798209739151.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_machao_manhwa_1798209742371.jpg': { objectPosition: '50% 22%' },
  '/assets/aistudio/IMG_8594_444c7da1.jpeg': { objectPosition: '50% 16%' },
  '/src/assets/images/hero_wangyun_1795974371180.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_machao_1795974372973.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_zhanghe_1795974373406.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_zhangxingcai_1795974373206.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_guanyinping_1795974374408.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_wangyuanji_1795974376180.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_zhangliang_1796836302967.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/en_guojia_1796747249673.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/en_guojia_1796747249673.webp': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_guojia_young_1797000110891.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/tr_guojia_young_scroll_1797000112191.jpg': { objectPosition: '50% 24%' },

  // Expanded Three Kingdoms Heroes
  '/src/assets/images/hero_dongzhuo_1796747145118.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_sunquan_1796747142979.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_zhangliao_1796747154652.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_lyujun_1796747145905.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_lyulin_1796747145476.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_lyulin_distinct_1797515409211.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_luxun_1796747146927.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_lumeng_1796747148491.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_lusu_1796747147332.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_zhoutai_1796747149889.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_xuhuang_1796747168693.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_xunyu_1796747147728.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_jiaxu_1796747186024.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_weiyan_1796747188687.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_fazheng_1796747188291.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_xiaoqiao_1796747189470.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_daqiao_1796747190116.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_zhenji_1796747190720.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/hero_zhenji_distinct_1797515410512.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_huangyueying_1796747189827.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_lvlingqi_1796747191323.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_lvlingqi_distinct_1797515407907.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_juyi_1796004456806.jpg': { objectPosition: '50% 20%' },

  // Goguryeo & Seol Lineage Heroes
  '/src/assets/images/hero_tianyu_1796915559081.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_xuezong_1796915559651.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/hero_xuexu_1796915559606.jpg': { objectPosition: '50% 26%' },
  '/src/assets/images/hero_xueying_1796915559758.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/hero_xuesolan_1796915559419.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/hero_xuesolan_distinct_1797515408761.jpg': { objectPosition: '50% 18%' },

  // Newly Added Regular Generals (Full-Body / Tall Plumes / Mounted)
  '/src/assets/images/hero_jiangwan_portrait_1797055331424.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_feiyi_portrait_1797055331655.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_guanping_portrait_1797055332172.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/hero_zhoucang_portrait_1797055333409.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_yuejin_portrait_1797055335187.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_yujin_portrait_1797055349495.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_manchong_portrait_1797055348431.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_dingfeng_portrait_1797055348047.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_chengpu_portrait_1797055350073.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_chengong_portrait_1797055350695.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/hero_huangzhong_1797068787571.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_xuchu_1797068787365.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_suyeonhwa_1797068786731.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_wangping_portrait_1797337633707.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_lidian_portrait_1797337633525.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_lingtong_portrait_1797337635050.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_huanggai_portrait_1797337635896.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_gaoshun_portrait_1797337636295.jpg': { objectPosition: '50% 18%' },

  // Celestial Mandate (EX) Generals
  '/src/assets/images/hero_cheonmyeong_baekli_1797088487392.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_cheonmyeong_seolcheonga_1797088487608.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/hero_cheonmyeong_wimugeuk_1797088489421.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_cheonmyeong_yeohwa_1797088489096.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/heojeo_paladin_portrait_1797473554533.jpg': { objectPosition: '50% 16%' },
  '/src/assets/images/cheongju_manhwa_portrait_1797473556064.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/jiangwei_unique_portrait_1797473557851.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_caoren_unique_1797473994614.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_dianwei_unique_1797473993885.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_taishici_unique_1797473994121.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_ganning_unique_1797473994545.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_pangde_unique_1797473994445.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/hero_pangtong_unique_1797473994641.jpg': { objectPosition: '50% 18%' },

  // Enemy Bosses & Generals
  '/src/assets/images/enemy_zhangjiao_1795868625447.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/zhangjiao_enemy_hd_1798129382334.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/enemy_xiahoudun_1795868626602.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/xiahoudun_enemy_hd_1798132612110.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/enemy_xiangyu_1795868626645.jpg': { objectPosition: '50% 18%' },
  '/src/assets/images/xiangyu_enemy_hd_1798132614660.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/en_huaxiong_1796747194153.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/huaxiong_enemy_hd_1798129383129.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/en_yanliang_1796747194906.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/yanliang_enemy_hd_1798132614141.jpg': { objectPosition: '50% 26%' },
  '/src/assets/images/en_wenchou_1796747195345.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/wenchou_enemy_hd_1798132614329.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/en_yuanshao_1796747227270.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/yuanshao_enemy_hd_1798132613480.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/en_caoren_1796747247218.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/en_xuchu_1796747250046.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/en_dianwei_1796747247580.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/dianwei_enemy_hd_1798132612835.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/en_taishici_1796747248670.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/en_ganning_1796747246879.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/en_pangde_1796747250061.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/en_huangzhong_1796747249302.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/en_jiangwei_1796747252469.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/en_pangtong_1796747251251.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/en_gaoshun_1796747253567.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/en_menghuo_1796747252619.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/en_hanxin_1796747273983.jpg': { objectPosition: '50% 24%' },
  '/src/assets/images/en_baiqi_1796747273475.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/en_limu_1796747272614.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/en_sunwu_1796747275350.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/en_huoqubing_1796747275056.jpg': { objectPosition: '50% 22%' },
  '/src/assets/images/en_lianpo_1796747274909.jpg': { objectPosition: '50% 20%' },
  '/src/assets/images/goguryeo_salsu_battle_1796915560133.jpg': { objectPosition: '60% 22%' },
};

export function getPortraitImgStyle(
  src?: string,
  variant: 'square' | 'tall' = 'square'
): React.CSSProperties | undefined {
  if (!src) return undefined;
  const normalized = src.endsWith('.webp')
    ? PORTRAIT_FOCUS_MAP[src] ?? PORTRAIT_FOCUS_MAP[src.replace(/\.webp$/, '.jpg')]
    : PORTRAIT_FOCUS_MAP[src];
  if (normalized) return normalized;
  return {
    objectPosition: variant === 'tall' ? '50% 18%' : '50% 18%',
  };
}

const HeroPortraitInner: React.FC<HeroPortraitProps> = ({
  src,
  name,
  element,
  promotionTier,
  gongsunMasterRank = 0,
  isMaster = false,
  isEnemy = false,
  size = 'md',
  fit = 'cover',
  className = '',
  onClick,
  title,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  const elemColor = element ? ELEMENT_INFO[element].color : '#D4A853';
  const tierMeta = promotionTier !== undefined ? TIER_SHORT_LABEL[promotionTier] : null;
  const customImgStyle = getPortraitImgStyle(src, 'square');
  const gRank = Math.max(0, Math.min(8, Math.floor(gongsunMasterRank || 0)));
  const masterHighlighted =
    isMaster ||
    (!isEnemy && (gRank >= 1 || name === '공손찬' || name === '장량' || name === '곽가' || name === '소연화'));
  const isOtherworldPaladin = !isEnemy && (name.includes('팔라딘') || src?.includes('heojeo_paladin_portrait'));

  const borderStyle: React.CSSProperties = isEnemy
    ? {
        border: '2px solid #C84B3C',
        boxShadow: '0 0 0 1px rgba(224,90,71,0.34), 0 4px 12px rgba(155,32,24,0.42)',
      }
    : masterHighlighted
    ? {
        border: '2px solid #E5BC66',
        boxShadow: '0 0 0 1px rgba(255,240,185,0.42), 0 4px 14px rgba(229,188,102,0.38)',
      }
    : isOtherworldPaladin
    ? {
        border: '2px solid #5EC4E8',
        boxShadow: '0 0 0 1px rgba(140,224,255,0.42), 0 4px 14px rgba(48,156,204,0.38)',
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
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
              }
            }
          : undefined
      }
      title={title ?? (onClick ? `${name} 상세정보 보기` : undefined)}
      className={`group/portrait relative shrink-0 overflow-hidden rounded-lg bg-[#14110E] ${SIZE_CLASSES[size]} ${
        onClick
          ? 'cursor-pointer hover:brightness-110 hover:ring-2 hover:ring-[#E5BC66]/80 active:scale-[0.97] transition-all duration-150'
          : ''
      } ${className}`}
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

      {!isEnemy && masterHighlighted && size !== 'xs' && (
        <div className="absolute top-1 left-1 px-1.5 py-[2px] rounded text-[10px] font-bold tracking-tight leading-none border bg-[#6E4916]/95 border-[#E5BC66]/85 text-[#FFF5DD]">
          {gRank >= 1 ? `명장 ${gRank}성` : '명장'}
        </div>
      )}

      {tierMeta && size !== 'xs' && (
        <div
          className="absolute bottom-1 right-1 px-1.5 py-[2px] bg-[#0D0B09]/92 border border-white/15 rounded text-[10px] font-bold font-mono-num leading-none shadow-sm"
          style={{ color: masterHighlighted ? '#F5D689' : isOtherworldPaladin ? '#7AD8F6' : tierMeta.color }}
        >
          {tierMeta.text}
        </div>
      )}
    </div>
  );
};

export const HeroPortrait = React.memo(HeroPortraitInner);

