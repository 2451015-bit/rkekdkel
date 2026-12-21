import React from 'react';
import { ElementType, Faction, FormationId, TroopClassId, TroopFamily } from '../types/game';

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
  seedIndex?: number;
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

  const auraAccent = elemColor ?? (team === 'ALLY' ? '#7DD3FC' : isBoss ? '#FACC15' : '#FCA5A5');

  return (
    <svg
      viewBox="8 8 76 64"
      preserveAspectRatio="xMidYMid meet"
      data-testid="battle-formation-sprite"
      data-formation={formationId}
      data-has-banner={showBanner ? 'true' : 'false'}
      data-troop-shape={isAzureDragon ? 'AZURE_DRAGON' : troopFamily}
      className={`w-full h-full select-none pointer-events-none ${
        isSelected ? 'scale-[1.07]' : isBoss ? 'scale-[1.04]' : ''
      } ${hasActed ? 'opacity-80' : ''}`}
      aria-hidden="true"
    >
      {isAzureDragon ? (
        <AzureDragonFigure
          flipX={flipX}
          isSelected={isSelected}
          hasActed={hasActed}
          team={team}
        />
      ) : (
        <>
          {/* Extruded 2.5D Tactical Base Pedestal */}
          {renderClassBasePlate({
            troopFamily,
            flipX,
            fill: baseRingFill,
            sideFill: baseSideFill,
            stroke: baseRingStroke,
            accent: auraAccent,
            isSelected,
            isBoss,
            isNamedCommander,
            strokeWidth: isSelected ? 2.1 : isBoss ? 1.8 : 1.25,
          })}

          {/* Sculpted Soldier Cluster positioned by Formation Geometry */}
          <g transform={flipX ? 'translate(92, 0) scale(-1, 1)' : undefined}>
            {cluster.soldiers
              .slice(0, compact ? 6 : isBoss ? 7 : Math.min(8, cluster.soldiers.length))
              .map((pt, idx) => {
                const isLeader = idx === 0;
                const scaleBase = isLeader && (isBoss || isNamedCommander) ? 1.48 : isLeader ? 1.3 : 1.06;
                const scale = scaleBase + (pt.y / 85) * 0.22;
                const soldierBody = isLeader && isBoss ? '#7F1D1D' : bodyPrimary;
                return (
                  <g
                    key={idx}
                    transform={`translate(${pt.x}, ${pt.y - (isLeader && isBoss ? 4.5 : 2.5)}) scale(${scale})`}
                  >
                    {/* Ground Cast Shadow */}
                    <ellipse cx="0.6" cy="7.0" rx="6.0" ry="2.4" fill="rgba(0,0,0,0.76)" />

                    {/* Hero / Boss Flowing Cape Mantle */}
                    {isLeader && (isBoss || isNamedCommander) && (
                      <path
                        d="M-3.5 -2.2 Q-7.5 1.8 -6.8 6.8 L-2.5 5.4 Z"
                        fill={team === 'ALLY' ? factionPalette?.banner ?? '#1E40AF' : '#991B1B'}
                        stroke={plumeColor}
                        strokeWidth="0.45"
                        opacity="0.94"
                      />
                    )}

                    {/* Cavalry Armored Warhorse */}
                    {troopFamily === 'CAVALRY' && (
                      <g>
                        <path
                          d="M-6.6 3.2 Q-9.4 1.6 -8.8 5.2"
                          fill="none"
                          stroke="#1F120A"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                        />
                        <path
                          d="M-6.4 3.6 C-5.6 0.1, -0.8 -1.2, 4.2 0.2 L7.9 -2.2 L6.8 2.8 L5.7 5.8 L3.0 5.8 L2.3 3.2 L-3.2 3.2 L-4.1 5.8 L-5.9 5.8 Z"
                          fill={horseCoat}
                          stroke="#0F172A"
                          strokeWidth="0.78"
                        />
                        {isHeavyClass && (
                          <path d="M4.6 -0.8 L8.0 -2.3 L7.2 0.6 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="0.4" />
                        )}
                        <path d="M3.2 -1.2 Q4.2 -3.1 6.0 -2.2" fill="none" stroke="#1E1B18" strokeWidth="1.0" />
                        <path
                          d="M-3.5 0.2 L2.7 0.4 L1.9 3.1 L-3.3 3.1 Z"
                          fill={soldierBody}
                          stroke={bodyHighlight}
                          strokeWidth="0.5"
                        />
                      </g>
                    )}

                    {/* Class-Unique Weapon Silhouettes */}
                    {troopFamily === 'ARCHER' ? (
                      isCrossbow ? (
                        <g>
                          <line x1="1.2" y1="0.2" x2="7.6" y2="-0.8" stroke="#D97706" strokeWidth="1.3" />
                          <path d="M5.6 -4.5 Q7.2 -0.5 5.6 3.5" fill="none" stroke="#E2E8F0" strokeWidth="1.25" />
                          <line x1="4.0" y1="-0.3" x2="8.8" y2="-1.0" stroke={elemColor ?? '#7DD3FC'} strokeWidth="0.9" />
                        </g>
                      ) : (
                        <g>
                          <rect x="-4.8" y="-3.2" width="1.9" height="4.8" rx="0.6" transform="rotate(-18 -4 -1)" fill="#78350F" stroke="#FDE68A" strokeWidth="0.4" />
                          <path d="M3.0 -6.4 Q8.6 0 3.0 5.6" fill="none" stroke={isLeader ? '#FDE047' : '#FDBA74'} strokeWidth="1.6" />
                          <line x1="3.0" y1="-5.8" x2="3.0" y2="5.0" stroke="#E2E8F0" strokeWidth="0.45" />
                          <line x1="2.2" y1="-0.4" x2="8.4" y2="-0.4" stroke={elemColor ?? '#FFFBEB'} strokeWidth="0.9" />
                          <polygon points="9.2,-0.4 7.0,-1.3 7.0,0.5" fill={elemColor ?? '#FDE047'} />
                        </g>
                      )
                    ) : troopFamily === 'STRATEGIST' ? (
                      <g>
                        <line x1="3.2" y1="3.5" x2="5.8" y2="-8.0" stroke="#E2E8F0" strokeWidth="1.15" />
                        <path d="M4.2 -7.4 Q7.8 -12.0 9.1 -7.0 Q6.8 -5.3 4.2 -7.4 Z" fill="#F8FAFC" stroke={elemColor ?? '#94A3B8'} strokeWidth="0.5" />
                        {isLeader && (
                          <circle cx="7.4" cy="-1.2" r="2.2" fill={elemColor ?? '#38BDF8'} stroke="#FFFFFF" strokeWidth="0.55" />
                        )}
                      </g>
                    ) : troopFamily === 'CAVALRY' ? (
                      <g>
                        <line x1="-1.5" y1="1.2" x2="10.4" y2="-3.6" stroke="#E2E8F0" strokeWidth="1.25" />
                        <polygon points="12.2,-4.4 9.0,-4.4 9.8,-2.1" fill="#F8FAFC" />
                        <path d="M8.6 -2.6 Q6.4 -0.4 7.2 1.8" fill="none" stroke={plumeColor} strokeWidth="1.2" strokeLinecap="round" />
                      </g>
                    ) : troopFamily === 'SPEAR' ? (
                      <g>
                        <line x1="2.2" y1="4.4" x2="7.6" y2="-12.2" stroke="#CBD5E1" strokeWidth="1.35" />
                        {isHalberd || isLeader ? (
                          <>
                            <polygon points="8.3,-14.6 5.9,-10.2 9.4,-10.4" fill="#F8FAFC" />
                            <path d="M6.6 -9.8 Q10.6 -9.2 8.2 -6.2" fill={elemColor ?? '#FACC15'} stroke="#78350F" strokeWidth="0.4" />
                          </>
                        ) : (
                          <polygon points="8.4,-14.6 6.0,-10.0 9.1,-9.7" fill="#F8FAFC" />
                        )}
                        <path d="M6.4 -9.5 Q8.8 -7.8 7.0 -5.6" fill="none" stroke={plumeColor} strokeWidth="1.2" strokeLinecap="round" />
                      </g>
                    ) : (
                      <g>
                        <line x1="-2.8" y1="1.8" x2="-4.6" y2="-8.6" stroke="#E2E8F0" strokeWidth="1.35" />
                        <polygon points="-4.9,-11.0 -6.1,-7.2 -3.3,-7.6" fill="#F8FAFC" />
                      </g>
                    )}

                    {/* Layered Torso / Scholar Robe */}
                    {troopFamily === 'STRATEGIST' ? (
                      <path
                        d="M-5.2 5.6 L-3.6 -1.8 L-1.8 -2.5 L1.8 -2.5 L3.6 -1.8 L5.2 5.6 Z"
                        fill={soldierBody}
                        stroke={bodyHighlight}
                        strokeWidth="0.85"
                      />
                    ) : (
                      <path
                        d="M-4.6 5.4 L-3.7 -1.4 L-2.1 -2.3 L2.1 -2.3 L3.7 -1.4 L4.6 5.4 Z"
                        fill={soldierBody}
                        stroke={bodySecondary}
                        strokeWidth="0.95"
                      />
                    )}
                    <path d="M-3.5 -1.1 L0 -2.1 L3.5 -1.1 L2.7 1.4 L-2.7 1.4 Z" fill={bodyHighlight} opacity="0.58" />
                    <line x1="-3.3" y1="2.4" x2="3.3" y2="2.4" stroke="#EAB308" strokeWidth="0.72" opacity="0.92" />

                    {/* Guardian Heavy Tower Shield */}
                    {troopFamily === 'GUARDIAN' && (
                      <g>
                        <path
                          d="M0.6 -3.2 L5.9 -2.5 L5.9 2.6 L3.2 5.2 L0.6 2.6 Z"
                          fill={shieldAccent}
                          stroke={shieldRim}
                          strokeWidth="0.9"
                          strokeLinejoin="round"
                        />
                        <circle cx="3.2" cy="0.6" r="1.15" fill="#FDE68A" stroke="#78350F" strokeWidth="0.35" />
                      </g>
                    )}

                    {/* Helmet / Strategist Crown / Boss Horns */}
                    {troopFamily === 'STRATEGIST' ? (
                      <>
                        <circle cx="0" cy="-4.0" r="2.8" fill="#FDE6C4" stroke={bodySecondary} strokeWidth="0.7" />
                        <path d="M-2.6 -5.4 L0 -9.2 L2.6 -5.4 Z" fill={bodySecondary} stroke={bodyHighlight} strokeWidth="0.65" />
                      </>
                    ) : (
                      <>
                        {isLeader && isBoss && (
                          <path
                            d="M-2.4 -5.8 L-5.2 -9.4 L-1.2 -6.8 M2.4 -5.8 L5.2 -9.4 L1.2 -6.8"
                            fill="none"
                            stroke="#FACC15"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                          />
                        )}
                        <path
                          d="M-0.2 -6.5 Q1.8 -9.2 3.8 -6.1"
                          fill="none"
                          stroke={plumeColor}
                          strokeWidth={isLeader || isBoss ? '1.85' : '1.15'}
                          strokeLinecap="round"
                        />
                        <circle cx="0" cy="-4.1" r="3.0" fill={helmetColor} stroke={bodySecondary} strokeWidth="0.95" />
                        <path d="M-2.2 -3.4 L2.2 -3.4" stroke={bodySecondary} strokeWidth="0.65" opacity="0.8" />
                      </>
                    )}
                  </g>
                );
              })}
          </g>
        </>
      )}

      {/* Conditional War Banner / Pennant */}
      {showBanner && !isAzureDragon && (
        <g
          data-testid="unit-regiment-banner"
          transform={team === 'ALLY' ? 'translate(43, 6)' : 'translate(28, 6)'}
        >
          <line x1="4" y1="41" x2="4" y2="2" stroke="#F8FAFC" strokeWidth="2.1" strokeLinecap="round" />
          <polygon points="4,-1.5 6.4,2 4,4.2 1.6,2" fill="#FDE047" stroke="#78350F" strokeWidth="0.45" />
          <path
            d="M5 3 L24.5 3 L24.5 23.5 L14.8 28.5 L5 23.5 Z"
            fill={bannerFill}
            stroke={bannerBorder}
            strokeWidth="1.25"
          />
          <line x1="8" y1="6" x2="21.5" y2="6" stroke={bannerBorder} strokeWidth="0.85" opacity="0.88" />
          <line x1="8" y1="21.2" x2="21.5" y2="21.2" stroke={bannerBorder} strokeWidth="0.65" opacity="0.65" />
          {bannerLabel && (
            <text
              x="14.7"
              y="18.2"
              textAnchor="middle"
              fill="#FFFDF5"
              fontSize="8.8"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              {bannerLabel}
            </text>
          )}
        </g>
      )}
    </svg>
  );
});
