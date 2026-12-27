import { ELEMENT_INFO, HERO_TEMPLATES, SKILLS, TROOP_CLASSES } from '../../data/gameData';
import {
  BattleHeroDeathCostEntry,
  BattleHeroTroopReport,
  BattleRecoveryReport,
  BattleUnit,
  ElementType,
  GameSaveState,
  HeroInstance,
  SkillDef,
} from '../../types/game';
import {
  appendFinanceLedgerEntry,
  canAffordFinanceCost,
  computeEfficiencyDiscounts,
  computeHeroMaxTroops,
  findAssignedSpecialRegiment,
  getHeroTroopCounts,
  getHeroTroopResources,
} from './lordFinanceSystem';

export type BattleHealKind =
  | 'INSTANT'
  | 'HOT'
  | 'ON_HIT'
  | 'CONDITIONAL'
  | 'SELF_ONLY';

export type TreatmentMode = 'FULL' | 'SELECTED' | 'PARTIAL' | 'FREE' | 'DEFER';

export interface ElementAffinityEval {
  heroElement: ElementType;
  skillElement: ElementType;
  relation: 'MATCH' | 'GENERATE' | 'NEUTRAL' | 'OPPOSE';
  score: number; // 0..100
  multiplier: number; // 0.70 | 0.85 | 1.00 | 1.20 | 1.50
  tierLabel: string;
}

export interface BattleHealCalculation {
  finalHeal: number;
  baseHeal: number;
  affinityScore: number;
  affinityMult: number;
  skillMult: number;
  traitMult: number;
  bonusMult: number;
  capLimit: number;
  blockedReason?: 'DEAD_UNIT' | 'NO_MISSING_HP' | 'START_CAP_REACHED' | 'DUPLICATE_TURN' | 'NO_HEAL_SKILL';
}

export interface FreeHealCoverageResult {
  coveredTroops: number;
  fullFree: boolean;
  providerHeroIds: string[];
  skillNames: string[];
  reason: string;
}

export interface WoundedTreatmentQuote {
  heroId: string;
  heroName: string;
  woundedTroops: number;
  treatCount: number;
  freeCoveredTroops: number;
  billableTroops: number;
  goldCost: number;
  foodCost: number;
  munitionsCost: number;
  herbsUsed: number;
  baseGoldBeforeDiscounts: number;
  affinityDiscountPct: number;
  facilityDiscountPct: number;
  warArtDiscountPct: number;
  medicalSkillNames: string[];
  freeReason: string | null;
  discountReasons: string[];
  isSpecialTier: boolean;
}

const MEDICAL_TRAIT_KEYWORDS = ['의술', '치유', '군의', '청낭', '화타', '인덕', '생명', '회복', '태평'];
const SELF_ONLY_HEAL_EFFECT_KINDS = new Set(['SELF_HEAL_PCT']);

const AFFINITY_MULTIPLIER_TABLE: { min: number; max: number; mult: number; label: string }[] = [
  { min: 0, max: 19, mult: 0.7, label: '미약 (0~19)' },
  { min: 20, max: 39, mult: 0.85, label: '보통 이하 (20~39)' },
  { min: 40, max: 59, mult: 1.0, label: '표준 (40~59)' },
  { min: 60, max: 79, mult: 1.2, label: '친화 (60~79)' },
  { min: 80, max: 100, mult: 1.5, label: '극친화 (80~100)' },
];

export const MAX_DEATH_FEE_HISTORY = 30;
export const SINGLE_CAST_HEAL_MAX_RATIO = 0.45; // 단일 회복 상한: 최대 병력의 45%

/**
 * 오행 친화력 점수(0..100) → 회복 계수(0.70 ~ 1.50) 변환
 */
export function getElementAffinityHealMultiplier(score: number): {
  multiplier: number;
  tierLabel: string;
} {
  const clamped = Math.max(0, Math.min(100, Math.round(Number.isFinite(score) ? score : 50)));
  const row =
    AFFINITY_MULTIPLIER_TABLE.find((r) => clamped >= r.min && clamped <= r.max) ??
    AFFINITY_MULTIPLIER_TABLE[2];
  return { multiplier: row.mult, tierLabel: row.label };
}

/**
 * 기존 장수 데이터(element, elementLevel 1..5, affection 0..100)와 ELEMENT_INFO 상성으로
 * 오행 친화력 점수(0..100) 및 회복 계수를 계산 (전투 피해량에는 일절 미적용)
 */
export function computeHeroElementAffinityScore(
  hero: Pick<HeroInstance, 'id' | 'elementLevel' | 'affection'> & { element?: ElementType },
  targetElement: ElementType,
  explicitScoreOverride?: number
): ElementAffinityEval {
  const tpl = HERO_TEMPLATES[hero.id];
  const heroElement: ElementType = hero.element ?? tpl?.element ?? 'WOOD';
  const skillElement: ElementType = targetElement ?? heroElement;
  const info = ELEMENT_INFO[heroElement] ?? ELEMENT_INFO.WOOD;

  let relation: ElementAffinityEval['relation'] = 'NEUTRAL';
  if (heroElement === skillElement) {
    relation = 'MATCH';
  } else if (info.beats === skillElement) {
    relation = 'GENERATE';
  } else if (info.weakTo === skillElement) {
    relation = 'OPPOSE';
  }

  let score: number;
  if (typeof explicitScoreOverride === 'number' && Number.isFinite(explicitScoreOverride)) {
    score = Math.max(0, Math.min(100, Math.round(explicitScoreOverride)));
  } else {
    const elemLv = Math.max(1, Math.min(5, hero.elementLevel ?? 1));
    const aff = Math.max(0, Math.min(100, hero.affection ?? 10));
    const rawMatch = 44 + (elemLv - 1) * 11 + Math.round((aff / 100) * 12); // Lv1/0=44, Lv3/50=72, Lv5/100=100
    if (relation === 'MATCH') {
      score = rawMatch;
    } else if (relation === 'GENERATE') {
      score = Math.round(rawMatch * 0.65);
    } else if (relation === 'NEUTRAL') {
      score = Math.round(rawMatch * 0.45);
    } else {
      score = Math.round(rawMatch * 0.25);
    }
  }
  score = Math.max(0, Math.min(100, score));
  const { multiplier, tierLabel } = getElementAffinityHealMultiplier(score);

  return {
    heroElement,
    skillElement,
    relation,
    score,
    multiplier,
    tierLabel,
  };
}

/**
 * 장수 보유/장착 스킬 중 실제 회복 기능을 가진 스킬 목록 조회 (중복 제거)
 */
export function getHeroHealSkills(hero: HeroInstance): SkillDef[] {
  const ids = new Set<string>();
  const tpl = HERO_TEMPLATES[hero.id];
  if (tpl?.signatureSkillId) ids.add(tpl.signatureSkillId);
  for (const id of hero.baseSkillIds ?? []) ids.add(id);
  for (const id of hero.equippedSkillIds ?? []) ids.add(id);
  for (const id of hero.learnedSkillIds ?? []) ids.add(id);
  for (const id of hero.equippedTrainingSkillIds ?? []) ids.add(id);

  const out: SkillDef[] = [];
  for (const id of ids) {
    const sk = SKILLS[id];
    if (!sk) continue;
    const hasHealExtra = (sk.extraEffects ?? []).some(
      (ef) =>
        ef.kind === 'SELF_HEAL_PCT' ||
        ef.kind === 'ALLY_HEAL_PCT' ||
        ef.kind === 'ALLY_HEAL_MAG' ||
        ef.kind === 'ADJACENT_ALLY_HEAL_PCT'
    );
    if (sk.type === 'HEAL' || hasHealExtra) {
      out.push(sk);
    }
  }
  return out;
}

/**
 * 스킬의 회복 분류(즉시/지속/피격 후/조건부/자기 전용) 판별
 */
export function classifySkillHealKind(skill: SkillDef): BattleHealKind {
  if (skill.type === 'HEAL') {
    if (skill.aoeRadius === 0 && skill.range === 0) return 'SELF_ONLY';
    return 'INSTANT';
  }
  const extras = skill.extraEffects ?? [];
  if (extras.some((ef) => SELF_ONLY_HEAL_EFFECT_KINDS.has(ef.kind))) {
    return 'SELF_ONLY';
  }
  if (extras.some((ef) => ef.kind === 'ALLY_HEAL_PCT' || ef.kind === 'ALLY_HEAL_MAG')) {
    return 'CONDITIONAL';
  }
  return 'INSTANT';
}

/**
 * 장수 특성·패시브 기반 회복 보정 계수 (최대 1.40 상한)
 */
export function computeHeroMedicalTraitMultiplier(hero: Pick<HeroInstance, 'id' | 'activeTraits'>): number {
  const tpl = HERO_TEMPLATES[hero.id];
  const traits = new Set([...(tpl?.innateTraits ?? []), ...(hero.activeTraits ?? [])]);
  let mult = 1.0;
  for (const tr of traits) {
    if (MEDICAL_TRAIT_KEYWORDS.some((kw) => tr.includes(kw))) {
      mult += 0.1;
    }
  }
  return Math.min(1.4, Number(mult.toFixed(2)));
}

/**
 * 전투 중 최종 회복량 단일 계산식
 * 최종 회복량 = 기본 회복량 × 오행 친화력 계수 × 스킬 레벨 계수 × 특성 계수 × 외부 보정 계수
 * - 사망 유닛(hp <= 0) 회복 불가
 * - 최대 병력(maxHp) 및 전투 시작 병력(battleStartHp) 초과 불가
 * - 단일 시전 상한(최대 병력의 45%)으로 무한 회복 방지
 */
export function computeBattleHealAmount(params: {
  caster: {
    id: string;
    element?: ElementType;
    elementLevel?: number;
    affection?: number;
    activeTraits?: string[];
  };
  skill?: SkillDef;
  skillLevel?: number;
  baseHeal: number;
  targetCurrentHp: number;
  targetMaxHp: number;
  targetBattleStartHp?: number;
  externalBonusMult?: number;
  explicitAffinityScore?: number;
  currentTurn?: number;
  lastHealTurn?: number;
}): BattleHealCalculation {
  const {
    caster,
    skill,
    skillLevel = 1,
    baseHeal,
    targetCurrentHp,
    targetMaxHp,
    targetBattleStartHp,
    externalBonusMult = 1.0,
    explicitAffinityScore,
    currentTurn,
    lastHealTurn,
  } = params;

  if (targetCurrentHp <= 0) {
    return {
      finalHeal: 0,
      baseHeal,
      affinityScore: 0,
      affinityMult: 0,
      skillMult: 0,
      traitMult: 1,
      bonusMult: externalBonusMult,
      capLimit: 0,
      blockedReason: 'DEAD_UNIT',
    };
  }
  if (
    typeof currentTurn === 'number' &&
    typeof lastHealTurn === 'number' &&
    lastHealTurn === currentTurn
  ) {
    return {
      finalHeal: 0,
      baseHeal,
      affinityScore: 0,
      affinityMult: 0,
      skillMult: 0,
      traitMult: 1,
      bonusMult: externalBonusMult,
      capLimit: 0,
      blockedReason: 'DUPLICATE_TURN',
    };
  }

  const maxAllowedHp = Math.min(
    targetMaxHp,
    typeof targetBattleStartHp === 'number' && targetBattleStartHp > 0
      ? Math.min(targetMaxHp, targetBattleStartHp)
      : targetMaxHp
  );
  const missingHp = Math.max(0, maxAllowedHp - targetCurrentHp);
  if (missingHp <= 0) {
    const reason =
      targetCurrentHp < targetMaxHp && typeof targetBattleStartHp === 'number'
        ? 'START_CAP_REACHED'
        : 'NO_MISSING_HP';
    return {
      finalHeal: 0,
      baseHeal,
      affinityScore: 0,
      affinityMult: 1,
      skillMult: 1,
      traitMult: 1,
      bonusMult: externalBonusMult,
      capLimit: 0,
      blockedReason: reason,
    };
  }

  const skillElement: ElementType =
    skill?.element ?? caster.element ?? HERO_TEMPLATES[caster.id]?.element ?? 'WOOD';
  const aff = computeHeroElementAffinityScore(
    {
      id: caster.id,
      element: caster.element,
      elementLevel: caster.elementLevel ?? 1,
      affection: caster.affection ?? 10,
    },
    skillElement,
    explicitAffinityScore
  );

  // 스킬 레벨 계수: Lv.1 = 1.00, 레벨당 +10% (최대 1.90)
  const lv = Math.max(1, Math.min(10, Math.round(skillLevel)));
  const skillMult = Number((1 + (lv - 1) * 0.1).toFixed(2));
  const traitMult = computeHeroMedicalTraitMultiplier({
    id: caster.id,
    activeTraits: caster.activeTraits ?? [],
  });
  const safeExternal = Math.max(0.5, Math.min(2.0, externalBonusMult));
  const rawHeal = Math.max(
    0,
    Math.round(Math.max(0, baseHeal) * aff.multiplier * skillMult * traitMult * safeExternal)
  );
  const singleCastCap = Math.max(1, Math.round(targetMaxHp * SINGLE_CAST_HEAL_MAX_RATIO));
  const capLimit = Math.min(missingHp, singleCastCap);
  const finalHeal = Math.min(rawHeal, capLimit);

  return {
    finalHeal,
    baseHeal,
    affinityScore: aff.score,
    affinityMult: aff.multiplier,
    skillMult,
    traitMult,
    bonusMult: safeExternal,
    capLimit,
  };
}

/**
 * BattleUnit 전용 자체 회복 실행 (동일 턴 중복 차단 + 전투 시작 병력 상한 + 사망 유닛 차단)
 */
export function applySelfHealToBattleUnit(params: {
  unit: BattleUnit;
  skill?: SkillDef;
  skillLevel?: number;
  baseHeal: number;
  currentTurn: number;
  healKind: BattleHealKind;
  hpThresholdRatio?: number;
  externalBonusMult?: number;
}): BattleHealCalculation {
  const {
    unit,
    skill,
    skillLevel = 1,
    baseHeal,
    currentTurn,
    healKind,
    hpThresholdRatio = 0.65,
    externalBonusMult = 1.0,
  } = params;

  if (unit.hp <= 0) {
    return {
      finalHeal: 0,
      baseHeal,
      affinityScore: 0,
      affinityMult: 0,
      skillMult: 0,
      traitMult: 1,
      bonusMult: externalBonusMult,
      capLimit: 0,
      blockedReason: 'DEAD_UNIT',
    };
  }
  if (healKind === 'CONDITIONAL' && unit.hp / Math.max(1, unit.stats.maxHp) > hpThresholdRatio) {
    return {
      finalHeal: 0,
      baseHeal,
      affinityScore: 0,
      affinityMult: 1,
      skillMult: 1,
      traitMult: 1,
      bonusMult: externalBonusMult,
      capLimit: 0,
      blockedReason: 'NO_MISSING_HP',
    };
  }
  if (!skill && !unit.traits.some((t) => MEDICAL_TRAIT_KEYWORDS.some((kw) => t.includes(kw)))) {
    return {
      finalHeal: 0,
      baseHeal,
      affinityScore: 0,
      affinityMult: 1,
      skillMult: 1,
      traitMult: 1,
      bonusMult: externalBonusMult,
      capLimit: 0,
      blockedReason: 'NO_HEAL_SKILL',
    };
  }

  const calc = computeBattleHealAmount({
    caster: {
      id: unit.heroId,
      element: unit.element,
      elementLevel: unit.elementLevel ?? 1,
      affection: unit.affection ?? 10,
      activeTraits: unit.traits,
    },
    skill,
    skillLevel,
    baseHeal,
    targetCurrentHp: unit.hp,
    targetMaxHp: unit.stats.maxHp,
    targetBattleStartHp: unit.battleStartHp ?? unit.stats.maxHp,
    externalBonusMult,
    currentTurn,
    lastHealTurn: unit.lastSelfHealTurn,
  });

  if (calc.finalHeal > 0) {
    unit.hp = Math.min(unit.battleStartHp ?? unit.stats.maxHp, Math.min(unit.stats.maxHp, unit.hp + calc.finalHeal));
    unit.inBattleHealedTotal = (unit.inBattleHealedTotal ?? 0) + calc.finalHeal;
    unit.lastSelfHealTurn = currentTurn;
  }
  return calc;
}

/**
 * 전투 종료 후 병력 3분류: 생존 병력 / 부상 병력 / 전사 병력
 * 절대 불변식: startTroops === survivingTroops + woundedTroops + deadTroops
 * 기존 15% 부상병 생환 보장 규칙과 중복 계산 없이 호환
 */
export function classifyBattleTroopCasualties(params: {
  startTroops: number;
  endRatio: number; // 0..1 (전투 중 회복이 이미 반영된 최종 잔존 비율)
  maxTroops: number;
  isFallen?: boolean;
  woundedRecoveryShare?: number; // 손실분 중 부상(치료 가능) 비율, 기본 0.65
}): {
  startTroops: number;
  survivingTroops: number;
  woundedTroops: number;
  deadTroops: number;
  isFallen: boolean;
} {
  const maxTroops = Math.max(1, Math.round(params.maxTroops));
  const startTroops = Math.max(0, Math.min(maxTroops, Math.round(params.startTroops)));
  if (startTroops <= 0) {
    return {
      startTroops: 0,
      survivingTroops: 0,
      woundedTroops: 0,
      deadTroops: 0,
      isFallen: Boolean(params.isFallen),
    };
  }

  const clampedRatio = Math.max(0, Math.min(1, Number.isFinite(params.endRatio) ? params.endRatio : 0));
  const rawSurviving = Math.min(startTroops, Math.round(maxTroops * clampedRatio));
  const isFallen = Boolean(params.isFallen || rawSurviving <= 0);

  // 기존 15% 부상병 생환 보장 규칙: 전멸/대패 시 최소 15%(단 시작 병력 이내)를 부상병(치료 가능)으로 보존
  const guaranteedSurvivorsFloor = Math.min(startTroops, Math.round(maxTroops * 0.15));
  const share = Math.max(0.3, Math.min(0.85, params.woundedRecoveryShare ?? 0.65));

  if (rawSurviving === 0) {
    const woundedTroops = guaranteedSurvivorsFloor;
    const deadTroops = Math.max(0, startTroops - woundedTroops);
    return {
      startTroops,
      survivingTroops: 0,
      woundedTroops,
      deadTroops,
      isFallen: true,
    };
  }

  const totalLost = Math.max(0, startTroops - rawSurviving);
  let woundedTroops = Math.round(totalLost * share);
  if (rawSurviving + woundedTroops < guaranteedSurvivorsFloor) {
    woundedTroops = Math.min(totalLost, guaranteedSurvivorsFloor - rawSurviving);
  }
  const deadTroops = Math.max(0, totalLost - woundedTroops);

  return {
    startTroops,
    survivingTroops: rawSurviving,
    woundedTroops,
    deadTroops,
    isFallen,
  };
}

/**
 * 실제 보유한 의술/회복 스킬 및 특성 기반 무료 치료 범위 산정
 * - 자기 부대 전용 스킬(SELF_ONLY)은 타 장수에게 적용 불가
 * - 광역/군의관 스킬(aoeRadius >= 1 또는 tac_battle_medic/bk_qingnang_heal 등)은 아군 다수 지원
 */
export function evaluateFreeHealingCoverage(
  targetHeroId: string,
  woundedTroops: number,
  squadRoster: Record<string, HeroInstance>
): FreeHealCoverageResult {
  const wounded = Math.max(0, Math.round(woundedTroops));
  if (wounded <= 0) {
    return {
      coveredTroops: 0,
      fullFree: false,
      providerHeroIds: [],
      skillNames: [],
      reason: '부상병 없음',
    };
  }

  let covered = 0;
  const providerHeroIds: string[] = [];
  const skillNames: string[] = [];

  for (const hero of Object.values(squadRoster)) {
    if (hero.isFallenInBattle) continue;
    const isSelf = hero.id === targetHeroId;
    const healSkills = getHeroHealSkills(hero);
    if (healSkills.length === 0) continue;

    let heroCapacity = 0;
    const usedNames: string[] = [];
    for (const sk of healSkills) {
      const kind = classifySkillHealKind(sk);
      const isMedicSkill =
        sk.type === 'HEAL' &&
        (sk.aoeRadius >= 1 ||
          sk.id === 'tac_battle_medic' ||
          sk.id === 'tac_calm' ||
          sk.id === 'bk_qingnang_heal' ||
          sk.id === 'sig_benevolence' ||
          sk.id === 'sig_zhangliang_taiping_edict' ||
          sk.id === 'sig_qiao_water_elegy' ||
          sk.id === 'sig_feiyi_harmony_scroll');

      if (!isSelf && (kind === 'SELF_ONLY' || !isMedicSkill)) {
        // 자기 부대 전용 스킬은 타 장수에게 절대 적용하지 않음
        continue;
      }

      const skLv = Math.max(1, hero.skillLevels?.[sk.id] ?? 1);
      const aff = computeHeroElementAffinityScore(hero, sk.element);
      const baseCap = sk.type === 'HEAL' ? (sk.aoeRadius >= 1 ? 140 : 95) : 55;
      const cap = Math.round(baseCap * (1 + (skLv - 1) * 0.12) * Math.min(1.3, aff.multiplier));
      heroCapacity += isSelf ? cap : Math.round(cap * 0.75);
      usedNames.push(sk.name);
    }

    if (heroCapacity > 0) {
      covered += heroCapacity;
      providerHeroIds.push(hero.id);
      for (const n of usedNames) {
        if (!skillNames.includes(n)) skillNames.push(n);
      }
    }
  }

  const coveredTroops = Math.min(wounded, covered);
  const fullFree = coveredTroops >= wounded;
  const reason =
    coveredTroops <= 0
      ? '무료 치료 가능 스킬 없음'
      : fullFree
      ? `의술·회복 스킬 전액 무료 치료 (${skillNames.slice(0, 2).join(', ')})`
      : `의술·회복 스킬 부분 무료 치료 ${coveredTroops.toLocaleString()}명 (${skillNames.slice(0, 2).join(', ')})`;

  return {
    coveredTroops,
    fullFree,
    providerHeroIds,
    skillNames,
    reason,
  };
}

/**
 * 장수별 부상병 치료 비용 견적
 * - 오행 친화력: 효율 할인 (최대 30% 상한 — 친화력만으로 전액 면제 불가)
 * - 의료 시설(apothecary_hall, cathedral, tech_gov_herbs): 전체 치료비 할인 (최대 35%)
 * - 병법: 특수/일반 병종 치료비 절감
 * - 회복 아이템(herbs): 자원 비용 일부 대체 옵션
 * - 의술 스킬: 무료 치료 범위(coveredTroops)만 비용 면제
 */
export function computeHeroWoundedTreatmentQuote(
  heroId: string,
  save: GameSaveState,
  options?: {
    requestedCount?: number;
    useHerbs?: boolean;
    squadOverride?: Record<string, HeroInstance>;
  }
): WoundedTreatmentQuote | null {
  const hero = save.roster?.[heroId];
  if (!hero) return null;
  const tpl = HERO_TEMPLATES[heroId];
  const heroName = tpl?.name ?? heroId;
  const maxTroops = computeHeroMaxTroops(hero, save);
  const totalWounded = Math.max(0, Math.round(hero.woundedTroops ?? 0));
  if (totalWounded <= 0) {
    return {
      heroId,
      heroName,
      woundedTroops: 0,
      treatCount: 0,
      freeCoveredTroops: 0,
      billableTroops: 0,
      goldCost: 0,
      foodCost: 0,
      munitionsCost: 0,
      herbsUsed: 0,
      baseGoldBeforeDiscounts: 0,
      affinityDiscountPct: 0,
      facilityDiscountPct: 0,
      warArtDiscountPct: 0,
      medicalSkillNames: [],
      freeReason: null,
      discountReasons: [],
      isSpecialTier: false,
    };
  }

  const treatCount =
    typeof options?.requestedCount === 'number'
      ? Math.max(1, Math.min(totalWounded, Math.round(options.requestedCount)))
      : totalWounded;

  const squad = options?.squadOverride ?? save.roster ?? {};
  const freeEval = evaluateFreeHealingCoverage(heroId, treatCount, squad);
  const freeCoveredTroops = Math.min(treatCount, freeEval.coveredTroops);
  const billableTroops = Math.max(0, treatCount - freeCoveredTroops);

  const cls = TROOP_CLASSES[hero.troopClass];
  const reg = findAssignedSpecialRegiment(hero.id, save.specialRegiments);
  const isSpecialTier = Boolean(reg) || Boolean(cls?.exclusiveHeroId) || cls?.tier === 2;

  const gradeMult =
    tpl?.baseGrade === 'UR'
      ? 1.55
      : tpl?.baseGrade === 'EX'
      ? 1.45
      : tpl?.baseGrade === 'S'
      ? 1.25
      : tpl?.baseGrade === 'A'
      ? 1.1
      : 1.0;
  const levelMult = 1 + Math.max(0, (hero.level ?? 1) - 1) * 0.015;
  const severityRatio = Math.max(0.15, Math.min(1, totalWounded / Math.max(1, maxTroops)));
  const severityMult = 0.85 + severityRatio * 0.5;
  const tierMult = reg ? 1.55 : cls?.exclusiveHeroId ? 1.4 : cls?.tier === 2 ? 1.25 : 1.0;

  const discounts = computeEfficiencyDiscounts(save);
  const aff = computeHeroElementAffinityScore(hero, tpl?.element ?? 'WOOD');
  // 오행 친화력 치료 효율 할인 (최대 30% 상한 — 친화력만으로 0원 불가)
  const affinityDiscountPct = Math.min(
    30,
    aff.score >= 80 ? 25 : aff.score >= 60 ? 15 : aff.score >= 40 ? 8 : 0
  );
  // 의료 시설 할인: 약방(apothecary_hall) · 대성당(cathedral) · 의학 기술(tech_gov_herbs)
  const b = save.buildings ?? ({} as GameSaveState['buildings']);
  const techHerbs = save.strategyTechLevels?.tech_gov_herbs ?? 0;
  const facilityDiscountPct = Math.min(
    35,
    (b.apothecary_hall ?? 0) * 5 + (b.cathedral ?? 0) * 3 + techHerbs * 4
  );
  const warArtDiscountPct = Math.min(20, discounts.warArtDevDiscountPct);

  const combinedMult =
    (1 - affinityDiscountPct / 100) *
    (1 - facilityDiscountPct / 100) *
    (1 - warArtDiscountPct / 100);

  const baseGoldBeforeDiscounts =
    billableTroops > 0
      ? Math.max(4, Math.round(billableTroops * 0.1 * gradeMult * levelMult * severityMult * tierMult))
      : 0;
  let goldCost = Math.round(baseGoldBeforeDiscounts * combinedMult);
  let foodCost =
    billableTroops > 0
      ? Math.max(2, Math.round(billableTroops * 0.08 * (1 - Math.min(0.25, facilityDiscountPct / 100))))
      : 0;
  let munitionsCost =
    billableTroops > 0 && isSpecialTier
      ? Math.max(1, Math.round((billableTroops / 110) * (reg ? 1.4 : 1.0) * (1 - warArtDiscountPct / 100)))
      : 0;

  let herbsUsed = 0;
  const discountReasons: string[] = [];
  if (freeCoveredTroops > 0) discountReasons.push(freeEval.reason);
  if (affinityDiscountPct > 0) {
    discountReasons.push(`오행 친화력(${aff.score}) -${affinityDiscountPct}%`);
  }
  if (facilityDiscountPct > 0) {
    discountReasons.push(`의료 시설·의학 -${facilityDiscountPct}%`);
  }
  if (warArtDiscountPct > 0) {
    discountReasons.push(`군사 병법 -${warArtDiscountPct}%`);
  }

  // 회복 아이템(약초)으로 치료 비용 일부 대체
  if (options?.useHerbs && billableTroops > 0 && (save.herbs ?? 0) > 0) {
    const neededHerbs = Math.max(1, Math.ceil(billableTroops / 80));
    herbsUsed = Math.min(save.herbs ?? 0, neededHerbs);
    const herbRatio = Math.min(0.65, (herbsUsed / neededHerbs) * 0.65);
    goldCost = Math.round(goldCost * (1 - herbRatio));
    foodCost = Math.round(foodCost * (1 - herbRatio * 0.5));
    if (munitionsCost > 0) munitionsCost = Math.round(munitionsCost * (1 - herbRatio * 0.35));
    discountReasons.push(`약초 ${herbsUsed}개 사용 (-${Math.round(herbRatio * 100)}%)`);
  }

  // 무료 전액 커버가 아닌 경우 최소 비용 보장(친화력만으로 완전 면제 방지)
  if (billableTroops > 0) {
    goldCost = Math.max(1, goldCost);
    foodCost = Math.max(1, foodCost);
  }

  return {
    heroId,
    heroName,
    woundedTroops: totalWounded,
    treatCount,
    freeCoveredTroops,
    billableTroops,
    goldCost,
    foodCost,
    munitionsCost,
    herbsUsed,
    baseGoldBeforeDiscounts,
    affinityDiscountPct,
    facilityDiscountPct,
    warArtDiscountPct,
    medicalSkillNames: freeEval.skillNames,
    freeReason: freeCoveredTroops > 0 ? freeEval.reason : null,
    discountReasons,
    isSpecialTier,
  };
}

/**
 * 장수 1명 부상병 치료 실행 (FULL | SELECTED | PARTIAL | FREE | DEFER)
 */
export function treatHeroWoundedTroopsOnSave(
  save: GameSaveState,
  heroId: string,
  mode: TreatmentMode = 'FULL',
  options?: { amount?: number; useHerbs?: boolean }
): { ok: boolean; message: string; nextSave: GameSaveState; treated: number } {
  if (mode === 'DEFER') {
    return {
      ok: true,
      message: `${HERO_TEMPLATES[heroId]?.name ?? heroId} 부상병 회복을 보류했습니다.`,
      nextSave: save,
      treated: 0,
    };
  }
  const hero = save.roster?.[heroId];
  if (!hero) {
    return { ok: false, message: '보유하지 않은 장수입니다.', nextSave: save, treated: 0 };
  }
  const totalWounded = Math.max(0, Math.round(hero.woundedTroops ?? 0));
  if (totalWounded <= 0) {
    return {
      ok: false,
      message: `${HERO_TEMPLATES[heroId]?.name ?? heroId}에게 치료할 부상병이 없습니다.`,
      nextSave: save,
      treated: 0,
    };
  }

  const { currentTroops: preCurrent, maxTroops: preMax } = getHeroTroopCounts(hero, save);
  const openCapacity = Math.max(0, preMax - preCurrent);
  if (openCapacity <= 0) {
    return {
      ok: false,
      message: `${HERO_TEMPLATES[heroId]?.name ?? heroId} 병력이 이미 완편되어 치료할 빈 편제가 없습니다.`,
      nextSave: save,
      treated: 0,
    };
  }
  const effectiveRequest =
    mode === 'PARTIAL'
      ? Math.min(openCapacity, Math.max(1, Math.round(options?.amount ?? totalWounded)))
      : Math.min(openCapacity, totalWounded);

  const baseQuote = computeHeroWoundedTreatmentQuote(heroId, save, {
    requestedCount: effectiveRequest,
    useHerbs: options?.useHerbs,
  });
  if (!baseQuote) {
    return { ok: false, message: '치료 견적을 계산할 수 없습니다.', nextSave: save, treated: 0 };
  }

  let effectiveQuote = baseQuote;
  if (mode === 'FREE') {
    if (baseQuote.freeCoveredTroops <= 0) {
      return {
        ok: false,
        message: `${baseQuote.heroName}: 무료 치료 가능한 의술·회복 스킬이 없습니다.`,
        nextSave: save,
        treated: 0,
      };
    }
    effectiveQuote = {
      ...baseQuote,
      treatCount: baseQuote.freeCoveredTroops,
      billableTroops: 0,
      goldCost: 0,
      foodCost: 0,
      munitionsCost: 0,
      herbsUsed: 0,
    };
  }

  if (effectiveQuote.goldCost > 0 || effectiveQuote.foodCost > 0 || effectiveQuote.munitionsCost > 0) {
    const check = canAffordFinanceCost(save, {
      gold: effectiveQuote.goldCost,
      food: effectiveQuote.foodCost,
      munitions: effectiveQuote.munitionsCost,
    });
    if (!check.ok) {
      return {
        ok: false,
        message: `치료 실패 — ${check.message}`,
        nextSave: save,
        treated: 0,
      };
    }
  }

  const { currentTroops, maxTroops } = getHeroTroopCounts(hero, save);
  const res = getHeroTroopResources(save);
  const treated = Math.min(totalWounded, effectiveQuote.treatCount);
  const nextCurrentTroops = Math.min(maxTroops, currentTroops + treated);
  const nextWoundedTroops = Math.max(0, totalWounded - treated);

  const label =
    effectiveQuote.goldCost === 0 && effectiveQuote.foodCost === 0 && effectiveQuote.munitionsCost === 0
      ? `${effectiveQuote.heroName} 무료 부상병 치료 (+${treated.toLocaleString()}명)`
      : `${effectiveQuote.heroName} 부상병 치료 (+${treated.toLocaleString()}명)`;

  return {
    ok: true,
    treated,
    message:
      effectiveQuote.goldCost === 0 && effectiveQuote.foodCost === 0 && effectiveQuote.munitionsCost === 0
        ? `${effectiveQuote.heroName} 부상병 ${treated.toLocaleString()}명 무료 치료 완료!`
        : `${effectiveQuote.heroName} 부상병 ${treated.toLocaleString()}명 치료 (은 -${effectiveQuote.goldCost}, 식 -${effectiveQuote.foodCost}${
            effectiveQuote.munitionsCost > 0 ? `, 군수 -${effectiveQuote.munitionsCost}` : ''
          }${effectiveQuote.herbsUsed > 0 ? `, 약초 -${effectiveQuote.herbsUsed}` : ''})`,
    nextSave: {
      ...save,
      gold: Math.max(0, res.gold - effectiveQuote.goldCost),
      food: Math.max(0, res.food - effectiveQuote.foodCost),
      munitions: Math.max(0, res.munitions - effectiveQuote.munitionsCost),
      herbs: Math.max(0, (save.herbs ?? 0) - effectiveQuote.herbsUsed),
      roster: {
        ...save.roster,
        [heroId]: {
          ...hero,
          currentTroops: nextCurrentTroops,
          maxTroops,
          woundedTroops: nextWoundedTroops,
        },
      },
      financeLedger: appendFinanceLedgerEntry(save.financeLedger, {
        day: save.day,
        category: 'WOUNDED_TREATMENT',
        label,
        goldDelta: effectiveQuote.goldCost > 0 ? -effectiveQuote.goldCost : undefined,
        foodDelta: effectiveQuote.foodCost > 0 ? -effectiveQuote.foodCost : undefined,
        munitionsDelta: effectiveQuote.munitionsCost > 0 ? -effectiveQuote.munitionsCost : undefined,
        detail: effectiveQuote.discountReasons.join(' · ') || undefined,
      }),
    },
  };
}

/**
 * 장수 사망 관련 비용 산정 (장례 / 유족·부하 위로 / 지휘 공백 보충 / 부대 재정비)
 * - 역할·능력치별로 다른 항목에 연결 (모든 능력치가 일괄로 비용을 높이지 않음!)
 * - 기존 부활 비용과 완전 분리
 */
export function computeHeroDeathCostBreakdown(
  heroId: string,
  save: GameSaveState
): BattleHeroDeathCostEntry | null {
  const hero = save.roster?.[heroId];
  if (!hero) return null;
  const tpl = HERO_TEMPLATES[heroId];
  const heroName = tpl?.name ?? heroId;
  const grade = tpl?.baseGrade ?? 'B';
  const gradeMult =
    grade === 'UR' ? 1.7 : grade === 'EX' ? 1.55 : grade === 'S' ? 1.3 : grade === 'A' ? 1.12 : 1.0;
  const lv = Math.max(1, hero.level ?? 1);

  const str = (tpl?.baseStats.str ?? 60) + (hero.allocatedStats?.str ?? 0);
  const intel = (tpl?.baseStats.int ?? 60) + (hero.allocatedStats?.int ?? 0);
  const ldr = (tpl?.baseStats.ldr ?? 60) + (hero.allocatedStats?.ldr ?? 0);
  const pol = Math.round(intel * 0.65 + (hero.domesticProfile?.polBonus ?? 0) + (hero.domesticProfile?.jobLevel ?? 0) * 3);
  const chr = Math.round((hero.affection ?? 30) * 0.8 + (hero.domesticProfile?.chrBonus ?? 0) + (hero.domesticProfile?.jobLevel ?? 0) * 2);

  const isMonarch = save.monarchHeroId === heroId;
  const isChancellor = save.chancellorHeroId === heroId;
  const officeTitle = isMonarch ? '군주' : isChancellor ? '대승상' : hero.officialOfficeId ?? null;
  const officeMult = isMonarch ? 1.35 : isChancellor ? 1.25 : officeTitle ? 1.12 : 1.0;

  // 인연 수(유족·결의 동료 위로금 가중)
  const bondCount = Object.values(save.bonds ?? {}).filter(
    (b) => (b.heroes[0] === heroId || b.heroes[1] === heroId) && b.level >= 1
  ).length;

  const reg = findAssignedSpecialRegiment(heroId, save.specialRegiments);
  const maxTroops = computeHeroMaxTroops(hero, save);

  // 1) 장례 비용: 등급 + 레벨 + 매력(chr) + 직책
  const funeralCost = Math.round((35 + lv * 2.5 + chr * 0.45) * gradeMult * officeMult);
  // 2) 유족·부하 위로금: 통솔(ldr) + 인연 수 + 등급
  const condolenceCost = Math.round((30 + ldr * 0.6 + bondCount * 18) * gradeMult);
  // 3) 지휘 공백 보충 비용: 지력(int) + 정치(pol) + 직책 (책사·내정관일수록 큼)
  const commandReplacementCost = Math.round((25 + intel * 0.55 + pol * 0.5) * officeMult);
  // 4) 부대 재정비 비용: 무력(str) + 통솔(ldr) + 병력 규모 + 특수 병종
  const regimentReorgCost = Math.round(
    (20 + str * 0.35 + ldr * 0.25 + maxTroops * 0.025) * (reg ? 1.35 : 1.0)
  );

  const totalGoldCost = funeralCost + condolenceCost + commandReplacementCost + regimentReorgCost;
  const totalFoodCost = Math.round(15 + maxTroops * 0.02 + bondCount * 4);
  const totalMunitionsCost = reg ? Math.round(8 + (reg.level ?? 1) * 2) : 0;

  // 부활/복귀 비용 (사망 장례·위로 비용과 완전 분리!)
  const revivalFeeGold = Math.round((60 + lv * 4) * gradeMult);
  const revivalFeeFood = Math.round(25 + maxTroops * 0.02);
  const revivalFeeMunitions = reg ? 6 : 0;

  const basisParts = [
    `장례(등급 ${grade}/매력 ${chr}) ${funeralCost}`,
    `위로금(통솔 ${ldr}/인연 ${bondCount}) ${condolenceCost}`,
    `지휘공백(지력 ${intel}/정치 ${pol}) ${commandReplacementCost}`,
    `재정비(무력 ${str}/${reg ? '특수병종' : '일반병종'}) ${regimentReorgCost}`,
  ];

  return {
    heroId,
    heroName,
    baseGrade: grade,
    officeTitle,
    funeralCost,
    condolenceCost,
    commandReplacementCost,
    regimentReorgCost,
    totalGoldCost,
    totalFoodCost,
    totalMunitionsCost,
    basisSummary: basisParts.join(' · '),
    revivalFeeGold,
    revivalFeeFood,
    revivalFeeMunitions,
  };
}

/**
 * 동일 battleRunId 기준 장수 사망 비용 중복 차감 방지 적용
 */
export function applyHeroDeathCostsOnSave(
  save: GameSaveState,
  fallenHeroIds: string[],
  battleRunId: string
): {
  nextSave: GameSaveState;
  skipped: boolean;
  entries: BattleHeroDeathCostEntry[];
  totalGoldCharged: number;
  totalFoodCharged: number;
  totalMunitionsCharged: number;
} {
  const uniqueIds = Array.from(new Set(fallenHeroIds.filter((id) => Boolean(save.roster?.[id]))));
  if (uniqueIds.length === 0 || !battleRunId) {
    return {
      nextSave: save,
      skipped: true,
      entries: [],
      totalGoldCharged: 0,
      totalFoodCharged: 0,
      totalMunitionsCharged: 0,
    };
  }
  const appliedIds = save.appliedDeathFeeBattleRunIds ?? [];
  if (appliedIds.includes(battleRunId)) {
    return {
      nextSave: save,
      skipped: true,
      entries: [],
      totalGoldCharged: 0,
      totalFoodCharged: 0,
      totalMunitionsCharged: 0,
    };
  }

  const entries: BattleHeroDeathCostEntry[] = [];
  let sumGold = 0;
  let sumFood = 0;
  let sumMun = 0;
  const nextRoster = { ...save.roster };

  for (const hid of uniqueIds) {
    const hero = nextRoster[hid];
    if (!hero || hero.fallenBattleRunId === battleRunId) continue;
    const entry = computeHeroDeathCostBreakdown(hid, save);
    if (!entry) continue;
    entries.push(entry);
    sumGold += entry.totalGoldCost;
    sumFood += entry.totalFoodCost;
    sumMun += entry.totalMunitionsCost;
    nextRoster[hid] = {
      ...hero,
      isFallenInBattle: true,
      fallenBattleRunId: battleRunId,
    };
  }

  if (entries.length === 0) {
    return {
      nextSave: save,
      skipped: true,
      entries: [],
      totalGoldCharged: 0,
      totalFoodCharged: 0,
      totalMunitionsCharged: 0,
    };
  }

  const res = getHeroTroopResources(save);
  const actualGold = Math.min(res.gold, sumGold);
  const actualFood = Math.min(res.food, sumFood);
  const actualMun = Math.min(res.munitions, sumMun);

  const nextHistory = [battleRunId, ...appliedIds].slice(0, MAX_DEATH_FEE_HISTORY);

  return {
    skipped: false,
    entries,
    totalGoldCharged: actualGold,
    totalFoodCharged: actualFood,
    totalMunitionsCharged: actualMun,
    nextSave: {
      ...save,
      gold: Math.max(0, res.gold - actualGold),
      food: Math.max(0, res.food - actualFood),
      munitions: Math.max(0, res.munitions - actualMun),
      roster: nextRoster,
      appliedDeathFeeBattleRunIds: nextHistory,
      financeLedger: appendFinanceLedgerEntry(save.financeLedger, {
        day: save.day,
        category: 'HERO_DEATH_COST',
        label: `장수 전상·장례 비용 (${entries.map((e) => e.heroName).join(', ')})`,
        goldDelta: actualGold > 0 ? -actualGold : undefined,
        foodDelta: actualFood > 0 ? -actualFood : undefined,
        munitionsDelta: actualMun > 0 ? -actualMun : undefined,
        detail: entries[0]?.basisSummary,
      }),
    },
  };
}

/**
 * 쓰러진 장수 복귀(부활) 처리 — 사망 장례 비용과 완전 분리
 */
export function reviveFallenHeroOnSave(
  save: GameSaveState,
  heroId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hero = save.roster?.[heroId];
  if (!hero) return { ok: false, message: '보유하지 않은 장수입니다.', nextSave: save };
  if (!hero.isFallenInBattle) {
    return { ok: false, message: `${HERO_TEMPLATES[heroId]?.name ?? heroId}은(는) 이미 복귀 상태입니다.`, nextSave: save };
  }
  const entry = computeHeroDeathCostBreakdown(heroId, save);
  if (!entry) return { ok: false, message: '복귀 비용 계산 실패', nextSave: save };

  const check = canAffordFinanceCost(save, {
    gold: entry.revivalFeeGold,
    food: entry.revivalFeeFood,
    munitions: entry.revivalFeeMunitions,
  });
  if (!check.ok) {
    return { ok: false, message: `복귀(부활) 실패 — ${check.message}`, nextSave: save };
  }
  const res = getHeroTroopResources(save);
  return {
    ok: true,
    message: `${entry.heroName} 복귀 완료 (은전 -${entry.revivalFeeGold}, 군량 -${entry.revivalFeeFood}${
      entry.revivalFeeMunitions > 0 ? `, 군수품 -${entry.revivalFeeMunitions}` : ''
    })`,
    nextSave: {
      ...save,
      gold: Math.max(0, res.gold - entry.revivalFeeGold),
      food: Math.max(0, res.food - entry.revivalFeeFood),
      munitions: Math.max(0, res.munitions - entry.revivalFeeMunitions),
      roster: {
        ...save.roster,
        [heroId]: {
          ...hero,
          isFallenInBattle: false,
        },
      },
      financeLedger: appendFinanceLedgerEntry(save.financeLedger, {
        day: save.day,
        category: 'HERO_REVIVAL',
        label: `${entry.heroName} 부상 복귀(부활)`,
        goldDelta: entry.revivalFeeGold > 0 ? -entry.revivalFeeGold : undefined,
        foodDelta: entry.revivalFeeFood > 0 ? -entry.revivalFeeFood : undefined,
        munitionsDelta: entry.revivalFeeMunitions > 0 ? -entry.revivalFeeMunitions : undefined,
      }),
    },
  };
}

/**
 * 전투 종료 시 장수별 병력 분류 · 회복 · 무료 치료 · 사망 비용 통합 보고서 생성
 */
export function buildBattleRecoveryReport(params: {
  save: GameSaveState;
  battleRunId: string;
  heroEndTroopRatios: Record<string, number>;
  heroStartTroopsMap?: Record<string, number>;
  heroInBattleHealedMap?: Record<string, number>;
  fallenHeroIds?: string[];
}): BattleRecoveryReport {
  const {
    save,
    battleRunId,
    heroEndTroopRatios,
    heroStartTroopsMap = {},
    heroInBattleHealedMap = {},
    fallenHeroIds = [],
  } = params;

  const fallenSet = new Set(fallenHeroIds);
  const heroReports: BattleHeroTroopReport[] = [];
  const deathCosts: BattleHeroDeathCostEntry[] = [];

  let totalStartTroops = 0;
  let totalInBattleHealed = 0;
  let totalSurvivingTroops = 0;
  let totalWoundedTroops = 0;
  let totalDeadTroops = 0;
  let totalDeathGoldCost = 0;
  let totalDeathFoodCost = 0;
  let totalDeathMunitionsCost = 0;

  for (const [heroId, endRatio] of Object.entries(heroEndTroopRatios)) {
    const hero = save.roster?.[heroId];
    if (!hero) continue;
    const tpl = HERO_TEMPLATES[heroId];
    const maxTroops = computeHeroMaxTroops(hero, save);
    const prevCurrent =
      typeof hero.currentTroops === 'number' && Number.isFinite(hero.currentTroops)
        ? Math.max(0, Math.min(maxTroops, Math.round(hero.currentTroops)))
        : maxTroops;
    const startTroops =
      typeof heroStartTroopsMap[heroId] === 'number'
        ? Math.max(0, Math.min(maxTroops, Math.round(heroStartTroopsMap[heroId])))
        : prevCurrent;

    const triage = classifyBattleTroopCasualties({
      startTroops,
      endRatio,
      maxTroops,
      isFallen: fallenSet.has(heroId),
    });
    const inBattleHealed = Math.max(0, Math.round(heroInBattleHealedMap[heroId] ?? 0));
    const aff = computeHeroElementAffinityScore(hero, tpl?.element ?? 'WOOD');
    const tempSave: GameSaveState = {
      ...save,
      roster: {
        ...save.roster,
        [heroId]: { ...hero, woundedTroops: triage.woundedTroops },
      },
    };
    const quote = computeHeroWoundedTreatmentQuote(heroId, tempSave);

    heroReports.push({
      heroId,
      heroName: tpl?.name ?? heroId,
      startTroops: triage.startTroops,
      inBattleHealed,
      survivingTroops: triage.survivingTroops,
      woundedTroops: triage.woundedTroops,
      deadTroops: triage.deadTroops,
      element: tpl?.element ?? 'WOOD',
      elementAffinityScore: aff.score,
      elementAffinityMult: aff.multiplier,
      healSkillNames: getHeroHealSkills(hero).map((s) => s.name),
      freeHealCoveredTroops: quote?.freeCoveredTroops ?? 0,
      estimatedTreatmentGold: quote?.goldCost ?? 0,
      estimatedTreatmentFood: quote?.foodCost ?? 0,
      estimatedTreatmentMunitions: quote?.munitionsCost ?? 0,
      treatmentDiscountReasons: quote?.discountReasons ?? [],
      isFallen: triage.isFallen,
    });

    totalStartTroops += triage.startTroops;
    totalInBattleHealed += inBattleHealed;
    totalSurvivingTroops += triage.survivingTroops;
    totalWoundedTroops += triage.woundedTroops;
    totalDeadTroops += triage.deadTroops;

    if (triage.isFallen) {
      const dEntry = computeHeroDeathCostBreakdown(heroId, save);
      if (dEntry) {
        deathCosts.push(dEntry);
        totalDeathGoldCost += dEntry.totalGoldCost;
        totalDeathFoodCost += dEntry.totalFoodCost;
        totalDeathMunitionsCost += dEntry.totalMunitionsCost;
      }
    }
  }

  return {
    battleRunId,
    heroReports,
    deathCosts,
    totalStartTroops,
    totalInBattleHealed,
    totalSurvivingTroops,
    totalWoundedTroops,
    totalDeadTroops,
    totalDeathGoldCost,
    totalDeathFoodCost,
    totalDeathMunitionsCost,
  };
}

/**
 * 구버전 세이브의 부상병/전사병/복귀 필드 안전 정규화 (하위 호환 100%)
 */
export function normalizeHeroRecoveryState(hero: HeroInstance): HeroInstance {
  return {
    ...hero,
    woundedTroops: Math.max(0, Math.round(Number.isFinite(hero.woundedTroops) ? hero.woundedTroops! : 0)),
    battleDeadTroops: Math.max(0, Math.round(Number.isFinite(hero.battleDeadTroops) ? hero.battleDeadTroops! : 0)),
    isFallenInBattle: Boolean(hero.isFallenInBattle),
  };
}
