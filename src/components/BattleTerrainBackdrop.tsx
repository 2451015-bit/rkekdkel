import React from 'react';
import { TerrainType } from '../types/game';
import { SmartImg } from './SmartImg';

interface BattleTerrainBackdropProps {
  tiles: TerrainType[][];
  cols: number;
  rows: number;
}

const CLASSIC_BATTLEFIELD_MAP = '/src/assets/images/classic_battlefield_map_1798171506224.jpg';

/**
 * Classic top-down painted Three Kingdoms tactical map backdrop matching the
 * warm walnut/bronze battlefield aesthetic. Uses the pre-optimized WebP map
 * image with subtle cartographic grid lines for crisp 60fps rendering.
 */
export const BattleTerrainBackdrop: React.FC<BattleTerrainBackdropProps> = React.memo(({
  tiles,
  cols,
  rows,
}) => {
  const isNavalMap = React.useMemo(() => {
    let riverCount = 0;
    let total = 0;
    for (let y = 0; y < tiles.length; y++) {
      const r = tiles[y];
      if (!r) continue;
      for (let x = 0; x < r.length; x++) {
        total++;
        if (r[x] === 'RIVER') riverCount++;
      }
    }
    return total > 0 ? riverCount / total >= 0.45 : false;
  }, [tiles]);

  const gridLinePaths = React.useMemo(() => {
    if (cols <= 0 || rows <= 0) return '';
    const lines: string[] = [];
    const cw = 100 / cols;
    const ch = 100 / rows;
    for (let x = 1; x < cols; x++) {
      const px = (x * cw).toFixed(3);
      lines.push(`M${px},0 L${px},100`);
    }
    for (let y = 1; y < rows; y++) {
      const py = (y * ch).toFixed(3);
      lines.push(`M0,${py} L100,${py}`);
    }
    return lines.join(' ');
  }, [cols, rows]);

  const subtleTintCells = React.useMemo(() => {
    const rects: { key: string; x: number; y: number; w: number; h: number; fill: string }[] = [];
    if (cols <= 0 || rows <= 0) return rects;
    const cw = 100 / cols;
    const ch = 100 / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const t = tiles[y]?.[x] ?? 'PLAIN';
        if (t === 'RIVER') {
          rects.push({
            key: `t_${x}_${y}`,
            x: x * cw,
            y: y * ch,
            w: cw,
            h: ch,
            fill: 'rgba(32, 92, 118, 0.34)',
          });
        } else if (t === 'SCORCHED') {
          rects.push({
            key: `t_${x}_${y}`,
            x: x * cw,
            y: y * ch,
            w: cw,
            h: ch,
            fill: 'rgba(84, 38, 22, 0.42)',
          });
        } else if (t === 'MOUNTAIN') {
          rects.push({
            key: `t_${x}_${y}`,
            x: x * cw,
            y: y * ch,
            w: cw,
            h: ch,
            fill: 'rgba(54, 48, 40, 0.16)',
          });
        } else if (t === 'FOREST') {
          rects.push({
            key: `t_${x}_${y}`,
            x: x * cw,
            y: y * ch,
            w: cw,
            h: ch,
            fill: 'rgba(26, 56, 28, 0.18)',
          });
        }
      }
    }
    return rects;
  }, [tiles, cols, rows]);

  return (
    <div
      aria-hidden="true"
      data-testid="battle-painted-terrain-backdrop"
      data-map-mode={isNavalMap ? 'NAVAL' : 'LAND'}
      className="pointer-events-none absolute inset-0 overflow-hidden z-0 bg-[#2C3322]"
      style={{ contain: 'strict' }}
    >
      <SmartImg
        src={CLASSIC_BATTLEFIELD_MAP}
        alt=""
        loading="eager"
        className="w-full h-full object-cover select-none"
      />

      {isNavalMap && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(22, 68, 92, 0.56) 0%, rgba(16, 54, 78, 0.62) 55%, rgba(12, 42, 64, 0.68) 100%)',
          }}
        />
      )}

      {/* Subtle warm edge vignette matching classic walnut battlefield frame */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, transparent 56%, rgba(18, 13, 8, 0.42) 100%)',
        }}
      />

      {/* Ultra-lightweight SVG tactical grid overlay & subtle terrain hints */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full block"
      >
        {subtleTintCells.map((r) => (
          <rect
            key={r.key}
            x={r.x}
            y={r.y}
            width={r.w}
            height={r.h}
            fill={r.fill}
          />
        ))}
        {gridLinePaths && (
          <>
            <path
              d={gridLinePaths}
              fill="none"
              stroke="rgba(16, 12, 8, 0.28)"
              strokeWidth="0.22"
            />
            <path
              d={gridLinePaths}
              fill="none"
              stroke="rgba(246, 226, 184, 0.16)"
              strokeWidth="0.1"
            />
          </>
        )}
      </svg>
    </div>
  );
});
