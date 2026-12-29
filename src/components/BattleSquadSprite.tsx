import React, { useEffect, useRef } from 'react';
import { BattleUnit, FormationId } from '../types/game';
import { FORMATIONS, HERO_TEMPLATES } from '../data/gameData';

export interface TokenTerrainSummary {
  atkModPct: number;
  moveCost: number;
  terrainName: string;
}

export type BannerColorKey = 'GREEN' | 'RED' | 'NAVY' | 'PURPLE' | 'GOLD';

interface BannerTheme {
  key: BannerColorKey;
  dark: string;
  main: string;
  light: string;
  trim: string;
  text: string;
  crest: string;
}

const BANNER_THEMES: Record<BannerColorKey, BannerTheme> = {
  GREEN: {
    key: 'GREEN',
    dark: '#0E4223',
    main: '#1E7A42',
    light: '#44B56C',
    trim: '#9EEAB8',
    text: '#F2FFF6',
    crest: '蜀',
  },
  RED: {
    key: 'RED',
    dark: '#5C110E',
    main: '#B3241E',
    light: '#E34E42',
    trim: '#FFB4A6',
    text: '#FFF4F2',
    crest: '吳',
  },
  NAVY: {
    key: 'NAVY',
    dark: '#0E244D',
    main: '#1D4691',
    light: '#4A7BD4',
    trim: '#A8CBFF',
    text: '#F2F7FF',
    crest: '魏',
  },
  PURPLE: {
    key: 'PURPLE',
    dark: '#311047',
    main: '#662491',
    light: '#9D4ED4',
    trim: '#E3B8FF',
    text: '#FAF2FF',
    crest: '覇',
  },
  GOLD: {
    key: 'GOLD',
    dark: '#5C3905',
    main: '#BA7E12',
    light: '#EBBE44',
    trim: '#FFF0A6',
    text: '#2E1A02',
    crest: '將',
  },
};

/**
 * Resolves the prominent vertical war banner color scheme by faction & general lineage:
 * Green (촉/목), Red (오/적군 기본), Navy (위/수), Purple (여포·원소·동탁·정예), Gold (전설·보스·황건·명장).
 */
export function resolveUnitBannerTheme(unit: BattleUnit): BannerTheme {
  const hero = HERO_TEMPLATES[unit.heroId];
  const faction = hero?.faction;
  const rawName = unit.name || '';

  let key: BannerColorKey;
  let crest: string | null = null;

  if (unit.isBoss || unit.era === 'ANCIENT_LEGEND' || unit.legendAwakened) {
    key = 'GOLD';
    crest = unit.isBoss ? '王' : '神';
  } else if (unit.heroId.includes('lubu') || unit.heroId.includes('lvlingqi') || rawName.includes('여포') || rawName.includes('여령기')) {
    key = 'PURPLE';
    crest = '呂';
  } else if (rawName.includes('위나라') || faction === 'WEI') {
    key = 'NAVY';
    crest = '魏';
  } else if (rawName.includes('강동') || rawName.includes('오나라') || faction === 'WU') {
    key = 'RED';
    crest = '吳';
  } else if (rawName.includes('촉한') || rawName.includes('익주') || faction === 'SHU') {
    key = 'GREEN';
    crest = '蜀';
  } else if (rawName.includes('황건') || rawName.includes('원술') || rawName.includes('공손')) {
    key = 'GOLD';
    crest = '黃';
  } else if (rawName.includes('서량') || rawName.includes('원소') || rawName.includes('동탁') || rawName.includes('정예')) {
    key = unit.team === 'ENEMY' ? 'PURPLE' : 'GOLD';
    crest = rawName.includes('서량') ? '涼' : rawName.includes('원소') ? '袁' : rawName.includes('동탁') ? '董' : '精';
  } else if (faction === 'WARLORD') {
    key = unit.team === 'ALLY' ? (unit.element === 'WOOD' ? 'GREEN' : 'GOLD') : 'PURPLE';
    crest = '帥';
  } else if (unit.team === 'ALLY') {
    key = unit.element === 'FIRE' ? 'RED' : unit.element === 'WOOD' ? 'GREEN' : unit.element === 'EARTH' ? 'GOLD' : 'NAVY';
  } else {
    // Distinct enemy banner hues (Crimson / Purple / Navy / Gold) so dense enemy squads stand out cleanly
    const mod = (unit.heroId.length + rawName.length) % 4;
    key = mod === 0 ? 'RED' : mod === 1 ? 'PURPLE' : mod === 2 ? 'NAVY' : 'GOLD';
  }

  const base = BANNER_THEMES[key];
  const shortLabel = formatBattleShortUnitLabel(unit);
  const firstChar = shortLabel.replace(/^★/, '').trim().charAt(0);
  return {
    ...base,
    crest: crest ?? (firstChar || base.crest),
  };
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

  // Subtle fabric vertical fold sheen down left edge
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.moveTo(leftX + 1.4, barY + 1.8);
  ctx.lineTo(leftX + 4.2, barY + 1.8);
  ctx.lineTo(leftX + 4.2 + sway * 0.4, botY - 3.6);
  ctx.lineTo(leftX + 1.4 + sway * 0.4, botY - 2.8);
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
 * Renders (and caches) a 2× supersampled (128×136 physical px → 64×68 logical px)
 * painterly soldier-cluster squad with ONE prominent tall vertical war banner behind center-back.
 */
function getOrCreateSquadCanvas(params: {
  isAlly: boolean;
  isLeader: boolean;
  isFullSquad: boolean;
  waveFrame: number;
  isSelected: boolean;
  variantSeed: number;
  banner: BannerTheme;
}): HTMLCanvasElement {
  const { isAlly, isLeader, isFullSquad, waveFrame, isSelected, variantSeed, banner } = params;
  const key = `v3_${isAlly ? 'A' : 'E'}_${isLeader ? 'L' : 'S'}_${isFullSquad ? '12' : '9'}_${waveFrame}_${isSelected ? '1' : '0'}_${variantSeed}_${banner.key}_${banner.crest}`;
  const cached = squadSpriteCache.get(key);
  if (cached) return cached;

  const logicalW = 64;
  const logicalH = 68;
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

  // Shift soldier formation down by +8px so the tall vertical banner fits cleanly overhead with zero clipping
  ctx.translate(0, 8);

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

  // Subtle selection or leader ground halo
  if (isSelected) {
    ctx.fillStyle = 'rgba(94, 234, 212, 0.16)';
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(32, 48.2, 25.5, 8.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (isLeader) {
    ctx.strokeStyle = 'rgba(245, 206, 98, 0.58)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(32, 48.2, 24.5, 8.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // ONE large prominent tall vertical war banner standing right behind the center-back of every squad
  drawLargeVerticalBanner(ctx, 32, 40, banner, isLeader && banner.key === 'GOLD', waveFrame);

  // Painterly staggered rows back-to-front with organic micro-offsets
  const startX = cols === 4 ? 14.5 : 18.5;
  const stepX = cols === 4 ? 11.6 : 13.5;
  const startY = 39;
  const stepY = 6.7;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const stagger = r % 2 === 1 ? 1.4 : -1.2;
      const jitter = soldierOffset(variantSeed, r, c);
      const sx = startX + c * stepX + stagger + jitter.dx;
      const sy = startY + r * stepY + jitter.dy;
      const isUnitLeader = isLeader && r === 1 && c === Math.floor(cols / 2);
      const showSmallFlag = !isLeader && r === 0 && c === (isAlly ? 0 : cols - 1);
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
  suppressOverlayLabel?: boolean;
}

/**
 * Remastered 2× supersampled painterly Three Kingdoms soldier-cluster unit sprite.
 * - ONE prominent tall vertical war banner behind center-back (Green / Red / Navy / Purple / Gold).
 * - Organic 9 (3×3) or 12 (3×4) soldier arrays with strong elliptical ground contact shadows.
 * - Shortened max 4–5 char label & troop count (or delegated to BattleView's topmost strokeText overlay).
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
  const [animPhase, setAnimPhase] = React.useState(0);

  const isAlly = unit.team === 'ALLY';
  const hpRatio = Math.max(0, Math.min(1, unit.hp / Math.max(1, unit.stats.maxHp)));
  const spRatio = Math.max(0, Math.min(1, unit.sp / Math.max(1, unit.stats.maxSp || 100)));
  const isLeader = Boolean(unit.isBoss || isAlly || unit.era === 'ANCIENT_LEGEND' || unit.legendAwakened);
  const isFullSquad = isLeader || hpRatio > 0.55;
  const banner = React.useMemo(() => resolveUnitBannerTheme(unit), [unit.heroId, unit.name, unit.team, unit.element, unit.isBoss, unit.era, unit.legendAwakened]);
  const shortLabel = React.useMemo(() => formatBattleShortUnitLabel(unit), [unit.name, unit.isBoss]);
  const variantSeed = React.useMemo(() => {
    let h = 0;
    for (let i = 0; i < unit.uid.length; i++) {
      h = (h * 31 + unit.uid.charCodeAt(i)) % 997;
    }
    return h % 6;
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
      banner,
    });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(spr, 0, 0, c.width, c.height);
  }, [isAlly, isLeader, isFullSquad, waveFrame, isSelected, variantSeed, banner]);

  const formName = FORMATIONS[formationId]?.name ?? '';
  const displayW = isVeryDenseBoard ? 44 : isDenseBoard ? 54 : 64;
  const displayH = isVeryDenseBoard ? 47 : isDenseBoard ? 57 : 68;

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
      {/* 2× supersampled painterly soldier cluster with tall vertical war banner */}
      <div
        className="relative flex items-center justify-center shrink-0 transition-transform duration-500 ease-in-out"
        style={{
          width: displayW,
          height: displayH,
          marginBottom: suppressOverlayLabel ? 2 : -9,
          transform: breathOffsetPx !== 0 ? `translateY(${breathOffsetPx}px)` : undefined,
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
        {isAttackable && (
          <span
            className="absolute top-0 left-1/2 -translate-x-1/2 z-[28] px-1 py-[0.5px] rounded-[2px] bg-[#991B1B]/95 border border-[#FCA5A5] text-[8px] font-black text-white leading-none shadow"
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
