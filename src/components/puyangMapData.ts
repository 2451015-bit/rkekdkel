import { BattleUnit, MissionDef, TerrainType } from '../types/game';

/** Canonical Puyang (복양) world dimensions — 40×30 logical tiles of 60×60 px each */
export const PUYANG_WORLD_W = 2400;
export const PUYANG_WORLD_H = 1800;
export const PUYANG_TILE_SIZE = 60;
export const PUYANG_COLS = 40;
export const PUYANG_ROWS = 30;

export const PUYANG_SPAWN_GRID_COLS = 6;
export const PUYANG_SPAWN_GRID_ROWS = 3;

/** Minimum separation in world pixels (15 logical tiles) required between Wave 2 spawn and any living ally */
export const PUYANG_WAVE2_MIN_ALLY_DIST_PX = 900;

export interface WorldRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Diagonal-corner 6×3 red respawn zones (exact coordinates from spec):
 * - Ally base (top-left extreme corner): x 60~420, y 60~240
 * - Enemy Wave 1 base (bottom-right extreme corner): x 1980~2340, y 1560~1740
 */
export const PUYANG_ALLY_SPAWN_RECT: WorldRect = {
  x: 60,
  y: 60,
  w: 360,
  h: 180,
};

export const PUYANG_ENEMY_SPAWN_RECT: WorldRect = {
  x: 1980,
  y: 1560,
  w: 360,
  h: 180,
};

/**
 * Outer perimeter candidate 6×3 spawn zones (360×180 each) for Enemy Wave 2 reinforcements.
 * At trigger time, only candidates strictly >= 900px (15 logical tiles) from EVERY living ally unit are eligible.
 */
export const PUYANG_WAVE2_CANDIDATE_RECTS: WorldRect[] = [
  // Top-right corner
  { x: 1960, y: 80, w: 360, h: 180 },
  // Mid-east outer flank
  { x: 1980, y: 660, w: 360, h: 180 },
  // Bottom-right outer base (classic reinforcement lane)
  { x: 1980, y: 1560, w: 360, h: 180 },
  // South-center outer flank
  { x: 1220, y: 1560, w: 360, h: 180 },
  // Bottom-left outer corner
  { x: 80, y: 1540, w: 360, h: 180 },
  // North-center-east outer edge
  { x: 1320, y: 60, w: 360, h: 180 },
];

/** Wooden plank bridge spanning the diagonal central river */
export const PUYANG_BRIDGE_RECT: WorldRect = {
  x: 1120,
  y: 785,
  w: 130,
  h: 235,
};

/**
 * Initial camera focus on battle start at 100% zoom:
 * Highlights the top-left Ally Citadel and the ally soldier-cluster formation marching out.
 */
export const PUYANG_INITIAL_CAMERA_CENTER = {
  x: 345,
  y: 235,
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

/**
 * EXACTLY TWO citadels facing each other across the entire map diagonal:
 * - Ally Citadel: nestled directly inside the top-left base next to the ally 6×3 spawn (x:60~420, y:60~240)
 * - Enemy Citadel: nestled directly inside the bottom-right base next to the enemy 6×3 spawn (x:1980~2340, y:1560~1740)
 */
export const PUYANG_FORTRESSES: PuyangFortressDef[] = [
  {
    id: 'puyang_ally_citadel',
    faction: 'ALLY',
    x: 438,
    y: 76,
    w: 156,
    h: 120,
    tileX: Math.floor((438 + 78) / PUYANG_TILE_SIZE),
    tileY: Math.floor((76 + 60) / PUYANG_TILE_SIZE),
    isPrimaryNorth: true,
  },
  {
    id: 'puyang_enemy_citadel',
    faction: 'ENEMY',
    x: 1806,
    y: 1604,
    w: 156,
    h: 120,
    tileX: Math.floor((1806 + 78) / PUYANG_TILE_SIZE),
    tileY: Math.floor((1604 + 60) / PUYANG_TILE_SIZE),
    isPrimaryNorth: false,
  },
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

/**
 * Diagonal turquoise/deep-jade central river dividing the top-left ally half from the bottom-right enemy half.
 * Sweeps from lower-left (near y=1260) through the wooden bridge (1185, 902) up toward the upper-right (near y=540).
 */
export function getPuyangSouthRiverY(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  const diag = 1265 - t * 725;
  const bend1 = Math.sin(t * Math.PI * 2.1 - 0.35) * 64;
  const bend2 = Math.cos(t * Math.PI * 4.0 + 0.8) * 20;
  return diag + bend1 + bend2;
}

/** Half-width of the central diagonal river in world pixels */
export function getPuyangSouthRiverHalfWidth(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  return 88 + Math.sin(t * Math.PI * 3.0 + 0.3) * 18;
}

/**
 * Secondary outer northern tributary bending far out around the upper-right edge
 * (keeps the top-left ally citadel & 6×3 spawn 100% dry and open!).
 */
export function getPuyangNorthRiverY(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  // Far north/northeast bay only dipping below y=0 around x > 1400
  const base = -140 + Math.pow(Math.max(0, t - 0.35) / 0.65, 1.35) * 510;
  const bend = Math.sin(t * Math.PI * 3.2 + 0.8) * 32;
  return base + bend;
}

export function getPuyangNorthRiverHalfWidth(wx: number): number {
  const t = Math.max(0, Math.min(1, wx / PUYANG_WORLD_W));
  return 74 + Math.cos(t * Math.PI * 2.2) * 18;
}

/**
 * Rocky mountain ridges placed along outer non-spawn flanks (south-west corner edge & north-east upper crest)
 * so BOTH diagonal spawn zones (top-left & bottom-right) stay completely clear and spacious.
 */
export function isInPuyangRockyCliff(wx: number, wy: number): boolean {
  // West-southwest jagged cliff shoulder (above bottom-left wave2 candidate)
  const wEdge = Math.hypot((wx - 110) / 170, (wy - 960) / 210);
  if (wEdge < 0.92 + Math.sin(wy * 0.025) * 0.14) return true;

  // East-upper rocky outcrop flanking river bend
  const eEdge = Math.hypot((wx - 2290) / 165, (wy - 1160) / 190);
  if (eEdge < 0.92 + Math.cos(wy * 0.022) * 0.14) return true;

  return false;
}

/** Main winding ochre dirt road polylines connecting Ally Citadel → Central Bridge → Enemy Citadel */
export const PUYANG_ROAD_POLYLINES: { x: number; y: number }[][] = [
  // Primary diagonal campaign highway: Ally Spawn/Citadel -> Central Meadow -> Wooden Bridge -> Enemy Meadow -> Enemy Citadel/Spawn
  [
    { x: 240, y: 150 },
    { x: 516, y: 205 },
    { x: 740, y: 390 },
    { x: 965, y: 615 },
    { x: 1185, y: 785 },
    { x: 1185, y: 1020 },
    { x: 1365, y: 1215 },
    { x: 1625, y: 1425 },
    { x: 1884, y: 1664 },
    { x: 2160, y: 1650 },
  ],
  // Northern western flank supply trail
  [
    { x: 516, y: 205 },
    { x: 420, y: 520 },
    { x: 560, y: 740 },
    { x: 965, y: 615 },
  ],
  // Southern eastern flank supply trail
  [
    { x: 1185, y: 1020 },
    { x: 1590, y: 1060 },
    { x: 1860, y: 1290 },
    { x: 1884, y: 1664 },
  ],
];

/** Muted gray-lavender muddy marshlands hugging inner river bends (matching reference screenshot) */
export const PUYANG_SWAMP_CLUSTERS: PuyangSwampDef[] = [
  // Prominent river-bend misty mudflat west-south of the bridge
  { cx: 880, cy: 1045, rx: 220, ry: 118, rotation: -0.28 },
  // Muddy gray-purple bank curving east-north of the bridge
  { cx: 1520, cy: 760, rx: 235, ry: 125, rotation: -0.22 },
  // Subtle northwest river-edge marsh bend
  { cx: 1935, cy: 485, rx: 180, ry: 96, rotation: 0.14 },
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

/** Checks if point is within a padded fortress footprint */
export function isNearAnyPuyangFortress(wx: number, wy: number, pad = 28): boolean {
  for (const f of PUYANG_FORTRESSES) {
    if (wx >= f.x - pad && wx <= f.x + f.w + pad && wy >= f.y - pad && wy <= f.y + f.h + pad) {
      return true;
    }
  }
  return false;
}

/** Checks if point is inside either corner spawn rect */
export function isInRect(wx: number, wy: number, rect: WorldRect, pad = 0): boolean {
  return (
    wx >= rect.x - pad &&
    wx <= rect.x + rect.w + pad &&
    wy >= rect.y - pad &&
    wy <= rect.y + rect.h + pad
  );
}

/**
 * Generates the exact 40×30 (2400×1800, 60×60 tiles) Puyang (복양) tactical world metadata.
 */
export function buildPuyangMapMeta(colsInput?: number, rowsInput?: number): PuyangMapMeta {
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
      const forestN = puyangValueNoise(wx * 0.0044, wy * 0.0044);
      const roadDist = distanceToPuyangRoad(wx, wy);
      if (forestN > 0.56 && roadDist > 76) {
        tiles[ty][tx] = 'FOREST';
      }

      // 2) Muted gray-lavender muddy swamps along river bends
      for (const sc of PUYANG_SWAMP_CLUSTERS) {
        if (isInEllipse(wx, wy, sc, 0.96) && roadDist > 60) {
          tiles[ty][tx] = 'SWAMP';
        }
      }

      // 3) Diagonal central river & shallow waterside bank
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

      // 4) Far northeast secondary tributary (strictly away from both spawn zones)
      if (wx > 1420) {
        const nrY = getPuyangNorthRiverY(wx);
        if (nrY > -60) {
          const nrHalf = getPuyangNorthRiverHalfWidth(wx);
          const nrDist = Math.abs(wy - nrY);
          if (nrDist < nrHalf * 0.68 || (wy < nrY - 12 && wx > 1950 && wy < 220)) {
            tiles[ty][tx] = 'RIVER';
          } else if (nrDist < nrHalf * 1.14) {
            if (tiles[ty][tx] !== 'RIVER') tiles[ty][tx] = 'WATERSIDE';
          }
        }
      }

      // 5) Winding ochre dirt roads stay clear & fast (moveCost = 1)
      if (roadDist <= 56) {
        roadKeys.add(keyOf(tx, ty));
        if (tiles[ty][tx] === 'FOREST' || tiles[ty][tx] === 'SWAMP') {
          tiles[ty][tx] = 'PLAIN';
        }
      }

      // 6) Rugged side cliff outcrops (away from spawns & citadels)
      if (
        isInPuyangRockyCliff(wx, wy) &&
        !isInRect(wx, wy, PUYANG_ALLY_SPAWN_RECT, 60) &&
        !isInRect(wx, wy, PUYANG_ENEMY_SPAWN_RECT, 60)
      ) {
        tiles[ty][tx] = 'MOUNTAIN';
      }
    }
  }

  // 7) Ensure all candidate Wave 2 outer spawn rectangles stay dry/walkable
  for (const cand of PUYANG_WAVE2_CANDIDATE_RECTS) {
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

  // 8) Strictly TWO citadels (Ally top-left, Enemy bottom-right)
  const fortressCoords: { x: number; y: number }[] = [];
  for (const f of PUYANG_FORTRESSES) {
    const tx = Math.max(0, Math.min(cols - 1, Math.floor(((f.x + f.w / 2) / worldW) * cols)));
    const ty = Math.max(0, Math.min(rows - 1, Math.floor(((f.y + f.h / 2) / worldH) * rows)));
    tiles[ty][tx] = 'FORTRESS';
    if (!fortressCoords.some((c) => c.x === tx && c.y === ty)) {
      fortressCoords.push({ x: tx, y: ty });
    }
  }

  // 9) Map the exact 6×3 red spawn rectangles onto unique walkable logical tiles
  const mapSpawnGridToTiles = (
    rect: WorldRect,
    sortOrder: 'ALLY_DIAGONAL_FRONT' | 'ENEMY_DIAGONAL_FRONT'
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
        cells.push({ x: tx, y: ty, gx, gy });
      }
    }

    if (sortOrder === 'ALLY_DIAGONAL_FRONT') {
      // Leaders / frontline closest to the diagonal center (bottom-right edge of top-left 6×3)
      cells.sort((a, b) => {
        const scoreA = (PUYANG_SPAWN_GRID_COLS - 1 - a.gx) * 1.0 + (PUYANG_SPAWN_GRID_ROWS - 1 - a.gy) * 1.15;
        const scoreB = (PUYANG_SPAWN_GRID_COLS - 1 - b.gx) * 1.0 + (PUYANG_SPAWN_GRID_ROWS - 1 - b.gy) * 1.15;
        return scoreA - scoreB || b.gy - a.gy || b.gx - a.gx;
      });
    } else {
      // Enemy Wave 1 faces back up-left toward the bridge (top-left edge of bottom-right 6×3)
      cells.sort((a, b) => {
        const scoreA = a.gx * 1.0 + a.gy * 1.15;
        const scoreB = b.gx * 1.0 + b.gy * 1.15;
        return scoreA - scoreB || a.gy - b.gy || a.gx - b.gx;
      });
    }
    return cells.map(({ x, y }) => ({ x, y }));
  };

  const allySpawnCoords = mapSpawnGridToTiles(PUYANG_ALLY_SPAWN_RECT, 'ALLY_DIAGONAL_FRONT');
  const allySpawnKeys = new Set(allySpawnCoords.map((c) => keyOf(c.x, c.y)));

  const enemySpawnCoords = mapSpawnGridToTiles(PUYANG_ENEMY_SPAWN_RECT, 'ENEMY_DIAGONAL_FRONT');
  const enemySpawnKeys = new Set(enemySpawnCoords.map((c) => keyOf(c.x, c.y)));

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
    wave2CandidateRects: PUYANG_WAVE2_CANDIDATE_RECTS,
    swampClusters: PUYANG_SWAMP_CLUSTERS,
    northRiverCenterPts,
    southRiverCenterPts,
    roadPolylines: PUYANG_ROAD_POLYLINES,
    northernRiverY,
    southernRiverY,
    mainRoadX: Math.floor(1185 / tileSize),
  };
}

/**
 * Computes strictly non-overlapping spawn positions at opposite diagonal corners:
 * - Allies deploy strictly inside top-left 6×3 spawn (x 60~420, y 60~240)
 * - Enemy Wave 1 deploys strictly inside bottom-right 6×3 spawn (x 1980~2340, y 1560~1740)
 * - Diagonal separation between centers > 2400px (> 32 tiles!)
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

  const pickNextFree = (preferred: { x: number; y: number }[], fallbackCorner: 'TOP_LEFT' | 'BOTTOM_RIGHT'): { x: number; y: number } => {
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

  const minEnemyX = Math.min(...meta.enemySpawnCoords.map((c) => c.x), 33);
  const enemyCoords: { x: number; y: number; row: 'FRONT' | 'BACK' }[] = [];
  for (let i = 0; i < enemies.length; i++) {
    const chosen = pickNextFree(meta.enemySpawnCoords, 'BOTTOM_RIGHT');
    occupied.add(keyOf(chosen.x, chosen.y));
    enemyCoords.push({
      x: chosen.x,
      y: chosen.y,
      row: chosen.x <= minEnemyX + 1 ? 'FRONT' : 'BACK',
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
 * Selects a random outer 6×3 candidate zone for Enemy Wave 2 reinforcements.
 * Strictly passes ONLY candidates whose center is >= 900px (15 logical tiles) away from EVERY living ally unit.
 * If somehow all candidates are closer than 900px, falls back to the candidate farthest from allies.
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

  // Fallback: pick farthest candidate from all living allies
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
