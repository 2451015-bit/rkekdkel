import React from 'react';
import { Rarity, TroopClassId, TroopFamily } from '../types/game';

interface TroopCardArtProps {
  classId: TroopClassId;
  family: TroopFamily;
  name: string;
  suitabilityLabel: string;
  level: number;
  rarity?: Rarity;
  className?: string;
}

const HANJA_BY_CLASS: Record<TroopClassId, [string, string]> = {
  spearman: ['槍', '兵'],
  hamjin: ['陷', '陣'],
  baekui_changbyeong: ['白', '毦'],
  seondeung_sa: ['先', '登'],
  cavalry: ['鐵', '騎'],
  tiger_cavalry: ['虎', '豹'],
  cheongnyong_gisa: ['青', '龍'],
  archer: ['弓', '兵'],
  white_horse: ['白', '馬'],
  hyohui_archers: ['驍', '姬'],
  shin_guno: ['神', '弩'],
  strategist: ['策', '士'],
  crouching_sage: ['臥', '龍'],
  cheonsa_bokryong: ['天', '師'],
  guardian: ['武', '將'],
  peerless_blade: ['無', '雙'],
  geuksalgeuk: ['戟', '殺'],
};

function getTheme(classId: TroopClassId, family: TroopFamily) {
  if (classId === 'white_horse' || classId === 'baekui_changbyeong') {
    return {
      skyA: '#2A384C',
      skyB: '#536A88',
      horizon: '#C6D4E5',
      armorA: '#E8EEF5',
      armorB: '#7E93AF',
      cape: '#3B6496',
      accent: '#9BD2FF',
      pennant: '#D7C46A',
      pennantText: '#2A1D0D',
    };
  }
  if (classId === 'hyohui_archers') {
    return {
      skyA: '#35172D',
      skyB: '#6C2A4E',
      horizon: '#E39AA8',
      armorA: '#F5D6DE',
      armorB: '#A64667',
      cape: '#B42654',
      accent: '#FF9EC2',
      pennant: '#D7A84F',
      pennantText: '#261409',
    };
  }
  if (classId === 'cheongnyong_gisa') {
    return {
      skyA: '#102C2E',
      skyB: '#1E5A58',
      horizon: '#8AD9C9',
      armorA: '#BCEAE1',
      armorB: '#287D72',
      cape: '#19544F',
      accent: '#63F5D2',
      pennant: '#D4B24C',
      pennantText: '#1F1609',
    };
  }
  if (classId === 'geuksalgeuk' || classId === 'peerless_blade' || classId === 'hamjin') {
    return {
      skyA: '#2E1110',
      skyB: '#6A2319',
      horizon: '#E5945E',
      armorA: '#4A4542',
      armorB: '#1B1817',
      cape: '#9E241C',
      accent: '#FFB75E',
      pennant: '#D4A848',
      pennantText: '#26180A',
    };
  }
  if (family === 'CAVALRY') {
    return {
      skyA: '#281F1A',
      skyB: '#5C4430',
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

export const TroopCardArt: React.FC<TroopCardArtProps> = ({
  classId,
  family,
  name,
  suitabilityLabel,
  level,
  rarity = 'EPIC',
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const theme = getTheme(classId, family);
  const [hanjaTop, hanjaBottom] = HANJA_BY_CLASS[classId] ?? ['武', '將'];
  const isHorseWhite = classId === 'white_horse' || classId === 'cavalry';

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-lg border-2 border-[#9B7B42] bg-[#16120D] shadow-[0_10px_28px_rgba(0,0,0,0.7)] select-none ${className}`}
      style={{
        boxShadow:
          rarity === 'LEGENDARY'
            ? '0 0 0 1px rgba(245,196,105,0.45), 0 10px 28px rgba(0,0,0,0.75)'
            : 'inset 0 0 0 1px rgba(245,222,168,0.22), 0 10px 24px rgba(0,0,0,0.7)',
      }}
    >
      {/* Full-bleed Painterly SVG Scene */}
      <svg
        viewBox="0 0 220 310"
        className="w-full h-full object-cover block"
        aria-label={`${name} 병종 일러스트`}
      >
        <defs>
          <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.skyA} />
            <stop offset="52%" stopColor={theme.skyB} />
            <stop offset="100%" stopColor="#1B1510" />
          </linearGradient>
          <radialGradient id={`sun-${uid}`} cx="52%" cy="40%" r="48%">
            <stop offset="0%" stopColor={theme.horizon} stopOpacity="0.82" />
            <stop offset="55%" stopColor={theme.accent} stopOpacity="0.22" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
          <linearGradient id={`armor-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.armorA} />
            <stop offset="55%" stopColor={theme.armorB} />
            <stop offset="100%" stopColor="#1E1A16" />
          </linearGradient>
          <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0B5" />
            <stop offset="50%" stopColor="#DFAD4C" />
            <stop offset="100%" stopColor="#85581A" />
          </linearGradient>
          <linearGradient id={`ground-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(26,18,12,0.1)" />
            <stop offset="65%" stopColor="rgba(22,15,10,0.75)" />
            <stop offset="100%" stopColor="#130E0A" />
          </linearGradient>
        </defs>

        {/* Atmospheric Backdrop + Mountain Ridge */}
        <rect width="220" height="310" fill={`url(#sky-${uid})`} />
        <circle cx="116" cy="124" r="95" fill={`url(#sun-${uid})`} />
        <path
          d="M0 198 Q48 158 94 185 T184 166 L220 182 L220 310 L0 310 Z"
          fill="#221914"
          opacity="0.72"
        />
        <path
          d="M0 226 Q62 195 128 214 T220 198 L220 310 L0 310 Z"
          fill="#16100B"
          opacity="0.9"
        />

        {/* Background Army Spears / Standards */}
        <g opacity="0.34" stroke="#E5D1A6" strokeWidth="1.5">
          <line x1="144" y1="74" x2="148" y2="210" />
          <line x1="162" y1="84" x2="165" y2="214" />
          <line x1="178" y1="96" x2="180" y2="218" />
          <line x1="68" y1="88" x2="72" y2="214" />
        </g>

        {/* Family-Specific Heroic Warrior / Cavalry / Strategist Composition */}
        {family === 'CAVALRY' && (
          <g>
            {/* Flowing Crimson Cloak */}
            <path
              d="M116 108 C156 120, 178 156, 174 206 L126 196 Z"
              fill={theme.cape}
              opacity="0.92"
            />
            {/* Cavalry Lance */}
            <line x1="56" y1="258" x2="168" y2="54" stroke={`url(#gold-${uid})`} strokeWidth="4" strokeLinecap="round" />
            <polygon points="171,48 160,60 166,64" fill="#F8FAFC" />
            {/* Warhorse Silhouette & Armored Barding */}
            <path
              d="M36 276 C40 224, 52 178, 76 146 L70 120 L84 134 L94 114 L100 138 C126 150, 146 184, 150 232 L152 276 Z"
              fill={isHorseWhite ? '#DCE4EE' : '#3A2C23'}
              stroke={`url(#gold-${uid})`}
              strokeWidth="2"
            />
            {/* Horse Faceplate & Crimson Bridle */}
            <path
              d="M72 138 L94 142 L84 176 L62 170 Z"
              fill={`url(#armor-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.5"
            />
            <path d="M56 196 Q92 212 132 198" fill="none" stroke="#B63628" strokeWidth="5" strokeLinecap="round" />
            {/* Rider Torso & Plumed Helmet */}
            <path
              d="M106 106 L136 106 L146 168 L98 168 Z"
              fill={`url(#armor-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.8"
            />
            <circle cx="122" cy="86" r="14" fill="#E3BFA4" />
            <path d="M106 86 C106 66, 138 66, 138 86 L132 76 L112 76 Z" fill={`url(#armor-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
            <path d="M122 68 Q138 50 156 58 Q138 68 124 72 Z" fill="#E05A47" />
          </g>
        )}

        {family === 'SPEAR' && (
          <g>
            <path d="M88 120 C52 146, 46 194, 58 242 L112 224 Z" fill={theme.cape} opacity="0.9" />
            {/* Twin Heavy Halberd / Long Spear */}
            <line x1="62" y1="274" x2="152" y2="44" stroke={`url(#gold-${uid})`} strokeWidth="4.2" strokeLinecap="round" />
            <polygon points="156,36 142,56 150,60" fill="#F8FAFC" />
            <path d="M144 58 Q134 62 134 74" stroke="#E05A47" strokeWidth="4" strokeLinecap="round" />
            {/* Heavy Tower Shield */}
            <path
              d="M52 148 L96 142 L94 226 L72 246 L50 226 Z"
              fill={`url(#armor-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="2.2"
            />
            <circle cx="73" cy="188" r="10" fill={theme.cape} stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
            {/* Spearman Plate Armor */}
            <path d="M92 114 L144 114 L154 202 L86 202 Z" fill={`url(#armor-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="2" />
            <circle cx="118" cy="88" r="15" fill="#E1BC9F" />
            <path d="M101 88 C101 66, 135 66, 135 88 L118 72 Z" fill={`url(#armor-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.6" />
          </g>
        )}

        {family === 'ARCHER' && (
          <g>
            <path d="M98 118 C144 134, 166 178, 158 238 L108 214 Z" fill={theme.cape} opacity="0.88" />
            {/* Great Recurve Dragon Bow */}
            <path
              d="M138 66 Q182 128 168 182 Q182 226 132 252"
              fill="none"
              stroke={`url(#gold-${uid})`}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line x1="138" y1="68" x2="132" y2="250" stroke="#E8F1FC" strokeWidth="1.5" />
            {/* Drawn Glowing Arrow */}
            <line x1="78" y1="158" x2="188" y2="146" stroke="#FFF4CE" strokeWidth="2.8" />
            <polygon points="196,145 180,140 183,146 181,152" fill={theme.accent} />
            {/* Archer Armor & Quiver */}
            <path d="M84 118 L134 116 L140 206 L80 206 Z" fill={`url(#armor-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.8" />
            <circle cx="110" cy="90" r="14" fill="#E6C3A7" />
            <path d="M95 88 C97 68, 125 68, 125 88 L118 75 L102 75 Z" fill={theme.cape} stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
          </g>
        )}

        {family === 'STRATEGIST' && (
          <g>
            {/* Mystic Bagua Halo */}
            <circle cx="112" cy="126" r="56" fill="none" stroke={theme.accent} strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="6 4" />
            <circle cx="112" cy="126" r="42" fill="none" stroke={`url(#gold-${uid})`} strokeOpacity="0.55" strokeWidth="1.2" />
            {/* Flowing Scholar Robe */}
            <path d="M76 122 L112 108 L148 122 L166 254 L58 254 Z" fill={theme.cape} stroke={`url(#gold-${uid})`} strokeWidth="2" />
            <path d="M96 116 L112 162 L128 116" fill="none" stroke="#F8E7B8" strokeWidth="2.5" />
            {/* White Feather Fan */}
            <path d="M138 176 L108 134 C122 114, 166 114, 178 138 Z" fill="#F8FAFC" stroke={`url(#gold-${uid})`} strokeWidth="1.8" />
            {/* Sage Head & Tall Guan Hat */}
            <circle cx="112" cy="88" r="14" fill="#E8C6AA" />
            <path d="M100 78 L104 54 L120 54 L124 78 Z" fill="#1C1924" stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
          </g>
        )}

        {family === 'GUARDIAN' && (
          <g>
            <path d="M74 116 C40 148, 36 202, 54 252 L118 228 Z" fill={theme.cape} opacity="0.92" />
            {/* Heavy Crescent Guandao / Sky Halberd */}
            <line x1="56" y1="264" x2="174" y2="54" stroke={`url(#gold-${uid})`} strokeWidth="4.6" strokeLinecap="round" />
            <path d="M158 76 C168 46, 192 40, 196 46 C188 68, 178 82, 162 86 Z" fill="#F1F5F9" stroke={`url(#gold-${uid})`} strokeWidth="1.4" />
            {/* Broad Tiger Shoulder Plates & Chest Armor */}
            <path d="M84 114 L148 114 L158 214 L76 214 Z" fill={`url(#armor-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="2.2" />
            <circle cx="88" cy="126" r="14" fill={`url(#gold-${uid})`} />
            <circle cx="144" cy="126" r="14" fill={`url(#gold-${uid})`} />
            <circle cx="116" cy="86" r="15" fill="#E2BA9C" />
            <path d="M99 84 C99 62, 133 62, 133 84 L124 72 L108 72 Z" fill={`url(#gold-${uid})`} />
            <path d="M116 62 L104 40 M116 62 L128 40" stroke="#F05B47" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}

        {/* Ground Vignette */}
        <rect y="185" width="220" height="125" fill={`url(#ground-${uid})`} />

        {/* Glowing Ambient Sparks */}
        <circle cx="52" cy="108" r="2" fill={theme.accent} opacity="0.7" />
        <circle cx="176" cy="134" r="2.2" fill="#FFE6A3" opacity="0.75" />
        <circle cx="154" cy="212" r="1.8" fill={theme.accent} opacity="0.6" />
      </svg>

      {/* Top Golden Title Plaque (18_86e14f4f.PNG style) */}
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

      {/* Top-Right Circular Level Badge */}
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
      <div className="pointer-events-none absolute bottom-0 inset-x-0 px-2 pb-2 pt-4 bg-gradient-to-t from-[#100B07] via-[#100B07]/90 to-transparent flex flex-col items-center gap-1.5">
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
