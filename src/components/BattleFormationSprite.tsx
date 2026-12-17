import React from 'react';
import { FormationId, TroopFamily } from '../types/game';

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
}) => {
  const cluster = FORMATION_CLUSTERS[formationId] ?? FORMATION_CLUSTERS.CRANE;
  const flipX = team === 'ENEMY';

  const bodyPrimary =
    team === 'ALLY'
      ? hasActed
        ? '#3B6496'
        : '#1D5FD6'
      : isBoss
      ? '#C2410C'
      : '#C82824';
  const bodyHighlight =
    team === 'ALLY'
      ? hasActed
        ? '#6096D0'
        : '#60A5FA'
      : isBoss
      ? '#F59E0B'
      : '#F87171';
  const bodySecondary =
    team === 'ALLY'
      ? hasActed
        ? '#1A2E4B'
        : '#102A63'
      : isBoss
      ? '#6B1C08'
      : '#661212';
  const helmetColor =
    team === 'ALLY'
      ? '#E0F2FE'
      : isBoss
      ? '#FEF08A'
      : '#FEE2E2';
  const plumeColor =
    team === 'ALLY'
      ? '#38BDF8'
      : isBoss
      ? '#FACC15'
      : '#EF4444';
  const shieldAccent =
    team === 'ALLY'
      ? '#2563EB'
      : isBoss
      ? '#D97706'
      : '#DC2626';
  const shieldRim =
    team === 'ALLY'
      ? '#BAE6FD'
      : '#FDE68A';
  const horseCoat =
    team === 'ALLY'
      ? '#A16227'
      : isBoss
      ? '#3F1D14'
      : '#5C2C16';
  const bannerFill =
    team === 'ALLY'
      ? '#0369A1'
      : isBoss
      ? '#B45309'
      : '#991B1B';
  const bannerBorder =
    team === 'ALLY'
      ? '#BAE6FD'
      : '#FDE68A';
  const baseRingStroke = isSelected
    ? '#FFE08A'
    : team === 'ALLY'
    ? 'rgba(96, 165, 250, 0.78)'
    : isBoss
    ? 'rgba(250, 204, 21, 0.85)'
    : 'rgba(248, 113, 113, 0.78)';
  const baseRingFill =
    team === 'ALLY'
      ? 'rgba(30, 64, 175, 0.30)'
      : isBoss
      ? 'rgba(180, 83, 9, 0.34)'
      : 'rgba(153, 27, 27, 0.30)';

  return (
    <svg
      viewBox="12 14 68 54"
      preserveAspectRatio="xMidYMid meet"
      data-testid="battle-formation-sprite"
      data-formation={formationId}
      data-has-banner={showBanner ? 'true' : 'false'}
      className={`w-full h-full select-none pointer-events-none transition-transform duration-150 ${
        isSelected ? 'scale-[1.07]' : ''
      } ${hasActed ? 'opacity-85' : ''}`}
      aria-hidden="true"
    >
      {/* Sculpted Ground Tactical Formation Aura & Ring */}
      <ellipse
        cx="46"
        cy="45.5"
        rx="32"
        ry="21"
        fill="rgba(0, 0, 0, 0.45)"
      />
      <ellipse
        cx="46"
        cy="43"
        rx="30.5"
        ry="20"
        fill={baseRingFill}
        stroke={baseRingStroke}
        strokeWidth={isSelected ? '1.9' : '1.15'}
      />
      <ellipse
        cx="46"
        cy="43"
        rx="25.5"
        ry="15.8"
        fill="none"
        stroke={baseRingStroke}
        strokeWidth="0.55"
        strokeDasharray="3 2"
        opacity="0.72"
      />

      {/* Painterly Soldier Cluster positioned by Formation Geometry */}
      <g transform={flipX ? 'translate(92, 0) scale(-1, 1)' : undefined}>
        {cluster.soldiers
          .slice(0, compact ? 7 : cluster.soldiers.length)
          .map((pt, idx) => {
            const scale = 1.18 + (pt.y / 80) * 0.25;
            const isLeader = idx === 0;
            return (
              <g
                key={idx}
                transform={`translate(${pt.x}, ${pt.y - 2}) scale(${scale})`}
              >
                {/* Ground Cast Shadow */}
                <ellipse cx="0.6" cy="6.8" rx="5.5" ry="2.2" fill="rgba(0,0,0,0.72)" />

                {/* Cavalry Warhorse with Caparison Saddlecloth & Tail */}
                {troopFamily === 'CAVALRY' && (
                  <g>
                    <path
                      d="M-6.4 3.5 Q-8.4 2.4 -8.1 5.0"
                      fill="none"
                      stroke="#1F120A"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M-6.2 3.9 C-5.4 0.5, -1 -0.7, 3.8 0.5 L7.2 -1.6 L6.3 2.9 L5.2 5.7 L2.8 5.7 L2.3 3.3 L-3.1 3.3 L-3.9 5.7 L-5.7 5.7 Z"
                      fill={horseCoat}
                      stroke="#0F172A"
                      strokeWidth="0.75"
                    />
                    {/* Team Caparison Saddlecloth */}
                    <path
                      d="M-3.4 0.3 L2.6 0.5 L1.8 3.1 L-3.2 3.1 Z"
                      fill={bodyPrimary}
                      stroke={bodyHighlight}
                      strokeWidth="0.45"
                    />
                  </g>
                )}

                {/* Class Weapon Silhouette */}
                {troopFamily === 'ARCHER' ? (
                  <g>
                    <path
                      d="M3.2 -5.8 Q7.8 0 3.2 5.2"
                      fill="none"
                      stroke="#FDE68A"
                      strokeWidth="1.5"
                    />
                    <line x1="3.2" y1="-5.2" x2="3.2" y2="4.6" stroke="#CBD5E1" strokeWidth="0.45" />
                    <line x1="2.4" y1="-0.4" x2="7.5" y2="-0.4" stroke="#F8FAFC" strokeWidth="0.85" />
                  </g>
                ) : troopFamily === 'STRATEGIST' ? (
                  <g>
                    <line x1="3.4" y1="3.4" x2="5.6" y2="-7.8" stroke="#E2E8F0" strokeWidth="1.2" />
                    <path d="M4.2 -7.4 Q7.4 -11.4 8.6 -7.2 Q6.6 -5.6 4.2 -7.4 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="0.45" />
                  </g>
                ) : (
                  <g>
                    <line x1="3.5" y1="4.2" x2="6.3" y2="-11.6" stroke="#CBD5E1" strokeWidth="1.3" />
                    {/* Spearhead + Team Pennant Tassel */}
                    <polygon points="6.3,-14.1 4.6,-9.8 7.9,-9.8" fill="#F8FAFC" />
                    <path d="M5.6 -9.4 Q7.8 -8.2 6.6 -6.5" fill="none" stroke={plumeColor} strokeWidth="1.15" strokeLinecap="round" />
                  </g>
                )}

                {/* Layered Lamellar Armor Torso + Shoulder Pauldrons */}
                <path
                  d="M-4.6 5.4 L-3.6 -1.4 L-2.1 -2.3 L2.1 -2.3 L3.6 -1.4 L4.6 5.4 Z"
                  fill={bodyPrimary}
                  stroke={bodySecondary}
                  strokeWidth="0.95"
                />
                {/* Pauldron & Chest Highlight */}
                <path
                  d="M-3.5 -1.1 L0 -2.1 L3.5 -1.1 L2.7 1.4 L-2.7 1.4 Z"
                  fill={bodyHighlight}
                  opacity="0.45"
                />
                {/* Waist Belt */}
                <line x1="-3.3" y1="2.4" x2="3.3" y2="2.4" stroke="#EAB308" strokeWidth="0.7" opacity="0.88" />

                {/* Guardian Heavy Studded Shield */}
                {troopFamily === 'GUARDIAN' && (
                  <g>
                    <rect
                      x="0.9"
                      y="-2.6"
                      width="4.6"
                      height="6.8"
                      rx="1.2"
                      fill={shieldAccent}
                      stroke={shieldRim}
                      strokeWidth="0.85"
                    />
                    <circle cx="3.2" cy="0.8" r="1.0" fill="#FDE68A" />
                  </g>
                )}

                {/* Helmet + Crest Plume */}
                <path
                  d="M-0.2 -6.5 Q1.8 -8.6 3.5 -6.2"
                  fill="none"
                  stroke={plumeColor}
                  strokeWidth={isLeader || isBoss ? '1.6' : '1.15'}
                  strokeLinecap="round"
                />
                <circle
                  cx="0"
                  cy="-4.1"
                  r="2.95"
                  fill={helmetColor}
                  stroke={bodySecondary}
                  strokeWidth="0.95"
                />
                {/* Visor Trim */}
                <path d="M-2.2 -3.4 L2.2 -3.4" stroke={bodySecondary} strokeWidth="0.6" opacity="0.75" />
              </g>
            );
          })}
      </g>

      {/* Conditional War Banner / Pennant — ONLY rendered when special regiment / troop / flag is equipped */}
      {showBanner && (
        <g data-testid="unit-regiment-banner" transform={team === 'ALLY' ? 'translate(41, 7)' : 'translate(33, 7)'}>
          {/* Flagpole */}
          <line x1="4" y1="41" x2="4" y2="2" stroke="#F8FAFC" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="4" cy="2" r="2.1" fill="#FDE047" stroke="#78350F" strokeWidth="0.5" />
          {/* Flowing War Banner */}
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
