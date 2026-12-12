import React, { useState } from 'react';
import { Rarity, TroopClassId, TroopFamily } from '../types/game';
import { SmartImg } from './SmartImg';

interface TroopCardArtProps {
  classId: TroopClassId;
  family: TroopFamily;
  name: string;
  suitabilityLabel: string;
  level: number;
  rarity?: Rarity;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  title?: string;
}

const HANJA_BY_CLASS: Record<TroopClassId, [string, string]> = {
  spearman: ['槍', '兵'],
  halberdier: ['戟', '兵'],
  light_cavalry: ['輕', '騎'],
  heavy_cavalry: ['重', '騎'],
  archer: ['弓', '兵'],
  crossbowman: ['弩', '兵'],
  shield_infantry: ['盾', '兵'],
  blade_infantry: ['刀', '兵'],
  strategist: ['策', '士'],
  siege: ['攻', '城'],
};

export const TROOP_ART_BY_CLASS: Record<TroopClassId, string> = {
  spearman: '/src/assets/images/troop_unit_spear_guard_1795879317662.jpg',
  halberdier: '/src/assets/images/troop_unit_heavy_shock_1795879318812.jpg',
  light_cavalry: '/src/assets/images/troop_unit_white_cavalry_1795879317343.jpg',
  heavy_cavalry: '/src/assets/images/troop_xiliang_iron_cavalry_1795868625399.jpg',
  archer: '/src/assets/images/troop_gongyaoji_guard_1795868624269.jpg',
  crossbowman: '/src/assets/images/troop_wudang_flying_army_1795868625052.jpg',
  shield_infantry: '/src/assets/images/troop_shield_infantry_rtk_1795745202160.jpg',
  blade_infantry: '/src/assets/images/regiment_raider_vanguard_1795879316042.jpg',
  strategist: '/src/assets/images/troop_strategist_rtk_1795745202785.jpg',
  siege: '/src/assets/images/troop_siege_rtk_1795745202019.jpg',
};

function getTheme(classId: TroopClassId, family: TroopFamily) {
  if (classId === 'heavy_cavalry') {
    return {
      skyA: '#2D1D14',
      skyB: '#6C4727',
      horizon: '#F2C97D',
      armorA: '#ECE5D6',
      armorB: '#7C623D',
      cape: '#9E261C',
      accent: '#FFD166',
      pennant: '#D7B452',
      pennantText: '#241809',
    };
  }
  if (classId === 'halberdier' || classId === 'blade_infantry') {
    return {
      skyA: '#2C1311',
      skyB: '#66241B',
      horizon: '#E69B66',
      armorA: '#DFD8CC',
      armorB: '#5E4D42',
      cape: '#94251C',
      accent: '#FFB35C',
      pennant: '#D4A848',
      pennantText: '#26180A',
    };
  }
  if (family === 'CAVALRY') {
    return {
      skyA: '#231D1A',
      skyB: '#533E2E',
      horizon: '#DFBE8C',
      armorA: '#D9DDE3',
      armorB: '#69727E',
      cape: '#8F2920',
      accent: '#F5C469',
      pennant: '#CBB84E',
      pennantText: '#241B0A',
    };
  }
  if (family === 'SPEAR') {
    return {
      skyA: '#172923',
      skyB: '#2B5142',
      horizon: '#A4D8B9',
      armorA: '#CFD6DC',
      armorB: '#52616B',
      cape: '#255F48',
      accent: '#6DE3A8',
      pennant: '#C8B44B',
      pennantText: '#1F1809',
    };
  }
  if (family === 'ARCHER') {
    return {
      skyA: '#162538',
      skyB: '#2B4C73',
      horizon: '#A6CCF0',
      armorA: '#C7D6E6',
      armorB: '#4B637D',
      cape: '#244A75',
      accent: '#78C2FF',
      pennant: '#D0BA56',
      pennantText: '#1F1809',
    };
  }
  if (family === 'STRATEGIST') {
    return {
      skyA: '#201833',
      skyB: '#43306A',
      horizon: '#C6B3ED',
      armorA: '#DCE4F7',
      armorB: '#4B5785',
      cape: '#39286B',
      accent: '#C99EFF',
      pennant: '#D1B854',
      pennantText: '#211809',
    };
  }
  return {
    skyA: '#2D2114',
    skyB: '#634724',
    horizon: '#E6C27D',
    armorA: '#E5CFA2',
    armorB: '#7A5D30',
    cape: '#8D281E',
    accent: '#FFD36B',
    pennant: '#D4B650',
    pennantText: '#241908',
  };
}

const TroopCardArtInner: React.FC<TroopCardArtProps> = ({
  classId,
  family,
  name,
  suitabilityLabel,
  level,
  rarity = 'EPIC',
  className = '',
  onClick,
  title,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const theme = getTheme(classId, family);
  const [hanjaTop, hanjaBottom] = HANJA_BY_CLASS[classId] ?? ['槍', '兵'];
  const artSrc = TROOP_ART_BY_CLASS[classId];
  const hasRealArt = Boolean(artSrc && failedSrc !== artSrc);

  return (
    <div
      onClick={onClick}
      title={title ?? (onClick ? `${name} 병종 상세정보 보기` : undefined)}
      className={`relative flex flex-col justify-between overflow-hidden rounded-lg border-2 border-[#9B7B42] bg-[#16120D] shadow-[0_10px_28px_rgba(0,0,0,0.7)] select-none ${
        onClick ? 'cursor-pointer hover:brightness-110 hover:ring-2 hover:ring-[#E5BC66]/80 transition-all' : ''
      } ${className}`}
      style={{
        boxShadow:
          rarity === 'LEGENDARY'
            ? '0 0 0 1px rgba(245,196,105,0.45), 0 10px 28px rgba(0,0,0,0.75)'
            : 'inset 0 0 0 1px rgba(245,222,168,0.22), 0 10px 24px rgba(0,0,0,0.7)',
      }}
    >
      {hasRealArt ? (
        <>
          <SmartImg
            src={artSrc}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-md opacity-40 scale-110"
          />
          <SmartImg
            src={artSrc}
            alt={`${name} 병종 일러스트`}
            onError={() => setFailedSrc(artSrc)}
            className="relative z-0 w-full h-full object-contain block"
          />
        </>
      ) : (
        <svg
          viewBox="0 0 220 310"
          className="w-full h-full object-cover block"
          aria-label={`${name} 병종 일러스트`}
        >
          <defs>
            <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme.skyA} />
              <stop offset="55%" stopColor={theme.skyB} />
              <stop offset="100%" stopColor="#1B1510" />
            </linearGradient>
          </defs>
          <rect width="220" height="310" fill={`url(#sky-${uid})`} />
          <circle cx="110" cy="140" r="68" fill={theme.horizon} opacity="0.22" />
          <text
            x="110"
            y="165"
            textAnchor="middle"
            fill="#F5E4BF"
            fontSize="44"
            fontWeight="900"
            opacity="0.85"
          >
            {hanjaTop}{hanjaBottom}
          </text>
        </svg>
      )}

      {/* Top Subtle Readability Vignette + Golden Title Plaque */}
      <div className="pointer-events-none absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-black/70 via-black/25 to-transparent" />
      <div className="pointer-events-none absolute top-2 inset-x-3 flex items-center justify-center">
        <div
          className="px-3.5 py-1 rounded border border-[#E7C269] shadow-[0_2px_10px_rgba(0,0,0,0.85)] text-center"
          style={{
            background: 'linear-gradient(180deg, #6E5327 0%, #3E2C15 55%, #271B0D 100%)',
          }}
        >
          <span className="text-xs font-extrabold tracking-wide text-[#FFF1CC] drop-shadow">
            {name}
          </span>
        </div>
      </div>

      {/* Top-Left Vertical Swallowtail War Banner */}
      <div className="pointer-events-none absolute top-9 left-2 flex flex-col items-center">
        <div
          className="w-8 pt-1.5 pb-3.5 flex flex-col items-center justify-center border border-[#F2D27B] shadow-md"
          style={{
            background: `linear-gradient(180deg, ${theme.pennant} 0%, #8A7426 100%)`,
            clipPath: 'polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)',
          }}
        >
          <span
            className="font-display text-[13px] font-black leading-tight"
            style={{ color: theme.pennantText }}
          >
            {hanjaTop}
          </span>
          <span
            className="font-display text-[13px] font-black leading-tight"
            style={{ color: theme.pennantText }}
          >
            {hanjaBottom}
          </span>
        </div>
      </div>

      {/* Top-Right Circular Tier/Rank Badge */}
      <div
        className="pointer-events-none absolute top-9 right-2.5 w-8 h-8 rounded-full border-2 border-[#E6B85C] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
        style={{
          background: 'radial-gradient(circle at 35% 30%, #7C2B1E, #38100A 75%)',
        }}
      >
        <span className="font-mono-num text-xs font-black text-[#FFECC0] leading-none">
          {level}
        </span>
      </div>

      {/* Bottom Hexagonal Emblem + Suitability Bar */}
      <div className="pointer-events-none absolute bottom-0 inset-x-0 px-2 pb-2 pt-6 bg-gradient-to-t from-[#100B07] via-[#100B07]/90 to-transparent flex flex-col items-center gap-1.5">
        <div
          className="w-9 h-9 flex items-center justify-center border-2 border-[#D4A853] shadow-lg"
          style={{
            background: 'linear-gradient(180deg, #433219 0%, #1F160A 100%)',
            clipPath: 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)',
          }}
        >
          <span className="font-display text-xs font-black text-[#FFE39A]">{hanjaTop}</span>
        </div>

        <div className="w-full py-1 px-2 rounded bg-[#18120C]/90 border border-[#6C522F]/80 text-center">
          <span className="text-[11px] font-bold text-[#E6CE9D] truncate block">
            적합: {suitabilityLabel}
          </span>
        </div>
      </div>
    </div>
  );
};

export const TroopCardArt = React.memo(TroopCardArtInner);
