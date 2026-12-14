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
        ? '#33537D'
        : '#2563EB'
      : isBoss
      ? '#B45309'
      : '#C8322D';
  const bodySecondary =
    team === 'ALLY'
      ? hasActed
        ? '#1E3454'
        : '#1E3A8A'
      : isBoss
      ? '#78350F'
      : '#7F1D1D';
  const helmetColor =
    team === 'ALLY'
      ? '#DBEAFE'
      : isBoss
      ? '#FDE68A'
      : '#FECACA';
  const shieldAccent =
    team === 'ALLY'
      ? '#60A5FA'
      : isBoss
      ? '#FBBF24'
      : '#F87171';
  const bannerFill =
    team === 'ALLY'
      ? '#0EA5E9'
      : isBoss
      ? '#D97706'
      : '#B91C1C';
  const bannerBorder =
    team === 'ALLY'
      ? '#BAE6FD'
      : '#FDE68A';

  return (
    <svg
      viewBox="12 14 68 54"
      preserveAspectRatio="xMidYMid meet"
      data-testid="battle-formation-sprite"
      data-formation={formationId}
      data-has-banner={showBanner ? 'true' : 'false'}
      className={`w-full h-full select-none pointer-events-none transition-transform duration-150 ${
        isSelected ? 'scale-[1.06]' : ''
      } ${hasActed ? 'opacity-80' : ''}`}
      aria-hidden="true"
    >
      {/* Ground tactical formation depth shadow + selection ring */}
      <ellipse
        cx="46"
        cy="45"
        rx="32"
        ry="21"
        fill="rgba(0, 0, 0, 0.36)"
      />
      <ellipse
        cx="46"
        cy="43"
        rx="30"
        ry="20"
        fill={team === 'ALLY' ? 'rgba(37, 99, 235, 0.25)' : 'rgba(200, 50, 45, 0.25)'}
        stroke={isSelected ? '#FFE08A' : 'rgba(255,255,255,0.2)'}
        strokeWidth={isSelected ? '1.8' : '0.9'}
      />

      {/* Soldier cluster positioned by formation geometry */}
      <g transform={flipX ? 'translate(92, 0) scale(-1, 1)' : undefined}>
        {cluster.soldiers
          .slice(0, compact ? 7 : cluster.soldiers.length)
          .map((pt, idx) => {
            const scale = 1.18 + (pt.y / 80) * 0.24;
            return (
              <g
                key={idx}
                transform={`translate(${pt.x}, ${pt.y - 2}) scale(${scale})`}
              >
                {/* Realistic cast ground shadow */}
                <ellipse cx="0.6" cy="6.6" rx="5.2" ry="2.2" fill="rgba(0,0,0,0.68)" />

                {/* Cavalry horse base if mounted */}
                {troopFamily === 'CAVALRY' && (
                  <path
                    d="M-6.2 3.9 C-5.4 0.5, -1 -0.6, 3.8 0.5 L6.9 -1.5 L6.1 2.9 L5 5.6 L2.7 5.6 L2.2 3.3 L-3.2 3.3 L-3.9 5.6 L-5.7 5.6 Z"
                    fill={team === 'ALLY' ? '#92400E' : '#451A03'}
                    stroke="#0F172A"
                    strokeWidth="0.8"
                  />
                )}

                {/* Weapon silhouette */}
                {troopFamily === 'ARCHER' ? (
                  <path
                    d="M3.5 -5.6 Q7.6 0 3.5 5.0"
                    fill="none"
                    stroke="#FDE68A"
                    strokeWidth="1.5"
                  />
                ) : troopFamily === 'STRATEGIST' ? (
                  <line x1="3.6" y1="3.2" x2="5.8" y2="-8.4" stroke="#E2E8F0" strokeWidth="1.35" />
                ) : (
                  <>
                    <line x1="3.4" y1="4.2" x2="6.2" y2="-11.6" stroke="#E2E8F0" strokeWidth="1.35" />
                    <polygon points="6.2,-13.8 4.6,-9.8 7.7,-9.8" fill="#FFFFFF" />
                  </>
                )}

                {/* Armored Soldier Body */}
                <path
                  d="M-4.2 5.4 L-3.1 -1.8 L3.1 -1.8 L4.2 5.4 Z"
                  fill={bodyPrimary}
                  stroke={bodySecondary}
                  strokeWidth="1"
                />

                {/* Guardian / Front Shield */}
                {troopFamily === 'GUARDIAN' && (
                  <rect
                    x="1.2"
                    y="-2.5"
                    width="4.3"
                    height="6.4"
                    rx="1.1"
                    fill={shieldAccent}
                    stroke="#0F172A"
                    strokeWidth="0.8"
                  />
                )}

                {/* Helmet / Head */}
                <circle
                  cx="0"
                  cy="-4.0"
                  r="2.95"
                  fill={helmetColor}
                  stroke={bodySecondary}
                  strokeWidth="0.95"
                />
              </g>
            );
          })}
      </g>

      {/* Conditional War Banner / Pennant — ONLY rendered when special regiment / troop / flag is equipped */}
      {showBanner && (
        <g data-testid="unit-regiment-banner" transform={team === 'ALLY' ? 'translate(41, 8)' : 'translate(33, 8)'}>
          {/* Flagpole */}
          <line x1="4" y1="40" x2="4" y2="2" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
          <circle cx="4" cy="2" r="2" fill="#FDE047" />
          {/* Vertical Flowing Banner */}
          <path
            d="M5 3 L24 3 L24 23 L14.5 27.5 L5 23 Z"
            fill={bannerFill}
            stroke={bannerBorder}
            strokeWidth="1.2"
          />
          <line x1="8" y1="5.8" x2="21" y2="5.8" stroke={bannerBorder} strokeWidth="0.8" opacity="0.85" />
          {bannerLabel && (
            <text
              x="14.5"
              y="18"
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
