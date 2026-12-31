import React, { useEffect, useRef } from 'react';
import { BattleUnit, FormationId } from '../types/game';
import { FORMATIONS } from '../data/gameData';
import {
  getHeroPrestigeBadge,
  getRegimentBannerLabel,
  getSpecialRegimentBannerTheme,
  resolveSquadFormationPoints,
} from '../utils/battleUnitVisuals';
import { resolveOptimizedAssetUrl } from '../utils/assetUrl';

export interface TokenTerrainSummary {
  atkModPct: number;
  moveCost: number;
  terrainName: string;
}

interface BannerTheme {
  key: string;
  dark: string;
  main: string;
  light: string;
  trim: string;
  text: string;
  crest: string;
}

/**
 * Resolves a banner ONLY when strictly earned/assigned:
 * - Allies: ONLY when a barracks/special regiment (병영/병종) is equipped! Color matches the regiment theme.
 * - Enemies: ONLY via the independent Enemy System corps colors/crest (separate from player regiments).
 * Returns `null` when an ally has NO special regiment equipped (no default flag!).
 */
export function resolveUnitBannerTheme(unit: BattleUnit): BannerTheme | null {
  if (unit.team === 'ALLY') {
    const regTheme = getSpecialRegimentBannerTheme(unit.specialRegimentId);
    if (!regTheme) return null;
    return {
      key: regTheme.key,
      dark: regTheme.dark,
      main: regTheme.main,
      light: regTheme.light,
      trim: regTheme.trim,
      text: regTheme.text,
      crest: regTheme.crest,
    };
  }
  if (unit.enemyCorpsColor && unit.enemyCorpsCrest) {
    return {
      key: `ENEMY_${unit.enemyCorpsId ?? 'CORPS'}`,
      dark: unit.enemyCorpsDarkColor ?? '#3F1111',
      main: unit.enemyCorpsColor,
      light: unit.enemyCorpsLightColor ?? '#DC2626',
      trim: unit.enemyCorpsTrimColor ?? '#FECACA',
      text: unit.enemyCorpsTextColor ?? '#FFF5F5',
      crest: unit.enemyCorpsCrest,
    };
  }
  return null;
}

/**
 * Formats a compact battlefield label (max 4–5 chars) so adjacent squads never overlap.
 * - Named commanders keep their short name (e.g. 여포, 손상향, 제갈량, 공손찬).
 * - Long generic regiment labels (e.g. 위나라 정예 궁병, 강동 정예 창병) collapse to short troop names (정예궁병 / 창병 / 기병 etc.).
 * - Full names remain visible in the right `장수 정보` panel and tooltip.
 */
export function formatBattleShortUnitLabel(unit: Pick<BattleUnit, 'name' | 'isBoss'>): string {
  const cleaned = (unit.name || '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .trim();

  if (!cleaned) return unit.isBoss ? '★적장' : '부대';

  const troopPatterns: [RegExp, string][] = [
    [/철기병|중기병|경기병|서량기|기병/, '기병'],
    [/연노병|강노병|노병/, '노병'],
    [/궁병|사수|궁수/, '궁병'],
    [/창병|장창/, '창병'],
    [/극병|쌍극/, '극병'],
    [/도병|보병|검병/, '보병'],
    [/방패|등갑|철순/, '방패'],
    [/책사|군사|도사|모사/, '책사'],
    [/수군|선봉/, '수군'],
    [/공성|투석/, '공성'],
    [/친위|호위|의병/, '친위'],
  ];

  // Generic faction/regiment names (contain spaces or qualifiers like 정예 / 부하 / 병종)
  const isGenericTroop =
    /정예|나라|강동|서량|황건|북방|중원|형주|익주|병사|군졸|돌격|기병|궁병|창병|보병|노병|방패|극병|책사|수군|공성/.test(
      cleaned
    ) && cleaned.length > 4;

  if (isGenericTroop) {
    for (const [re, shortTroop] of troopPatterns) {
      if (re.test(cleaned)) {
        const isElite = /정예|친위|철갑|신예/.test(cleaned);
        const label = isElite ? `정예${shortTroop}` : shortTroop;
        return unit.isBoss ? `★${label.slice(0, 4)}` : label.slice(0, 4);
      }
    }
  }

  // Named commander: strip trailing spaces/titles, keep up to 4 characters (★ + 4 max = 5)
  const tokens = cleaned.split(/\s+/);
  const candidate = tokens[0].length >= 2 ? tokens[0] : tokens.join('');
  const clipped = candidate.length > 4 ? candidate.slice(0, 4) : candidate;
  return unit.isBoss ? `★${clipped}` : clipped;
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

/** LRU-capped cache of 2× supersampled offscreen squad canvases */
const squadSpriteCache = new Map<string, HTMLCanvasElement>();
const MAX_SQUAD_SPRITE_CACHE = 120;

export function clearSquadSpriteCache(): void {
  squadSpriteCache.clear();
}

function setSquadCache(key: string, canvas: HTMLCanvasElement): void {
  if (squadSpriteCache.size >= MAX_SQUAD_SPRITE_CACHE) {
    const oldest = squadSpriteCache.keys().next().value;
    if (oldest) squadSpriteCache.delete(oldest);
  }
  squadSpriteCache.set(key, canvas);
}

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
}

/**
 * Draws ONE tall, prominent vertical war banner rising behind the squad center-back
 * (styled after the reference screenshots' large green/red/navy/purple/gold vertical standards).
 */
function drawLargeVerticalBanner(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  banner: BannerTheme,
  isGoldBoss: boolean,
  waveFrame: number
): void {
  const sway = waveFrame === 0 ? 0 : 1.3;
  const poleTop = by - 46;
  const poleBot = by - 4;

  // Grounded pole shadow offset slightly down-right
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(bx + 1.8, poleBot + 1);
  ctx.lineTo(bx + 2.6, poleTop + 12);
  ctx.stroke();

  // Tall dark lacquered vertical mast
  ctx.strokeStyle = '#1E120A';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(bx, poleBot);
  ctx.lineTo(bx, poleTop + 2);
  ctx.stroke();

  // Horizontal top crossbar holding the vertical war cloth
  const clothW = 14.5;
  const clothH = 26.5;
  const barY = poleTop + 5.0;
  ctx.strokeStyle = '#2B190C';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(bx - clothW * 0.54, barY);
  ctx.lineTo(bx + clothW * 0.54, barY);
  ctx.stroke();

  // Ornate gilded spear finial atop the mast
  const finG = ctx.createLinearGradient(bx - 1.5, poleTop - 2, bx + 1.5, poleTop + 4);
  finG.addColorStop(0, '#FFF7C8');
  finG.addColorStop(1, '#B37A16');
  ctx.fillStyle = finG;
  ctx.beginPath();
  ctx.moveTo(bx, poleTop - 2.6);
  ctx.lineTo(bx + 2.0, poleTop + 3.2);
  ctx.lineTo(bx - 2.0, poleTop + 3.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2B1A06';
  ctx.lineWidth = 0.5;
  ctx.stroke();
  // Gilded collar orb below spear finial
  ctx.fillStyle = '#FCD34D';
  ctx.beginPath();
  ctx.arc(bx, barY, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Tall vertical billowing cloth banner (notched swallowtail base)
  const leftX = bx - clothW / 2;
  const rightX = bx + clothW / 2;
  const botY = barY + clothH;

  const clothG = ctx.createLinearGradient(leftX, barY, rightX, botY);
  clothG.addColorStop(0, banner.light);
  clothG.addColorStop(0.42, banner.main);
  clothG.addColorStop(1, banner.dark);

  ctx.fillStyle = clothG;
  ctx.beginPath();
  ctx.moveTo(leftX, barY + 0.6);
  ctx.lineTo(rightX, barY + 0.6);
  ctx.quadraticCurveTo(rightX + sway * 0.85, barY + clothH * 0.52, rightX + sway, botY - 2.6);
  ctx.lineTo(bx + sway * 0.6, botY + 1.2);
  ctx.lineTo(bx + sway * 0.35 - 1.6, botY - 2.2);
  ctx.lineTo(leftX + sway * 0.6, botY + 0.6);
  ctx.quadraticCurveTo(leftX + sway * 0.45, barY + clothH * 0.52, leftX, barY + 0.6);
  ctx.closePath();
  ctx.fill();

  // Subtle fabric vertical fold sheen down left edge & shadow fold on right
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.moveTo(leftX + 1.4, barY + 1.8);
  ctx.lineTo(leftX + 4.2, barY + 1.8);
  ctx.lineTo(leftX + 4.2 + sway * 0.4, botY - 3.6);
  ctx.lineTo(leftX + 1.4 + sway * 0.4, botY - 2.8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.beginPath();
  ctx.moveTo(rightX - 3.6, barY + 2.0);
  ctx.lineTo(rightX - 1.2, barY + 2.0);
  ctx.lineTo(rightX - 1.2 + sway * 0.7, botY - 3.2);
  ctx.lineTo(rightX - 3.6 + sway * 0.65, botY - 2.6);
  ctx.closePath();
  ctx.fill();

  // Crisp outer ink & trim border
  ctx.strokeStyle = isGoldBoss ? '#FFE47A' : banner.trim;
  ctx.lineWidth = isGoldBoss ? 1.2 : 0.85;
  ctx.stroke();

  // Centered bold vertical faction/commander crest character
  ctx.save();
  ctx.font = 'bold 10.5px "Noto Serif KR", "Noto Sans KR", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = banner.key === 'GOLD' ? 'rgba(255,248,210,0.45)' : 'rgba(6,6,10,0.72)';
  ctx.strokeText(banner.crest, bx + sway * 0.45, barY + clothH * 0.46);
  ctx.fillStyle = banner.text;
  ctx.fillText(banner.crest, bx + sway * 0.45, barY + clothH * 0.46);
  ctx.restore();
}

/**
 * Draws a distinct compact enemy-system triangular swallowtail pennant (visually separate from player vertical regiment banners).
 */
function drawEnemyCorpsPennant(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  banner: BannerTheme
): void {
  const poleX = anchorX;
  const poleTopY = anchorY - 26;
  ctx.strokeStyle = '#332920';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(poleX, anchorY);
  ctx.lineTo(poleX, poleTopY);
  ctx.stroke();

  const grad = ctx.createLinearGradient(poleX, poleTopY, poleX - 15, poleTopY + 11);
  grad.addColorStop(0, banner.light);
  grad.addColorStop(1, banner.dark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(poleX, poleTopY + 1);
  ctx.lineTo(poleX - 16, poleTopY + 6.5);
  ctx.lineTo(poleX - 11.5, poleTopY + 9);
  ctx.lineTo(poleX - 16, poleTopY + 12.5);
  ctx.lineTo(poleX, poleTopY + 13.5);
  ctx.closePath();
  ctx.fill();
  // Dark outer keyline for high contrast over sunlit grass
  ctx.strokeStyle = 'rgba(10, 8, 6, 0.78)';
  ctx.lineWidth = 1.75;
  ctx.stroke();
  ctx.strokeStyle = banner.trim;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  ctx.save();
  ctx.font = 'bold 7.2px "Noto Serif KR", "Noto Sans KR", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = banner.text;
  ctx.fillText(banner.crest, poleX - 6.8, poleTopY + 7.6);
  ctx.restore();
}

/**
 * Renders (and LRU-caches) a 2× supersampled (128×136 physical px → 64×68 logical px)
 * painterly soldier-cluster squad using the EXACT formation shape for all 15 formations.
 */
function getOrCreateSquadCanvas(params: {
  isAlly: boolean;
  isLeader: boolean;
  formationId: FormationId;
  hpBucket: number;
  isSelected: boolean;
  variantSeed: number;
  banner: BannerTheme | null;
  prestigeKind: 'MASTER' | 'SHINGI' | null;
}): HTMLCanvasElement {
  const { isAlly, isLeader, formationId, hpBucket, isSelected, variantSeed, banner, prestigeKind } = params;
  const key = `v5_${isAlly ? 'A' : 'E'}_${isLeader ? 'L' : 'S'}_${formationId}_${hpBucket}_${isSelected ? '1' : '0'}_${variantSeed}_${banner ? `${banner.key}_${banner.crest}` : 'NOBANNER'}_${prestigeKind ?? 'N'}`;
  const cached = squadSpriteCache.get(key);
  if (cached) {
    // True LRU recency promotion on cache hit
    squadSpriteCache.delete(key);
    squadSpriteCache.set(key, cached);
    return cached;
  }

  const logicalW = 64;
  const logicalH = 68;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.save();
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.translate(0, 6);

  const pal = isAlly ? ALLY_PALETTE : ENEMY_PALETTE;
  const facingRight = isAlly;

  // Unified soft grounded ambient occlusion shadow
  const aoGrad = ctx.createRadialGradient(32, 48, 4, 32, 48, 28);
  aoGrad.addColorStop(0, 'rgba(6, 10, 5, 0.56)');
  aoGrad.addColorStop(0.68, 'rgba(6, 10, 5, 0.30)');
  aoGrad.addColorStop(1, 'rgba(6, 10, 5, 0)');
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.ellipse(32, 48.5, 27.5, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Prestige / selection / leader ground ring
  if (isSelected) {
    ctx.fillStyle = 'rgba(94, 234, 212, 0.16)';
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(32, 47.8, 25.5, 9.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (prestigeKind === 'SHINGI') {
    ctx.fillStyle = 'rgba(45, 212, 191, 0.13)';
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.85)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(32, 47.8, 24.5, 8.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (prestigeKind === 'MASTER') {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.82)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(32, 47.8, 24.5, 8.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (!isAlly && banner?.key === 'ENEMY_ec_overlord_legion') {
    // Mythic enemy corps double gold ground ring
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(32, 47.8, 25.0, 9.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.52)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(32, 47.8, 22.0, 7.8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (!isAlly && banner?.key === 'ENEMY_ec_imperial_guard') {
    // Imperial enemy corps violet ground ring
    ctx.fillStyle = 'rgba(189, 70, 164, 0.12)';
    ctx.strokeStyle = 'rgba(245, 208, 254, 0.78)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.ellipse(32, 47.8, 24.5, 8.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (isLeader) {
    ctx.strokeStyle = 'rgba(245, 206, 98, 0.42)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(32, 47.8, 23.5, 8.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Flag rule:
  // - Allies: draw vertical regiment banner ONLY when a special regiment is equipped.
  // - Enemies: draw distinct enemy-system swallowtail pennant when enemy corps metadata exists.
  if (banner) {
    if (isAlly) {
      drawLargeVerticalBanner(ctx, 45, 42, banner, isLeader && banner.key === 'REG_HWANGGEON', 0);
    } else {
      drawEnemyCorpsPennant(ctx, 20, 41, banner);
    }
  }

  // Render exact formation silhouette (all 15 FormationIds!)
  const hpRatioForShape = hpBucket === 0 ? 0.2 : hpBucket === 1 ? 0.45 : 1;
  const pts = resolveSquadFormationPoints(formationId, facingRight, hpRatioForShape);
  const centerIdx = Math.floor(pts.length / 2);

  for (let i = 0; i < pts.length; i++) {
    const pt = pts[i];
    const jitter = soldierOffset(variantSeed, Math.floor(i / 3), i % 3);
    const sx = pt.x + jitter.dx * 0.28;
    const sy = pt.y + jitter.dy * 0.28;
    const isUnitLeader = isLeader && i === centerIdx;
    drawPainterlySoldier(
      ctx,
      sx,
      sy,
      pal,
      isUnitLeader,
      facingRight,
      jitter.hScale
    );
  }

  ctx.restore();
  setSquadCache(key, canvas);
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
  suppressOverlayLabel?: boolean;
}

/**
 * Optimized 2× supersampled painterly soldier-cluster unit sprite:
 * - Renders ALL 15 distinct formation shapes live (including horizontal mirroring for enemies).
 * - Shows a war banner ONLY for allies with an equipped regiment (using that regiment's unique color).
 * - Enemies display a separate Enemy System pennant.
 * - Renders designated hero portraits for BOTH allies and enemies + Master (명장) / Shingi (신기) badges.
 * - Zero per-unit setInterval timers (huge performance improvement on dense battles).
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
  suppressOverlayLabel = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [portraitFailed, setPortraitFailed] = React.useState(false);

  const isAlly = unit.team === 'ALLY';
  const hpRatio = Math.max(0, Math.min(1, unit.hp / Math.max(1, unit.stats.maxHp)));
  const spRatio = Math.max(0, Math.min(1, unit.sp / Math.max(1, unit.stats.maxSp || 100)));
  const hpBucket = hpRatio <= 0.25 ? 0 : hpRatio <= 0.5 ? 1 : 2;
  const isLeader = Boolean(unit.isBoss || isAlly || unit.era === 'ANCIENT_LEGEND' || unit.legendAwakened);
  const prestige = React.useMemo(() => getHeroPrestigeBadge(unit.heroId, unit.team), [unit.heroId, unit.team]);
  const resolvedPortrait = React.useMemo(() => resolveOptimizedAssetUrl(unit.portraitUrl || ''), [unit.portraitUrl]);

  useEffect(() => {
    setPortraitFailed(false);
  }, [resolvedPortrait]);

  const banner = React.useMemo(
    () => resolveUnitBannerTheme(unit),
    [
      unit.team,
      unit.specialRegimentId,
      unit.enemyCorpsId,
      unit.enemyCorpsColor,
      unit.enemyCorpsDarkColor,
      unit.enemyCorpsLightColor,
      unit.enemyCorpsTrimColor,
      unit.enemyCorpsTextColor,
      unit.enemyCorpsCrest,
    ]
  );
  const shortLabel = React.useMemo(() => formatBattleShortUnitLabel(unit), [unit.name, unit.isBoss]);
  const variantSeed = React.useMemo(() => {
    let h = 0;
    for (let i = 0; i < unit.uid.length; i++) {
      h = (h * 31 + unit.uid.charCodeAt(i)) % 997;
    }
    return h % 6;
  }, [unit.uid]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const spr = getOrCreateSquadCanvas({
      isAlly,
      isLeader,
      formationId,
      hpBucket,
      isSelected,
      variantSeed,
      banner,
      prestigeKind: prestige?.kind ?? null,
    });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(spr, 0, 0, c.width, c.height);
  }, [isAlly, isLeader, formationId, hpBucket, isSelected, variantSeed, banner, prestige]);

  const formName = FORMATIONS[formationId]?.name ?? '';
  const displayW = isVeryDenseBoard ? 44 : isDenseBoard ? 54 : 64;
  const displayH = isVeryDenseBoard ? 47 : isDenseBoard ? 57 : 68;
  const portraitSize = isVeryDenseBoard ? 18 : isDenseBoard ? 21 : 24;

  const hpFill = isAlly
    ? hpRatio > 0.35
      ? '#4ADE80'
      : '#FBBF24'
    : hpRatio > 0.35
    ? '#F87171'
    : '#F59E0B';

  const regLabel = isAlly ? getRegimentBannerLabel(unit.specialRegimentId) : null;
  const regTooltip = regLabel ? ` · ${regLabel}` : !isAlly && unit.enemyCorpsName ? ` · ${unit.enemyCorpsName}` : '';
  const unitAriaLabel = `${isAlly ? '아군' : '적군'} ${unit.name}${prestige ? ` ${prestige.label}` : ''}, ${formName}${regTooltip}, 병력 ${unit.hp.toLocaleString()}`;

  return (
    <div
      data-testid={isSelected ? 'clicked-unit-name-badge' : 'squad-unit-sprite'}
      data-battle-style="PAINTERLY_SQUAD"
      data-formation={formationId}
      data-team={unit.team}
      data-has-banner={banner ? '1' : '0'}
      data-prestige={prestige?.kind ?? 'NONE'}
      aria-label={unitAriaLabel}
      title={`${unit.name}${prestige ? ` [${prestige.label}]` : ''} · ${formName}${regTooltip} · 병력 ${unit.hp.toLocaleString()}`}
      className={`relative z-[6] w-full h-full flex flex-col items-center justify-end pointer-events-none select-none transition-opacity duration-150 ${
        hasActed ? 'opacity-68 grayscale-[0.22]' : ''
      } ${unitAnimClass}`}
    >
      {/* 2× supersampled painterly soldier cluster forming the unit's live FormationId */}
      <div
        className="relative flex items-center justify-center shrink-0"
        style={{
          width: displayW,
          height: displayH,
          marginBottom: suppressOverlayLabel ? 2 : -9,
        }}
      >
        <canvas
          ref={canvasRef}
          width={128}
          height={136}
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

        {/* Crisp framed portrait medallion for BOTH allies and enemies */}
        <div
          data-testid="battle-unit-portrait"
          className="absolute left-0.5 top-1 z-[16] rounded-full overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.85)] flex items-center justify-center"
          style={{
            width: portraitSize,
            height: portraitSize,
            border: `1.8px solid ${
              prestige
                ? prestige.border
                : isAlly
                ? '#7DD3FC'
                : unit.enemyCorpsTrimColor ?? '#FCA5A5'
            }`,
            background: isAlly ? '#162436' : '#351414',
          }}
        >
          {resolvedPortrait && !portraitFailed ? (
            <img
              src={resolvedPortrait}
              alt={unit.name}
              decoding="async"
              draggable={false}
              onError={() => setPortraitFailed(true)}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <span className="text-[8px] font-black text-[#FFF7E6] leading-none">
              {shortLabel.replace(/^★/, '').slice(0, 1)}
            </span>
          )}
        </div>

        {/* Master (명장) / Shingi (신기) badge crest */}
        {prestige && (
          <span
            data-testid={`unit-prestige-badge-${prestige.kind.toLowerCase()}`}
            className="absolute right-0.5 top-0.5 z-[22] px-1 py-[0.5px] rounded-[3px] text-[7.5px] font-black leading-tight shadow-[0_1px_4px_rgba(0,0,0,0.85)]"
            style={{
              backgroundColor: prestige.bg,
              color: prestige.color,
              border: `1px solid ${prestige.border}`,
            }}
          >
            {prestige.label}
          </span>
        )}

        {isAttackable && (
          <span
            className={`absolute left-1/2 -translate-x-1/2 z-[28] px-1 py-[0.5px] rounded-[2px] bg-[#991B1B]/95 border border-[#FCA5A5] text-[8px] font-black text-white leading-none shadow ${
              prestige ? 'top-3.5' : 'top-0'
            }`}
          >
            공격
          </span>
        )}
      </div>

      {/* Inline fallback label (suppressed in PUYANG mode where BattleView draws the topmost strokeText overlay) */}
      {!suppressOverlayLabel && (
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
            width="64"
            height="12"
            viewBox="0 0 64 12"
            className="overflow-visible block"
            aria-hidden="true"
          >
            <text
              x="32"
              y="10"
              textAnchor="middle"
              fontFamily="'Noto Sans KR', sans-serif"
              fontSize="10"
              fontWeight="800"
              stroke="#050507"
              strokeWidth="2.6"
              strokeLinejoin="round"
              paintOrder="stroke fill"
              fill={isAlly ? '#E6F4FF' : unit.isBoss ? '#FDE68A' : '#FFE5DC'}
            >
              {shortLabel}
            </text>
          </svg>

          <svg
            width="60"
            height="11"
            viewBox="0 0 60 11"
            className="overflow-visible block -mt-[1px]"
          >
            <text
              data-testid="tile-hp-number"
              x="30"
              y="9"
              textAnchor="middle"
              fontFamily="'JetBrains Mono', monospace"
              fontSize="9.5"
              fontWeight="800"
              stroke="#050507"
              strokeWidth="2.4"
              strokeLinejoin="round"
              paintOrder="stroke fill"
              fill={isCriticalLow ? '#FF9A8B' : '#FFFDF5'}
            >
              {unit.hp.toLocaleString()}
            </text>
          </svg>
        </div>
      )}
    </div>
  );
});
