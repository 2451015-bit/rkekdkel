import {
  PUYANG_BRIDGE_RECT,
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
  puyangNoise,
  puyangValueNoise,
} from './puyangMapData';

/** Module-level cache so the 2400×1800 painted terrain is generated ONLY ONCE */
let cachedTerrainCanvas: HTMLCanvasElement | null = null;
let cachedTreeAtlas: HTMLCanvasElement[] | null = null;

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

/** Multi-octave fBM value noise in [0, 1] */
function fbm(x: number, y: number): number {
  let v = 0;
  let amp = 0.52;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += puyangValueNoise(x * freq, y * freq) * amp;
    freq *= 2.04;
    amp *= 0.48;
  }
  return v;
}

/** Computes signed swamp blend factor in [0, 1] with feathered organic edges */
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
    const jitter = (fbm(wx * 0.0085 + 11.3, wy * 0.0085 + 4.7) - 0.5) * 0.38;
    const b = 1 - smoothstep(0.55, 1.08, d + jitter);
    if (b > maxB) maxB = b;
  }
  return maxB;
}

/** Distance from (wx, wy) to the nearest river water surface (0 inside water, positive on land) */
function riverInfoAt(wx: number, wy: number): { inWater: boolean; bankDist: number; depth: number; isNorth: boolean } {
  const jitter = (fbm(wx * 0.011 + 2.1, wy * 0.011 + 5.7) - 0.5) * 34;

  const sy = getPuyangSouthRiverY(wx);
  const sh = getPuyangSouthRiverHalfWidth(wx);
  const sSigned = Math.abs(wy - sy) + jitter - sh;

  const ny = getPuyangNorthRiverY(wx);
  const nh = getPuyangNorthRiverHalfWidth(wx);
  // Wide turquoise cove above the northern diagonal edge on far right/left matching IMG_8934
  const nBandSigned = Math.abs(wy - ny) + jitter - nh;
  const coveKeepDry =
    wx > 760 && wx < 1760 && wy > 110;
  const nSigned =
    !coveKeepDry && wy < ny && (wx > 1760 || wx < 680)
      ? Math.min(nBandSigned, -24 + jitter * 0.4)
      : nBandSigned;

  if (sSigned <= nSigned) {
    return {
      inWater: sSigned < 0,
      bankDist: Math.max(0, sSigned),
      depth: clamp01(-sSigned / (sh * 0.9)),
      isNorth: false,
    };
  }
  return {
    inWater: nSigned < 0,
    bankDist: Math.max(0, nSigned),
    depth: clamp01(-nSigned / (nh * 0.9)),
    isNorth: true,
  };
}

/**
 * Generates a small offscreen atlas of painted multi-layered broadleaf & conifer tree sprites
 * (soft shadow + bark trunk + layered dark-to-sunlit foliage clusters).
 */
function getOrCreateTreeSprites(): HTMLCanvasElement[] {
  if (cachedTreeAtlas) return cachedTreeAtlas;
  const variants: HTMLCanvasElement[] = [];

  for (let v = 0; v < 6; v++) {
    const size = v < 2 ? 78 : v < 4 ? 64 : 50;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (!ctx) continue;

    const cx = size * 0.5;
    const baseY = size * 0.78;
    const isConifer = v === 3 || v === 5;
    const scale = size / 72;

    // Grounded elliptical cast shadow down-right
    ctx.fillStyle = 'rgba(18, 28, 10, 0.36)';
    ctx.beginPath();
    ctx.ellipse(cx + 7 * scale, baseY + 2 * scale, 21 * scale, 9 * scale, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Visible weathered trunk
    ctx.fillStyle = '#3B2918';
    ctx.fillRect(cx - 2.6 * scale, baseY - 14 * scale, 5.2 * scale, 15 * scale);
    ctx.fillStyle = '#563D24';
    ctx.fillRect(cx - 1.2 * scale, baseY - 13 * scale, 2 * scale, 13 * scale);

    if (isConifer) {
      // Layered dark pine / cypress conifer tiers
      const tiers = 4;
      for (let t = 0; t < tiers; t++) {
        const ty = baseY - (13 + t * 9.5) * scale;
        const tw = (22 - t * 4.2) * scale;
        const th = 16 * scale;
        // Shadow underside
        ctx.fillStyle = t % 2 === 0 ? '#1C3414' : '#213D17';
        ctx.beginPath();
        ctx.moveTo(cx, ty - th);
        ctx.lineTo(cx - tw, ty + 2 * scale);
        ctx.quadraticCurveTo(cx, ty + 6 * scale, cx + tw, ty + 2 * scale);
        ctx.closePath();
        ctx.fill();

        // Sunlit left/top needles
        ctx.fillStyle = t >= 2 ? '#4D752A' : '#375A20';
        ctx.beginPath();
        ctx.moveTo(cx - 1 * scale, ty - th);
        ctx.lineTo(cx - tw * 0.78, ty);
        ctx.quadraticCurveTo(cx - 2 * scale, ty + 2 * scale, cx + tw * 0.25, ty - 2 * scale);
        ctx.closePath();
        ctx.fill();
      }
      // Subtle yellow-green crown fleck
      ctx.fillStyle = '#759B3E';
      ctx.beginPath();
      ctx.arc(cx - 2.5 * scale, baseY - 50 * scale, 2.8 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Multi-layered oak / deciduous canopy clusters
      const clusters: [number, number, number, string][] = [
        // Deep underside shadow blobs
        [-11, -22, 13, '#1C3112'],
        [10, -20, 12, '#1A2D11'],
        [0, -18, 13, '#213916'],
        // Rich olive-emerald midtone clusters
        [-12, -29, 13, '#33531D'],
        [11, -27, 12.5, '#2E4D1B'],
        [-2, -33, 15, '#3D6122'],
        [3, -24, 11, '#365820'],
        // Sunlit yellow-green crown clusters (top-left light source)
        [-9, -37, 9.5, '#597E2C'],
        [-1, -41, 9, '#6B9134'],
        [6, -34, 7.5, '#54772A'],
        [-14, -33, 6.5, '#628730'],
      ];
      for (const [ox, oy, r, color] of clusters) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(
          cx + (ox + (puyangNoise(v, ox) - 0.5) * 3) * scale,
          baseY + (oy + (puyangNoise(oy, v) - 0.5) * 3) * scale,
          r * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      // Fine painterly leaf highlight flecks
      for (let i = 0; i < 12; i++) {
        const lx = cx + (puyangNoise(v * 13 + i, 3.1) - 0.55) * 30 * scale;
        const ly = baseY - (26 + puyangNoise(i, v * 7.2) * 20) * scale;
        ctx.fillStyle = i % 3 === 0 ? '#8EB049' : '#739836';
        ctx.beginPath();
        ctx.arc(lx, ly, (1.6 + puyangNoise(i, v) * 1.6) * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    variants.push(c);
  }

  cachedTreeAtlas = variants;
  return variants;
}

/**
 * Draws detailed angular faceted gray-brown rocky mountain cliffs along the lower-left
 * and lower-right edges of the Puyang battlefield (matching IMG_8931).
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
      const rad = p.r * (0.78 + puyangNoise(i * 3.1, p.y) * 0.42);
      ridge.push({ x: p.x + Math.cos(a) * rad, y: p.y + Math.sin(a) * rad * 0.72 });
    }
    const apex = { x: p.x + (puyangNoise(p.x, p.y) - 0.5) * 22, y: p.y - p.h };

    // Soft dark ground occlusion shadow
    ctx.fillStyle = 'rgba(20, 22, 12, 0.42)';
    ctx.beginPath();
    ctx.ellipse(p.x + 18, p.y + 18, p.r * 1.05, p.r * 0.65, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Draw angular triangular cliff faces from apex to base ring
    for (let i = 0; i < basePts; i++) {
      const a = ridge[i];
      const b = ridge[(i + 1) % basePts];
      const mx = (a.x + b.x) / 2 - apex.x;
      const my = (a.y + b.y) / 2 - apex.y;
      // Top-left sunlight vector (-0.7, -0.7)
      const light = clamp01(0.45 - (mx * 0.65 + my * 0.75) / Math.max(40, p.r * 1.6));

      const r = Math.round(lerp(66, 178, light));
      const g = Math.round(lerp(59, 165, light));
      const bl = Math.round(lerp(45, 128, light));
      ctx.fillStyle = `rgb(${r},${g},${bl})`;
      ctx.beginPath();
      ctx.moveTo(apex.x, apex.y);
      ctx.lineTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.closePath();
      ctx.fill();

      // Subtle dark geological fissure stroke along edges
      ctx.strokeStyle = 'rgba(34, 28, 20, 0.52)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Striation rock cracks on mid-lit facets
      if (light > 0.28) {
        ctx.strokeStyle = 'rgba(42, 34, 24, 0.36)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(lerp(apex.x, a.x, 0.35), lerp(apex.y, a.y, 0.35));
        ctx.lineTo(lerp(apex.x, b.x, 0.62), lerp(apex.y, b.y, 0.62));
        ctx.stroke();
      }
    }

    // Sunlit ridge highlight crest
    ctx.strokeStyle = 'rgba(222, 208, 170, 0.52)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ridge[3].x, ridge[3].y);
    ctx.lineTo(apex.x, apex.y);
    ctx.lineTo(ridge[4].x, ridge[4].y);
    ctx.stroke();

    // Olive moss tufts clinging to upper rock shelf
    ctx.fillStyle = 'rgba(92, 114, 46, 0.55)';
    ctx.beginPath();
    ctx.ellipse(apex.x - 10, apex.y + 18, 18, 9, -0.35, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws the detailed wooden plank bridge spanning the diagonal southern river
 * with weathered oak boards, grain lines, side beams, rail posts, and river shadow.
 */
function drawWoodenBridge(ctx: CanvasRenderingContext2D, rect: WorldRect): void {
  const { x, y, w, h } = rect;
  ctx.save();

  // Cast shadow falling into the turquoise river water on the right/bottom
  ctx.fillStyle = 'rgba(8, 42, 46, 0.48)';
  ctx.beginPath();
  ctx.roundRect(x + 16, y + 10, w + 14, h - 10, 6);
  ctx.fill();

  // Dark timber substructure piers visible at the banks
  ctx.fillStyle = '#3B2613';
  ctx.fillRect(x - 5, y + 18, w + 10, 14);
  ctx.fillRect(x - 5, y + h - 32, w + 10, 14);

  // Horizontal weathered oak planks with wood grain & gaps
  const plankCount = 20;
  const plankH = h / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const py = y + i * plankH;
    const tone = puyangNoise(i * 2.7, 9.1);
    const r = Math.round(lerp(132, 174, tone));
    const g = Math.round(lerp(94, 128, tone));
    const b = Math.round(lerp(52, 74, tone));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, py + 0.6, w, plankH - 1.4);

    // Plank seam gap
    ctx.fillStyle = 'rgba(42, 26, 12, 0.72)';
    ctx.fillRect(x, py + plankH - 1.1, w, 1.1);

    // Subtle horizontal wood grain streak
    ctx.strokeStyle = 'rgba(72, 46, 22, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 8 + tone * 14, py + plankH * 0.42);
    ctx.lineTo(x + w - 10 - tone * 16, py + plankH * 0.56);
    ctx.stroke();

    // Subtle iron nail heads on plank ends
    ctx.fillStyle = 'rgba(38, 26, 16, 0.65)';
    ctx.beginPath();
    ctx.arc(x + 12, py + plankH * 0.5, 1.4, 0, Math.PI * 2);
    ctx.arc(x + w - 12, py + plankH * 0.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Heavy longitudinal side rail beams
  const railW = 9;
  for (const rx of [x - 3, x + w - railW + 3]) {
    ctx.fillStyle = '#5D3E1F';
    ctx.fillRect(rx, y + 6, railW, h - 12);
    ctx.fillStyle = '#8F6538';
    ctx.fillRect(rx + 1.5, y + 6, railW * 0.35, h - 12);
    ctx.strokeStyle = '#2B1A0B';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(rx, y + 6, railW, h - 12);
  }

  // Carved chunky timber handrail posts with rounded bronze/wood caps
  const postRows = [0.02, 0.24, 0.5, 0.76, 0.98];
  for (const frac of postRows) {
    const py = y + frac * h;
    for (const px of [x + 1.5, x + w - 1.5]) {
      // Post drop shadow
      ctx.fillStyle = 'rgba(20, 14, 6, 0.45)';
      ctx.beginPath();
      ctx.ellipse(px + 6, py + 6, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Post body
      ctx.fillStyle = '#4B3118';
      ctx.strokeStyle = '#221409';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px, py, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sunlit post cap
      ctx.fillStyle = '#8C6335';
      ctx.beginPath();
      ctx.arc(px - 1.8, py - 1.8, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Warm dust transitions merging bridge ends softly into the ochre dirt road
  for (const endY of [y, y + h]) {
    const grad = ctx.createRadialGradient(x + w / 2, endY, 10, x + w / 2, endY, w * 0.72);
    grad.addColorStop(0, 'rgba(196, 171, 102, 0.62)');
    grad.addColorStop(1, 'rgba(196, 171, 102, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, endY, w * 0.78, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Generates & caches the full 2400×1800 painted Puyang terrain offscreen canvas ONCE.
 * Includes noise-blended olive/yellow-green grass, ochre winding roads, pale purple-gray
 * misty marshes, diagonal turquoise rivers with foam & current highlights, rocky cliffs,
 * wooden plank bridge, and multi-layered tree clusters.
 */
export function getOrCreatePuyangTerrainCanvas(meta: PuyangMapMeta): HTMLCanvasElement {
  if (cachedTerrainCanvas) return cachedTerrainCanvas;

  const canvas = document.createElement('canvas');
  canvas.width = PUYANG_WORLD_W;
  canvas.height = PUYANG_WORLD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1) Synthesize rich organic ground texture at 600×450 (4x pixel efficiency, silky smooth bilinear blend)
  const texW = 600;
  const texH = 450;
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

      const macro = fbm(wx * 0.0028, wy * 0.0028);
      const mid = fbm(wx * 0.0095 + 17.3, wy * 0.0095 + 5.1);
      const fine = puyangNoise(px * 1.3, py * 1.7);

      // Olive / sunlit yellow-green meadow base matching IMG_8931 & IMG_8934
      let r = lerp(94, 152, macro * 0.72 + mid * 0.28);
      let g = lerp(118, 174, macro * 0.72 + mid * 0.28);
      let b = lerp(42, 74, macro * 0.65 + mid * 0.35);

      // Darker mossy forest floor patches
      const forestPatch = smoothstep(0.56, 0.74, macro);
      r = lerp(r, 68, forestPatch * 0.55);
      g = lerp(g, 92, forestPatch * 0.52);
      b = lerp(b, 32, forestPatch * 0.45);

      // Pale purple-gray misty marshlands (안개낀 늪) matching IMG_8934 exact tint!
      const swB = swampBlendAt(wx, wy);
      if (swB > 0.01) {
        const swNoise = fbm(wx * 0.014 + 3.2, wy * 0.014 + 8.9);
        const sr = lerp(148, 190, swNoise);
        const sg = lerp(134, 174, swNoise);
        const sb = lerp(152, 192, swNoise);
        r = lerp(r, sr, swB * 0.88);
        g = lerp(g, sg, swB * 0.88);
        b = lerp(b, sb, swB * 0.88);
      }

      // Natural winding ochre dirt roads with feathered edges
      const roadDist = distanceToPuyangRoad(wx, wy);
      const roadJitter = (mid - 0.5) * 26;
      const roadBlend = 1 - smoothstep(26, 72, roadDist + roadJitter);
      if (roadBlend > 0.01) {
        const rr = lerp(180, 212, mid);
        const rg = lerp(154, 186, mid);
        const rb = lerp(92, 120, mid);
        r = lerp(r, rr, roadBlend * 0.92);
        g = lerp(g, rg, roadBlend * 0.92);
        b = lerp(b, rb, roadBlend * 0.92);
      }

      // Diagonal turquoise rivers with shallow teal shores & dark wet earthen mudbanks
      const rv = riverInfoAt(wx, wy);
      if (rv.inWater) {
        // Turquoise shallow rim -> deep jade center matching IMG_8931 & IMG_8934
        const ripple = fbm(wx * 0.02 + wy * 0.012, wy * 0.028 - wx * 0.008);
        const shallow = smoothstep(0.0, 0.34, rv.depth);
        const wr = lerp(66, 20, shallow) + (ripple - 0.5) * 22;
        const wg = lerp(196, 134, shallow) + (ripple - 0.5) * 24;
        const wb = lerp(188, 136, shallow) + (ripple - 0.5) * 22;
        r = wr;
        g = wg;
        b = wb;
      } else if (rv.bankDist < 38) {
        // Wet sandy shoreline bevel fading softly into meadow
        const shoreB = 1 - smoothstep(0, 38, rv.bankDist);
        const bankR = lerp(138, 92, smoothstep(0, 14, rv.bankDist));
        const bankG = lerp(128, 96, smoothstep(0, 14, rv.bankDist));
        const bankB = lerp(84, 52, smoothstep(0, 14, rv.bankDist));
        r = lerp(r, bankR, shoreB * 0.68);
        g = lerp(g, bankG, shoreB * 0.68);
        b = lerp(b, bankB, shoreB * 0.68);
      }

      // Subtle rocky earth bed under southern mountain cliffs
      if (isInPuyangRockyCliff(wx, wy)) {
        r = lerp(r, 98, 0.65);
        g = lerp(g, 90, 0.65);
        b = lerp(b, 68, 0.65);
      }

      // Fine organic painterly grain stipple
      const grain = (fine - 0.5) * 14;
      const idx = (py * texW + px) * 4;
      data[idx] = Math.max(0, Math.min(255, r + grain));
      data[idx + 1] = Math.max(0, Math.min(255, g + grain));
      data[idx + 2] = Math.max(0, Math.min(255, b + grain));
      data[idx + 3] = 255;
    }
  }
  tctx.putImageData(img, 0, 0);

  // Upscale smoothly onto full 2400×1800 canvas
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(texCanvas, 0, 0, PUYANG_WORLD_W, PUYANG_WORLD_H);

  // 2) Crisp painted turquoise river current waves & foam highlights
  ctx.save();
  for (let i = 0; i < 160; i++) {
    const wx = puyangNoise(i * 3.1, 1.7) * PUYANG_WORLD_W;
    const isSouth = i % 3 !== 0;
    const cy = isSouth ? getPuyangSouthRiverY(wx) : getPuyangNorthRiverY(wx);
    const hw = isSouth ? getPuyangSouthRiverHalfWidth(wx) : getPuyangNorthRiverHalfWidth(wx);
    const wy = cy + (puyangNoise(i * 5.3, 8.2) - 0.5) * hw * 1.3;
    if (!riverInfoAt(wx, wy).inWater) continue;
    const len = 36 + puyangNoise(i, 4.4) * 76;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(182, 246, 242, 0.28)' : 'rgba(90, 212, 206, 0.22)';
    ctx.lineWidth = i % 4 === 0 ? 2.6 : 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + len * 0.5, wy - 7, wx + len, wy - 2);
    ctx.stroke();
  }
  ctx.restore();

  // 3) Soft atmospheric mist wisps drifting over purple-gray swamps
  ctx.save();
  for (const s of PUYANG_SWAMP_CLUSTERS) {
    for (let i = 0; i < 6; i++) {
      const ox = (puyangNoise(s.cx + i, s.cy) - 0.5) * s.rx * 0.9;
      const oy = (puyangNoise(s.cy, s.cx + i * 2) - 0.5) * s.ry * 0.8;
      const rx = s.rx * (0.38 + puyangNoise(i, s.cx) * 0.3);
      const ry = s.ry * (0.36 + puyangNoise(s.cy, i) * 0.28);
      const g = ctx.createRadialGradient(s.cx + ox, s.cy + oy, 4, s.cx + ox, s.cy + oy, rx);
      g.addColorStop(0, 'rgba(218, 206, 224, 0.28)');
      g.addColorStop(1, 'rgba(218, 206, 224, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(s.cx + ox, s.cy + oy, rx, ry, s.rotation, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 4) Fine meadow pebbles, wildflowers, & grass tuft details
  for (let i = 0; i < 480; i++) {
    const wx = puyangNoise(i * 7.3, 2.9) * PUYANG_WORLD_W;
    const wy = puyangNoise(3.7, i * 11.1) * PUYANG_WORLD_H;
    if (riverInfoAt(wx, wy).inWater || isInPuyangRockyCliff(wx, wy)) continue;
    if (i % 9 === 0) {
      // Tiny rock pebble
      ctx.fillStyle = 'rgba(130, 122, 92, 0.58)';
      ctx.beginPath();
      ctx.ellipse(wx, wy, 3.5 + puyangNoise(i, 1) * 4, 2.2 + puyangNoise(1, i) * 2.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (i % 13 === 0) {
      // Tiny pale wildflower cluster
      ctx.fillStyle = 'rgba(236, 232, 180, 0.62)';
      ctx.beginPath();
      ctx.arc(wx, wy, 1.8, 0, Math.PI * 2);
      ctx.arc(wx + 4, wy + 2, 1.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Subtle grass blade tuft
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(64, 88, 28, 0.35)' : 'rgba(160, 184, 78, 0.3)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx - 2.5, wy - 5.5);
      ctx.moveTo(wx + 2, wy);
      ctx.lineTo(wx + 4.5, wy - 4.8);
      ctx.stroke();
    }
  }

  // 5) Detailed wooden plank bridge spanning the southern diagonal river
  drawWoodenBridge(ctx, PUYANG_BRIDGE_RECT);

  // 6) Faceted angular rocky mountain cliffs framing south-left & south-right edges (IMG_8931)
  drawRockyCliffCluster(ctx, [
    // South-west cliff mass
    { x: 90, y: 1710, r: 220, h: 250 },
    { x: 250, y: 1580, r: 190, h: 215 },
    { x: 430, y: 1690, r: 180, h: 195 },
    { x: 130, y: 1460, r: 150, h: 165 },
    { x: 600, y: 1755, r: 145, h: 135 },
    // South-east cliff mass
    { x: 2300, y: 1680, r: 235, h: 270 },
    { x: 2120, y: 1560, r: 195, h: 230 },
    { x: 2010, y: 1720, r: 185, h: 195 },
    { x: 2290, y: 1390, r: 165, h: 190 },
    { x: 1890, y: 1760, r: 140, h: 125 },
  ]);

  // 7) Multi-layered broadleaf & conifer trees across forests, river bends & flanks
  const treeSprites = getOrCreateTreeSprites();
  const treePlacements: { x: number; y: number; v: number; s: number }[] = [];

  for (let i = 0; i < 620; i++) {
    const wx = puyangNoise(i * 13.7, 6.3) * PUYANG_WORLD_W;
    const wy = puyangNoise(9.1, i * 19.3) * PUYANG_WORLD_H;

    // Skip water, bridge deck, dirt road center, rocky cliff peaks, & fortress interiors
    if (riverInfoAt(wx, wy).bankDist < 12) continue;
    if (isInPuyangBridge(wx, wy)) continue;
    if (distanceToPuyangRoad(wx, wy) < 64) continue;
    if (isInPuyangRockyCliff(wx, wy)) continue;

    let nearFort = false;
    for (const f of meta.fortresses) {
      if (wx >= f.x - 36 && wx <= f.x + f.w + 36 && wy >= f.y - 36 && wy <= f.y + f.h + 36) {
        nearFort = true;
        break;
      }
    }
    if (nearFort) continue;

    // Keep swamp interior mostly open misty marsh with sparse edge trees (matching IMG_8934)
    if (swampBlendAt(wx, wy) > 0.42) continue;

    // Favor lush groves in forest tiles & along outer hills/banks
    const tx = Math.max(0, Math.min(meta.cols - 1, Math.floor((wx / PUYANG_WORLD_W) * meta.cols)));
    const ty = Math.max(0, Math.min(meta.rows - 1, Math.floor((wy / PUYANG_WORLD_H) * meta.rows)));
    const tile = meta.tiles[ty]?.[tx] ?? 'PLAIN';
    const densityRoll = puyangNoise(wx * 0.13, wy * 0.17);
    if (tile === 'PLAIN' && densityRoll > 0.24) continue;

    // Keep middle of spawn zones legible with only a few scattered edge trees (IMG_8931/8934)
    const inEnemySpawn =
      wx >= meta.enemySpawnRect.x + 20 &&
      wx <= meta.enemySpawnRect.x + meta.enemySpawnRect.w - 20 &&
      wy >= meta.enemySpawnRect.y + 20 &&
      wy <= meta.enemySpawnRect.y + meta.enemySpawnRect.h - 20;
    const inAllySpawn =
      wx >= meta.allySpawnRect.x + 20 &&
      wx <= meta.allySpawnRect.x + meta.allySpawnRect.w - 20 &&
      wy >= meta.allySpawnRect.y + 20 &&
      wy <= meta.allySpawnRect.y + meta.allySpawnRect.h - 20;
    if ((inEnemySpawn || inAllySpawn) && densityRoll > 0.18) continue;

    treePlacements.push({
      x: wx,
      y: wy,
      v: i % treeSprites.length,
      s: 0.72 + puyangNoise(i * 2.3, 4.1) * 0.46,
    });
  }

  // Depth-sort top-to-bottom so overlapping canopies layer naturally
  treePlacements.sort((a, b) => a.y - b.y);
  for (const tp of treePlacements) {
    const spr = treeSprites[tp.v];
    const dw = spr.width * tp.s;
    const dh = spr.height * tp.s;
    ctx.drawImage(spr, tp.x - dw / 2, tp.y - dh * 0.78, dw, dh);
  }

  cachedTerrainCanvas = canvas;
  return canvas;
}

/**
 * Layer 2: Draws the 6×3 red semi-transparent glowing respawn zone matching IMG_8931 & IMG_8934.
 * Completely skipped when opacity <= 0.01 (after spawnRemaining === 0 and 0.3s fade-out finishes).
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
  const pad = 4;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = rect.x + c * cellW + pad;
      const cy = rect.y + r * cellH + pad;
      const cw = cellW - pad * 2;
      const ch = cellH - pad * 2;

      // Soft translucent crimson interior wash
      ctx.fillStyle = 'rgba(220, 48, 32, 0.14)';
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 8);
      ctx.fill();

      // Glowing inner border matching screenshots
      ctx.strokeStyle = 'rgba(255, 112, 72, 0.42)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(cx + 2, cy + 2, cw - 4, ch - 4, 7);
      ctx.stroke();

      // Crisp outer vermilion-red rounded border
      ctx.strokeStyle = 'rgba(255, 86, 52, 0.92)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 8);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Layer 3: Draws quarter-view 3D walled citadels with deep navy-blue & crimson tiled roofs,
 * crenellated stone curtain walls, corner watchtowers, arched front gate, inner courtyard
 * with subtle blossom accents, and grounded contact shadow (matching IMG_8934 exact fortress!).
 */
export function renderPuyangFortresses(
  ctx: CanvasRenderingContext2D,
  fortresses: PuyangFortressDef[]
): void {
  for (const f of fortresses) {
    const { x, y, w, h } = f;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const s = f.isPrimaryNorth ? 1.0 : 0.84;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);

    // 1) Broad grounded drop shadow
    ctx.fillStyle = 'rgba(18, 22, 14, 0.48)';
    ctx.beginPath();
    ctx.roundRect(-64, -38, 138, 96, 10);
    ctx.fill();

    // 2) Outer stone fortress foundation & courtyard floor
    ctx.fillStyle = '#A8946E';
    ctx.strokeStyle = '#332818';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-62, -46, 124, 92, 4);
    ctx.fill();
    ctx.stroke();

    // Dusty warm-ochre inner courtyard
    ctx.fillStyle = '#C4AE81';
    ctx.fillRect(-50, -34, 100, 68);

    // Subtle cherry/plum blossom bush dots in courtyard (IMG_8934!)
    for (const [bx, by] of [[-34, 10], [-28, 16], [34, -8], [30, -14]]) {
      ctx.fillStyle = '#E88FA0';
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F8C4CE';
      ctx.beginPath();
      ctx.arc(bx - 1.5, by - 1.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3) Stone curtain walls with merlons/battlements
    const drawWallBar = (wx: number, wy: number, ww: number, wh: number) => {
      ctx.fillStyle = '#7D7463';
      ctx.strokeStyle = '#2B241A';
      ctx.lineWidth = 1.6;
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeRect(wx, wy, ww, wh);
      // Sunlit top bevel
      ctx.fillStyle = '#A99F88';
      ctx.fillRect(wx + 1, wy + 1, ww - 2, Math.min(4, wh * 0.4));
    };
    drawWallBar(-62, -46, 124, 11); // North wall
    drawWallBar(-62, 35, 44, 12);   // South-left wall
    drawWallBar(18, 35, 44, 12);    // South-right wall
    drawWallBar(-62, -46, 11, 93);  // West wall
    drawWallBar(51, -46, 11, 93);   // East wall

    // 4) Iconic navy-blue curved pagoda roof helper
    const drawTiledRoof = (rx: number, ry: number, rw: number, rh: number, colorMain: string, colorHighlight: string) => {
      ctx.fillStyle = 'rgba(12, 16, 20, 0.35)';
      ctx.beginPath();
      ctx.roundRect(rx - rw / 2 + 4, ry - rh / 2 + 6, rw, rh, 3);
      ctx.fill();

      // Main sloping navy/blue or crimson roof body
      ctx.fillStyle = colorMain;
      ctx.strokeStyle = '#141B2B';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(rx - rw / 2 - 4, ry + rh / 2);
      ctx.quadraticCurveTo(rx - rw * 0.4, ry - rh / 2, rx, ry - rh / 2 - 2);
      ctx.quadraticCurveTo(rx + rw * 0.4, ry - rh / 2, rx + rw / 2 + 4, ry + rh / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Upper sunlit tile slope highlight
      ctx.fillStyle = colorHighlight;
      ctx.beginPath();
      ctx.moveTo(rx - rw * 0.42, ry + rh * 0.15);
      ctx.quadraticCurveTo(rx - rw * 0.25, ry - rh * 0.42, rx, ry - rh / 2);
      ctx.lineTo(rx, ry + rh * 0.15);
      ctx.closePath();
      ctx.fill();

      // Ornate golden roof ridge beam
      ctx.strokeStyle = '#E5BE67';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(rx - rw * 0.36, ry - rh * 0.28);
      ctx.lineTo(rx + rw * 0.36, ry - rh * 0.28);
      ctx.stroke();
    };

    // 5) Central citadel hall (warm crimson timber walls + crimson/navy tiered keep roof)
    ctx.fillStyle = '#8C2D24';
    ctx.strokeStyle = '#2B1412';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-24, -18, 48, 30);
    ctx.strokeRect(-24, -18, 48, 30);
    drawTiledRoof(0, -14, 56, 26, '#A33327', '#C94E3B');
    drawTiledRoof(0, -24, 40, 18, '#20457C', '#3B6CB3');

    // 6) Four iconic navy-blue corner tower roofs (north/east/west/south gate)
    drawTiledRoof(-50, -34, 30, 20, '#1D4178', '#3B6CB3');
    drawTiledRoof(50, -34, 30, 20, '#1D4178', '#3B6CB3');
    drawTiledRoof(-50, 24, 30, 20, '#1D4178', '#3B6CB3');
    drawTiledRoof(50, 24, 30, 20, '#1D4178', '#3B6CB3');

    // 7) Prominent arched south gatehouse + deep navy roof
    ctx.fillStyle = '#6D6557';
    ctx.strokeStyle = '#231D15';
    ctx.lineWidth = 1.8;
    ctx.fillRect(-20, 28, 40, 24);
    ctx.strokeRect(-20, 28, 40, 24);
    // Dark arched gate portal
    ctx.fillStyle = '#18110C';
    ctx.beginPath();
    ctx.arc(0, 44, 8.5, Math.PI, 0);
    ctx.lineTo(8.5, 52);
    ctx.lineTo(-8.5, 52);
    ctx.closePath();
    ctx.fill();
    // Gatehouse navy tiled roof
    drawTiledRoof(0, 31, 46, 20, '#1E4680', '#3F72BD');

    // North tower rear navy roof cap
    drawTiledRoof(0, -48, 48, 18, '#1B3F73', '#3969B0');

    ctx.restore();
  }
}

/**
 * Generates a crisp pre-baked 110×82 terrain base bitmap for the top-left minimap.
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
