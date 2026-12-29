import { MissionDef, TerrainType } from '../types/game';

/** Canonical Puyang (복양) world dimensions — 40×30 logical tiles of 60×60 px each */
export const PUYANG_WORLD_W = 2400;
export const PUYANG_WORLD_H = 1800;
export const PUYANG_TILE_SIZE = 60;
export const PUYANG_COLS = 40;
export const PUYANG_ROWS = 30;

export interface WorldRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Exact landmark & spawn rectangles specified for the Puyang battlefield */
export const PUYANG_NORTH_FORT_RECT: WorldRect = {
  x: 920,
  y: 120,
  w: 160,
  h: 120,
};

export const PUYANG_ENEMY_SPAWN_RECT: WorldRect = {
  x: 1120,
  y: 260,
  w: 600,
  h: 300,
};

export const PUYANG_ALLY_SPAWN_RECT: WorldRect = {
  x: 780,
  y: 1220,
  w: 600,
  h: 300,
};

export const PUYANG_SPAWN_GRID_COLS = 6;
export const PUYANG_SPAWN_GRID_ROWS = 3;

/** Wooden plank bridge spanning the diagonal southern river */
export const PUYANG_BRIDGE_RECT: WorldRect = {
  x: 1020,
  y: 840,
  w: 120,
  h: 255,
};

/** Initial camera focus shows southern ally spawn zone + wooden bridge (NOT map center) */
export const PUYANG_INITIAL_CAMERA_CENTER = {
  x: 1080,
  y: 1160,
};

export interface PuyangFortressDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tileX: number;
  tileY: number;
  isPrimaryNorth?: boolean;
}

export interface PuyangSwampDef {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rotation: number;
}

export interface PuyangMapMeta {
  worldW: number;
  worldH: number;
  tileSize: number;
  cols: number;
  rows: number;
  tiles: TerrainType[][];
  roadKeys: Set<string>;
  bridgeCoords: { x: number; y: number }[];
  bridgeRect: WorldRect;
  fortresses: PuyangFortressDef[];
  fortressCoords: { x: number; y: number }[];
  enemySpawnRect: WorldRect;
  allySpawnRect: WorldRect;
  enemySpawnCoords: { x: number; y: number }[];
  enemySpawnKeys: Set<string>;
  allySpawnCoords: { x: number; y: number }[];
  allySpawnKeys: Set<string>;
  swampClusters: PuyangSwampDef[];
  northRiverCenterPts: { x: number; y: number }[];
  southRiverCenterPts: { x: number; y: number }[];
  roadPolylines: { x: number; y: number }[][];
  northernRiverY: number[];
  southernRiverY: number[];
  mainRoadX: number;
}

/** Deterministic PRNG helper */
export function puyangNoise(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453123;
  return n - Math.floor(n);
}

/** Smooth 2D value noise in [0, 1] */
export function puyangValueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = puyangNoise(ix, iy);
  const b = puyangNoise(ix + 1, iy);
  const c = puyangNoise(ix, iy + 1);
  const d = puyangNoise(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/**
 * Diagonal turquoise southern river centerline Y for any world X in [0..2400].
 * Runs diagonally from lower-left (near y=1090) across the wooden bridge at (1080, 965)
 * and curves upward toward the right edge (near y=730), matching IMG_8931 & IMG_8934.
 */
export function getPuyangSouthRiverY(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  const diag = 1105 - t * 355;
  const bend1 = Math.sin(t * Math.PI * 2.1 - 0.55) * 62;
  const bend2 = Math.cos(t * Math.PI * 4.2 + 0.9) * 18;
  return diag + bend1 + bend2;
}

/** Half-width of the southern diagonal river in world pixels */
export function getPuyangSouthRiverHalfWidth(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  return 92 + Math.sin(t * Math.PI * 3.0 + 0.4) * 18;
}

/**
 * Northern diagonal river & bay centerline Y for any world X in [0..2400].
 * Sweeps from top-right diagonal toward the northern fortress edge (x=920..1080, y=120..240)
 * and widens into a turquoise bay at the top-left/top-center edge matching IMG_8934.
 */
export function getPuyangNorthRiverY(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  // Lower on the far left (near y=310), curves tightly under the north fortress edge (y≈100) then bends down-right
  const base = 240 - Math.sin(t * Math.PI * 1.15) * 155 + t * 255;
  const bend = Math.sin(t * Math.PI * 3.1 + 1.1) * 38;
  return Math.max(40, Math.min(620, base + bend));
}

export function getPuyangNorthRiverHalfWidth(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  // Slightly wider turquoise cove in the upper-right & upper-left corners (matching IMG_8934)
  return 88 + Math.cos(t * Math.PI * 2.3) * 24;
}

/**
 * Checks whether a world coordinate lies inside the lower-left or lower-right
 * rocky mountain cliffs flanking the southern plain (matching IMG_8931).
 */
export function isInPuyangRockyCliff(wx: number, wy: number): boolean {
  // South-west jagged cliff ridge
  const swEdgeX = 560 - Math.max(0, (1800 - wy) * 0.72) + Math.sin(wy * 0.015) * 36;
  const swEdgeY = 1235 + Math.max(0, (wx - 110) * 0.65) + Math.cos(wx * 0.014) * 32;
  if (wx < swEdgeX && wy > swEdgeY && wy > 1200) return true;

  // South-east jagged cliff ridge
  const seEdgeX = 1835 + Math.max(0, (1800 - wy) * 0.56) + Math.sin(wy * 0.013 + 1.2) * 34;
  const seEdgeY = 1175 + Math.max(0, (2260 - wx) * 0.55) + Math.cos(wx * 0.015 + 0.7) * 30;
  if (wx > seEdgeX && wy > seEdgeY && wy > 1160) return true;

  return false;
}

/** Main winding ochre dirt road polylines in world coordinates */
export const PUYANG_ROAD_POLYLINES: { x: number; y: number }[][] = [
  // Winding main road: South ally spawn -> Bridge -> Central bend -> North enemy spawn -> North fortress gate
  [
    { x: 1080, y: 1800 },
    { x: 1075, y: 1520 },
    { x: 1082, y: 1220 },
    { x: 1080, y: 1090 },
    { x: 1080, y: 840 },
    { x: 1125, y: 710 },
    { x: 1290, y: 635 },
    { x: 1380, y: 550 },
    { x: 1320, y: 425 },
    { x: 1140, y: 315 },
    { x: 1000, y: 235 },
  ],
  // Southern east-west supply road matching IMG_8931
  [
    { x: 380, y: 1245 },
    { x: 640, y: 1195 },
    { x: 900, y: 1185 },
    { x: 1080, y: 1195 },
    { x: 1360, y: 1215 },
    { x: 1680, y: 1175 },
    { x: 2040, y: 1065 },
    { x: 2390, y: 970 },
  ],
  // Northern east branch toward eastern waterside outpost
  [
    { x: 1290, y: 635 },
    { x: 1560, y: 615 },
    { x: 1820, y: 525 },
    { x: 1960, y: 430 },
  ],
];

/** Pale purple-gray misty swamp zones matching IMG_8934 */
export const PUYANG_SWAMP_CLUSTERS: PuyangSwampDef[] = [
  // Prominent northeast river-bend misty marsh right beside enemy spawn & north river
  { cx: 1825, cy: 365, rx: 245, ry: 135, rotation: -0.22 },
  // Northwest misty shore near the primary north fortress
  { cx: 610, cy: 365, rx: 235, ry: 115, rotation: 0.16 },
  // Soft central-west marsh edge just above the diagonal southern river
  { cx: 520, cy: 840, rx: 190, ry: 100, rotation: -0.18 },
];

/** Computes minimum distance from world point (px, py) to any road polyline */
export function distanceToPuyangRoad(px: number, py: number): number {
  let minD = Infinity;
  for (const line of PUYANG_ROAD_POLYLINES) {
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i];
      const b = line[i + 1];
      const vx = b.x - a.x;
      const vy = b.y - a.y;
      const len2 = vx * vx + vy * vy || 1;
      const t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / len2));
      const dx = px - (a.x + t * vx);
      const dy = py - (a.y + t * vy);
      const d = Math.hypot(dx, dy);
      if (d < minD) minD = d;
    }
  }
  return minD;
}

/** Check if world point is inside a given rotated ellipse */
function isInEllipse(px: number, py: number, s: PuyangSwampDef, scale = 1): boolean {
  const dx = px - s.cx;
  const dy = py - s.cy;
  const cos = Math.cos(-s.rotation);
  const sin = Math.sin(-s.rotation);
  const lx = (dx * cos - dy * sin) / (s.rx * scale);
  const ly = (dx * sin + dy * cos) / (s.ry * scale);
  return lx * lx + ly * ly <= 1;
}

export function isInPuyangBridge(wx: number, wy: number): boolean {
  return (
    wx >= PUYANG_BRIDGE_RECT.x &&
    wx <= PUYANG_BRIDGE_RECT.x + PUYANG_BRIDGE_RECT.w &&
    wy >= PUYANG_BRIDGE_RECT.y &&
    wy <= PUYANG_BRIDGE_RECT.y + PUYANG_BRIDGE_RECT.h
  );
}

/** Strategic walled citadels matching the minimap yellow dots & IMG_8934 */
export const PUYANG_FORTRESSES: PuyangFortressDef[] = [
  {
    id: 'puyang_north_citadel',
    ...PUYANG_NORTH_FORT_RECT,
    tileX: Math.floor((PUYANG_NORTH_FORT_RECT.x + PUYANG_NORTH_FORT_RECT.w / 2) / PUYANG_TILE_SIZE),
    tileY: Math.floor((PUYANG_NORTH_FORT_RECT.y + PUYANG_NORTH_FORT_RECT.h / 2) / PUYANG_TILE_SIZE),
    isPrimaryNorth: true,
  },
  {
    id: 'puyang_center_citadel',
    x: 1320,
    y: 620,
    w: 130,
    h: 100,
    tileX: 23,
    tileY: 11,
  },
  {
    id: 'puyang_east_citadel',
    x: 1850,
    y: 440,
    w: 120,
    h: 96,
    tileX: 31,
    tileY: 8,
  },
  {
    id: 'puyang_sw_citadel',
    x: 490,
    y: 1230,
    w: 126,
    h: 98,
    tileX: 9,
    tileY: 21,
  },
];

/**
 * Generates the exact 40×30 (2400×1800, 60×60 tiles) Puyang (복양) tactical world metadata.
 */
export function buildPuyangMapMeta(colsInput?: number, rowsInput?: number): PuyangMapMeta {
  // Always honor canonical 40×30 Puyang logical grid when called without custom small-test overrides
  const useCanonical = !colsInput || !rowsInput || (colsInput >= 20 && rowsInput >= 12);
  const cols = useCanonical ? PUYANG_COLS : Math.max(8, Math.floor(colsInput));
  const rows = useCanonical ? PUYANG_ROWS : Math.max(6, Math.floor(rowsInput));
  const worldW = PUYANG_WORLD_W;
  const worldH = PUYANG_WORLD_H;
  const tileSize = PUYANG_TILE_SIZE;
  const keyOf = (x: number, y: number) => `${x},${y}`;

  const tiles: TerrainType[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'PLAIN' as TerrainType)
  );
  const roadKeys = new Set<string>();
  const bridgeCoords: { x: number; y: number }[] = [];

  for (let ty = 0; ty < rows; ty++) {
    for (let tx = 0; tx < cols; tx++) {
      const wx = ((tx + 0.5) / cols) * worldW;
      const wy = ((ty + 0.5) / rows) * worldH;

      // 1) Forests scattered naturally using multi-octave noise
      const forestN = puyangValueNoise(wx * 0.0042, wy * 0.0042);
      const roadDist = distanceToPuyangRoad(wx, wy);
      if (forestN > 0.58 && roadDist > 72) {
        tiles[ty][tx] = 'FOREST';
      }

      // 2) Misty purple-gray swamps (SWAMP)
      for (const sc of PUYANG_SWAMP_CLUSTERS) {
        if (isInEllipse(wx, wy, sc, 0.96) && roadDist > 58) {
          tiles[ty][tx] = 'SWAMP';
        }
      }

      // 3) Diagonal southern river & shallow waterside bank
      const srY = getPuyangSouthRiverY(wx);
      const srHalf = getPuyangSouthRiverHalfWidth(wx);
      const srDist = Math.abs(wy - srY);
      if (isInPuyangBridge(wx, wy)) {
        tiles[ty][tx] = 'PLAIN';
        bridgeCoords.push({ x: tx, y: ty });
      } else if (srDist < srHalf * 0.72) {
        tiles[ty][tx] = 'RIVER';
      } else if (srDist < srHalf * 1.18) {
        tiles[ty][tx] = 'WATERSIDE';
      }

      // 4) Northern diagonal river & bay (keeps north fortress footprint dry/walkable)
      const nrY = getPuyangNorthRiverY(wx);
      const nrHalf = getPuyangNorthRiverHalfWidth(wx);
      const nrDist = Math.abs(wy - nrY);
      const insideNorthFort =
        wx >= PUYANG_NORTH_FORT_RECT.x - 16 &&
        wx <= PUYANG_NORTH_FORT_RECT.x + PUYANG_NORTH_FORT_RECT.w + 16 &&
        wy >= PUYANG_NORTH_FORT_RECT.y - 16 &&
        wy <= PUYANG_NORTH_FORT_RECT.y + PUYANG_NORTH_FORT_RECT.h + 16;
      if (!insideNorthFort) {
        if (nrDist < nrHalf * 0.68 || (wy < nrY - 12 && wx > 1700 && wy < 250)) {
          tiles[ty][tx] = 'RIVER';
        } else if (nrDist < nrHalf * 1.14) {
          if (tiles[ty][tx] !== 'RIVER') tiles[ty][tx] = 'WATERSIDE';
        }
      }

      // 5) Winding ochre dirt roads stay clear & fast (moveCost = 1)
      if (roadDist <= 54) {
        roadKeys.add(keyOf(tx, ty));
        if (tiles[ty][tx] === 'FOREST' || tiles[ty][tx] === 'SWAMP') {
          tiles[ty][tx] = 'PLAIN';
        }
      }

      // 6) Rugged southern flank rocky mountain cliffs
      if (isInPuyangRockyCliff(wx, wy)) {
        tiles[ty][tx] = 'MOUNTAIN';
      }
    }
  }

  // 7) Fortress tiles (북쪽 성 거점 x 920~1080, y 120~240 + 3 tactical citadels)
  const fortressCoords: { x: number; y: number }[] = [];
  for (const f of PUYANG_FORTRESSES) {
    const tx = Math.max(0, Math.min(cols - 1, Math.floor(((f.x + f.w / 2) / worldW) * cols)));
    const ty = Math.max(0, Math.min(rows - 1, Math.floor(((f.y + f.h / 2) / worldH) * rows)));
    tiles[ty][tx] = 'FORTRESS';
    if (!fortressCoords.some((c) => c.x === tx && c.y === ty)) {
      fortressCoords.push({ x: tx, y: ty });
    }
  }

  // 8) Map the exact 6×3 red spawn cells onto unique logical tiles (strictly diagonal separated >16 tiles!)
  const mapSpawnGridToTiles = (
    rect: WorldRect,
    sortOrder: 'ENEMY_SOUTHWARD' | 'ALLY_PURSUIT_WEDGE'
  ): { x: number; y: number }[] => {
    const cw = rect.w / PUYANG_SPAWN_GRID_COLS;
    const ch = rect.h / PUYANG_SPAWN_GRID_ROWS;
    const cells: { x: number; y: number; gx: number; gy: number }[] = [];
    const used = new Set<string>();
    for (let gy = 0; gy < PUYANG_SPAWN_GRID_ROWS; gy++) {
      for (let gx = 0; gx < PUYANG_SPAWN_GRID_COLS; gx++) {
        const cx = rect.x + (gx + 0.5) * cw;
        const cy = rect.y + (gy + 0.5) * ch;
        let tx = Math.max(0, Math.min(cols - 1, Math.floor((cx / worldW) * cols)));
        let ty = Math.max(0, Math.min(rows - 1, Math.floor((cy / worldH) * rows)));
        // Resolve any tile collision cleanly to nearest neighbor inside rect
        if (used.has(keyOf(tx, ty))) {
          outer: for (let r = 1; r <= 2; r++) {
            for (let dy = -r; dy <= r; dy++) {
              for (let dx = -r; dx <= r; dx++) {
                const nx = Math.max(0, Math.min(cols - 1, tx + dx));
                const ny = Math.max(0, Math.min(rows - 1, ty + dy));
                if (!used.has(keyOf(nx, ny))) {
                  tx = nx;
                  ty = ny;
                  break outer;
                }
              }
            }
          }
        }
        used.add(keyOf(tx, ty));
        // Keep spawn tiles walkable dry ground/forest (never underwater/impassable cliff)
        if (tiles[ty][tx] === 'RIVER' || tiles[ty][tx] === 'MOUNTAIN') {
          tiles[ty][tx] = puyangNoise(tx * 1.7, ty * 2.3) < 0.35 ? 'FOREST' : 'PLAIN';
        }
        cells.push({ x: tx, y: ty, gx, gy });
      }
    }

    if (sortOrder === 'ENEMY_SOUTHWARD') {
      cells.sort((a, b) => b.gy - a.gy || Math.abs(a.gx - 2.5) - Math.abs(b.gx - 2.5));
    } else {
      // 추행진 (PURSUIT) arrowhead pointing north toward the wooden bridge
      cells.sort((a, b) => {
        const scoreA = a.gy * 1.15 + Math.abs(a.gx - 2.5) * 0.9;
        const scoreB = b.gy * 1.15 + Math.abs(b.gx - 2.5) * 0.9;
        return scoreA - scoreB || a.gy - b.gy || a.gx - b.gx;
      });
    }
    return cells.map(({ x, y }) => ({ x, y }));
  };

  const enemySpawnCoords = mapSpawnGridToTiles(PUYANG_ENEMY_SPAWN_RECT, 'ENEMY_SOUTHWARD');
  const enemySpawnKeys = new Set(enemySpawnCoords.map((c) => keyOf(c.x, c.y)));

  const allySpawnCoords = mapSpawnGridToTiles(PUYANG_ALLY_SPAWN_RECT, 'ALLY_PURSUIT_WEDGE');
  const allySpawnKeys = new Set(allySpawnCoords.map((c) => keyOf(c.x, c.y)));

  // Precompute sampled river centerlines for smooth Canvas/minimap strokes
  const southRiverCenterPts: { x: number; y: number }[] = [];
  const northRiverCenterPts: { x: number; y: number }[] = [];
  for (let wx = -60; wx <= worldW + 60; wx += 40) {
    southRiverCenterPts.push({ x: wx, y: getPuyangSouthRiverY(Math.max(0, Math.min(worldW, wx))) });
    northRiverCenterPts.push({ x: wx, y: getPuyangNorthRiverY(Math.max(0, Math.min(worldW, wx))) });
  }

  const northernRiverY = Array.from({ length: cols }, (_, tx) =>
    Math.max(0, Math.min(rows - 1, Math.floor((getPuyangNorthRiverY(((tx + 0.5) / cols) * worldW) / worldH) * rows)))
  );
  const southernRiverY = Array.from({ length: cols }, (_, tx) =>
    Math.max(0, Math.min(rows - 1, Math.floor((getPuyangSouthRiverY(((tx + 0.5) / cols) * worldW) / worldH) * rows)))
  );

  return {
    worldW,
    worldH,
    tileSize,
    cols,
    rows,
    tiles,
    roadKeys,
    bridgeCoords,
    bridgeRect: PUYANG_BRIDGE_RECT,
    fortresses: PUYANG_FORTRESSES,
    fortressCoords,
    enemySpawnRect: PUYANG_ENEMY_SPAWN_RECT,
    allySpawnRect: PUYANG_ALLY_SPAWN_RECT,
    enemySpawnCoords,
    enemySpawnKeys,
    allySpawnCoords,
    allySpawnKeys,
    swampClusters: PUYANG_SWAMP_CLUSTERS,
    northRiverCenterPts,
    southRiverCenterPts,
    roadPolylines: PUYANG_ROAD_POLYLINES,
    northernRiverY,
    southernRiverY,
    mainRoadX: Math.floor(1080 / tileSize),
  };
}

/**
 * Computes strictly non-overlapping spawn positions on the 40×30 Puyang battlefield:
 * - Allies deploy in the southern 6×3 red spawn zone (x 780~1380, y 1220~1520)
 * - Enemies deploy in the northern 6×3 red spawn zone (x 1120~1720, y 260~560)
 * - Diagonal separation between centers > 1000px (> 16 logical tiles)
 */
export function resolvePuyangSpawnPositions(params: {
  meta: PuyangMapMeta;
  allyCount: number;
  enemies: Pick<MissionDef['enemies'][number], 'x' | 'y'>[];
}): {
  allyCoords: { x: number; y: number }[];
  enemyCoords: { x: number; y: number; row: 'FRONT' | 'BACK' }[];
} {
  const { meta, allyCount, enemies } = params;
  const { cols, rows } = meta;
  const occupied = new Set<string>();
  const keyOf = (x: number, y: number) => `${x},${y}`;

  const pickNextFree = (preferred: { x: number; y: number }[], fallbackSort: 'NORTH' | 'SOUTH'): { x: number; y: number } => {
    for (const c of preferred) {
      if (c.x >= 0 && c.x < cols && c.y >= 0 && c.y < rows && !occupied.has(keyOf(c.x, c.y))) {
        return c;
      }
    }
    const all: { x: number; y: number }[] = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (!occupied.has(keyOf(x, y))) all.push({ x, y });
      }
    }
    all.sort((a, b) =>
      fallbackSort === 'NORTH'
        ? a.y - b.y || Math.abs(a.x - 23) - Math.abs(b.x - 23)
        : b.y - a.y || Math.abs(a.x - 18) - Math.abs(b.x - 18)
    );
    return all[0] ?? { x: 0, y: 0 };
  };

  const maxEnemyY = Math.max(...meta.enemySpawnCoords.map((c) => c.y), 1);
  const enemyCoords: { x: number; y: number; row: 'FRONT' | 'BACK' }[] = [];
  for (let i = 0; i < enemies.length; i++) {
    const chosen = pickNextFree(meta.enemySpawnCoords, 'NORTH');
    occupied.add(keyOf(chosen.x, chosen.y));
    enemyCoords.push({
      x: chosen.x,
      y: chosen.y,
      row: chosen.y >= maxEnemyY ? 'FRONT' : 'BACK',
    });
  }

  const allyCoords: { x: number; y: number }[] = [];
  for (let i = 0; i < allyCount; i++) {
    const chosen = pickNextFree(meta.allySpawnCoords, 'SOUTH');
    occupied.add(keyOf(chosen.x, chosen.y));
    allyCoords.push(chosen);
  }

  return { allyCoords, enemyCoords };
}
