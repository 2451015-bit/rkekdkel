import type {
  ElementType,
  FormationId,
  MissionDef,
  TroopClassId,
  TroopFamily,
} from '../types/game';
import {
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  TROOP_CLASSES,
} from '../data/gameData';

// ============================================================================
// Wave v3.0.0 — Global Difficulty Modes, Battlefield Mutators,
// Pre-Battle Tactic Orders, Formation Counters, Boss Guides & Objectives
// ============================================================================

export type CampaignDifficultyId =
  | 'PEACE'
  | 'STANDARD'
  | 'HARD'
  | 'SHURA'
  | 'HEAVEN';

export type BattlefieldMutatorId =
  | 'IRON_WALL'
  | 'BLITZ_CLOCK'
  | 'NO_HEAL_FOG'
  | 'ELITE_VANGUARD'
  | 'FIRE_WINDS'
  | 'STORM_GALE'
  | 'CRIMSON_OATH'
  | 'TREASURE_LURE'
  | 'BOSS_RAGE'
  | 'DUAL_DOCTRINE';

export type TacticOrderId =
  | 'BALANCED'
  | 'AMBUSH'
  | 'TURTLE'
  | 'FEINT'
  | 'SUPPLY_LINE';

export interface CampaignDifficultyDef {
  id: CampaignDifficultyId;
  name: string;
  tierLabel: string;
  accentColor: string;
  description: string;
  enemyHpMult: number;
  enemyAtkMult: number;
  enemyDefMult: number;
  enemyStartSpBonus: number;
  enemyOpeningShield: boolean;
  enemyOpeningAtkUp: boolean;
  allyHealMult: number;
  rewardMult: number;
  lootDropBonusPct: number;
  threatDelta: number;
}

export interface BattlefieldMutatorDef {
  id: BattlefieldMutatorId;
  name: string;
  category: '적 강화' | '환경 변수' | '전술 제약' | '전리품';
  accentColor: string;
  summary: string;
  rewardBonusPct: number;
  lootBonusPct?: number;
  fameBonusPct?: number;
  enemyHpMult?: number;
  enemyAtkMult?: number;
  enemyDefMult?: number;
  enemyStartSpBonus?: number;
  bossAtkBonusPct?: number;
  bossOpeningShield?: boolean;
  allyStartHpPct?: number;
  allyHealMult?: number;
  allyCritBonusPct?: number;
  fireDmgBonusPct?: number;
  waterDmgPenaltyPct?: number;
  rangedDmgPenaltyPct?: number;
  cavalryDmgBonusPct?: number;
  skillDmgBothBonusPct?: number;
  lateTurnEnrageAfter?: number;
  threatDelta: number;
}

export interface TacticOrderDef {
  id: TacticOrderId;
  name: string;
  accentColor: string;
  summary: string;
  allyStartSpBonus: number;
  allyOpeningShield: boolean;
  allyOpeningAtkUp: boolean;
  allyOpeningDefUp: boolean;
  allyHealBonusPct: number;
  enemyOpeningMoraleDown: boolean;
  enemyAtkDebuffPct: number;
}

export interface CampaignTacticsState {
  difficultyId: CampaignDifficultyId;
  mutatorIds: BattlefieldMutatorId[];
  tacticOrderId: TacticOrderId;
}

export interface CampaignTacticsPreset {
  id: 'SCOUT' | 'DECISIVE' | 'FARM';
  name: string;
  description: string;
  state: CampaignTacticsState;
}

export const MAX_ACTIVE_MUTATORS = 3;
export const MAX_REWARD_MULTIPLIER = 3.85;
export const CAMPAIGN_TACTICS_STORAGE_KEY = 'gunungjeon_campaign_tactics_v1';

export const CAMPAIGN_DIFFICULTIES: Record<
  CampaignDifficultyId,
  CampaignDifficultyDef
> = {
  PEACE: {
    id: 'PEACE',
    name: '평온',
    tierLabel: '입문',
    accentColor: '#5ED098',
    description: '적 전력 감소 및 아군 회복 효율 증가. 편성·상성 학습에 적합합니다.',
    enemyHpMult: 0.84,
    enemyAtkMult: 0.85,
    enemyDefMult: 0.86,
    enemyStartSpBonus: -10,
    enemyOpeningShield: false,
    enemyOpeningAtkUp: false,
    allyHealMult: 1.15,
    rewardMult: 0.85,
    lootDropBonusPct: 0,
    threatDelta: -1,
  },
  STANDARD: {
    id: 'STANDARD',
    name: '정규',
    tierLabel: '표준',
    accentColor: '#DFD1BC',
    description: '원본 삼국지 전략 밸런스 기준. 표준 보상과 적AI 규칙을 적용합니다.',
    enemyHpMult: 1.0,
    enemyAtkMult: 1.0,
    enemyDefMult: 1.0,
    enemyStartSpBonus: 0,
    enemyOpeningShield: false,
    enemyOpeningAtkUp: false,
    allyHealMult: 1.0,
    rewardMult: 1.0,
    lootDropBonusPct: 0,
    threatDelta: 0,
  },
  HARD: {
    id: 'HARD',
    name: '험난',
    tierLabel: '정예',
    accentColor: '#E5B85C',
    description: '적 공·방·체 강화 및 기세 증가. 상성 배치와 선제 제압이 중요합니다.',
    enemyHpMult: 1.22,
    enemyAtkMult: 1.15,
    enemyDefMult: 1.14,
    enemyStartSpBonus: 12,
    enemyOpeningShield: false,
    enemyOpeningAtkUp: false,
    allyHealMult: 0.96,
    rewardMult: 1.3,
    lootDropBonusPct: 15,
    threatDelta: 2,
  },
  SHURA: {
    id: 'SHURA',
    name: '수라',
    tierLabel: '극한',
    accentColor: '#F07A59',
    description: '적 전군 개전 보호막 부여 및 대폭 강화. 치밀한 군략과 회복 관리가 필수입니다.',
    enemyHpMult: 1.48,
    enemyAtkMult: 1.3,
    enemyDefMult: 1.28,
    enemyStartSpBonus: 22,
    enemyOpeningShield: true,
    enemyOpeningAtkUp: false,
    allyHealMult: 0.9,
    rewardMult: 1.75,
    lootDropBonusPct: 30,
    threatDelta: 4,
  },
  HEAVEN: {
    id: 'HEAVEN',
    name: '천명',
    tierLabel: '신화',
    accentColor: '#E05A47',
    description: '천하 최강자 시험대. 적 전군 보호막+기세 강화, 최고 수준의 보상 배율을 제공합니다.',
    enemyHpMult: 1.8,
    enemyAtkMult: 1.48,
    enemyDefMult: 1.42,
    enemyStartSpBonus: 32,
    enemyOpeningShield: true,
    enemyOpeningAtkUp: true,
    allyHealMult: 0.85,
    rewardMult: 2.35,
    lootDropBonusPct: 50,
    threatDelta: 6,
  },
};

export const CAMPAIGN_DIFFICULTY_ORDER: CampaignDifficultyId[] = [
  'PEACE',
  'STANDARD',
  'HARD',
  'SHURA',
  'HEAVEN',
];

export const BATTLEFIELD_MUTATORS: Record<
  BattlefieldMutatorId,
  BattlefieldMutatorDef
> = {
  IRON_WALL: {
    id: 'IRON_WALL',
    name: '철벽 방진',
    category: '적 강화',
    accentColor: '#8FB2DF',
    summary: '적 방어 +22%, 보상 +18%. 방어 관통·책략 피해가 유리합니다.',
    rewardBonusPct: 18,
    enemyDefMult: 1.22,
    threatDelta: 1,
  },
  BLITZ_CLOCK: {
    id: 'BLITZ_CLOCK',
    name: '속전속결',
    category: '전술 제약',
    accentColor: '#F2C15A',
    summary: '장기전(8턴 이후) 적 기세 상승 경고, 보상 +20%. 초반 돌파가 핵심입니다.',
    rewardBonusPct: 20,
    lateTurnEnrageAfter: 8,
    threatDelta: 1,
  },
  NO_HEAL_FOG: {
    id: 'NO_HEAL_FOG',
    name: '역병 안개',
    category: '전술 제약',
    accentColor: '#98C47E',
    summary: '전장 회복 효율 -35%, 보상 +22%. 보호막·속공 제압을 권장합니다.',
    rewardBonusPct: 22,
    allyHealMult: 0.65,
    threatDelta: 2,
  },
  ELITE_VANGUARD: {
    id: 'ELITE_VANGUARD',
    name: '선봉 정예화',
    category: '적 강화',
    accentColor: '#F07A59',
    summary: '적 시작 기력(SP) +25, 보상 +16%. 초반 적 스킬 폭주에 대비하세요.',
    rewardBonusPct: 16,
    enemyStartSpBonus: 25,
    threatDelta: 1,
  },
  FIRE_WINDS: {
    id: 'FIRE_WINDS',
    name: '열풍 계절',
    category: '환경 변수',
    accentColor: '#F59E0B',
    summary: '화(火) 피해 +20% / 수(水) -10%, 보상 +12%. 화공 장수가 빛납니다.',
    rewardBonusPct: 12,
    fireDmgBonusPct: 20,
    waterDmgPenaltyPct: 10,
    threatDelta: 0.5,
  },
  STORM_GALE: {
    id: 'STORM_GALE',
    name: '광풍 전장',
    category: '환경 변수',
    accentColor: '#67B8E8',
    summary: '원거리 사격 -8% / 기병 돌격 +12%, 보상 +14%. 기병 편성을 권장합니다.',
    rewardBonusPct: 14,
    rangedDmgPenaltyPct: 8,
    cavalryDmgBonusPct: 12,
    threatDelta: 0.5,
  },
  CRIMSON_OATH: {
    id: 'CRIMSON_OATH',
    name: '배수진',
    category: '전술 제약',
    accentColor: '#E05A47',
    summary: '아군 시작 병력 82%, 치명타 +12%, 보상 +24%. 하이리스크 속공 전법입니다.',
    rewardBonusPct: 24,
    allyStartHpPct: 82,
    allyCritBonusPct: 12,
    threatDelta: 2,
  },
  TREASURE_LURE: {
    id: 'TREASURE_LURE',
    name: '보물 약탈전',
    category: '전리품',
    accentColor: '#F2C15A',
    summary: '적 병력 +20%, 은화·전리품 +35%. 자원 파밍에 최적화되어 있습니다.',
    rewardBonusPct: 35,
    lootBonusPct: 20,
    enemyHpMult: 1.2,
    threatDelta: 1,
  },
  BOSS_RAGE: {
    id: 'BOSS_RAGE',
    name: '장수 폭주',
    category: '적 강화',
    accentColor: '#D9534F',
    summary: '적 보스 공격 +18%·개전 보호막, 위명 +28%. 보스 집중 마킹이 필수입니다.',
    rewardBonusPct: 18,
    fameBonusPct: 28,
    bossAtkBonusPct: 18,
    bossOpeningShield: true,
    threatDelta: 1.5,
  },
  DUAL_DOCTRINE: {
    id: 'DUAL_DOCTRINE',
    name: '쌍진 군령',
    category: '환경 변수',
    accentColor: '#C59CE8',
    summary: '아군·적 모두 스킬 위력 +18%, 보상 +15%. 고화력 스킬 공방이 펼쳐집니다.',
    rewardBonusPct: 15,
    skillDmgBothBonusPct: 18,
    threatDelta: 1,
  },
};

export const BATTLEFIELD_MUTATOR_ORDER: BattlefieldMutatorId[] = [
  'IRON_WALL',
  'BLITZ_CLOCK',
  'NO_HEAL_FOG',
  'ELITE_VANGUARD',
  'FIRE_WINDS',
  'STORM_GALE',
  'CRIMSON_OATH',
  'TREASURE_LURE',
  'BOSS_RAGE',
  'DUAL_DOCTRINE',
];

export const TACTIC_ORDERS: Record<TacticOrderId, TacticOrderDef> = {
  BALANCED: {
    id: 'BALANCED',
    name: '정병 포진',
    accentColor: '#C8B89B',
    summary: '특별한 패널티 없이 기본 능력치를 유지하는 정석 운용입니다.',
    allyStartSpBonus: 0,
    allyOpeningShield: false,
    allyOpeningAtkUp: false,
    allyOpeningDefUp: false,
    allyHealBonusPct: 0,
    enemyOpeningMoraleDown: false,
    enemyAtkDebuffPct: 0,
  },
  AMBUSH: {
    id: 'AMBUSH',
    name: '기습 선공',
    accentColor: '#F5B041',
    summary: '개전 아군 전군 공격 강화(ATK_UP) 및 기력 +10 부여로 초반 제압을 노립니다.',
    allyStartSpBonus: 10,
    allyOpeningShield: false,
    allyOpeningAtkUp: true,
    allyOpeningDefUp: false,
    allyHealBonusPct: 0,
    enemyOpeningMoraleDown: false,
    enemyAtkDebuffPct: 0,
  },
  TURTLE: {
    id: 'TURTLE',
    name: '견벽 청야',
    accentColor: '#76B5E8',
    summary: '개전 아군 전군 보호막(SHIELD) 및 방어 강화(DEF_UP)로 안정적으로 버팁니다.',
    allyStartSpBonus: 0,
    allyOpeningShield: true,
    allyOpeningAtkUp: false,
    allyOpeningDefUp: true,
    allyHealBonusPct: 5,
    enemyOpeningMoraleDown: false,
    enemyAtkDebuffPct: 0,
  },
  FEINT: {
    id: 'FEINT',
    name: '유인 책략',
    accentColor: '#D6A15A',
    summary: '적 선봉을 교란해 개전 사기 저하(MORALE_DOWN)와 공격 -8%를 유발합니다.',
    allyStartSpBonus: 0,
    allyOpeningShield: false,
    allyOpeningAtkUp: false,
    allyOpeningDefUp: false,
    allyHealBonusPct: 0,
    enemyOpeningMoraleDown: true,
    enemyAtkDebuffPct: 8,
  },
  SUPPLY_LINE: {
    id: 'SUPPLY_LINE',
    name: '군량 보급',
    accentColor: '#5ED098',
    summary: '아군 시작 기력 +18 및 회복 효율 +15%로 장기전 유지력을 극대화합니다.',
    allyStartSpBonus: 18,
    allyOpeningShield: false,
    allyOpeningAtkUp: false,
    allyOpeningDefUp: false,
    allyHealBonusPct: 15,
    enemyOpeningMoraleDown: false,
    enemyAtkDebuffPct: 0,
  },
};

export const TACTIC_ORDER_LIST: TacticOrderId[] = [
  'BALANCED',
  'AMBUSH',
  'TURTLE',
  'FEINT',
  'SUPPLY_LINE',
];

export const DEFAULT_CAMPAIGN_TACTICS: CampaignTacticsState = {
  difficultyId: 'STANDARD',
  mutatorIds: [],
  tacticOrderId: 'BALANCED',
};

export const CAMPAIGN_TACTICS_PRESETS: CampaignTacticsPreset[] = [
  {
    id: 'SCOUT',
    name: '정찰 안정',
    description: '안전한 탐색과 빠른 상성 파악에 적합한 평온·견벽 조합',
    state: {
      difficultyId: 'PEACE',
      mutatorIds: [],
      tacticOrderId: 'TURTLE',
    },
  },
  {
    id: 'FARM',
    name: '전리품 파밍',
    description: '험난 난이도 + 보물 약탈전 + 군량 보급으로 은화·재료 수급 극대화',
    state: {
      difficultyId: 'HARD',
      mutatorIds: ['TREASURE_LURE', 'DUAL_DOCTRINE'],
      tacticOrderId: 'SUPPLY_LINE',
    },
  },
  {
    id: 'DECISIVE',
    name: '수라 결전',
    description: '수라 + 철벽·장수 폭주 + 기습 선공으로 최고 위명과 전리품 도전',
    state: {
      difficultyId: 'SHURA',
      mutatorIds: ['IRON_WALL', 'BOSS_RAGE', 'BLITZ_CLOCK'],
      tacticOrderId: 'AMBUSH',
    },
  },
];

export function normalizeCampaignTactics(raw: unknown): CampaignTacticsState {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_CAMPAIGN_TACTICS, mutatorIds: [] };
  const obj = raw as Partial<CampaignTacticsState>;
  const difficultyId: CampaignDifficultyId =
    obj.difficultyId && obj.difficultyId in CAMPAIGN_DIFFICULTIES
      ? obj.difficultyId
      : 'STANDARD';
  const tacticOrderId: TacticOrderId =
    obj.tacticOrderId && obj.tacticOrderId in TACTIC_ORDERS
      ? obj.tacticOrderId
      : 'BALANCED';
  const seen = new Set<BattlefieldMutatorId>();
  const mutatorIds: BattlefieldMutatorId[] = [];
  if (Array.isArray(obj.mutatorIds)) {
    for (const id of obj.mutatorIds) {
      if (
        typeof id === 'string' &&
        id in BATTLEFIELD_MUTATORS &&
        !seen.has(id as BattlefieldMutatorId) &&
        mutatorIds.length < MAX_ACTIVE_MUTATORS
      ) {
        seen.add(id as BattlefieldMutatorId);
        mutatorIds.push(id as BattlefieldMutatorId);
      }
    }
  }
  return { difficultyId, mutatorIds, tacticOrderId };
}

export function loadCampaignTactics(): CampaignTacticsState {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(CAMPAIGN_TACTICS_STORAGE_KEY);
      if (raw) {
        return normalizeCampaignTactics(JSON.parse(raw));
      }
    }
  } catch {
    // ignore storage errors in restricted environments
  }
  return { ...DEFAULT_CAMPAIGN_TACTICS, mutatorIds: [] };
}

export function saveCampaignTactics(state: CampaignTacticsState): CampaignTacticsState {
  const clean = normalizeCampaignTactics(state);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(CAMPAIGN_TACTICS_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // ignore storage errors
  }
  return clean;
}

export function toggleCampaignMutator(
  state: CampaignTacticsState,
  mutatorId: BattlefieldMutatorId
): CampaignTacticsState {
  const cur = normalizeCampaignTactics(state);
  if (cur.mutatorIds.includes(mutatorId)) {
    return {
      ...cur,
      mutatorIds: cur.mutatorIds.filter((id) => id !== mutatorId),
    };
  }
  if (cur.mutatorIds.length >= MAX_ACTIVE_MUTATORS) {
    return {
      ...cur,
      mutatorIds: [...cur.mutatorIds.slice(1), mutatorId],
    };
  }
  return {
    ...cur,
    mutatorIds: [...cur.mutatorIds, mutatorId],
  };
}

export interface ComputedCampaignModifiers {
  state: CampaignTacticsState;
  difficulty: CampaignDifficultyDef;
  mutators: BattlefieldMutatorDef[];
  tacticOrder: TacticOrderDef;
  enemyHpMult: number;
  enemyAtkMult: number;
  enemyDefMult: number;
  bossAtkMult: number;
  enemyStartSpBonus: number;
  enemyOpeningShield: boolean;
  enemyOpeningAtkUp: boolean;
  bossOpeningShield: boolean;
  enemyOpeningMoraleDown: boolean;
  allyStartHpPct: number;
  allyStartSpBonus: number;
  allyOpeningShield: boolean;
  allyOpeningAtkUp: boolean;
  allyOpeningDefUp: boolean;
  allyHealMult: number;
  allyCritBonusPct: number;
  rewardMult: number;
  fameMult: number;
  lootDropBonusPct: number;
  fireDmgBonusPct: number;
  waterDmgPenaltyPct: number;
  rangedDmgPenaltyPct: number;
  cavalryDmgBonusPct: number;
  skillDmgBothBonusPct: number;
  lateTurnEnrageAfter: number | null;
  totalThreatDelta: number;
  isModified: boolean;
}

export function computeCampaignModifiers(
  input?: CampaignTacticsState
): ComputedCampaignModifiers {
  const state = normalizeCampaignTactics(input ?? DEFAULT_CAMPAIGN_TACTICS);
  const difficulty = CAMPAIGN_DIFFICULTIES[state.difficultyId];
  const mutators = state.mutatorIds.map((id) => BATTLEFIELD_MUTATORS[id]);
  const tacticOrder = TACTIC_ORDERS[state.tacticOrderId];

  let enemyHpMult = difficulty.enemyHpMult;
  let enemyAtkMult = difficulty.enemyAtkMult;
  let enemyDefMult = difficulty.enemyDefMult;
  let bossAtkMult = 1.0;
  let enemyStartSpBonus = difficulty.enemyStartSpBonus;
  let bossOpeningShield = false;
  let allyStartHpPct = 100;
  let allyHealMult = difficulty.allyHealMult * (1 + tacticOrder.allyHealBonusPct / 100);
  let allyCritBonusPct = 0;
  let rewardBonusPct = 0;
  let fameBonusPct = 0;
  let lootDropBonusPct = difficulty.lootDropBonusPct;
  let fireDmgBonusPct = 0;
  let waterDmgPenaltyPct = 0;
  let rangedDmgPenaltyPct = 0;
  let cavalryDmgBonusPct = 0;
  let skillDmgBothBonusPct = 0;
  let lateTurnEnrageAfter: number | null = null;
  let totalThreatDelta = difficulty.threatDelta;

  for (const m of mutators) {
    if (m.enemyHpMult) enemyHpMult *= m.enemyHpMult;
    if (m.enemyAtkMult) enemyAtkMult *= m.enemyAtkMult;
    if (m.enemyDefMult) enemyDefMult *= m.enemyDefMult;
    if (m.bossAtkBonusPct) bossAtkMult *= 1 + m.bossAtkBonusPct / 100;
    if (m.enemyStartSpBonus) enemyStartSpBonus += m.enemyStartSpBonus;
    if (m.bossOpeningShield) bossOpeningShield = true;
    if (m.allyStartHpPct) allyStartHpPct = Math.min(allyStartHpPct, m.allyStartHpPct);
    if (m.allyHealMult) allyHealMult *= m.allyHealMult;
    if (m.allyCritBonusPct) allyCritBonusPct += m.allyCritBonusPct;
    rewardBonusPct += m.rewardBonusPct;
    if (m.fameBonusPct) fameBonusPct += m.fameBonusPct;
    if (m.lootBonusPct) lootDropBonusPct += m.lootBonusPct;
    if (m.fireDmgBonusPct) fireDmgBonusPct += m.fireDmgBonusPct;
    if (m.waterDmgPenaltyPct) waterDmgPenaltyPct += m.waterDmgPenaltyPct;
    if (m.rangedDmgPenaltyPct) rangedDmgPenaltyPct += m.rangedDmgPenaltyPct;
    if (m.cavalryDmgBonusPct) cavalryDmgBonusPct += m.cavalryDmgBonusPct;
    if (m.skillDmgBothBonusPct) skillDmgBothBonusPct += m.skillDmgBothBonusPct;
    if (m.lateTurnEnrageAfter) {
      lateTurnEnrageAfter =
        lateTurnEnrageAfter === null
          ? m.lateTurnEnrageAfter
          : Math.min(lateTurnEnrageAfter, m.lateTurnEnrageAfter);
    }
    totalThreatDelta += m.threatDelta;
  }

  if (tacticOrder.enemyAtkDebuffPct > 0) {
    enemyAtkMult *= 1 - tacticOrder.enemyAtkDebuffPct / 100;
  }

  const rewardMult = Math.min(
    MAX_REWARD_MULTIPLIER,
    Math.round(difficulty.rewardMult * (1 + rewardBonusPct / 100) * 100) / 100
  );
  const fameMult = Math.min(
    MAX_REWARD_MULTIPLIER,
    Math.round(rewardMult * (1 + fameBonusPct / 100) * 100) / 100
  );

  return {
    state,
    difficulty,
    mutators,
    tacticOrder,
    enemyHpMult: Math.round(enemyHpMult * 1000) / 1000,
    enemyAtkMult: Math.round(enemyAtkMult * 1000) / 1000,
    enemyDefMult: Math.round(enemyDefMult * 1000) / 1000,
    bossAtkMult: Math.round(bossAtkMult * 1000) / 1000,
    enemyStartSpBonus,
    enemyOpeningShield: difficulty.enemyOpeningShield,
    enemyOpeningAtkUp: difficulty.enemyOpeningAtkUp,
    bossOpeningShield,
    enemyOpeningMoraleDown: tacticOrder.enemyOpeningMoraleDown,
    allyStartHpPct,
    allyStartSpBonus: tacticOrder.allyStartSpBonus,
    allyOpeningShield: tacticOrder.allyOpeningShield,
    allyOpeningAtkUp: tacticOrder.allyOpeningAtkUp,
    allyOpeningDefUp: tacticOrder.allyOpeningDefUp,
    allyHealMult: Math.round(allyHealMult * 100) / 100,
    allyCritBonusPct,
    rewardMult,
    fameMult,
    lootDropBonusPct,
    fireDmgBonusPct,
    waterDmgPenaltyPct,
    rangedDmgPenaltyPct,
    cavalryDmgBonusPct,
    skillDmgBothBonusPct,
    lateTurnEnrageAfter,
    totalThreatDelta: Math.round(totalThreatDelta * 10) / 10,
    isModified:
      state.difficultyId !== 'STANDARD' ||
      state.mutatorIds.length > 0 ||
      state.tacticOrderId !== 'BALANCED',
  };
}

// ============================================================================
// Formation Counter Matrix (15 진형 상성 분석기)
// ============================================================================

type FormationArchetype = 'OFFENSE' | 'DEFENSE' | 'FLANK' | 'FLEX';

const FORMATION_ARCHETYPE: Record<FormationId, FormationArchetype> = {
  ARROW: 'OFFENSE',
  CRESCENT: 'OFFENSE',
  PURSUIT: 'FLANK',
  SNAKE: 'FLANK',
  ANHANG: 'FLANK',
  SQUARE: 'DEFENSE',
  IRON_BUCKET: 'DEFENSE',
  FISH: 'DEFENSE',
  CRANE: 'FLEX',
  BAGUA: 'FLEX',
  BAISHUI: 'FLEX',
  HEXAGRAM: 'FLEX',
  HWARYONG: 'OFFENSE',
  SAMJAE: 'FLEX',
  TAEGEUK: 'DEFENSE',
};

const ARCHETYPE_LABEL: Record<FormationArchetype, string> = {
  OFFENSE: '돌파 공격진',
  DEFENSE: '견고 수비진',
  FLANK: '기동 포위진',
  FLEX: '변화 지략진',
};

const ARCHETYPE_COUNTERS: Record<FormationArchetype, FormationArchetype> = {
  OFFENSE: 'DEFENSE',
  DEFENSE: 'FLANK',
  FLANK: 'OFFENSE',
  FLEX: 'FLEX',
};

export interface FormationMatchupResult {
  relation: 'ADVANTAGE' | 'EVEN' | 'DISADVANTAGE';
  label: string;
  accentColor: string;
  playerArchetype: string;
  enemyArchetype: string;
  tip: string;
  damageDeltaPct: number;
}

export function evaluateFormationMatchup(
  playerFormationId: FormationId,
  enemyFormationId: FormationId = 'SQUARE'
): FormationMatchupResult {
  const pArch = FORMATION_ARCHETYPE[playerFormationId] ?? 'FLEX';
  const eArch = FORMATION_ARCHETYPE[enemyFormationId] ?? 'DEFENSE';
  const pName = FORMATIONS[playerFormationId]?.name ?? playerFormationId;
  const eName = FORMATIONS[enemyFormationId]?.name ?? enemyFormationId;

  if (pArch === 'FLEX' && eArch !== 'FLEX') {
    return {
      relation: 'EVEN',
      label: '균형 대응',
      accentColor: '#DFD1BC',
      playerArchetype: ARCHETYPE_LABEL[pArch],
      enemyArchetype: ARCHETYPE_LABEL[eArch],
      tip: `${pName}(지략진)은 ${eName} 상대로 큰 약점 없이 안정적으로 운용할 수 있습니다.`,
      damageDeltaPct: 3,
    };
  }
  if (ARCHETYPE_COUNTERS[pArch] === eArch && pArch !== eArch) {
    return {
      relation: 'ADVANTAGE',
      label: '진형 우위',
      accentColor: '#5ED098',
      playerArchetype: ARCHETYPE_LABEL[pArch],
      enemyArchetype: ARCHETYPE_LABEL[eArch],
      tip: `${pName}(${ARCHETYPE_LABEL[pArch]})이 ${eName}(${ARCHETYPE_LABEL[eArch]})의 허점을 찌릅니다.`,
      damageDeltaPct: 10,
    };
  }
  if (ARCHETYPE_COUNTERS[eArch] === pArch && pArch !== eArch) {
    return {
      relation: 'DISADVANTAGE',
      label: '진형 불리',
      accentColor: '#F07A59',
      playerArchetype: ARCHETYPE_LABEL[pArch],
      enemyArchetype: ARCHETYPE_LABEL[eArch],
      tip: `${eName}(${ARCHETYPE_LABEL[eArch]}) 상대로 불리합니다. 지략진 또는 상극 진형 교체를 권장합니다.`,
      damageDeltaPct: -8,
    };
  }
  return {
    relation: 'EVEN',
    label: '호각 대치',
    accentColor: '#DFD1BC',
    playerArchetype: ARCHETYPE_LABEL[pArch],
    enemyArchetype: ARCHETYPE_LABEL[eArch],
    tip: `${pName} 대 ${eName} 구도는 호각세입니다. 병종 상성과 지형 활용이 승부를 가릅니다.`,
    damageDeltaPct: 0,
  };
}

// ============================================================================
// Boss Counter Guide (적 보스 파훼 전략 분석기)
// ============================================================================

const ELEMENT_COUNTER: Record<ElementType, ElementType> = {
  WOOD: 'METAL',
  FIRE: 'WATER',
  EARTH: 'WOOD',
  METAL: 'FIRE',
  WATER: 'EARTH',
};

const FAMILY_COUNTER: Record<TroopFamily, { label: string; example: string }> = {
  SPEAR: { label: '궁병·책사 원거리 견제', example: '궁병 / 노병 / 책사' },
  CAVALRY: { label: '창병·극병 대돌격 방진', example: '창병 / 극병' },
  ARCHER: { label: '기병 고속 침투 돌파', example: '경기병 / 중기병' },
  STRATEGIST: { label: '기병·검병 측후방 급습', example: '경기병 / 도병' },
  GUARDIAN: { label: '책략·방어 관통 집중 공격', example: '책사 / 공성 / 극병' },
};

export interface MissionBossCounterGuide {
  hasBoss: boolean;
  bossName: string;
  bossClassLabel: string;
  bossElementLabel: string;
  recommendedElement: ElementType;
  recommendedElementLabel: string;
  recommendedClassTip: string;
  cautionText: string;
}

export function analyzeMissionBossCounters(
  mission: MissionDef
): MissionBossCounterGuide {
  const boss = mission.enemies.find((e) => e.isBoss) ?? mission.enemies[0];
  if (!boss) {
    return {
      hasBoss: false,
      bossName: '선봉대',
      bossClassLabel: '혼성 부대',
      bossElementLabel: '무속성',
      recommendedElement: 'FIRE',
      recommendedElementLabel: ELEMENT_INFO.FIRE.name,
      recommendedClassTip: '균형 편성 권장',
      cautionText: '지형 이점과 선제 화력을 확보하세요.',
    };
  }
  const tpl = ENEMY_TEMPLATES[boss.enemyTemplateId];
  const clsDef = TROOP_CLASSES[boss.troopClass as TroopClassId];
  const elemDef = ELEMENT_INFO[boss.element];
  const counterElem = ELEMENT_COUNTER[boss.element] ?? 'FIRE';
  const counterElemDef = ELEMENT_INFO[counterElem];
  const familyCounter = FAMILY_COUNTER[clsDef?.family ?? 'SPEAR'];

  return {
    hasBoss: Boolean(boss.isBoss),
    bossName: boss.name ?? tpl?.name ?? '적장',
    bossClassLabel: clsDef?.name ?? '부대장',
    bossElementLabel: elemDef?.name ?? boss.element,
    recommendedElement: counterElem,
    recommendedElementLabel: counterElemDef?.name ?? counterElem,
    recommendedClassTip: `${familyCounter.label} (${familyCounter.example})`,
    cautionText:
      mission.difficulty >= 7
        ? '체력 58% 이하 폭주 구간 진입 시 보호막 및 필살기 연계를 경계하세요.'
        : mission.difficulty >= 5
        ? '보스의 철벽 특성이 강해 관통·책략·상성 공격이 효과적입니다.'
        : '보스를 고립시키고 전위 탱커로 반격을 받아내는 운영이 안정적입니다.',
  };
}

// ============================================================================
// Battle Tactical Bonus Objectives (전장 전술 목표 3종)
// ============================================================================

export interface TacticalObjectiveDef {
  id: string;
  label: string;
  description: string;
  targetValue: number;
  bonusGoldPct: number;
}

export interface TacticalObjectiveEval extends TacticalObjectiveDef {
  achieved: boolean;
  progressText: string;
}

export function buildBattleObjectives(
  mission: MissionDef,
  mods?: ComputedCampaignModifiers
): TacticalObjectiveDef[] {
  const blitzTurnLimit = mission.difficulty >= 8 ? 10 : mission.difficulty >= 5 ? 8 : 6;
  const activeMods = mods ?? computeCampaignModifiers();
  const isHardMode =
    activeMods.state.difficultyId === 'HARD' ||
    activeMods.state.difficultyId === 'SHURA' ||
    activeMods.state.difficultyId === 'HEAVEN' ||
    activeMods.mutators.length > 0;

  return [
    {
      id: 'BLITZ_VICTORY',
      label: '속전속결',
      description: `${blitzTurnLimit}턴 이내 전투 승리`,
      targetValue: blitzTurnLimit,
      bonusGoldPct: 10,
    },
    {
      id: 'HIGH_SURVIVAL',
      label: '철통 지휘',
      description: '아군 생존율 80% 이상 유지',
      targetValue: 80,
      bonusGoldPct: 10,
    },
    isHardMode
      ? {
          id: 'CHALLENGE_CLEAR',
          label: '강적 돌파',
          description: `${activeMods.difficulty.name} 난이도 · 변이 조건 돌파 승리`,
          targetValue: 1,
          bonusGoldPct: 15,
        }
      : {
          id: 'CLEAN_STRIKE',
          label: '전과 극대화',
          description: '적 전멸 승리 및 전선 유지',
          targetValue: 1,
          bonusGoldPct: 8,
        },
  ];
}

export function evaluateBattleObjectives(params: {
  mission: MissionDef;
  victory: boolean;
  turnsTaken: number;
  alliesAlive: number;
  alliesTotal: number;
  mods?: ComputedCampaignModifiers;
}): {
  items: TacticalObjectiveEval[];
  completedCount: number;
  totalBonusGoldPct: number;
} {
  const defs = buildBattleObjectives(params.mission, params.mods);
  const totalSafe = Math.max(1, params.alliesTotal);
  const survivalPct = Math.round((params.alliesAlive / totalSafe) * 100);
  const items: TacticalObjectiveEval[] = defs.map((d) => {
    if (d.id === 'BLITZ_VICTORY') {
      const ok = params.victory && params.turnsTaken <= d.targetValue;
      return {
        ...d,
        achieved: ok,
        progressText: `${params.turnsTaken}/${d.targetValue}턴`,
      };
    }
    if (d.id === 'HIGH_SURVIVAL') {
      const ok = params.victory && survivalPct >= d.targetValue;
      return {
        ...d,
        achieved: ok,
        progressText: `생존 ${survivalPct}%`,
      };
    }
    return {
      ...d,
      achieved: params.victory,
      progressText: params.victory ? '달성' : '미달성',
    };
  });
  const completedCount = items.filter((i) => i.achieved).length;
  const totalBonusGoldPct = items
    .filter((i) => i.achieved)
    .reduce((sum, i) => sum + i.bonusGoldPct, 0);
  return { items, completedCount, totalBonusGoldPct };
}

// ============================================================================
// Threat Rating & Reward Forecast
// ============================================================================

export interface CampaignThreatForecast {
  effectiveDifficulty: number;
  rating: '압도' | '우세' | '호각' | '위험' | '절망';
  accentColor: string;
  advice: string;
  estimatedGold: number;
  estimatedFame: number;
}

export function evaluateCampaignThreat(
  mission: MissionDef,
  avgPartyLevel: number,
  mods: ComputedCampaignModifiers
): CampaignThreatForecast {
  const effectiveDifficulty = Math.max(
    1,
    Math.round((mission.difficulty + mods.totalThreatDelta) * 10) / 10
  );
  const enemyAvgLv =
    mission.enemies.length > 0
      ? mission.enemies.reduce((s, e) => s + e.level, 0) / mission.enemies.length
      : mission.recommendedLevel;
  const effectivePowerGap =
    avgPartyLevel - (enemyAvgLv + mods.totalThreatDelta * 2.2);

  let rating: CampaignThreatForecast['rating'] = '호각';
  let accentColor = '#F2C15A';
  let advice = '';

  if (effectivePowerGap >= 8) {
    rating = '압도';
    accentColor: '#5ED098';
    advice = '충분히 우세합니다. 변이 조건을 추가해 보상을 높여 보세요.';
  } else if (effectivePowerGap >= 2) {
    rating = '우세';
    accentColor: '#76C7A0';
    advice = '안정적인 승리 예상 구간입니다. 속전속결 목표에 도전해 보세요.';
  } else if (effectivePowerGap >= -4) {
    rating = '호각';
    accentColor: '#F2C15A';
    advice = '진형 상성과 속성 카운터가 승패를 가르는 긴장감 있는 교전입니다.';
  } else if (effectivePowerGap >= -10) {
    rating = '위험';
    accentColor: '#F07A59';
    advice = '강적 구간입니다. 견벽 청야·유인 책략 또는 병력 강화를 권장합니다.';
  } else {
    rating = '절망';
    accentColor: '#E05A47';
    advice = '전력 차이가 큽니다. 난이도나 변이 조건을 낮춰 재정비하는 것이 안전합니다.';
  }

  return {
    effectiveDifficulty,
    rating,
    accentColor,
    advice,
    estimatedGold: Math.round(mission.rewardsPreview.gold * mods.rewardMult),
    estimatedFame: Math.round(mission.rewardsPreview.fame * mods.fameMult),
  };
}

export function formatCampaignModifierBadge(mods: ComputedCampaignModifiers): string {
  const parts = [`${mods.difficulty.name}`];
  if (mods.mutators.length > 0) {
    parts.push(`변이 ${mods.mutators.length}`);
  }
  if (mods.tacticOrder.id !== 'BALANCED') {
    parts.push(mods.tacticOrder.name);
  }
  if (mods.rewardMult !== 1) {
    parts.push(`보상 ×${mods.rewardMult.toFixed(2)}`);
  }
  return parts.join(' · ');
}
