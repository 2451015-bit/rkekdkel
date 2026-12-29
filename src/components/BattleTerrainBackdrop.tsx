import React from 'react';
import { TerrainType } from '../types/game';
import { resolveOptimizedAssetUrl } from '../utils/assetUrl';
import { PuyangMapMeta } from './puyangMapData';

export type OpenWorldBiome =
  | 'PUYANG'
  | 'DESERT'
  | 'FOREST'
  | 'FOREST_STREAM'
  | 'FULL_WATER'
  | 'MOUNTAIN';

const LEGACY_BIOMES: OpenWorldBiome[] = [
  'DESERT',
  'FOREST',
  'FOREST_STREAM',
  'FULL_WATER',
  'MOUNTAIN',
];

const BIOME_MAP_ASSETS: Record<Exclude<OpenWorldBiome, 'PUYANG'>, string> = {
  DESERT: '/src/assets/images/openworld_map_desert_1798444646695.jpg',
  FOREST: '/src/assets/images/openworld_map_forest_1798444646262.jpg',
  FOREST_STREAM: '/src/assets/images/openworld_map_forest_stream_1798444646387.jpg',
  FULL_WATER: '/src/assets/images/openworld_map_full_water_1798444646439.jpg',
  MOUNTAIN: '/src/assets/images/openworld_map_mountain_1798443843977.jpg',
};

const BIOME_FALLBACK_BG: Record<OpenWorldBiome, string> = {
  PUYANG: 'linear-gradient(155deg, #6E8738 0%, #5F7930 48%, #4F6828 100%)',
  DESERT: 'linear-gradient(135deg, #c79a52 0%, #dca95a 50%, #9b6c34 100%)',
  FOREST: 'linear-gradient(135deg, #2d5a27 0%, #3d7533 50%, #1e3d1a 100%)',
  FOREST_STREAM: 'linear-gradient(135deg, #2d5c2a 0%, #3e7634 65%, #2a6e82 100%)',
  FULL_WATER: 'linear-gradient(135deg, #0d6296 0%, #1c9ec2 52%, #124d78 100%)',
  MOUNTAIN: 'linear-gradient(135deg, #544d3e 0%, #756b52 50%, #34402a 100%)',
};

/**
 * Picks a battlefield biome. Defaults to the newly overhauled "PUYANG" (복양)
 * tactical battlefield featuring turquoise rivers, misty swamps, forests,
 * sunlit plains, wooden bridge, mountain ridges, and blue-roofed citadels.
 */
export function pickRandomOpenWorldBiome(
  missionTiles?: TerrainType[][],
  roll?: number
): OpenWorldBiome {
  if (typeof roll === 'number') {
    if (missionTiles && missionTiles.length > 0) {
      let water = 0;
      let total = 0;
      for (let y = 0; y < missionTiles.length; y++) {
        const row = missionTiles[y];
        if (!row) continue;
        for (let x = 0; x < row.length; x++) {
          total++;
          if (row[x] === 'RIVER' || row[x] === 'WATERSIDE') water++;
        }
      }
      if (total > 0 && water / total >= 0.48) return 'FULL_WATER';
    }
    const r = Math.abs(roll) % 1;
    return LEGACY_BIOMES[Math.min(LEGACY_BIOMES.length - 1, Math.floor(r * LEGACY_BIOMES.length))];
  }
  return 'PUYANG';
}

/**
 * Synchronizes the actual playable terrain grid to the active open-world biome
 * so terrain mechanics match what the player sees.
 */
export function syncTilesToOpenWorldBiome(
  baseTiles: TerrainType[][],
  biome: OpenWorldBiome
): TerrainType[][] {
  if (biome === 'PUYANG') return baseTiles;
  const rows = baseTiles.length;
  const cols = baseTiles[0]?.length ?? 0;
  if (rows === 0 || cols === 0) return baseTiles;

  return baseTiles.map((row, y) =>
    row.map((cell, x) => {
      const isFortress = cell === 'FORTRESS';
      const isScorched = cell === 'SCORCHED';
      if (isScorched) return 'SCORCHED';

      const h = ((x * 37 + y * 73 + (x ^ y) * 17) & 1023) / 1023;
      const edgeDist = Math.min(x, y, cols - 1 - x, rows - 1 - y);

      if (biome === 'DESERT') {
        if (isFortress) return 'FORTRESS';
        if (cell === 'MOUNTAIN' || (edgeDist === 0 && h > 0.78)) return 'MOUNTAIN';
        return 'PLAIN';
      }

      if (biome === 'FOREST') {
        if (isFortress) return 'FORTRESS';
        if (cell === 'MOUNTAIN' && edgeDist <= 1) return 'MOUNTAIN';
        return h < 0.62 ? 'FOREST' : 'PLAIN';
      }

      if (biome === 'FOREST_STREAM') {
        if (isFortress) return 'FORTRESS';
        const isTinyCornerBrook = x >= cols - 3 && y >= rows - 2 && x + y >= cols + rows - 4;
        if (isTinyCornerBrook) return 'WATERSIDE';
        if (cell === 'MOUNTAIN' && edgeDist <= 1 && x < cols - 3) return 'MOUNTAIN';
        return h < 0.58 ? 'FOREST' : 'PLAIN';
      }

      if (biome === 'FULL_WATER') {
        const isTinyIslet =
          (x === 0 && y === 0) ||
          (x === cols - 1 && y === rows - 1) ||
          (x === 0 && y === rows - 1 && h > 0.6) ||
          (x === cols - 1 && y === 0 && h > 0.6);
        if (isTinyIslet) return 'PLAIN';
        return 'WATERSIDE';
      }

      if (isFortress) return 'FORTRESS';
      if (edgeDist === 0 && h > 0.55) return 'MOUNTAIN';
      if (cell === 'FOREST' || h > 0.7) return 'FOREST';
      return 'PLAIN';
    })
  );
}

/** Deterministic PRNG helper for natural scattered foliage & stone details */
function seededRand(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Painterly top-down Puyang (복양) SVG terrain map matching all 5 reference screenshots:
 * turquoise-jade winding rivers, pale purple-gray misty swamps, sunlit olive plains,
 * golden dirt roads, wooden plank bridge, layered rocky mountain cliffs, lush deciduous
 * forest canopies, and iconic blue-roofed walled citadels.
 */
const PuyangPaintedTerrainSvg: React.FC<{
  meta: PuyangMapMeta;
  tiles: TerrainType[][];
}> = React.memo(({ meta, tiles }) => {
  const { cols, rows } = meta;
  const vbW = cols * 100;
  const vbH = rows * 100;

  // Build smooth SVG polyline paths for the northern & southern rivers
  const makeRiverPath = (yArr: number[], offsetY = 0) => {
    if (yArr.length === 0) return '';
    const pts = yArr.map((ry, x) => ({
      x: (x + 0.5) * 100,
      y: (ry + 0.5) * 100 + offsetY,
    }));
    let d = `M ${-60} ${pts[0].y + 12}`;
    d += ` L ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const mx = (prev.x + curr.x) / 2;
      const my = (prev.y + curr.y) / 2;
      d += ` Q ${prev.x} ${prev.y} ${mx} ${my}`;
    }
    const last = pts[pts.length - 1];
    d += ` T ${last.x + 80} ${last.y - 6}`;
    return d;
  };

  const northRiverPath = React.useMemo(() => makeRiverPath(meta.northernRiverY), [meta.northernRiverY]);
  const southRiverPath = React.useMemo(() => makeRiverPath(meta.southernRiverY), [meta.southernRiverY]);

  // Sunlit olive grass variation patches
  const grassPatches = React.useMemo(() => {
    const out: { x: number; y: number; rx: number; ry: number; color: string; op: number }[] = [];
    for (let i = 0; i < cols * rows; i++) {
      const r1 = seededRand(i * 3 + 1);
      const r2 = seededRand(i * 3 + 2);
      const r3 = seededRand(i * 3 + 3);
      if (r1 > 0.45) continue;
      out.push({
        x: r2 * vbW,
        y: r3 * vbH,
        rx: 70 + r1 * 160,
        ry: 55 + r2 * 110,
        color: i % 2 === 0 ? '#9EB152' : '#4E6B28',
        op: i % 2 === 0 ? 0.24 : 0.2,
      });
    }
    return out;
  }, [cols, rows, vbW, vbH]);

  // Scattered painterly trees on FOREST tiles (avoiding river, bridge, road, fortress center)
  const treeList = React.useMemo(() => {
    const trees: { cx: number; cy: number; r: number; tone: number }[] = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const t = tiles[y]?.[x];
        if (t !== 'FOREST') continue;
        const count = 4;
        for (let k = 0; k < count; k++) {
          const rx = seededRand(x * 31 + y * 97 + k * 13);
          const ry = seededRand(x * 53 + y * 41 + k * 29);
          const rs = seededRand(x * 19 + y * 71 + k * 43);
          trees.push({
            cx: x * 100 + 16 + rx * 68,
            cy: y * 100 + 16 + ry * 68,
            r: 13 + rs * 11,
            tone: Math.floor(rs * 3),
          });
        }
      }
    }
    // Also tuck a few sparse bushes along plains edges for natural transition (like IMG_8930-8934)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const t = tiles[y]?.[x];
        if (t !== 'PLAIN' || meta.roadKeys.has(`${x},${y}`)) continue;
        const r = seededRand(x * 89 + y * 17);
        if (r < 0.45) {
          trees.push({
            cx: x * 100 + 12 + r * 72,
            cy: y * 100 + 14 + seededRand(x * 13 + y * 61) * 70,
            r: 9 + r * 8,
            tone: 1,
          });
        }
      }
    }
    return trees;
  }, [tiles, cols, rows, meta.roadKeys]);

  // Road centerlines
  const mainRoadX = (meta.mainRoadX + 0.5) * 100;
  const southRoadY = (Math.max(rows - 2, 1) + 0.5) * 100;
  const southRoadStartX = Math.max(1, Math.floor(cols * 0.12)) * 100;

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full block"
    >
      <defs>
        <linearGradient id="py-grass-base" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7C943B" />
          <stop offset="50%" stopColor="#6B8333" />
          <stop offset="100%" stopColor="#586F2A" />
        </linearGradient>
        <linearGradient id="py-river-deep" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1B8F8E" />
          <stop offset="50%" stopColor="#1EB5AF" />
          <stop offset="100%" stopColor="#157A7E" />
        </linearGradient>
        <radialGradient id="py-swamp-mist" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#B8A9BC" stopOpacity="0.82" />
          <stop offset="48%" stopColor="#9B8BA2" stopOpacity="0.62" />
          <stop offset="82%" stopColor="#817887" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#6B7542" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="py-swamp-wisp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E6DEE9" stopOpacity="0.48" />
          <stop offset="65%" stopColor="#B9ABBF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#9B8BA2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="py-road-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C1A55C" stopOpacity="0" />
          <stop offset="22%" stopColor="#CEB267" stopOpacity="0.86" />
          <stop offset="50%" stopColor="#DEC278" stopOpacity="0.96" />
          <stop offset="78%" stopColor="#CEB267" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#C1A55C" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="py-road-grad-h" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#C1A55C" stopOpacity="0" />
          <stop offset="22%" stopColor="#CEB267" stopOpacity="0.82" />
          <stop offset="50%" stopColor="#DEC278" stopOpacity="0.94" />
          <stop offset="78%" stopColor="#CEB267" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#C1A55C" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 1. Sunlit olive-moss grass meadow */}
      <rect x="0" y="0" width={vbW} height={vbH} fill="url(#py-grass-base)" />
      {grassPatches.map((p, idx) => (
        <ellipse
          key={`gp_${idx}`}
          cx={p.x}
          cy={p.y}
          rx={p.rx}
          ry={p.ry}
          fill={p.color}
          opacity={p.op}
        />
      ))}

      {/* 2. Winding turquoise rivers (물가/강) with sandy shoreline & aqua shallows */}
      {[northRiverPath, southRiverPath].map((d, idx) => (
        <g key={`rv_${idx}`}>
          {/* Soft sandy bank / shoreline */}
          <path d={d} fill="none" stroke="#B7A870" strokeWidth="112" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
          {/* Shallow turquoise rim */}
          <path d={d} fill="none" stroke="#48C9BE" strokeWidth="92" strokeLinecap="round" strokeLinejoin="round" opacity="0.92" />
          {/* Main deep turquoise-jade channel */}
          <path d={d} fill="none" stroke="url(#py-river-deep)" strokeWidth="74" strokeLinecap="round" strokeLinejoin="round" />
          {/* Subtle brighter inner water current sheen */}
          <path d={d} fill="none" stroke="#7AE8DC" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="36 52" opacity="0.34" />
        </g>
      ))}

      {/* Shallow bank glow around explicit WATERSIDE tiles */}
      {tiles.map((row, y) =>
        row.map((t, x) =>
          t === 'WATERSIDE' ? (
            <ellipse
              key={`ws_${x}_${y}`}
              cx={x * 100 + 50}
              cy={y * 100 + 50}
              rx={56}
              ry={44}
              fill="#46C9BF"
              opacity="0.36"
            />
          ) : null
        )
      )}

      {/* 3. Pale purple-gray misty swamp patches (안개낀지형 / 늪) */}
      {meta.swampClusters.map((sc, idx) => (
        <g key={`sw_${idx}`}>
          <ellipse
            cx={sc.cx * 100}
            cy={sc.cy * 100}
            rx={sc.rx * 112}
            ry={sc.ry * 108}
            fill="url(#py-swamp-mist)"
          />
          <ellipse
            cx={(sc.cx - 0.3) * 100}
            cy={(sc.cy - 0.15) * 100}
            rx={sc.rx * 68}
            ry={sc.ry * 52}
            fill="url(#py-swamp-wisp)"
          />
        </g>
      ))}
      {tiles.map((row, y) =>
        row.map((t, x) =>
          t === 'SWAMP' ? (
            <ellipse
              key={`swt_${x}_${y}`}
              cx={x * 100 + 50}
              cy={y * 100 + 50}
              rx={56}
              ry={46}
              fill="#A898AF"
              opacity="0.28"
            />
          ) : null
        )
      )}

      {/* 4. Golden dirt road network connecting spawn zones, citadels & bridge */}
      <rect x={mainRoadX - 42} y={0} width={84} height={vbH} fill="url(#py-road-grad)" />
      <rect x={southRoadStartX} y={southRoadY - 38} width={vbW - southRoadStartX - 60} height={76} fill="url(#py-road-grad-h)" />

      {/* 5. Wooden plank bridge crossing southern river (다리 — matches IMG_8931) */}
      {meta.bridgeCoords.map((b) => {
        const bx = b.x * 100 + 16;
        const by = b.y * 100 - 12;
        const bw = 68;
        const bh = 124;
        return (
          <g key={`br_${b.x}_${b.y}`}>
            {/* Bridge drop shadow on turquoise water */}
            <rect x={bx + 6} y={by + 6} width={bw} height={bh} rx="4" fill="rgba(10, 42, 46, 0.42)" />
            {/* Main timber deck */}
            <rect x={bx} y={by} width={bw} height={bh} rx="3" fill="#A67A44" stroke="#4F3315" strokeWidth="2.8" />
            {/* Wooden horizontal planks */}
            {Array.from({ length: 10 }).map((_, pi) => (
              <line
                key={pi}
                x1={bx + 3}
                y1={by + 10 + pi * 11}
                x2={bx + bw - 3}
                y2={by + 10 + pi * 11}
                stroke={pi % 2 === 0 ? '#6E4720' : '#85592A'}
                strokeWidth="2.1"
              />
            ))}
            {/* Side wooden rails */}
            <rect x={bx - 3} y={by} width={9} height={bh} rx="2" fill="#7D5428" stroke="#3D260F" strokeWidth="2" />
            <rect x={bx + bw - 6} y={by} width={9} height={bh} rx="2" fill="#7D5428" stroke="#3D260F" strokeWidth="2" />
            {/* Four corner bridge pilings */}
            {[
              [bx + 1.5, by + 4],
              [bx + bw - 1.5, by + 4],
              [bx + 1.5, by + bh - 4],
              [bx + bw - 1.5, by + bh - 4],
            ].map(([px, py], pIdx) => (
              <circle key={pIdx} cx={px} cy={py} r="7.5" fill="#5D3A1A" stroke="#2D1B0B" strokeWidth="2" />
            ))}
          </g>
        );
      })}

      {/* 6. Rugged rocky mountain ridges (산 — matches IMG_8931 & IMG_8932) */}
      {tiles.map((row, y) =>
        row.map((t, x) => {
          if (t !== 'MOUNTAIN') return null;
          const ox = x * 100;
          const oy = y * 100;
          return (
            <g key={`mt_${x}_${y}`}>
              <ellipse cx={ox + 52} cy={oy + 76} rx={48} ry={22} fill="rgba(20, 22, 14, 0.42)" />
              {/* Back peak */}
              <polygon
                points={`${ox + 4},${oy + 84} ${ox + 34},${oy + 22} ${ox + 68},${oy + 84}`}
                fill="#7D755C"
                stroke="#3A3426"
                strokeWidth="2"
              />
              <polygon
                points={`${ox + 34},${oy + 22} ${ox + 46},${oy + 84} ${ox + 68},${oy + 84}`}
                fill="#4D4838"
              />
              {/* Main lit front ridge */}
              <polygon
                points={`${ox + 26},${oy + 90} ${ox + 60},${oy + 16} ${ox + 96},${oy + 90}`}
                fill="#9E9472"
                stroke="#3E3727"
                strokeWidth="2.2"
              />
              <polygon
                points={`${ox + 60},${oy + 16} ${ox + 70},${oy + 90} ${ox + 96},${oy + 90}`}
                fill="#59523F"
              />
              {/* Bright ridge snow/limestone highlight */}
              <polyline
                points={`${ox + 45},${oy + 50} ${ox + 60},${oy + 18} ${ox + 65},${oy + 45}`}
                fill="none"
                stroke="#D4CAA8"
                strokeWidth="2.4"
                opacity="0.72"
              />
            </g>
          );
        })
      )}

      {/* 7. Lush painterly deciduous forest canopies (숲) */}
      {treeList.map((tr, idx) => {
        const fillMain = tr.tone === 0 ? '#2D5821' : tr.tone === 1 ? '#3F6E27' : '#4C7C2E';
        const fillLight = tr.tone === 0 ? '#4E8232' : tr.tone === 1 ? '#649339' : '#74A342';
        return (
          <g key={`tr_${idx}`}>
            {/* Directional ground shadow */}
            <ellipse cx={tr.cx + 5} cy={tr.cy + 8} rx={tr.r * 0.92} ry={tr.r * 0.52} fill="rgba(16, 26, 10, 0.34)" />
            {/* Dark outer crown */}
            <circle cx={tr.cx} cy={tr.cy} r={tr.r} fill="#1E3C16" />
            {/* Mid green foliage */}
            <circle cx={tr.cx - 1.5} cy={tr.cy - 2} r={tr.r * 0.86} fill={fillMain} />
            {/* Sunlit top-left foliage highlight */}
            <circle cx={tr.cx - tr.r * 0.25} cy={tr.cy - tr.r * 0.28} r={tr.r * 0.45} fill={fillLight} opacity="0.88" />
          </g>
        );
      })}

      {/* 8. Detailed top-down blue-roofed walled citadels (성채 — matches IMG_8930, 8932, 8934) */}
      {meta.fortressCoords.map((f) => {
        const cx = f.x * 100 + 50;
        const cy = f.y * 100 + 50;
        return (
          <g key={`ft_${f.x}_${f.y}`}>
            {/* Grounded outer moat shadow */}
            <rect x={cx - 42} y={cy - 34} width={86} height={74} rx="6" fill="rgba(16, 14, 10, 0.48)" />
            {/* Stone outer rampart walls */}
            <rect x={cx - 40} y={cy - 36} width={80} height={72} rx="4" fill="#9E9686" stroke="#362F24" strokeWidth="2.8" />
            {/* Inner sandy courtyard */}
            <rect x={cx - 30} y={cy - 26} width={60} height={52} rx="2" fill="#B69F72" stroke="#5A4D38" strokeWidth="1.6" />
            {/* Subtle courtyard cross paths */}
            <rect x={cx - 5} y={cy - 26} width={10} height={52} fill="#CCBA8E" opacity="0.65" />
            <rect x={cx - 30} y={cy - 4} width={60} height={8} fill="#CCBA8E" opacity="0.65" />
            {/* Central red-orange command pavilion */}
            <rect x={cx - 14} y={cy - 13} width={28} height={24} rx="2" fill="#B84B28" stroke="#3D1C0E" strokeWidth="2" />
            <line x1={cx - 14} y1={cy - 1} x2={cx + 14} y2={cy - 1} stroke="#F5C468" strokeWidth="2" />
            {/* Iconic Four Blue-Tiled Gatehouse Roofs */}
            {/* North Gate */}
            <rect x={cx - 16} y={cy - 42} width={32} height={13} rx="2" fill="#24529B" stroke="#10254A" strokeWidth="1.8" />
            {/* South Gate */}
            <rect x={cx - 15} y={cy + 29} width={30} height={12} rx="2" fill="#24529B" stroke="#10254A" strokeWidth="1.8" />
            {/* West Watchtower */}
            <rect x={cx - 44} y={cy - 18} width={14} height={36} rx="2" fill="#1E4788" stroke="#0F2344" strokeWidth="1.8" />
            {/* East Watchtower */}
            <rect x={cx + 30} y={cy - 18} width={14} height={36} rx="2" fill="#1E4788" stroke="#0F2344" strokeWidth="1.8" />
            {/* Roof ridge highlights */}
            <line x1={cx - 13} y1={cy - 36} x2={cx + 13} y2={cy - 36} stroke="#7DB4FA" strokeWidth="1.2" opacity="0.7" />
            <line x1={cx - 12} y1={cy + 35} x2={cx + 12} y2={cy + 35} stroke="#7DB4FA" strokeWidth="1.2" opacity="0.7" />
            <line x1={cx - 37} y1={cy - 15} x2={cx - 37} y2={cy + 15} stroke="#7DB4FA" strokeWidth="1.2" opacity="0.65" />
            <line x1={cx + 37} y1={cy - 15} x2={cx + 37} y2={cy + 15} stroke="#7DB4FA" strokeWidth="1.2" opacity="0.65" />
          </g>
        );
      })}
    </svg>
  );
});

interface BattleTerrainBackdropProps {
  tiles: TerrainType[][];
  cols: number;
  rows: number;
  biome?: OpenWorldBiome;
  puyangMeta?: PuyangMapMeta | null;
}

/**
 * Full-bleed crisp 2D open-world Three Kingdoms battlefield backdrop.
 * Supports both the new painted "PUYANG" (복양) tactical terrain view matching
 * the user's reference screenshots and legacy open-world biome backdrops.
 */
export const BattleTerrainBackdrop: React.FC<BattleTerrainBackdropProps> = React.memo(({
  tiles,
  cols,
  rows,
  biome,
  puyangMeta,
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  const activeBiome: OpenWorldBiome = React.useMemo(() => {
    if (biome) return biome;
    return puyangMeta ? 'PUYANG' : pickRandomOpenWorldBiome(tiles, 0.45);
  }, [biome, puyangMeta, tiles]);

  const mapSrc = React.useMemo(
    () =>
      activeBiome === 'PUYANG'
        ? ''
        : resolveOptimizedAssetUrl(BIOME_MAP_ASSETS[activeBiome]),
    [activeBiome]
  );

  React.useEffect(() => {
    setImgFailed(false);
  }, [mapSrc]);

  const scorchedDecals = React.useMemo(() => {
    if (cols <= 0 || rows <= 0) return [];
    const cw = 100 / cols;
    const ch = 100 / rows;
    const list: { key: string; cx: number; cy: number; rx: number; ry: number }[] = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (tiles[y]?.[x] === 'SCORCHED') {
          list.push({
            key: `sc_${x}_${y}`,
            cx: (x + 0.5) * cw,
            cy: (y + 0.5) * ch,
            rx: cw * 0.72,
            ry: ch * 0.72,
          });
        }
      }
    }
    return list;
  }, [tiles, cols, rows]);

  return (
    <div
      aria-hidden="true"
      data-testid="battle-painted-terrain-backdrop"
      data-map-mode={activeBiome === 'FULL_WATER' ? 'NAVAL' : 'LAND'}
      data-openworld-biome={activeBiome}
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      style={{
        contain: 'strict',
        background: BIOME_FALLBACK_BG[activeBiome],
      }}
    >
      {activeBiome === 'PUYANG' && puyangMeta ? (
        <PuyangPaintedTerrainSvg meta={puyangMeta} tiles={tiles} />
      ) : (
        !imgFailed &&
        mapSrc && (
          <img
            src={mapSrc}
            alt=""
            draggable={false}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center select-none"
            style={{
              filter: 'brightness(1.03) contrast(1.12) saturate(1.14)',
            }}
          />
        )
      )}

      {scorchedDecals.length > 0 && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full block"
        >
          <defs>
            <radialGradient id="srpg-openworld-scorch" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(42, 18, 10, 0.72)" />
              <stop offset="50%" stopColor="rgba(88, 34, 16, 0.36)" />
              <stop offset="100%" stopColor="rgba(20, 10, 6, 0)" />
            </radialGradient>
          </defs>
          {scorchedDecals.map((d) => (
            <ellipse
              key={d.key}
              cx={d.cx}
              cy={d.cy}
              rx={d.rx}
              ry={d.ry}
              fill="url(#srpg-openworld-scorch)"
            />
          ))}
        </svg>
      )}

      {/* Minimal clarity-preserving rim vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, transparent 74%, rgba(12, 10, 6, 0.16) 100%)',
        }}
      />
    </div>
  );
});
