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

/** Module-level caches for the remastered painterly terrain, 6 tree sprites, and 2× citadels */
let cachedTerrainCanvas: HTMLCanvasElement | null = null;
let cachedTerrainKey = '';
let cachedTreeAtlas: HTMLCanvasElement[] | null = null;
let cachedFortressSprites: Record<'ALLY' | 'ENEMY', HTMLCanvasElement> | null = null;

/** Frees cached offscreen battlefield canvases (call on battle exit/unmount if needed). */
export function clearPuyangRendererCache(): void {
  cachedTerrainCanvas = null;
  cachedTerrainKey = '';
  cachedTreeAtlas = null;
  cachedFortressSprites = null;
}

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
  if (wx > 1060) {
    const ny = getPuyangNorthRiverY(wx);
    if (ny > -60) {
      const nh = getPuyangNorthRiverHalfWidth(wx);
      nSigned = Math.abs(wy - ny) + jitter - nh;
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
 * Generates 6 painterly offscreen low woodland tree & shrub sprites matching the original Three Kingdoms map:
 * - NO smooth round broccoli balls or tall skinny trunks!
 * - Each sprite lays down a dark organic ground shadow, subtle low shadowed trunk base,
 *   and hundreds of tiny rough irregular leaf-grain speckles scattered across low, wide, lacy crowns.
 */
function getOrCreateTreeSprites(): HTMLCanvasElement[] {
  if (cachedTreeAtlas) return cachedTreeAtlas;
  const variants: HTMLCanvasElement[] = [];

  // Authentic muted olive / deep forest / sunlit sage-yellow palettes matching the reference screenshots
  const palettes = [
    ['#131F0B', '#213514', '#344F1E', '#4E6B29', '#738E39', '#97AE4B'], // olive woodland oak
    ['#101D0E', '#1B3118', '#2C4921', '#42642D', '#62833A', '#87A24C'], // deep riverine ash
    ['#17210B', '#263612', '#3B4F1C', '#566C26', '#798F36', '#9CB049'], // warm golden-olive thicket
    ['#122010', '#1E3319', '#2E4B23', '#446530', '#60823C', '#819F4C'], // broad layered scrub pine
    ['#14200C', '#223515', '#354F1F', '#4D6A2A', '#6E8B37', '#90A849'], // lakeside willow scrub
    ['#15210D', '#243716', '#385222', '#506C2D', '#6E8C3A', '#8EA84C'], // low dense understory bush
  ];

  const drawRoughLeafCluster = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radX: number,
    radY: number,
    pal: string[],
    seed: number,
    count: number
  ) => {
    // 1) Loose ragged dark canopy base (irregular lacy polygon silhouette, never smooth circle!)
    ctx.fillStyle = pal[0];
    const baseDabs = Math.round(count * 0.28);
    for (let i = 0; i < baseDabs; i++) {
      const a = puyangNoise(seed + i * 1.7, cy) * Math.PI * 2;
      const dist = Math.pow(puyangNoise(i * 3.1, seed + cx), 0.65);
      const dx = Math.cos(a) * radX * dist * 0.92;
      const dy = Math.sin(a) * radY * dist * 0.85;
      const s = 2.6 + puyangNoise(seed, i * 4.3) * 4.4;
      ctx.save();
      ctx.translate(cx + dx, cy + dy + 2.2);
      ctx.rotate((puyangNoise(i, seed) - 0.5) * 2.8);
      ctx.fillRect(-s * 0.72, -s * 0.42, s * 1.44, s * 0.84);
      ctx.restore();
    }

    // 2) Hundreds of rough tiny jagged leaf-grain speckles from deep shadow → sunlit yellow-olive
    for (let i = 0; i < count; i++) {
      const a = puyangNoise(seed * 2.3 + i * 5.7, 3.1 + i * 0.3) * Math.PI * 2;
      const dist = Math.pow(puyangNoise(1.9 + i * 2.9, seed * 3.7 + i * 0.7), 0.62);
      const px = cx + Math.cos(a) * radX * dist;
      const py = cy + Math.sin(a) * radY * dist;

      // Top-left sunlight directional bias: upper-left speckles catch olive/yellow highlights
      const lightBias = clamp01(0.46 - (px - cx) / (radX * 1.65) - (py - cy) / (radY * 1.45));
      const jitter = (puyangNoise(i * 7.1, seed * 4.9) - 0.5) * 0.48;
      const tierF = clamp01(lightBias + jitter);
      const tierIdx = Math.min(pal.length - 1, Math.floor(tierF * pal.length));

      const fw = 1.6 + puyangNoise(seed + i, 9.2) * 3.6;
      const fh = 1.2 + puyangNoise(4.8, seed + i * 1.3) * 2.6;

      ctx.fillStyle = pal[tierIdx];
      ctx.beginPath();
      // Tiny angular diamond/leaf-dab shape instead of smooth circles
      const ang = (puyangNoise(i * 2.1, seed + 1.4) - 0.5) * Math.PI;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      ctx.moveTo(px + ca * fw, py + sa * fw);
      ctx.lineTo(px - sa * fh, py + ca * fh);
      ctx.lineTo(px - ca * fw * 0.85, py - sa * fw * 0.85);
      ctx.lineTo(px + sa * fh * 0.9, py - ca * fh * 0.9);
      ctx.closePath();
      ctx.fill();
    }
  };

  for (let v = 0; v < 6; v++) {
    const isShrub = v === 5;
    const isWide = v === 0 || v === 2 || v === 4;
    const W = isShrub ? 78 : isWide ? 116 : 104;
    const H = isShrub ? 56 : isWide ? 86 : 94;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    if (!ctx) continue;

    const pal = palettes[v];
    const cx = W * 0.49;
    const baseY = H - 13;

    // 1) Dark irregular soft ground shadow hugging the terrain beneath (bottom-right offset)
    const shGrad = ctx.createRadialGradient(cx + 10, baseY + 3, 2, cx + 12, baseY + 4, isShrub ? 28 : 44);
    shGrad.addColorStop(0, 'rgba(9, 16, 5, 0.56)');
    shGrad.addColorStop(0.55, 'rgba(9, 16, 5, 0.30)');
    shGrad.addColorStop(1, 'rgba(9, 16, 5, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(cx + 12, baseY + 4, isShrub ? 28 : 44, isShrub ? 11 : 17, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // 2) Short weathered trunk peeking out only slightly inside low woodland crowns
    if (!isShrub) {
      const trunkW = 5.5;
      const trunkH = 14 + (v % 2) * 5;
      ctx.fillStyle = '#2B1D10';
      ctx.beginPath();
      ctx.moveTo(cx - trunkW * 0.7, baseY + 1);
      ctx.lineTo(cx - trunkW * 0.4, baseY - trunkH);
      ctx.lineTo(cx + trunkW * 0.4, baseY - trunkH);
      ctx.lineTo(cx + trunkW * 0.85, baseY + 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#533B22';
      ctx.fillRect(cx - trunkW * 0.35, baseY - trunkH + 2, 1.8, trunkH - 2);
    }

    // 3) Asymmetric overlapping low rough-textured foliage sub-masses
    const subClusters = isShrub
      ? [
          { ox: -13, oy: -10, rx: 14, ry: 9.5, n: 65 },
          { ox: 12, oy: -8, rx: 13, ry: 9, n: 60 },
          { ox: -1, oy: -15, rx: 16, ry: 11, n: 80 },
        ]
      : isWide
      ? [
          { ox: -22, oy: -22, rx: 19, ry: 13, n: 90 },
          { ox: 20, oy: -19, rx: 18, ry: 12.5, n: 85 },
          { ox: -2, oy: -20, rx: 22, ry: 14, n: 105 },
          { ox: -12, oy: -36, rx: 17, ry: 12, n: 85 },
          { ox: 11, oy: -33, rx: 15, ry: 11, n: 75 },
          { ox: -1, oy: -44, rx: 14, ry: 10, n: 68 },
        ]
      : [
          { ox: -16, oy: -24, rx: 16, ry: 12, n: 80 },
          { ox: 16, oy: -22, rx: 15, ry: 11, n: 75 },
          { ox: 0, oy: -28, rx: 19, ry: 14, n: 95 },
          { ox: -9, oy: -43, rx: 15, ry: 12, n: 75 },
          { ox: 8, oy: -40, rx: 13, ry: 11, n: 65 },
          { ox: -1, oy: -53, rx: 11, ry: 10, n: 55 },
        ];

    for (let i = 0; i < subClusters.length; i++) {
      const sc = subClusters[i];
      drawRoughLeafCluster(
        ctx,
        cx + sc.ox,
        baseY + sc.oy,
        sc.rx,
        sc.ry,
        pal,
        v * 31 + i * 17.3,
        sc.n
      );
    }

    // 4) Crisp sunlit outer leaf flecks scattered loosely around top-left edge so crowns look airy & ragged
    const outerFlecks = isShrub ? 20 : 34;
    for (let i = 0; i < outerFlecks; i++) {
      const ang = Math.PI * 0.85 + puyangNoise(v * 11 + i, 2.2) * Math.PI * 1.15;
      const rx = (isShrub ? 20 : 31) * (0.68 + puyangNoise(i, v * 5) * 0.42);
      const ry = (isShrub ? 13 : 24) * (0.68 + puyangNoise(v * 7, i) * 0.42);
      const fx = cx + Math.cos(ang) * rx;
      const fy = baseY - (isShrub ? 12 : 31) + Math.sin(ang) * ry;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(164, 184, 88, 0.72)' : 'rgba(92, 118, 44, 0.65)';
      ctx.fillRect(fx - 1.1, fy - 0.8, 2.2 + (i % 2) * 1.1, 1.5);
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
 * Draws soft, layered rolling hillside & weathered rocky cliff silhouettes (NO angular solid triangles!).
 * Uses irregular organic contour mounds, shaded ridge bands, rocky grain strokes, and olive moss blending.
 */
function drawRollingHillCluster(
  ctx: CanvasRenderingContext2D,
  mounds: { x: number; y: number; rx: number; ry: number; rot: number; seed: number }[]
): void {
  for (const m of mounds) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.rot);

    // 1) Broad soft feathered earthen skirt dissolving naturally into meadow grass
    const skirtG = ctx.createRadialGradient(8, 10, m.rx * 0.25, 10, 12, m.rx * 1.18);
    skirtG.addColorStop(0, 'rgba(38, 36, 22, 0.44)');
    skirtG.addColorStop(0.65, 'rgba(46, 52, 26, 0.22)');
    skirtG.addColorStop(1, 'rgba(46, 52, 26, 0)');
    ctx.fillStyle = skirtG;
    ctx.beginPath();
    ctx.ellipse(10, 12, m.rx * 1.18, m.ry * 1.06, 0, 0, Math.PI * 2);
    ctx.fill();

    // Helper: organic wavy mound contour
    const traceOrganicContour = (sx: number, sy: number, ox: number, oy: number, seed: number) => {
      const steps = 20;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const wob =
          0.84 +
          Math.sin(a * 3 + seed) * 0.09 +
          Math.cos(a * 5 - seed * 1.7) * 0.06 +
          (puyangNoise(Math.cos(a) * 2 + seed, Math.sin(a) * 2) - 0.5) * 0.09;
        const px = ox + Math.cos(a) * m.rx * sx * wob;
        const py = oy + Math.sin(a) * m.ry * sy * wob;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    // 2) Outer earthy cliff slope (warm shaded stone-olive → dark umber shadow on bottom-right)
    const bodyG = ctx.createLinearGradient(-m.rx * 0.85, -m.ry * 0.85, m.rx * 0.85, m.ry * 0.9);
    bodyG.addColorStop(0, '#8A8258');
    bodyG.addColorStop(0.38, '#6B6346');
    bodyG.addColorStop(0.72, '#4B4431');
    bodyG.addColorStop(1, '#2E2A1E');
    traceOrganicContour(1.0, 0.96, 0, 0, m.seed);
    ctx.fillStyle = bodyG;
    ctx.fill();

    // 3) Soft clipped rock strata, dark ridge crevices & uneven layered stone grain
    ctx.save();
    traceOrganicContour(1.0, 0.96, 0, 0, m.seed);
    ctx.clip();

    // Secondary raised rounded shoulder mound
    const ridgeG = ctx.createLinearGradient(-m.rx * 0.6, -m.ry * 0.65, m.rx * 0.48, m.ry * 0.45);
    ridgeG.addColorStop(0, '#ABA070');
    ridgeG.addColorStop(0.5, '#7A714C');
    ridgeG.addColorStop(1, '#403B2A');
    traceOrganicContour(0.68, 0.62, -m.rx * 0.14, -m.ry * 0.16, m.seed + 4.1);
    ctx.fillStyle = ridgeG;
    ctx.fill();

    // Soft shaded upper crest cap
    const capG = ctx.createRadialGradient(-m.rx * 0.25, -m.ry * 0.26, 4, -m.rx * 0.18, -m.ry * 0.2, m.rx * 0.46);
    capG.addColorStop(0, 'rgba(136, 152, 74, 0.72)');
    capG.addColorStop(0.6, 'rgba(88, 102, 48, 0.42)');
    capG.addColorStop(1, 'rgba(88, 102, 48, 0)');
    ctx.fillStyle = capG;
    ctx.beginPath();
    ctx.ellipse(-m.rx * 0.18, -m.ry * 0.22, m.rx * 0.5, m.ry * 0.36, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Broken curved rock striations & dark contour crevices (no ruler straight lines!)
    for (let s = 0; s < 32; s++) {
      const rx = (puyangNoise(m.seed + s * 2.1, 1.3) - 0.46) * m.rx * 1.45;
      const ry = (puyangNoise(3.7, m.seed + s * 3.1) - 0.42) * m.ry * 1.3;
      const len = 16 + puyangNoise(s, m.seed) * 34;
      const ang = 0.25 + (puyangNoise(m.seed * 2, s) - 0.5) * 0.85;
      const isDarkCrevice = s % 3 === 0;
      ctx.strokeStyle = isDarkCrevice
        ? 'rgba(26, 22, 16, 0.40)'
        : s % 2 === 0
        ? 'rgba(182, 172, 132, 0.26)'
        : 'rgba(88, 106, 48, 0.34)';
      ctx.lineWidth = isDarkCrevice ? 2.4 + (s % 2) * 1.4 : 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(
        rx + Math.cos(ang) * len * 0.5,
        ry + Math.sin(ang) * len * 0.5 + (s % 2 === 0 ? 4 : -4),
        rx + Math.cos(ang) * len,
        ry + Math.sin(ang) * len
      );
      ctx.stroke();
    }

    // Soft moss & scattered scrub flecks blending into hill shoulders
    for (let b = 0; b < 24; b++) {
      const bx = (puyangNoise(m.seed * 4 + b, 8.1) - 0.5) * m.rx * 1.4;
      const by = (puyangNoise(5.2, m.seed * 3 + b) - 0.5) * m.ry * 1.25;
      const br = 4 + puyangNoise(b, m.seed * 2) * 9;
      ctx.fillStyle = b % 2 === 0 ? 'rgba(64, 84, 34, 0.46)' : 'rgba(116, 130, 56, 0.34)';
      ctx.beginPath();
      ctx.ellipse(bx, by, br * 1.35, br * 0.72, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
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
 * Generates & caches the full 1800×1320 multi-layer painterly daylight battlefield ONCE.
 * Matching the reference screenshot:
 *  - Bright natural daylight olive, yellow-green, and mossy grass patches via multi-frequency FBM
 *  - Irregular feathered ochre dirt roads overlaid with cart-wheel ruts, pebbles & dry soil blotches
 *  - 4-stage river blending: shallow emerald bank → deep teal water → wave highlights → gray-lavender swamp rim
 *  - Crisp daylight clarity (heavy muddy dark vignette removed!)
 *  - Unified top-left sunlight → bottom-right shadow across 6 painterly tree sprites & faceted cliffs
 */
export function getOrCreatePuyangTerrainCanvas(meta: PuyangMapMeta): HTMLCanvasElement {
  const worldW = meta.worldW || PUYANG_WORLD_W;
  const worldH = meta.worldH || PUYANG_WORLD_H;
  const cacheKey = `${worldW}x${worldH}:${meta.enemySpawnRect.x},${meta.enemySpawnRect.y}`;
  if (cachedTerrainCanvas && cachedTerrainKey === cacheKey) return cachedTerrainCanvas;

  const canvas = document.createElement('canvas');
  canvas.width = worldW;
  canvas.height = worldH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Higher-density painterly albedo synthesis (960×704 onto 1800×1320 = 1.78× sharper per world unit!)
  const texW = 960;
  const texH = 704;
  const texCanvas = document.createElement('canvas');
  texCanvas.width = texW;
  texCanvas.height = texH;
  const tctx = texCanvas.getContext('2d')!;
  const img = tctx.createImageData(texW, texH);
  const data = img.data;

  for (let py = 0; py < texH; py++) {
    const wy = (py / texH) * worldH;
    for (let px = 0; px < texW; px++) {
      const wx = (px / texW) * worldW;

      const macro = fbm(wx * 0.0031, wy * 0.0031, 5);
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

      // Natural warm sunlit dry-grass meadows with subtle directional top-left daylight boost
      const sunGrad = 1 - clamp01((wx / worldW) * 0.5 + (wy / worldH) * 0.5);
      const sunMeadow = smoothstep(0.60, 0.85, mid * 0.62 + (1 - macro) * 0.38);
      r = lerp(r, 174, sunMeadow * 0.36) + sunGrad * 8;
      g = lerp(g, 184, sunMeadow * 0.30) + sunGrad * 7;
      b = lerp(b, 88, sunMeadow * 0.25) + sunGrad * 2;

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

      // 3) Organic domain-warped ochre dirt paths — NO ruler-straight lines, NO triangular loops, NO parallel border ruts!
      //    Warp coordinates with multi-octave fBM before measuring road proximity so width & edges dissolve softly into grass.
      const warpX = (fbm(wx * 0.0055 + 4.1, wy * 0.0055 + 9.2, 4) - 0.5) * 95;
      const warpY = (fbm(wx * 0.0055 + 13.7, wy * 0.0055 + 2.8, 4) - 0.5) * 95;
      const roadDist = distanceToPuyangRoad(wx + warpX, wy + warpY);
      const widthMod = (fbm(wx * 0.007 + 7.4, wy * 0.007 + 1.9, 3) - 0.45) * 52;
      const edgeNoise = (mid - 0.5) * 44 + (micro - 0.5) * 26;
      const roadBlend = 1 - smoothstep(10 + widthMod * 0.25, 68 + widthMod * 0.7, roadDist + edgeNoise);
      if (roadBlend > 0.01) {
        const dirtTone = fbm(wx * 0.014 + 2.3, wy * 0.014 + 6.7, 3);
        const rr = lerp(152, 198, dirtTone) + (micro - 0.5) * 22;
        const rg = lerp(136, 174, dirtTone) + (micro - 0.5) * 18;
        const rb = lerp(74, 106, dirtTone) + (micro - 0.5) * 12;
        const patchBreak = clamp01(0.72 + (mid - 0.48) * 0.65);
        r = lerp(r, rr, roadBlend * 0.78 * patchBreak);
        g = lerp(g, rg, roadBlend * 0.78 * patchBreak);
        b = lerp(b, rb, roadBlend * 0.78 * patchBreak);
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

  // Smooth high-quality painterly draw onto full battlefield canvas
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(texCanvas, 0, 0, worldW, worldH);

  // Stage D: Crisp painted turquoise river wave highlights & curved sunlit caustics
  ctx.save();
  for (let i = 0; i < 165; i++) {
    const wx = puyangNoise(i * 3.1, 1.7) * worldW;
    const isMain = i % 4 !== 0;
    const cy = isMain ? getPuyangSouthRiverY(wx) : getPuyangNorthRiverY(wx);
    const hw = isMain ? getPuyangSouthRiverHalfWidth(wx) : getPuyangNorthRiverHalfWidth(wx);
    const wy = cy + (puyangNoise(i * 5.3, 8.2) - 0.5) * hw * 1.28;
    if (!riverInfoAt(wx, wy).inWater) continue;
    const len = 26 + puyangNoise(i, 4.4) * 58;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(218, 252, 248, 0.42)' : 'rgba(104, 232, 222, 0.30)';
    ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + len * 0.5, wy - 5.5, wx + len, wy - 1.2);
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
  for (let i = 0; i < 720; i++) {
    const wx = puyangNoise(i * 7.3, 2.9) * worldW;
    const wy = puyangNoise(3.7, i * 11.1) * worldH;
    if (riverInfoAt(wx, wy).inWater || isInPuyangRockyCliff(wx, wy)) continue;
    const onRoad = distanceToPuyangRoad(wx, wy) < 42;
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

  // Multi-circle soft ochre brush stamps blending dirt clearings organically around the main road (zero straight lines!)
  ctx.save();
  const dirtAnchors: { x: number; y: number }[] = [
    { x: 420, y: 185 },
    { x: 520, y: 260 },
    { x: 635, y: 365 },
    { x: 765, y: 485 },
    { x: 896, y: 560 },
    { x: 896, y: 765 },
    { x: 1020, y: 885 },
    { x: 1185, y: 1015 },
    { x: 1385, y: 1145 },
  ];
  for (let i = 0; i < dirtAnchors.length - 1; i++) {
    const a = dirtAnchors[i];
    const b = dirtAnchors[i + 1];
    const steps = 14;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const swayX = (fbm(i * 3.1 + t * 2.4, 4.7, 3) - 0.5) * 86;
      const swayY = (fbm(8.3, i * 2.7 + t * 2.4, 3) - 0.5) * 76;
      const bx = lerp(a.x, b.x, t) + swayX * Math.sin(t * Math.PI);
      const by = lerp(a.y, b.y, t) + swayY * Math.sin(t * Math.PI);
      if (riverInfoAt(bx, by).inWater) continue;
      const rad = 26 + puyangNoise(i * 11 + s, 5.2) * 52;
      const dg = ctx.createRadialGradient(bx, by, rad * 0.1, bx, by, rad);
      dg.addColorStop(0, s % 2 === 0 ? 'rgba(182, 158, 96, 0.34)' : 'rgba(164, 144, 88, 0.28)');
      dg.addColorStop(0.58, 'rgba(154, 138, 82, 0.16)');
      dg.addColorStop(1, 'rgba(130, 128, 68, 0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.ellipse(bx, by, rad * 1.15, rad * 0.85, puyangNoise(s, i) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Wooden plank bridge with plank gaps, nails, rail shadows & water reflections
  drawWoodenBridge(ctx, meta.bridgeRect ?? PUYANG_BRIDGE_RECT);

  // Soft rolling layered hills & weathered rocky cliff silhouettes (outside spawn corners)
  drawRollingHillCluster(ctx, [
    { x: 68, y: 675, rx: 110, ry: 90, rot: -0.22, seed: 1.7 },
    { x: 126, y: 782, rx: 98, ry: 78, rot: 0.18, seed: 5.3 },
    { x: 50, y: 825, rx: 74, ry: 62, rot: -0.1, seed: 9.1 },
    { x: 1732, y: 825, rx: 112, ry: 94, rot: 0.24, seed: 3.4 },
    { x: 1664, y: 928, rx: 102, ry: 80, rot: -0.16, seed: 7.8 },
    { x: 1752, y: 968, rx: 78, ry: 64, rot: 0.12, seed: 11.2 },
  ]);

  // Low rough-leaf woodland belts hugging riverbanks, hills & roadsides
  const treeSprites = getOrCreateTreeSprites();
  const treePlacements: { x: number; y: number; v: number; s: number }[] = [];

  for (let gIdx = 0; gIdx < 165; gIdx++) {
    const gx = puyangNoise(gIdx * 13.7, 6.3) * worldW;
    const gy = puyangNoise(9.1, gIdx * 19.3) * worldH;

    const rvInfo = riverInfoAt(gx, gy);
    if (rvInfo.inWater || rvInfo.bankDist < 10) continue;
    if (isInPuyangBridge(gx, gy)) continue;
    const rDist = distanceToPuyangRoad(gx, gy);
    if (rDist < 50) continue;
    if (isNearAnyPuyangFortress(gx, gy, 36, meta.fortresses)) continue;
    if (swampBlendAt(gx, gy) > 0.36) continue;
    if (
      isInRect(gx, gy, meta.allySpawnRect ?? PUYANG_ALLY_SPAWN_RECT, 20) ||
      isInRect(gx, gy, meta.enemySpawnRect ?? PUYANG_ENEMY_SPAWN_RECT, 20)
    ) {
      continue;
    }

    const tx = Math.max(0, Math.min(meta.cols - 1, Math.floor((gx / worldW) * meta.cols)));
    const ty = Math.max(0, Math.min(meta.rows - 1, Math.floor((gy / worldH) * meta.rows)));
    const tile = meta.tiles[ty]?.[tx] ?? 'PLAIN';
    const nearBankBelt = rvInfo.bankDist >= 10 && rvInfo.bankDist <= 110;
    const nearRoadBelt = rDist >= 52 && rDist <= 125;
    const nearHillEdge = isInPuyangRockyCliff(gx, gy);
    const roll = puyangNoise(gx * 0.13, gy * 0.17);
    if (tile === 'PLAIN' && !nearBankBelt && !nearRoadBelt && !nearHillEdge && roll > 0.24) continue;
    if (tile === 'PLAIN' && (nearBankBelt || nearRoadBelt) && roll > 0.62) continue;

    const count =
      tile === 'FOREST' || nearHillEdge
        ? 4 + Math.floor(puyangNoise(gIdx, 7.1) * 2)
        : 3 + Math.floor(puyangNoise(gIdx, 3.3) * 2);
    for (let k = 0; k < count; k++) {
      const ang = puyangNoise(gIdx * 5 + k, 2.7) * Math.PI * 2;
      const dist = k === 0 ? 4 : 12 + puyangNoise(k * 9, gIdx * 3) * 34;
      const wx = gx + Math.cos(ang) * dist;
      const wy = gy + Math.sin(ang) * dist * 0.68;
      if (wx < 10 || wx > worldW - 10 || wy < 10 || wy > worldH - 10) continue;
      if (riverInfoAt(wx, wy).bankDist < 8) continue;
      if (distanceToPuyangRoad(wx, wy) < 42) continue;
      if (isNearAnyPuyangFortress(wx, wy, 30, meta.fortresses)) continue;
      if (
        isInRect(wx, wy, meta.allySpawnRect ?? PUYANG_ALLY_SPAWN_RECT, 8) ||
        isInRect(wx, wy, meta.enemySpawnRect ?? PUYANG_ENEMY_SPAWN_RECT, 8)
      ) {
        continue;
      }

      const isShrubRoll = puyangNoise(gIdx * 2.1 + k, 15.8);
      const vIdx = isShrubRoll > 0.64 ? 5 : Math.floor(puyangNoise(gIdx * 3 + k, 11.4) * 5);
      treePlacements.push({
        x: wx,
        y: wy,
        v: vIdx % treeSprites.length,
        s: 0.42 + puyangNoise(gIdx * 2.3 + k, 4.1) * 0.36,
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
    ctx.drawImage(spr, tp.x - dw * 0.49, tp.y - dh * 0.80, dw, dh);
  }

  cachedTerrainCanvas = canvas;
  cachedTerrainKey = cacheKey;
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
      const rad = Math.max(0, Math.min(5, cw * 0.25, ch * 0.25));

      ctx.fillStyle = 'rgba(220, 46, 30, 0.14)';
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, rad);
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
    const dw = 164;
    const dh = 136;
    const cx = f.x + f.w / 2;
    const cy = f.y + f.h / 2 - 4;
    // Soft grounded shadow anchoring each citadel cleanly to the 30×22 terrain
    ctx.fillStyle = 'rgba(10, 12, 8, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx + 5, cy + dh * 0.35, dw * 0.44, dh * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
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
