import React from 'react';
import { BattleUnit, TerrainType } from '../types/game';
import { resolveUnitBattleAura } from '../utils/battleAuraSystem';

interface BattleCircularMinimapProps {
  tiles: TerrainType[][];
  units: BattleUnit[];
  cols: number;
  rows: number;
  selectedUid: string | null;
  viewportRect?: {
    xPct: number;
    yPct: number;
    wPct: number;
    hPct: number;
  } | null;
  sizePx?: number;
  onJumpToNormalized?: (normX: number, normY: number) => void;
  onToggleCollapse?: () => void;
  auraEnabled: boolean;
}

const MINIMAP_TERRAIN_COLOR: Record<TerrainType, string> = {
  PLAIN: '#7C8460',
  FOREST: '#445C3B',
  MOUNTAIN: '#6E685C',
  RIVER: '#4C7A8A',
  WATERSIDE: '#5F9DA8',
  SWAMP: '#4B563A',
  FORTRESS: '#9C8356',
  SCORCHED: '#A84A24',
};

/**
 * Brushed-silver compass-bezel circular tactical radar minimap matching Photo 6.
 * Renders organic blended terrain, water bodies, fortress markers, unit dots with aura rings,
 * active camera viewport box, and click-to-pan camera navigation.
 */
export const BattleCircularMinimap: React.FC<BattleCircularMinimapProps> = React.memo(({
  tiles,
  units,
  cols,
  rows,
  selectedUid,
  viewportRect,
  sizePx = 118,
  onJumpToNormalized,
  onToggleCollapse,
  auraEnabled,
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const clipId = `mm_clip_${uid}`;
  const seaGradId = `mm_sea_${uid}`;
  const mapSvgSize = 100;
  const pad = 11;
  const inner = mapSvgSize - pad * 2;
  const cellW = cols > 0 ? inner / cols : inner;
  const cellH = rows > 0 ? inner / rows : inner;

  const isNavalMap = React.useMemo(() => {
    let river = 0;
    let total = 0;
    for (const r of tiles) {
      for (const c of r) {
        total++;
        if (c === 'RIVER') river++;
      }
    }
    return total > 0 && river / total >= 0.45;
  }, [tiles]);

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onJumpToNormalized) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * mapSvgSize;
    const relY = ((e.clientY - rect.top) / rect.height) * mapSvgSize;
    const normX = Math.max(0, Math.min(1, (relX - pad) / inner));
    const normY = Math.max(0, Math.min(1, (relY - pad) / inner));
    onJumpToNormalized(normX, normY);
  };

  return (
    <div
      data-testid="battle-circular-minimap"
      className="relative rounded-full p-[3.5px] classic-minimap-bezel select-none"
      style={{
        width: `${sizePx}px`,
        height: `${sizePx}px`,
      }}
    >
      <svg
        viewBox={`0 0 ${mapSvgSize} ${mapSvgSize}`}
        onClick={handleClick}
        role="img"
        aria-label="전장 원형 미니맵"
        className="w-full h-full rounded-full cursor-pointer border border-[#2C3135] bg-[#556E78]"
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx="50" cy="50" r="46" />
          </clipPath>
          <radialGradient id={seaGradId} cx="46%" cy="44%" r="58%">
            <stop offset="0%" stopColor={isNavalMap ? '#7FA2A8' : '#7A9BA6'} />
            <stop offset="72%" stopColor={isNavalMap ? '#567880' : '#4C6B77'} />
            <stop offset="100%" stopColor="#2A404A" />
          </radialGradient>
        </defs>

        {/* Outer ocean/coastal background */}
        <circle cx="50" cy="50" r="47" fill={`url(#${seaGradId})`} />

        <g clipPath={`url(#${clipId})`}>
          {/* Soft painterly continent backdrop behind the board tiles */}
          {!isNavalMap && (
            <ellipse
              cx="50"
              cy="49"
              rx="41"
              ry="37"
              fill="#8B8D6D"
              opacity="0.88"
            />
          )}

          {/* Blended terrain tiles */}
          {tiles.map((row, y) =>
            row.map((terrain, x) => (
              <rect
                key={`mm_${x}_${y}`}
                x={pad + x * cellW}
                y={pad + y * cellH}
                width={cellW + 0.6}
                height={cellH + 0.6}
                rx={terrain === 'FORTRESS' ? 0.5 : 1.1}
                fill={MINIMAP_TERRAIN_COLOR[terrain] ?? '#7C8460'}
                opacity={terrain === 'RIVER' ? 0.94 : 0.92}
              />
            ))
          )}

          {/* Subtle board perimeter outline */}
          <rect
            x={pad}
            y={pad}
            width={inner}
            height={inner}
            fill="none"
            stroke="rgba(30, 32, 26, 0.55)"
            strokeWidth="0.8"
          />

          {/* Alive Units (high-contrast square pips with dark borders matching Photo 6) */}
          {units.map((u) => {
            if (u.hp <= 0) return null;
            const cx = pad + (u.x + 0.5) * cellW;
            const cy = pad + (u.y + 0.5) * cellH;
            const isSel = u.uid === selectedUid;
            const aura = auraEnabled ? resolveUnitBattleAura(u) : null;
            const dotColor = u.team === 'ALLY' ? '#1E76E0' : u.isBoss ? '#FACC15' : '#DC2626';
            const size = isSel ? 4.8 : u.isBoss ? 4.4 : 3.4;
            return (
              <g key={`mm_u_${u.uid}`}>
                {u.isBoss && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="4.8"
                    fill="none"
                    stroke="#FEF08A"
                    strokeWidth="0.9"
                    className="anim-minimap-boss"
                  />
                )}
                {aura && !u.isBoss && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="3.4"
                    fill="none"
                    stroke={aura.primaryHex}
                    strokeWidth="0.7"
                    opacity="0.85"
                  />
                )}
                <rect
                  x={cx - size / 2}
                  y={cy - size / 2}
                  width={size}
                  height={size}
                  rx="0.6"
                  fill={dotColor}
                  stroke={isSel ? '#FFFFFF' : '#111316'}
                  strokeWidth={isSel ? 0.95 : 0.65}
                />
              </g>
            );
          })}

          {/* Crisp white camera viewport rectangle (Photo 6) */}
          {viewportRect && (
            <rect
              x={pad + viewportRect.xPct * inner}
              y={pad + viewportRect.yPct * inner}
              width={Math.max(5, Math.min(inner, viewportRect.wPct * inner))}
              height={Math.max(5, Math.min(inner, viewportRect.hPct * inner))}
              fill="rgba(255, 255, 255, 0.08)"
              stroke="#FFFFFF"
              strokeWidth="1.05"
              strokeDasharray="2.5 1.5"
            />
          )}
        </g>

        {/* Compass bezel ticks & subtle cardinal diamond markers */}
        {[0, 90, 180, 270].map((deg) => (
          <line
            key={deg}
            x1="50"
            y1="2.2"
            x2="50"
            y2="5.4"
            stroke="#22262A"
            strokeWidth="1.4"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="0.75" />
        <text x="50" y="9.2" textAnchor="middle" fill="#181C20" stroke="#F1F5F9" strokeWidth="0.25" fontSize="5.8" fontWeight="900">북</text>
      </svg>

      {onToggleCollapse && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleCollapse();
          }}
          title="미니맵 숨기기"
          aria-label="미니맵 숨기기"
          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#24282C] border border-[#AEB7BE] text-[9px] font-bold text-[#F1F5F9] hover:bg-[#3A4046] flex items-center justify-center cursor-pointer shadow"
        >
          ×
        </button>
      )}
    </div>
  );
});
