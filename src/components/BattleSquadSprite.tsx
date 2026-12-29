import React, { useEffect, useRef } from 'react';
import { BattleUnit, FormationId } from '../types/game';
import { FORMATIONS } from '../data/gameData';

export interface TokenTerrainSummary {
  atkModPct: number;
  moveCost: number;
  terrainName: string;
}

interface SpritePalette {
  shadowCore: string;
  shadowSoft: string;
  boot: string;
  armorDark: string;
  armorMid: string;
  armorLight: string;
  armorSpec: string;
  capeDark: string;
  capeLight: string;
  helmetDark: string;
  helmetMid: string;
  helmetHi: string;
  skinDark: string;
  skinLight: string;
  poleDark: string;
  poleLight: string;
  bladeDark: string;
  bladeMid: string;
  bladeHi: string;
  flagDark: string;
  flagMain: string;
  flagEdge: string;
  flagCrest: string;
}

const ALLY_PALETTE: SpritePalette = {
  shadowCore: 'rgba(6, 10, 5, 0.62)',
  shadowSoft: 'rgba(8, 13, 6, 0.28)',
  boot: '#141722',
  armorDark: '#12203B',
  armorMid: '#24457A',
  armorLight: '#5C88C4',
  armorSpec: '#B7D4F5',
  capeDark: '#142342',
  capeLight: '#28457A',
  helmetDark: '#1B2840',
  helmetMid: '#314A70',
  helmetHi: '#DCEBFC',
  skinDark: '#A67856',
  skinLight: '#E0B58E',
  poleDark: '#3A2512',
  poleLight: '#6F4C28',
  bladeDark: '#6E829C',
  bladeMid: '#B8C9DF',
  bladeHi: '#F8FBFF',
  flagDark: '#13315C',
  flagMain: '#1E5296',
  flagEdge: '#91BCE8',
  flagCrest: '#EDF5FF',
};

const ENEMY_PALETTE: SpritePalette = {
  shadowCore: 'rgba(10, 8, 6, 0.64)',
  shadowSoft: 'rgba(12, 9, 7, 0.30)',
  boot: '#151013',
  armorDark: '#231314',
  armorMid: '#63221D',
  armorLight: '#9C4034',
  armorSpec: '#D47B6A',
  capeDark: '#2C0F0E',
  capeLight: '#591D19',
  helmetDark: '#1E1D24',
  helmetMid: '#3A3842',
  helmetHi: '#B8B6C4',
  skinDark: '#9D7050',
  skinLight: '#D4A884',
  poleDark: '#2E1B0E',
  poleLight: '#5B391E',
  bladeDark: '#666875',
  bladeMid: '#AEB2BF',
  bladeHi: '#F3F5FA',
  flagDark: '#521412',
  flagMain: '#8A2720',
  flagEdge: '#D26252',
  flagCrest: '#FFE6DC',
};

/** Deterministic micro-jitter so squads look organically arrayed instead of a rigid rectangle */
function soldierOffset(seed: number, r: number, c: number): { dx: number; dy: number; hScale: number } {
  const n = Math.sin((seed * 13.7 + r * 31.3 + c * 17.9) * 1.618) * 10000;
  const f1 = n - Math.floor(n);
  const n2 = Math.sin((seed * 29.1 + r * 11.7 + c * 43.1) * 2.13) * 10000;
  const f2 = n2 - Math.floor(n2);
  const n3 = Math.sin((seed * 7.3 + r * 19.3 + c * 53.7) * 1.19) * 10000;
  const f3 = n3 - Math.floor(n3);
  return {
    dx: (f1 - 0.5) * 3.8, // organic horizontal shift in logical px
    dy: (f2 - 0.5) * 2.4, // organic depth shift in logical px
    hScale: 0.94 + f3 * 0.14, // subtle soldier height/spear variety
  };
}

/** Cache 2× supersampled offscreen squad canvases */
const squadSpriteCache = new Map<string, HTMLCanvasElement>();

/**
 * Draws a single painterly soldier at 2× resolution (drawn in logical coordinates while ctx is scaled 2×):
 * - Strong elliptical ground contact shadow biased down-right (matches top-left sunlight!)
 * - Soft shaded billowing cape
 * - Sculpted torso cuirass & top-left helmet/pauldron specular highlights
 * - Gleaming metallic spear/halberd tip catching daylight
 */
function drawPainterlySoldier(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  pal: SpritePalette,
  isLeader: boolean,
  hasSmallFlag: boolean,
  waveFrame: number,
  facingRight: boolean,
  hScale: number
): void {
  const dir = facingRight ? 1 : -1;

  // 1) Crisp dark elliptical contact shadow + softer down-right cast shadow
  ctx.fillStyle = pal.shadowSoft;
  ctx.beginPath();
  ctx.ellipse(sx + 2.2, sy + 1.2, 5.4, 2.4, 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.shadowCore;
  ctx.beginPath();
  ctx.ellipse(sx + 0.4, sy + 0.4, 4.0, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2) Flowing cape behind shoulders with directional shading
  const capeGrad = ctx.createLinearGradient(sx - 4, sy - 9, sx + 3, sy);
  capeGrad.addColorStop(0, pal.capeLight);
  capeGrad.addColorStop(1, pal.capeDark);
  ctx.fillStyle = capeGrad;
  ctx.beginPath();
  ctx.moveTo(sx - 2.6, sy - 8.2);
  ctx.quadraticCurveTo(sx - dir * 5.2, sy - 4.2, sx - dir * 4.4, sy - 0.6);
  ctx.lineTo(sx + dir * 2.2, sy - 1.2);
  ctx.lineTo(sx + 2.8, sy - 7.8);
  ctx.closePath();
  ctx.fill();

  // 3) Boots & armored greaves
  ctx.fillStyle = pal.boot;
  ctx.beginPath();
  ctx.roundRect(sx - 2.3, sy - 2.5, 2.0, 3.0, 0.7);
  ctx.roundRect(sx + 0.6, sy - 2.5, 2.0, 3.0, 0.7);
  ctx.fill();

  // 4) Sculpted lamellar torso cuirass (top-left lit → bottom-right shaded)
  const armorGrad = ctx.createLinearGradient(sx - 3.5, sy - 9.0, sx + 3.5, sy - 1.5);
  armorGrad.addColorStop(0, pal.armorLight);
  armorGrad.addColorStop(0.45, pal.armorMid);
  armorGrad.addColorStop(1, pal.armorDark);
  ctx.fillStyle = armorGrad;
  ctx.beginPath();
  ctx.roundRect(sx - 3.2, sy - 8.4, 6.4, 6.4, 1.6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10, 8, 6, 0.65)';
  ctx.lineWidth = 0.55;
  ctx.stroke();

  // 5) Rounded shoulder pauldrons with top-left specular gleam
  const pauldronFill = isLeader ? '#F4C95D' : pal.armorSpec;
  ctx.fillStyle = isLeader ? '#9B6F19' : pal.armorDark;
  ctx.beginPath();
  ctx.ellipse(sx - 3.3, sy - 7.3, 1.9, 1.4, -0.3, 0, Math.PI * 2);
  ctx.ellipse(sx + 3.3, sy - 7.3, 1.9, 1.4, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pauldronFill;
  ctx.beginPath();
  ctx.ellipse(sx - 3.6, sy - 7.8, 1.25, 0.7, -0.35, 0, Math.PI * 2);
  ctx.ellipse(sx + 2.9, sy - 7.8, 1.15, 0.65, 0.25, 0, Math.PI * 2);
  ctx.fill();

  if (isLeader) {
    // Gleaming gilded chest mirror (호심경)
    const mirrorGrad = ctx.createRadialGradient(sx - 0.5, sy - 6.3, 0.2, sx, sy - 5.9, 2.1);
    mirrorGrad.addColorStop(0, '#FFF8D6');
    mirrorGrad.addColorStop(0.55, '#F2C14E');
    mirrorGrad.addColorStop(1, '#8C5B10');
    ctx.fillStyle = mirrorGrad;
    ctx.beginPath();
    ctx.arc(sx, sy - 5.9, 1.65, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6) Face with side shading
  const faceGrad = ctx.createLinearGradient(sx - 2, sy - 11, sx + 2, sy - 8);
  faceGrad.addColorStop(0, pal.skinLight);
  faceGrad.addColorStop(1, pal.skinDark);
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.roundRect(sx - 1.6, sy - 10.6, 3.2, 2.5, 0.8);
  ctx.fill();

  // 7) Rounded conical iron helmet + crisp top-left sunlit rim highlight
  const helmGrad = ctx.createLinearGradient(sx - 2.8, sy - 14.0, sx + 2.8, sy - 10.0);
  helmGrad.addColorStop(0, isLeader ? '#FCE29B' : pal.helmetHi);
  helmGrad.addColorStop(0.38, isLeader ? '#D39E35' : pal.helmetMid);
  helmGrad.addColorStop(1, pal.helmetDark);
  ctx.fillStyle = helmGrad;
  ctx.beginPath();
  ctx.moveTo(sx - 2.9, sy - 10.0);
  ctx.quadraticCurveTo(sx - 2.2, sy - 13.7, sx, sy - 14.2);
  ctx.quadraticCurveTo(sx + 2.2, sy - 13.7, sx + 2.9, sy - 10.0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(8, 8, 12, 0.65)';
  ctx.lineWidth = 0.5;
  ctx.stroke();

  // Bright top-left daylight glint on helmet dome
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(sx - 1.1, sy - 12.2, 0.95, 0.45, -0.5, 0, Math.PI * 2);
  ctx.fill();

  if (isLeader) {
    // Swept crimson & gold commander plume
    const pGrad = ctx.createLinearGradient(sx, sy - 17, sx + dir * 3, sy - 13);
    pGrad.addColorStop(0, '#FF6B5C');
    pGrad.addColorStop(1, '#9E1A14');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 14.0);
    ctx.quadraticCurveTo(sx - dir * 1.4, sy - 17.8, sx - dir * 3.4, sy - 15.8);
    ctx.quadraticCurveTo(sx - dir * 1.0, sy - 14.6, sx + 0.5, sy - 13.6);
    ctx.closePath();
    ctx.fill();
  }

  // 8) Long vertical spear/halberd with metallic specular glint
  const spearX = sx + dir * 3.2;
  const spearTop = sy - (isLeader ? 25.5 : 21.8) * hScale;
  const poleGrad = ctx.createLinearGradient(spearX - 0.6, spearTop, spearX + 0.6, sy);
  poleGrad.addColorStop(0, pal.poleLight);
  poleGrad.addColorStop(1, pal.poleDark);
  ctx.fillStyle = poleGrad;
  ctx.fillRect(spearX - 0.55, spearTop + 4.8, 1.15, sy - spearTop - 4.4);

  // Tapered leaf-shaped steel spearhead
  const bladeGrad = ctx.createLinearGradient(spearX - 1.5, spearTop, spearX + 1.5, spearTop + 5);
  bladeGrad.addColorStop(0, pal.bladeHi);
  bladeGrad.addColorStop(0.5, pal.bladeMid);
  bladeGrad.addColorStop(1, pal.bladeDark);
  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(spearX, spearTop - 1.3);
  ctx.quadraticCurveTo(spearX + 1.5, spearTop + 2.2, spearX, spearTop + 4.9);
  ctx.quadraticCurveTo(spearX - 1.5, spearTop + 2.2, spearX, spearTop - 1.3);
  ctx.closePath();
  ctx.fill();
  // Razor edge glint
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(spearX - 0.3, spearTop + 0.9, 0.35, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Silk spear tassel below blade
  ctx.fillStyle = isLeader ? '#FACC15' : pal.flagEdge;
  ctx.beginPath();
  ctx.moveTo(spearX, spearTop + 5.0);
  ctx.lineTo(spearX - dir * 1.9, spearTop + 6.9);
  ctx.lineTo(spearX - dir * 0.6, spearTop + 7.2);
  ctx.closePath();
  ctx.fill();

  // 9) Small fluttering back pennant flag
  if (hasSmallFlag) {
    const wave = waveFrame === 0 ? 0 : 1.1;
    const fx = sx - dir * 2.8;
    const fTop = sy - 22.0 * hScale;
    ctx.fillStyle = '#2A1A0D';
    ctx.fillRect(fx - 0.45, fTop, 0.9, sy - fTop - 2);

    const flGrad = ctx.createLinearGradient(fx, fTop, fx - dir * 6.5, fTop + 5.5);
    flGrad.addColorStop(0, pal.flagEdge);
    flGrad.addColorStop(0.45, pal.flagMain);
    flGrad.addColorStop(1, pal.flagDark);
    ctx.fillStyle = flGrad;
    ctx.beginPath();
    ctx.moveTo(fx, fTop + 0.4);
    ctx.quadraticCurveTo(fx - dir * 3.4, fTop - 0.5 + wave, fx - dir * 6.4, fTop + 0.8 + wave * 0.7);
    ctx.lineTo(fx - dir * 5.2, fTop + 3.0 + wave * 0.5);
    ctx.lineTo(fx - dir * 6.4, fTop + 5.0 + wave * 0.8);
    ctx.quadraticCurveTo(fx - dir * 3.2, fTop + 4.4 + wave * 0.3, fx, fTop + 4.8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = pal.flagEdge;
    ctx.lineWidth = 0.35;
    ctx.stroke();
  }
}

/**
 * Draws the ornate commanding silk standard banner mounted behind a squad.
 */
function drawCommanderBanner(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  pal: SpritePalette,
  isGoldTrim: boolean,
  waveFrame: number,
  facingRight: boolean
): void {
  const dir = facingRight ? -1 : 1;
  const wShift = waveFrame === 0 ? 0 : 1.3;

  // Tall lacquered pole + gold spear finial
  ctx.fillStyle = '#22140B';
  ctx.fillRect(bx - 0.8, by - 31.5, 1.6, 28);
  const finGrad = ctx.createLinearGradient(bx - 1, by - 34, bx + 1, by - 31);
  finGrad.addColorStop(0, '#FFF5C2');
  finGrad.addColorStop(1, '#B88322');
  ctx.fillStyle = finGrad;
  ctx.beginPath();
  ctx.moveTo(bx, by - 34.8);
  ctx.lineTo(bx + 1.6, by - 31.2);
  ctx.lineTo(bx - 1.6, by - 31.2);
  ctx.closePath();
  ctx.fill();

  const fTop = by - 30.2;
  const fEndX = bx + dir * 14.5;
  const bannerGrad = ctx.createLinearGradient(bx, fTop, fEndX, fTop + 11);
  bannerGrad.addColorStop(0, pal.flagEdge);
  bannerGrad.addColorStop(0.35, pal.flagMain);
  bannerGrad.addColorStop(1, pal.flagDark);

  ctx.fillStyle = bannerGrad;
  ctx.beginPath();
  ctx.moveTo(bx + dir * 0.8, fTop);
  ctx.quadraticCurveTo(bx + dir * 7.2, fTop - 1.4 + wShift, fEndX, fTop + 0.8 + wShift);
  ctx.lineTo(bx + dir * 12.2, fTop + 5.6 + wShift * 0.65);
  ctx.lineTo(fEndX, fTop + 10.6 + wShift * 0.9);
  ctx.quadraticCurveTo(bx + dir * 7.2, fTop + 9.2 + wShift * 0.45, bx + dir * 0.8, fTop + 10.2);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = isGoldTrim ? '#F5CE62' : pal.flagEdge;
  ctx.lineWidth = isGoldTrim ? 1.1 : 0.7;
  ctx.stroke();

  // Subtle heraldic vertical stripe crest
  ctx.fillStyle = isGoldTrim ? 'rgba(255,244,196,0.85)' : 'rgba(232,242,255,0.72)';
  const cx = bx + dir * 6.5;
  ctx.beginPath();
  ctx.roundRect(cx - 1.1, fTop + 2.6 + wShift * 0.4, 2.2, 5.2, 0.7);
  ctx.fill();
}

/**
 * Renders (and caches) a 2× supersampled (128×120 physical px → 64×60 logical px)
 * painterly soldier-cluster squad with organic micro-offsets, strong contact shadows,
 * top-left lighting highlights, and smooth anti-aliased rendering.
 */
function getOrCreateSquadCanvas(params: {
  isAlly: boolean;
  isLeader: boolean;
  isFullSquad: boolean;
  waveFrame: number;
  isSelected: boolean;
  variantSeed: number;
}): HTMLCanvasElement {
  const { isAlly, isLeader, isFullSquad, waveFrame, isSelected, variantSeed } = params;
  const key = `v2_${isAlly ? 'A' : 'E'}_${isLeader ? 'L' : 'S'}_${isFullSquad ? '12' : '9'}_${waveFrame}_${isSelected ? '1' : '0'}_${variantSeed}`;
  const cached = squadSpriteCache.get(key);
  if (cached) return cached;

  const logicalW = 64;
  const logicalH = 60;
  const scale = 2; // 2× supersampling for razor-clean painterly quality
  const canvas = document.createElement('canvas');
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.save();
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const pal = isAlly ? ALLY_PALETTE : ENEMY_PALETTE;
  const rows = 3;
  const cols = isFullSquad ? 4 : 3;
  const facingRight = isAlly;

  // Unified soft grounded ambient occlusion shadow tying the entire cluster to the grass
  const aoGrad = ctx.createRadialGradient(34, 49, 4, 34, 49, 28);
  aoGrad.addColorStop(0, 'rgba(6, 10, 5, 0.56)');
  aoGrad.addColorStop(0.68, 'rgba(6, 10, 5, 0.30)');
  aoGrad.addColorStop(1, 'rgba(6, 10, 5, 0)');
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.ellipse(34, 49.5, 27.5, 9.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle selection or leader ground halo (NO chunky circular token!)
  if (isSelected) {
    ctx.fillStyle = 'rgba(94, 234, 212, 0.18)';
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(32, 48.2, 25.5, 8.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (isLeader) {
    ctx.strokeStyle = 'rgba(245, 206, 98, 0.68)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(32, 48.2, 24.5, 8.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Painterly staggered rows back-to-front with organic micro-offsets
  const startX = cols === 4 ? 14.5 : 18.5;
  const stepX = cols === 4 ? 11.6 : 13.5;
  const startY = 39;
  const stepY = 6.7;

  if (isLeader) {
    drawCommanderBanner(ctx, 31.5, 41, pal, true, waveFrame, facingRight);
  } else {
    drawCommanderBanner(ctx, isAlly ? 24.5 : 38.5, 38, pal, false, waveFrame, facingRight);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const stagger = r % 2 === 1 ? 1.4 : -1.2;
      const jitter = soldierOffset(variantSeed, r, c);
      const sx = startX + c * stepX + stagger + jitter.dx;
      const sy = startY + r * stepY + jitter.dy;
      const isUnitLeader = isLeader && r === 1 && c === Math.floor(cols / 2);
      const showSmallFlag = !isLeader && r === 0 && (c === 0 || c === cols - 1);
      drawPainterlySoldier(
        ctx,
        sx,
        sy,
        pal,
        isUnitLeader,
        showSmallFlag,
        (waveFrame + c) % 2,
        facingRight,
        jitter.hScale
      );
    }
  }

  ctx.restore();
  squadSpriteCache.set(key, canvas);
  return canvas;
}

interface BattleSquadSpriteProps {
  unit: BattleUnit;
  formationId: FormationId;
  isSelected: boolean;
  isCriticalLow: boolean;
  isAttackable: boolean;
  hasActed: boolean;
  isDenseBoard: boolean;
  isVeryDenseBoard: boolean;
  militiaHp: number;
  isMilitiaLineage: boolean;
  unitAnimClass?: string;
  terrainSummary?: TokenTerrainSummary | null;
}

/**
 * Remastered 2× supersampled painterly Three Kingdoms soldier-cluster unit sprite.
 * - Organic 9 (3×3) or 12 (3×4) soldier arrays with strong elliptical ground contact shadows.
 * - Top-left sunlight highlights on helmets, pauldrons, and metallic spearheads.
 * - Gentle breathing bob and waving silk standard flags.
 * - Crisp unboxed thin black-outlined unit name & troop count pinned strictly on the topmost layer (z-[30]).
 */
export const BattleSquadSprite: React.FC<BattleSquadSpriteProps> = React.memo(({
  unit,
  formationId,
  isSelected,
  isCriticalLow,
  isAttackable,
  hasActed,
  isDenseBoard,
  isVeryDenseBoard,
  unitAnimClass = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [animPhase, setAnimPhase] = React.useState(0);

  const isAlly = unit.team === 'ALLY';
  const hpRatio = Math.max(0, Math.min(1, unit.hp / Math.max(1, unit.stats.maxHp)));
  const spRatio = Math.max(0, Math.min(1, unit.sp / Math.max(1, unit.stats.maxSp || 100)));
  const isLeader = Boolean(unit.isBoss || isAlly || unit.era === 'ANCIENT_LEGEND' || unit.legendAwakened);
  const isFullSquad = isLeader || hpRatio > 0.55;
  const variantSeed = React.useMemo(() => {
    let h = 0;
    for (let i = 0; i < unit.uid.length; i++) {
      h = (h * 31 + unit.uid.charCodeAt(i)) % 997;
    }
    return h % 6; // cache only 6 organic formation variants for performance
  }, [unit.uid]);

  // Gentle wind flutter + subtle breathing cadence
  useEffect(() => {
    const seedOffset = (variantSeed % 4) * 140;
    const t = window.setInterval(() => {
      setAnimPhase((v) => (v + 1) % 4);
    }, 480 + seedOffset);
    return () => window.clearInterval(t);
  }, [variantSeed]);

  const waveFrame = animPhase % 2;
  const breathOffsetPx = hasActed ? 0 : animPhase === 1 || animPhase === 2 ? -0.9 : 0;

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const spr = getOrCreateSquadCanvas({
      isAlly,
      isLeader,
      isFullSquad,
      waveFrame,
      isSelected,
      variantSeed,
    });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(spr, 0, 0, c.width, c.height);
  }, [isAlly, isLeader, isFullSquad, waveFrame, isSelected, variantSeed]);

  const formName = FORMATIONS[formationId]?.name ?? '';
  const displayW = isVeryDenseBoard ? 44 : isDenseBoard ? 54 : 64;
  const displayH = isVeryDenseBoard ? 41 : isDenseBoard ? 50 : 60;

  const hpFill = isAlly
    ? hpRatio > 0.35
      ? '#4ADE80'
      : '#FBBF24'
    : hpRatio > 0.35
    ? '#F87171'
    : '#F59E0B';

  return (
    <div
      data-testid={isSelected ? 'clicked-unit-name-badge' : 'squad-unit-sprite'}
      data-battle-style="PAINTERLY_SQUAD"
      data-formation={formationId}
      data-team={unit.team}
      title={`${unit.name} · ${formName} · 병력 ${unit.hp.toLocaleString()}`}
      className={`relative z-[6] w-full h-full flex flex-col items-center justify-end pointer-events-none select-none transition-opacity duration-150 ${
        hasActed ? 'opacity-68 grayscale-[0.22]' : ''
      } ${unitAnimClass}`}
    >
      {/* 2× supersampled painterly soldier cluster */}
      <div
        className="relative flex items-center justify-center shrink-0 transition-transform duration-500 ease-in-out"
        style={{
          width: displayW,
          height: displayH,
          marginBottom: -9,
          transform: breathOffsetPx !== 0 ? `translateY(${breathOffsetPx}px)` : undefined,
        }}
      >
        <canvas
          ref={canvasRef}
          width={128}
          height={120}
          className="block w-full h-full"
          style={{
            imageRendering: 'auto',
            filter: isAttackable
              ? 'drop-shadow(0 0 4px rgba(248,113,113,0.95))'
              : isSelected
              ? 'drop-shadow(0 0 4px rgba(94,234,212,0.88))'
              : undefined,
          }}
        />
        {isAttackable && (
          <span
            className="absolute top-0.5 left-1/2 -translate-x-1/2 z-[28] px-1 py-[0.5px] rounded-[2px] bg-[#991B1B]/95 border border-[#FCA5A5] text-[8px] font-black text-white leading-none shadow"
          >
            공격
          </span>
        )}
      </div>

      {/* Topmost unboxed crisp thin-outlined unit name & troop count (always above spears & neighbor sprites) */}
      <div className="relative z-[30] flex flex-col items-center leading-none -mb-[5px]">
        <div className="w-[46px] h-[3.5px] bg-[#09090B]/90 border border-black/95 overflow-hidden mb-[1px] shadow-[0_1px_2px_rgba(0,0,0,0.75)]">
          <div
            className="h-full origin-left"
            style={{
              width: `${Math.max(4, Math.round(hpRatio * 100))}%`,
              backgroundColor: hpFill,
            }}
          />
        </div>
        <div className="w-[46px] h-[2px] bg-[#0A0E14]/85 mb-[1px]">
          <div
            className="h-full origin-left bg-[#60A5FA]"
            style={{
              width: `${Math.max(0, Math.round(spRatio * 100))}%`,
            }}
          />
        </div>

        <svg
          width="90"
          height="12"
          viewBox="0 0 90 12"
          className="overflow-visible block"
          aria-hidden="true"
        >
          <text
            x="45"
            y="10"
            textAnchor="middle"
            fontFamily="'Noto Sans KR', sans-serif"
            fontSize="10"
            fontWeight="800"
            stroke="#050507"
            strokeWidth="2.4"
            strokeLinejoin="round"
            paintOrder="stroke fill"
            fill={isAlly ? '#E6F4FF' : unit.isBoss ? '#FDE68A' : '#FFE5DC'}
          >
            {unit.isBoss ? `★${unit.name}` : unit.name}
          </text>
        </svg>

        <svg
          width="76"
          height="11"
          viewBox="0 0 76 11"
          className="overflow-visible block -mt-[1px]"
        >
          <text
            data-testid="tile-hp-number"
            x="38"
            y="9"
            textAnchor="middle"
            fontFamily="'JetBrains Mono', monospace"
            fontSize="9.5"
            fontWeight="800"
            stroke="#050507"
            strokeWidth="2.2"
            strokeLinejoin="round"
            paintOrder="stroke fill"
            fill={isCriticalLow ? '#FF9A8B' : '#FFFDF5'}
          >
            {unit.hp.toLocaleString()}
          </text>
        </svg>
      </div>
    </div>
  );
});
