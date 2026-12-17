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
  heavy_cavalry: '/src/assets/images/troop_xiliang_manhwa_1797515409865.jpg',
  archer: '/src/assets/images/troop_gongyaoji_manhwa_1797515409840.jpg',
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
      className={`group relative flex flex-col justify-between overflow-hidden rounded-lg border-[2.5px] border-[#1A120A] bg-[#140E08] shadow-[0_12px_28px_rgba(0,0,0,0.82)] select-none ${
        onClick ? 'cursor-pointer hover:brightness-110 hover:ring-2 hover:ring-[#E5BC66]/85 transition-all' : ''
      } ${className}`}
      style={{
        boxShadow:
          rarity === 'LEGENDARY'
            ? 'inset 0 0 0 1.5px #E7C269, 0 0 16px rgba(245,196,105,0.28), 0 10px 26px rgba(0,0,0,0.82)'
            : 'inset 0 0 0 1.5px rgba(212,168,83,0.72), 0 10px 24px rgba(0,0,0,0.78)',
      }}
    >
      {hasRealArt ? (
        <>
          <SmartImg
            src={artSrc}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-md opacity-35 scale-110"
          />
          <SmartImg
            src={artSrc}
            alt={`${name} 병종 일러스트`}
            onError={() => setFailedSrc(artSrc)}
            className="relative z-0 w-full h-full object-cover object-top contrast-[1.09] saturate-[1.14] brightness-[1.02] transition-transform duration-300 ease-out group-hover:scale-[1.03] block"
          />
          {/* Cheongju-style Manhwa Ink & Warm Cel Halftone Rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                'radial-gradient(circle at 50% 30%, rgba(255,232,175,0.08) 0%, transparent 56%, rgba(12,8,4,0.45) 100%)',
              boxShadow: 'inset 0 0 0 2px rgba(18,12,7,0.85), inset 0 0 0 3.5px rgba(226,184,96,0.45)',
            }}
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

      {/* Top Crisp Comic Ink Header Plaque */}
      <div className="pointer-events-none relative z-20 mx-1.5 mt-1.5 py-1 px-2.5 rounded border-[1.5px] border-[#1A120A] shadow-[0_3px_0_rgba(12,8,4,0.9)] text-center"
        style={{
          background: 'linear-gradient(180deg, #563218 0%, #341B0C 60%, #1F0F06 100%)',
          boxShadow: 'inset 0 0 0 1px rgba(243,202,103,0.75), 0 3px 8px rgba(0,0,0,0.82)',
        }}
      >
        <span className="font-display text-xs font-black tracking-widest text-[#FFF1CC] drop-shadow">
          {name}
        </span>
      </div>

      {/* Top-Left Vertical Swallowtail War Banner (Clean corner without obscuring center face) */}
      <div className="pointer-events-none absolute top-9 left-2 z-20 flex flex-col items-center">
        <div
          className="w-7 pt-1 pb-3 flex flex-col items-center justify-center border border-[#191108] shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
          style={{
            background: `linear-gradient(180deg, ${theme.pennant} 0%, #8A6F22 100%)`,
            clipPath: 'polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)',
          }}
        >
          <span
            className="font-display text-[12px] font-black leading-tight"
            style={{ color: theme.pennantText }}
          >
            {hanjaTop}
          </span>
          <span
            className="font-display text-[12px] font-black leading-tight"
            style={{ color: theme.pennantText }}
          >
            {hanjaBottom}
          </span>
        </div>
      </div>

      {/* Top-Right Circular Rank Seal */}
      <div
        className="pointer-events-none absolute top-9 right-2 z-20 w-7 h-7 rounded-full border-2 border-[#E6B85C] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
        style={{
          background: 'radial-gradient(circle at 35% 30%, #7C2B1E, #2C0C07 80%)',
        }}
      >
        <span className="font-mono-num text-xs font-black text-[#FFECC0] leading-none tabular-nums">
          {level}
        </span>
      </div>

      {/* Bottom Compact Inked Suitability Ribbon */}
      <div className="pointer-events-none relative z-20 mt-auto px-2 pb-1.5 pt-8 bg-gradient-to-t from-[#0E0905] via-[#150E08]/88 to-transparent flex flex-col items-center gap-1">
        <div
          className="w-7 h-7 flex items-center justify-center border-[1.5px] border-[#E5BC66] shadow-lg"
          style={{
            background: 'linear-gradient(180deg, #433219 0%, #1C1308 100%)',
            clipPath: 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)',
          }}
        >
          <span className="font-display text-[11px] font-black text-[#FFE39A]">{hanjaTop}</span>
        </div>

        <div className="w-full py-0.5 px-2 rounded bg-[#18110A]/95 border border-[#8E6C36]/85 text-center shadow-sm">
          <span className="text-[11px] font-bold text-[#F1DCAC] truncate block">
            적합: {suitabilityLabel}
          </span>
        </div>
      </div>
    </div>
  );
};

export const TroopCardArt = React.memo(TroopCardArtInner);
