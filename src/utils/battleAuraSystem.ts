// ============================================================================
// 군웅전 v4.0.0 — 전장 오라·진영명패·성씨기치·등급오브·수전·뷰포트 컬링 엔진
// - 오라 우선순위: 군주(황금) → 군사(하늘) → 통솔 95+(은백) → 무력 95+(빨강)
//                 → 지력 95+(초록) → 매력 95+(핑크)
// - 화면 안(뷰포트 내)에 보이는 부대만 오라를 발현시켜 시각 명료도와 성능을 동시 확보합니다.
// - 설정에서 오라 ON/OFF를 영구 저장합니다.
// ============================================================================

import { HERO_TEMPLATES } from '../data/gameData';
import { BattleUnit, Faction, TerrainType } from '../types/game';

export const AURA_SYSTEM_STORAGE_KEY = 'gunungjeon_aura_enabled';
export const MINIMAP_STORAGE_KEY = 'gunungjeon_minimap_enabled';
export const UNIT_BANNER_HUD_STORAGE_KEY = 'gunungjeon_unit_hud_v2';

export type BattleAuraTierId =
  | 'MONARCH'
  | 'STRATEGIST'
  | 'LEADERSHIP_95'
  | 'MIGHT_95'
  | 'INTEL_95'
  | 'CHARM_95';

export interface BattleAuraDef {
  id: BattleAuraTierId;
  priority: number; // 1 = highest (MONARCH), 6 = lowest (CHARM_95)
  label: string;
  shortLabel: string;
  colorName: string;
  primaryHex: string;
  glowHex: string;
  streakHex: string;
  borderHex: string;
  textHex: string;
  conditionText: string;
  threatNote: string;
}

export const BATTLE_AURA_DEFS: Record<BattleAuraTierId, BattleAuraDef> = {
  MONARCH: {
    id: 'MONARCH',
    priority: 1,
    label: '군주 오라',
    shortLabel: '군주',
    colorName: '황금색',
    primaryHex: '#FACC15',
    glowHex: 'rgba(250, 204, 21, 0.58)',
    streakHex: '#FEF08A',
    borderHex: '#F59E0B',
    textHex: '#FEF9C3',
    conditionText: '군주·제후·보스 총대장',
    threatNote: '아군 사기와 지휘 계통의 핵심 부대',
  },
  STRATEGIST: {
    id: 'STRATEGIST',
    priority: 2,
    label: '군사 오라',
    shortLabel: '군사',
    colorName: '하늘색',
    primaryHex: '#38BDF8',
    glowHex: 'rgba(56, 189, 248, 0.56)',
    streakHex: '#BAE6FD',
    borderHex: '#0EA5E9',
    textHex: '#E0F2FE',
    conditionText: '군사·책사 직위 또는 참모형 영웅',
    threatNote: '광역 계책·상태이상·지원 최우선 경계 대상',
  },
  LEADERSHIP_95: {
    id: 'LEADERSHIP_95',
    priority: 3,
    label: '통솔 95+ 오라',
    shortLabel: '통솔',
    colorName: '은백색',
    primaryHex: '#E2E8F0',
    glowHex: 'rgba(241, 245, 249, 0.56)',
    streakHex: '#FFFFFF',
    borderHex: '#CBD5E1',
    textHex: '#F8FAFC',
    conditionText: '통솔 95 이상',
    threatNote: '강인한 방진 유지력과 대부대 지휘력',
  },
  MIGHT_95: {
    id: 'MIGHT_95',
    priority: 4,
    label: '무력 95+ 오라',
    shortLabel: '무력',
    colorName: '빨간색',
    primaryHex: '#EF4444',
    glowHex: 'rgba(239, 68, 68, 0.58)',
    streakHex: '#FCA5A5',
    borderHex: '#DC2626',
    textHex: '#FEE2E2',
    conditionText: '무력 95 이상',
    threatNote: '일기토·치명 돌격·근접 폭딜 최우선 경계',
  },
  INTEL_95: {
    id: 'INTEL_95',
    priority: 5,
    label: '지력 95+ 오라',
    shortLabel: '지력',
    colorName: '초록색',
    primaryHex: '#22C55E',
    glowHex: 'rgba(34, 197, 94, 0.56)',
    streakHex: '#86EFAC',
    borderHex: '#16A34A',
    textHex: '#DCFCE7',
    conditionText: '지력 95 이상',
    threatNote: '화계·혼란·책략 저항이 탁월한 지략가',
  },
  CHARM_95: {
    id: 'CHARM_95',
    priority: 6,
    label: '매력 95+ 오라',
    shortLabel: '매력',
    colorName: '핑크색',
    primaryHex: '#F472B6',
    glowHex: 'rgba(244, 114, 182, 0.56)',
    streakHex: '#FBCFE8',
    borderHex: '#EC4899',
    textHex: '#FCE7F3',
    conditionText: '매력 95 이상',
    threatNote: '전장 사기 고양·회유·결속 시너지 발현',
  },
};

export const BATTLE_AURA_ORDER: readonly BattleAuraTierId[] = [
  'MONARCH',
  'STRATEGIST',
  'LEADERSHIP_95',
  'MIGHT_95',
  'INTEL_95',
  'CHARM_95',
];

const MONARCH_HERO_IDS = new Set<string>([
  'liubei',
  'caocao',
  'sunquan',
  'sunce',
  'yuanshao',
  'dongzhuo',
  'gongsunzan',
  'menghuo',
  'zhangjiao',
  'lubu',
  'liu_biao',
  'yuan_shu',
  'hanfu',
  'han_fu',
  'xiangyu',
  'suyeonhwa',
]);

const STRATEGIST_HERO_IDS = new Set<string>([
  'zhugeliang',
  'simayi',
  'zhouyu',
  'pangtong',
  'guojia',
  'guojia_young',
  'jiaxu',
  'xunyu',
  'luxun',
  'lusu',
  'fazheng',
  'chengong',
  'jiangwei',
  'tianfeng',
  'jushou',
  'wangyun',
  'huangyueying',
  'cheonmyeong_baekli',
  'cheonmyeong_seolcheonga',
]);

const CHARM_ICON_HERO_IDS = new Set<string>([
  'diaochan',
  'zhenji',
  'daqiao',
  'xiaoqiao',
  'sunshangxiang',
  'guanyinping',
  'wangyuanji',
  'zhangxingcai',
  'lvlingqi',
  'liubei',
  'xuesolan',
  'suyeonhwa',
  'cheongju',
  'geonhui',
]);

const MONARCH_NAME_KEYWORDS = ['군주', '왕', '대왕', '황제', '주', '패왕', '천자', '한복', '유비', '조조', '손권', '원소', '동탁', '맹획', '장각'];
const STRATEGIST_NAME_KEYWORDS = ['군사', '책사', '제갈량', '방통', '사마의', '주유', '곽가', '순욱', '가후', '법정', '육손', '진궁', '노숙'];
const CHARM_NAME_KEYWORDS = ['초선', '견희', '대교', '소교', '상향', '여령기', '왕원희', '장성채', '축융', '화만', '신헌영'];

export interface EstimatedUnitCoreAttributes {
  leadership: number;
  might: number;
  intel: number;
  charm: number;
  isMonarch: boolean;
  isStrategist: boolean;
}

/**
 * Estimates classical Three Kingdoms 4-stat profile (통솔/무력/지력/매력) and
 * Monarch/Strategist role from a BattleUnit so both ally heroes and scenario
 * enemies reliably receive accurate aura tiers.
 */
export function estimateUnitAuraProfile(unit: BattleUnit): EstimatedUnitCoreAttributes {
  const tpl = HERO_TEMPLATES[unit.heroId];
  const baseLdr = unit.ldr ?? tpl?.baseStats?.ldr ?? Math.round(unit.stats.def * 0.85 + 32);
  const baseStr = unit.str ?? tpl?.baseStats?.str ?? Math.round(unit.stats.atk * 0.72 + 28);
  const baseInt = unit.int ?? tpl?.baseStats?.int ?? Math.round((unit.stats.mag ?? unit.stats.atk) * 0.78 + 26);

  const tierNum = unit.promotionTier ?? 0;
  const promotionBonus =
    tierNum >= 4
      ? 16
      : tierNum === 3
      ? 12
      : tierNum === 2
      ? 8
      : tierNum === 1
      ? 4
      : 0;
  const levelBonus = Math.min(18, Math.floor(Math.max(0, unit.level - 1) * 0.7));
  const bossBonus = unit.isBoss ? 10 : 0;

  const leadership = Math.min(125, Math.round(baseLdr + promotionBonus * 0.75 + levelBonus * 0.7 + bossBonus));
  const might = Math.min(125, Math.round(baseStr + promotionBonus * 0.75 + levelBonus * 0.7 + (unit.troopClass === 'heavy_cavalry' || unit.troopClass === 'halberdier' ? 5 : 0)));
  const intel = Math.min(125, Math.round(baseInt + promotionBonus * 0.75 + levelBonus * 0.7 + (unit.troopClass === 'strategist' ? 8 : 0)));

  const isCharmHero =
    CHARM_ICON_HERO_IDS.has(unit.heroId) ||
    CHARM_NAME_KEYWORDS.some((kw) => unit.name.includes(kw));
  const rawCharm =
    (isCharmHero ? 94 : 68) +
    Math.round(Math.min(20, (unit.affection ?? 0) * 0.2)) +
    Math.round(promotionBonus * 0.5) +
    Math.round(levelBonus * 0.5);
  const charm = Math.min(125, rawCharm);

  const isMonarch = Boolean(
    unit.isBoss ||
      MONARCH_HERO_IDS.has(unit.heroId) ||
      MONARCH_NAME_KEYWORDS.some((kw) => unit.name.includes(kw)) ||
      (unit.title && (unit.title.includes('군주') || unit.title.includes('황제') || unit.title.includes('주공') || unit.title.includes('패왕')))
  );

  const isStrategist = Boolean(
    STRATEGIST_HERO_IDS.has(unit.heroId) ||
      (unit.title && (unit.title.includes('군사') || unit.title.includes('책사') || unit.title.includes('참모'))) ||
      STRATEGIST_NAME_KEYWORDS.some((kw) => unit.name.includes(kw))
  );

  return { leadership, might, intel, charm, isMonarch, isStrategist };
}

/**
 * Resolves a unit's Aura tier using exact Screenshot 1 priority:
 * 군주(황금) → 군사(하늘) → 통솔 95+(은백) → 무력 95+(빨강) → 지력 95+(초록) → 매력 95+(핑크)
 */
export function resolveUnitBattleAura(unit: BattleUnit): BattleAuraDef | null {
  if (!unit || unit.hp <= 0) return null;
  const profile = estimateUnitAuraProfile(unit);

  if (profile.isMonarch) return BATTLE_AURA_DEFS.MONARCH;
  if (profile.isStrategist) return BATTLE_AURA_DEFS.STRATEGIST;
  if (profile.leadership >= 95) return BATTLE_AURA_DEFS.LEADERSHIP_95;
  if (profile.might >= 95) return BATTLE_AURA_DEFS.MIGHT_95;
  if (profile.intel >= 95) return BATTLE_AURA_DEFS.INTEL_95;
  if (profile.charm >= 95) return BATTLE_AURA_DEFS.CHARM_95;

  return null;
}

/**
 * Computes circular rank medallion number (1~10) matching Screenshots 2, 3, 7.
 */
export function computeUnitRankOrb(unit: BattleUnit): number {
  if (unit.isBoss) return 10;
  if (unit.legendAwakened || unit.era === 'ANCIENT_LEGEND') return 9;
  const tierNum = unit.promotionTier ?? 0;
  const tierRank =
    tierNum >= 4
      ? 9
      : tierNum === 3
      ? 7
      : tierNum === 2
      ? 5
      : tierNum === 1
      ? 3
      : 1;
  const lvRank = Math.min(10, Math.max(1, Math.floor(unit.level / 4) + 1));
  return Math.min(10, Math.max(tierRank, lvRank));
}

/**
 * Extracts crisp single-character clan/unit crest for fluttering banners
 * (matches Screenshots 3 & 7: 맹, 축, 독, 올, 대, 반, 신, 저, 순, 장, 한).
 */
export function resolveClanBannerChar(unit: BattleUnit): string {
  const name = (unit.name || '').trim();
  if (!name) return unit.team === 'ALLY' ? '군' : '적';
  const stripped = name.replace(/^(보스|장군|대장|선봉|정예|친위)\s*/g, '').trim();
  if (!stripped) return name.charAt(0);
  if (stripped.startsWith('제갈')) return '갈';
  if (stripped.startsWith('사마')) return '사';
  if (stripped.startsWith('하후')) return '하';
  if (stripped.startsWith('공손')) return '공';
  if (stripped.startsWith('태사')) return '태';
  if (stripped.startsWith('황충')) return '황';
  if (stripped.startsWith('장합')) return '합';
  return stripped.charAt(0);
}

export interface FactionNameplateTheme {
  headerBg: string;
  headerBorder: string;
  nameText: string;
  cardBg: string;
  hpBarGradient: string;
  bannerFill: string;
  bannerBorder: string;
}

/**
 * Resolves Three Kingdoms faction-tinted nameplate theme (Screenshots 2, 3, 7).
 */
const THEME_ALLY_SHU: FactionNameplateTheme = {
  headerBg: 'linear-gradient(180deg, #1E7E53 0%, #0F4B30 100%)',
  headerBorder: '#6EE7B7',
  nameText: '#ECFDF5',
  cardBg: 'rgba(10, 26, 19, 0.9)',
  hpBarGradient: 'linear-gradient(90deg, #10B981, #6EE7B7)',
  bannerFill: '#14532D',
  bannerBorder: '#86EFAC',
};

const THEME_ALLY_DEFAULT: FactionNameplateTheme = {
  headerBg: 'linear-gradient(180deg, #2563EB 0%, #1E3A8A 100%)',
  headerBorder: '#7DD3FC',
  nameText: '#EFF6FF',
  cardBg: 'rgba(12, 20, 42, 0.9)',
  hpBarGradient: 'linear-gradient(90deg, #2563EB, #38BDF8)',
  bannerFill: '#1D4ED8',
  bannerBorder: '#BAE6FD',
};

const THEME_ENEMY_BOSS: FactionNameplateTheme = {
  headerBg: 'linear-gradient(180deg, #B45309 0%, #78350F 100%)',
  headerBorder: '#FACC15',
  nameText: '#FEF9C3',
  cardBg: 'rgba(38, 22, 10, 0.92)',
  hpBarGradient: 'linear-gradient(90deg, #DC2626, #FACC15)',
  bannerFill: '#B45309',
  bannerBorder: '#FDE047',
};

const THEME_ENEMY_OCHRE: FactionNameplateTheme = {
  headerBg: 'linear-gradient(180deg, #A16207 0%, #713F12 100%)',
  headerBorder: '#F59E0B',
  nameText: '#FEF3C7',
  cardBg: 'rgba(36, 25, 11, 0.9)',
  hpBarGradient: 'linear-gradient(90deg, #D97706, #FBBF24)',
  bannerFill: '#92400E',
  bannerBorder: '#FCD34D',
};

const THEME_ENEMY_CRIMSON: FactionNameplateTheme = {
  headerBg: 'linear-gradient(180deg, #B91C1C 0%, #7F1D1D 100%)',
  headerBorder: '#F87171',
  nameText: '#FEE2E2',
  cardBg: 'rgba(38, 12, 12, 0.9)',
  hpBarGradient: 'linear-gradient(90deg, #B91C1C, #F87171)',
  bannerFill: '#991B1B',
  bannerBorder: '#FDE68A',
};

export function resolveFactionNameplateTheme(
  unit: BattleUnit,
  faction?: Faction
): FactionNameplateTheme {
  if (unit.team === 'ALLY') {
    return faction === 'SHU' ? THEME_ALLY_SHU : THEME_ALLY_DEFAULT;
  }

  // Enemies: Boss -> golden-amber, Namman/Warlord/Yellow -> warm ochre, regular -> crimson
  if (unit.isBoss) return THEME_ENEMY_BOSS;

  if (
    unit.name.includes('원') ||
    unit.name.includes('한복') ||
    unit.name.includes('저수') ||
    unit.name.includes('장합') ||
    unit.name.includes('순심') ||
    unit.name.includes('신') ||
    unit.name.includes('반봉') ||
    unit.element === 'EARTH' ||
    unit.element === 'METAL'
  ) {
    return THEME_ENEMY_OCHRE;
  }

  return THEME_ENEMY_CRIMSON;
}

/**
 * Determines if a unit should render as a warship/turtle ship sprite (Screenshot 4).
 */
export function isUnitNavalVisual(unit: BattleUnit, terrain: TerrainType): boolean {
  if (terrain !== 'RIVER') return false;
  return true;
}

export function isTurtleShipUnit(unit: BattleUnit): boolean {
  return Boolean(
    unit.jinhaeChangryongUpgraded ||
      unit.isBoss ||
      unit.heroId === 'zhouyu' ||
      unit.heroId === 'ganning' ||
      unit.heroId === 'sunquan' ||
      unit.equippedShipTemplateId?.includes('turtle') ||
      unit.equippedShipTemplateId?.includes('lou_chuan') ||
      unit.equippedShipTemplateId?.includes('changryong')
  );
}

/**
 * Determines floating tactical downward chevron arrow color (Screenshot 5).
 */
export type TacticalChevronTone = 'NONE' | 'ACTIVE_ALLY' | 'BUFFED' | 'DEBUFFED' | 'DANGER_TARGET';

export function resolveUnitTacticalChevron(
  unit: BattleUnit,
  isSelected: boolean,
  isAttackable: boolean
): TacticalChevronTone {
  if (isAttackable && unit.team === 'ENEMY') return 'DANGER_TARGET';
  if (isSelected && unit.team === 'ALLY') return 'ACTIVE_ALLY';
  const hasNeg = unit.statuses.some((s) =>
    s.type === 'BURN' || s.type === 'CONFUSION' || s.type === 'STUN' || s.type === 'ROUT' || s.type === 'SLOW' || s.type === 'MORALE_DOWN'
  );
  if (hasNeg) return 'DEBUFFED';
  const hasPos = unit.statuses.some((s) =>
    s.type === 'ATK_UP' || s.type === 'DEF_UP' || s.type === 'SHIELD'
  );
  if (hasPos) return 'BUFFED';
  return 'NONE';
}

export function shouldShowVortexRing(unit: BattleUnit, terrain: TerrainType): boolean {
  if (unit.hp <= 0) return false;
  if (terrain === 'RIVER' && (unit.element === 'WATER' || unit.isBoss)) return true;
  return unit.statuses.some((s) => s.type === 'SHIELD' || s.type === 'DEF_UP' || s.type === 'CONFUSION');
}

export interface ViewportCullingInput {
  tileX: number;
  tileY: number;
  cols: number;
  rows: number;
  layoutW: number;
  layoutH: number;
  viewportW: number;
  viewportH: number;
  panX: number;
  panY: number;
  renderScale: number;
  paddingPx?: number;
}

/**
 * Screenshot 1 rule: "모니터 화면 안 부대만 오라가 발현 됩니다."
 * Checks if a grid tile is currently visible within the zoomed/panned battlefield viewport.
 */
export function isTileVisibleInViewport(input: ViewportCullingInput): boolean {
  const {
    tileX,
    tileY,
    cols,
    rows,
    layoutW,
    layoutH,
    viewportW,
    viewportH,
    panX,
    panY,
    renderScale,
    paddingPx = 12,
  } = input;

  if (cols <= 0 || rows <= 0 || layoutW <= 0 || layoutH <= 0 || viewportW <= 0 || viewportH <= 0) {
    return true;
  }

  const cellW = layoutW / cols;
  const cellH = layoutH / rows;
  const screenLeft = tileX * cellW * renderScale + panX;
  const screenTop = tileY * cellH * renderScale + panY;
  const screenRight = (tileX + 1) * cellW * renderScale + panX;
  const screenBottom = (tileY + 1) * cellH * renderScale + panY;

  return (
    screenRight >= -paddingPx &&
    screenLeft <= viewportW + paddingPx &&
    screenBottom >= -paddingPx &&
    screenTop <= viewportH + paddingPx
  );
}

/**
 * Computes live aura distribution counts across alive battlefield units.
 */
export function countBattlefieldAuras(units: BattleUnit[]): Record<BattleAuraTierId, number> {
  const counts: Record<BattleAuraTierId, number> = {
    MONARCH: 0,
    STRATEGIST: 0,
    LEADERSHIP_95: 0,
    MIGHT_95: 0,
    INTEL_95: 0,
    CHARM_95: 0,
  };
  for (const u of units) {
    if (u.hp <= 0) continue;
    const aura = resolveUnitBattleAura(u);
    if (aura) counts[aura.id] += 1;
  }
  return counts;
}

/**
 * Reads/writes boolean visual settings safely to localStorage.
 */
export function readBattleBooleanSetting(key: string, defaultValue: boolean): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaultValue;
    const raw = window.localStorage.getItem(key);
    if (raw === null) return defaultValue;
    return raw === 'true' || raw === '1';
  } catch {
    return defaultValue;
  }
}

export function writeBattleBooleanSetting(key: string, value: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, value ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export interface HeroGradePatchMeta {
  id: 'BASIC' | 'B_JADE' | 'A_COBALT' | 'S_VERMILION' | 'LEGEND_GOLD' | 'BOSS_IMPERIAL';
  gradeLabel: string;
  patchTitle: string;
  fabricSwatchA: string;
  fabricSwatchB: string;
  fabricSwatchC: string;
  stitchColor: string;
  borderColor: string;
  badgeBg: string;
  badgeText: string;
  glowColor: string;
  bonusAtkPct: number;
  bonusDefPct: number;
  bonusMagPct: number;
  bonusCritPct: number;
  bonusEvadePct: number;
  isHighTierShimmer: boolean;
}

/**
 * Resolves intricate quilt patchwork textile styling and hero-grade stat bonus
 * modifiers for the selected hero dossier card and selected battlefield unit.
 */
export function resolveHeroGradePatchMeta(unit: BattleUnit): HeroGradePatchMeta {
  if (unit.isBoss) {
    return {
      id: 'BOSS_IMPERIAL',
      gradeLabel: '주장',
      patchTitle: '제왕 용포 · 주장',
      fabricSwatchA: '#3B1910',
      fabricSwatchB: '#2A1D0E',
      fabricSwatchC: '#421218',
      stitchColor: '#FDE047',
      borderColor: '#FACC15',
      badgeBg: 'linear-gradient(135deg, #92400E 0%, #7F1D1D 100%)',
      badgeText: '#FEF9C3',
      glowColor: 'rgba(250, 204, 21, 0.42)',
      bonusAtkPct: 26,
      bonusDefPct: 22,
      bonusMagPct: 20,
      bonusCritPct: 12,
      bonusEvadePct: 6,
      isHighTierShimmer: true,
    };
  }

  const tier = unit.promotionTier ?? 0;
  if (tier >= 4 || unit.legendAwakened || unit.era === 'ANCIENT_LEGEND') {
    return {
      id: 'LEGEND_GOLD',
      gradeLabel: '전설',
      patchTitle: '황금 어포 · 전설',
      fabricSwatchA: '#352611',
      fabricSwatchB: '#2D1A14',
      fabricSwatchC: '#1F2418',
      stitchColor: '#FCD34D',
      borderColor: '#EAB308',
      badgeBg: 'linear-gradient(135deg, #B45309 0%, #92400E 100%)',
      badgeText: '#FEF3C7',
      glowColor: 'rgba(234, 179, 8, 0.36)',
      bonusAtkPct: 22,
      bonusDefPct: 18,
      bonusMagPct: 18,
      bonusCritPct: 11,
      bonusEvadePct: 5,
      isHighTierShimmer: true,
    };
  }

  if (tier === 3) {
    return {
      id: 'S_VERMILION',
      gradeLabel: 'S급',
      patchTitle: '주홍 수라 · S급',
      fabricSwatchA: '#351817',
      fabricSwatchB: '#251D17',
      fabricSwatchC: '#2E1620',
      stitchColor: '#FDA4AF',
      borderColor: '#E05A47',
      badgeBg: 'linear-gradient(135deg, #9F1239 0%, #7C2D12 100%)',
      badgeText: '#FFE4E6',
      glowColor: 'rgba(224, 90, 71, 0.32)',
      bonusAtkPct: 14,
      bonusDefPct: 12,
      bonusMagPct: 12,
      bonusCritPct: 7,
      bonusEvadePct: 3,
      isHighTierShimmer: true,
    };
  }

  if (tier === 2) {
    return {
      id: 'A_COBALT',
      gradeLabel: 'A급',
      patchTitle: '청람 비단 · A급',
      fabricSwatchA: '#162133',
      fabricSwatchB: '#1E212B',
      fabricSwatchC: '#17272A',
      stitchColor: '#7DD3FC',
      borderColor: '#38BDF8',
      badgeBg: 'linear-gradient(135deg, #1E3A8A 0%, #155E75 100%)',
      badgeText: '#E0F2FE',
      glowColor: 'rgba(56, 189, 248, 0.28)',
      bonusAtkPct: 8,
      bonusDefPct: 8,
      bonusMagPct: 7,
      bonusCritPct: 4,
      bonusEvadePct: 2,
      isHighTierShimmer: false,
    };
  }

  if (tier === 1) {
    return {
      id: 'B_JADE',
      gradeLabel: 'B급',
      patchTitle: '비취 누비 · B급',
      fabricSwatchA: '#15271F',
      fabricSwatchB: '#20211A',
      fabricSwatchC: '#192421',
      stitchColor: '#86EFAC',
      borderColor: '#34D399',
      badgeBg: 'linear-gradient(135deg, #166534 0%, #0F766E 100%)',
      badgeText: '#DCFCE7',
      glowColor: 'rgba(52, 211, 153, 0.24)',
      bonusAtkPct: 4,
      bonusDefPct: 4,
      bonusMagPct: 3,
      bonusCritPct: 2,
      bonusEvadePct: 1,
      isHighTierShimmer: false,
    };
  }

  return {
    id: 'BASIC',
    gradeLabel: 'C급',
    patchTitle: '삼베 누비 · 기본',
    fabricSwatchA: '#221C15',
    fabricSwatchB: '#1C1B17',
    fabricSwatchC: '#251F17',
    stitchColor: '#CBB896',
    borderColor: '#9C845C',
    badgeBg: 'linear-gradient(135deg, #4B3E2A 0%, #31281D 100%)',
    badgeText: '#F3E8D3',
    glowColor: 'rgba(156, 132, 92, 0.2)',
    bonusAtkPct: 0,
    bonusDefPct: 0,
    bonusMagPct: 0,
    bonusCritPct: 0,
    bonusEvadePct: 0,
    isHighTierShimmer: false,
  };
}

export interface HeroGradeBonusStats {
  atkDelta: number;
  defDelta: number;
  magDelta: number;
  critDelta: number;
  evadeDelta: number;
  hasBonus: boolean;
}

export function computeHeroGradeBonusStats(
  unit: BattleUnit,
  meta: HeroGradePatchMeta
): HeroGradeBonusStats {
  const atkDelta = Math.round((unit.stats.atk * meta.bonusAtkPct) / 100);
  const defDelta = Math.round((unit.stats.def * meta.bonusDefPct) / 100);
  const magDelta = Math.round((unit.stats.mag * meta.bonusMagPct) / 100);
  const critDelta = meta.bonusCritPct;
  const evadeDelta = meta.bonusEvadePct;
  return {
    atkDelta,
    defDelta,
    magDelta,
    critDelta,
    evadeDelta,
    hasBonus: atkDelta > 0 || defDelta > 0 || magDelta > 0 || critDelta > 0 || evadeDelta > 0,
  };
}

