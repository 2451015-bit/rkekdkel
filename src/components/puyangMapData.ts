import { BattleUnit, MissionDef, TerrainType } from '../types/game';

/** Canonical Puyang (복양) world dimensions — reduced 1 step from 40×30 to 30×22 logical tiles (60×60 px each) */
export const PUYANG_WORLD_W = 1800;
export const PUYANG_WORLD_H = 1320;
export const PUYANG_TILE_SIZE = 60;
export const PUYANG_COLS = 30;
export const PUYANG_ROWS = 22;

export const PUYANG_SPAWN_GRID_COLS = 6;
export const PUYANG_SPAWN_GRID_ROWS = 3;

/** Minimum separation in world pixels (~13 tiles) required between Wave 2 spawn and any living ally */
export const PUYANG_WAVE2_MIN_ALLY_DIST_PX = 780;

/** Minimum separation in world pixels (~14 tiles) for randomized Enemy Wave 1 spawn vs top-left Ally base */
export const PUYANG_ENEMY_MIN_ALLY_DIST_PX = 840;

export interface WorldRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Fixed top-left diagonal-corner 6×3 Ally respawn zone:
 * Allies ALWAYS deploy in the extreme top-left diagonal corner (x 60~420, y 60~240).
 */
export const PUYANG_ALLY_SPAWN_RECT: WorldRect = {
  x: 60,
  y: 60,
  w: 360,
  h: 180,
};

/** Default fallback enemy spawn rect (bottom-right diagonal corner) */
export const PUYANG_ENEMY_SPAWN_RECT: WorldRect = {
  x: 1380,
  y: 1080,
  w: 360,
  h: 180,
};

/**
 * Randomized Enemy Wave 1 AND Wave 2 candidate 6×3 spawn zones (360×180 each).
 * All candidates lie comfortably far from the top-left Ally base (x 60~420, y 60~240)
 * so there is balanced movement space for mounts like Red Hare without tedious marching.
 */
export const PUYANG_ENEMY_CANDIDATE_RECTS: WorldRect[] = [
  // Bottom-right corner (classic diagonal)
  { x: 1380, y: 1080, w: 360, h: 180 },
  // Mid-east outer flank
  { x: 1380, y: 600, w: 360, h: 180 },
  // Top-right corner
  { x: 1380, y: 60, w: 360, h: 180 },
  // South-center outer flank
  { x: 840, y: 1080, w: 360, h: 180 },
  // Bottom-left outer corner
  { x: 60, y: 1080, w: 360, h: 180 },
  // North-center-east flank
  { x: 960, y: 60, w: 360, h: 180 },
];

export const PUYANG_WAVE2_CANDIDATE_RECTS: WorldRect[] = PUYANG_ENEMY_CANDIDATE_RECTS;

/** Wooden plank bridge spanning the diagonal central river */
export const PUYANG_BRIDGE_RECT: WorldRect = {
  x: 840,
  y: 575,
  w: 112,
  h: 175,
};

/**
 * Initial camera focus on battle start at 100% zoom:
 * Highlights the top-left Ally Citadel and the ally squad formation marching out.
 */
export const PUYANG_INITIAL_CAMERA_CENTER = {
  x: 330,
  y: 225,
};

export interface PuyangFortressDef {
  id: string;
  faction: 'ALLY' | 'ENEMY';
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

function buildAllyCitadel(): PuyangFortressDef {
  const x = 428;
  const y = 66;
  const w = 144;
  const h = 112;
  return {
    id: 'puyang_ally_citadel',
    faction: 'ALLY',
    x,
    y,
    w,
    h,
    tileX: Math.floor((x + w / 2) / PUYANG_TILE_SIZE),
    tileY: Math.floor((y + h / 2) / PUYANG_TILE_SIZE),
    isPrimaryNorth: true,
  };
}

function buildEnemyCitadelForSpawn(spawnRect: WorldRect): PuyangFortressDef {
  const w = 144;
  const h = 112;
  // Place enemy citadel right beside their randomized spawn rect, always inside map margins
  let x = spawnRect.x >= 960 ? spawnRect.x - w - 16 : spawnRect.x + spawnRect.w + 16;
  let y = spawnRect.y + Math.round((spawnRect.h - h) / 2);
  x = Math.max(24, Math.min(PUYANG_WORLD_W - w - 24, x));
  y = Math.max(24, Math.min(PUYANG_WORLD_H - h - 24, y));
  return {
    id: 'puyang_enemy_citadel',
    faction: 'ENEMY',
    x,
    y,
    w,
    h,
    tileX: Math.floor((x + w / 2) / PUYANG_TILE_SIZE),
    tileY: Math.floor((y + h / 2) / PUYANG_TILE_SIZE),
    isPrimaryNorth: false,
  };
}

export const PUYANG_FORTRESSES: PuyangFortressDef[] = [
  buildAllyCitadel(),
  buildEnemyCitadelForSpawn(PUYANG_ENEMY_SPAWN_RECT),
];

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
  wave2CandidateRects: WorldRect[];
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

/** Diagonal turquoise/deep-jade central river dividing top-left ally half from bottom-right enemy half. */
export function getPuyangSouthRiverY(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  const diag = 928 - t * 532;
  const bend1 = Math.sin(t * Math.PI * 2.1 - 0.35) * 48;
  const bend2 = Math.cos(t * Math.PI * 4.0 + 0.8) * 15;
  return diag + bend1 + bend2;
}

export function getPuyangSouthRiverHalfWidth(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  return 66 + Math.sin(t * Math.PI * 3.0 + 0.3) * 13;
}

/** Secondary outer northern tributary bending far out around the upper-right edge */
export function getPuyangNorthRiverY(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  const base = -105 + Math.pow(Math.max(0, t - 0.38) / 0.62, 1.35) * 370;
  const bend = Math.sin(t * Math.PI * 3.2 + 0.8) * 24;
  return base + bend;
}

export function getPuyangNorthRiverHalfWidth(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  return 54 + Math.cos(t * Math.PI * 2.2) * 13;
}

/** Rocky mountain ridges along outer non-spawn flanks */
export function isInPuyangRockyCliff(wx: number, wy: number): boolean {
  const wEdge = Math.hypot((wx - 82) / 128, (wy - 704) / 154);
  if (wEdge < 0.92 + Math.sin(wy * 0.032) * 0.14) return true;

  const eEdge = Math.hypot((wx - 1718) / 124, (wy - 850) / 140);
  if (eEdge < 0.92 + Math.cos(wy * 0.028) * 0.14) return true;

  return false;
}

/** Main winding ochre dirt road polylines connecting Ally Citadel → Central Bridge → Enemy Half */
export const PUYANG_ROAD_POLYLINES: { x: number; y: number }[][] = [
  [
    { x: 240, y: 150 },
    { x: 420, y: 185 },
    { x: 565, y: 295 },
    { x: 725, y: 450 },
    { x: 896, y: 575 },
    { x: 896, y: 750 },
    { x: 1030, y: 890 },
    { x: 1220, y: 1045 },
    { x: 1415, y: 1170 },
    { x: 1560, y: 1170 },
  ],
  [
    { x: 420, y: 185 },
    { x: 315, y: 385 },
    { x: 420, y: 545 },
    { x: 725, y: 450 },
  ],
  [
    { x: 896, y: 750 },
    { x: 1190, y: 780 },
    { x: 1395, y: 945 },
    { x: 1415, y: 1170 },
  ],
];

/** Muted gray-lavender muddy marshlands hugging inner river bends */
export const PUYANG_SWAMP_CLUSTERS: PuyangSwampDef[] = [
  { cx: 660, cy: 766, rx: 165, ry: 86, rotation: -0.28 },
  { cx: 1140, cy: 558, rx: 175, ry: 92, rotation: -0.22 },
  { cx: 1450, cy: 360, rx: 132, ry: 70, rotation: 0.14 },
];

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

/** Checks if point is within a padded fortress footprint */
export function isNearAnyPuyangFortress(
  wx: number,
  wy: number,
  pad = 24,
  fortresses: PuyangFortressDef[] = PUYANG_FORTRESSES
): boolean {
  for (const f of fortresses) {
    if (wx >= f.x - pad && wx <= f.x + f.w + pad && wy >= f.y - pad && wy <= f.y + f.h + pad) {
      return true;
    }
  }
  return false;
}

export function isInRect(wx: number, wy: number, rect: WorldRect, pad = 0): boolean {
  return (
    wx >= rect.x - pad &&
    wx <= rect.x + rect.w + pad &&
    wy >= rect.y - pad &&
    wy <= rect.y + rect.h + pad
  );
}

/** Picks a randomized Enemy Wave 1 spawn rect strictly >= min distance from top-left ally base */
export function pickRandomEnemySpawnRect(rng: () => number = Math.random): WorldRect {
  const allyCx = PUYANG_ALLY_SPAWN_RECT.x + PUYANG_ALLY_SPAWN_RECT.w / 2;
  const allyCy = PUYANG_ALLY_SPAWN_RECT.y + PUYANG_ALLY_SPAWN_RECT.h / 2;
  const safe = PUYANG_ENEMY_CANDIDATE_RECTS.filter((r) => {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    return Math.hypot(cx - allyCx, cy - allyCy) >= PUYANG_ENEMY_MIN_ALLY_DIST_PX;
  });
  const pool = safe.length > 0 ? safe : PUYANG_ENEMY_CANDIDATE_RECTS;
  const idx = Math.floor(rng() * pool.length) % pool.length;
  return pool[idx];
}

/**
 * Generates the 30×22 (1800×1320, 60×60 tiles) Puyang (복양) tactical world metadata.
 * - Ally spawn is ALWAYS locked to the top-left diagonal corner (x 60~420, y 60~240).
 * - Enemy spawn is randomly selected per battle from safe non-overlapping outer zones.
 */
export function buildPuyangMapMeta(
  colsInput?: number,
  rowsInput?: number,
  options?: { enemySpawnRect?: WorldRect; rng?: () => number }
): PuyangMapMeta {
  const useCanonical = !colsInput || !rowsInput || (colsInput >= 14 && rowsInput >= 6);
  const cols = useCanonical ? PUYANG_COLS : Math.max(8, Math.floor(colsInput));
  const rows = useCanonical ? PUYANG_ROWS : Math.max(6, Math.floor(rowsInput));
  const worldW = PUYANG_WORLD_W;
  const worldH = PUYANG_WORLD_H;
  const tileSize = PUYANG_TILE_SIZE;
  const keyOf = (x: number, y: number) => `${x},${y}`;

  const enemySpawnRect = options?.enemySpawnRect ?? pickRandomEnemySpawnRect(options?.rng);
  const fortresses: PuyangFortressDef[] = [
    buildAllyCitadel(),
    buildEnemyCitadelForSpawn(enemySpawnRect),
  ];

  const tiles: TerrainType[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'PLAIN' as TerrainType)
  );
  const roadKeys = new Set<string>();
  const bridgeCoords: { x: number; y: number }[] = [];

  for (let ty = 0; ty < rows; ty++) {
    for (let tx = 0; tx < cols; tx++) {
      const wx = ((tx + 0.5) / cols) * worldW;
      const wy = ((ty + 0.5) / rows) * worldH;

      const forestN = puyangValueNoise(wx * 0.0056, wy * 0.0056);
      const roadDist = distanceToPuyangRoad(wx, wy);
      if (forestN > 0.57 && roadDist > 64) {
        tiles[ty][tx] = 'FOREST';
      }

      for (const sc of PUYANG_SWAMP_CLUSTERS) {
        if (isInEllipse(wx, wy, sc, 0.94) && roadDist > 48) {
          tiles[ty][tx] = 'SWAMP';
        }
      }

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

      if (wx > 1090) {
        const nrY = getPuyangNorthRiverY(wx);
        if (nrY > -45) {
          const nrHalf = getPuyangNorthRiverHalfWidth(wx);
          const nrDist = Math.abs(wy - nrY);
          if (nrDist < nrHalf * 0.66) {
            tiles[ty][tx] = 'RIVER';
          } else if (nrDist < nrHalf * 1.12 && tiles[ty][tx] !== 'RIVER') {
            tiles[ty][tx] = 'WATERSIDE';
          }
        }
      }

      if (roadDist <= 46) {
        roadKeys.add(keyOf(tx, ty));
        if (tiles[ty][tx] === 'FOREST' || tiles[ty][tx] === 'SWAMP') {
          tiles[ty][tx] = 'PLAIN';
        }
      }

      if (
        isInPuyangRockyCliff(wx, wy) &&
        !isInRect(wx, wy, PUYANG_ALLY_SPAWN_RECT, 48) &&
        !isInRect(wx, wy, enemySpawnRect, 48)
      ) {
        tiles[ty][tx] = 'MOUNTAIN';
      }
    }
  }

  // Ensure ALL candidate spawn rectangles stay walkable & clear of rivers/cliffs
  for (const cand of PUYANG_ENEMY_CANDIDATE_RECTS) {
    const minTx = Math.max(0, Math.floor((cand.x / worldW) * cols));
    const maxTx = Math.min(cols - 1, Math.floor(((cand.x + cand.w) / worldW) * cols));
    const minTy = Math.max(0, Math.floor((cand.y / worldH) * rows));
    const maxTy = Math.min(rows - 1, Math.floor(((cand.y + cand.h) / worldH) * rows));
    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        if (tiles[ty][tx] === 'RIVER' || tiles[ty][tx] === 'MOUNTAIN') {
          tiles[ty][tx] = 'PLAIN';
        }
      }
    }
  }

  // Ensure TWO citadels (Ally fixed top-left, Enemy beside randomized enemy spawn)
  const fortressCoords: { x: number; y: number }[] = [];
  for (const f of fortresses) {
    const tx = Math.max(0, Math.min(cols - 1, Math.floor(((f.x + f.w / 2) / worldW) * cols)));
    const ty = Math.max(0, Math.min(rows - 1, Math.floor(((f.y + f.h / 2) / worldH) * rows)));
    tiles[ty][tx] = 'FORTRESS';
    if (!fortressCoords.some((c) => c.x === tx && c.y === ty)) {
      fortressCoords.push({ x: tx, y: ty });
    }
  }

  const mapSpawnGridToTiles = (
    rect: WorldRect,
    sortOrder: 'ALLY_DIAGONAL_FRONT' | 'ENEMY_FACE_ALLY'
  ): { x: number; y: number }[] => {
    const cw = rect.w / PUYANG_SPAWN_GRID_COLS;
    const ch = rect.h / PUYANG_SPAWN_GRID_ROWS;
    const cells: { x: number; y: number; gx: number; gy: number; distToAlly: number }[] = [];
    const used = new Set<string>();
    const allyCx = PUYANG_ALLY_SPAWN_RECT.x + PUYANG_ALLY_SPAWN_RECT.w / 2;
    const allyCy = PUYANG_ALLY_SPAWN_RECT.y + PUYANG_ALLY_SPAWN_RECT.h / 2;

    for (let gy = 0; gy < PUYANG_SPAWN_GRID_ROWS; gy++) {
      for (let gx = 0; gx < PUYANG_SPAWN_GRID_COLS; gx++) {
        const cx = rect.x + (gx + 0.5) * cw;
        const cy = rect.y + (gy + 0.5) * ch;
        let tx = Math.max(0, Math.min(cols - 1, Math.floor((cx / worldW) * cols)));
        let ty = Math.max(0, Math.min(rows - 1, Math.floor((cy / worldH) * rows)));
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
        if (tiles[ty][tx] === 'RIVER' || tiles[ty][tx] === 'MOUNTAIN') {
          tiles[ty][tx] = puyangNoise(tx * 1.7, ty * 2.3) < 0.25 ? 'FOREST' : 'PLAIN';
        }
        cells.push({
          x: tx,
          y: ty,
          gx,
          gy,
          distToAlly: Math.hypot((tx + 0.5) * tileSize - allyCx, (ty + 0.5) * tileSize - allyCy),
        });
      }
    }

    if (sortOrder === 'ALLY_DIAGONAL_FRONT') {
      cells.sort((a, b) => {
        const scoreA = (PUYANG_SPAWN_GRID_COLS - 1 - a.gx) * 1.0 + (PUYANG_SPAWN_GRID_ROWS - 1 - a.gy) * 1.15;
        const scoreB = (PUYANG_SPAWN_GRID_COLS - 1 - b.gx) * 1.0 + (PUYANG_SPAWN_GRID_ROWS - 1 - b.gy) * 1.15;
        return scoreA - scoreB || b.gy - a.gy || b.gx - a.gx;
      });
    } else {
      // Closest tiles to top-left Ally spawn take the frontline
      cells.sort((a, b) => a.distToAlly - b.distToAlly || a.gy - b.gy || a.gx - b.gx);
    }
    return cells.map(({ x, y }) => ({ x, y }));
  };

  const allySpawnCoords = mapSpawnGridToTiles(PUYANG_ALLY_SPAWN_RECT, 'ALLY_DIAGONAL_FRONT');
  const allySpawnKeys = new Set(allySpawnCoords.map((c) => keyOf(c.x, c.y)));

  const enemySpawnCoords = mapSpawnGridToTiles(enemySpawnRect, 'ENEMY_FACE_ALLY');
  const enemySpawnKeys = new Set(enemySpawnCoords.map((c) => keyOf(c.x, c.y)));

  const southRiverCenterPts: { x: number; y: number }[] = [];
  const northRiverCenterPts: { x: number; y: number }[] = [];
  for (let wx = -45; wx <= worldW + 45; wx += 30) {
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
    fortresses,
    fortressCoords,
    enemySpawnRect,
    allySpawnRect: PUYANG_ALLY_SPAWN_RECT,
    enemySpawnCoords,
    enemySpawnKeys,
    allySpawnCoords,
    allySpawnKeys,
    wave2CandidateRects: PUYANG_WAVE2_CANDIDATE_RECTS,
    swampClusters: PUYANG_SWAMP_CLUSTERS,
    northRiverCenterPts,
    southRiverCenterPts,
    roadPolylines: PUYANG_ROAD_POLYLINES,
    northernRiverY,
    southernRiverY,
    mainRoadX: Math.floor(896 / tileSize),
  };
}

/**
 * Computes strictly non-overlapping spawn positions:
 * - Allies ALWAYS deploy inside fixed top-left diagonal 6×3 spawn (x 60~420, y 60~240)
 * - Enemy Wave 1 deploys inside meta.enemySpawnRect (randomized per battle)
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

  const pickNextFree = (
    preferred: { x: number; y: number }[],
    fallbackCorner: 'TOP_LEFT' | 'FAR_FROM_ALLY'
  ): { x: number; y: number } => {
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
      fallbackCorner === 'TOP_LEFT'
        ? a.x + a.y - (b.x + b.y)
        : b.x + b.y - (a.x + a.y)
    );
    return all[0] ?? { x: 0, y: 0 };
  };

  const frontEnemyCount = Math.ceil(enemies.length * 0.55);
  const enemyCoords: { x: number; y: number; row: 'FRONT' | 'BACK' }[] = [];
  for (let i = 0; i < enemies.length; i++) {
    const chosen = pickNextFree(meta.enemySpawnCoords, 'FAR_FROM_ALLY');
    occupied.add(keyOf(chosen.x, chosen.y));
    enemyCoords.push({
      x: chosen.x,
      y: chosen.y,
      row: i < frontEnemyCount ? 'FRONT' : 'BACK',
    });
  }

  const allyCoords: { x: number; y: number }[] = [];
  for (let i = 0; i < allyCount; i++) {
    const chosen = pickNextFree(meta.allySpawnCoords, 'TOP_LEFT');
    occupied.add(keyOf(chosen.x, chosen.y));
    allyCoords.push(chosen);
  }

  return { allyCoords, enemyCoords };
}

/**
 * Selects a random outer 6×3 candidate zone for Enemy Wave 2 reinforcements,
 * preferring candidates >= PUYANG_WAVE2_MIN_ALLY_DIST_PX away from EVERY living ally unit.
 */
export function selectWave2SpawnRect(
  meta: PuyangMapMeta,
  livingAllies: Pick<BattleUnit, 'x' | 'y'>[],
  rng: () => number = Math.random
): WorldRect {
  const scored = meta.wave2CandidateRects.map((rect) => {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    let minDist = Infinity;
    for (const a of livingAllies) {
      const ax = (a.x + 0.5) * meta.tileSize;
      const ay = (a.y + 0.5) * meta.tileSize;
      const d = Math.hypot(cx - ax, cy - ay);
      if (d < minDist) minDist = d;
    }
    return { rect, minDist };
  });

  const safeCandidates = scored.filter((s) => s.minDist >= PUYANG_WAVE2_MIN_ALLY_DIST_PX);
  if (safeCandidates.length > 0) {
    const idx = Math.floor(rng() * safeCandidates.length) % safeCandidates.length;
    return safeCandidates[idx].rect;
  }

  scored.sort((a, b) => b.minDist - a.minDist);
  return scored[0]?.rect ?? meta.enemySpawnRect;
}

/** Maps a WorldRect (6×3) onto unique unoccupied logical tile coordinates */
export function mapWorldRectToFreeTiles(
  meta: PuyangMapMeta,
  rect: WorldRect,
  occupiedKeys: Set<string>,
  needed: number
): { x: number; y: number }[] {
  const cw = rect.w / PUYANG_SPAWN_GRID_COLS;
  const ch = rect.h / PUYANG_SPAWN_GRID_ROWS;
  const out: { x: number; y: number }[] = [];
  const used = new Set(occupiedKeys);
  const keyOf = (x: number, y: number) => `${x},${y}`;

  for (let gy = 0; gy < PUYANG_SPAWN_GRID_ROWS && out.length < needed; gy++) {
    for (let gx = 0; gx < PUYANG_SPAWN_GRID_COLS && out.length < needed; gx++) {
      const cx = rect.x + (gx + 0.5) * cw;
      const cy = rect.y + (gy + 0.5) * ch;
      let tx = Math.max(0, Math.min(meta.cols - 1, Math.floor((cx / meta.worldW) * meta.cols)));
      let ty = Math.max(0, Math.min(meta.rows - 1, Math.floor((cy / meta.worldH) * meta.rows)));
      if (used.has(keyOf(tx, ty)) || meta.tiles[ty]?.[tx] === 'RIVER' || meta.tiles[ty]?.[tx] === 'MOUNTAIN') {
        outer: for (let r = 1; r <= 3; r++) {
          for (let dy = -r; dy <= r; dy++) {
            for (let dx = -r; dx <= r; dx++) {
              const nx = Math.max(0, Math.min(meta.cols - 1, tx + dx));
              const ny = Math.max(0, Math.min(meta.rows - 1, ty + dy));
              const t = meta.tiles[ny]?.[nx];
              if (!used.has(keyOf(nx, ny)) && t !== 'RIVER' && t !== 'MOUNTAIN') {
                tx = nx;
                ty = ny;
                break outer;
              }
            }
          }
        }
      }
      if (!used.has(keyOf(tx, ty))) {
        used.add(keyOf(tx, ty));
        out.push({ x: tx, y: ty });
      }
    }
  }
  return out;
}
