import {
  CASTLE_BUILDINGS,
  COLLECTIONS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  ITEM_TEMPLATES,
  MASTER_FEATURES,
  MILITARY_BOOKS,
  SKILLS,
  SPECIAL_TROOPS,
  TERRAIN_INFO,
  TROOP_CLASSES,
  WEATHER_INFO,
  makePairKey,
} from '../data/gameData';
import {
  BattleUnit,
  BondState,
  BuildingId,
  CollectionDef,
  CoreStats,
  DerivedStats,
  ElementType,
  FormationId,
  GlobalCastleBuffs,
  HeroInstance,
  HeroPromotionTier,
  InventoryItem,
  MasterFeatureDef,
  MilitaryBookGrade,
  SkillDef,
  SkillGachaPullResult,
  SkillGrade,
  TerrainType,
  TroopClassId,
  TroopFamily,
  WeatherType,
} from '../types/game';

export const MAX_VARIANT_LEVEL = 10;
export const MAX_ELEMENT_LEVEL = 5;
export const MAX_FORMATION_LEVEL = 5;
export const MAX_SKILL_LEVEL = 5;
export const MAX_SPECIAL_TROOP_LEVEL = 5;
export const MAX_BOOK_LEVEL = 5;
export const AFFECTION_MAX = 100;
export const BOOK_EXP_PER_GAIN = 10000;
export const MILITARY_BOOK_GRADE_BY_DIFFICULTY: Record<1 | 2 | 3 | 4 | 5, MilitaryBookGrade> = {
  1: 'LOW',
  2: 'MID',
  3: 'HIGH',
  4: 'LEGEND',
  5: 'LEGEND',
};
export const BASE_CRIT_CAP = 40;
export const STARTING_PROMOTION_TIER: HeroPromotionTier = 0; // 무조건 C등급부터 시작
export const ZHAOYUN_MASTER_MAX_GRADE = 5;
export const MASTER_MAX_GRADE = 5;
export const BASE_MASTER_FEATURE_CAP = 10;
export const MAX_MASTER_FEATURE_CAP = 20;

export interface ZhaoyunMasterTierDef {
  grade: number;
  title: string;
  requiredLevel: number;
  goldCost: number;
  sealCost: number;
  coreBonus: number;
  atkPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  critCapBonus: number;
  spPerTurn: number;
  moveBonus: number;
  defPiercePct: number;
  summary: string;
}

export const ZHAOYUN_MASTER_TIERS: ZhaoyunMasterTierDef[] = [
  {
    grade: 0,
    title: '미달성',
    requiredLevel: 1,
    goldCost: 0,
    sealCost: 0,
    coreBonus: 0,
    atkPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critCapBonus: 0,
    spPerTurn: 0,
    moveBonus: 0,
    defPiercePct: 0,
    summary: '조운 전용 명장 체계를 개방하기 전 단계입니다.',
  },
  {
    grade: 1,
    title: '명장 Ⅰ · 상산 백마',
    requiredLevel: 1,
    goldCost: 300,
    sealCost: 2,
    coreBonus: 2,
    atkPct: 6,
    defPct: 4,
    hpPct: 0,
    critBonus: 3,
    critCapBonus: 0,
    spPerTurn: 0,
    moveBonus: 0,
    defPiercePct: 0,
    summary: '전 능력치 +2 · 공격 +6% · 방어 +4% · 치명 +3%',
  },
  {
    grade: 2,
    title: '명장 Ⅱ · 장판파 호위',
    requiredLevel: 3,
    goldCost: 480,
    sealCost: 3,
    coreBonus: 4,
    atkPct: 12,
    defPct: 8,
    hpPct: 4,
    critBonus: 5,
    critCapBonus: 0,
    spPerTurn: 4,
    moveBonus: 0,
    defPiercePct: 0,
    summary: '전 능력치 +4 · 공 +12% · 방 +8% · 병력 +4% · 치명 +5% · 기력 +4/턴',
  },
  {
    grade: 3,
    title: '명장 Ⅲ · 단기구주',
    requiredLevel: 6,
    goldCost: 700,
    sealCost: 5,
    coreBonus: 7,
    atkPct: 18,
    defPct: 12,
    hpPct: 10,
    critBonus: 8,
    critCapBonus: 10,
    spPerTurn: 6,
    moveBonus: 0,
    defPiercePct: 0,
    summary: '전 능력치 +7 · 공 +18% · 방 +12% · 병력 +10% · 치명 +8%(상한+10%) · 기력 +6/턴',
  },
  {
    grade: 4,
    title: '명장 Ⅳ · 오호상장군',
    requiredLevel: 9,
    goldCost: 980,
    sealCost: 7,
    coreBonus: 10,
    atkPct: 26,
    defPct: 18,
    hpPct: 16,
    critBonus: 12,
    critCapBonus: 15,
    spPerTurn: 8,
    moveBonus: 1,
    defPiercePct: 15,
    summary: '전 능력치 +10 · 공 +26% · 방 +18% · 병력 +16% · 기동 +1 · 방어관통 15% · 치명상한 +15%',
  },
  {
    grade: 5,
    title: '명장 Ⅴ · 천하무쌍 백룡',
    requiredLevel: 12,
    goldCost: 1350,
    sealCost: 10,
    coreBonus: 15,
    atkPct: 36,
    defPct: 24,
    hpPct: 24,
    critBonus: 16,
    critCapBonus: 20,
    spPerTurn: 10,
    moveBonus: 1,
    defPiercePct: 25,
    summary: '전 능력치 +15 · 공 +36% · 방 +24% · 병력 +24% · 기동 +1 · 방어관통 25% · [상산 칠성신창] 해금',
  },
];

export function getZhaoyunMasterTierDef(grade = 0): ZhaoyunMasterTierDef {
  const idx = Math.max(0, Math.min(ZHAOYUN_MASTER_MAX_GRADE, Math.floor(grade)));
  return ZHAOYUN_MASTER_TIERS[idx];
}

export function getNextZhaoyunMasterTier(currentGrade = 0): ZhaoyunMasterTierDef | null {
  const next = Math.floor(currentGrade) + 1;
  if (next > ZHAOYUN_MASTER_MAX_GRADE) return null;
  return ZHAOYUN_MASTER_TIERS[next];
}

// === 전 장수 공용 명장 5단계 체계 & 20기능 시스템 ===
export const UNIVERSAL_MASTER_TIERS: ZhaoyunMasterTierDef[] = [
  {
    grade: 0,
    title: '수련 대기',
    requiredLevel: 1,
    goldCost: 0,
    sealCost: 0,
    coreBonus: 0,
    atkPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critCapBonus: 0,
    spPerTurn: 0,
    moveBonus: 0,
    defPiercePct: 0,
    summary: '명장 I등급 승격으로 공용 명장 등급과 20기능 슬롯을 개방하세요.',
  },
  {
    grade: 1,
    title: '명장 Ⅰ · 초야의 영웅',
    requiredLevel: 1,
    goldCost: 260,
    sealCost: 2,
    coreBonus: 2,
    atkPct: 5,
    defPct: 4,
    hpPct: 3,
    critBonus: 2,
    critCapBonus: 0,
    spPerTurn: 0,
    moveBonus: 0,
    defPiercePct: 0,
    summary: '전 능력치 +2 · 공/책 +5% · 방 +4% · 병력 +3% · 치명 +2% · 기능 슬롯 확장',
  },
  {
    grade: 2,
    title: '명장 Ⅱ · 일기당천',
    requiredLevel: 3,
    goldCost: 420,
    sealCost: 3,
    coreBonus: 4,
    atkPct: 10,
    defPct: 8,
    hpPct: 6,
    critBonus: 4,
    critCapBonus: 0,
    spPerTurn: 3,
    moveBonus: 0,
    defPiercePct: 0,
    summary: '전 능력치 +4 · 공/책 +10% · 방 +8% · 병력 +6% · 기력 +3/턴',
  },
  {
    grade: 3,
    title: '명장 Ⅲ · 진영의 기둥',
    requiredLevel: 6,
    goldCost: 640,
    sealCost: 5,
    coreBonus: 6,
    atkPct: 16,
    defPct: 12,
    hpPct: 10,
    critBonus: 7,
    critCapBonus: 8,
    spPerTurn: 5,
    moveBonus: 0,
    defPiercePct: 0,
    summary: '전 능력치 +6 · 공/책 +16% · 방 +12% · 병력 +10% · 치명상한 +8% · 기력 +5/턴',
  },
  {
    grade: 4,
    title: '명장 Ⅳ · 천하 명장',
    requiredLevel: 9,
    goldCost: 900,
    sealCost: 7,
    coreBonus: 9,
    atkPct: 22,
    defPct: 16,
    hpPct: 15,
    critBonus: 10,
    critCapBonus: 12,
    spPerTurn: 7,
    moveBonus: 1,
    defPiercePct: 12,
    summary: '전 능력치 +9 · 공/책 +22% · 방 +16% · 기동 +1 · 관통 12% · 치명상한 +12%',
  },
  {
    grade: 5,
    title: '명장 Ⅴ · 천하무쌍 풀만랩',
    requiredLevel: 12,
    goldCost: 1250,
    sealCost: 10,
    coreBonus: 13,
    atkPct: 30,
    defPct: 22,
    hpPct: 20,
    critBonus: 14,
    critCapBonus: 18,
    spPerTurn: 9,
    moveBonus: 1,
    defPiercePct: 20,
    summary: '전 능력치 +13 · 공/책 +30% · 방 +22% · 병력 +20% · 관통 20% · S★★ 등급과 결합 시 20기능 전체 개방!',
  },
];

export function getHeroMasterGrade(hero?: {
  id?: string;
  heroId?: string;
  masterGrade?: number;
  zhaoyunMasterGrade?: number;
  legendAwakened?: boolean;
} | null): number {
  if (!hero) return 0;
  const isZy = hero.id === 'zhaoyun' || hero.heroId === 'zhaoyun';
  if (typeof hero.masterGrade === 'number') {
    return Math.max(0, Math.min(MASTER_MAX_GRADE, Math.floor(hero.masterGrade)));
  }
  if (typeof hero.zhaoyunMasterGrade === 'number') {
    return Math.max(0, Math.min(MASTER_MAX_GRADE, Math.floor(hero.zhaoyunMasterGrade)));
  }
  if (isZy && hero.legendAwakened) return MASTER_MAX_GRADE;
  return 0;
}

export function getHeroMasterTierDef(heroId: string, grade = 0): ZhaoyunMasterTierDef {
  const idx = Math.max(0, Math.min(MASTER_MAX_GRADE, Math.floor(grade)));
  return heroId === 'zhaoyun' ? ZHAOYUN_MASTER_TIERS[idx] : UNIVERSAL_MASTER_TIERS[idx];
}

export function getNextHeroMasterTier(heroId: string, currentGrade = 0): ZhaoyunMasterTierDef | null {
  const next = Math.floor(currentGrade) + 1;
  if (next > MASTER_MAX_GRADE) return null;
  return heroId === 'zhaoyun' ? ZHAOYUN_MASTER_TIERS[next] : UNIVERSAL_MASTER_TIERS[next];
}

/**
 * 명장 기능 개방 가능 최대치:
 * - 기본/성장 구간에서는 최대 10개로 한정 (2 + 승급등급 + 명장등급, 상한 10)
 * - 최고 승급 등급(S★★ = 5) AND 명장 풀만랩(명장 V = 5) 동시 달성 시 최종 20개 기능 전부 오픈 가능!
 */
export function getHeroMasterFeatureCap(promotionTier: HeroPromotionTier, masterGrade: number): number {
  const safeTier = Math.max(0, Math.min(5, Math.floor(promotionTier || 0)));
  const safeMaster = Math.max(0, Math.min(MASTER_MAX_GRADE, Math.floor(masterGrade || 0)));
  if (safeTier >= 5 && safeMaster >= MASTER_MAX_GRADE) {
    return MAX_MASTER_FEATURE_CAP;
  }
  return Math.min(BASE_MASTER_FEATURE_CAP, 2 + safeTier + safeMaster);
}

export interface AggregatedMasterFeatureBonuses {
  allStats: number;
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  critCapBonus: number;
  evadeBonus: number;
  spPerTurn: number;
  startSp: number;
  defPiercePct: number;
  moveBonus: number;
}

export function getHeroMasterFeatureTotals(unlockedIds: string[] = []): AggregatedMasterFeatureBonuses {
  const acc: AggregatedMasterFeatureBonuses = {
    allStats: 0,
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critCapBonus: 0,
    evadeBonus: 0,
    spPerTurn: 0,
    startSp: 0,
    defPiercePct: 0,
    moveBonus: 0,
  };
  if (!unlockedIds || unlockedIds.length === 0) return acc;
  const idSet = new Set(unlockedIds);
  for (const feat of MASTER_FEATURES) {
    if (!idSet.has(feat.id)) continue;
    acc.allStats += feat.bonuses.allStats ?? 0;
    acc.atkPct += feat.bonuses.atkPct ?? 0;
    acc.magPct += feat.bonuses.magPct ?? 0;
    acc.defPct += feat.bonuses.defPct ?? 0;
    acc.hpPct += feat.bonuses.hpPct ?? 0;
    acc.critBonus += feat.bonuses.critBonus ?? 0;
    acc.critCapBonus += feat.bonuses.critCapBonus ?? 0;
    acc.evadeBonus += feat.bonuses.evadeBonus ?? 0;
    acc.spPerTurn += feat.bonuses.spPerTurn ?? 0;
    acc.startSp += feat.bonuses.startSp ?? 0;
    acc.defPiercePct += feat.bonuses.defPiercePct ?? 0;
    acc.moveBonus += feat.bonuses.moveBonus ?? 0;
  }
  return acc;
}

export function canUnlockMasterFeature(
  hero: Pick<HeroInstance, 'promotionTier' | 'masterGrade' | 'zhaoyunMasterGrade' | 'legendAwakened' | 'unlockedMasterFeatureIds'>,
  feature: MasterFeatureDef
): { ok: boolean; reason?: string } {
  const unlocked = hero.unlockedMasterFeatureIds ?? [];
  if (unlocked.includes(feature.id)) {
    return { ok: false, reason: '이미 개방됨' };
  }
  const tier = (hero.promotionTier ?? 0) as HeroPromotionTier;
  const masterGrade = getHeroMasterGrade(hero);
  const cap = getHeroMasterFeatureCap(tier, masterGrade);
  if (tier < feature.requiredPromotionTier) {
    return { ok: false, reason: `${getPromotionLabel(feature.requiredPromotionTier)} 필요` };
  }
  if (masterGrade < feature.requiredMasterGrade) {
    return { ok: false, reason: `명장 ${feature.requiredMasterGrade}등급 필요` };
  }
  if (unlocked.length >= cap) {
    return {
      ok: false,
      reason:
        cap < MAX_MASTER_FEATURE_CAP
          ? `현재 한도(${cap}개) 도달 — 등급·명장 승격으로 확장 (최종 S★★+명장Ⅴ 시 20개)`
          : '모든 기능 개방 완료',
    };
  }
  return { ok: true };
}

export function rollSkillGachaPulls(params: {
  count: 1 | 10;
  hero: HeroInstance;
  rng?: () => number;
}): {
  results: SkillGachaPullResult[];
  nextHero: HeroInstance;
  totalBonusStones: number;
  totalBonusGold: number;
} {
  const { count, hero, rng = Math.random } = params;
  const tacticalPool = Object.values(SKILLS).filter((s) => s.id.startsWith('tac_'));
  const poolByGrade: Record<'S' | 'A' | 'B' | 'C', SkillDef[]> = {
    S: tacticalPool.filter((s) => s.baseGrade === 'S'),
    A: tacticalPool.filter((s) => s.baseGrade === 'A'),
    B: tacticalPool.filter((s) => s.baseGrade === 'B'),
    C: tacticalPool.filter((s) => s.baseGrade === 'C'),
  };

  let nextLearned = [...hero.learnedSkillIds];
  let nextEquipped = [...hero.equippedSkillIds];
  const nextLevels = { ...hero.skillLevels };
  let totalBonusStones = 0;
  let totalBonusGold = 0;
  const results: SkillGachaPullResult[] = [];
  let hadHigh = false;

  for (let i = 0; i < count; i++) {
    const r = rng() * 100;
    let grade: 'S' | 'A' | 'B' | 'C' = r < 15 ? 'S' : r < 45 ? 'A' : r < 70 ? 'B' : 'C';
    if (count === 10 && i === 9 && !hadHigh && (grade === 'B' || grade === 'C')) {
      grade = rng() < 0.35 ? 'S' : 'A';
    }
    if (grade === 'S' || grade === 'A') hadHigh = true;

    const candidates =
      poolByGrade[grade].length > 0
        ? poolByGrade[grade]
        : poolByGrade.A.length > 0
        ? poolByGrade.A
        : tacticalPool;
    const picked = candidates[Math.floor(rng() * candidates.length)] ?? tacticalPool[0];
    const alreadyLearned = nextLearned.includes(picked.id);

    if (!alreadyLearned) {
      const initLv = picked.isPassive ? 3 : 1;
      nextLearned.push(picked.id);
      nextLevels[picked.id] = initLv;
      if (nextEquipped.length < 2 && !picked.isAwakenedUltimate) {
        nextEquipped.push(picked.id);
      }
      results.push({
        skillId: picked.id,
        skillName: picked.name,
        baseGrade: picked.baseGrade,
        outcome: 'NEW',
        newLevel: initLv,
        bonusStones: 0,
        bonusGold: 0,
      });
    } else {
      const curLv = nextLevels[picked.id] ?? 1;
      if (!picked.isPassive && curLv < MAX_SKILL_LEVEL) {
        const upLv = curLv + 1;
        nextLevels[picked.id] = upLv;
        results.push({
          skillId: picked.id,
          skillName: picked.name,
          baseGrade: picked.baseGrade,
          outcome: 'LEVEL_UP',
          newLevel: upLv,
          bonusStones: 0,
          bonusGold: 0,
        });
      } else {
        const bonusStones = picked.baseGrade === 'S' ? 2 : 1;
        const bonusGold = picked.baseGrade === 'S' ? 120 : 80;
        totalBonusStones += bonusStones;
        totalBonusGold += bonusGold;
        results.push({
          skillId: picked.id,
          skillName: picked.name,
          baseGrade: picked.baseGrade,
          outcome: 'CONVERTED',
          newLevel: curLv,
          bonusStones,
          bonusGold,
        });
      }
    }
  }

  return {
    results,
    nextHero: {
      ...hero,
      learnedSkillIds: nextLearned,
      equippedSkillIds: nextEquipped,
      skillLevels: nextLevels,
    },
    totalBonusStones,
    totalBonusGold,
  };
}

export function getYeonjuArrowCount(str: number): number {
  if (str < 60) return 3;
  return Math.min(8, 3 + Math.floor((str - 50) / 10));
}

export const SKILL_GRADES: SkillGrade[] = ['C', 'B', 'A', 'S', 'SS'];

export const VARIANT_CLASS_IDS: TroopClassId[] = [
  'geuksalgeuk',
  'baekui_changbyeong',
  'cheongnyong_gisa',
  'shin_guno',
  'cheonsa_bokryong',
  'seondeung_sa',
];

export function gradeToTier(_grade?: 'B' | 'A' | 'S'): HeroPromotionTier {
  // 모든 아군 영웅은 무조건 C등급(0)부터 시작하여 성장합니다.
  return 0;
}

export function getPromotionLabel(tier: HeroPromotionTier): string {
  switch (tier) {
    case 0:
      return 'C등급';
    case 1:
      return 'B등급';
    case 2:
      return 'A등급';
    case 3:
      return 'S등급';
    case 4:
      return 'S ★';
    case 5:
      return 'S ★★';
    default:
      return 'C등급';
  }
}

export function getPromotionStatMult(tier: HeroPromotionTier): number {
  switch (tier) {
    case 0:
      return 1.0;
    case 1:
      return 1.08;
    case 2:
      return 1.18;
    case 3:
      return 1.29;
    case 4:
      return 1.41;
    case 5:
      return 1.55;
    default:
      return 1.0;
  }
}

export function getPromotionCritBonus(tier: HeroPromotionTier): number {
  if (tier === 3) return 2;
  if (tier === 4) return 5;
  if (tier === 5) return 8;
  return 0;
}

export function getNextPromotionCost(
  currentTier: HeroPromotionTier
): { nextTier: HeroPromotionTier; materialCost: number; sealCost: number; goldCost: number } | null {
  switch (currentTier) {
    case 0:
      return { nextTier: 1, materialCost: 1, sealCost: 2, goldCost: 180 };
    case 1:
      return { nextTier: 2, materialCost: 1, sealCost: 3, goldCost: 340 };
    case 2:
      return { nextTier: 3, materialCost: 2, sealCost: 5, goldCost: 560 };
    case 3:
      return { nextTier: 4, materialCost: 2, sealCost: 7, goldCost: 820 };
    case 4:
      return { nextTier: 5, materialCost: 3, sealCost: 10, goldCost: 1200 };
    default:
      return null;
  }
}

export function getSkillGrade(level: number): SkillGrade {
  const idx = Math.max(0, Math.min(SKILL_GRADES.length - 1, Math.round(level) - 1));
  return SKILL_GRADES[idx];
}

export function getSkillGradeColor(grade: SkillGrade): string {
  switch (grade) {
    case 'SS':
      return '#FF6B4A';
    case 'S':
      return '#F5B041';
    case 'A':
      return '#9B72CF';
    case 'B':
      return '#4F94D4';
    default:
      return '#9EA4B0';
  }
}

export function getSkillPowerMultiplier(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_SKILL_LEVEL, level));
  return 1 + (clamped - 1) * 0.15;
}

export function getSkillEffectiveSpCost(skill: SkillDef, level: number): number {
  const reduction = level >= 5 ? 6 : level >= 4 ? 3 : 0;
  return Math.max(10, skill.spCost - reduction);
}

export function getSkillPromoteCost(currentLevel: number): { gold: number; books: number } | null {
  if (currentLevel >= MAX_SKILL_LEVEL) return null;
  return {
    gold: 140 + currentLevel * 130,
    books: currentLevel >= 3 ? 1 : 0,
  };
}

export function getElementTrainCost(currentLevel: number): { gold: number; stones: number } | null {
  if (currentLevel >= MAX_ELEMENT_LEVEL) return null;
  return {
    gold: 180 + currentLevel * 120,
    stones: currentLevel,
  };
}

export function getElementMasteryBonusPct(elementLevel: number): number {
  return Math.max(0, Math.min(MAX_ELEMENT_LEVEL - 1, (elementLevel || 1) - 1)) * 3;
}

export function getFormationUpgradeCost(
  currentLevel: number
): { gold: number; wood: number; stone: number } | null {
  if (currentLevel >= MAX_FORMATION_LEVEL) return null;
  return {
    gold: 200 + currentLevel * 160,
    wood: 18 + currentLevel * 16,
    stone: 16 + currentLevel * 14,
  };
}

export function getVariantTrainCost(currentLevel: number): { gold: number; manual: number } | null {
  if (currentLevel >= MAX_VARIANT_LEVEL) return null;
  return {
    gold: 160 + currentLevel * 90,
    manual: currentLevel >= 5 ? 1 : 0,
  };
}

export function getVariantLevelBonuses(variantLevel: number): { statMult: number; critBonus: number } {
  const clamped = Math.max(1, Math.min(MAX_VARIANT_LEVEL, variantLevel));
  return {
    statMult: 1 + (clamped - 1) * 0.03, // Lv.10 = +27% 병종 위력 보정
    critBonus: Math.floor((clamped - 1) * 0.7), // Lv.10 = +6% 치명
  };
}

const FAMILY_BASE_ATTRIBUTE_CAPS: Record<TroopFamily, CoreStats> = {
  SPEAR: { str: 76, int: 56, ldr: 82, agi: 68 },
  CAVALRY: { str: 84, int: 54, ldr: 75, agi: 82 },
  ARCHER: { str: 74, int: 60, ldr: 68, agi: 86 },
  STRATEGIST: { str: 48, int: 88, ldr: 76, agi: 70 },
  GUARDIAN: { str: 82, int: 62, ldr: 84, agi: 66 },
};

export function getHeroAffectionCap(heroId?: string): number {
  if (!heroId) return AFFECTION_MAX;
  return HERO_TEMPLATES[heroId]?.affectionCap ?? AFFECTION_MAX;
}

export function getHeroAttributeCaps(
  heroId: string,
  troopClass: TroopClassId,
  promotionTier: HeroPromotionTier
): CoreStats {
  const cls = TROOP_CLASSES[troopClass];
  const tpl = HERO_TEMPLATES[heroId];
  const famCap = FAMILY_BASE_ATTRIBUTE_CAPS[cls?.family ?? 'GUARDIAN'];
  const tierBoost = Math.max(0, promotionTier) * 8;
  const classCapBonus = cls?.isVariant ? 7 : cls?.tier === 2 ? 4 : 0;
  const heroMod = tpl?.statCapBonus ?? {};

  return {
    str: Math.max(
      tpl?.baseStats.str ?? 12,
      Math.max(12, famCap.str + tierBoost + classCapBonus + (heroMod.str ?? 0))
    ),
    int: Math.max(
      tpl?.baseStats.int ?? 12,
      Math.max(12, famCap.int + tierBoost + classCapBonus + (heroMod.int ?? 0))
    ),
    ldr: Math.max(
      tpl?.baseStats.ldr ?? 12,
      Math.max(12, famCap.ldr + tierBoost + classCapBonus + (heroMod.ldr ?? 0))
    ),
    agi: Math.max(
      tpl?.baseStats.agi ?? 12,
      Math.max(12, famCap.agi + tierBoost + classCapBonus + (heroMod.agi ?? 0))
    ),
  };
}

export function getHeroBaseTrainedStats(
  hero: HeroInstance,
  activeTroopClass?: TroopClassId
): {
  raw: CoreStats;
  capped: CoreStats;
  caps: CoreStats;
  cappedFlags: Record<keyof CoreStats, boolean>;
} {
  const tpl = HERO_TEMPLATES[hero.id];
  const clsId = activeTroopClass ?? hero.troopClass ?? tpl.defaultClass;
  const promoTier = (hero.promotionTier ?? 0) as HeroPromotionTier;
  const promoMult = getPromotionStatMult(promoTier);
  const caps = getHeroAttributeCaps(hero.id, clsId, promoTier);
  const bookStats: CoreStats = hero.bookBonusStats ?? { str: 0, int: 0, ldr: 0, agi: 0 };

  const raw: CoreStats = {
    str: Math.round(
      (tpl.baseStats.str + (hero.level - 1) * tpl.growthPerLevel.str) * promoMult +
        (hero.allocatedStats?.str ?? 0) +
        (bookStats.str ?? 0)
    ),
    int: Math.round(
      (tpl.baseStats.int + (hero.level - 1) * tpl.growthPerLevel.int) * promoMult +
        (hero.allocatedStats?.int ?? 0) +
        (bookStats.int ?? 0)
    ),
    ldr: Math.round(
      (tpl.baseStats.ldr + (hero.level - 1) * tpl.growthPerLevel.ldr) * promoMult +
        (hero.allocatedStats?.ldr ?? 0) +
        (bookStats.ldr ?? 0)
    ),
    agi: Math.round(
      (tpl.baseStats.agi + (hero.level - 1) * tpl.growthPerLevel.agi) * promoMult +
        (hero.allocatedStats?.agi ?? 0) +
        (bookStats.agi ?? 0)
    ),
  };

  const capped: CoreStats = {
    str: Math.min(caps.str, raw.str),
    int: Math.min(caps.int, raw.int),
    ldr: Math.min(caps.ldr, raw.ldr),
    agi: Math.min(caps.agi, raw.agi),
  };

  return {
    raw,
    capped,
    caps,
    cappedFlags: {
      str: capped.str >= caps.str,
      int: capped.int >= caps.int,
      ldr: capped.ldr >= caps.ldr,
      agi: capped.agi >= caps.agi,
    },
  };
}

export function applyBookExpGain(
  hero: HeroInstance,
  expGain: number,
  activeTroopClass: TroopClassId,
  rng: () => number = Math.random
): {
  nextHero: HeroInstance;
  gains: Array<{ stat: keyof CoreStats; amount: number }>;
  allCapped: boolean;
} {
  let bookExp = (hero.bookExp ?? 0) + Math.max(0, expGain);
  const bookBonusStats: CoreStats = {
    str: hero.bookBonusStats?.str ?? 0,
    int: hero.bookBonusStats?.int ?? 0,
    ldr: hero.bookBonusStats?.ldr ?? 0,
    agi: hero.bookBonusStats?.agi ?? 0,
  };
  let workingHero: HeroInstance = { ...hero, bookExp, bookBonusStats };
  const gains: Array<{ stat: keyof CoreStats; amount: number }> = [];
  let allCapped = false;

  const statKeys: (keyof CoreStats)[] = ['str', 'int', 'ldr', 'agi'];
  while (bookExp >= BOOK_EXP_PER_GAIN) {
    const trained = getHeroBaseTrainedStats(workingHero, activeTroopClass);
    const uncappedKeys = statKeys.filter((k) => trained.capped[k] < trained.caps[k]);
    if (uncappedKeys.length === 0) {
      allCapped = true;
      break;
    }
    bookExp -= BOOK_EXP_PER_GAIN;
    const chosen = uncappedKeys[Math.floor(rng() * uncappedKeys.length)] ?? uncappedKeys[0];
    const roll = rng() < 0.45 ? 2 : 1;
    const headroom = Math.max(1, trained.caps[chosen] - trained.capped[chosen]);
    const actualGain = Math.min(roll, headroom);
    bookBonusStats[chosen] = (bookBonusStats[chosen] ?? 0) + actualGain;
    gains.push({ stat: chosen, amount: actualGain });
    workingHero = { ...workingHero, bookExp, bookBonusStats: { ...bookBonusStats } };
  }

  if (!allCapped) {
    const finalTrained = getHeroBaseTrainedStats(workingHero, activeTroopClass);
    allCapped = statKeys.every((k) => finalTrained.capped[k] >= finalTrained.caps[k]);
  }

  return {
    nextHero: {
      ...workingHero,
      bookExp,
      bookBonusStats,
    },
    gains,
    allCapped,
  };
}

export function getAffectionLevel(
  affection: number,
  heroId?: string
): {
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
  isMax: boolean;
  cap: number;
} {
  const cap = getHeroAffectionCap(heroId);
  const val = Math.max(0, Math.min(cap, affection || 0));
  if (val >= cap) {
    return {
      level: cap >= 85 ? 5 : cap >= 65 ? 4 : 3,
      label: cap < AFFECTION_MAX ? `성정 한계 (MAX ${cap})` : '지극한 충의 (MAX)',
      isMax: true,
      cap,
    };
  }
  if (val >= 70) return { level: 4, label: '신뢰의 심복', isMax: false, cap };
  if (val >= 45) return { level: 3, label: '전장의 교감', isMax: false, cap };
  if (val >= 20) return { level: 2, label: '신뢰 형성', isMax: false, cap };
  return { level: 1, label: '초면', isMax: false, cap };
}

export function getSpecialTroopCost(
  specialTroopId: string,
  currentLevel: number
): { gold: number; manuals: number } | null {
  const def = SPECIAL_TROOPS[specialTroopId];
  if (!def) return null;
  if (currentLevel <= 0) {
    return { gold: def.unlockGold, manuals: def.unlockManuals };
  }
  if (currentLevel >= def.maxLevel) return null;
  return {
    gold: 200 + currentLevel * 140,
    manuals: currentLevel >= 3 ? 2 : 1,
  };
}

export function getMilitaryBookCost(
  bookId: string,
  currentLevel: number
): { gold: number; stones: number } | null {
  const def = MILITARY_BOOKS[bookId];
  if (!def) return null;
  if (currentLevel <= 0) {
    return { gold: def.unlockGold, stones: def.unlockStones };
  }
  if (currentLevel >= def.maxLevel) return null;
  return {
    gold: 180 + currentLevel * 130,
    stones: Math.max(1, currentLevel),
  };
}

export function getHeroSpecialTroopTotals(
  specialTroopId?: string,
  level = 1
): {
  atkPct: number;
  magPct: number;
  defPct: number;
  hpFlat: number;
  critBonus: number;
  evadeBonus: number;
} {
  if (!specialTroopId) {
    return { atkPct: 0, magPct: 0, defPct: 0, hpFlat: 0, critBonus: 0, evadeBonus: 0 };
  }
  const def = SPECIAL_TROOPS[specialTroopId];
  if (!def) {
    return { atkPct: 0, magPct: 0, defPct: 0, hpFlat: 0, critBonus: 0, evadeBonus: 0 };
  }
  const lv = Math.max(1, Math.min(def.maxLevel, level));
  return {
    atkPct: def.statPerLevel.atkPct * lv,
    magPct: def.statPerLevel.magPct * lv,
    defPct: def.statPerLevel.defPct * lv,
    hpFlat: def.statPerLevel.hpFlat * lv,
    critBonus: def.statPerLevel.critBonus * lv,
    evadeBonus: (def.statPerLevel.evadeBonus ?? 0) * lv,
  };
}

export function getHeroMilitaryBookTotals(
  equippedBookIds: string[] = [],
  bookLevels: Record<string, number> = {}
): {
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  evadeBonus: number;
  spPerTurn: number;
  statusDamagePct: number;
} {
  const res = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    evadeBonus: 0,
    spPerTurn: 0,
    statusDamagePct: 0,
  };
  for (const bid of equippedBookIds.slice(0, 2)) {
    const def = MILITARY_BOOKS[bid];
    if (!def) continue;
    const lv = Math.max(1, Math.min(def.maxLevel, bookLevels[bid] ?? 1));
    res.atkPct += (def.bonusesPerLevel.atkPct ?? 0) * lv;
    res.magPct += (def.bonusesPerLevel.magPct ?? 0) * lv;
    res.defPct += (def.bonusesPerLevel.defPct ?? 0) * lv;
    res.hpPct += (def.bonusesPerLevel.hpPct ?? 0) * lv;
    res.critBonus += (def.bonusesPerLevel.critBonus ?? 0) * lv;
    res.evadeBonus += (def.bonusesPerLevel.evadeBonus ?? 0) * lv;
    res.spPerTurn += (def.bonusesPerLevel.spPerTurn ?? 0) * lv;
    res.statusDamagePct += (def.bonusesPerLevel.statusDamagePct ?? 0) * lv;
  }
  return res;
}

export function getFormationMatchup(
  attackerForm?: FormationId,
  defenderForm?: FormationId
): {
  mult: number;
  critMod: number;
  pierceFactor: number;
  relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  label: string;
} {
  if (!attackerForm || !defenderForm || attackerForm === defenderForm) {
    return { mult: 1.0, critMod: 0, pierceFactor: 1.0, relation: 'NEUTRAL', label: '대등' };
  }
  const atkDef = FORMATIONS[attackerForm];
  const beats = atkDef?.beatsList ?? (atkDef?.beats ? [atkDef.beats] : []);
  const weakTo = atkDef?.weakToList ?? (atkDef?.weakTo ? [atkDef.weakTo] : []);

  if (beats.includes(defenderForm)) {
    return {
      mult: 1.24,
      critMod: 8,
      pierceFactor: 0.9,
      relation: 'ADVANTAGE',
      label: '진형 우위(+24%·치명+8%)',
    };
  }
  if (weakTo.includes(defenderForm)) {
    return {
      mult: 0.8,
      critMod: -5,
      pierceFactor: 1.0,
      relation: 'DISADVANTAGE',
      label: '진형 불리(-20%·치명-5%)',
    };
  }
  return { mult: 1.0, critMod: 0, pierceFactor: 1.0, relation: 'NEUTRAL', label: '대등' };
}

export interface CollectionProgress {
  def: CollectionDef;
  completed: boolean;
  currentStep: number;
  targetStep: number;
  missingLabels: string[];
}

export interface CollectionEvaluation {
  entries: CollectionProgress[];
  completedCount: number;
  totalCount: number;
  hasLubuMasterAoe: boolean;
  bonuses: {
    atkPct: number;
    magPct: number;
    defPct: number;
    hpPct: number;
    critBonus: number;
    startSp: number;
  };
}

export function evaluateCollections(
  roster: Record<string, HeroInstance>,
  inventory: InventoryItem[]
): CollectionEvaluation {
  const ownedItemIds = new Set(inventory.map((i) => i.templateId));
  const unlockedVariants = new Set<TroopClassId>();
  for (const h of Object.values(roster)) {
    for (const cid of h.unlockedClasses) {
      if (VARIANT_CLASS_IDS.includes(cid)) {
        unlockedVariants.add(cid);
      }
    }
  }
  for (const item of inventory) {
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (tpl?.isVariantTroop && tpl.grantsTroopClass) {
      unlockedVariants.add(tpl.grantsTroopClass);
    }
  }

  const entries: CollectionProgress[] = COLLECTIONS.map((def) => {
    const missingLabels: string[] = [];
    let currentStep = 0;
    let targetStep = 0;

    if (def.requiredHeroIds && def.requiredHeroIds.length > 0) {
      targetStep += def.requiredHeroIds.length;
      for (const hid of def.requiredHeroIds) {
        if (roster[hid]) {
          currentStep += 1;
        } else {
          missingLabels.push(HERO_TEMPLATES[hid]?.name ?? hid);
        }
      }
    }

    if (def.requiredItemIds && def.requiredItemIds.length > 0) {
      targetStep += def.requiredItemIds.length;
      for (const iid of def.requiredItemIds) {
        if (ownedItemIds.has(iid)) {
          currentStep += 1;
        } else {
          missingLabels.push(ITEM_TEMPLATES[iid]?.name ?? iid);
        }
      }
    }

    if (typeof def.requiredVariantCount === 'number') {
      targetStep += def.requiredVariantCount;
      const clampedVar = Math.min(def.requiredVariantCount, unlockedVariants.size);
      currentStep += clampedVar;
      if (clampedVar < def.requiredVariantCount) {
        missingLabels.push(`변종 병종 ${def.requiredVariantCount - clampedVar}종 더 해금`);
      }
    }

    const completed = targetStep > 0 && currentStep >= targetStep;
    return {
      def,
      completed,
      currentStep,
      targetStep,
      missingLabels,
    };
  });

  const bonuses = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    startSp: 0,
  };

  for (const e of entries) {
    if (!e.completed) continue;
    bonuses.atkPct += e.def.bonuses.atkPct ?? 0;
    bonuses.magPct += e.def.bonuses.magPct ?? 0;
    bonuses.defPct += e.def.bonuses.defPct ?? 0;
    bonuses.hpPct += e.def.bonuses.hpPct ?? 0;
    bonuses.critBonus += e.def.bonuses.critBonus ?? 0;
    bonuses.startSp += e.def.bonuses.startSp ?? 0;
  }

  const lubuCols = entries.filter((e) => e.def.category === 'LUBU_MASTER');
  const hasLubuMasterAoe = lubuCols.length > 0 && lubuCols.every((e) => e.completed);

  return {
    entries,
    completedCount: entries.filter((e) => e.completed).length,
    totalCount: entries.length,
    hasLubuMasterAoe,
    bonuses,
  };
}

export function getSkillScalingTable(
  skill: SkillDef
): { level: number; grade: SkillGrade; multiplierText: string; summary: string }[] {
  return [1, 2, 3, 4, 5].map((lv) => {
    const grade = getSkillGrade(lv);
    const spCost = getSkillEffectiveSpCost(skill, lv);
    if (skill.type === 'SUPPORT') {
      const bonusSp =
        skill.id === 'sig_hegemon_command'
          ? (lv - 1) * 6
          : skill.id === 'sig_minister_scheme'
          ? (lv - 1) * 6
          : skill.id === 'tac_spear_wall'
          ? (lv - 1) * 5
          : (lv - 1) * 4;
      return {
        level: lv,
        grade,
        multiplierText: `지속 ${skill.statusDuration ?? 2}턴 · SP ${spCost}`,
        summary: bonusSp > 0 ? `전술 버프 + 아군 기력 +${bonusSp}` : '기본 전술 버프 적용',
      };
    }
    const mult = skill.powerRatio * getSkillPowerMultiplier(lv);
    const pct = Math.round(mult * 100);
    return {
      level: lv,
      grade,
      multiplierText: `${pct}% · SP ${spCost}`,
      summary:
        skill.type === 'HEAL'
          ? `책략 ${pct}% × 0.9 + 45 회복`
          : `${skill.type === 'STRATAGEM' ? '책략' : '물리공격'}의 ${pct}% 위력`,
    };
  });
}

export interface FormationRowBonus {
  atkMult: number;
  magMult: number;
  defMult: number;
  hpMult: number;
  critBonus: number;
  dmgTakenMult: number;
  moveBonus: number;
  spPerTurn: number;
  skillMult: number;
}

export function getFormationRowBonus(
  formationId: FormationId | undefined,
  row: 'FRONT' | 'BACK',
  doctrineLevel = 1
): FormationRowBonus {
  const base: FormationRowBonus = {
    atkMult: 1,
    magMult: 1,
    defMult: 1,
    hpMult: 1,
    critBonus: 0,
    dmgTakenMult: 1,
    moveBonus: 0,
    spPerTurn: 0,
    skillMult: 1,
  };

  const docLv = Math.max(1, Math.min(MAX_FORMATION_LEVEL, doctrineLevel || 1));
  const docScale = 1 + (docLv - 1) * 0.035;

  const form = formationId ? FORMATIONS[formationId] : undefined;
  if (form) {
    base.critBonus = (row === 'FRONT' ? form.critBonusFront : form.critBonusBack) + (docLv - 1);
  }

  switch (formationId) {
    case 'CRANE':
      if (row === 'FRONT') {
        base.defMult = 1.08 * docScale;
      } else {
        base.atkMult = 1.14 * docScale;
        base.magMult = 1.14 * docScale;
      }
      break;
    case 'FISH':
      if (row === 'FRONT') {
        base.atkMult = 1.14 * docScale;
      } else {
        base.atkMult = docScale;
        base.magMult = docScale;
      }
      break;
    case 'SQUARE':
      if (row === 'FRONT') {
        base.defMult = 1.16 * docScale;
        base.hpMult = 1.08 * (1 + (docLv - 1) * 0.02);
      } else {
        base.dmgTakenMult = Math.max(0.75, 0.88 - (docLv - 1) * 0.02);
        base.spPerTurn = 4 + (docLv - 1);
      }
      break;
    case 'CRESCENT':
      if (row === 'FRONT') {
        base.moveBonus = 1;
        base.atkMult = 1.08 * docScale;
      } else {
        base.skillMult = 1.12 * docScale;
      }
      break;
    case 'ARROW':
      if (row === 'FRONT') {
        base.atkMult = 1.18 * docScale;
        base.defMult = 0.94;
      } else {
        base.skillMult = 1.1 * docScale;
      }
      break;
    case 'SNAKE':
      if (row === 'FRONT') {
        base.moveBonus = 1;
        base.defMult = 1.1 * docScale;
      } else {
        base.magMult = 1.12 * docScale;
      }
      break;
    case 'ANHANG':
      if (row === 'FRONT') {
        base.defMult = 1.1 * docScale;
        base.atkMult = 1.08 * docScale;
      } else {
        base.atkMult = 1.16 * docScale;
        base.magMult = 1.16 * docScale;
        base.spPerTurn = 4 + (docLv - 1);
      }
      break;
    case 'PURSUIT':
      if (row === 'FRONT') {
        base.moveBonus = 1;
        base.atkMult = 1.12 * docScale;
      } else {
        base.skillMult = 1.12 * docScale;
      }
      break;
    default:
      break;
  }

  return base;
}

export interface RivalLinkInfo {
  rivalId: string;
  rivalName: string;
  title: string;
  offFieldFlavor: string;
  isPrimary: boolean;
  ownedInRoster: boolean;
  deployedInBattle: boolean;
  rivalLevel: number;
  rivalTier: HeroPromotionTier;
  bonusCore: number;
  atkPct: number;
  magPct: number;
  defPct: number;
  critBonus: number;
}

export interface HeroRivalSynergyResult {
  primaryRival: RivalLinkInfo | null;
  allRivals: RivalLinkInfo[];
  activeOwnedCount: number;
  offFieldActiveCount: number;
  coreBonus: number;
  atkPct: number;
  magPct: number;
  defPct: number;
  critBonus: number;
}

export function getHeroRivalSynergies(
  heroId: string,
  roster?: Record<string, HeroInstance>,
  bonds?: Record<string, BondState>,
  deployedIds?: string[]
): HeroRivalSynergyResult {
  const primaryMeta = HERO_PRIMARY_RIVAL[heroId];
  const candidateIds: string[] = [];
  if (primaryMeta?.rivalId && HERO_TEMPLATES[primaryMeta.rivalId]) {
    candidateIds.push(primaryMeta.rivalId);
  }
  for (const [pairKey, meta] of Object.entries(HISTORICAL_BONDS)) {
    if (!meta.isRival) continue;
    const [a, b] = pairKey.split('::');
    if (a === heroId && b && HERO_TEMPLATES[b] && !candidateIds.includes(b)) {
      candidateIds.push(b);
    } else if (b === heroId && a && HERO_TEMPLATES[a] && !candidateIds.includes(a)) {
      candidateIds.push(a);
    }
  }

  let extraOwnedIdx = 0;
  const allRivals: RivalLinkInfo[] = candidateIds.map((rivalId) => {
    const isPrimary = primaryMeta?.rivalId === rivalId;
    const rTpl = HERO_TEMPLATES[rivalId];
    const rInst = roster?.[rivalId];
    const ownedInRoster = Boolean(rInst);
    const deployedInBattle = Boolean(ownedInRoster && deployedIds?.includes(rivalId));
    const pairKey = makePairKey(heroId, rivalId);
    const bondTitle = HISTORICAL_BONDS[pairKey]?.title ?? primaryMeta?.title ?? '숙적';
    const bondLv = bonds?.[pairKey]?.level ?? 1;

    let bonusCore = 0;
    let atkPct = 0;
    let magPct = 0;
    let defPct = 0;
    let critBonus = 0;

    if (ownedInRoster && rInst) {
      const tierBonus = (rInst.promotionTier ?? 0) >= 2 ? 1 : 0;
      const coDeployAtk = deployedInBattle ? 4 : 0;
      if (isPrimary) {
        bonusCore = 2 + tierBonus + (bondLv >= 3 ? 1 : 0);
        atkPct = 8 + coDeployAtk;
        magPct = 8 + coDeployAtk;
        defPct = 5;
        critBonus = 4;
      } else if (extraOwnedIdx < 2) {
        extraOwnedIdx += 1;
        bonusCore = 1;
        atkPct = 3 + (deployedInBattle ? 2 : 0);
        magPct = 3 + (deployedInBattle ? 2 : 0);
        defPct = 2;
        critBonus = 2;
      }
    }

    return {
      rivalId,
      rivalName: rTpl?.name ?? rivalId,
      title: bondTitle,
      offFieldFlavor:
        isPrimary && primaryMeta
          ? primaryMeta.offFieldFlavor
          : `${rTpl?.name ?? rivalId}과의 경쟁심이 전장 밖에서도 실력을 끌어올립니다.`,
      isPrimary,
      ownedInRoster,
      deployedInBattle,
      rivalLevel: rInst?.level ?? 0,
      rivalTier: rInst?.promotionTier ?? 0,
      bonusCore,
      atkPct,
      magPct,
      defPct,
      critBonus,
    };
  });

  const ownedRivals = allRivals.filter((r) => r.ownedInRoster);
  return {
    primaryRival: allRivals.find((r) => r.isPrimary) ?? allRivals[0] ?? null,
    allRivals,
    activeOwnedCount: ownedRivals.length,
    offFieldActiveCount: ownedRivals.filter((r) => !r.deployedInBattle).length,
    coreBonus: ownedRivals.reduce((s, r) => s + r.bonusCore, 0),
    atkPct: ownedRivals.reduce((s, r) => s + r.atkPct, 0),
    magPct: ownedRivals.reduce((s, r) => s + r.magPct, 0),
    defPct: ownedRivals.reduce((s, r) => s + r.defPct, 0),
    critBonus: ownedRivals.reduce((s, r) => s + r.critBonus, 0),
  };
}

export interface SquadSynergyBonus {
  id: string;
  name: string;
  desc: string;
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  startSp: number;
  critBonus: number;
}

export function getSquadSynergySummary(heroIds: string[]): SquadSynergyBonus[] {
  const set = new Set(heroIds);
  const active: SquadSynergyBonus[] = [];

  if (set.has('liubei') && set.has('guanyu') && set.has('zhangfei')) {
    active.push({
      id: 'syn_peach_oath',
      name: '도원삼결의',
      desc: '유비·관우·장비 동시 출정 — 전 아군 최대병력 +8% · 공격력 +8%',
      atkPct: 8,
      magPct: 0,
      defPct: 5,
      hpPct: 8,
      startSp: 6,
      critBonus: 3,
    });
  }

  const shuVanguardCount = ['guanyu', 'zhangfei', 'zhaoyun', 'machao'].filter((id) => set.has(id)).length;
  if (shuVanguardCount >= 2) {
    active.push({
      id: 'syn_five_tigers',
      name: '오호대장군의 기개',
      desc: '관우·장비·조운·마초 중 2인 이상 편성 — 전 아군 공격 +8% · 치명타 +5%',
      atkPct: 8,
      magPct: 0,
      defPct: 0,
      hpPct: 0,
      startSp: 0,
      critBonus: 5,
    });
  }

  if (set.has('caocao') && set.has('simayi')) {
    active.push({
      id: 'syn_wei_strategists',
      name: '위나라 패업군',
      desc: '조조·사마의 동시 출정 — 전 아군 책략 +10% · 방어 +8%',
      atkPct: 0,
      magPct: 10,
      defPct: 8,
      hpPct: 0,
      startSp: 6,
      critBonus: 0,
    });
  }

  if (set.has('zhouyu') && set.has('sunshangxiang')) {
    active.push({
      id: 'syn_wu_fire',
      name: '강동 적벽 화공단',
      desc: '주유·손상향 동시 출정 — 전 아군 책략 +8% · 치명타 +6%',
      atkPct: 4,
      magPct: 8,
      defPct: 0,
      hpPct: 0,
      startSp: 5,
      critBonus: 6,
    });
  }

  if (set.has('lubu') && set.has('diaochan') && (set.has('wangyun') || set.has('dongzhuo'))) {
    active.push({
      id: 'syn_chain_plot',
      name: '봉의정 연환지계',
      desc: '여포·초선과 왕윤/동탁 동시 출정 — 전 아군 공격 +8% · 치명타 +5% · 개전 기력 +8',
      atkPct: 8,
      magPct: 6,
      defPct: 0,
      hpPct: 4,
      startSp: 8,
      critBonus: 5,
    });
  }

  if (set.has('gongsunzan') && set.has('zhaoyun')) {
    active.push({
      id: 'syn_white_horse_corps',
      name: '유주 백마의종단',
      desc: '공손찬·조운 동시 출정 — 전 아군 물리공격 +7% · 치명타 +7% · 개전 기력 +6',
      atkPct: 7,
      magPct: 0,
      defPct: 0,
      hpPct: 0,
      startSp: 6,
      critBonus: 7,
    });
  }

  if ((set.has('guanyu') && set.has('guanyinping')) || (set.has('zhangfei') && set.has('zhangxingcai'))) {
    active.push({
      id: 'syn_father_daughter',
      name: '명장의 혈통 · 부녀 동반출정',
      desc: '관우·관은병 또는 장비·장성채 동시 출정 — 전 아군 공 +6% · 방 +6% · 치명 +4%',
      atkPct: 6,
      magPct: 0,
      defPct: 6,
      hpPct: 0,
      startSp: 0,
      critBonus: 4,
    });
  }

  if ((set.has('sunquan') && set.has('zhouyu')) || (set.has('sunquan') && set.has('sunshangxiang'))) {
    active.push({
      id: 'syn_wu_sovereignty',
      name: '동오 제왕의 수호',
      desc: '손권과 주유/손상향 동시 출정 — 전 아군 공 +5% · 책 +8% · 개전 기력 +6 · 치명 +4%',
      atkPct: 5,
      magPct: 8,
      defPct: 0,
      hpPct: 0,
      startSp: 6,
      critBonus: 4,
    });
  }

  if (set.has('zhangliao') && set.has('zhanghe')) {
    active.push({
      id: 'syn_wei_vanguard',
      name: '위 오자양장 철기창진',
      desc: '장료·장합 동시 출정 — 전 아군 물리공격 +8% · 방어 +6% · 치명 +6%',
      atkPct: 8,
      magPct: 0,
      defPct: 6,
      hpPct: 0,
      startSp: 0,
      critBonus: 6,
    });
  }

  if (set.has('liubei') && set.has('caocao') && set.has('sunquan')) {
    active.push({
      id: 'syn_three_lords',
      name: '삼국 정립의 패자들',
      desc: '유비·조조·손권 삼국 군주 동시 출정 — 전 아군 병력 +10% · 공/책/방 +7% · 기력 +10',
      atkPct: 7,
      magPct: 7,
      defPct: 7,
      hpPct: 10,
      startSp: 10,
      critBonus: 0,
    });
  }

  if (set.has('lubu') && set.has('diaochan') && (set.has('lyujun') || set.has('lyulin'))) {
    active.push({
      id: 'syn_peaceful_lubu_family',
      name: '여포 가문의 평화',
      desc: '여포·초선과 두 아들(여준/여린) 동시 출정 — 전 아군 공 +8% · 책 +6% · 방 +6% · 병력 +8% · 치명 +6%',
      atkPct: 8,
      magPct: 6,
      defPct: 6,
      hpPct: 8,
      startSp: 8,
      critBonus: 6,
    });
  }

  if ((set.has('lyujun') && set.has('zhugeliang')) || (set.has('lyulin') && set.has('sunquan'))) {
    active.push({
      id: 'syn_sage_sovereign_disciples',
      name: '와룡·강동의 사제지교',
      desc: '여준·제갈량 또는 여린·손권 스승과 제자 동시 출정 — 전 아군 공 +6% · 책 +10% · 방 +5% · 치명 +5%',
      atkPct: 6,
      magPct: 10,
      defPct: 5,
      hpPct: 0,
      startSp: 8,
      critBonus: 5,
    });
  }

  if (heroIds.length >= 6) {
    active.push({
      id: 'syn_grand_army',
      name: '팔진 대군단 사기',
      desc: '6인 이상 대편성 출정 — 전 아군 공·책·방 +6% · 개전 기력 +10',
      atkPct: 6,
      magPct: 6,
      defPct: 6,
      hpPct: 5,
      startSp: 10,
      critBonus: 0,
    });
  }

  return active;
}

export function getRequiredExpForNextLevel(level: number): number {
  return 100 + (level - 1) * 55;
}

export function getBuildingUpgradeCost(id: BuildingId, currentLevel: number) {
  const def = CASTLE_BUILDINGS[id];
  const factor = Math.pow(def.costScale, currentLevel);
  return {
    gold: Math.round(def.baseCost.gold * factor),
    wood: Math.round(def.baseCost.wood * factor),
    iron: Math.round(def.baseCost.iron * factor),
    stone: Math.round(def.baseCost.stone * factor),
  };
}

export function getCastleGlobalBuffs(buildings?: Record<BuildingId, number>): GlobalCastleBuffs {
  const b = buildings ?? {
    lumber_mill: 1,
    iron_mine: 1,
    stone_quarry: 1,
    imperial_forge: 0,
    war_academy: 0,
    grand_citadel: 0,
  };

  return {
    str: b.imperial_forge ?? 0,
    int: b.war_academy ?? 0,
    ldr: b.grand_citadel ?? 0,
    agi: b.grand_citadel ?? 0,
    hpFlat: (b.grand_citadel ?? 0) * 28,
    spFlat: (b.war_academy ?? 0) * 4,
    atkPct: (b.imperial_forge ?? 0) * 4,
    magPct: (b.war_academy ?? 0) * 4,
    defPct: (b.grand_citadel ?? 0) * 3,
    dailyWood: 12 + (b.lumber_mill ?? 0) * 14,
    dailyIron: 10 + (b.iron_mine ?? 0) * 12,
    dailyStone: 10 + (b.stone_quarry ?? 0) * 12,
    dailyGold: 60 + ((b.lumber_mill ?? 0) + (b.iron_mine ?? 0) + (b.stone_quarry ?? 0)) * 20,
  };
}

export function getItemStatsWithUpgrade(templateId: string, upgradeLevel: number) {
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl) return {};
  const perStep = tpl.slot === 'TROOP' ? 0.14 : 0.16;
  const mult = 1 + upgradeLevel * perStep;
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(tpl.baseStats)) {
    if (typeof v === 'number') {
      if (k === 'move') {
        result[k] = v;
      } else if (k === 'crit') {
        result[k] = v + upgradeLevel;
      } else {
        result[k] = Math.round(v * mult);
      }
    }
  }
  return result;
}

export function getHeroActiveTroopClass(hero: HeroInstance, inventory: InventoryItem[]): TroopClassId {
  const troopInstId = hero.equippedItems?.TROOP;
  if (troopInstId) {
    const item = inventory.find((i) => i.instanceId === troopInstId);
    const tpl = item ? ITEM_TEMPLATES[item.templateId] : undefined;
    if (tpl?.grantsTroopClass) {
      return tpl.grantsTroopClass;
    }
  }
  return hero.troopClass;
}

export function getHeroTroopVariantLevel(
  hero: HeroInstance,
  inventory: InventoryItem[],
  troopClass?: TroopClassId
): number {
  const activeCls = troopClass ?? getHeroActiveTroopClass(hero, inventory);
  const troopInstId = hero.equippedItems?.TROOP;
  if (troopInstId) {
    const item = inventory.find((i) => i.instanceId === troopInstId);
    const tpl = item ? ITEM_TEMPLATES[item.templateId] : undefined;
    if (item && tpl?.grantsTroopClass === activeCls) {
      return Math.min(MAX_VARIANT_LEVEL, (item.upgradeLevel ?? 0) + 1);
    }
  }
  return hero.classVariantLevels?.[activeCls] ?? 1;
}

/**
 * 치명타 확률 & 40% 기본 상한 (특정 조건 달성 시 명칭 부여 예외 적용)
 */
export function resolveHeroCritProfile(params: {
  heroId: string;
  troopClass: TroopClassId;
  variantLevel: number;
  promotionTier: HeroPromotionTier;
  traits: string[];
  rawCritRate: number;
  formationId?: FormationId;
  hpRatio?: number;
  zhaoyunMasterGrade?: number;
  masterGrade?: number;
  featureCritCapBonus?: number;
}): {
  critRate: number;
  rawCritRate: number;
  critCap: number;
  critRuleName: string;
} {
  const {
    heroId,
    troopClass,
    variantLevel,
    promotionTier,
    traits,
    rawCritRate,
    formationId,
    hpRatio,
    zhaoyunMasterGrade,
    masterGrade,
    featureCritCapBonus = 0,
  } = params;
  const cls = TROOP_CLASSES[troopClass];

  // 1. 여포 + 극살극(변종 8레벨 이상) + 언월진 사용 시: 치명타 발생 확률 80% 고정!
  if (heroId === 'lubu' && troopClass === 'geuksalgeuk' && variantLevel >= 8 && formationId === 'CRESCENT') {
    return {
      critRate: 80,
      rawCritRate,
      critCap: 80,
      critRuleName: '천하무쌍 · 월아천충 (80% 고정)',
    };
  }

  let critCap = BASE_CRIT_CAP; // 40% 기본 상한
  let critRuleName = '기본 치명타 상한 (40%)';
  let effectiveRaw = rawCritRate;

  // 2. 언월진 + S★(tier>=4) 이상 또는 변종 Lv.5+ -> 「파죽지세 · 월영쇄」 상한 55%
  if (formationId === 'CRESCENT' && (promotionTier >= 4 || (cls.isVariant && variantLevel >= 5))) {
    critCap = 55;
    critRuleName = '파죽지세 · 월영쇄 (상한 55%)';
  }

  // 3. 불굴의 투지(HP 50% 이하) -> 「사생결단 · 배수진」 상한 60%
  if (traits.includes('fighting_spirit') && hpRatio !== undefined && hpRatio <= 0.5) {
    effectiveRaw += 25;
    if (critCap < 60) {
      critCap = 60;
      critRuleName = '사생결단 · 배수진 (상한 60%)';
    }
  }

  // 4. 극살극 변종 Lv.8 이상 (여포/언월진 조건 외) -> 「극살의 예기」 상한 65%
  if (troopClass === 'geuksalgeuk' && variantLevel >= 8) {
    critCap = 65;
    critRuleName = '극살의 예기 (상한 65%)';
  }

  // 5. 전 장수 공용 명장등급 & 명장 20기능 치명타 상한 확장
  const resolvedMasterGrade = masterGrade ?? zhaoyunMasterGrade ?? 0;
  if (resolvedMasterGrade > 0) {
    const mTier = getHeroMasterTierDef(heroId, resolvedMasterGrade);
    if (mTier.critCapBonus > 0) {
      critCap = Math.max(critCap, BASE_CRIT_CAP + mTier.critCapBonus);
      critRuleName = `${mTier.title} (상한 ${critCap}%)`;
    }
  }
  if (featureCritCapBonus > 0) {
    critCap += featureCritCapBonus;
    critRuleName = `명장 극의 확장 (상한 ${critCap}%)`;
  }

  return {
    critRate: Math.min(critCap, Math.max(0, Math.round(effectiveRaw))),
    rawCritRate: Math.round(effectiveRaw),
    critCap,
    critRuleName,
  };
}

export function calculateHeroCoreAndDerived(
  hero: HeroInstance,
  inventory: InventoryItem[],
  buildings?: Record<BuildingId, number>,
  options?: {
    formationId?: FormationId;
    formationLevel?: number;
    row?: 'FRONT' | 'BACK';
    collectionBonuses?: CollectionEvaluation['bonuses'];
    squadCritBonus?: number;
    squadAtkPct?: number;
    squadMagPct?: number;
    squadDefPct?: number;
    squadHpPct?: number;
    roster?: Record<string, HeroInstance>;
    bonds?: Record<string, BondState>;
    deployedIds?: string[];
  }
): {
  core: CoreStats;
  derived: DerivedStats;
  castleBuffs: GlobalCastleBuffs;
  rivalSynergy: HeroRivalSynergyResult;
} {
  const tpl = HERO_TEMPLATES[hero.id];
  const activeTroopClass = getHeroActiveTroopClass(hero, inventory);
  const cls = TROOP_CLASSES[activeTroopClass];
  const castleBuffs = getCastleGlobalBuffs(buildings);
  const rivalSynergy = getHeroRivalSynergies(hero.id, options?.roster, options?.bonds, options?.deployedIds);

  const promotionTier = hero.promotionTier ?? 0;
  const promoCrit = getPromotionCritBonus(promotionTier);
  const { capped: trainedCore } = getHeroBaseTrainedStats(hero, activeTroopClass);

  const variantLv = getHeroTroopVariantLevel(hero, inventory, activeTroopClass);
  const variantBonus = getVariantLevelBonuses(variantLv);
  const elemBonusPct = getElementMasteryBonusPct(hero.elementLevel ?? 1);
  const masterGrade = getHeroMasterGrade(hero);
  const masterTier = getHeroMasterTierDef(hero.id, masterGrade);
  const featureTotals = getHeroMasterFeatureTotals(hero.unlockedMasterFeatureIds ?? []);
  const masterCoreBonus = masterTier.coreBonus + featureTotals.allStats;

  const spTroopTotals = hero.equippedSpecialTroopId
    ? getHeroSpecialTroopTotals(
        hero.equippedSpecialTroopId,
        hero.specialTroopLevels?.[hero.equippedSpecialTroopId] ?? 1
      )
    : { atkPct: 0, magPct: 0, defPct: 0, hpFlat: 0, critBonus: 0, evadeBonus: 0 };

  const bookTotals = getHeroMilitaryBookTotals(hero.equippedBookIds ?? [], hero.bookLevels ?? {});

  const core: CoreStats = {
    str: trainedCore.str + (cls.statBonuses.str ?? 0) + castleBuffs.str + rivalSynergy.coreBonus + masterCoreBonus,
    int: trainedCore.int + (cls.statBonuses.int ?? 0) + castleBuffs.int + rivalSynergy.coreBonus + masterCoreBonus,
    ldr: trainedCore.ldr + (cls.statBonuses.ldr ?? 0) + castleBuffs.ldr + rivalSynergy.coreBonus + masterCoreBonus,
    agi: trainedCore.agi + (cls.statBonuses.agi ?? 0) + castleBuffs.agi + rivalSynergy.coreBonus + masterCoreBonus,
  };

  let bonusAtk = 0;
  let bonusMag = 0;
  let bonusDef = 0;
  let bonusHp = (cls.statBonuses.hpBonus ?? 0) + castleBuffs.hpFlat + spTroopTotals.hpFlat;
  let bonusCrit =
    (cls.statBonuses.critBonus ?? 0) +
    variantBonus.critBonus +
    promoCrit +
    spTroopTotals.critBonus +
    bookTotals.critBonus +
    rivalSynergy.critBonus +
    masterTier.critBonus +
    featureTotals.critBonus;
  let bonusMove = masterTier.moveBonus + featureTotals.moveBonus;

  // Apply aptitude bonus (+2 core class synergy if S)
  const apt = tpl.aptitude[cls.family];
  if (apt === 'S') {
    core.str += 2;
    core.int += 2;
    core.ldr += 2;
  }

  for (const instId of Object.values(hero.equippedItems)) {
    if (!instId) continue;
    const item = inventory.find((i) => i.instanceId === instId);
    if (!item) continue;
    const st = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
    core.str += st.str ?? 0;
    core.int += st.int ?? 0;
    core.ldr += st.ldr ?? 0;
    core.agi += st.agi ?? 0;
    bonusAtk += st.atk ?? 0;
    bonusMag += st.mag ?? 0;
    bonusDef += st.def ?? 0;
    bonusHp += st.hp ?? 0;
    bonusCrit += st.crit ?? 0;
    bonusMove += st.move ?? 0;
  }

  const colBonuses = options?.collectionBonuses;
  const fBonus = options?.formationId
    ? getFormationRowBonus(options.formationId, options.row ?? cls.recommendedRow, options.formationLevel ?? 1)
    : null;

  const masterMagPct = hero.id === 'zhaoyun' ? masterTier.atkPct * 0.5 : masterTier.atkPct;

  const atkMult =
    (cls.statBonuses.atkMult ?? 1) *
    variantBonus.statMult *
    (1 +
      (castleBuffs.atkPct +
        elemBonusPct +
        spTroopTotals.atkPct +
        bookTotals.atkPct +
        rivalSynergy.atkPct +
        masterTier.atkPct +
        featureTotals.atkPct +
        (colBonuses?.atkPct ?? 0) +
        (options?.squadAtkPct ?? 0)) /
        100) *
    (fBonus?.atkMult ?? 1);
  const magMult =
    (cls.statBonuses.magMult ?? 1) *
    variantBonus.statMult *
    (1 +
      (castleBuffs.magPct +
        elemBonusPct +
        spTroopTotals.magPct +
        bookTotals.magPct +
        rivalSynergy.magPct +
        masterMagPct +
        featureTotals.magPct +
        (colBonuses?.magPct ?? 0) +
        (options?.squadMagPct ?? 0)) /
        100) *
    (fBonus?.magMult ?? 1);
  const defMult =
    (cls.statBonuses.defMult ?? 1) *
    (1 + (variantLv - 1) * 0.02) *
    (1 +
      (castleBuffs.defPct +
        elemBonusPct +
        spTroopTotals.defPct +
        bookTotals.defPct +
        rivalSynergy.defPct +
        masterTier.defPct +
        featureTotals.defPct +
        (colBonuses?.defPct ?? 0) +
        (options?.squadDefPct ?? 0)) /
        100) *
    (fBonus?.defMult ?? 1);
  const hpMult =
    (fBonus?.hpMult ?? 1) *
    (1 +
      ((colBonuses?.hpPct ?? 0) +
        bookTotals.hpPct +
        masterTier.hpPct +
        featureTotals.hpPct +
        (options?.squadHpPct ?? 0)) /
        100) *
    (1 + (variantLv - 1) * 0.02);

  const rawCrit =
    5 +
    core.agi * 0.4 +
    bonusCrit +
    (hero.activeTraits.includes('unstoppable_might') ? 14 : 0) +
    (fBonus?.critBonus ?? 0) +
    (colBonuses?.critBonus ?? 0) +
    (options?.squadCritBonus ?? 0);

  const critProfile = resolveHeroCritProfile({
    heroId: hero.id,
    troopClass: activeTroopClass,
    variantLevel: variantLv,
    promotionTier,
    traits: hero.activeTraits,
    rawCritRate: rawCrit,
    formationId: options?.formationId,
    masterGrade,
    zhaoyunMasterGrade: hero.id === 'zhaoyun' ? masterGrade : undefined,
    featureCritCapBonus: featureTotals.critCapBonus,
  });

  const derived: DerivedStats = {
    maxHp: Math.round((150 + core.ldr * 11 + hero.level * 18 + bonusHp) * hpMult),
    maxSp: 80 + Math.round(core.int * 1.4) + castleBuffs.spFlat + (masterGrade >= 3 ? 15 : 0),
    atk: Math.round((core.str * 3.1 + bonusAtk) * atkMult),
    mag: Math.round((core.int * 3.2 + bonusMag) * magMult),
    def: Math.round((core.ldr * 1.85 + core.str * 0.35 + bonusDef) * defMult),
    spd: Math.round(core.agi * 1.8 + hero.level),
    critRate: critProfile.critRate,
    rawCritRate: critProfile.rawCritRate,
    critCap: critProfile.critCap,
    critRuleName: critProfile.critRuleName,
    evadeRate: Math.min(
      55,
      Math.round(4 + core.agi * 0.4 + spTroopTotals.evadeBonus + bookTotals.evadeBonus + featureTotals.evadeBonus)
    ),
    moveRange: cls.moveRange + bonusMove + (fBonus?.moveBonus ?? 0),
    attackRange: cls.attackRange,
  };

  return { core, derived, castleBuffs, rivalSynergy };
}

export function calculateEnemyDerived(
  enemyTemplateId: string,
  troopClass: TroopClassId,
  level: number,
  isBoss?: boolean
): DerivedStats {
  const tpl = ENEMY_TEMPLATES[enemyTemplateId] ?? Object.values(ENEMY_TEMPLATES)[0];
  const cls = TROOP_CLASSES[troopClass];
  const str = tpl.baseStats.str + (level - 1) * tpl.growthPerLevel.str + (cls.statBonuses.str ?? 0);
  const int = tpl.baseStats.int + (level - 1) * tpl.growthPerLevel.int + (cls.statBonuses.int ?? 0);
  const ldr = tpl.baseStats.ldr + (level - 1) * tpl.growthPerLevel.ldr + (cls.statBonuses.ldr ?? 0);
  const agi = tpl.baseStats.agi + (level - 1) * tpl.growthPerLevel.agi + (cls.statBonuses.agi ?? 0);
  const bossScale = isBoss ? 1.28 : 0.92;
  const rawCrit = Math.round(4 + agi * 0.32 + (cls.statBonuses.critBonus ?? 0) * 0.5);
  const critCap = isBoss && troopClass === 'geuksalgeuk' ? 50 : BASE_CRIT_CAP;

  return {
    maxHp: Math.round((135 + ldr * 9.5 + level * 16 + (cls.statBonuses.hpBonus ?? 0)) * bossScale),
    maxSp: 80 + Math.round(int * 1.2),
    atk: Math.round(str * 2.75 * (cls.statBonuses.atkMult ?? 1) * (isBoss ? 1.15 : 0.9)),
    mag: Math.round(int * 2.8 * (cls.statBonuses.magMult ?? 1) * (isBoss ? 1.15 : 0.9)),
    def: Math.round((ldr * 1.65 + str * 0.3) * (cls.statBonuses.defMult ?? 1) * (isBoss ? 1.1 : 0.9)),
    spd: Math.round(agi * 1.6 + level),
    critRate: Math.min(critCap, rawCrit),
    rawCritRate: rawCrit,
    critCap,
    critRuleName: isBoss && troopClass === 'geuksalgeuk' ? '적장 극살의 위압 (상한 50%)' : '기본 치명타 상한 (40%)',
    evadeRate: Math.min(30, Math.round(3 + agi * 0.3)),
    moveRange: cls.moveRange,
    attackRange: cls.attackRange,
  };
}

export function getEffectiveAttackRange(unit: BattleUnit, terrain: TerrainType): number {
  const fam = TROOP_CLASSES[unit.troopClass].family;
  if (fam === 'ARCHER' && (terrain === 'FOREST' || terrain === 'FORTRESS' || terrain === 'MOUNTAIN')) {
    return unit.stats.attackRange + 1;
  }
  return unit.stats.attackRange;
}

export function getTroopMultiplier(attackerClass: TroopClassId, defenderClass: TroopClassId): {
  mult: number;
  relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
} {
  const atkDef = TROOP_CLASSES[attackerClass];
  const defDef = TROOP_CLASSES[defenderClass];
  if (atkDef.strongAgainst.includes(defDef.family)) {
    return { mult: atkDef.isVariant ? 1.38 : atkDef.tier === 2 ? 1.35 : 1.3, relation: 'ADVANTAGE' };
  }
  if (atkDef.weakAgainst.includes(defDef.family)) {
    return { mult: 0.78, relation: 'DISADVANTAGE' };
  }
  return { mult: 1.0, relation: 'NEUTRAL' };
}

export function getElementMultiplier(
  attackElement: ElementType,
  defenderElement: ElementType,
  weather: WeatherType,
  targetTerrain: TerrainType
): { mult: number; relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL' } {
  const elem = ELEMENT_INFO[attackElement];
  let mult = 1.0;
  let relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL' = 'NEUTRAL';

  if (elem.beats === defenderElement) {
    mult *= 1.3;
    relation = 'ADVANTAGE';
  } else if (elem.weakTo === defenderElement) {
    mult *= 0.8;
    relation = 'DISADVANTAGE';
  }

  // Weather modifiers
  const w = WEATHER_INFO[weather];
  if (attackElement === 'FIRE') mult *= w.fireMod;
  if (attackElement === 'WATER') mult *= w.waterMod;

  // Terrain synergy
  if (attackElement === 'FIRE' && (targetTerrain === 'FOREST' || targetTerrain === 'SCORCHED')) {
    mult *= 1.15;
  }
  if (attackElement === 'WATER' && targetTerrain === 'RIVER') {
    mult *= 1.15;
  }

  return { mult, relation };
}

export function manhattanDist(ax: number, ay: number, bx: number, by: number): number {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function getAdjacentBondedAllies(
  attacker: BattleUnit,
  target: BattleUnit,
  allUnits: BattleUnit[],
  bonds: Record<string, BondState>
): { ally: BattleUnit; bond: BondState }[] {
  const results: { ally: BattleUnit; bond: BondState }[] = [];
  for (const unit of allUnits) {
    if (unit.team !== attacker.team || unit.uid === attacker.uid || unit.hp <= 0) continue;
    if (unit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) continue;
    const distToTarget = manhattanDist(unit.x, unit.y, target.x, target.y);
    if (distToTarget <= unit.stats.attackRange) {
      const key = makePairKey(attacker.heroId, unit.heroId);
      const bond = bonds[key];
      if (bond && bond.level >= 1) {
        results.push({ ally: unit, bond });
      }
    }
  }
  return results;
}

export function getSupportingArchers(
  attacker: BattleUnit,
  target: BattleUnit,
  allUnits: BattleUnit[],
  tiles: TerrainType[][]
): BattleUnit[] {
  return allUnits.filter((unit) => {
    if (unit.team !== attacker.team || unit.uid === attacker.uid || unit.hp <= 0) return false;
    if (unit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) return false;
    if (TROOP_CLASSES[unit.troopClass].family !== 'ARCHER') return false;
    const effRange = getEffectiveAttackRange(unit, tiles[unit.y][unit.x]);
    return manhattanDist(unit.x, unit.y, target.x, target.y) <= effRange;
  });
}

export function getCoveringSpearman(defender: BattleUnit, allUnits: BattleUnit[]): BattleUnit | null {
  const candidates = allUnits.filter((u) => {
    if (u.team !== defender.team || u.uid === defender.uid || u.hp <= 0) return false;
    if (u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) return false;
    if (TROOP_CLASSES[u.troopClass].family !== 'SPEAR') return false;
    return manhattanDist(u.x, u.y, defender.x, defender.y) <= 1;
  });
  return candidates[0] ?? null;
}

export function getUnitLiveCritProfile(unit: BattleUnit, formationId?: FormationId, skill?: SkillDef) {
  const isLubuFixed =
    unit.team === 'ALLY' &&
    unit.heroId === 'lubu' &&
    unit.troopClass === 'geuksalgeuk' &&
    (unit.classVariantLevel ?? 1) >= 8 &&
    formationId === 'CRESCENT';

  if (isLubuFixed) {
    return {
      critRate: 80,
      critCap: 80,
      critRuleName: '천하무쌍 · 월아천충 (80% 고정)',
    };
  }

  let raw = unit.stats.rawCritRate;
  if (skill?.id === 'tac_crit_focus') {
    raw += 15;
  }

  const featureTotals = unit.team === 'ALLY' ? getHeroMasterFeatureTotals(unit.unlockedMasterFeatureIds ?? []) : null;
  const masterGrade = unit.team === 'ALLY' ? getHeroMasterGrade(unit) : 0;

  const profile = resolveHeroCritProfile({
    heroId: unit.heroId,
    troopClass: unit.troopClass,
    variantLevel: unit.classVariantLevel ?? 1,
    promotionTier: unit.promotionTier ?? 1,
    traits: unit.traits,
    rawCritRate: raw,
    formationId: unit.team === 'ALLY' ? formationId : undefined,
    hpRatio: unit.hp / Math.max(1, unit.stats.maxHp),
    masterGrade: unit.team === 'ALLY' ? masterGrade : undefined,
    zhaoyunMasterGrade:
      unit.team === 'ALLY' && unit.heroId === 'zhaoyun' ? masterGrade : undefined,
    featureCritCapBonus: featureTotals?.critCapBonus ?? 0,
  });

  // Strategist non-crit unless 음양 귀모사 or 월아 필살참
  if (skill && skill.type === 'STRATAGEM' && unit.troopClass !== 'cheonsa_bokryong') {
    return {
      critRate: 0,
      critCap: profile.critCap,
      critRuleName: '일반 책략 (음양 귀모사 전용 치명)',
    };
  }

  return profile;
}

export function previewAttackDamage(params: {
  attacker: BattleUnit;
  defender: BattleUnit;
  allUnits: BattleUnit[];
  bonds: Record<string, BondState>;
  weather: WeatherType;
  targetTerrain: TerrainType;
  attackerTerrain?: TerrainType;
  skill?: SkillDef;
  formationId?: FormationId;
  formationLevel?: number;
  formationLevels?: Record<FormationId, number>;
  attackerFormationId?: FormationId;
  defenderFormationId?: FormationId;
}): {
  estimatedDamage: number;
  estimatedCritRate: number;
  critCap: number;
  critRuleName: string;
  troopRelation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  elementRelation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  formationRelation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  assistAllyNames: string[];
  hasRivalryBonus: boolean;
  momentumPct: number;
  cavalryIntercepted: boolean;
} {
  const {
    attacker,
    defender,
    allUnits,
    bonds,
    weather,
    targetTerrain,
    attackerTerrain = 'PLAIN',
    skill,
    formationId,
    formationLevel,
    formationLevels,
    attackerFormationId,
    defenderFormationId,
  } = params;

  const atkCls = TROOP_CLASSES[attacker.troopClass];
  const defCls = TROOP_CLASSES[defender.troopClass];

  const isMagic = skill ? skill.type === 'STRATAGEM' : atkCls.family === 'STRATEGIST';
  const attackElement = skill ? skill.element : attacker.element;
  const basePower = isMagic ? attacker.stats.mag : attacker.stats.atk;

  const skillLv = skill ? attacker.skillLevels[skill.id] ?? 1 : 1;
  const skillScale = skill ? skill.powerRatio * getSkillPowerMultiplier(skillLv) : 1.0;

  let atkBonusMult = 1.0;
  if (attacker.statuses.some((s) => s.type === 'ATK_UP')) atkBonusMult += 0.22;

  // Formation bonuses (ally only — supports individual per-unit formation & doctrine level)
  const resolvedAtkForm = attackerFormationId ?? (attacker.team === 'ALLY' ? attacker.formationId ?? formationId : undefined);
  const resolvedDefForm = defenderFormationId ?? (defender.team === 'ALLY' ? defender.formationId ?? formationId : undefined);
  const atkDocLv = resolvedAtkForm ? (formationLevels?.[resolvedAtkForm] ?? formationLevel ?? 1) : (formationLevel ?? 1);
  const defDocLv = resolvedDefForm ? (formationLevels?.[resolvedDefForm] ?? formationLevel ?? 1) : (formationLevel ?? 1);

  if (attacker.team === 'ALLY' && resolvedAtkForm) {
    const fAtk = getFormationRowBonus(resolvedAtkForm, attacker.row, atkDocLv);
    if (skill) atkBonusMult *= fAtk.skillMult;
  }

  // Terrain & Weather troop synergy
  if (atkCls.family === 'CAVALRY') {
    if (attackerTerrain === 'PLAIN') atkBonusMult += 0.1;
    else if (attackerTerrain === 'MOUNTAIN') atkBonusMult -= 0.15;
    else if (attackerTerrain === 'FOREST') atkBonusMult -= 0.12;
  } else if (atkCls.family === 'ARCHER') {
    if (attackerTerrain === 'MOUNTAIN') atkBonusMult += 0.12;
    if (weather === 'WIND') atkBonusMult += 0.1;
  } else if (atkCls.family === 'SPEAR') {
    if (attackerTerrain === 'MOUNTAIN') atkBonusMult += 0.12;
  }

  // Cavalry Momentum Charge (intercepted if target is SPEAR)
  let momentumPct = 0;
  let cavalryIntercepted = false;
  if (!skill && atkCls.family === 'CAVALRY' && attacker.movedDistThisTurn > 0) {
    if (defCls.family === 'SPEAR') {
      cavalryIntercepted = true;
    } else {
      const perTile =
        attacker.troopClass === 'cheongnyong_gisa' ? 9 : attacker.troopClass === 'tiger_cavalry' ? 8 : 7;
      const cap =
        attacker.troopClass === 'cheongnyong_gisa' ? 36 : attacker.troopClass === 'tiger_cavalry' ? 32 : 28;
      const mountainPenalty = attackerTerrain === 'MOUNTAIN' ? 0.8 : 1.0;
      momentumPct = Math.round(Math.min(cap, attacker.movedDistThisTurn * perTile) * mountainPenalty);
      atkBonusMult += momentumPct / 100;
    }
  }

  // 선등 결사대: 성루/방어 태세 적 대상 피해 +20%
  if (attacker.troopClass === 'seondeung_sa' && (targetTerrain === 'FORTRESS' || defender.isGuarding)) {
    atkBonusMult += 0.2;
  }

  // Attacker Special Troop combat bonuses
  if (attacker.specialTroopId === 'sp_white_horse' && (attackerTerrain === 'PLAIN' || weather === 'WIND')) {
    atkBonusMult += 0.15;
  } else if (attacker.specialTroopId === 'sp_hamjin' && (defCls.family === 'CAVALRY' || targetTerrain === 'FORTRESS')) {
    atkBonusMult += 0.18;
  } else if (
    attacker.specialTroopId === 'sp_qingzhou' &&
    (defender.statuses.some((s) => s.type === 'ROUT') || defender.hp <= defender.stats.maxHp * 0.7)
  ) {
    atkBonusMult += 0.15;
  } else if (attacker.specialTroopId === 'sp_xiliang_iron' && attackerTerrain === 'PLAIN') {
    atkBonusMult += 0.16;
  }

  // Attacker Military Books status-afflicted bonus damage
  const atkBooks = getHeroMilitaryBookTotals(attacker.equippedBookIds ?? [], attacker.bookLevels ?? {});
  const defenderHasDebuff = defender.statuses.some(
    (s) => s.type === 'BURN' || s.type === 'CONFUSION' || s.type === 'ROUT'
  );
  if (defenderHasDebuff && atkBooks.statusDamagePct > 0) {
    atkBonusMult += atkBooks.statusDamagePct / 100;
  }

  // Trait effects
  const nearbyEnemies = allUnits.filter(
    (u) => u.team !== attacker.team && u.hp > 0 && manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 1
  ).length;
  if (attacker.traits.includes('one_vs_thousand') && nearbyEnemies >= 2) atkBonusMult += 0.18;
  if (attacker.traits.includes('divine_stratagem') && isMagic) atkBonusMult += 0.2;
  if (attacker.traits.includes('fire_master') && attackElement === 'FIRE') atkBonusMult += 0.25;
  if (attacker.traits.includes('cold_calculation') && defender.hp <= defender.stats.maxHp * 0.6) atkBonusMult += 0.22;
  if (attacker.traits.includes('sharp_eye') && attacker.stats.attackRange >= 2) atkBonusMult += 0.12;

  // Bond adjacent passive bonus
  for (const u of allUnits) {
    if (u.team === attacker.team && u.uid !== attacker.uid && u.hp > 0 && manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 1) {
      const bond = bonds[makePairKey(attacker.heroId, u.heroId)];
      if (bond && bond.level >= 2) {
        atkBonusMult += 0.08;
      }
      if (attacker.traits.includes('loyal_guardian') && bond && bond.level >= 1) {
        atkBonusMult += 0.14;
      }
    }
  }

  // Rivalry clash
  const pairBond = bonds[makePairKey(attacker.heroId, defender.heroId)];
  const hasRivalryBonus = Boolean(pairBond?.isHistoricalRival);
  if (hasRivalryBonus) atkBonusMult += 0.15;

  // Weather fog archer penalty
  if (weather === 'FOG' && attacker.stats.attackRange >= 2 && !attacker.traits.includes('sharp_eye')) {
    atkBonusMult *= 0.9;
  }

  const troopCheck = getTroopMultiplier(attacker.troopClass, defender.troopClass);
  const elemCheck = getElementMultiplier(attackElement, defender.element, weather, targetTerrain);
  const formMatchup = getFormationMatchup(resolvedAtkForm, resolvedDefForm);

  // Strategist amplifies elemental advantage slightly
  let elemMult = elemCheck.mult;
  if (atkCls.family === 'STRATEGIST' && elemCheck.relation === 'ADVANTAGE') {
    elemMult +=
      attacker.troopClass === 'cheonsa_bokryong' ? 0.12 : attacker.troopClass === 'crouching_sage' ? 0.1 : 0.06;
  }
  if (attackElement === 'FIRE' && targetTerrain === 'FOREST') {
    elemMult *= 1.1; // 숲 지형 추가 화공 증폭 (총 ~+25%)
  }

  const terrainDef = TERRAIN_INFO[targetTerrain].defBonus;
  let defReduction = defender.stats.def * (1 + terrainDef / 100);
  if (defender.statuses.some((s) => s.type === 'DEF_UP')) defReduction *= 1.25;
  if (defender.statuses.some((s) => s.type === 'ROUT')) defReduction *= 0.6; // 궤주: 방어력 -40%
  if (defender.isGuarding) defReduction *= 1.35;

  // 연환 신노수 / 서량 철기 / 전 장수 명장등급·20기능 / 진법 상성 방어 관통
  if (attacker.troopClass === 'shin_guno') {
    defReduction *= 0.78;
  }
  if (attacker.specialTroopId === 'sp_xiliang_iron') {
    defReduction *= 0.85;
  }
  if (attacker.team === 'ALLY') {
    const mGrade = getHeroMasterGrade(attacker);
    const mTier = getHeroMasterTierDef(attacker.heroId, mGrade);
    const fTotals = getHeroMasterFeatureTotals(attacker.unlockedMasterFeatureIds ?? []);
    const totalPierce = Math.min(75, mTier.defPiercePct + fTotals.defPiercePct);
    if (totalPierce > 0) {
      defReduction *= 1 - totalPierce / 100;
    }
  }
  defReduction *= formMatchup.pierceFactor;

  let raw = Math.max(12, basePower * skillScale * atkBonusMult - defReduction * (isMagic ? 0.42 : 0.62));
  raw *= troopCheck.mult * elemMult * formMatchup.mult;

  if (defender.team === 'ALLY' && resolvedDefForm) {
    raw *= getFormationRowBonus(resolvedDefForm, defender.row, defDocLv).dmgTakenMult;
  }
  if (defCls.family === 'SPEAR' && atkCls.family === 'CAVALRY') {
    raw *= 0.85;
  }
  if (defender.traits.includes('iron_bulwark') && (defender.isGuarding || targetTerrain === 'FOREST' || targetTerrain === 'FORTRESS')) {
    raw *= 0.78;
  }
  if (defender.traits.includes('fighting_spirit') && defender.hp <= defender.stats.maxHp * 0.5) {
    raw *= 0.85;
  }
  if (defender.statuses.some((s) => s.type === 'SHIELD')) {
    raw *= 0.75;
  }
  if (defender.statuses.some((s) => s.type === 'ROUT')) {
    raw *= 1.25; // 궤주: 받는 피해 +25%
  }

  // 등갑군 특수 메커니즘: 물리/화살 피해 -22%, 화(火) 공격 피격 시 +30% (단, 비 날씨 시 무효)
  if (defender.specialTroopId === 'sp_rattan_armor') {
    if (attackElement === 'FIRE') {
      if (weather !== 'RAIN') raw *= 1.3;
    } else if (!isMagic) {
      raw *= 0.78;
    }
  }

  const assists = !skill ? getAdjacentBondedAllies(attacker, defender, allUnits, bonds) : [];
  const assistNames = assists.map((a) => a.ally.name);

  const liveCrit = getUnitLiveCritProfile(attacker, resolvedAtkForm ?? formationId, skill);
  const adjustedCritRate =
    liveCrit.critRate === 80 || liveCrit.critRate === 0
      ? liveCrit.critRate
      : Math.max(0, Math.min(liveCrit.critCap, liveCrit.critRate + formMatchup.critMod));

  return {
    estimatedDamage: Math.max(10, Math.round(raw)),
    estimatedCritRate: adjustedCritRate,
    critCap: liveCrit.critCap,
    critRuleName: liveCrit.critRuleName,
    troopRelation: troopCheck.relation,
    elementRelation: elemCheck.relation,
    formationRelation: formMatchup.relation,
    assistAllyNames: assistNames,
    hasRivalryBonus,
    momentumPct,
    cavalryIntercepted,
  };
}

export function getFormationName(id: FormationId): string {
  return FORMATIONS[id]?.name ?? '학익진';
}

export function isZhaoyunAwakened(
  hero?: { id?: string; heroId?: string; zhaoyunMasterGrade?: number; legendAwakened?: boolean } | null
): boolean {
  if (!hero) return false;
  const isZy = hero.id === 'zhaoyun' || hero.heroId === 'zhaoyun';
  if (!isZy) return false;
  return (hero.zhaoyunMasterGrade ?? 0) >= ZHAOYUN_MASTER_MAX_GRADE || Boolean(hero.legendAwakened);
}

export function getReachableTiles(params: {
  unit: Pick<BattleUnit, 'team' | 'troopClass' | 'x' | 'y' | 'stats' | 'statuses'>;
  units: Pick<BattleUnit, 'team' | 'hp' | 'x' | 'y'>[];
  tiles: TerrainType[][];
  cols: number;
  rows: number;
  budgetOverride?: number;
}): Set<string> {
  const { unit, units, tiles, cols, rows, budgetOverride } = params;
  const set = new Set<string>();
  if (unit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) return set;

  const slowPenalty = unit.statuses.some((s) => s.type === 'SLOW') ? 1 : 0;
  const budget =
    typeof budgetOverride === 'number'
      ? Math.max(0, budgetOverride)
      : Math.max(1, unit.stats.moveRange - slowPenalty);

  if (budget <= 0) return set;

  const distMap = new Map<string, number>();
  const queue: { x: number; y: number; cost: number }[] = [{ x: unit.x, y: unit.y, cost: 0 }];
  distMap.set(`${unit.x},${unit.y}`, 0);

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;

      const occupant = units.find((u) => u.hp > 0 && u.x === nx && u.y === ny);
      if (occupant && occupant.team !== unit.team) continue;

      const terrain = tiles[ny]?.[nx] ?? 'PLAIN';
      const stepCost = unit.troopClass === 'seondeung_sa' ? 1 : TERRAIN_INFO[terrain].moveCost;
      const newCost = cur.cost + stepCost;
      if (newCost <= budget) {
        const key = `${nx},${ny}`;
        if (!distMap.has(key) || distMap.get(key)! > newCost) {
          distMap.set(key, newCost);
          queue.push({ x: nx, y: ny, cost: newCost });
          if (!occupant) set.add(key);
        }
      }
    }
  }

  return set;
}

export function isWhiteHorseSealUnit(
  unit: Pick<BattleUnit, 'troopClass' | 'equippedTroopTemplateId'>
): boolean {
  return unit.equippedTroopTemplateId === 'trp_white_horse' || unit.troopClass === 'white_horse';
}

export function computeWhiteHorseEnemyScale(
  enemyCount: number,
  variantLevel = 1
): { damageMult: number; spGain: number; isSingleTargetPenalty: boolean } {
  const count = Math.max(0, enemyCount);
  if (count <= 1) {
    return {
      damageMult: 0.82,
      spGain: 4,
      isSingleTargetPenalty: true,
    };
  }
  const lvBonus = Math.max(0, variantLevel - 1) * 0.015;
  return {
    damageMult: Number(Math.min(1.52, 0.9 + count * 0.12 + lvBonus).toFixed(3)),
    spGain: Math.min(48, 8 + count * 6 + Math.floor(variantLevel * 0.8)),
    isSingleTargetPenalty: false,
  };
}

export function computeWhiteHorseChainThrustCount(killedCount: number, variantLevel = 1): number {
  if (killedCount <= 0) return 0;
  return killedCount + (variantLevel >= 5 ? 1 : 0);
}

export function computeBarrageProfile(params: {
  caster: Pick<BattleUnit, 'heroId' | 'sp' | 'hp' | 'stats' | 'traits' | 'troopClass' | 'equippedTroopTemplateId' | 'classVariantLevel'>;
  variantLevel?: number;
}): {
  consumedSp: number;
  spScaleMult: number;
  volleyCount: number;
  perVolleyRatio: number;
  hitsAllies: boolean;
  appliesWhiteHorseCharge: boolean;
  blocksCounter: boolean;
  deadSoldierHeal: number;
} {
  const { caster } = params;
  const variantLevel = Math.max(1, params.variantLevel ?? caster.classVariantLevel ?? 1);
  const consumedSp = Math.max(0, caster.sp);
  const hasWhiteHorse = isWhiteHorseSealUnit(caster);
  const isGongsunzan = caster.heroId === 'gongsunzan';
  const isMaxVariant = hasWhiteHorse && variantLevel >= MAX_VARIANT_LEVEL;

  const volleyCount = isGongsunzan && hasWhiteHorse ? 1 + Math.floor(variantLevel / 2) : 1;
  const spRatio = consumedSp / Math.max(40, caster.stats.maxSp);
  const spScaleMult = Number((0.95 + spRatio * 0.95).toFixed(3));
  // Multi-hit Gongsunzan barrage spreads/amplifies smoothly with variant level
  const perVolleyRatio =
    volleyCount > 1 ? Number((0.48 + volleyCount * 0.12).toFixed(3)) : 1.0;

  const deadSoldiers = Math.max(0, caster.stats.maxHp - caster.hp);
  const deadSoldierHeal = isMaxVariant ? Math.max(25, Math.round(deadSoldiers * 0.45)) : 0;

  return {
    consumedSp,
    spScaleMult,
    volleyCount,
    perVolleyRatio,
    hitsAllies: !(isGongsunzan && hasWhiteHorse),
    appliesWhiteHorseCharge: isGongsunzan && hasWhiteHorse,
    blocksCounter: isMaxVariant || caster.traits.includes('phantom_step'),
    deadSoldierHeal,
  };
}

export function getCoopSurroundingAllies<
  T extends Pick<BattleUnit, 'uid' | 'team' | 'hp' | 'x' | 'y' | 'statuses'>
>(target: T, allUnits: T[], attackerTeam: 'ALLY' | 'ENEMY' = target.team === 'ENEMY' ? 'ALLY' : 'ENEMY'): T[] {
  return allUnits.filter(
    (u) =>
      u.team === attackerTeam &&
      u.hp > 0 &&
      manhattanDist(u.x, u.y, target.x, target.y) === 1 &&
      !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
  );
}

export function computeMindAbsorbOutcome(params: {
  casterMag: number;
  skillLv: number;
  targetHp: number;
  casterMaxHp: number;
  casterHp: number;
  affection?: number;
}): {
  drainDamage: number;
  absorbedWounded: number;
  fixedMinHeal: number;
  totalHeal: number;
  actualHeal: number;
} {
  const { casterMag, skillLv, targetHp, casterMaxHp, casterHp } = params;
  const affection = Math.max(0, Math.min(100, params.affection ?? 0));
  const fixedMinHeal = 45 + skillLv * 14;
  const basePool = Math.max(18, casterMag * 0.42 + skillLv * 10);
  const rawWoundedPull = Math.round(basePool * (1 + affection / 85));
  const absorbedWounded = Math.max(0, Math.min(Math.max(0, targetHp), rawWoundedPull));
  const absorbEfficiency = 0.25 + (affection / 100) * 0.65;
  const totalHeal = fixedMinHeal + Math.round(absorbedWounded * absorbEfficiency);
  const drainDamage = Math.max(25, Math.round(casterMag * (1.18 + skillLv * 0.14) + absorbedWounded * 0.38));
  const missingHp = Math.max(0, casterMaxHp - casterHp);

  return {
    drainDamage,
    absorbedWounded,
    fixedMinHeal,
    totalHeal,
    actualHeal: Math.min(totalHeal, missingHp),
  };
}


