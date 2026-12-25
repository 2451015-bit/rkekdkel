import React from 'react';
import { TerrainType } from '../types/game';

interface BattleTerrainBackdropProps {
  tiles: TerrainType[][];
  cols: number;
  rows: number;
}

/**
 * Deterministic tile hash so adjacent terrain tiles look richly hand-painted
 * and naturally varied without flickering or runtime noise generation.
 */
function tileHash(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Full-canvas classic Three Kingdoms SRPG painted tilemap backdrop.
 * Every single grid tile directly paints its TRUE terrain type (초원/숲/강/물가/늪/산/성채/화계)
 * with smooth shoreline/bank transitions, lush gradients, and crisp cartographic gridlines.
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
        if (r[x] === 'RIVER' || r[x] === 'WATERSIDE') riverCount++;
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

  const terrainCells = React.useMemo(() => {
    const rects: {
      key: string;
      x: number;
      y: number;
      w: number;
      h: number;
      fill: string;
      overlayOpacity?: number;
      overlayColor?: string;
    }[] = [];
    if (cols <= 0 || rows <= 0) return rects;
    const cw = 100 / cols;
    const ch = 100 / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const t = tiles[y]?.[x] ?? 'PLAIN';
        const h = tileHash(x, y);
        let fill = h > 0.65 ? 'url(#srpg-plain-a)' : h > 0.3 ? 'url(#srpg-plain-b)' : 'url(#srpg-plain-c)';
        let overlayColor: string | undefined;
        let overlayOpacity: number | undefined;

        if (t === 'FOREST') {
          fill = h > 0.5 ? 'url(#srpg-forest-a)' : 'url(#srpg-forest-b)';
        } else if (t === 'RIVER') {
          fill = h > 0.5 ? 'url(#srpg-river-a)' : 'url(#srpg-river-b)';
        } else if (t === 'WATERSIDE') {
          fill = h > 0.5 ? 'url(#srpg-waterside-a)' : 'url(#srpg-waterside-b)';
        } else if (t === 'SWAMP') {
          fill = h > 0.5 ? 'url(#srpg-swamp-a)' : 'url(#srpg-swamp-b)';
        } else if (t === 'MOUNTAIN') {
          fill = h > 0.5 ? 'url(#srpg-mountain-a)' : 'url(#srpg-mountain-b)';
        } else if (t === 'FORTRESS') {
          fill = 'url(#srpg-fortress)';
        } else if (t === 'SCORCHED') {
          fill = 'url(#srpg-scorched)';
        } else if (h > 0.78) {
          overlayColor = '#8BA950';
          overlayOpacity = 0.14;
        } else if (h < 0.18) {
          overlayColor = '#3C5422';
          overlayOpacity = 0.12;
        }

        rects.push({
          key: `t_${x}_${y}`,
          x: x * cw,
          y: y * ch,
          w: cw + 0.04,
          h: ch + 0.04,
          fill,
          overlayColor,
          overlayOpacity,
        });
      }
    }
    return rects;
  }, [tiles, cols, rows]);

  // Smooth shoreline, riverbank, swamp-edge, and forest-edge border strips so terrain zones read seamlessly
  const transitionEdges = React.useMemo(() => {
    const edges: {
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke: string;
      strokeWidth: number;
    }[] = [];
    if (cols <= 0 || rows <= 0) return edges;
    const cw = 100 / cols;
    const ch = 100 / rows;
    const dirs: [number, number, number, number, number, number][] = [
      [0, -1, 0, 0, cw, 0],
      [0, 1, 0, ch, cw, ch],
      [-1, 0, 0, 0, 0, ch],
      [1, 0, cw, 0, cw, ch],
    ];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const t = tiles[y]?.[x] ?? 'PLAIN';
        if (t !== 'WATERSIDE' && t !== 'SWAMP' && t !== 'RIVER' && t !== 'FORTRESS') continue;
        for (const [dx, dy, ox1, oy1, ox2, oy2] of dirs) {
          const nt = tiles[y + dy]?.[x + dx];
          if (!nt || nt === t) continue;
          if (t === 'RIVER' && nt !== 'WATERSIDE') {
            // Earth embankment + crisp shallow foam rim where deep river hits land
            edges.push({
              key: `b_${x}_${y}_${dx}_${dy}`,
              x1: x * cw + ox1,
              y1: y * ch + oy1,
              x2: x * cw + ox2,
              y2: y * ch + oy2,
              stroke: '#8A7348',
              strokeWidth: 0.72,
            });
            edges.push({
              key: `f_${x}_${y}_${dx}_${dy}`,
              x1: x * cw + ox1,
              y1: y * ch + oy1,
              x2: x * cw + ox2,
              y2: y * ch + oy2,
              stroke: 'rgba(186, 238, 255, 0.55)',
              strokeWidth: 0.28,
            });
          } else if (t === 'WATERSIDE') {
            edges.push({
              key: `w_${x}_${y}_${dx}_${dy}`,
              x1: x * cw + ox1,
              y1: y * ch + oy1,
              x2: x * cw + ox2,
              y2: y * ch + oy2,
              stroke: nt === 'RIVER' ? 'rgba(204, 248, 255, 0.72)' : 'rgba(214, 190, 134, 0.85)',
              strokeWidth: nt === 'RIVER' ? 0.36 : 0.62,
            });
          } else if (t === 'SWAMP') {
            edges.push({
              key: `s_${x}_${y}_${dx}_${dy}`,
              x1: x * cw + ox1,
              y1: y * ch + oy1,
              x2: x * cw + ox2,
              y2: y * ch + oy2,
              stroke: 'rgba(92, 98, 52, 0.78)',
              strokeWidth: 0.58,
            });
          } else if (t === 'FORTRESS') {
            edges.push({
              key: `c_${x}_${y}_${dx}_${dy}`,
              x1: x * cw + ox1,
              y1: y * ch + oy1,
              x2: x * cw + ox2,
              y2: y * ch + oy2,
              stroke: 'rgba(212, 182, 124, 0.72)',
              strokeWidth: 0.42,
            });
          }
        }
      }
    }
    return edges;
  }, [tiles, cols, rows]);

  return (
    <div
      aria-hidden="true"
      data-testid="battle-painted-terrain-backdrop"
      data-map-mode={isNavalMap ? 'NAVAL' : 'LAND'}
      className="pointer-events-none absolute inset-0 overflow-hidden z-0 bg-[#3B5224]"
      style={{ contain: 'strict' }}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full block"
      >
        <defs>
          {/* 초원 (PLAIN) — Classic sunlit Three Kingdoms meadow greens */}
          <linearGradient id="srpg-plain-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7EA34D" />
            <stop offset="55%" stopColor="#6D913F" />
            <stop offset="100%" stopColor="#5C7D34" />
          </linearGradient>
          <linearGradient id="srpg-plain-b" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#65883A" />
            <stop offset="50%" stopColor="#769A46" />
            <stop offset="100%" stopColor="#5F8236" />
          </linearGradient>
          <linearGradient id="srpg-plain-c" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#799E49" />
            <stop offset="55%" stopColor="#688A3B" />
            <stop offset="100%" stopColor="#587631" />
          </linearGradient>

          {/* 숲 (FOREST) — Rich deep moss woodland ground */}
          <radialGradient id="srpg-forest-a" cx="46%" cy="44%" r="72%">
            <stop offset="0%" stopColor="#4B6E30" />
            <stop offset="58%" stopColor="#355222" />
            <stop offset="100%" stopColor="#243A17" />
          </radialGradient>
          <radialGradient id="srpg-forest-b" cx="55%" cy="48%" r="72%">
            <stop offset="0%" stopColor="#44652B" />
            <stop offset="60%" stopColor="#2E4A1E" />
            <stop offset="100%" stopColor="#1F3414" />
          </radialGradient>

          {/* 물/강 (RIVER) — Deep cerulean-cobalt SRPG river water */}
          <linearGradient id="srpg-river-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1B688E" />
            <stop offset="48%" stopColor="#1F7EA3" />
            <stop offset="100%" stopColor="#124F70" />
          </linearGradient>
          <linearGradient id="srpg-river-b" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#185E82" />
            <stop offset="52%" stopColor="#2388AD" />
            <stop offset="100%" stopColor="#104868" />
          </linearGradient>

          {/* 물가 (WATERSIDE) — Warm sand bank fading into clear turquoise shallows */}
          <linearGradient id="srpg-waterside-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D3B982" />
            <stop offset="30%" stopColor="#B8C89E" />
            <stop offset="60%" stopColor="#4EB5C4" />
            <stop offset="100%" stopColor="#1F7D9B" />
          </linearGradient>
          <linearGradient id="srpg-waterside-b" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#CBB07A" />
            <stop offset="32%" stopColor="#9ECBB6" />
            <stop offset="62%" stopColor="#3DA4B8" />
            <stop offset="100%" stopColor="#1A6E8C" />
          </linearGradient>

          {/* 늪 (SWAMP) — Murky olive-peat bog with dark stagnant center pool */}
          <radialGradient id="srpg-swamp-a" cx="50%" cy="52%" r="68%">
            <stop offset="0%" stopColor="#20311B" />
            <stop offset="48%" stopColor="#384B27" />
            <stop offset="82%" stopColor="#5D6735" />
            <stop offset="100%" stopColor="#494526" />
          </radialGradient>
          <radialGradient id="srpg-swamp-b" cx="46%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#1D2B19" />
            <stop offset="50%" stopColor="#324424" />
            <stop offset="84%" stopColor="#586130" />
            <stop offset="100%" stopColor="#423F24" />
          </radialGradient>

          {/* 산 (MOUNTAIN) — Stratified ochre-slate alpine slopes */}
          <linearGradient id="srpg-mountain-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#857761" />
            <stop offset="52%" stopColor="#635847" />
            <stop offset="100%" stopColor="#433C31" />
          </linearGradient>
          <linearGradient id="srpg-mountain-b" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C705C" />
            <stop offset="55%" stopColor="#5C5244" />
            <stop offset="100%" stopColor="#3E372D" />
          </linearGradient>

          {/* 성채 (FORTRESS) — Dressed stone rampart courtyard */}
          <linearGradient id="srpg-fortress" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#948772" />
            <stop offset="50%" stopColor="#786C5B" />
            <stop offset="100%" stopColor="#594F42" />
          </linearGradient>

          {/* 화계 (SCORCHED) — Charred ember battlefield */}
          <radialGradient id="srpg-scorched" cx="50%" cy="50%" r="68%">
            <stop offset="0%" stopColor="#4F261A" />
            <stop offset="62%" stopColor="#311912" />
            <stop offset="100%" stopColor="#1F110C" />
          </radialGradient>
        </defs>

        {terrainCells.map((r) => (
          <React.Fragment key={r.key}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={r.fill} />
            {r.overlayColor && (
              <rect
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                fill={r.overlayColor}
                opacity={r.overlayOpacity}
              />
            )}
          </React.Fragment>
        ))}

        {transitionEdges.map((e) => (
          <line
            key={e.key}
            x1={e.x1}
            y1={e.y1}
            x2={e.x2}
            y2={e.y2}
            stroke={e.stroke}
            strokeWidth={e.strokeWidth}
            strokeLinecap="round"
          />
        ))}

        {gridLinePaths && (
          <>
            <path
              d={gridLinePaths}
              fill="none"
              stroke="rgba(16, 20, 10, 0.34)"
              strokeWidth="0.22"
            />
            <path
              d={gridLinePaths}
              fill="none"
              stroke="rgba(248, 232, 184, 0.14)"
              strokeWidth="0.1"
            />
          </>
        )}
      </svg>

      {/* Soft warm battlefield perimeter vignette for depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, transparent 62%, rgba(16, 14, 9, 0.36) 100%)',
        }}
      />
    </div>
  );
});
