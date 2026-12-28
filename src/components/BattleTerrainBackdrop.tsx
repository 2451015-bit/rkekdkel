import React from 'react';
import { TerrainType } from '../types/game';
import { resolveOptimizedAssetUrl } from '../utils/assetUrl';

export type OpenWorldBiome =
  | 'DESERT'
  | 'FOREST'
  | 'FOREST_STREAM'
  | 'FULL_WATER'
  | 'MOUNTAIN';

const ALL_BIOMES: OpenWorldBiome[] = [
  'DESERT',
  'FOREST',
  'FOREST_STREAM',
  'FULL_WATER',
  'MOUNTAIN',
];

const BIOME_MAP_ASSETS: Record<OpenWorldBiome, string> = {
  DESERT: '/src/assets/images/openworld_map_desert_1798444646695.jpg',
  FOREST: '/src/assets/images/openworld_map_forest_1798444646262.jpg',
  FOREST_STREAM: '/src/assets/images/openworld_map_forest_stream_1798444646387.jpg',
  FULL_WATER: '/src/assets/images/openworld_map_full_water_1798444646439.jpg',
  MOUNTAIN: '/src/assets/images/openworld_map_mountain_1798443843977.jpg',
};

const BIOME_FALLBACK_BG: Record<OpenWorldBiome, string> = {
  DESERT: 'linear-gradient(135deg, #c79a52 0%, #dca95a 50%, #9b6c34 100%)',
  FOREST: 'linear-gradient(135deg, #2d5a27 0%, #3d7533 50%, #1e3d1a 100%)',
  FOREST_STREAM: 'linear-gradient(135deg, #2d5c2a 0%, #3e7634 65%, #2a6e82 100%)',
  FULL_WATER: 'linear-gradient(135deg, #0d6296 0%, #1c9ec2 52%, #124d78 100%)',
  MOUNTAIN: 'linear-gradient(135deg, #544d3e 0%, #756b52 50%, #34402a 100%)',
};

/**
 * Picks a truly varied bridgeless 2D open-world biome for each battle:
 * - Pure desert (no water)
 * - Pure forest (no water)
 * - Forest with minimal brook (tiny corner waterside only)
 * - Pure water (expansive naval/boat waterside terrain)
 * - Mountain pass
 */
export function pickRandomOpenWorldBiome(
  missionTiles?: TerrainType[][],
  roll?: number
): OpenWorldBiome {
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
    if (total > 0 && water / total >= 0.48) {
      return 'FULL_WATER';
    }
  }
  const r = typeof roll === 'number' ? Math.abs(roll) % 1 : Math.random();
  return ALL_BIOMES[Math.min(ALL_BIOMES.length - 1, Math.floor(r * ALL_BIOMES.length))];
}

/**
 * Synchronizes the actual playable terrain grid to the active open-world biome
 * so terrain mechanics match what the player sees (no phantom water in deserts,
 * minimal stream in forest-stream maps, expansive ship-friendly water in full-water maps).
 */
export function syncTilesToOpenWorldBiome(
  baseTiles: TerrainType[][],
  biome: OpenWorldBiome
): TerrainType[][] {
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
        // Pure desert: zero water, zero forest — open golden dunes & occasional rock ridges
        if (isFortress) return 'FORTRESS';
        if (cell === 'MOUNTAIN' || (edgeDist === 0 && h > 0.78)) return 'MOUNTAIN';
        return 'PLAIN';
      }

      if (biome === 'FOREST') {
        // Pure forest: zero water — lush woodland with sunlit dirt clearings
        if (isFortress) return 'FORTRESS';
        if (cell === 'MOUNTAIN' && edgeDist <= 1) return 'MOUNTAIN';
        return h < 0.62 ? 'FOREST' : 'PLAIN';
      }

      if (biome === 'FOREST_STREAM') {
        // Mostly forest with a very small shallow brook tucked in the far lower-right corner
        if (isFortress) return 'FORTRESS';
        const isTinyCornerBrook = x >= cols - 3 && y >= rows - 2 && x + y >= cols + rows - 4;
        if (isTinyCornerBrook) return 'WATERSIDE';
        if (cell === 'MOUNTAIN' && edgeDist <= 1 && x < cols - 3) return 'MOUNTAIN';
        return h < 0.58 ? 'FOREST' : 'PLAIN';
      }

      if (biome === 'FULL_WATER') {
        // Expansive open water arena favoring boat/naval formations almost everywhere
        const isTinyIslet =
          (x === 0 && y === 0) ||
          (x === cols - 1 && y === rows - 1) ||
          (x === 0 && y === rows - 1 && h > 0.6) ||
          (x === cols - 1 && y === 0 && h > 0.6);
        if (isTinyIslet) return 'PLAIN';
        return edgeDist === 0 ? 'WATERSIDE' : 'WATERSIDE';
      }

      // MOUNTAIN: rocky ridges flanking a broad valley trail (no water)
      if (isFortress) return 'FORTRESS';
      if (edgeDist === 0 && h > 0.55) return 'MOUNTAIN';
      if (cell === 'FOREST' || h > 0.7) return 'FOREST';
      return 'PLAIN';
    })
  );
}

interface BattleTerrainBackdropProps {
  tiles: TerrainType[][];
  cols: number;
  rows: number;
  biome?: OpenWorldBiome;
}

/**
 * Full-bleed crisp 2D open-world Three Kingdoms battlefield backdrop.
 * Zero formal tiles, zero bridges, zero dull haze — vivid, clear painterly maps
 * matching the battle's active terrain biome.
 */
export const BattleTerrainBackdrop: React.FC<BattleTerrainBackdropProps> = React.memo(({
  tiles,
  cols,
  rows,
  biome,
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  const activeBiome: OpenWorldBiome = React.useMemo(() => {
    if (biome) return biome;
    return pickRandomOpenWorldBiome(tiles, 0.45);
  }, [biome, tiles]);

  const mapSrc = React.useMemo(
    () => resolveOptimizedAssetUrl(BIOME_MAP_ASSETS[activeBiome]),
    [activeBiome]
  );

  React.useEffect(() => {
    setImgFailed(false);
  }, [mapSrc]);

  // Only render soft radial decals for dynamic fire-scorch marks (lightweight & bridgeless)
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
      {!imgFailed && (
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
            'radial-gradient(ellipse at 50% 50%, transparent 72%, rgba(12, 10, 6, 0.12) 100%)',
        }}
      />
    </div>
  );
});
