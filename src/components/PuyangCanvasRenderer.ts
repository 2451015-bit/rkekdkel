import {
  PUYANG_ALLY_SPAWN_RECT,
  PUYANG_BRIDGE_RECT,
  PUYANG_ENEMY_SPAWN_RECT,
  PUYANG_SPAWN_GRID_COLS,
  PUYANG_SPAWN_GRID_ROWS,
  PUYANG_SWAMP_CLUSTERS,
  PUYANG_WORLD_H,
  PUYANG_WORLD_W,
  PuyangFortressDef,
  PuyangMapMeta,
  WorldRect,
  distanceToPuyangRoad,
  getPuyangNorthRiverHalfWidth,
  getPuyangNorthRiverY,
  getPuyangSouthRiverHalfWidth,
  getPuyangSouthRiverY,
  isInPuyangBridge,
  isInPuyangRockyCliff,
  isInRect,
  isNearAnyPuyangFortress,
  puyangNoise,
  puyangValueNoise,
} from './puyangMapData';

/** Module-level caches for the remastered 2400×1800 painterly terrain, 6 tree sprites, and 2× citadels */
let cachedTerrainCanvas: HTMLCanvasElement | null = null;
let cachedTreeAtlas: HTMLCanvasElement[] | null = null;
let cachedFortressSprites: Record<'ALLY' | 'ENEMY', HTMLCanvasElement> | null = null;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0 || 1));
  return t * t * (3 - 2 * t);
}

/** Multi-octave fBM noise in [0, 1] */
function fbm(x: number, y: number, octaves = 5): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    v += puyangValueNoise(x * freq, y * freq) * amp;
    norm += amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return v / (norm || 1);
}

/** Computes feathered swamp blend factor in [0, 1] */
function swampBlendAt(wx: number, wy: number): number {
  let maxB = 0;
  for (const s of PUYANG_SWAMP_CLUSTERS) {
    const dx = wx - s.cx;
    const dy = wy - s.cy;
    const cos = Math.cos(-s.rotation);
    const sin = Math.sin(-s.rotation);
    const lx = (dx * cos - dy * sin) / s.rx;
    const ly = (dx * sin + dy * cos) / s.ry;
    const d = Math.sqrt(lx * lx + ly * ly);
    const jitter = (fbm(wx * 0.0085 + 11.3, wy * 0.0085 + 4.7, 4) - 0.5) * 0.42;
    const b = 1 - smoothstep(0.45, 1.05, d + jitter);
    if (b > maxB) maxB = b;
  }
  return maxB;
}

/** Distance from (wx, wy) to the nearest river water surface */
function riverInfoAt(wx: number, wy: number): { inWater: boolean; bankDist: number; depth: number; isNorth: boolean } {
  const jitter = (fbm(wx * 0.01 + 2.1, wy * 0.01 + 5.7, 4) - 0.5) * 32;

  const sy = getPuyangSouthRiverY(wx);
  const sh = getPuyangSouthRiverHalfWidth(wx);
  const sSigned = Math.abs(wy - sy) + jitter - sh;

  let nSigned = 9999;
  if (wx > 1360) {
    const ny = getPuyangNorthRiverY(wx);
    if (ny > -80) {
      const nh = getPuyangNorthRiverHalfWidth(wx);
      const nBandSigned = Math.abs(wy - ny) + jitter - nh;
      nSigned = wy < ny && wx > 1940 && wy < 240 ? Math.min(nBandSigned, -22 + jitter * 0.35) : nBandSigned;
    }
  }

  if (sSigned <= nSigned) {
    return {
      inWater: sSigned < 0,
      bankDist: Math.max(0, sSigned),
      depth: clamp01(-sSigned / (sh * 0.92)),
      isNorth: false,
    };
  }
  return {
    inWater: nSigned < 0,
    bankDist: Math.max(0, nSigned),
    depth: clamp01(-nSigned / 95),
    isNorth: true,
  };
}

/**
 * Generates 6 painterly high-resolution offscreen tree sprites (NO blocky conifers, NO blurry round blobs!).
 * Unified lighting across every object: top-left sunlight → bottom-right cast shadow.
 * Each tree layers 5 distinct tonal leaf-cluster steps over weathered bark trunks & rich elliptical ground shadows.
 */
function getOrCreateTreeSprites(): HTMLCanvasElement[] {
  if (cachedTreeAtlas) return cachedTreeAtlas;
  const variants: HTMLCanvasElement[] = [];

  // 5-tier shaded-to-sunlit natural woodland palettes
  const palettes = [
    ['#16260E', '#253D17', '#385821', '#53772D', '#7E9F41'], // classic sunlit olive-oak
    ['#122414', '#1F3A1E', '#305428', '#497335', '#749A46'], // deep lush forest ash
    ['#1A260D', '#2D3E16', '#445921', '#62782E', '#8EA042'], // warm golden-olive elm
    ['#112113', '#1D351D', '#2E4E27', '#446B34', '#699145'], // tall layered woodland cedar
    ['#15230F', '#233818', '#385422', '#52732F', '#7A9940'], // broadleaf willow/poplar
    ['#182710', '#273E18', '#3C5924', '#577832', '#82A147'], // dense woodland shrub
  ];

  const drawLeafPuff = (
    ctx: CanvasRenderingContext2D,
    lx: number,
    ly: number,
    radX: number,
    radY: number,
    color: string,
    seed: number
  ) => {
    ctx.fillStyle = color;
    const lobes = 7;
    for (let i = 0; i < lobes; i++) {
      const ang = (i / lobes) * Math.PI * 2 + seed;
      const dist = radX * (0.28 + puyangNoise(seed + i, ly) * 0.34);
      const r = Math.max(2.2, radY * (0.42 + puyangNoise(lx, i * 3 + seed) * 0.34));
      ctx.beginPath();
      ctx.ellipse(
        lx + Math.cos(ang) * dist,
        ly + Math.sin(ang) * dist * 0.72,
        r * 1.08,
        r * 0.9,
        ang * 0.25,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(lx, ly, radX * 0.62, radY * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  for (let v = 0; v < 6; v++) {
    const isShrub = v === 5;
    const isTall = v === 3 || v === 4;
    const W = isShrub ? 96 : isTall ? 120 : 128;
    const H = isShrub ? 88 : isTall ? 154 : 138;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    if (!ctx) continue;

    const pal = palettes[v];
    const cx = W * 0.48;
    const baseY = H - 20;

    // 1) Grounded soft elliptical cast shadow extending down-right (unified top-left sunlight!)
    const shGrad = ctx.createRadialGradient(cx + 16, baseY + 6, 4, cx + 18, baseY + 7, isShrub ? 34 : 46);
    shGrad.addColorStop(0, 'rgba(12, 20, 8, 0.52)');
    shGrad.addColorStop(0.55, 'rgba(12, 20, 8, 0.28)');
    shGrad.addColorStop(1, 'rgba(12, 20, 8, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(cx + 18, baseY + 7, isShrub ? 34 : 46, isShrub ? 15 : 21, 0.14, 0, Math.PI * 2);
    ctx.fill();

    // 2) Painterly bark trunk + primary root flare + lower branch forks (unless low shrub)
    if (!isShrub) {
      const trunkW = isTall ? 10 : 12;
      const trunkH = isTall ? 46 : 36;
      const tGrad = ctx.createLinearGradient(cx - trunkW / 2, baseY, cx + trunkW / 2, baseY);
      tGrad.addColorStop(0, '#6B4E30');
      tGrad.addColorStop(0.45, '#4A341E');
      tGrad.addColorStop(1, '#23160B');
      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.moveTo(cx - trunkW * 0.72, baseY + 2);
      ctx.quadraticCurveTo(cx - trunkW * 0.42, baseY - trunkH * 0.5, cx - trunkW * 0.35, baseY - trunkH);
      ctx.lineTo(cx + trunkW * 0.38, baseY - trunkH);
      ctx.quadraticCurveTo(cx + trunkW * 0.48, baseY - trunkH * 0.5, cx + trunkW * 0.8, baseY + 2);
      ctx.closePath();
      ctx.fill();

      // Secondary branch hints peeking beneath canopy
      ctx.strokeStyle = '#332212';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 2, baseY - trunkH + 10);
      ctx.lineTo(cx - 16, baseY - trunkH - 6);
      ctx.moveTo(cx + 2, baseY - trunkH + 12);
      ctx.lineTo(cx + 17, baseY - trunkH - 4);
      ctx.stroke();
    }

    // 3) Five distinct irregular tonal foliage tiers stacked back-to-front / bottom-to-top
    const crownClusters: { ox: number; oy: number; rx: number; ry: number; tier: number }[] = isShrub
      ? [
          { ox: -14, oy: -12, rx: 16, ry: 12, tier: 0 },
          { ox: 14, oy: -10, rx: 16, ry: 12, tier: 0 },
          { ox: 0, oy: -16, rx: 19, ry: 14, tier: 1 },
          { ox: -16, oy: -20, rx: 14, ry: 11, tier: 2 },
          { ox: 12, oy: -19, rx: 14, ry: 10, tier: 2 },
          { ox: -3, oy: -26, rx: 15, ry: 11, tier: 3 },
          { ox: -12, oy: -26, rx: 11, ry: 9, tier: 3 },
          { ox: -8, oy: -31, rx: 10, ry: 7.5, tier: 4 },
        ]
      : isTall
      ? [
          // Soft layered cypress/cedar crown (organic feathered boughs, NOT blocky triangles!)
          { ox: -18, oy: -40, rx: 21, ry: 14, tier: 0 },
          { ox: 18, oy: -38, rx: 21, ry: 14, tier: 0 },
          { ox: 0, oy: -34, rx: 23, ry: 14, tier: 0 },
          { ox: -20, oy: -52, rx: 19, ry: 13, tier: 1 },
          { ox: 17, oy: -50, rx: 19, ry: 13, tier: 1 },
          { ox: 0, oy: -48, rx: 22, ry: 14, tier: 1 },
          { ox: -14, oy: -66, rx: 18, ry: 13, tier: 2 },
          { ox: 14, oy: -64, rx: 17, ry: 12, tier: 2 },
          { ox: -1, oy: -68, rx: 19, ry: 13, tier: 2 },
          { ox: -11, oy: -82, rx: 15, ry: 12, tier: 3 },
          { ox: 9, oy: -80, rx: 14, ry: 11, tier: 3 },
          { ox: -2, oy: -93, rx: 13, ry: 11, tier: 3 },
          { ox: -7, oy: -98, rx: 10, ry: 8.5, tier: 4 },
          { ox: -13, oy: -84, rx: 8.5, ry: 6.5, tier: 4 },
          { ox: -14, oy: -58, rx: 8, ry: 6, tier: 4 },
        ]
      : [
          // Broad spreading deciduous oak canopy
          { ox: -24, oy: -42, rx: 21, ry: 15, tier: 0 },
          { ox: 22, oy: -38, rx: 21, ry: 15, tier: 0 },
          { ox: 0, oy: -36, rx: 24, ry: 15, tier: 0 },
          { ox: -26, oy: -56, rx: 20, ry: 15, tier: 1 },
          { ox: 23, oy: -52, rx: 20, ry: 15, tier: 1 },
          { ox: -2, oy: -54, rx: 26, ry: 17, tier: 1 },
          { ox: -22, oy: -68, rx: 19, ry: 14, tier: 2 },
          { ox: 18, oy: -65, rx: 18, ry: 13, tier: 2 },
          { ox: -2, oy: -70, rx: 23, ry: 15, tier: 2 },
          { ox: -16, oy: -79, rx: 16, ry: 12, tier: 3 },
          { ox: 10, oy: -77, rx: 15, ry: 11, tier: 3 },
          { ox: -24, oy: -62, rx: 12, ry: 10, tier: 3 },
          { ox: -10, oy: -87, rx: 13, ry: 9.5, tier: 4 },
          { ox: -21, oy: -74, rx: 10, ry: 7.5, tier: 4 },
          { ox: 2, oy: -83, rx: 9, ry: 6.5, tier: 4 },
        ];

    for (let i = 0; i < crownClusters.length; i++) {
      const cl = crownClusters[i];
      const jitterX = (puyangNoise(v * 7 + i, cl.ox) - 0.5) * 6;
      const jitterY = (puyangNoise(cl.oy, v * 11 + i) - 0.5) * 5;
      drawLeafPuff(
        ctx,
        cx + cl.ox + jitterX,
        baseY + cl.oy + jitterY,
        cl.rx,
        cl.ry,
        pal[cl.tier],
        v * 13 + i * 2.1
      );
    }

    // 4) Fine painted leaf-cluster highlight flecks facing top-left sun
    const fleckCount = isShrub ? 18 : 34;
    for (let i = 0; i < fleckCount; i++) {
      const fx = cx - 4 + (puyangNoise(v * 17 + i, 4.3) - 0.58) * (isShrub ? 36 : 58);
      const fy = baseY - (isShrub ? 18 : 66) + (puyangNoise(2.9, v * 19 + i) - 0.52) * (isShrub ? 20 : 48);
      const fr = 1.6 + puyangNoise(i, v) * 2.4;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(182, 208, 102, 0.72)' : 'rgba(128, 164, 62, 0.58)';
      ctx.beginPath();
      ctx.ellipse(fx, fy, fr * 1.25, fr * 0.85, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    variants.push(c);
  }

  cachedTreeAtlas = variants;
  return variants;
}

/**
 * Generates high-resolution 2× supersampled offscreen citadel sprites (360×300 each):
 * - Curved sweeping eaves, ribbed tile-gutter shading, gold ridge dragon finials
 * - Weathered ashlar stone curtain walls with mortar lines & merlons
 * - Timber-plank iron-studded arched front gate
 * - Courtyard plum blossoms (Ally) / brazier embers (Enemy)
 * - Grounded bottom-right cast shadow matching unified top-left sunlight
 */
function getOrCreateFortressSprites(): Record<'ALLY' | 'ENEMY', HTMLCanvasElement> {
  if (cachedFortressSprites) return cachedFortressSprites;

  const bake = (faction: 'ALLY' | 'ENEMY'): HTMLCanvasElement => {
    const isAlly = faction === 'ALLY';
    const W = 360;
    const H = 300;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    if (!ctx) return c;

    ctx.save();
    ctx.translate(W / 2, H / 2 + 6);
    ctx.scale(2, 2); // 2× supersampled crispness!

    const roofDark = isAlly ? '#13284A' : '#3C1210';
    const roofMid = isAlly ? '#21477E' : '#73221D';
    const roofHi = isAlly ? '#4576BD' : '#A63A30';
    const ridgeGold = isAlly ? '#EBC975' : '#D49A48';
    const wallDark = isAlly ? '#564E42' : '#423932';
    const wallMid = isAlly ? '#7C7262' : '#63564B';
    const wallTop = isAlly ? '#B5AA96' : '#968778';
    const bannerMain = isAlly ? '#234F94' : '#9B2620';

    // 1) Soft grounded ambient shadow extending down-right
    const shG = ctx.createRadialGradient(8, 12, 16, 12, 14, 96);
    shG.addColorStop(0, 'rgba(10, 14, 8, 0.56)');
    shG.addColorStop(0.68, 'rgba(10, 14, 8, 0.34)');
    shG.addColorStop(1, 'rgba(10, 14, 8, 0)');
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.roundRect(-62, -36, 148, 102, 12);
    ctx.fill();

    // 2) Courtyard packed ochre ground
    ctx.fillStyle = isAlly ? '#B5A17A' : '#937C63';
    ctx.fillRect(-58, -42, 116, 82);

    // Subtle courtyard flagstones
    ctx.strokeStyle = 'rgba(54, 42, 26, 0.25)';
    ctx.lineWidth = 0.7;
    for (let gy = -30; gy <= 32; gy += 12) {
      ctx.beginPath();
      ctx.moveTo(-54, gy);
      ctx.lineTo(54, gy);
      ctx.stroke();
    }

    // Courtyard accents (Ally: subtle spring blossoms; Enemy: warm ember braziers)
    if (isAlly) {
      for (const [bx, by] of [[-36, 12], [-30, 18], [34, -8], [29, -15]]) {
        ctx.fillStyle = '#E58FA2';
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FAD0D9';
        ctx.beginPath();
        ctx.arc(bx - 1.5, by - 1.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (const [bx, by] of [[-34, 16], [34, 16]]) {
        ctx.fillStyle = '#2B2523';
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.arc(bx, by - 1, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(bx - 0.8, by - 1.6, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3) Weathered ashlar stone curtain walls with mortar joints & merlons
    const drawStoneWall = (wx: number, wy: number, ww: number, wh: number, horiz: boolean) => {
      const wg = horiz
        ? ctx.createLinearGradient(wx, wy, wx, wy + wh)
        : ctx.createLinearGradient(wx, wy, wx + ww, wy);
      wg.addColorStop(0, wallTop);
      wg.addColorStop(0.35, wallMid);
      wg.addColorStop(1, wallDark);
      ctx.fillStyle = wg;
      ctx.fillRect(wx, wy, ww, wh);

      // Mortar masonry lines
      ctx.strokeStyle = 'rgba(28, 22, 16, 0.42)';
      ctx.lineWidth = 0.7;
      if (horiz) {
        for (let sx = wx + 8; sx < wx + ww; sx += 9) {
          ctx.beginPath();
          ctx.moveTo(sx, wy);
          ctx.lineTo(sx, wy + wh);
          ctx.stroke();
        }
      } else {
        for (let sy = wy + 8; sy < wy + wh; sy += 9) {
          ctx.beginPath();
          ctx.moveTo(wx, sy);
          ctx.lineTo(wx + ww, sy);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = '#201912';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(wx, wy, ww, wh);
    };

    drawStoneWall(-66, -48, 132, 12, true); // North
    drawStoneWall(-66, 34, 44, 13, true);   // South-left
    drawStoneWall(22, 34, 44, 13, true);    // South-right
    drawStoneWall(-66, -48, 12, 95, false); // West
    drawStoneWall(54, -48, 12, 95, false);  // East

    // Battlement merlons along top wall
    for (let mx = -62; mx <= 54; mx += 11) {
      ctx.fillStyle = wallTop;
      ctx.fillRect(mx, -52, 6, 4.5);
      ctx.strokeStyle = '#201912';
      ctx.lineWidth = 0.9;
      ctx.strokeRect(mx, -52, 6, 4.5);
    }

    // 4) Helper: Curved pagoda tiled roof with ribbed tile gutters & upturned corner eaves
    const drawCurvedTiledRoof = (rx: number, ry: number, rw: number, rh: number, main: string, hi: string, dark: string) => {
      // Soft roof overhang shadow
      ctx.fillStyle = 'rgba(10, 12, 16, 0.42)';
      ctx.beginPath();
      ctx.moveTo(rx - rw / 2 - 4, ry + rh / 2 + 4);
      ctx.quadraticCurveTo(rx, ry + rh / 2 + 8, rx + rw / 2 + 8, ry + rh / 2 + 4);
      ctx.lineTo(rx + rw / 2 + 4, ry - rh / 2 + 5);
      ctx.lineTo(rx - rw / 2, ry - rh / 2 + 5);
      ctx.closePath();
      ctx.fill();

      // Main curved eaves silhouette
      const rg = ctx.createLinearGradient(rx - rw / 2, ry - rh / 2, rx + rw / 2, ry + rh / 2);
      rg.addColorStop(0, hi);
      rg.addColorStop(0.45, main);
      rg.addColorStop(1, dark);

      ctx.fillStyle = rg;
      ctx.beginPath();
      // Left upturned sweeping eave
      ctx.moveTo(rx - rw / 2 - 7, ry + rh / 2 - 2);
      ctx.quadraticCurveTo(rx - rw * 0.34, ry + rh * 0.1, rx - rw * 0.32, ry - rh / 2);
      // Curved top ridge saddle
      ctx.quadraticCurveTo(rx, ry - rh / 2 - 2, rx + rw * 0.32, ry - rh / 2);
      // Right upturned sweeping eave
      ctx.quadraticCurveTo(rx + rw * 0.34, ry + rh * 0.1, rx + rw / 2 + 7, ry + rh / 2 - 2);
      // Gently sagging bottom drip edge
      ctx.quadraticCurveTo(rx, ry + rh / 2 + 4, rx - rw / 2 - 7, ry + rh / 2 - 2);
      ctx.closePath();
      ctx.fill();

      // Ribbed ceramic tile gutter shading lines
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(8, 12, 18, 0.36)';
      ctx.lineWidth = 1.05;
      for (let t = -rw * 0.48; t <= rw * 0.48; t += 4.2) {
        const spread = t * 1.18;
        ctx.beginPath();
        ctx.moveTo(rx + t * 0.62, ry - rh / 2 - 2);
        ctx.quadraticCurveTo(rx + t * 0.9, ry, rx + spread, ry + rh / 2 + 4);
        ctx.stroke();
      }
      // Subtle top-left sunlight ridge sheen
      ctx.strokeStyle = 'rgba(255, 248, 224, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(rx - rw * 0.3, ry - rh / 2 + 1.5);
      ctx.quadraticCurveTo(rx - rw * 0.35, ry + rh * 0.1, rx - rw / 2 - 5, ry + rh / 2 - 2);
      ctx.stroke();
      ctx.restore();

      // Crisp dark eaves ink line
      ctx.strokeStyle = '#121318';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(rx - rw / 2 - 7, ry + rh / 2 - 2);
      ctx.quadraticCurveTo(rx - rw * 0.34, ry + rh * 0.1, rx - rw * 0.32, ry - rh / 2);
      ctx.quadraticCurveTo(rx, ry - rh / 2 - 2, rx + rw * 0.32, ry - rh / 2);
      ctx.quadraticCurveTo(rx + rw * 0.34, ry + rh * 0.1, rx + rw / 2 + 7, ry + rh / 2 - 2);
      ctx.quadraticCurveTo(rx, ry + rh / 2 + 4, rx - rw / 2 - 7, ry + rh / 2 - 2);
      ctx.stroke();

      // Ornate gold ridge beam & dragon-tail chiwen finials
      ctx.strokeStyle = ridgeGold;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx - rw * 0.33, ry - rh / 2 - 0.5);
      ctx.lineTo(rx + rw * 0.33, ry - rh / 2 - 0.5);
      ctx.stroke();

      ctx.fillStyle = ridgeGold;
      ctx.beginPath();
      ctx.arc(rx - rw * 0.33, ry - rh / 2 - 2.2, 2.2, 0, Math.PI * 2);
      ctx.arc(rx + rw * 0.33, ry - rh / 2 - 2.2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    };

    // 5) Central grand keep hall (crimson/dark timber walls + double-tiered curved roof)
    ctx.fillStyle = isAlly ? '#6E261E' : '#431917';
    ctx.fillRect(-26, -18, 52, 34);
    ctx.strokeStyle = '#20100C';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-26, -18, 52, 34);

    // Timber doorway / veranda pillars
    ctx.fillStyle = '#E5BE67';
    for (const px of [-18, -6, 6, 18]) {
      ctx.fillRect(px - 1, -2, 2, 16);
    }

    drawCurvedTiledRoof(0, -14, 64, 24, roofMid, roofHi, roofDark);
    drawCurvedTiledRoof(0, -28, 46, 18, isAlly ? '#1A3A6A' : '#591816', roofHi, roofDark);

    // 6) Four corner watchtower roofs
    drawCurvedTiledRoof(-54, -36, 30, 18, roofMid, roofHi, roofDark);
    drawCurvedTiledRoof(54, -36, 30, 18, roofMid, roofHi, roofDark);
    drawCurvedTiledRoof(-54, 24, 30, 18, roofMid, roofHi, roofDark);
    drawCurvedTiledRoof(54, 24, 30, 18, roofMid, roofHi, roofDark);

    // 7) Timber-plank iron-studded arched front gatehouse
    drawStoneWall(-22, 26, 44, 25, true);
    // Stone arch frame
    ctx.fillStyle = '#261D15';
    ctx.beginPath();
    ctx.arc(0, 41, 10.5, Math.PI, 0);
    ctx.lineTo(10.5, 51);
    ctx.lineTo(-10.5, 51);
    ctx.closePath();
    ctx.fill();
    // Recessed oak wooden double gate doors with iron studs
    const doorG = ctx.createLinearGradient(-8, 34, 8, 51);
    doorG.addColorStop(0, '#59371E');
    doorG.addColorStop(1, '#2D1A0C');
    ctx.fillStyle = doorG;
    ctx.beginPath();
    ctx.arc(0, 41, 8.6, Math.PI, 0);
    ctx.lineTo(8.6, 51);
    ctx.lineTo(-8.6, 51);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#140B05';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 32.5);
    ctx.lineTo(0, 51);
    ctx.stroke();
    // Gold/iron door knockers & studs
    ctx.fillStyle = '#D4A853';
    for (const dx of [-4.5, 4.5]) {
      for (const dy of [39, 44, 48]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawCurvedTiledRoof(0, 27, 48, 17, roofMid, roofHi, roofDark);

    // 8) Fluttering silk faction banners flanking the keep
    for (const bx of [-29, 27]) {
      ctx.strokeStyle = '#24170C';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx, -32);
      ctx.lineTo(bx, -58);
      ctx.stroke();
      ctx.fillStyle = ridgeGold;
      ctx.beginPath();
      ctx.arc(bx, -59, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bannerMain;
      ctx.beginPath();
      ctx.moveTo(bx + 1, -57);
      ctx.quadraticCurveTo(bx + 8, -55, bx + 15, -57);
      ctx.lineTo(bx + 13, -52);
      ctx.lineTo(bx + 15, -47);
      ctx.quadraticCurveTo(bx + 8, -49, bx + 1, -47);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ridgeGold;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // 9) Unboxed thin-outlined faction label beneath the citadel
    ctx.font = 'bold 11.5px "Noto Serif KR", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#09090B';
    const label = isAlly ? '아군 본성' : '적군 본성';
    ctx.strokeText(label, 0, 66);
    ctx.fillStyle = isAlly ? '#D8ECFF' : '#FFD8CC';
    ctx.fillText(label, 0, 66);

    ctx.restore();
    return c;
  };

  cachedFortressSprites = {
    ALLY: bake('ALLY'),
    ENEMY: bake('ENEMY'),
  };
  return cachedFortressSprites;
}

/**
 * Draws faceted painterly rocky mountain cliffs aligned to top-left sunlight → bottom-right shadow.
 */
function drawRockyCliffCluster(
  ctx: CanvasRenderingContext2D,
  peaks: { x: number; y: number; r: number; h: number }[]
): void {
  for (const p of peaks) {
    const basePts = 7;
    const ridge: { x: number; y: number }[] = [];
    for (let i = 0; i < basePts; i++) {
      const a = (i / basePts) * Math.PI * 2 + puyangNoise(p.x, i) * 0.35;
      const rad = p.r * (0.76 + puyangNoise(i * 3.1, p.y) * 0.4);
      ridge.push({ x: p.x + Math.cos(a) * rad, y: p.y + Math.sin(a) * rad * 0.72 });
    }
    const apex = { x: p.x + (puyangNoise(p.x, p.y) - 0.5) * 18, y: p.y - p.h };

    // Grounded elliptical cast shadow down-right
    const sh = ctx.createRadialGradient(p.x + 18, p.y + 18, 20, p.x + 22, p.y + 20, p.r * 1.15);
    sh.addColorStop(0, 'rgba(14, 18, 10, 0.48)');
    sh.addColorStop(1, 'rgba(14, 18, 10, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(p.x + 22, p.y + 20, p.r * 1.15, p.r * 0.68, 0.1, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < basePts; i++) {
      const a = ridge[i];
      const b = ridge[(i + 1) % basePts];
      const mx = (a.x + b.x) / 2 - apex.x;
      const my = (a.y + b.y) / 2 - apex.y;
      const light = clamp01(0.45 - (mx * 0.65 + my * 0.75) / Math.max(40, p.r * 1.6));
      const r = Math.round(lerp(66, 162, light));
      const g = Math.round(lerp(62, 152, light));
      const bl = Math.round(lerp(48, 118, light));
      ctx.fillStyle = `rgb(${r},${g},${bl})`;
      ctx.beginPath();
      ctx.moveTo(apex.x, apex.y);
      ctx.lineTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(28, 24, 18, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Painted geological crack striations
      if (light > 0.25) {
        ctx.strokeStyle = 'rgba(42, 34, 24, 0.34)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(lerp(apex.x, a.x, 0.3), lerp(apex.y, a.y, 0.3));
        ctx.lineTo(lerp(apex.x, b.x, 0.68), lerp(apex.y, b.y, 0.68));
        ctx.stroke();
      }
    }

    // Sunlit ridge crest & olive moss cushions
    ctx.strokeStyle = 'rgba(218, 206, 174, 0.56)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ridge[3].x, ridge[3].y);
    ctx.lineTo(apex.x, apex.y);
    ctx.lineTo(ridge[4].x, ridge[4].y);
    ctx.stroke();

    ctx.fillStyle = 'rgba(84, 108, 42, 0.62)';
    ctx.beginPath();
    ctx.ellipse(apex.x - 10, apex.y + 18, 20, 10, -0.35, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws the weathered oak wooden bridge with plank seams, iron nails, rail cast shadows,
 * AND soft translucent reflections rippling on the emerald-teal water beneath!
 */
function drawWoodenBridge(ctx: CanvasRenderingContext2D, rect: WorldRect): void {
  const { x, y, w, h } = rect;
  ctx.save();

  // 1) Shimmering water reflection below & right of the bridge deck
  const refG = ctx.createLinearGradient(x, y + h * 0.2, x + w + 26, y + h * 0.8);
  refG.addColorStop(0, 'rgba(12, 48, 52, 0.52)');
  refG.addColorStop(0.65, 'rgba(54, 44, 24, 0.36)');
  refG.addColorStop(1, 'rgba(12, 48, 52, 0)');
  ctx.fillStyle = refG;
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 12, w + 20, h - 14, 6);
  ctx.fill();

  // Soft water ripple reflection slats
  for (let i = 0; i < 10; i++) {
    const ry = y + 26 + i * ((h - 52) / 10);
    ctx.fillStyle = 'rgba(154, 224, 220, 0.16)';
    ctx.fillRect(x + w + 8 + (i % 3) * 4, ry, 18 - (i % 2) * 5, 2.5);
  }

  // 2) Dark timber pier pilings
  ctx.fillStyle = '#2F1D0E';
  ctx.fillRect(x - 6, y + 16, w + 12, 14);
  ctx.fillRect(x - 6, y + h - 30, w + 12, 14);

  // 3) Individual weathered oak planks with grain lines, gaps & iron nail heads
  const plankCount = 22;
  const plankH = h / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const py = y + i * plankH;
    const tone = puyangNoise(i * 2.7, 9.1);
    const r = Math.round(lerp(122, 166, tone));
    const g = Math.round(lerp(88, 122, tone));
    const b = Math.round(lerp(48, 70, tone));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, py + 0.6, w, plankH - 1.3);

    // Subtle left-to-right daylight deck sheen
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 238, 196, 0.08)';
      ctx.fillRect(x + 4, py + 1.2, w * 0.45, plankH * 0.35);
    }

    // Plank seam gap
    ctx.fillStyle = 'rgba(34, 20, 9, 0.72)';
    ctx.fillRect(x, py + plankH - 1.1, w, 1.1);

    // Organic horizontal wood grain streak
    ctx.strokeStyle = 'rgba(64, 42, 18, 0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 8 + tone * 14, py + plankH * 0.42);
    ctx.lineTo(x + w - 10 - tone * 16, py + plankH * 0.56);
    ctx.stroke();

    // Iron bolt nail heads
    ctx.fillStyle = 'rgba(28, 22, 16, 0.78)';
    ctx.beginPath();
    ctx.arc(x + 12, py + plankH * 0.5, 1.5, 0, Math.PI * 2);
    ctx.arc(x + w - 12, py + plankH * 0.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4) Heavy longitudinal side rails + cast shadow falling onto right deck edge
  ctx.fillStyle = 'rgba(28, 18, 8, 0.32)';
  ctx.fillRect(x + 6, y + 6, 8, h - 12); // left rail shadow onto deck
  ctx.fillRect(x + w - 1, y + 6, 8, h - 12); // right rail shadow over river

  const railW = 9;
  for (const rx of [x - 3, x + w - railW + 3]) {
    ctx.fillStyle = '#4A3118';
    ctx.fillRect(rx, y + 6, railW, h - 12);
    ctx.fillStyle = '#8C6438';
    ctx.fillRect(rx + 1.5, y + 6, railW * 0.35, h - 12);
    ctx.strokeStyle = '#241509';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(rx, y + 6, railW, h - 12);
  }

  // 5) Turned timber handrail posts with rounded caps & shadows
  for (const frac of [0.02, 0.25, 0.5, 0.75, 0.98]) {
    const py = y + frac * h;
    for (const px of [x + 1.5, x + w - 1.5]) {
      ctx.fillStyle = 'rgba(20, 14, 6, 0.44)';
      ctx.beginPath();
      ctx.ellipse(px + 6, py + 6, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#462D16';
      ctx.strokeStyle = '#1E1208';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#996F3E';
      ctx.beginPath();
      ctx.arc(px - 1.8, py - 1.8, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6) Feathered warm ochre dust blending bridge ends smoothly onto dirt roads
  for (const endY of [y, y + h]) {
    const grad = ctx.createRadialGradient(x + w / 2, endY, 10, x + w / 2, endY, w * 0.75);
    grad.addColorStop(0, 'rgba(182, 158, 98, 0.72)');
    grad.addColorStop(1, 'rgba(182, 158, 98, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, endY, w * 0.82, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Generates & caches the full 2400×1800 multi-layer painterly daylight battlefield ONCE.
 * Matching the reference screenshot:
 *  - Bright natural daylight olive, yellow-green, and mossy grass patches via multi-frequency FBM
 *  - Irregular feathered ochre dirt roads overlaid with cart-wheel ruts, pebbles & dry soil blotches
 *  - 4-stage river blending: shallow emerald bank → deep teal water → wave highlights → gray-lavender swamp rim
 *  - Crisp daylight clarity (heavy muddy dark vignette removed!)
 *  - Unified top-left sunlight → bottom-right shadow across 6 painterly tree sprites & faceted cliffs
 */
export function getOrCreatePuyangTerrainCanvas(meta: PuyangMapMeta): HTMLCanvasElement {
  if (cachedTerrainCanvas) return cachedTerrainCanvas;

  const canvas = document.createElement('canvas');
  canvas.width = PUYANG_WORLD_W;
  canvas.height = PUYANG_WORLD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // High-resolution painterly albedo synthesis at 1000×750, smoothly upscaled onto 2400×1800
  const texW = 1000;
  const texH = 750;
  const texCanvas = document.createElement('canvas');
  texCanvas.width = texW;
  texCanvas.height = texH;
  const tctx = texCanvas.getContext('2d')!;
  const img = tctx.createImageData(texW, texH);
  const data = img.data;

  for (let py = 0; py < texH; py++) {
    const wy = (py / texH) * PUYANG_WORLD_H;
    for (let px = 0; px < texW; px++) {
      const wx = (px / texW) * PUYANG_WORLD_W;

      const macro = fbm(wx * 0.0024, wy * 0.0024, 5);
      const mid = fbm(wx * 0.0095 + 17.3, wy * 0.0095 + 5.1, 4);
      const micro = fbm(wx * 0.036 + 31.7, wy * 0.036 + 9.3, 3);
      const fine = puyangNoise(px * 1.27, py * 1.63);

      // 1) Vibrant daylight olive, yellow-green & mossy grass meadow (matching reference screenshot!)
      const grassMix = clamp01(macro * 0.56 + mid * 0.30 + micro * 0.14);
      let r = lerp(84, 154, grassMix);
      let g = lerp(108, 174, grassMix);
      let b = lerp(36, 72, grassMix);

      // Rich darker mossy patches under woodland areas
      const forestPatch = smoothstep(0.54, 0.75, macro);
      r = lerp(r, 56, forestPatch * 0.54);
      g = lerp(g, 82, forestPatch * 0.52);
      b = lerp(b, 26, forestPatch * 0.45);

      // Natural warm sunlit dry-grass meadows
      const sunMeadow = smoothstep(0.64, 0.86, mid * 0.65 + (1 - macro) * 0.35);
      r = lerp(r, 166, sunMeadow * 0.34);
      g = lerp(g, 176, sunMeadow * 0.28);
      b = lerp(b, 86, sunMeadow * 0.26);

      // 2) Dusty gray-lavender muddy swamp border (4th blend stage along river bends!)
      const swB = swampBlendAt(wx, wy);
      if (swB > 0.01) {
        const swNoise = fbm(wx * 0.013 + 3.2, wy * 0.013 + 8.9, 4);
        const sr = lerp(136, 174, swNoise);
        const sg = lerp(128, 164, swNoise);
        const sb = lerp(146, 184, swNoise);
        r = lerp(r, sr, swB * 0.9);
        g = lerp(g, sg, swB * 0.9);
        b = lerp(b, sb, swB * 0.9);
      }

      // 3) Irregular feathered ochre dirt roads with wheel ruts & dry soil blotches
      const roadDist = distanceToPuyangRoad(wx, wy);
      const edgeJitter = (mid - 0.5) * 32 + (micro - 0.5) * 14;
      const roadBlend = 1 - smoothstep(22, 66, roadDist + edgeJitter);
      if (roadBlend > 0.01) {
        // Twin darker wheel-rut tracks running parallel along road center
        const rutCenter = Math.abs(roadDist - 15);
        const rutDark = (1 - smoothstep(0, 6.5, rutCenter)) * 0.28;
        const soilBlotch = smoothstep(0.58, 0.82, micro) * 0.22;
        const rr = lerp(170, 206, mid) * (1 - rutDark) + (soilBlotch * -24);
        const rg = lerp(144, 178, mid) * (1 - rutDark) + (soilBlotch * -22);
        const rb = lerp(84, 110, mid) * (1 - rutDark) + (soilBlotch * -14);
        r = lerp(r, rr, roadBlend * 0.92);
        g = lerp(g, rg, roadBlend * 0.92);
        b = lerp(b, rb, roadBlend * 0.92);
      }

      // 4) 4-Stage River Blending:
      //    Stage A (landward edge): wet sandy shore + gray-lavender silt rim
      //    Stage B (shallow): bright emerald-turquoise shelf
      //    Stage C (deep): rich dark teal depth
      //    Stage D (surface): organic wave ripple highlights (drawn cleanly below too!)
      const rv = riverInfoAt(wx, wy);
      if (rv.inWater) {
        const ripple = fbm(wx * 0.019 + wy * 0.011, wy * 0.029 - wx * 0.008, 3);
        const deep = smoothstep(0.0, 0.52, rv.depth);
        const wr = lerp(64, 18, deep) + (ripple - 0.5) * 18;
        const wg = lerp(194, 112, deep) + (ripple - 0.5) * 22;
        const wb = lerp(182, 126, deep) + (ripple - 0.5) * 20;
        r = wr;
        g = wg;
        b = wb;
        // Thin sunlit shoreline foam rim
        if (rv.depth < 0.09 && ripple > 0.48) {
          const foam = (1 - rv.depth / 0.09) * 0.55;
          r = lerp(r, 206, foam);
          g = lerp(g, 242, foam);
          b = lerp(b, 238, foam);
        }
      } else if (rv.bankDist < 42) {
        const shoreB = 1 - smoothstep(0, 42, rv.bankDist);
        const wetStep = smoothstep(0, 14, rv.bankDist);
        // Inner wet ochre sand fading to soft mossy silt edge
        const bankR = lerp(164, 122, wetStep);
        const bankG = lerp(152, 120, wetStep);
        const bankB = lerp(112, 92, wetStep);
        r = lerp(r, bankR, shoreB * 0.72);
        g = lerp(g, bankG, shoreB * 0.72);
        b = lerp(b, bankB, shoreB * 0.72);
      }

      // 5) Rocky soil earth base beneath flank cliffs
      if (isInPuyangRockyCliff(wx, wy)) {
        r = lerp(r, 102, 0.65);
        g = lerp(g, 92, 0.65);
        b = lerp(b, 68, 0.65);
      }

      // Subtle crisp micro-stipple texture (bright daylight — NO heavy brown vignette!)
      const stipple = (fine - 0.5) * 11;
      const idx = (py * texW + px) * 4;
      data[idx] = Math.max(0, Math.min(255, r + stipple));
      data[idx + 1] = Math.max(0, Math.min(255, g + stipple));
      data[idx + 2] = Math.max(0, Math.min(255, b + stipple));
      data[idx + 3] = 255;
    }
  }
  tctx.putImageData(img, 0, 0);

  // Smooth high-quality painterly draw onto full 2400×1800 canvas
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(texCanvas, 0, 0, PUYANG_WORLD_W, PUYANG_WORLD_H);

  // Stage D: Crisp painted turquoise river wave highlights & curved currents
  ctx.save();
  for (let i = 0; i < 190; i++) {
    const wx = puyangNoise(i * 3.1, 1.7) * PUYANG_WORLD_W;
    const isMain = i % 4 !== 0;
    const cy = isMain ? getPuyangSouthRiverY(wx) : getPuyangNorthRiverY(wx);
    const hw = isMain ? getPuyangSouthRiverHalfWidth(wx) : getPuyangNorthRiverHalfWidth(wx);
    const wy = cy + (puyangNoise(i * 5.3, 8.2) - 0.5) * hw * 1.32;
    if (!riverInfoAt(wx, wy).inWater) continue;
    const len = 34 + puyangNoise(i, 4.4) * 74;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(202, 250, 246, 0.36)' : 'rgba(98, 224, 214, 0.28)';
    ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + len * 0.5, wy - 7, wx + len, wy - 1.5);
    ctx.stroke();
  }
  ctx.restore();

  // Gentle pale atmospheric mist wisps drifting subtly along muddy gray-lavender swamps
  ctx.save();
  for (const s of PUYANG_SWAMP_CLUSTERS) {
    for (let i = 0; i < 5; i++) {
      const ox = (puyangNoise(s.cx + i, s.cy) - 0.5) * s.rx * 0.85;
      const oy = (puyangNoise(s.cy, s.cx + i * 2) - 0.5) * s.ry * 0.72;
      const rx = s.rx * (0.34 + puyangNoise(i, s.cx) * 0.28);
      const ry = s.ry * (0.32 + puyangNoise(s.cy, i) * 0.25);
      const g = ctx.createRadialGradient(s.cx + ox, s.cy + oy, 4, s.cx + ox, s.cy + oy, rx);
      g.addColorStop(0, 'rgba(220, 212, 228, 0.24)');
      g.addColorStop(1, 'rgba(220, 212, 228, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(s.cx + ox, s.cy + oy, rx, ry, s.rotation, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Fine painterly road pebbles, dry earth patches, wildflowers & sunlit grass blade tufts
  for (let i = 0; i < 950; i++) {
    const wx = puyangNoise(i * 7.3, 2.9) * PUYANG_WORLD_W;
    const wy = puyangNoise(3.7, i * 11.1) * PUYANG_WORLD_H;
    if (riverInfoAt(wx, wy).inWater || isInPuyangRockyCliff(wx, wy)) continue;
    const onRoad = distanceToPuyangRoad(wx, wy) < 52;
    if (onRoad && i % 2 === 0) {
      // Road gravel & dry soil blotch
      ctx.fillStyle = i % 4 === 0 ? 'rgba(136, 114, 72, 0.52)' : 'rgba(222, 206, 162, 0.48)';
      ctx.beginPath();
      ctx.ellipse(wx, wy, 2.5 + puyangNoise(i, 1) * 4.2, 1.8 + puyangNoise(1, i) * 2.4, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (i % 14 === 0) {
      // Delicate pale wildflower accent
      ctx.fillStyle = 'rgba(244, 240, 198, 0.65)';
      ctx.beginPath();
      ctx.arc(wx, wy, 1.7, 0, Math.PI * 2);
      ctx.arc(wx + 4, wy + 2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Painterly grass tuft blades
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 82, 24, 0.42)' : 'rgba(176, 196, 88, 0.36)';
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx - 2.5, wy - 6);
      ctx.moveTo(wx + 2, wy);
      ctx.lineTo(wx + 4.5, wy - 5);
      ctx.stroke();
    }
  }

  // Wooden plank bridge with plank gaps, nails, rail shadows & water reflections
  drawWoodenBridge(ctx, PUYANG_BRIDGE_RECT);

  // Faceted painterly daylight rocky cliffs (outside both spawn corners)
  drawRockyCliffCluster(ctx, [
    { x: 96, y: 950, r: 165, h: 195 },
    { x: 165, y: 1080, r: 135, h: 155 },
    { x: 2295, y: 1150, r: 175, h: 205 },
    { x: 2220, y: 1280, r: 138, h: 160 },
  ]);

  // Dense lush multi-layered painterly tree groves (2–4 overlapping trees per grove, 6 sprite variants)
  const treeSprites = getOrCreateTreeSprites();
  const treePlacements: { x: number; y: number; v: number; s: number }[] = [];

  for (let gIdx = 0; gIdx < 215; gIdx++) {
    const gx = puyangNoise(gIdx * 13.7, 6.3) * PUYANG_WORLD_W;
    const gy = puyangNoise(9.1, gIdx * 19.3) * PUYANG_WORLD_H;

    if (riverInfoAt(gx, gy).bankDist < 22) continue;
    if (isInPuyangBridge(gx, gy)) continue;
    if (distanceToPuyangRoad(gx, gy) < 76) continue;
    if (isInPuyangRockyCliff(gx, gy)) continue;
    if (isNearAnyPuyangFortress(gx, gy, 44)) continue;
    if (swampBlendAt(gx, gy) > 0.34) continue;
    if (isInRect(gx, gy, PUYANG_ALLY_SPAWN_RECT, 28) || isInRect(gx, gy, PUYANG_ENEMY_SPAWN_RECT, 28)) {
      continue;
    }

    const tx = Math.max(0, Math.min(meta.cols - 1, Math.floor((gx / PUYANG_WORLD_W) * meta.cols)));
    const ty = Math.max(0, Math.min(meta.rows - 1, Math.floor((gy / PUYANG_WORLD_H) * meta.rows)));
    const tile = meta.tiles[ty]?.[tx] ?? 'PLAIN';
    const roll = puyangNoise(gx * 0.13, gy * 0.17);
    if (tile === 'PLAIN' && roll > 0.36) continue;

    // 2 to 4 overlapping painterly trees per lush cluster
    const count = tile === 'FOREST' ? 3 + Math.floor(puyangNoise(gIdx, 7.1) * 2) : 2 + Math.floor(puyangNoise(gIdx, 3.3) * 2);
    for (let k = 0; k < count; k++) {
      const ang = puyangNoise(gIdx * 5 + k, 2.7) * Math.PI * 2;
      const dist = 12 + puyangNoise(k * 9, gIdx * 3) * 36;
      const wx = gx + Math.cos(ang) * dist;
      const wy = gy + Math.sin(ang) * dist * 0.72;
      if (wx < 12 || wx > PUYANG_WORLD_W - 12 || wy < 12 || wy > PUYANG_WORLD_H - 12) continue;
      if (riverInfoAt(wx, wy).bankDist < 12) continue;
      if (distanceToPuyangRoad(wx, wy) < 62) continue;
      if (isNearAnyPuyangFortress(wx, wy, 36)) continue;
      if (isInRect(wx, wy, PUYANG_ALLY_SPAWN_RECT, 10) || isInRect(wx, wy, PUYANG_ENEMY_SPAWN_RECT, 10)) continue;

      const vIdx = k === count - 1 && puyangNoise(gIdx, k) > 0.65 ? 5 : Math.floor(puyangNoise(gIdx * 3 + k, 11.4) * 5);
      treePlacements.push({
        x: wx,
        y: wy,
        v: vIdx % treeSprites.length,
        s: 0.62 + puyangNoise(gIdx * 2.3 + k, 4.1) * 0.34,
      });
    }
  }

  treePlacements.sort((a, b) => a.y - b.y);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  for (const tp of treePlacements) {
    const spr = treeSprites[tp.v];
    const dw = spr.width * tp.s;
    const dh = spr.height * tp.s;
    ctx.drawImage(spr, tp.x - dw * 0.48, tp.y - dh * 0.84, dw, dh);
  }

  cachedTerrainCanvas = canvas;
  return canvas;
}

/**
 * Layer 2: Draws a 6×3 red semi-transparent glowing respawn border.
 * Automatically hidden when opacity <= 0.01 (after spawnRemaining hits 0 and 0.3s fade-out completes).
 */
export function renderPuyangSpawnZone(
  ctx: CanvasRenderingContext2D,
  rect: WorldRect,
  opacity: number
): void {
  if (opacity <= 0.01) return;
  const cols = PUYANG_SPAWN_GRID_COLS;
  const rows = PUYANG_SPAWN_GRID_ROWS;
  const cellW = rect.w / cols;
  const cellH = rect.h / rows;
  const pad = 2;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity));

  ctx.strokeStyle = 'rgba(255, 86, 56, 0.85)';
  ctx.lineWidth = 2.8;
  ctx.strokeRect(rect.x - 1.5, rect.y - 1.5, rect.w + 3, rect.h + 3);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = rect.x + c * cellW + pad;
      const cy = rect.y + r * cellH + pad;
      const cw = cellW - pad * 2;
      const ch = cellH - pad * 2;

      ctx.fillStyle = 'rgba(220, 46, 30, 0.14)';
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 5);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 112, 72, 0.44)';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 82, 52, 0.92)';
      ctx.lineWidth = 1.9;
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Layer 3: Blits the 2× supersampled painterly offscreen citadel sprites (strictly 2 citadels!).
 * Cleanly hides any stray yellow selection outline floating over fortresses.
 */
export function renderPuyangFortresses(
  ctx: CanvasRenderingContext2D,
  fortresses: PuyangFortressDef[]
): void {
  const sprites = getOrCreateFortressSprites();
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  for (const f of fortresses) {
    const spr = sprites[f.faction];
    const dw = 180;
    const dh = 150;
    const cx = f.x + f.w / 2;
    const cy = f.y + f.h / 2 - 4;
    ctx.drawImage(spr, cx - dw / 2, cy - dh / 2, dw, dh);
  }
  ctx.restore();
}

/**
 * Generates a crisp high-quality 110×82 terrain base bitmap for the top-left minimap.
 */
export function renderPuyangMinimapBase(canvas: HTMLCanvasElement, meta: PuyangMapMeta): void {
  const terrain = getOrCreatePuyangTerrainCanvas(meta);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(terrain, 0, 0, canvas.width, canvas.height);
}
