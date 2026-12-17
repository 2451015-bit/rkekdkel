import {
  CoreStats,
  FormationDoctrineDef,
  FormationDoctrineProgress,
  FormationId,
  HeroAttrKeywordEntry,
  HeroCritTraitsState,
  HeroInstance,
  HeroMasterCategory,
} from '../types/game';
import { FORMATIONS, HERO_TEMPLATES, isMasterEligibleHero } from './gameData';

export const MAX_FORMATION_DOCTRINE_LEVEL = 30;
export const MAX_RANK_ONLY_MASTER_LEVEL = 6;
export const ATTR_KEYWORD_COST_ONE = 100;
export const ATTR_KEYWORD_COST_TEN = 1000;
export const CRIT_TRAIT_COST_ONE = 100;
export const CRIT_TRAIT_COST_TEN = 1000;
export const DOCTRINE_EXP_PER_BOOK = 55;

export function getHeroMasterCategory(heroId: string): HeroMasterCategory {
  if (isMasterEligibleHero(heroId)) return 'SKILL_AND_RANK';
  return 'NONE';
}

export interface RankOnlyMasterRankDef {
  rank: number;
  starCount: 0 | 1 | 2;
  tierTone: 'PURPLE' | 'GOLD' | 'RED';
  titleSuffix: string;
  costType: 'SHARD' | 'FACTION';
  costCount: number;
  goldCost: number;
  meleeAtkBonus: number;
  bowAtkBonus: number;
  defBonus: number;
  bowDefBonus: number;
  critBonus: number;
  troopPer3ExtraStat: number;
  previewText: string;
  traitText: string;
}

export const RANK_ONLY_MASTER_RANKS: RankOnlyMasterRankDef[] = [
  {
    rank: 1,
    starCount: 1,
    tierTone: 'PURPLE',
    titleSuffix: '★',
    costType: 'SHARD',
    costCount: 1,
    goldCost: 300,
    meleeAtkBonus: 10,
    bowAtkBonus: 10,
    defBonus: 4,
    bowDefBonus: 4,
    critBonus: 2,
    troopPer3ExtraStat: 100,
    previewText: '근접전 공격이 10 증가하고, 화살 공격이 10 증가합니다.',
    traitText: '추가 속성 3 포인트당 보유 병력 상한이 100 증가합니다.',
  },
  {
    rank: 2,
    starCount: 2,
    tierTone: 'PURPLE',
    titleSuffix: '★★',
    costType: 'FACTION',
    costCount: 1,
    goldCost: 500,
    meleeAtkBonus: 22,
    bowAtkBonus: 22,
    defBonus: 10,
    bowDefBonus: 10,
    critBonus: 4,
    troopPer3ExtraStat: 140,
    previewText: '근접·화살 공격이 +22, 방어·활 방어가 +10 증가합니다.',
    traitText: '추가 속성 3 포인트당 보유 병력 상한이 140 증가합니다.',
  },
  {
    rank: 3,
    starCount: 0,
    tierTone: 'GOLD',
    titleSuffix: '명장',
    costType: 'SHARD',
    costCount: 2,
    goldCost: 800,
    meleeAtkBonus: 36,
    bowAtkBonus: 36,
    defBonus: 18,
    bowDefBonus: 18,
    critBonus: 6,
    troopPer3ExtraStat: 180,
    previewText: '근접·화살 공격이 +36, 치명타 확률이 +6% 증가합니다.',
    traitText: '추가 속성 3 포인트당 보유 병력 상한이 180 증가하며 피해 경감 +4%를 얻습니다.',
  },
  {
    rank: 4,
    starCount: 1,
    tierTone: 'GOLD',
    titleSuffix: '★',
    costType: 'FACTION',
    costCount: 1,
    goldCost: 1100,
    meleeAtkBonus: 52,
    bowAtkBonus: 52,
    defBonus: 26,
    bowDefBonus: 26,
    critBonus: 8,
    troopPer3ExtraStat: 220,
    previewText: '근접·화살 공격이 +52, 방어·활 방어가 +26 증가합니다.',
    traitText: '추가 속성 3 포인트당 보유 병력 상한이 220 증가하며 반격 피해 +12%를 얻습니다.',
  },
  {
    rank: 5,
    starCount: 2,
    tierTone: 'GOLD',
    titleSuffix: '★★',
    costType: 'SHARD',
    costCount: 2,
    goldCost: 1400,
    meleeAtkBonus: 70,
    bowAtkBonus: 70,
    defBonus: 36,
    bowDefBonus: 36,
    critBonus: 10,
    troopPer3ExtraStat: 260,
    previewText: '근접·화살 공격이 +70, 치명타 확률 +10%·피해 +15%가 적용됩니다.',
    traitText: '추가 속성 3 포인트당 보유 병력 상한이 260 증가하며 개전 기력 +15를 얻습니다.',
  },
  {
    rank: 6,
    starCount: 0,
    tierTone: 'RED',
    titleSuffix: '극',
    costType: 'SHARD',
    costCount: 3,
    goldCost: 1800,
    meleeAtkBonus: 92,
    bowAtkBonus: 92,
    defBonus: 48,
    bowDefBonus: 48,
    critBonus: 12,
    troopPer3ExtraStat: 320,
    previewText: '근접·화살 공격이 +92, 방어·활 방어가 +48, 치명타 +12% 극의에 도달합니다.',
    traitText: '추가 속성 3 포인트당 보유 병력 상한이 320 증가하며 모든 아군 지휘 보정이 극대화됩니다.',
  },
];

export function getRankOnlyMasterLevel(hero?: Pick<HeroInstance, 'id' | 'masterRankOnlyLevel'> | null): number {
  if (!hero) return 0;
  if (getHeroMasterCategory(hero.id) !== 'RANK_ONLY') return 0;
  return Math.max(0, Math.min(MAX_RANK_ONLY_MASTER_LEVEL, Math.floor(hero.masterRankOnlyLevel ?? 0)));
}

export function getRankOnlyMasterRankDef(rank: number): RankOnlyMasterRankDef | null {
  if (rank <= 0) return null;
  return RANK_ONLY_MASTER_RANKS[Math.min(RANK_ONLY_MASTER_RANKS.length, rank) - 1] ?? null;
}

export function getNextRankOnlyMasterRankDef(rank: number): RankOnlyMasterRankDef | null {
  if (rank >= MAX_RANK_ONLY_MASTER_LEVEL) return null;
  return RANK_ONLY_MASTER_RANKS[Math.max(0, rank)] ?? null;
}

export function getRankOnlyMasterBonuses(hero: HeroInstance) {
  if (getHeroMasterCategory(hero.id) !== 'RANK_ONLY') {
    return {
      rank: 0,
      meleeAtkBonus: 0,
      bowAtkBonus: 0,
      defBonus: 0,
      bowDefBonus: 0,
      critBonus: 0,
      hpCapBonus: 0,
      dmgRedBonus: 0,
      critDmgBonus: 0,
    };
  }
  const rank = getRankOnlyMasterLevel(hero);
  const def = getRankOnlyMasterRankDef(rank);
  const basePer3 = def?.troopPer3ExtraStat ?? 100;
  const extraStatTotal =
    (hero.bookBonusStats?.str ?? 0) +
    (hero.bookBonusStats?.int ?? 0) +
    (hero.bookBonusStats?.ldr ?? 0) +
    (hero.bookBonusStats?.agi ?? 0) +
    (hero.orbBonusStats?.str ?? 0) +
    (hero.orbBonusStats?.int ?? 0) +
    (hero.orbBonusStats?.ldr ?? 0) +
    (hero.orbBonusStats?.agi ?? 0) +
    (hero.attrKeywords?.reduce((s, k) => s + k.bonus, 0) ?? 0);
  // Rank 0 base trait matches IMG_8785: 추가 속성 3 포인트당 보유 병력 상한 100 증가 (when rank >= 1 or promoted)
  const hpCapBonus = rank > 0 ? Math.floor(extraStatTotal / 3) * basePer3 : 0;
  return {
    rank,
    meleeAtkBonus: def?.meleeAtkBonus ?? 0,
    bowAtkBonus: def?.bowAtkBonus ?? 0,
    defBonus: def?.defBonus ?? 0,
    bowDefBonus: def?.bowDefBonus ?? 0,
    critBonus: def?.critBonus ?? 0,
    hpCapBonus,
    dmgRedBonus: rank >= 3 ? 4 : 0,
    critDmgBonus: rank >= 5 ? 15 : 0,
  };
}

export function getRankOnlyMasterSpentTotals(hero: Pick<HeroInstance, 'id' | 'masterRankOnlyLevel'>) {
  const rank = getRankOnlyMasterLevel(hero);
  let shardsSpent = 0;
  let factionTokensSpent = 0;
  let goldSpent = 0;
  for (let i = 0; i < rank; i++) {
    const rk = RANK_ONLY_MASTER_RANKS[i];
    if (!rk) continue;
    goldSpent += rk.goldCost;
    if (rk.costType === 'SHARD') shardsSpent += rk.costCount;
    else factionTokensSpent += rk.costCount;
  }
  return { shardsSpent, factionTokensSpent, goldSpent };
}

// === 진형별 고유 진법 (12대 진형) ===
export const FORMATION_DOCTRINE_DEFS: Record<FormationId, FormationDoctrineDef> = {
  PURSUIT: {
    formationId: 'PURSUIT',
    name: '추행진',
    atkBase: 1,
    atkPerTier: 0.4,
    bowAtkBase: 0,
    bowAtkPerTier: 0.25,
    defBase: 0,
    defPerTier: 0.2,
    bowDefBase: 0,
    bowDefPerTier: 0.2,
    defenseTypeLabel: '추격 돌파',
    defenseTierStep: 8,
    baseEffectPct: 8.0,
    perLvEffectPct: 0.45,
    lv3ScaleMult: 1.5,
    combatTag: 'PURSUIT_CHAIN',
    primaryDesc: (pct, lv3Pct) =>
      `추행진 사용 시, 이동 후 적을 추격할 때 이동 1칸당 근접 피해가 ${pct.toFixed(1)}% 추가 증가합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `추행진 연계: 적 격파 시 기력 15를 회복하고 다음 돌격 피해가 ${pct.toFixed(1)}% 상승합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  SQUARE: {
    formationId: 'SQUARE',
    name: '방원진',
    atkBase: 0,
    atkPerTier: 0.2,
    bowAtkBase: 0,
    bowAtkPerTier: 0.2,
    defBase: 2,
    defPerTier: 0.45,
    bowDefBase: 2,
    bowDefPerTier: 0.4,
    defenseTypeLabel: '일반 방어',
    defenseTierStep: 7,
    baseEffectPct: 10.0,
    perLvEffectPct: 0.5,
    lv3ScaleMult: 1.5,
    combatTag: 'SHIELD_PHALANX',
    primaryDesc: (pct, lv3Pct) =>
      `방원진 사용 시, 전방 피격 피해가 ${pct.toFixed(1)}% 경감되며 인접 아군의 방어가 연동 상승합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `방원진 철벽: 방어 태세 유지 중 반격 피해율이 ${pct.toFixed(1)}% 강화됩니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  FISH: {
    formationId: 'FISH',
    name: '어린진',
    atkBase: 2,
    atkPerTier: 0.45,
    bowAtkBase: 0,
    bowAtkPerTier: 0.2,
    defBase: 1,
    defPerTier: 0.25,
    bowDefBase: 0,
    bowDefPerTier: 0.2,
    defenseTypeLabel: '돌파 저항',
    defenseTierStep: 8,
    baseEffectPct: 11.5,
    perLvEffectPct: 0.55,
    lv3ScaleMult: 1.5,
    combatTag: 'WEDGE_PIERCE',
    primaryDesc: (pct, lv3Pct) =>
      `어린진 사용 시, 중앙 전열 쐐기 돌파가 발동해 적 방어력을 ${pct.toFixed(1)}% 관통합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `어린진 쇄도: 전열 교전 시 첫 타격 피해율이 ${pct.toFixed(1)}% 추가 증가합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  ANHANG: {
    formationId: 'ANHANG',
    name: '안행진',
    atkBase: 1,
    atkPerTier: 0.25,
    bowAtkBase: 2,
    bowAtkPerTier: 0.45,
    defBase: 1,
    defPerTier: 0.25,
    bowDefBase: 2,
    bowDefPerTier: 0.35,
    defenseTypeLabel: '일반 방어',
    defenseTierStep: 8,
    baseEffectPct: 26.6,
    perLvEffectPct: 1.0,
    lv3ScaleMult: 1.5,
    combatTag: 'BOW_RANGE_EXTRA',
    primaryDesc: (pct, lv3Pct) =>
      `안행진 사용 시, 화살로 적을 사격하는 거리 감쇠 효과가 30% 줄어들고, 타깃에 피해율 ${pct.toFixed(1)}%의 추가 피해를 1회 입힙니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `안행진 사선 사격: 원거리 사격 치명타 피해가 ${pct.toFixed(1)}% 증가하며 아군 일제사 확률이 상승합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  CRANE: {
    formationId: 'CRANE',
    name: '학익진',
    atkBase: 1,
    atkPerTier: 0.3,
    bowAtkBase: 1,
    bowAtkPerTier: 0.35,
    defBase: 1,
    defPerTier: 0.25,
    bowDefBase: 1,
    bowDefPerTier: 0.3,
    defenseTypeLabel: '책략 방어',
    defenseTierStep: 8,
    baseEffectPct: 14.0,
    perLvEffectPct: 0.6,
    lv3ScaleMult: 1.5,
    combatTag: 'FLANK_SURROUND',
    primaryDesc: (pct, lv3Pct) =>
      `학익진 사용 시, 아군 2부대 이상이 적을 포위하면 양익 합동 피해가 ${pct.toFixed(1)}% 증가합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `학익진 협공: 후열 원거리·책략 유닛의 범위 피해율이 ${pct.toFixed(1)}% 강화됩니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  HEXAGRAM: {
    formationId: 'HEXAGRAM',
    name: '육화진',
    atkBase: 1,
    atkPerTier: 0.3,
    bowAtkBase: 1,
    bowAtkPerTier: 0.3,
    defBase: 1,
    defPerTier: 0.35,
    bowDefBase: 1,
    bowDefPerTier: 0.35,
    defenseTypeLabel: '균형 방어',
    defenseTierStep: 7,
    baseEffectPct: 12.0,
    perLvEffectPct: 0.5,
    lv3ScaleMult: 1.5,
    combatTag: 'HEXAGRAM_BALANCE',
    primaryDesc: (pct, lv3Pct) =>
      `육화진 사용 시, 공수 일체 호응으로 매 턴 시작 시 최대 병력의 ${(pct * 0.4).toFixed(1)}%를 회복하고 공·방이 ${pct.toFixed(1)}% 고르게 상승합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `육화진 회피연환: 회피 성공 시 반격 위력이 ${pct.toFixed(1)}% 상승합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  BAISHUI: {
    formationId: 'BAISHUI',
    name: '배수진',
    atkBase: 2,
    atkPerTier: 0.5,
    bowAtkBase: 2,
    bowAtkPerTier: 0.4,
    defBase: 0,
    defPerTier: 0.15,
    bowDefBase: 0,
    bowDefPerTier: 0.15,
    defenseTypeLabel: '결사 돌파',
    defenseTierStep: 9,
    baseEffectPct: 18.0,
    perLvEffectPct: 0.85,
    lv3ScaleMult: 1.5,
    combatTag: 'BAISHUI_FURY',
    primaryDesc: (pct, lv3Pct) =>
      `배수진 사용 시, 병력이 감소할수록 결사 화력이 증가하여 최대 ${pct.toFixed(1)}%의 추가 피해를 입힙니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `배수진 사생결단: 치명타 발동 시 피해 배율이 ${pct.toFixed(1)}% 추가 증폭됩니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  SNAKE: {
    formationId: 'SNAKE',
    name: '장사진',
    atkBase: 1,
    atkPerTier: 0.25,
    bowAtkBase: 1,
    bowAtkPerTier: 0.25,
    defBase: 1,
    defPerTier: 0.3,
    bowDefBase: 1,
    bowDefPerTier: 0.3,
    defenseTypeLabel: '기동 회피',
    defenseTierStep: 7,
    baseEffectPct: 9.5,
    perLvEffectPct: 0.45,
    lv3ScaleMult: 1.5,
    combatTag: 'VIPER_DODGE',
    primaryDesc: (pct, lv3Pct) =>
      `장사진 사용 시, 수미 호응으로 이동 후 회피율이 ${pct.toFixed(1)}% 상승하고 측면 기습 피해가 증가합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `장사진 유인: 적 공격 회피 시 즉시 ${pct.toFixed(1)}% 위력의 반격이 발동합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  ARROW: {
    formationId: 'ARROW',
    name: '봉시진',
    atkBase: 2,
    atkPerTier: 0.45,
    bowAtkBase: 2,
    bowAtkPerTier: 0.4,
    defBase: 1,
    defPerTier: 0.2,
    bowDefBase: 1,
    bowDefPerTier: 0.2,
    defenseTypeLabel: '화살 방어',
    defenseTierStep: 8,
    baseEffectPct: 4.5,
    perLvEffectPct: 0.21,
    lv3ScaleMult: 1.505,
    combatTag: 'CHARGE_ESCALATE',
    primaryDesc: (pct, lv3Pct) =>
      `봉시진 사용 시, 타깃에 돌격을 발동하면 돌격 피해가 단계별로 점차 증가하며, 최대 ${pct.toFixed(1)}%까지 증가합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `봉시진 화살촉 관통: 직선상 첫 타격 후 후속 적에게 ${(pct * 2.5).toFixed(1)}%의 관통 충격을 전달합니다(3레벨 진형 시 ${(lv3Pct * 2.5).toFixed(1)}%로 증가).`,
  },
  CRESCENT: {
    formationId: 'CRESCENT',
    name: '언월진',
    atkBase: 2,
    atkPerTier: 0.4,
    bowAtkBase: 1,
    bowAtkPerTier: 0.3,
    defBase: 1,
    defPerTier: 0.2,
    bowDefBase: 1,
    bowDefPerTier: 0.2,
    defenseTypeLabel: '기습 방어',
    defenseTierStep: 8,
    baseEffectPct: 12.5,
    perLvEffectPct: 0.65,
    lv3ScaleMult: 1.5,
    combatTag: 'CRESCENT_AMBUSH',
    primaryDesc: (pct, lv3Pct) =>
      `언월진 사용 시, 초승달 측면 기습으로 치명타 피해가 ${pct.toFixed(1)}% 증가하며 반격 피해가 강화됩니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `언월진 월아참: 일반·스킬 공격 시 ${pct.toFixed(1)}% 확률로 적의 방어를 무시한 일격을 가합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  BAGUA: {
    formationId: 'BAGUA',
    name: '팔괘진',
    atkBase: 1,
    atkPerTier: 0.2,
    bowAtkBase: 1,
    bowAtkPerTier: 0.35,
    defBase: 1,
    defPerTier: 0.3,
    bowDefBase: 2,
    bowDefPerTier: 0.4,
    defenseTypeLabel: '책략 방어',
    defenseTierStep: 6,
    baseEffectPct: 15.0,
    perLvEffectPct: 0.65,
    lv3ScaleMult: 1.5,
    combatTag: 'BAGUA_WARD',
    primaryDesc: (pct, lv3Pct) =>
      `팔괘진 사용 시, 생사문 전환으로 책략 위력이 ${pct.toFixed(1)}% 상승하고 적의 상태이상 적중률을 크게 낮춥니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `팔괘진 팔진도: 매 턴 아군 책략 방어가 상승하고 적 책략 피해를 ${pct.toFixed(1)}% 반사합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  IRON_BUCKET: {
    formationId: 'IRON_BUCKET',
    name: '철통진',
    atkBase: 0,
    atkPerTier: 0.2,
    bowAtkBase: 0,
    bowAtkPerTier: 0.2,
    defBase: 3,
    defPerTier: 0.5,
    bowDefBase: 3,
    bowDefPerTier: 0.5,
    defenseTypeLabel: '절대 방어',
    defenseTierStep: 6,
    baseEffectPct: 14.0,
    perLvEffectPct: 0.55,
    lv3ScaleMult: 1.5,
    combatTag: 'IRON_BASTION',
    primaryDesc: (pct, lv3Pct) =>
      `철통진 사용 시, 적의 치명타 피해를 ${pct.toFixed(1)}% 감쇄하고 혼란·기절에 대한 강력한 내성을 유지합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `철통진 반격벽: 피격 시 ${pct.toFixed(1)}%의 고정 방어 반격을 가합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  HWARYONG: {
    formationId: 'HWARYONG',
    name: '화룡진',
    atkBase: 2,
    atkPerTier: 0.45,
    bowAtkBase: 2,
    bowAtkPerTier: 0.4,
    defBase: 0,
    defPerTier: 0.2,
    bowDefBase: 0,
    bowDefPerTier: 0.2,
    defenseTypeLabel: '화공 돌파',
    defenseTierStep: 8,
    baseEffectPct: 16.0,
    perLvEffectPct: 0.75,
    lv3ScaleMult: 1.5,
    combatTag: 'HWARYONG_INFERNO',
    primaryDesc: (pct, lv3Pct) =>
      `화룡진 사용 시, 공격 및 화염·스킬 적중마다 맹화가 퍼져 ${pct.toFixed(1)}%의 추가 화공 피해를 입힙니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `화룡진 업화: 치명타 발생 시 적 방어력을 ${pct.toFixed(1)}% 연소 관통합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  SAMJAE: {
    formationId: 'SAMJAE',
    name: '삼재진',
    atkBase: 1,
    atkPerTier: 0.35,
    bowAtkBase: 1,
    bowAtkPerTier: 0.35,
    defBase: 1,
    defPerTier: 0.35,
    bowDefBase: 1,
    bowDefPerTier: 0.35,
    defenseTypeLabel: '삼재 균형',
    defenseTierStep: 7,
    baseEffectPct: 14.0,
    perLvEffectPct: 0.65,
    lv3ScaleMult: 1.5,
    combatTag: 'SAMJAE_HARMONY',
    primaryDesc: (pct, lv3Pct) =>
      `삼재진 사용 시, 천·지·인 삼재 호응으로 인접 아군의 공격·방어·책략 위력이 ${pct.toFixed(1)}% 상승합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `삼재진 연환기: 턴 개시마다 아군 기력이 추가 회복되고 합동기 피해가 ${pct.toFixed(1)}% 강화됩니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
  TAEGEUK: {
    formationId: 'TAEGEUK',
    name: '태극진',
    atkBase: 1,
    atkPerTier: 0.3,
    bowAtkBase: 2,
    bowAtkPerTier: 0.4,
    defBase: 2,
    defPerTier: 0.45,
    bowDefBase: 2,
    bowDefPerTier: 0.45,
    defenseTypeLabel: '음양 순환',
    defenseTierStep: 6,
    baseEffectPct: 15.0,
    perLvEffectPct: 0.65,
    lv3ScaleMult: 1.5,
    combatTag: 'TAEGEUK_CYCLE',
    primaryDesc: (pct, lv3Pct) =>
      `태극진 사용 시, 음양 순환으로 피격 피해 ${pct.toFixed(1)}%를 흡수·반사하고 상태이상 저항이 크게 오릅니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
    altDesc: (pct, lv3Pct) =>
      `태극진 만화경: 매 턴 아군 약화 효과를 1종 정화하고 책략 위력이 ${pct.toFixed(1)}% 상승합니다(3레벨 진형 시 ${lv3Pct.toFixed(1)}%로 증가).`,
  },
};

export function getDoctrineNextLevelExp(level: number): number {
  const lv = Math.max(1, Math.min(MAX_FORMATION_DOCTRINE_LEVEL, level));
  return 1000 + lv * 10; // Lv.21 -> 1210, Lv.24 -> 1240 matching screenshot scale cleanly
}

export function getFormationDoctrineProgress(
  formationId: FormationId,
  states?: Partial<Record<FormationId, FormationDoctrineProgress>>
): FormationDoctrineProgress {
  const saved = states?.[formationId];
  const level = Math.max(1, Math.min(MAX_FORMATION_DOCTRINE_LEVEL, Math.floor(saved?.level ?? 1)));
  const exp = Math.max(0, Math.floor(saved?.exp ?? 0));
  const variant = saved?.variant === 1 ? 1 : 0;
  return { level, exp, variant };
}

export function getFormationDoctrineComputed(
  formationId: FormationId,
  doctrineStates?: Partial<Record<FormationId, FormationDoctrineProgress>>,
  formationLevels?: Partial<Record<FormationId, number>>
) {
  const def = FORMATION_DOCTRINE_DEFS[formationId] ?? FORMATION_DOCTRINE_DEFS.PURSUIT;
  const prog = getFormationDoctrineProgress(formationId, doctrineStates);
  const fLv = Math.max(1, formationLevels?.[formationId] ?? 1);
  const tier = prog.level;
  const atkBonus = Math.floor(def.atkBase + (tier - 1) * def.atkPerTier * 0.35);
  const bowAtkBonus = Math.floor(def.bowAtkBase + (tier - 1) * def.bowAtkPerTier * 0.35);
  const defBonus = Math.floor(def.defBase + (tier - 1) * def.defPerTier * 0.35);
  const bowDefBonus = Math.floor(def.bowDefBase + (tier - 1) * def.bowDefPerTier * 0.35);
  const defenseTier = 1 + Math.floor((tier - 1) / Math.max(1, def.defenseTierStep));
  const effectPct = Number((def.baseEffectPct + (tier - 1) * def.perLvEffectPct).toFixed(1));
  const lv3EffectPct = Number((effectPct * def.lv3ScaleMult).toFixed(1));
  const nextExp = getDoctrineNextLevelExp(tier);
  const formationScale = 1 + (fLv - 1) * 0.12;
  const effectText =
    prog.variant === 1
      ? def.altDesc(effectPct * formationScale, lv3EffectPct * formationScale)
      : def.primaryDesc(effectPct * formationScale, lv3EffectPct * formationScale);

  return {
    def,
    level: tier,
    exp: prog.exp,
    nextExp,
    variant: prog.variant ?? 0,
    atkBonus,
    bowAtkBonus,
    defBonus,
    bowDefBonus,
    defenseTier,
    effectPct: Number((effectPct * formationScale).toFixed(1)),
    lv3EffectPct: Number((lv3EffectPct * formationScale).toFixed(1)),
    effectText,
  };
}

export function getCommanderStrengthSummary(
  hero: HeroInstance,
  doctrineStates?: Partial<Record<FormationId, FormationDoctrineProgress>>,
  formationLevels?: Partial<Record<FormationId, number>>,
  activeFormationId?: FormationId
) {
  const fid = activeFormationId ?? hero.formationId ?? 'PURSUIT';
  const doc = getFormationDoctrineComputed(fid, doctrineStates, formationLevels);
  const rankOnly = getRankOnlyMasterBonuses(hero);
  const gongsunRank = isMasterEligibleHero(hero.id) ? Math.max(0, hero.gongsunMasterRank ?? 0) : 0;

  // Include active doctrine + rank bonuses so '군장 강도' reflects progression directly
  const atkBonus = doc.atkBonus + rankOnly.meleeAtkBonus + (gongsunRank >= 3 ? 20 : 0);
  const bowAtkBonus = doc.bowAtkBonus + rankOnly.bowAtkBonus + (gongsunRank >= 5 ? 20 : 0);
  const defBonus = doc.defBonus + rankOnly.defBonus;
  const bowDefBonus = doc.bowDefBonus + rankOnly.bowDefBonus + (gongsunRank >= 5 ? 20 : 0);

  return {
    atkBonus,
    bowAtkBonus,
    defBonus,
    bowDefBonus,
  };
}

// === 장재 · 속성 키워드 습득 ===
export const ATTR_KEYWORD_TEMPLATES: {
  id: string;
  label: string;
  statKey: keyof CoreStats;
  statName: string;
  maxBonus: number;
}[] = [
  { id: 'kw_tongsol', label: '천군통솔', statKey: 'ldr', statName: '통솔', maxBonus: 12 },
  { id: 'kw_muryeok', label: '백전무용', statKey: 'str', statName: '무력', maxBonus: 12 },
  { id: 'kw_jiryek', label: '신기묘산', statKey: 'int', statName: '지력', maxBonus: 12 },
  { id: 'kw_mincheop', label: '질풍신속', statKey: 'agi', statName: '민첩', maxBonus: 12 },
];

export function getHeroAttrKeywordBonusStats(hero?: Pick<HeroInstance, 'attrKeywords'> | null): CoreStats {
  const out: CoreStats = { str: 0, int: 0, ldr: 0, agi: 0 };
  for (const kw of hero?.attrKeywords ?? []) {
    if (kw.statKey in out) {
      out[kw.statKey] += kw.bonus;
    }
  }
  return out;
}

export function rollHeroAttrKeywords(
  hero: HeroInstance,
  rolls: number,
  seedHint = Date.now()
): { nextKeywords: HeroAttrKeywordEntry[]; gainedText: string; isMaxed: boolean } {
  const map = new Map<string, HeroAttrKeywordEntry>();
  for (const k of hero.attrKeywords ?? []) {
    map.set(k.id, { ...k });
  }

  let gainsCount = 0;
  let s = (seedHint ^ (hero.id.charCodeAt(0) * 97)) >>> 0;
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  for (let i = 0; i < rolls; i++) {
    const candidates = ATTR_KEYWORD_TEMPLATES.filter((t) => (map.get(t.id)?.bonus ?? 0) < t.maxBonus);
    if (candidates.length === 0) break;
    const picked = candidates[Math.floor(nextRand() * candidates.length)];
    const cur = map.get(picked.id);
    const inc = nextRand() < 0.35 ? 2 : 1;
    const nextVal = Math.min(picked.maxBonus, (cur?.bonus ?? 0) + inc);
    map.set(picked.id, {
      id: picked.id,
      label: picked.label,
      statKey: picked.statKey,
      bonus: nextVal,
    });
    gainsCount += 1;
  }

  const nextKeywords = Array.from(map.values());
  const isMaxed = ATTR_KEYWORD_TEMPLATES.every(
    (t) => (map.get(t.id)?.bonus ?? 0) >= t.maxBonus
  );

  return {
    nextKeywords,
    gainedText:
      gainsCount > 0
        ? `장재·속성 ${gainsCount}회 연마 완료! (${nextKeywords
            .map((k) => `${k.label} +${k.bonus}`)
            .join(' · ')})`
        : '모든 장재 키워드가 최고치에 도달했습니다.',
    isMaxed,
  };
}

// === 군쟁 · 치명타 효과 ===
export const CRIT_TRAIT_CAPS = {
  normalCritPct: 12.0,
  rangedCritPct: 14.0,
  skillCritPct: 12.0,
  critHealTroopsChance: 10.0,
  critHealTroopsAmt: 220,
  critHealHpChance: 10.0,
  critHealHpAmt: 3,
} as const;

export function hasAnyCritTrait(crit?: HeroCritTraitsState | null): boolean {
  if (!crit) return false;
  return (
    (crit.normalCritPct ?? 0) > 0 ||
    (crit.rangedCritPct ?? 0) > 0 ||
    (crit.skillCritPct ?? 0) > 0 ||
    (crit.critHealTroopsChance ?? 0) > 0 ||
    (crit.critHealHpChance ?? 0) > 0
  );
}

export function areCritTraitsMaxed(crit?: HeroCritTraitsState | null): boolean {
  if (!crit) return false;
  return (
    (crit.normalCritPct ?? 0) >= CRIT_TRAIT_CAPS.normalCritPct &&
    (crit.rangedCritPct ?? 0) >= CRIT_TRAIT_CAPS.rangedCritPct &&
    (crit.skillCritPct ?? 0) >= CRIT_TRAIT_CAPS.skillCritPct &&
    (crit.critHealTroopsChance ?? 0) >= CRIT_TRAIT_CAPS.critHealTroopsChance &&
    (crit.critHealHpChance ?? 0) >= CRIT_TRAIT_CAPS.critHealHpChance
  );
}

export function formatCritTraitLines(crit?: HeroCritTraitsState | null): { key: string; text: string; highlight: string }[] {
  if (!crit) return [];
  const lines: { key: string; text: string; highlight: string }[] = [];
  if ((crit.normalCritPct ?? 0) > 0) {
    lines.push({
      key: 'normalCritPct',
      highlight: `${crit.normalCritPct!.toFixed(2)}%`,
      text: `일반 공격 시 ${crit.normalCritPct!.toFixed(2)}% 확률로 치명타가 발생합니다`,
    });
  }
  if ((crit.rangedCritPct ?? 0) > 0) {
    lines.push({
      key: 'rangedCritPct',
      highlight: `${crit.rangedCritPct!.toFixed(2)}%`,
      text: `평사, 기사 시 ${crit.rangedCritPct!.toFixed(2)}% 확률로 치명타가 발생합니다`,
    });
  }
  if ((crit.skillCritPct ?? 0) > 0) {
    lines.push({
      key: 'skillCritPct',
      highlight: `${crit.skillCritPct!.toFixed(2)}%`,
      text: `액티브 스킬 시 ${crit.skillCritPct!.toFixed(2)}% 확률로 치명타가 발생합니다`,
    });
  }
  if ((crit.critHealTroopsChance ?? 0) > 0) {
    const amt = crit.critHealTroopsAmt ?? 115;
    lines.push({
      key: 'critHealTroops',
      highlight: `${crit.critHealTroopsChance!.toFixed(2)}%`,
      text: `일반 공격, 평사, 스킬로 치명타가 발동되면 ${crit.critHealTroopsChance!.toFixed(2)}% 확률로 ${amt} 부상병이 회복되며, 매턴 최대 1회 적용됩니다`,
    });
  }
  if ((crit.critHealHpChance ?? 0) > 0) {
    const amt = crit.critHealHpAmt ?? 1;
    lines.push({
      key: 'critHealHp',
      highlight: `${crit.critHealHpChance!.toFixed(2)}%`,
      text: `일반 공격, 평사, 스킬로 치명타가 발동되면 ${crit.critHealHpChance!.toFixed(2)}% 확률로 ${amt} 체력이 회복되며, 매턴 최대 1회 적용됩니다`,
    });
  }
  return lines;
}

export function rollHeroCritTraits(
  current: HeroCritTraitsState | undefined,
  rolls: number,
  seedHint = Date.now()
): { nextCrit: HeroCritTraitsState; gainedCount: number } {
  const next: HeroCritTraitsState = { ...(current ?? {}) };
  let s = (seedHint ^ 0x517cc1b7) >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  let gainedCount = 0;
  const buckets = ['normal', 'ranged', 'skill', 'healTroops', 'healHp'] as const;

  for (let i = 0; i < rolls; i++) {
    const available = buckets.filter((b) => {
      if (b === 'normal') return (next.normalCritPct ?? 0) < CRIT_TRAIT_CAPS.normalCritPct;
      if (b === 'ranged') return (next.rangedCritPct ?? 0) < CRIT_TRAIT_CAPS.rangedCritPct;
      if (b === 'skill') return (next.skillCritPct ?? 0) < CRIT_TRAIT_CAPS.skillCritPct;
      if (b === 'healTroops') return (next.critHealTroopsChance ?? 0) < CRIT_TRAIT_CAPS.critHealTroopsChance;
      return (next.critHealHpChance ?? 0) < CRIT_TRAIT_CAPS.critHealHpChance;
    });
    if (available.length === 0) break;
    const pick = available[Math.floor(rand() * available.length)];
    gainedCount += 1;
    if (pick === 'normal') {
      const add = 1.2 + rand() * 1.6;
      next.normalCritPct = Math.min(
        CRIT_TRAIT_CAPS.normalCritPct,
        Number(((next.normalCritPct ?? 0) + add).toFixed(2))
      );
    } else if (pick === 'ranged') {
      const add = 1.4 + rand() * 1.8;
      next.rangedCritPct = Math.min(
        CRIT_TRAIT_CAPS.rangedCritPct,
        Number(((next.rangedCritPct ?? 0) + add).toFixed(2))
      );
    } else if (pick === 'skill') {
      const add = 1.1 + rand() * 1.5;
      next.skillCritPct = Math.min(
        CRIT_TRAIT_CAPS.skillCritPct,
        Number(((next.skillCritPct ?? 0) + add).toFixed(2))
      );
    } else if (pick === 'healTroops') {
      const add = 1.0 + rand() * 1.2;
      next.critHealTroopsChance = Math.min(
        CRIT_TRAIT_CAPS.critHealTroopsChance,
        Number(((next.critHealTroopsChance ?? 0) + add).toFixed(2))
      );
      next.critHealTroopsAmt = Math.min(
        CRIT_TRAIT_CAPS.critHealTroopsAmt,
        Math.max(115, Math.round(95 + (next.critHealTroopsChance / CRIT_TRAIT_CAPS.critHealTroopsChance) * 125))
      );
    } else {
      const add = 0.9 + rand() * 1.1;
      next.critHealHpChance = Math.min(
        CRIT_TRAIT_CAPS.critHealHpChance,
        Number(((next.critHealHpChance ?? 0) + add).toFixed(2))
      );
      next.critHealHpAmt = Math.min(
        CRIT_TRAIT_CAPS.critHealHpAmt,
        next.critHealHpChance >= 8 ? 3 : next.critHealHpChance >= 5.5 ? 2 : 1
      );
    }
  }

  return { nextCrit: next, gainedCount };
}

export const FORMATION_GRID_ORDER: FormationId[] = [
  'PURSUIT',
  'SQUARE',
  'FISH',
  'ANHANG',
  'CRANE',
  'HEXAGRAM',
  'BAISHUI',
  'SNAKE',
  'ARROW',
  'CRESCENT',
  'BAGUA',
  'IRON_BUCKET',
  'HWARYONG',
  'SAMJAE',
  'TAEGEUK',
];

export const FORMATION_GRID_LABEL: Record<FormationId, { short: string; glyph: string }> = {
  PURSUIT: { short: '추행', glyph: '▲' },
  SQUARE: { short: '방원', glyph: '◯' },
  FISH: { short: '어린', glyph: '︽' },
  ANHANG: { short: '안행', glyph: '∨' },
  CRANE: { short: '학익', glyph: 'Ψ' },
  HEXAGRAM: { short: '육화', glyph: '✡' },
  BAISHUI: { short: '배수', glyph: '≈' },
  SNAKE: { short: '장사', glyph: '§' },
  ARROW: { short: '봉시', glyph: '⬆' },
  CRESCENT: { short: '언월', glyph: '☽' },
  BAGUA: { short: '팔괘', glyph: '☯' },
  IRON_BUCKET: { short: '철통', glyph: '⛨' },
  HWARYONG: { short: '화룡', glyph: '炎' },
  SAMJAE: { short: '삼재', glyph: '三' },
  TAEGEUK: { short: '태극', glyph: '太' },
};

export function getHeroFormationSlotsDisplay(hero: HeroInstance): [FormationId, FormationId, FormationId] {
  if (hero.formationAcquisitionSlots && hero.formationAcquisitionSlots.length === 3) {
    return hero.formationAcquisitionSlots.map((f) =>
      f && f in FORMATIONS ? f : 'PURSUIT'
    ) as [FormationId, FormationId, FormationId];
  }
  const active = hero.formationId && hero.formationId in FORMATIONS ? hero.formationId : 'PURSUIT';
  const extra = hero.extraFormationId && hero.extraFormationId in FORMATIONS ? hero.extraFormationId : active;
  return [active, extra, 'PURSUIT'];
}
