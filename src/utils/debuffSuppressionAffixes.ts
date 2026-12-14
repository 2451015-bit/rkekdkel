import { HERO_TEMPLATES, isMasterEligibleHero } from '../data/gameData';
import {
  CommandSealState,
  DebuffSuppressionAffix,
  DebuffSuppressionAffixType,
  DebuffSuppressionTier,
  HeroInstance,
  HeroTranscendentAwakeningState,
  StrategicFlagState,
  StrategyDebuffMitigation,
} from '../types/game';

export const SUPPRESSION_AFFIX_TYPES: readonly DebuffSuppressionAffixType[] = [
  'BURN_WARD',
  'CC_SUPPRESS',
  'ROUT_MORALE_WARD',
  'SLOW_PURGE',
  'AURA_WEATHER_WARD',
  'STATUS_REVERSAL',
];

export const SUPPRESSION_TIER_META: Record<
  DebuffSuppressionTier,
  { label: string; color: string; mult: number; minWeight: number }
> = {
  COMMON: { label: '정예', color: '#94A3B8', mult: 1.0, minWeight: 38 },
  RARE: { label: '희귀', color: '#60A5FA', mult: 1.25, minWeight: 34 },
  EPIC: { label: '영웅', color: '#C084FC', mult: 1.55, minWeight: 20 },
  MYTHIC: { label: '신화', color: '#F59E0B', mult: 1.9, minWeight: 8 },
};

interface AffixTemplateMeta {
  flagTitle: string;
  sealTitle: string;
  baseSuppressionPct: number;
  baseReversalPct: number;
  buildDesc: (source: 'FLAG' | 'SEAL', suppressionPct: number, reversalPowerPct: number) => string;
}

const AFFIX_TEMPLATES: Record<DebuffSuppressionAffixType, AffixTemplateMeta> = {
  BURN_WARD: {
    flagTitle: '진화 군기 결계',
    sealTitle: '진화 어새 진압',
    baseSuppressionPct: 16,
    baseReversalPct: 12,
    buildDesc: (source, sup, rev) =>
      `${source === 'FLAG' ? '깃발 오라로' : '도작 권능으로'} 적 화공·화상 명중 및 화염 피해 ${sup}% 억제 · 저항 시 기력 +${Math.max(4, Math.round(rev * 0.5))} 역전`,
  },
  CC_SUPPRESS: {
    flagTitle: '부동 심지 군기',
    sealTitle: '금강 제어 파쇄인',
    baseSuppressionPct: 15,
    baseReversalPct: 14,
    buildDesc: (source, sup, rev) =>
      `${source === 'FLAG' ? '군기 진압으로' : '도작 위압으로'} 기절·혼란 내성 +${sup}% 및 조기 해제 · 역제 시 공방 +${rev}% 반전`,
  },
  ROUT_MORALE_WARD: {
    flagTitle: '불패 사기 진작기',
    sealTitle: '철혈 군율 호부',
    baseSuppressionPct: 16,
    baseReversalPct: 14,
    buildDesc: (_source, sup, rev) =>
      `궤주·사기저하 발생 ${sup}% 억제 및 사기 감소 완화 · 억제 성공 시 아군 사기 역전(공격 상승 ${rev}% 발동)`,
  },
  SLOW_PURGE: {
    flagTitle: '질풍 둔화 파쇄기',
    sealTitle: '신속 해쇄 인장',
    baseSuppressionPct: 18,
    baseReversalPct: 12,
    buildDesc: (_source, sup, rev) =>
      `이동 둔화·행동 지연 ${sup}% 억제 및 둔화 패널티 경감 · 역제 시 회피 +${Math.max(4, Math.round(rev * 0.6))}% 전환`,
  },
  AURA_WEATHER_WARD: {
    flagTitle: '천기 보스흉기 진압기',
    sealTitle: '태을 흉기 봉인새',
    baseSuppressionPct: 14,
    baseReversalPct: 12,
    buildDesc: (_source, sup, rev) =>
      `적 보스 특수 흉기·악천후 패널티 ${sup}% 억제 · 피격 경감 +${Math.max(3, Math.round(rev * 0.45))}% 역전 가호`,
  },
  STATUS_REVERSAL: {
    flagTitle: '천명 정화 역전기',
    sealTitle: '만병 역전 천명인',
    baseSuppressionPct: 14,
    baseReversalPct: 16,
    buildDesc: (_source, sup, rev) =>
      `모든 적 디버프 턴 개시 자동 정화 +${sup}% · 적 디버프 억제 시 보호막·SP +${Math.max(6, Math.round(rev * 0.65))} 역전 발동`,
  },
};

function deterministicHash(seedStr: string): number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

function makeSeededRng(seedStr: string): () => number {
  let state = Math.max(1, Math.floor(deterministicHash(seedStr) * 2147483647));
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

function pickAffixTier(level: number, extremeAwakened: boolean, rng: () => number): DebuffSuppressionTier {
  const lvBonus = Math.max(0, Math.min(10, level) - 1) * 1.8 + (extremeAwakened ? 16 : 0);
  const mythicChance = Math.min(0.45, 0.08 + lvBonus * 0.011);
  const epicChance = Math.min(0.38, 0.2 + lvBonus * 0.008);
  const rareChance = 0.34;
  const r = rng();
  if (r < mythicChance) return 'MYTHIC';
  if (r < mythicChance + epicChance) return 'EPIC';
  if (r < mythicChance + epicChance + rareChance) return 'RARE';
  return 'COMMON';
}

export function buildSuppressionAffix(params: {
  source: 'FLAG' | 'SEAL';
  type: DebuffSuppressionAffixType;
  tier: DebuffSuppressionTier;
  level: number;
  extremeAwakened?: boolean;
  index: number;
}): DebuffSuppressionAffix {
  const { source, type, tier, level, extremeAwakened = false, index } = params;
  const tpl = AFFIX_TEMPLATES[type];
  const tierMeta = SUPPRESSION_TIER_META[tier];
  const lvScale = 1 + Math.max(0, Math.min(10, level) - 1) * 0.05;
  const awakeScale = extremeAwakened ? 1.45 : 1.0;
  const suppressionPct = Math.round(tpl.baseSuppressionPct * tierMeta.mult * lvScale * awakeScale);
  const reversalPowerPct = Math.round(tpl.baseReversalPct * tierMeta.mult * lvScale * awakeScale);
  const baseTitle = source === 'FLAG' ? tpl.flagTitle : tpl.sealTitle;
  return {
    id: `${source.toLowerCase()}_${type.toLowerCase()}_${tier.toLowerCase()}_${index}`,
    source,
    type,
    tier,
    title: `${baseTitle} [${tierMeta.label}]`,
    description: tpl.buildDesc(source, suppressionPct, reversalPowerPct),
    suppressionPct,
    reversalPowerPct,
  };
}

export function rollThreeSuppressionAffixes(
  source: 'FLAG' | 'SEAL',
  level = 1,
  extremeAwakened = false,
  rng: () => number = Math.random
): DebuffSuppressionAffix[] {
  const pool = [...SUPPRESSION_AFFIX_TYPES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  const picked = pool.slice(0, 3);
  return picked.map((type, idx) =>
    buildSuppressionAffix({
      source,
      type,
      tier: pickAffixTier(level, extremeAwakened, rng),
      level,
      extremeAwakened,
      index: idx,
    })
  );
}

export function scaleAffixesToCurrentState(
  source: 'FLAG' | 'SEAL',
  affixes: DebuffSuppressionAffix[],
  level: number,
  extremeAwakened = false
): DebuffSuppressionAffix[] {
  return affixes.slice(0, 3).map((af, idx) =>
    buildSuppressionAffix({
      source,
      type: SUPPRESSION_AFFIX_TYPES.includes(af.type) ? af.type : SUPPRESSION_AFFIX_TYPES[idx % SUPPRESSION_AFFIX_TYPES.length],
      tier: af.tier in SUPPRESSION_TIER_META ? af.tier : 'RARE',
      level,
      extremeAwakened,
      index: idx,
    })
  );
}

export function ensureThreeSuppressionAffixes(
  source: 'FLAG' | 'SEAL',
  existing: DebuffSuppressionAffix[] | undefined,
  level: number,
  extremeAwakened: boolean,
  seedId: string
): DebuffSuppressionAffix[] {
  if (Array.isArray(existing) && existing.length === 3) {
    return scaleAffixesToCurrentState(source, existing, level, extremeAwakened);
  }
  const seededRng = makeSeededRng(`${source}:${seedId}`);
  return rollThreeSuppressionAffixes(source, level, extremeAwakened, seededRng);
}

export function getSuppressionAffixRerollCost(rerollCount = 0): {
  gold: number;
  refinementStones: number;
} {
  const count = Math.max(0, Math.floor(rerollCount));
  return {
    gold: 220 + Math.min(6, count) * 60,
    refinementStones: 1 + Math.floor(count / 4),
  };
}

export interface AffixSuppressionSummary {
  totalSuppressionPct: number;
  totalReversalPowerPct: number;
  burnApplyReduction: number;
  burnDmgReductionRatio: number;
  stunEarlyClearChance: number;
  confusionResistPct: number;
  routResistPct: number;
  slowApplyReduction: number;
  moraleApplyReduction: number;
  weatherPenaltyReductionRatio: number;
  bossMechanicMitigationRatio: number;
  turnCleanseChance: number;
  debuffDurationReduceChance: number;
  enemyDebuffReversalChance: number;
  reversalSpGain: number;
  statBonuses: {
    atkPct: number;
    magPct: number;
    defPct: number;
    hpPct: number;
    evadeBonus: number;
    dmgTakenReductionPct: number;
    stunResistPct: number;
  };
}

export function summarizeSuppressionAffixes(
  affixes: DebuffSuppressionAffix[] = [],
  extremeAwakened = false
): AffixSuppressionSummary {
  let burnApplyReduction = 0;
  let burnDmgReductionRatio = 0;
  let stunEarlyClearChance = 0;
  let confusionResistPct = 0;
  let routResistPct = 0;
  let slowApplyReduction = 0;
  let moraleApplyReduction = 0;
  let weatherPenaltyReductionRatio = 0;
  let bossMechanicMitigationRatio = 0;
  let turnCleanseChance = 0;
  let debuffDurationReduceChance = 0;
  let enemyDebuffReversalChance = 0;
  let reversalSpGain = 0;

  let atkPct = 0;
  let magPct = 0;
  let defPct = 0;
  let hpPct = 0;
  let evadeBonus = 0;
  let dmgTakenReductionPct = 0;
  let stunResistPct = 0;
  let totalSuppressionPct = 0;
  let totalReversalPowerPct = 0;

  for (const af of affixes.slice(0, 3)) {
    const sup = Math.max(0, af.suppressionPct);
    const rev = Math.max(0, af.reversalPowerPct);
    totalSuppressionPct += sup;
    totalReversalPowerPct += rev;

    switch (af.type) {
      case 'BURN_WARD':
        burnApplyReduction += sup / 100;
        burnDmgReductionRatio += (sup * 0.85) / 100;
        reversalSpGain += Math.max(4, Math.round(rev * 0.4));
        defPct += Math.round(rev * 0.3);
        break;
      case 'CC_SUPPRESS':
        stunResistPct += sup;
        confusionResistPct += sup;
        stunEarlyClearChance += Math.min(0.45, (sup * 0.8) / 100);
        atkPct += Math.round(rev * 0.35);
        magPct += Math.round(rev * 0.35);
        break;
      case 'ROUT_MORALE_WARD':
        routResistPct += sup;
        moraleApplyReduction += sup / 100;
        atkPct += Math.round(rev * 0.4);
        hpPct += Math.round(rev * 0.3);
        break;
      case 'SLOW_PURGE':
        slowApplyReduction += sup / 100;
        evadeBonus += Math.max(2, Math.round(rev * 0.35));
        debuffDurationReduceChance += Math.min(0.4, (sup * 0.65) / 100);
        break;
      case 'AURA_WEATHER_WARD':
        bossMechanicMitigationRatio += Math.min(0.42, sup / 100);
        weatherPenaltyReductionRatio += Math.min(0.45, sup / 100);
        dmgTakenReductionPct += Math.max(2, Math.round(rev * 0.28));
        break;
      case 'STATUS_REVERSAL':
        turnCleanseChance += Math.min(0.45, sup / 100);
        debuffDurationReduceChance += Math.min(0.35, (sup * 0.6) / 100);
        enemyDebuffReversalChance += Math.min(0.5, (rev * 1.1) / 100);
        reversalSpGain += Math.max(5, Math.round(rev * 0.45));
        break;
    }

    // All suppression affixes contribute a baseline reversal trigger chance
    enemyDebuffReversalChance += Math.min(0.18, rev / 120);
  }

  if (extremeAwakened) {
    atkPct += 8;
    magPct += 8;
    defPct += 8;
    hpPct += 8;
    dmgTakenReductionPct += 4;
    enemyDebuffReversalChance += 0.14;
    reversalSpGain += 4;
  }

  return {
    totalSuppressionPct,
    totalReversalPowerPct,
    burnApplyReduction: Math.min(0.75, burnApplyReduction),
    burnDmgReductionRatio: Math.min(0.75, burnDmgReductionRatio),
    stunEarlyClearChance: Math.min(0.85, stunEarlyClearChance),
    confusionResistPct: Math.min(75, confusionResistPct),
    routResistPct: Math.min(75, routResistPct),
    slowApplyReduction: Math.min(0.8, slowApplyReduction),
    moraleApplyReduction: Math.min(0.8, moraleApplyReduction),
    weatherPenaltyReductionRatio: Math.min(0.92, weatherPenaltyReductionRatio),
    bossMechanicMitigationRatio: Math.min(0.8, bossMechanicMitigationRatio),
    turnCleanseChance: Math.min(0.85, turnCleanseChance),
    debuffDurationReduceChance: Math.min(0.8, debuffDurationReduceChance),
    enemyDebuffReversalChance: Math.min(0.85, enemyDebuffReversalChance),
    reversalSpGain: Math.min(25, reversalSpGain),
    statBonuses: {
      atkPct,
      magPct,
      defPct,
      hpPct,
      evadeBonus,
      dmgTakenReductionPct,
      stunResistPct,
    },
  };
}

export function mergeUnitDebuffMitigation(params: {
  base: StrategyDebuffMitigation;
  flagState?: StrategicFlagState;
  sealState?: CommandSealState;
  transcendentTier?: 0 | 1 | 2 | 3;
}): StrategyDebuffMitigation {
  const { base, flagState, sealState, transcendentTier = 0 } = params;
  const flagSum = flagState?.unlocked
    ? summarizeSuppressionAffixes(flagState.randomAffixes ?? [], Boolean(flagState.extremeAwakened))
    : null;
  const sealSum = sealState?.unlocked
    ? summarizeSuppressionAffixes(sealState.randomAffixes ?? [], Boolean(sealState.extremeAwakened))
    : null;

  const transBonusRatio = transcendentTier >= 3 ? 0.22 : transcendentTier === 2 ? 0.15 : transcendentTier === 1 ? 0.08 : 0;
  const transResPct = transcendentTier >= 3 ? 30 : transcendentTier === 2 ? 20 : transcendentTier === 1 ? 12 : 0;

  const addBurnRed = (flagSum?.burnApplyReduction ?? 0) + (sealSum?.burnApplyReduction ?? 0) + transBonusRatio;
  const addBurnDmgRed = (flagSum?.burnDmgReductionRatio ?? 0) + (sealSum?.burnDmgReductionRatio ?? 0) + transBonusRatio;
  const addStunClear = (flagSum?.stunEarlyClearChance ?? 0) + (sealSum?.stunEarlyClearChance ?? 0) + transBonusRatio;
  const addConfRes = (flagSum?.confusionResistPct ?? 0) + (sealSum?.confusionResistPct ?? 0) + transResPct;
  const addRoutRes = (flagSum?.routResistPct ?? 0) + (sealSum?.routResistPct ?? 0) + transResPct;
  const addSlowRed = (flagSum?.slowApplyReduction ?? 0) + (sealSum?.slowApplyReduction ?? 0) + transBonusRatio;
  const addMoraleRed = (flagSum?.moraleApplyReduction ?? 0) + (sealSum?.moraleApplyReduction ?? 0) + transBonusRatio;
  const addWeatherRed = (flagSum?.weatherPenaltyReductionRatio ?? 0) + (sealSum?.weatherPenaltyReductionRatio ?? 0) + transBonusRatio;
  const addBossMit = (flagSum?.bossMechanicMitigationRatio ?? 0) + (sealSum?.bossMechanicMitigationRatio ?? 0) + transBonusRatio;
  const addTurnCleanse = (flagSum?.turnCleanseChance ?? 0) + (sealSum?.turnCleanseChance ?? 0) + transBonusRatio;
  const addDurRed = (flagSum?.debuffDurationReduceChance ?? 0) + (sealSum?.debuffDurationReduceChance ?? 0) + transBonusRatio;
  const reversalChance = Math.min(
    0.9,
    (flagSum?.enemyDebuffReversalChance ?? 0) +
      (sealSum?.enemyDebuffReversalChance ?? 0) +
      (transcendentTier > 0 ? 0.12 * transcendentTier : 0)
  );
  const reversalSp = Math.min(
    28,
    (flagSum?.reversalSpGain ?? 0) + (sealSum?.reversalSpGain ?? 0) + transcendentTier * 4
  );

  const sourceLabels: string[] = [];
  if (flagSum && flagSum.totalSuppressionPct > 0) {
    sourceLabels.push(`깃발 역제 ${flagSum.totalSuppressionPct}%`);
  }
  if (sealSum && sealSum.totalSuppressionPct > 0) {
    sourceLabels.push(`도작 역제 ${sealSum.totalSuppressionPct}%`);
  }
  if (transcendentTier > 0) {
    sourceLabels.push(`초월각성 ${transcendentTier}단`);
  }

  return {
    ...base,
    burnApplyReduction: Math.min(0.88, base.burnApplyReduction + addBurnRed),
    burnDmgMult: Math.max(0.15, base.burnDmgMult * (1 - Math.min(0.65, addBurnDmgRed))),
    scorchedDmgMult: Math.max(0.15, base.scorchedDmgMult * (1 - Math.min(0.65, addBurnDmgRed))),
    stunEarlyClearChance: Math.min(0.92, base.stunEarlyClearChance + addStunClear),
    confusionResistPct: Math.min(88, base.confusionResistPct + addConfRes),
    routResistPct: Math.min(88, base.routResistPct + addRoutRes),
    slowApplyReduction: Math.min(0.88, base.slowApplyReduction + addSlowRed),
    slowPenaltyIgnore: base.slowPenaltyIgnore || addSlowRed >= 0.25,
    moraleApplyReduction: Math.min(0.88, base.moraleApplyReduction + addMoraleRed),
    weatherPenaltyReductionRatio: Math.min(0.95, base.weatherPenaltyReductionRatio + addWeatherRed),
    bossMechanicMitigationRatio: Math.min(0.88, base.bossMechanicMitigationRatio + addBossMit),
    turnCleanseChance: Math.min(0.9, base.turnCleanseChance + addTurnCleanse),
    debuffDurationReduceChance: Math.min(0.85, base.debuffDurationReduceChance + addDurRed),
    enemyDebuffReversalChance: reversalChance,
    reversalSpGain: reversalSp,
    reversalBuffType: transcendentTier >= 2 ? 'ATK_UP' : flagSum ? 'SHIELD' : 'DEF_UP',
    suppressionSourceLabels: sourceLabels,
    isActive: base.isActive || Boolean(flagSum) || Boolean(sealSum) || transcendentTier > 0,
  };
}

// ============================================================
// 최상위 난이도 조건부 해결 -> 깃발/도작 초월 & 명장 이상 각성 장수
// ============================================================

export interface ExtremeTrialConditionCheck {
  id: string;
  label: string;
  met: boolean;
  progressText: string;
}

export interface FlagSealExtremeAwakeningEval {
  eligible: boolean;
  alreadyAwakened: boolean;
  conditions: ExtremeTrialConditionCheck[];
  goldCost: number;
  stoneCost: number;
  manualCost: number;
}

export function evaluateFlagOrSealExtremeAwakening(params: {
  kind: 'FLAG' | 'SEAL';
  itemState: { unlocked: boolean; level: number; extremeAwakened?: boolean; randomAffixes?: DebuffSuppressionAffix[] };
  highestDifficultyCleared?: number;
  clearedDifficulties?: number[];
  highestTowerFloor?: number;
}): FlagSealExtremeAwakeningEval {
  const { kind, itemState, highestDifficultyCleared = 0, clearedDifficulties = [], highestTowerFloor = 0 } = params;
  const maxDiff = Math.max(highestDifficultyCleared, ...(clearedDifficulties.length > 0 ? clearedDifficulties : [0]));
  const diffMet = maxDiff >= 13 || highestTowerFloor >= 25;
  const lvMet = itemState.unlocked && itemState.level >= 10;
  const affixMet = (itemState.randomAffixes?.length ?? 0) === 3;

  const conditions: ExtremeTrialConditionCheck[] = [
    {
      id: 'extreme_difficulty',
      label: '최상위 난이도 13단계+ 또는 패왕의 탑 25층+ 정복',
      met: diffMet,
      progressText: diffMet ? `달성 (최고 난이도 ${maxDiff} / 탑 ${highestTowerFloor}층)` : `미달 (현재 난이도 ${maxDiff}/13 · 탑 ${highestTowerFloor}/25)`,
    },
    {
      id: 'max_level',
      label: `${kind === 'FLAG' ? '깃발' : '도작'} Lv.10 만렙 도달`,
      met: lvMet,
      progressText: lvMet ? '달성 (Lv.10)' : `미달 (Lv.${itemState.level}/10)`,
    },
    {
      id: 'three_affixes',
      label: '적 디버프 역제 3종 옵션 각인 보유',
      met: affixMet,
      progressText: affixMet ? '달성 (3/3 옵션)' : `${itemState.randomAffixes?.length ?? 0}/3`,
    },
  ];

  const alreadyAwakened = Boolean(itemState.extremeAwakened);
  return {
    eligible: !alreadyAwakened && conditions.every((c) => c.met),
    alreadyAwakened,
    conditions,
    goldCost: 1200,
    stoneCost: 6,
    manualCost: 2,
  };
}

export interface HeroTranscendentEligibility {
  heroId: string;
  currentTier: 0 | 1 | 2 | 3;
  maxUnlockableTier: 0 | 1 | 2 | 3;
  nextTier: 1 | 2 | 3 | null;
  nextTierLabel: string;
  canAwakenNext: boolean;
  conditions: ExtremeTrialConditionCheck[];
  goldCost: number;
  sealCost: number;
  masterBookCost: number;
}

export function getTranscendentTierLabel(tier: 0 | 1 | 2 | 3): string {
  if (tier >= 3) return '천명 지존 명장 (3차 초월 각성)';
  if (tier === 2) return '태을 초월 명장 (2차 초월 각성)';
  if (tier === 1) return '무쌍 각성 명장 (1차 초월 각성)';
  return '미각성';
}

export function getTranscendentAwakeningBonuses(
  awakening?: HeroTranscendentAwakeningState | null
): {
  tier: 0 | 1 | 2 | 3;
  coreAll: number;
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  defPiercePct: number;
  dmgReductionPct: number;
  stunResistPct: number;
  startSp: number;
} {
  const tier = (awakening?.awakened ? Math.max(1, Math.min(3, awakening.tier)) : 0) as 0 | 1 | 2 | 3;
  if (tier === 0) {
    return {
      tier: 0,
      coreAll: 0,
      atkPct: 0,
      magPct: 0,
      defPct: 0,
      hpPct: 0,
      critBonus: 0,
      defPiercePct: 0,
      dmgReductionPct: 0,
      stunResistPct: 0,
      startSp: 0,
    };
  }
  const table = {
    1: { coreAll: 6, atkPct: 16, magPct: 16, defPct: 14, hpPct: 16, critBonus: 6, defPiercePct: 10, dmgReductionPct: 6, stunResistPct: 15, startSp: 15 },
    2: { coreAll: 10, atkPct: 26, magPct: 26, defPct: 22, hpPct: 26, critBonus: 10, defPiercePct: 16, dmgReductionPct: 10, stunResistPct: 25, startSp: 25 },
    3: { coreAll: 14, atkPct: 38, magPct: 38, defPct: 32, hpPct: 36, critBonus: 14, defPiercePct: 22, dmgReductionPct: 14, stunResistPct: 35, startSp: 35 },
  }[tier];
  return { tier, ...table };
}

export function evaluateHeroTranscendentEligibility(params: {
  hero: HeroInstance;
  highestDifficultyCleared?: number;
  clearedDifficulties?: number[];
  highestTowerFloor?: number;
  strategicFlags?: Record<string, StrategicFlagState>;
  commandSeals?: Record<string, CommandSealState>;
  strategyTechLevels?: Record<string, number>;
}): HeroTranscendentEligibility {
  const {
    hero,
    highestDifficultyCleared = 0,
    clearedDifficulties = [],
    highestTowerFloor = 0,
    strategicFlags = {},
    commandSeals = {},
    strategyTechLevels = {},
  } = params;

  const currentTier = (hero.transcendentAwakening?.awakened
    ? Math.max(1, Math.min(3, hero.transcendentAwakening.tier))
    : 0) as 0 | 1 | 2 | 3;
  const maxDiff = Math.max(highestDifficultyCleared, ...(clearedDifficulties.length > 0 ? clearedDifficulties : [0]));

  const hasLv10Flag = Object.values(strategicFlags).some((f) => f?.unlocked && f.level >= 10);
  const hasLv10Seal = Object.values(commandSeals).some((s) => s?.unlocked && s.level >= 10);

  const heroFlag = Object.values(strategicFlags).find((f) => f?.unlocked && f.assignedHeroId === hero.id);
  const heroSeal = Object.values(commandSeals).find((s) => s?.unlocked && s.assignedHeroId === hero.id);
  const heroSuppressTotal =
    (heroFlag ? summarizeSuppressionAffixes(heroFlag.randomAffixes ?? [], Boolean(heroFlag.extremeAwakened)).totalSuppressionPct : 0) +
    (heroSeal ? summarizeSuppressionAffixes(heroSeal.randomAffixes ?? [], Boolean(heroSeal.extremeAwakened)).totalSuppressionPct : 0);
  const debuffTechSum = Object.entries(strategyTechLevels)
    .filter(([k]) => k.startsWith('tech_debuff_'))
    .reduce((acc, [, v]) => acc + (v ?? 0), 0);

  const heroMasterReady =
    hero.level >= 25 &&
    ((hero.promotionTier ?? 0) >= 3 || (isMasterEligibleHero(hero.id) && (hero.gongsunMasterRank ?? 0) >= 2)) &&
    (hero.affection ?? 0) >= 60;

  const condTier1Diff = maxDiff >= 13 || highestTowerFloor >= 25;
  const condTier2Diff = maxDiff >= 14 || highestTowerFloor >= 28;
  const condTier3Diff = maxDiff >= 15 || highestTowerFloor >= 30;
  const condRelics = hasLv10Flag && hasLv10Seal;
  const condSuppress = heroSuppressTotal >= 45 || debuffTechSum >= 6 || Boolean(heroFlag?.extremeAwakened || heroSeal?.extremeAwakened);

  const nextTier: 1 | 2 | 3 | null =
    currentTier >= 3 ? null : ((currentTier + 1) as 1 | 2 | 3);

  const diffRequirementForNext =
    nextTier === 3 ? condTier3Diff : nextTier === 2 ? condTier2Diff : condTier1Diff;
  const diffTargetText =
    nextTier === 3
      ? '최고 난이도 15단계 제패 (또는 탑 30층)'
      : nextTier === 2
      ? '최고 난이도 14단계+ 돌파 (또는 탑 28층+)'
      : '최고 난이도 13단계+ 돌파 (또는 탑 25층+)';

  const conditions: ExtremeTrialConditionCheck[] = [
    {
      id: 'extreme_trial_diff',
      label: diffTargetText,
      met: diffRequirementForNext,
      progressText: `현재 난이도 ${maxDiff} · 패왕의 탑 ${highestTowerFloor}층`,
    },
    {
      id: 'flag_seal_lv10',
      label: '깃발 Lv.10 & 도작 Lv.10 각 1종 이상 완수',
      met: condRelics,
      progressText: `깃발 Lv.10 ${hasLv10Flag ? '완료' : '미완료'} · 도작 Lv.10 ${hasLv10Seal ? '완료' : '미완료'}`,
    },
    {
      id: 'debuff_suppression',
      label: '적 디버프 역제 45%+ (깃발·도작 합산) 또는 역제 연구 6레벨+',
      met: condSuppress,
      progressText: `장착 역제합 ${heroSuppressTotal}% · 역제 연구 Lv.${debuffTechSum}`,
    },
    {
      id: 'hero_foundation',
      label: `${HERO_TEMPLATES[hero.id]?.name ?? hero.id} Lv.25+ · 승급 3성+(또는 명장 2+) · 호감도 60+`,
      met: heroMasterReady,
      progressText: `Lv.${hero.level}/25 · 승급 ${hero.promotionTier ?? 0}성 · 호감도 ${hero.affection ?? 0}/60`,
    },
  ];

  let maxUnlockableTier: 0 | 1 | 2 | 3 = 0;
  if (condRelics && condSuppress && heroMasterReady) {
    if (condTier3Diff) maxUnlockableTier = 3;
    else if (condTier2Diff) maxUnlockableTier = 2;
    else if (condTier1Diff) maxUnlockableTier = 1;
  }

  const canAwakenNext = nextTier !== null && maxUnlockableTier >= nextTier;
  const tierCostMult = nextTier ?? 1;

  return {
    heroId: hero.id,
    currentTier,
    maxUnlockableTier,
    nextTier,
    nextTierLabel: nextTier ? getTranscendentTierLabel(nextTier) : getTranscendentTierLabel(currentTier),
    canAwakenNext,
    conditions,
    goldCost: 1500 * tierCostMult,
    sealCost: 5 * tierCostMult,
    masterBookCost: 120 * tierCostMult,
  };
}
