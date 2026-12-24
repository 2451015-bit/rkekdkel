import React from 'react';
import { ElementType, Faction, FormationId, TerrainType, TroopClassId, TroopFamily } from '../types/game';

interface FormationCoords {
  soldiers: { x: number; y: number }[];
}

const FORMATION_CLUSTERS: Record<FormationId, FormationCoords> = {
  // 추행진: forward sharp wedge / awl point
  PURSUIT: {
    soldiers: [
      { x: 66, y: 42 },
      { x: 52, y: 31 },
      { x: 52, y: 53 },
      { x: 38, y: 23 },
      { x: 38, y: 42 },
      { x: 38, y: 61 },
      { x: 24, y: 31 },
      { x: 24, y: 53 },
    ],
  },
  // 방원진: dense 3x3 fortress box
  SQUARE: {
    soldiers: [
      { x: 26, y: 24 },
      { x: 44, y: 24 },
      { x: 62, y: 24 },
      { x: 26, y: 42 },
      { x: 44, y: 42 },
      { x: 62, y: 42 },
      { x: 26, y: 60 },
      { x: 44, y: 60 },
      { x: 62, y: 60 },
    ],
  },
  // 어린진: fish-scale diamond wedge
  FISH: {
    soldiers: [
      { x: 65, y: 42 },
      { x: 52, y: 30 },
      { x: 52, y: 54 },
      { x: 39, y: 21 },
      { x: 39, y: 42 },
      { x: 39, y: 63 },
      { x: 25, y: 33 },
      { x: 25, y: 51 },
    ],
  },
  // 안행진: diagonal echelon flight
  ANHANG: {
    soldiers: [
      { x: 64, y: 22 },
      { x: 55, y: 32 },
      { x: 46, y: 42 },
      { x: 37, y: 52 },
      { x: 28, y: 62 },
      { x: 48, y: 24 },
      { x: 39, y: 34 },
      { x: 30, y: 44 },
    ],
  },
  // 학익진: crane open-wing pincer
  CRANE: {
    soldiers: [
      { x: 66, y: 19 },
      { x: 53, y: 27 },
      { x: 40, y: 35 },
      { x: 28, y: 42 },
      { x: 40, y: 49 },
      { x: 53, y: 57 },
      { x: 66, y: 65 },
      { x: 24, y: 30 },
      { x: 24, y: 54 },
    ],
  },
  // 봉시진: spearhead tip + central column
  ARROW: {
    soldiers: [
      { x: 70, y: 42 },
      { x: 56, y: 30 },
      { x: 56, y: 54 },
      { x: 44, y: 42 },
      { x: 32, y: 42 },
      { x: 20, y: 42 },
      { x: 42, y: 24 },
      { x: 42, y: 60 },
    ],
  },
  // 장사진: winding serpentine column
  SNAKE: {
    soldiers: [
      { x: 68, y: 34 },
      { x: 58, y: 46 },
      { x: 48, y: 32 },
      { x: 38, y: 48 },
      { x: 28, y: 34 },
      { x: 18, y: 48 },
      { x: 56, y: 24 },
      { x: 30, y: 58 },
    ],
  },
  // 언월진: curved crescent arc
  CRESCENT: {
    soldiers: [
      { x: 60, y: 19 },
      { x: 48, y: 27 },
      { x: 38, y: 37 },
      { x: 36, y: 47 },
      { x: 48, y: 57 },
      { x: 60, y: 65 },
      { x: 25, y: 35 },
      { x: 25, y: 49 },
    ],
  },
  // 팔괘진: octagon eight-gate tactical ring
  BAGUA: {
    soldiers: [
      { x: 44, y: 19 },
      { x: 61, y: 27 },
      { x: 67, y: 42 },
      { x: 61, y: 57 },
      { x: 44, y: 65 },
      { x: 27, y: 57 },
      { x: 21, y: 42 },
      { x: 27, y: 27 },
    ],
  },
  // 배수진: forward all-out double wall
  BAISHUI: {
    soldiers: [
      { x: 68, y: 22 },
      { x: 68, y: 35 },
      { x: 68, y: 49 },
      { x: 68, y: 62 },
      { x: 52, y: 28 },
      { x: 52, y: 42 },
      { x: 52, y: 56 },
      { x: 35, y: 42 },
    ],
  },
  // 육화진: six-petal balanced center formation
  HEXAGRAM: {
    soldiers: [
      { x: 44, y: 42 },
      { x: 61, y: 42 },
      { x: 53, y: 24 },
      { x: 35, y: 24 },
      { x: 26, y: 42 },
      { x: 35, y: 60 },
      { x: 53, y: 60 },
    ],
  },
  // 철통진: concentric impenetrable iron circle
  IRON_BUCKET: {
    soldiers: [
      { x: 44, y: 42 },
      { x: 44, y: 21 },
      { x: 62, y: 30 },
      { x: 64, y: 52 },
      { x: 44, y: 63 },
      { x: 24, y: 52 },
      { x: 26, y: 30 },
      { x: 52, y: 42 },
      { x: 34, y: 42 },
    ],
  },
  // 화룡진: soaring blazing dragon S-coil spearhead
  HWARYONG: {
    soldiers: [
      { x: 69, y: 38 },
      { x: 59, y: 24 },
      { x: 58, y: 51 },
      { x: 47, y: 34 },
      { x: 37, y: 48 },
      { x: 26, y: 29 },
      { x: 26, y: 56 },
      { x: 18, y: 42 },
    ],
  },
  // 삼재진: heaven-earth-man three-tier triad triangle
  SAMJAE: {
    soldiers: [
      { x: 65, y: 42 },
      { x: 50, y: 24 },
      { x: 50, y: 42 },
      { x: 50, y: 60 },
      { x: 34, y: 32 },
      { x: 34, y: 52 },
      { x: 22, y: 23 },
      { x: 22, y: 42 },
      { x: 22, y: 61 },
    ],
  },
  // 태극진: yin-yang dual swirl formation
  TAEGEUK: {
    soldiers: [
      { x: 44, y: 21 },
      { x: 62, y: 31 },
      { x: 62, y: 53 },
      { x: 44, y: 63 },
      { x: 26, y: 53 },
      { x: 26, y: 31 },
      { x: 48, y: 36 },
      { x: 40, y: 48 },
    ],
  },
};

export const FormationShapeIcon: React.FC<{
  formationId: FormationId;
  active?: boolean;
  className?: string;
}> = React.memo(({ formationId, active = false, className = 'w-3.5 h-3.5' }) => {
  const stroke = active ? '#E0F7FF' : '#85C7E8';
  const fill = active ? '#78D7FF' : '#4E8FB2';
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {formationId === 'PURSUIT' && (
        <path d="M12 3 L20 19 L12 15 L4 19 Z" fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
      )}
      {formationId === 'SQUARE' && (
        <rect x="5" y="5" width="14" height="14" rx="2" fill="none" stroke={stroke} strokeWidth="2.2" />
      )}
      {formationId === 'FISH' && (
        <>
          <path d="M12 4 L19 12 L12 20 L5 12 Z" fill="none" stroke={stroke} strokeWidth="1.8" />
          <path d="M12 8 L15 12 L12 16 L9 12 Z" fill={fill} />
        </>
      )}
      {formationId === 'ANHANG' && (
        <path d="M4 6 L12 16 L20 6" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {formationId === 'CRANE' && (
        <path d="M4 5 C7 13, 17 13, 20 5 M12 12 L12 20" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      )}
      {formationId === 'ARROW' && (
        <path d="M12 3 L18 11 L14 11 L14 20 L10 20 L10 11 L6 11 Z" fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
      )}
      {formationId === 'SNAKE' && (
        <path d="M17 5 C9 5, 9 11, 15 12 C19 13, 17 19, 7 19" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
      )}
      {formationId === 'CRESCENT' && (
        <path d="M17 5 A8 8 0 1 0 17 19 A6 6 0 1 1 17 5 Z" fill={fill} stroke={stroke} strokeWidth="1.3" />
      )}
      {formationId === 'BAGUA' && (
        <polygon points="12,3 18.5,6.5 21,12 18.5,17.5 12,21 5.5,17.5 3,12 5.5,6.5" fill="none" stroke={stroke} strokeWidth="1.9" />
      )}
      {formationId === 'BAISHUI' && (
        <path d="M5 4 L5 20 M10 6 L19 12 L10 18 Z" fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
      )}
      {formationId === 'HEXAGRAM' && (
        <>
          <polygon points="12,3 20,16 4,16" fill="none" stroke={stroke} strokeWidth="1.5" />
          <polygon points="12,21 20,8 4,8" fill="none" stroke={stroke} strokeWidth="1.5" />
        </>
      )}
      {formationId === 'IRON_BUCKET' && (
        <>
          <circle cx="12" cy="12" r="8.5" fill="none" stroke={stroke} strokeWidth="2.1" />
          <circle cx="12" cy="12" r="3.5" fill={fill} />
        </>
      )}
      {formationId === 'HWARYONG' && (
        <path d="M5 17 C8 12, 7 7, 13 4 C12 9, 17 9, 18 14 C19 18, 13 20, 9 19" fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {formationId === 'SAMJAE' && (
        <>
          <circle cx="12" cy="6" r="2.3" fill={fill} stroke={stroke} strokeWidth="1.3" />
          <circle cx="6.5" cy="16.5" r="2.3" fill={fill} stroke={stroke} strokeWidth="1.3" />
          <circle cx="17.5" cy="16.5" r="2.3" fill={fill} stroke={stroke} strokeWidth="1.3" />
          <polygon points="12,6 17.5,16.5 6.5,16.5" fill="none" stroke={stroke} strokeWidth="1.2" />
        </>
      )}
      {formationId === 'TAEGEUK' && (
        <>
          <circle cx="12" cy="12" r="8.5" fill="none" stroke={stroke} strokeWidth="1.8" />
          <path d="M12 3.5 A4.25 4.25 0 0 1 12 12 A4.25 4.25 0 0 0 12 20.5 A8.5 8.5 0 0 1 12 3.5 Z" fill={fill} />
        </>
      )}
    </svg>
  );
});

interface BattleFormationSpriteProps {
  formationId: FormationId;
  team: 'ALLY' | 'ENEMY';
  troopFamily: TroopFamily;
  showBanner: boolean;
  bannerLabel?: string | null;
  isBoss?: boolean;
  hasActed?: boolean;
  isSelected?: boolean;
  compact?: boolean;
  element?: ElementType;
  faction?: Faction;
  troopClass?: TroopClassId;
  isNamedCommander?: boolean;
  isCriticalLow?: boolean;
  isAttackable?: boolean;
  isAzureDragon?: boolean;
  isNaval?: boolean;
  isTurtleShip?: boolean;
  seedIndex?: number;
  heroId?: string;
  terrain?: TerrainType;
  hpRatio?: number;
}

const ELEMENT_AURA_HEX: Record<ElementType, string> = {
  FIRE: '#FB923C',
  WATER: '#38BDF8',
  WOOD: '#34D399',
  METAL: '#FACC15',
  EARTH: '#D97706',
};

const FACTION_TRIM_HEX: Record<Faction, { primary: string; highlight: string; dark: string; banner: string; baseSide: string }> = {
  SHU: { primary: '#157A52', highlight: '#5EEAD4', dark: '#0D3B2A', banner: '#0F5C3D', baseSide: '#063626' },
  WEI: { primary: '#1D5FD6', highlight: '#7DD3FC', dark: '#102A63', banner: '#163F8C', baseSide: '#0E2859' },
  WU: { primary: '#2563EB', highlight: '#93C5FD', dark: '#172554', banner: '#991B1B', baseSide: '#13224A' },
  WARLORD: { primary: '#2563EB', highlight: '#FDE68A', dark: '#1E293B', banner: '#92400E', baseSide: '#272017' },
};

/**
 * Coiled Jade Azure Dragon (신수 청룡) vector miniature sized cleanly for a single
 * battlefield tile — layered coils, pale mint belly scales, dorsal spines, branched
 * ivory antlers, flowing whiskers, glowing magenta pearl (여의주), mist clouds, and
 * a 3D concentric azure spirit vortex ring pedestal. Zero CSS filters for silky FPS.
 */
const AzureDragonFigure: React.FC<{
  flipX: boolean;
  isSelected: boolean;
  hasActed: boolean;
  team: 'ALLY' | 'ENEMY';
}> = React.memo(({ flipX, isSelected, hasActed, team }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bodyGradId = `drg_b_${uid}`;
  const bellyGradId = `drg_s_${uid}`;
  const pearlGradId = `drg_p_${uid}`;
  const vortexGradId = `drg_v_${uid}`;
  const cloudGradId = `drg_c_${uid}`;

  return (
    <g
      transform={flipX ? 'translate(92, 0) scale(-1, 1)' : undefined}
      opacity={hasActed ? 0.78 : 1}
    >
      <defs>
        <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={team === 'ENEMY' ? '#6EE7B7' : '#7DF9D4'} />
          <stop offset="45%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#065F5B" />
        </linearGradient>
        <linearGradient id={bellyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ECFEFF" />
          <stop offset="55%" stopColor="#A7F3D0" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
        <radialGradient id={pearlGradId} cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#F9A8D4" />
          <stop offset="75%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#831843" />
        </radialGradient>
        <radialGradient id={vortexGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={isSelected ? '#FEF08A' : '#38BDF8'} stopOpacity="0.62" />
          <stop offset="58%" stopColor="#0284C7" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#082F49" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={cloudGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F0FDFA" stopOpacity="0.92" />
          <stop offset="65%" stopColor="#99F6E4" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#0F766E" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      {/* 3D Spirit Vortex Pedestal Ring (matching screenshot floor swirl) */}
      <ellipse cx="46" cy="61.5" rx="28" ry="8.5" fill="rgba(0,0,0,0.48)" />
      <ellipse cx="46" cy="59.5" rx="26.5" ry="7.8" fill={`url(#${vortexGradId})`} stroke={isSelected ? '#FDE047' : '#38BDF8'} strokeWidth="1.25" />
      <ellipse cx="46" cy="59.5" rx="18" ry="5.1" fill="none" stroke="#BAE6FD" strokeWidth="0.95" strokeDasharray="6 3" opacity="0.9" />
      <ellipse cx="46" cy="59.5" rx="9.5" ry="2.7" fill="none" stroke="#E0F2FE" strokeWidth="0.7" opacity="0.85" />

      {/* Back Tail Coil & Fin */}
      <path
        d="M27,46 C20,40 20,26 30,22 C37,19 42,22 44,27"
        fill="none"
        stroke="#064E4B"
        strokeWidth="10.2"
        strokeLinecap="round"
      />
      <path
        d="M27,46 C20,40 20,26 30,22 C37,19 42,22 44,27"
        fill="none"
        stroke={`url(#${bodyGradId})`}
        strokeWidth="7.8"
        strokeLinecap="round"
      />
      {/* Tail dorsal crest spikes */}
      <path d="M22,35 L17,33 L21,30 M24,27 L20,23 L25,22 M32,21 L32,16 L36,20" fill="#CCFBF1" stroke="#0F766E" strokeWidth="0.7" strokeLinejoin="round" />
      {/* Tail swirling flame tuft */}
      <path d="M25,44 Q18,46 19,51 Q25,49 27,46 Z" fill="#5EEAD4" stroke="#0F766E" strokeWidth="0.7" />

      {/* Swirling Lower Mist Cloud Cushion (back layer) */}
      <path
        d="M23,49 Q27,42 35,44 Q42,39 51,43 Q60,40 66,47 Q70,51 62,54 Q52,58 38,56 Q25,57 22,52 Z"
        fill={`url(#${cloudGradId})`}
        stroke="#CCFBF1"
        strokeWidth="0.7"
      />

      {/* Main Coiled S-Curve Body */}
      <path
        d="M30,45 C37,52 57,51 61,42 C65,33 56,24 44,26"
        fill="none"
        stroke="#042F2E"
        strokeWidth="13.5"
        strokeLinecap="round"
      />
      <path
        d="M30,45 C37,52 57,51 61,42 C65,33 56,24 44,26"
        fill="none"
        stroke={`url(#${bodyGradId})`}
        strokeWidth="10.8"
        strokeLinecap="round"
      />
      {/* Cream-Mint Belly Scales along coil */}
      <path
        d="M32,46.5 C39,51.2 55.5,50 59,42.5 C61.5,37 56.5,29.5 47,29"
        fill="none"
        stroke={`url(#${bellyGradId})`}
        strokeWidth="3.6"
        strokeLinecap="round"
        opacity="0.92"
      />
      {/* Subtle scale ribs */}
      <path
        d="M38,48.2 L38,50.8 M44,49.4 L44,52.0 M50,48.6 L50.5,51.2 M56,45.8 L58.2,47.5 M60,40.2 L62.5,40.8"
        stroke="#0F766E"
        strokeWidth="0.7"
        opacity="0.65"
      />

      {/* Upper Neck Sweeping Up to Head */}
      <path
        d="M44,26 C38,27 36,35 45,35 C52,35 54,28 53,22"
        fill="none"
        stroke="#042F2E"
        strokeWidth="11.2"
        strokeLinecap="round"
      />
      <path
        d="M44,26 C38,27 36,35 45,35 C52,35 54,28 53,22"
        fill="none"
        stroke={`url(#${bodyGradId})`}
        strokeWidth="8.6"
        strokeLinecap="round"
      />
      <path d="M40,29.5 C40.5,33 46.5,33.2 49,30" fill="none" stroke="#E0F2FE" strokeWidth="2.1" strokeLinecap="round" opacity="0.88" />

      {/* Outer Dorsal Ridge Fins */}
      <path d="M62,38 L68,36 L63,32 M60,31 L66,27 L58,26 M55,25 L59,19 L52,22" fill="#E6FFFA" stroke="#0D9488" strokeWidth="0.75" strokeLinejoin="round" />

      {/* Foreground Left & Right Dragon Claws cradling the Pink Pearl */}
      <path d="M44,36 L47,42 L51,42" fill="none" stroke="#065F5B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44,36 L47,42 L51,42" fill="none" stroke="#5EEAD4" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M58,34 L55,40 L52,41" fill="none" stroke="#065F5B" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M58,34 L55,40 L52,41" fill="none" stroke="#5EEAD4" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />

      {/* Luminous Pink/Magenta Dragon Pearl (여의주) */}
      <circle cx="52.5" cy="41.5" r="5.6" fill="#F472B6" opacity="0.28" />
      <circle cx="52.5" cy="41.5" r="3.9" fill={`url(#${pearlGradId})`} stroke="#FBCFE8" strokeWidth="0.7" />
      <circle cx="51.2" cy="40.2" r="1.1" fill="#FFFFFF" opacity="0.95" />

      {/* Sculpted Azure Dragon Head + Flowing Mane + Antlers */}
      <g transform="translate(52, 20)">
        {/* Flowing Pale-Gold / White Mane Tufts */}
        <path
          d="M-5,-2 Q-12,-4 -14,2 Q-9,2 -6,4 Q-12,7 -10,12 Q-4,8 -2,5 Z"
          fill="#ECFEFF"
          stroke="#0F766E"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
        {/* Branched White-Gold Antlers / Horns */}
        <path
          d="M-3,-4 L-9,-10 L-5,-8 L-8,-12 M1,-4 L4,-11 L2,-8 L6,-10"
          fill="none"
          stroke="#FEF3C7"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Head Silhouette facing right toward enemy */}
        <path
          d="M-6,-3 Q0,-7 8,-4 L13,-1 Q14,2 10,3 L6,3 L8,5 Q4,7 -2,5 L-6,3 Z"
          fill="#14B8A6"
          stroke="#042F2E"
          strokeWidth="1.05"
          strokeLinejoin="round"
        />
        {/* Top Highlight Ridge */}
        <path d="M-3,-4 Q3,-6 8,-2.5" fill="none" stroke="#99F6E4" strokeWidth="1.15" strokeLinecap="round" />
        {/* Fierce Amber-Gold Eye */}
        <polygon points="1,-2 4.5,-2.8 3.8,-0.5 1.2,-0.5" fill="#FEF08A" stroke="#78350F" strokeWidth="0.4" />
        {/* Fang accent */}
        <polygon points="8.5,2.5 9.2,4.4 10,2.5" fill="#FFFFFF" />
        {/* Long Sweeping Golden Whiskers */}
        <path d="M10.5,0.5 Q18,-3 21,3" fill="none" stroke="#FDE68A" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M9.5,2.2 Q16,4 18,9" fill="none" stroke="#FEF08A" strokeWidth="0.9" strokeLinecap="round" />
      </g>

      {/* Foreground Cloud Wisps wrapping over bottom coil */}
      <path
        d="M27,52 Q33,47 41,50 Q49,47 55,51 Q61,48 65,52 Q59,56 46,56 Q34,56 27,52 Z"
        fill="#E6FFFA"
        opacity="0.82"
        stroke="#5EEAD4"
        strokeWidth="0.6"
      />
    </g>
  );
});

/**
 * Isometric Korean/Three Kingdoms Warship & Turtle Ship (거북선·판옥선) miniature
 * for river/naval tiles (matches Screenshot 4).
 */
const NavalWarshipFigure: React.FC<{
  flipX: boolean;
  isTurtleShip: boolean;
  team: 'ALLY' | 'ENEMY';
  bannerFill: string;
  bannerBorder: string;
  bannerLabel?: string | null;
  hasActed: boolean;
  isSelected: boolean;
}> = React.memo(({ flipX, isTurtleShip, team, bannerFill, bannerBorder, bannerLabel, hasActed, isSelected }) => (
  <g
    transform={flipX ? 'translate(92, 0) scale(-1, 1)' : undefined}
    opacity={hasActed ? 0.8 : 1}
  >
    {/* Deep submerged reflection & hull water wake matching Photo 4 */}
    <ellipse cx="46" cy="59" rx="28" ry="6.2" fill="rgba(18, 32, 34, 0.42)" />
    <path
      d="M15 56 Q26 61 46 60 Q67 61 77 54"
      fill="none"
      stroke="#E2F1F2"
      strokeWidth="1.9"
      strokeLinecap="round"
      opacity="0.76"
    />
    <path
      d="M20 54.5 Q36 58.2 58 57 Q69 56.5 74 53"
      fill="none"
      stroke={isSelected ? '#FEF08A' : '#FFFFFF'}
      strokeWidth="1.15"
      strokeLinecap="round"
      opacity="0.88"
    />
    <path d="M12 58 Q19 60 26 59 M66 58 Q74 59 80 56" fill="none" stroke="#CFE3E4" strokeWidth="1.0" opacity="0.62" />

    {/* Oar bank sweeping into foam */}
    {[27, 34, 41, 48, 55, 62].map((ox) => (
      <g key={ox}>
        <line x1={ox} y1={48} x2={ox - 3.5} y2={58.5} stroke="#4A2B13" strokeWidth="1.75" strokeLinecap="round" />
        <line x1={ox - 3.5} y1={58.5} x2={ox - 4.5} y2={60} stroke="#E2F1F2" strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
      </g>
    ))}

    {/* Rich timber planked hull with dark gunwale shadowing */}
    <path
      d="M16 41 L21 53.5 L64 54 L76 41 L66 43 L24 43 Z"
      fill={team === 'ALLY' ? '#9C622B' : '#6E381B'}
      stroke="#231308"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <path d="M19 45.5 L72 45.5" stroke="#D9A35F" strokeWidth="0.95" opacity="0.72" />
    <path d="M21 49 L68 49" stroke="#3D210E" strokeWidth="1.05" opacity="0.85" />
    {/* Shield / gun ports along hull */}
    {[28, 35, 42, 49, 56, 62].map((px) => (
      <rect key={px} x={px} y={46.6} width={2.6} height={1.9} rx="0.3" fill="#1E140B" />
    ))}

    {isTurtleShip ? (
      <>
        {/* Armored hexagonal iron turtle shell roof (거북선 등갑) */}
        <path
          d="M20 42 Q45 21 70 42 L65 44 L24 44 Z"
          fill="#26282B"
          stroke="#C89F4C"
          strokeWidth="1.25"
        />
        <path d="M25 40 Q45 26 65 40" fill="none" stroke="#6B7280" strokeWidth="0.9" strokeDasharray="3.2 2" />
        <path d="M31 37 Q45 29 59 37" fill="none" stroke="#9CA3AF" strokeWidth="0.8" />
        {/* Vertical ribs & iron spikes */}
        {[30, 36, 42, 48, 54, 60].map((sx) => (
          <g key={sx}>
            <line x1={sx} y1={35 + Math.abs(sx - 45) * 0.22} x2={sx + (sx - 45) * 0.14} y2={29 + Math.abs(sx - 45) * 0.28} stroke="#D1D5DB" strokeWidth="1.0" strokeLinecap="round" />
          </g>
        ))}
        {/* Ornate Golden Dragon Prow Head (Photo 4 거북선 용두) */}
        <path d="M68 39 L79 34 L77 41 L71 44 Z" fill="#D9A73A" stroke="#4D330A" strokeWidth="0.95" strokeLinejoin="round" />
        <path d="M74 35 L77 32" stroke="#FDE047" strokeWidth="1.0" strokeLinecap="round" />
        <circle cx="74" cy="37.2" r="1.05" fill="#FEF9C3" />
        {/* Twin crimson pennants on turtle back */}
        <line x1="36" y1="31" x2="36" y2="21" stroke="#3D2614" strokeWidth="1.0" />
        <path d="M36 21 L44 22.5 L36 25 Z" fill="#B91C1C" />
        <line x1="54" y1="32" x2="54" y2="22" stroke="#3D2614" strokeWidth="1.0" />
        <path d="M54 22 L62 23.5 L54 26 Z" fill="#B91C1C" />
        {/* Torn fluttering stern war banner with bold white clan glyph */}
        <line x1="25" y1="40" x2="25" y2="17" stroke="#E5E7EB" strokeWidth="1.5" />
        <path
          d="M25.5 18 L43 19.5 L40 24 L43 28.5 L25.5 29.5 Z"
          fill={bannerFill}
          stroke={bannerBorder}
          strokeWidth="0.95"
        />
        {bannerLabel && (
          <text
            x="33.5"
            y="26.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.4"
            fontWeight="900"
            fontFamily="serif"
            transform={flipX ? 'translate(67, 0) scale(-1, 1)' : undefined}
          >
            {bannerLabel}
          </text>
        )}
      </>
    ) : (
      <>
        {/* Stern watchhouse with Korean dark-slate tiled roof (Photo 4 판옥선) */}
        <rect x="17" y="34" width="12.5" height="9.5" rx="0.6" fill="#5D371B" stroke="#231308" strokeWidth="0.95" />
        <path d="M14 35 L23.2 28.5 L32.5 35 L29.5 35.8 L17 35.8 Z" fill="#2F3742" stroke="#0F172A" strokeWidth="0.8" />
        <rect x="20" y="37" width="2.2" height="3" fill="#1E140B" />
        <rect x="24.5" y="37" width="2.2" height="3" fill="#1E140B" />
        {/* Tall double bamboo-ribbed cream sails (Photo 4) */}
        <line x1="43" y1="44" x2="43" y2="13" stroke="#362214" strokeWidth="1.8" />
        <path d="M36 16 L51 15 L53 34 L38 35 Z" fill="#EAE0C8" stroke="#7A5F38" strokeWidth="0.95" />
        {[20, 24.5, 29].map((ry) => (
          <line key={ry} x1="36.8" y1={ry} x2="51.8" y2={ry - 0.8} stroke="#8C6D46" strokeWidth="0.75" />
        ))}
        <path d="M43 13 L51 14 L43 16.5 Z" fill="#B91C1C" />
        <line x1="60" y1="43" x2="60" y2="18" stroke="#362214" strokeWidth="1.5" />
        <path d="M54 20.5 L67 19.5 L68 35 L55.5 36 Z" fill="#E3D4B3" stroke="#7A5F38" strokeWidth="0.9" />
        {[25, 30].map((ry) => (
          <line key={ry} x1="54.8" y1={ry} x2="67" y2={ry - 0.6} stroke="#8C6D46" strokeWidth="0.7" />
        ))}
        <path d="M60 18 L67 19 L60 21 Z" fill="#B91C1C" />
        {/* Armored sailors lined on deck (Photo 4) */}
        {[34, 41.5, 49, 56.5].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={43.2} rx="2.7" ry="2.2" fill="#2A2D33" stroke="#0F172A" strokeWidth="0.6" />
            <circle cx={cx} cy={40.2} r="2.25" fill={team === 'ALLY' ? '#9CA3AF' : '#D6B89A'} stroke="#111827" strokeWidth="0.65" />
            <circle cx={cx} cy={38.6} r="0.85" fill={team === 'ALLY' ? '#DC2626' : '#FACC15'} />
          </g>
        ))}
        {/* Large tattered flowing blue/crimson faction banner */}
        <line x1="23.5" y1="30" x2="23.5" y2="14" stroke="#E5E7EB" strokeWidth="1.4" />
        <path
          d="M24 14.5 L40 16 L36.5 21 L40 26 L24 27 Z"
          fill={bannerFill}
          stroke={bannerBorder}
          strokeWidth="0.85"
        />
        {bannerLabel && (
          <text
            x="31.2"
            y="23.4"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.2"
            fontWeight="900"
            fontFamily="serif"
            transform={flipX ? 'translate(62.4, 0) scale(-1, 1)' : undefined}
          >
            {bannerLabel}
          </text>
        )}
      </>
    )}
  </g>
));

/**
 * Extruded 2.5D tactical pedestal geometry by troop family — solid bottom thickness lip
 * + beveled top face + static specular trim so every unit pops off the board without lag.
 */
function renderClassBasePlate(params: {
  troopFamily: TroopFamily;
  flipX: boolean;
  fill: string;
  sideFill: string;
  stroke: string;
  accent: string;
  isSelected: boolean;
  isBoss: boolean;
  isNamedCommander: boolean;
  strokeWidth: number;
}) {
  const { troopFamily, flipX, fill, sideFill, stroke, accent, isSelected, isBoss, isNamedCommander, strokeWidth } = params;
  const transform = flipX ? 'translate(92, 0) scale(-1, 1)' : undefined;

  return (
    <g transform={transform}>
      {/* Boss imperial serrated gold crest base (static crisp bevel, zero lag) */}
      {isBoss && (
        <>
          <polygon
            points="46,16 52,24 63,21 63,31 74,35 68,44 74,53 63,56 61,66 51,62 46,70 41,62 31,66 29,56 18,53 24,44 18,35 29,31 29,21 40,24"
            fill="#451A03"
            transform="translate(0, 3.5)"
            opacity="0.7"
          />
          <polygon
            points="46,16 52,24 63,21 63,31 74,35 68,44 74,53 63,56 61,66 51,62 46,70 41,62 31,66 29,56 18,53 24,44 18,35 29,31 29,21 40,24"
            fill="rgba(245, 158, 11, 0.22)"
            stroke="#FACC15"
            strokeWidth="1.35"
          />
        </>
      )}

      {troopFamily === 'CAVALRY' && (
        <>
          {/* Soft floor contact shadow */}
          <path d="M14,34 L38,24 L61,27 L79,43 L61,59 L38,62 L14,52 L24,43 Z" fill="rgba(0,0,0,0.52)" transform="translate(0, 7)" />
          {/* 3D Extrusion side wall */}
          <path d="M14,34 L38,24 L61,27 L79,43 L61,59 L38,62 L14,52 L24,43 Z" fill={sideFill} stroke="#0B1120" strokeWidth="0.8" transform="translate(0, 4)" />
          {/* Top face */}
          <path
            d="M14,34 L38,24 L61,27 L79,43 L61,59 L38,62 L14,52 L24,43 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <line x1="12" y1="31" x2="21" y2="31" stroke={accent} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
          <line x1="9" y1="43" x2="19" y2="43" stroke={accent} strokeWidth="1.6" strokeLinecap="round" opacity="0.78" />
          <line x1="12" y1="55" x2="21" y2="55" stroke={accent} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
          <path d="M23,36 L40,29 L57,31 L71,43 L57,55 L40,57 L23,50 L30,43 Z" fill="none" stroke={accent} strokeWidth="0.85" opacity={isSelected ? '0.95' : '0.65'} />
        </>
      )}

      {troopFamily === 'GUARDIAN' && (
        <>
          <polygon points="25,24 64,24 73,33 73,53 64,62 25,62 16,53 16,33" fill="rgba(0,0,0,0.55)" transform="translate(0, 7.5)" />
          <polygon points="25,24 64,24 73,33 73,53 64,62 25,62 16,53 16,33" fill={sideFill} stroke="#0B1120" strokeWidth="0.85" transform="translate(0, 4.2)" />
          <polygon
            points="25,24 64,24 73,33 73,53 64,62 25,62 16,53 16,33"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth + 0.2}
            strokeLinejoin="round"
          />
          <path d="M25,25.2 L64,25.2 L71.5,33" fill="none" stroke="#FFFFFF" strokeWidth="0.9" opacity="0.32" />
          <path d="M65,28 L71,34 L71,52 L65,58" fill="none" stroke={accent} strokeWidth="1.8" opacity="0.88" />
          <circle cx="26" cy="28" r="1.25" fill={accent} />
          <circle cx="63" cy="28" r="1.25" fill={accent} />
          <circle cx="26" cy="58" r="1.25" fill={accent} />
          <circle cx="63" cy="58" r="1.25" fill={accent} />
        </>
      )}

      {troopFamily === 'SPEAR' && (
        <>
          <polygon points="16,43 42,22 79,43 42,64" fill="rgba(0,0,0,0.54)" transform="translate(0, 7)" />
          <polygon points="16,43 42,22 79,43 42,64" fill={sideFill} stroke="#0B1120" strokeWidth="0.8" transform="translate(0, 4)" />
          <polygon
            points="16,43 42,22 79,43 42,64"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <polygon points="24,43 43,27 71,43 43,59" fill="none" stroke={accent} strokeWidth="0.85" opacity={isSelected ? '0.95' : '0.72'} />
          <polygon points="73,43 65,39 65,47" fill={accent} />
        </>
      )}

      {troopFamily === 'ARCHER' && (
        <>
          <path d="M21,23 Q74,18 76,43 Q74,68 21,63 Q34,43 21,23 Z" fill="rgba(0,0,0,0.52)" transform="translate(0, 7)" />
          <path d="M21,23 Q74,18 76,43 Q74,68 21,63 Q34,43 21,23 Z" fill={sideFill} stroke="#0B1120" strokeWidth="0.8" transform="translate(0, 4)" />
          <path
            d="M21,23 Q74,18 76,43 Q74,68 21,63 Q34,43 21,23 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <path d="M26,26 Q37,43 26,60" fill="none" stroke={accent} strokeWidth="0.9" strokeDasharray="2.5 1.8" opacity="0.82" />
          <path d="M29,28 Q67,25 69,43 Q67,61 29,58" fill="none" stroke={accent} strokeWidth="0.8" opacity="0.65" />
        </>
      )}

      {troopFamily === 'STRATEGIST' && (
        <>
          <polygon points="35,20 57,20 71,33 71,53 57,66 35,66 21,53 21,33" fill="rgba(0,0,0,0.54)" transform="translate(0, 7)" />
          <polygon points="35,20 57,20 71,33 71,53 57,66 35,66 21,53 21,33" fill={sideFill} stroke="#0B1120" strokeWidth="0.8" transform="translate(0, 4)" />
          <polygon
            points="35,20 57,20 71,33 71,53 57,66 35,66 21,53 21,33"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <polygon points="46,21 66,31 66,55 46,65 26,55 26,31" fill="none" stroke={accent} strokeWidth="0.85" strokeDasharray="3 2" opacity="0.85" />
          <line x1="41" y1="24" x2="51" y2="24" stroke={accent} strokeWidth="1.2" opacity="0.85" />
          <line x1="41" y1="62" x2="51" y2="62" stroke={accent} strokeWidth="1.2" opacity="0.85" />
          <line x1="25" y1="39" x2="25" y2="47" stroke={accent} strokeWidth="1.2" opacity="0.85" />
          <line x1="67" y1="39" x2="67" y2="47" stroke={accent} strokeWidth="1.2" opacity="0.85" />
          <ellipse cx="46" cy="43" rx="14" ry="10.5" fill="none" stroke={accent} strokeWidth="0.65" opacity="0.55" />
        </>
      )}

      {isNamedCommander && !isBoss && (
        <polygon points="46,18 49,22 46,26 43,22" fill={accent} stroke="#1E1B18" strokeWidth="0.6" />
      )}
    </g>
  );
}

export const BattleFormationSprite: React.FC<BattleFormationSpriteProps> = React.memo(({
  formationId,
  team,
  troopFamily,
  showBanner,
  bannerLabel,
  isBoss = false,
  hasActed = false,
  isSelected = false,
  compact = false,
  element,
  faction,
  troopClass,
  isNamedCommander = false,
  isCriticalLow = false,
  isAttackable = false,
  isAzureDragon = false,
  isNaval = false,
  isTurtleShip = false,
  heroId,
  terrain,
  hpRatio = 1,
}) => {
  const cluster = FORMATION_CLUSTERS[formationId] ?? FORMATION_CLUSTERS.CRANE;
  const flipX = team === 'ENEMY';
  const factionPalette = team === 'ALLY' && faction ? FACTION_TRIM_HEX[faction] : null;
  const elemColor = element ? ELEMENT_AURA_HEX[element] : undefined;

  const isHeavyClass =
    troopClass === 'heavy_cavalry' ||
    troopClass === 'shield_infantry' ||
    troopClass === 'halberdier' ||
    troopClass === 'siege';
  const isCrossbow = troopClass === 'crossbowman';
  const isHalberd = troopClass === 'halberdier';

  const bodyPrimary =
    team === 'ALLY'
      ? hasActed
        ? '#3B5E82'
        : factionPalette?.primary ?? '#1D5FD6'
      : isBoss
      ? '#9F1239'
      : isNamedCommander
      ? '#B91C1C'
      : '#991B1B';
  const bodyHighlight =
    team === 'ALLY'
      ? hasActed
        ? '#6E94B8'
        : factionPalette?.highlight ?? '#60A5FA'
      : isBoss
      ? '#FBBF24'
      : isNamedCommander
      ? '#FB923C'
      : '#F87171';
  const bodySecondary =
    team === 'ALLY'
      ? hasActed
        ? '#1A2E4B'
        : factionPalette?.dark ?? '#102A63'
      : isBoss
      ? '#450A0A'
      : '#561010';
  const baseSideFill =
    team === 'ALLY'
      ? factionPalette?.baseSide ?? '#0D244D'
      : isBoss
      ? '#3B0707'
      : '#450A0A';
  const helmetColor =
    team === 'ALLY'
      ? '#E0F2FE'
      : isBoss
      ? '#FEF08A'
      : isNamedCommander
      ? '#FED7AA'
      : '#E5E7EB';
  const plumeColor =
    team === 'ALLY'
      ? elemColor ?? '#38BDF8'
      : isBoss
      ? '#FACC15'
      : elemColor ?? '#EF4444';
  const shieldAccent =
    team === 'ALLY'
      ? factionPalette?.primary ?? '#2563EB'
      : isBoss
      ? '#D97706'
      : '#DC2626';
  const shieldRim =
    team === 'ALLY'
      ? factionPalette?.highlight ?? '#BAE6FD'
      : '#FDE68A';
  const horseCoat =
    team === 'ALLY'
      ? isHeavyClass ? '#475569' : '#925B22'
      : isBoss
      ? '#1C1917'
      : isHeavyClass
      ? '#3F1D14'
      : '#6D3219';
  const bannerFill =
    team === 'ALLY'
      ? factionPalette?.banner ?? '#0369A1'
      : isBoss
      ? '#B45309'
      : '#991B1B';
  const bannerBorder =
    team === 'ALLY'
      ? '#E0F2FE'
      : '#FDE68A';

  const baseRingStroke = isSelected
    ? '#FFE08A'
    : isAttackable
    ? '#FF8C7A'
    : isCriticalLow
    ? '#EF4444'
    : team === 'ALLY'
    ? factionPalette?.highlight ?? 'rgba(96, 165, 250, 0.85)'
    : isBoss
    ? '#FACC15'
    : isNamedCommander
    ? 'rgba(251, 146, 60, 0.88)'
    : 'rgba(248, 113, 113, 0.78)';

  const baseRingFill =
    team === 'ALLY'
      ? faction === 'SHU'
        ? 'rgba(16, 110, 74, 0.62)'
        : 'rgba(30, 64, 175, 0.62)'
      : isBoss
      ? 'rgba(127, 29, 29, 0.72)'
      : isNamedCommander
      ? 'rgba(154, 52, 18, 0.64)'
      : 'rgba(153, 27, 27, 0.58)';

  const isMountedClass = troopFamily === 'CAVALRY';
  const isRangedArcher = troopFamily === 'ARCHER';
  const isSiegeClass = troopClass === 'siege';
  const isShieldClass = troopClass === 'shield_infantry' || troopFamily === 'GUARDIAN';
  const isStrategistClass = troopFamily === 'STRATEGIST';
  const isWaterTerrain = terrain === 'RIVER';
  const isForestTerrain = terrain === 'FOREST';
  const isMountainTerrain = terrain === 'MOUNTAIN';
  const isFortTerrain = terrain === 'FORTRESS';
  const isSwampTerrain = terrain === 'SCORCHED';

  const gGroundAoFill = 'rgba(9,7,5,0.44)';
  const gHelmetFill = team === 'ALLY' ? '#E2E8F0' : '#94A3B8';
  const gHelmetShade = team === 'ALLY' ? '#94A3B8' : '#475569';
  const gArmorFill =
    team === 'ALLY'
      ? hasActed
        ? '#734545'
        : '#B91C1C'
      : isBoss
      ? '#7F1D1D'
      : '#253147';
  const gArmorShade =
    team === 'ALLY'
      ? hasActed
        ? '#452424'
        : '#6B1212'
      : isBoss
      ? '#450A0A'
      : '#141B29';
  const gHorseLightFill = '#ECEAE4';
  const gHorseDarkFill = '#3A2E27';
  const gPennantFill = '#0E7490';

  return (
    <svg
      viewBox="8 4 76 68"
      preserveAspectRatio="xMidYMid meet"
      data-testid="battle-formation-sprite"
      data-formation={formationId}
      data-has-banner={showBanner ? 'true' : 'false'}
      data-troop-shape={isNaval ? 'NAVAL' : troopFamily}
      className={`w-full h-full select-none pointer-events-none ${
        isSelected ? 'scale-[1.06]' : isBoss ? 'scale-[1.04]' : ''
      } ${hasActed ? 'opacity-78' : ''}`}
      aria-hidden="true"
    >

      {isNaval ? (
        <NavalWarshipFigure
          flipX={flipX}
          isTurtleShip={isTurtleShip}
          team={team}
          bannerFill={bannerFill}
          bannerBorder={bannerBorder}
          bannerLabel={bannerLabel}
          hasActed={hasActed}
          isSelected={isSelected}
        />
      ) : (
        <>
          {/* Soft 2.5D Ambient Occlusion Ground Shadow, Terrain Base & Non-Gold Selection Glow */}
          <g transform={flipX ? 'translate(92, 0) scale(-1, 1)' : undefined}>
            <ellipse
              cx="46"
              cy="55.5"
              rx={isBoss ? 32 : 28.5}
              ry={isBoss ? 14 : 12}
              fill={gGroundAoFill}
            />

            {/* Terrain-adapted miniature footing (River raft / Mountain stone / Forest moss / Swamp ripple / Fort ledge) */}
            {isWaterTerrain && (
              <g>
                <ellipse cx="46" cy="57.5" rx="30" ry="9.5" fill="none" stroke="rgba(186,230,253,0.48)" strokeWidth="1" />
                <path d="M19 56 Q46 65 73 56 L68 51 Q46 57 24 51 Z" fill="#4A321F" stroke="#1E140B" strokeWidth="0.9" />
                <line x1="25" y1="53.5" x2="67" y2="53.5" stroke="#785233" strokeWidth="0.7" />
              </g>
            )}
            {isMountainTerrain && (
              <g>
                <path d="M21 58 L28 52 L46 54 L63 51 L71 58 Q46 65 21 58 Z" fill="#57534E" stroke="#292524" strokeWidth="0.7" opacity="0.82" />
                <path d="M26 55 L46 56.5 L65 53.5" fill="none" stroke="#A8A29E" strokeWidth="0.55" opacity="0.5" />
              </g>
            )}
            {isForestTerrain && (
              <g opacity="0.8">
                <ellipse cx="22" cy="56" rx="4.2" ry="2.2" fill="#234729" />
                <ellipse cx="70" cy="55.5" rx="4.6" ry="2.3" fill="#1E3D23" />
                <ellipse cx="26" cy="59" rx="3.4" ry="1.8" fill="#2E5A35" />
              </g>
            )}
            {isSwampTerrain && (
              <g opacity="0.65">
                <ellipse cx="46" cy="56.5" rx="28" ry="10.5" fill="rgba(45,62,56,0.48)" stroke="rgba(116,138,128,0.5)" strokeWidth="0.7" />
              </g>
            )}
            {isFortTerrain && (
              <g>
                <rect x="20" y="55" width="52" height="5.2" rx="1.2" fill="#645A50" stroke="#2A241E" strokeWidth="0.7" />
                <line x1="22" y1="56.8" x2="70" y2="56.8" stroke="#9C8F7F" strokeWidth="0.55" opacity="0.6" />
              </g>
            )}

            {/* Video-accurate soft cyan selection highlight (ZERO gold!) */}
            {isSelected && (
              <ellipse
                cx="46"
                cy="55"
                rx="28.5"
                ry="12.2"
                fill="rgba(94, 234, 212, 0.14)"
                stroke="rgba(94, 234, 212, 0.85)"
                strokeWidth="1.4"
              />
            )}
            {isAttackable && (
              <ellipse
                cx="46"
                cy="55"
                rx="28"
                ry="12"
                fill="rgba(220, 38, 38, 0.16)"
                stroke="rgba(248, 113, 113, 0.88)"
                strokeWidth="1.35"
              />
            )}
            {isCriticalLow && !isAttackable && (
              <ellipse
                cx="46"
                cy="55"
                rx="26"
                ry="11"
                fill="rgba(185, 28, 28, 0.16)"
                stroke="rgba(239, 68, 68, 0.45)"
                strokeWidth="0.9"
              />
            )}
            {isBoss && !isSelected && !isAttackable && (
              <ellipse
                cx="46"
                cy="55"
                rx="29.5"
                ry="13"
                fill="none"
                stroke="rgba(220, 38, 38, 0.6)"
                strokeWidth="1.15"
              />
            )}

            {/* Siege Engine silhouette tucked behind crew for catapult/ballista squads */}
            {isSiegeClass && (
              <g transform="translate(30, 35)">
                <rect x="0" y="9" width="22" height="5" rx="0.8" fill="#5C3D24" stroke="#1E140B" strokeWidth="0.65" />
                <circle cx="4" cy="14.5" r="2.6" fill="#3D2817" stroke="#140D08" strokeWidth="0.6" />
                <circle cx="18" cy="14.5" r="2.6" fill="#3D2817" stroke="#140D08" strokeWidth="0.6" />
                <line x1="11" y1="9" x2="22" y2="-3" stroke="#7A5230" strokeWidth="1.7" strokeLinecap="round" />
                <circle cx="22.8" cy="-3.8" r="2.2" fill="#9CA3AF" stroke="#1F2937" strokeWidth="0.55" />
                <line x1="7" y1="9" x2="11" y2="1" stroke="#472E1B" strokeWidth="1.1" />
                <line x1="15" y1="9" x2="11" y2="1" stroke="#475569" strokeWidth="0.8" />
              </g>
            )}

            {/* Depth-Sorted 2.5D Isometric Armored Soldier Ranks (thins dynamically with HP state!) */}
            {(compact
              ? [
                  { x: 46, y: 39.5, d: 0.86 },
                  { x: 36.5, y: 43, d: 0.92 }, { x: 55.5, y: 43, d: 0.92 },
                  { x: 28, y: 47.5, d: 0.98 }, { x: 46, y: 47.5, d: 1.0 }, { x: 64, y: 47.5, d: 0.98 },
                  { x: 35.5, y: 53, d: 1.05 }, { x: 56.5, y: 53, d: 1.05 },
                  { x: 46, y: 57.5, d: 1.09 },
                ]
              : [
                  { x: 46, y: 36.5, d: 0.82 },
                  { x: 37.5, y: 40, d: 0.87 }, { x: 54.5, y: 40, d: 0.87 },
                  { x: 29, y: 44, d: 0.92 }, { x: 46, y: 44, d: 0.94 }, { x: 63, y: 44, d: 0.92 },
                  { x: 24, y: 48.5, d: 0.98 }, { x: 36.5, y: 48.5, d: 1.0 }, { x: 55.5, y: 48.5, d: 1.0 }, { x: 68, y: 48.5, d: 0.98 },
                  { x: 31, y: 54, d: 1.05 }, { x: 46, y: 54, d: 1.06 }, { x: 61, y: 54, d: 1.05 },
                  { x: 38.5, y: 59, d: 1.1 }, { x: 53.5, y: 59, d: 1.1 },
                ]
            ).filter((_, idx, arr) => {
              if (hpRatio >= 0.72) return true;
              if (hpRatio >= 0.4) return idx < Math.max(4, Math.ceil(arr.length * 0.72));
              return idx < Math.max(3, Math.ceil(arr.length * 0.48));
            }).map((pt, sIdx) => {
              const isMounted = isMountedClass;
              const useLightHorse = team === 'ALLY' && troopClass !== 'heavy_cavalry';
              return (
                <g key={sIdx} transform={`translate(${pt.x}, ${pt.y}) scale(${pt.d})`}>
                  {/* Angled directional ground shadow */}
                  <ellipse cx="1.2" cy="3.1" rx={isMounted ? 4.4 : 3.2} ry="1.35" fill="rgba(6,5,4,0.52)" />

                  {/* Full sculpted warhorse for EVERY cavalry rider! */}
                  {isMounted && (
                    <g>
                      <path
                        d="M-5.2 2.2 C-4.4 -0.4, -0.2 -1.2, 3.8 0.1 L5.4 -1.6 L5.2 1.8 L4.4 3.8 L-4.0 3.8 Z"
                        fill={useLightHorse ? gHorseLightFill : gHorseDarkFill}
                        stroke="#1E1813"
                        strokeWidth="0.5"
                      />
                      <path d="M-2.2 0.2 L2.2 0.3 L1.8 2.4 L-2.0 2.4 Z" fill={team === 'ALLY' ? '#7F1D1D' : '#1E293B'} opacity="0.88" />
                      <ellipse cx="-1.2" cy="0.2" rx="1.6" ry="0.55" fill="#FFFFFF" opacity={useLightHorse ? 0.42 : 0.16} />
                    </g>
                  )}

                  {/* DISTINCT CLASS WEAPONS (Ranged bow/crossbow, Strategist fan, Melee spear/halberd/shield/sword, Cavalry lance) */}
                  {isCrossbow ? (
                    <g>
                      <line x1="0.8" y1="0.4" x2="5.6" y2="-0.2" stroke="#5C4026" strokeWidth="0.95" />
                      <path d="M4.2 -2.6 Q5.6 -0.2 4.2 2.2" fill="none" stroke="#94A3B8" strokeWidth="0.85" />
                      <line x1="3.4" y1="-0.2" x2="6.8" y2="-0.4" stroke="#E2E8F0" strokeWidth="0.55" />
                    </g>
                  ) : isRangedArcher ? (
                    <g>
                      <line x1="-1.8" y1="-1.4" x2="-3.1" y2="-3.6" stroke="#78350F" strokeWidth="0.9" />
                      <path d="M1.4 -4.6 Q5.8 -0.2 1.4 3.6" fill="none" stroke="#A67C46" strokeWidth="1.05" strokeLinecap="round" />
                      <line x1="1.4" y1="-4.4" x2="1.4" y2="3.4" stroke="#E2E8F0" strokeWidth="0.38" />
                      <line x1="0.6" y1="-0.5" x2="6.2" y2="-1.2" stroke="#F8FAFC" strokeWidth="0.55" />
                      <polygon points="6.8,-1.3 5.4,-2.0 5.5,-0.5" fill="#E2E8F0" />
                    </g>
                  ) : isStrategistClass ? (
                    <g>
                      <line x1="1.4" y1="1.2" x2="3.6" y2="-4.6" stroke="#64748B" strokeWidth="0.7" />
                      <path d="M2.4 -4.2 Q5.6 -7.2 6.2 -3.6 Q4.2 -2.4 2.4 -4.2 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="0.4" />
                    </g>
                  ) : isHalberd ? (
                    <g>
                      <line x1="0.6" y1="2.2" x2="4.6" y2="-9.0" stroke="#334155" strokeWidth="0.88" />
                      <path d="M4.2 -7.4 Q7.2 -8.6 5.2 -11.4 L4.0 -7.4 Z" fill="#F1F5F9" stroke="#1E293B" strokeWidth="0.35" />
                    </g>
                  ) : isMountedClass ? (
                    <g>
                      <line x1="-0.6" y1="1.2" x2="7.2" y2="-8.6" stroke="#3B2B1E" strokeWidth="0.95" />
                      <polygon points="8.0,-9.8 6.0,-7.8 7.6,-6.9" fill="#F1F5F9" stroke="#0F172A" strokeWidth="0.3" />
                      <path d="M5.6 -6.6 L3.6 -5.4 L4.6 -4.4 Z" fill={team === 'ALLY' ? '#DC2626' : '#0E7490'} />
                    </g>
                  ) : troopFamily === 'SPEAR' ? (
                    <g>
                      <line x1="0.6" y1="2.0" x2="4.4" y2="-8.6" stroke="#334155" strokeWidth="0.82" />
                      <polygon points="5.0,-10.2 3.3,-7.7 5.2,-7.3" fill="#F8FAFC" stroke="#1E293B" strokeWidth="0.28" />
                    </g>
                  ) : (
                    <g>
                      <path d="M1.8 0.4 Q4.4 -3.2 3.6 -6.2 Q2.4 -4.0 1.4 -0.4 Z" fill="#E2E8F0" stroke="#1E293B" strokeWidth="0.35" />
                    </g>
                  )}

                  {/* Flowing back cloak */}
                  <path
                    d="M-2.2 -1.2 L-3.4 2.8 L-1.4 2.5 Z"
                    fill={team === 'ALLY' ? '#4C0D0D' : '#111827'}
                  />

                  {/* Sculpted two-tone lamellar armor cuirass + shoulder pauldrons */}
                  <path
                    d="M-2.7 2.9 L-2.3 -1.4 Q0 -2.1 2.3 -1.4 L2.7 2.9 Z"
                    fill={isStrategistClass ? (team === 'ALLY' ? '#1E3A5F' : '#2E294E') : gArmorFill}
                    stroke="#0A0A0D"
                    strokeWidth="0.55"
                  />
                  <path d="M0 -1.7 L2.2 -1.3 L2.6 2.8 L0 2.8 Z" fill={isStrategistClass ? '#0F172A' : gArmorShade} opacity="0.55" />
                  {!isRangedArcher && !isStrategistClass && (
                    <>
                      <ellipse cx="-2.2" cy="-1.2" rx="1.05" ry="0.7" fill={gHelmetFill} stroke="#0F172A" strokeWidth="0.3" />
                      <ellipse cx="2.2" cy="-1.2" rx="1.05" ry="0.7" fill={gHelmetShade} stroke="#0F172A" strokeWidth="0.3" />
                    </>
                  )}
                  <line x1="-1.1" y1="-0.9" x2="-0.8" y2="1.7" stroke="rgba(255,255,255,0.28)" strokeWidth="0.6" />

                  {/* Locked Tower Shield for shield infantry / guardian */}
                  {isShieldClass && (
                    <g>
                      <rect x="0.8" y="-1.6" width="3.4" height="4.8" rx="0.9" fill={team === 'ALLY' ? '#7F1D1D' : '#1E293B'} stroke="#94A3B8" strokeWidth="0.55" />
                      <circle cx="2.5" cy="0.8" r="0.6" fill="#CBD5E1" />
                    </g>
                  )}

                  {/* Class-distinct Headgear */}
                  {isStrategistClass ? (
                    <path d="M-2.1 -2.8 L0 -5.0 L2.1 -2.8 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="0.45" />
                  ) : isRangedArcher || isCrossbow ? (
                    <path d="M-2.0 -2.4 Q0 -4.3 2.0 -2.4 Z" fill={team === 'ALLY' ? '#7C2D12' : '#334155'} stroke="#0F172A" strokeWidth="0.45" />
                  ) : (
                    <>
                      <circle cx="0" cy="-2.7" r="1.8" fill={gHelmetFill} stroke="#0F172A" strokeWidth="0.5" />
                      <path d="M-2.1 -2.3 Q0 -1.6 2.1 -2.3" fill="none" stroke="#1E293B" strokeWidth="0.55" />
                      <path d="M-1.0 -3.7 Q-0.1 -4.2 0.8 -3.6" fill="none" stroke="#FFFFFF" strokeWidth="0.45" opacity="0.68" />
                    </>
                  )}
                </g>
              );
            })}

            {/* Sculpted 2.5D Central Commander Hero with Class-Accurate Weapon & Mount */}
            {(isNamedCommander || isBoss) && (
              <g transform={`translate(46, ${isBoss ? 47 : 48.5}) scale(${isBoss ? 1.3 : 1.18})`}>
                <ellipse cx="1.6" cy="5.8" rx="8.0" ry="2.8" fill="rgba(6,5,4,0.52)" />
                <path
                  d="M-2.2 -3.6 Q-8.4 -0.4 -9.2 4.4 Q-5.6 5.0 -2.6 2.8 Z"
                  fill={team === 'ALLY' ? '#5C1111' : '#1E293B'}
                  stroke="#0F172A"
                  strokeWidth="0.55"
                />
                {(isMountedClass || isBoss || (team === 'ALLY' && !isRangedArcher && !isStrategistClass)) && (
                  <g>
                    <path
                      d="M-6.4 1.6 Q-9.4 0.8 -8.8 4.4"
                      fill="none"
                      stroke={team === 'ALLY' ? '#CBD5E1' : '#0F172A'}
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M-6.4 2.4 C-5.8 -1.2, -0.4 -2.2, 4.0 -0.2 L7.6 -3.2 L6.8 1.8 L5.8 5.6 L3.6 5.6 L2.9 2.6 L-2.8 2.6 L-3.6 5.6 L-5.8 5.6 Z"
                      fill={team === 'ALLY' ? gHorseLightFill : gHorseDarkFill}
                      stroke="#14110F"
                      strokeWidth="0.72"
                    />
                    <path d="M-2.6 -0.2 L2.6 0.1 L2.0 3.0 L-2.4 3.0 Z" fill={gArmorFill} stroke="#1E293B" strokeWidth="0.45" />
                    <path d="M4.2 -0.6 L7.2 -2.6 L6.6 0.6 Z" fill={gHelmetFill} stroke="#1E293B" strokeWidth="0.4" />
                    <path d="M-3.5 -0.8 Q0 -1.8 3.2 -0.6" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="0.65" />
                  </g>
                )}

                {/* Hero Weapon Matching Troop Class */}
                {isStrategistClass ? (
                  <g>
                    <line x1="2.8" y1="0.8" x2="6.2" y2="-7.2" stroke="#CBD5E1" strokeWidth="0.95" />
                    <path d="M4.2 -6.8 Q8.2 -11.4 9.2 -6.0 Q6.8 -4.4 4.2 -6.8 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="0.45" />
                  </g>
                ) : isRangedArcher || isCrossbow ? (
                  <g>
                    <path d="M2.6 -6.2 Q8.8 -1.2 2.6 3.6" fill="none" stroke="#9C7139" strokeWidth="1.35" strokeLinecap="round" />
                    <line x1="2.6" y1="-6.0" x2="2.6" y2="3.4" stroke="#E2E8F0" strokeWidth="0.45" />
                    <line x1="1.6" y1="-1.3" x2="8.8" y2="-2.2" stroke="#F8FAFC" strokeWidth="0.7" />
                    <polygon points="9.6,-2.3 7.8,-3.2 8.0,-1.2" fill="#E2E8F0" />
                  </g>
                ) : isHalberd || isMountedClass || troopFamily === 'SPEAR' ? (
                  <g>
                    <line x1="1.8" y1="1.2" x2="7.6" y2="-10.8" stroke="#3B2B1E" strokeWidth="1.15" />
                    <path d="M7.0 -9.4 Q10.0 -11.6 7.8 -14.2 L6.4 -9.4 Z" fill={gHelmetFill} stroke="#0F172A" strokeWidth="0.5" />
                  </g>
                ) : (
                  <g>
                    <line x1="2.6" y1="0.6" x2="6.8" y2="-5.4" stroke="#3B2B1E" strokeWidth="1.15" />
                    <path
                      d="M6.2 -4.8 Q9.6 -9.4 7.4 -13.0 Q5.6 -9.4 4.8 -5.2 Z"
                      fill={gHelmetFill}
                      stroke="#0F172A"
                      strokeWidth="0.55"
                    />
                  </g>
                )}

                <path
                  d="M-3.9 2.4 L-3.3 -3.1 Q0 -4.1 3.3 -3.1 L3.9 2.4 Z"
                  fill={gArmorFill}
                  stroke="#0F172A"
                  strokeWidth="0.7"
                />
                <path d="M0 -3.6 L3.2 -3.0 L3.8 2.3 L0 2.3 Z" fill={gArmorShade} opacity="0.55" />
                <ellipse cx="-3.3" cy="-2.6" rx="1.45" ry="0.95" fill={gHelmetFill} stroke="#0F172A" strokeWidth="0.45" />
                <ellipse cx="3.3" cy="-2.6" rx="1.45" ry="0.95" fill={gHelmetShade} stroke="#0F172A" strokeWidth="0.45" />
                <path d="M-1.8 -2.8 L-0.4 -2.8 L-0.7 1.4 L-1.9 1.4 Z" fill="rgba(255,255,255,0.22)" />
                <line x1="-3.0" y1="0.8" x2="3.0" y2="0.8" stroke="#6E5D46" strokeWidth="0.9" />
                <circle cx="0" cy="-5.2" r="2.3" fill="#F0C8A4" stroke="#241913" strokeWidth="0.55" />
                <path d="M-2.4 -5.6 Q0 -8.5 2.4 -5.6 Z" fill={gHelmetFill} stroke="#0F172A" strokeWidth="0.55" />
                <path d="M-2.7 -5.3 Q0 -4.5 2.7 -5.3" fill="none" stroke="#1E293B" strokeWidth="0.55" />
                {isBoss ? (
                  <>
                    <path d="M-1.8 -7.3 Q-4.6 -11.4 -6.4 -10.8" fill="none" stroke="#DC2626" strokeWidth="1.25" strokeLinecap="round" />
                    <path d="M1.8 -7.3 Q4.6 -11.4 6.4 -10.8" fill="none" stroke="#DC2626" strokeWidth="1.25" strokeLinecap="round" />
                  </>
                ) : (
                  <path d="M0 -7.6 Q2.6 -11.0 5.4 -8.2" fill="none" stroke={team === 'ALLY' ? '#DC2626' : '#64748B'} strokeWidth="1.25" strokeLinecap="round" />
                )}
              </g>
            )}
          </g>
        </>
      )}

      {/* Video-Accurate Curved 3D Vertical Silk War Banners (no bright gold borders, no beast override) */}
      {showBanner && !isNaval && (
        team === 'ALLY' || isBoss || isNamedCommander ? (() => {
          const rawLabel = (bannerLabel || (team === 'ALLY' ? '軍' : '敵')).slice(0, 2);
          const chars = rawLabel.split('');
          const hid = heroId || '';
          const isWhiteHorseBanner =
            hid === 'gongsunzan' || rawLabel.includes('白') || rawLabel.includes('馬');
          const isImperialOchre = hid === 'lvbu' || hid === 'yuanshao' || hid === 'caocao';
          const isCrimsonSilk = hid === 'zhanghe' || hid === 'sunshangxiang' || hid === 'zhouyu' || hid === 'dianwei' || hid === 'xuchu';
          const isObsidianSilk = hid === 'xiahouyuan' || hid === 'xiahoudun' || hid === 'baiqi';
          const isEmeraldSilk = hid === 'guanyu' || hid === 'zhurong' || hid === 'zhaoyun' || hid === 'machao';
          const isRoyalNavy = hid === 'liubei' || hid === 'zhangliao' || hid === 'zhugeliang' || hid === 'guojia';

          let silkColor = '#1E3A6E';
          let silkTrim = '#5B5347';
          let textColor = '#F5F0E6';
          let textStroke = 'rgba(0,0,0,0.72)';

          if (isWhiteHorseBanner) {
            silkColor = '#DCD4C0';
            silkTrim = '#4A4338';
            textColor = '#1C1917';
            textStroke = 'rgba(255,255,255,0.45)';
          } else if (isObsidianSilk || (team === 'ENEMY' && !isBoss)) {
            silkColor = '#262930';
            silkTrim = '#4A4D56';
            textColor = '#E7E0D3';
          } else if (isImperialOchre) {
            silkColor = '#8A6320';
            silkTrim = '#4B3719';
            textColor = '#FFF8EB';
          } else if (isCrimsonSilk || isBoss) {
            silkColor = '#841C1C';
            silkTrim = '#4A1212';
            textColor = '#FDF2F2';
          } else if (isEmeraldSilk) {
            silkColor = '#1C5638';
            silkTrim = '#113422';
            textColor = '#ECFDF5';
          } else if (isRoyalNavy) {
            silkColor = '#1C3666';
            silkTrim = '#10203E';
            textColor = '#EFF6FF';
          } else if (team === 'ALLY') {
            silkColor =
              faction === 'SHU'
                ? '#1F5639'
                : faction === 'WEI'
                ? '#1C3666'
                : faction === 'WU'
                ? '#842020'
                : '#785722';
            silkTrim = '#3D352C';
          }

          return (
            <g data-testid="unit-regiment-banner" transform="translate(36, 4)">
              {/* Ground-anchored turned lacquered wooden pole & crossbar */}
              <line x1="10" y1="40" x2="10" y2="2" stroke="#1F1610" strokeWidth="2.1" strokeLinecap="round" />
              <line x1="9.4" y1="40" x2="9.4" y2="2" stroke="#523E2D" strokeWidth="0.6" strokeLinecap="round" />
              <line x1="0.8" y1="5.6" x2="19.2" y2="5.6" stroke="#241912" strokeWidth="2.0" strokeLinecap="round" />
              <circle cx="0.8" cy="5.6" r="1.0" fill="#6E5D46" stroke="#1C140D" strokeWidth="0.3" />
              <circle cx="19.2" cy="5.6" r="1.0" fill="#6E5D46" stroke="#1C140D" strokeWidth="0.3" />
              {/* Antique iron spearhead finial */}
              <polygon points="10,-1.5 12.1,2.2 10,4.2 7.9,2.2" fill="#94A3B8" stroke="#1E293B" strokeWidth="0.45" />
              {/* Gently billowing 3D vertical cloth banner */}
              <path
                d="M2.2 5.9 Q10 4.9 17.8 5.9 Q18.6 18 17.6 32.6 L14.0 28.4 Q10 29.8 6.0 28.4 L2.4 32.6 Q1.4 18 2.2 5.9 Z"
                fill={silkColor}
                stroke={silkTrim}
                strokeWidth="0.85"
              />
              {/* Subtle folded silk shade stripes (zero gradient def cost) */}
              <path
                d="M2.4 6.2 L6.4 6.2 L6.2 28.4 L2.4 32.2 Z"
                fill="#000000"
                opacity="0.16"
              />
              <path
                d="M11.6 5.9 L14.4 5.9 L14.2 28.6 L11.4 29.0 Z"
                fill="#FFFFFF"
                opacity="0.12"
              />
              {/* Subtle inner stitched thread line */}
              <path
                d="M4.0 7.7 L16.0 7.7 L15.8 27.6 L4.2 27.6 Z"
                fill="none"
                stroke={textColor}
                strokeWidth="0.4"
                opacity="0.24"
              />
              {/* Bold vertical serif calligraphy emblem */}
              {chars.length === 1 ? (
                <text
                  x="10"
                  y="21.8"
                  textAnchor="middle"
                  fill={textColor}
                  fontSize="11.8"
                  fontWeight="900"
                  fontFamily="serif"
                  stroke={textStroke}
                  strokeWidth="0.38"
                >
                  {chars[0]}
                </text>
              ) : (
                <>
                  <text
                    x="10"
                    y="15.8"
                    textAnchor="middle"
                    fill={textColor}
                    fontSize="8.9"
                    fontWeight="900"
                    fontFamily="serif"
                    stroke={textStroke}
                    strokeWidth="0.32"
                  >
                    {chars[0]}
                  </text>
                  <text
                    x="10"
                    y="24.8"
                    textAnchor="middle"
                    fill={textColor}
                    fontSize="8.9"
                    fontWeight="900"
                    fontFamily="serif"
                    stroke={textStroke}
                    strokeWidth="0.32"
                  >
                    {chars[1]}
                  </text>
                </>
              )}
            </g>
          );
        })() : (
          /* Enemy Subordinate / Regular Unit: 3D-shaded Waving Teal-Blue Pennant */
          <g data-testid="unit-regiment-banner" transform="translate(50, 8)">
            <line x1="2" y1="39" x2="2" y2="3" stroke="#1E293B" strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="2" cy="2.4" r="1.4" fill="#64748B" stroke="#0F172A" strokeWidth="0.4" />
            <path
              d="M2.5 5.2 Q12 3.2 23.2 4.6 L19.8 9.6 L23.5 14.8 Q12 13.6 2.5 14.5 Z"
              fill={gPennantFill}
              stroke="#083344"
              strokeWidth="0.7"
            />
            <path d="M3.5 8.1 Q11 7.0 18.8 7.8" fill="none" stroke="#BAE6FD" strokeWidth="0.65" opacity="0.5" />
            <path d="M3.5 11.4 Q10.5 10.6 17.8 11.2" fill="none" stroke="#BAE6FD" strokeWidth="0.55" opacity="0.32" />
          </g>
        )
      )}
    </svg>
  );
});
