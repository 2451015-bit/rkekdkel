import {
  SpecialTalismanBonusSet,
  SpecialTalismanDef,
  SpecialTalismanId,
  SpecialTalismanState,
} from '../types/game';

export const MAX_TALISMAN_LEVEL = 20;

export const SPECIAL_TALISMANS: SpecialTalismanDef[] = [
  {
    id: 'tal_taiping_heaven',
    name: '태평천명부',
    hanja: '太平天命符',
    subtitle: '생명 · 기력 · 상태저항의 도술 탈리스만',
    imageUrl: '/src/assets/images/talisman_taiping_manhwa_1797595706924.jpg',
    accentColor: '#F5C451',
    maxLevel: MAX_TALISMAN_LEVEL,
    unlockGold: 320,
    unlockManuals: 1,
    baseGoldCost: 140,
    goldCostStep: 45,
    description:
      '태평도의 천명 비술을 봉인한 부적입니다. 장착 구분 없이 해금 및 단계 강화만으로 전군 최대 병력, 상태이상 저항, 매 턴 기력 회복이 영구 누적됩니다.',
    perLevelBonuses: {
      hpPct: 0.7,
      dmgTakenReductionPct: 0.25,
      stunResistPct: 0.6,
      spPerTurn: 0.2,
    },
    milestones: [
      {
        level: 5,
        title: '+5강 태평의 서광',
        summary: '최대 병력 +3% · 기절/혼란 저항 +4%',
        bonuses: { hpPct: 3, stunResistPct: 4 },
      },
      {
        level: 10,
        title: '+10강 황천 호위진',
        summary: '받는 피해 경감 +2.5% · 턴당 SP +2',
        bonuses: { dmgTakenReductionPct: 2.5, spPerTurn: 2 },
      },
      {
        level: 15,
        title: '+15강 창천대길 결계',
        summary: '책략 +4% · 마법 방어 +10 · 최대 병력 +4%',
        bonuses: { magPct: 4, magDef: 10, hpPct: 4 },
      },
      {
        level: 20,
        title: '+20강 태평요술 극성',
        summary: '전군 턴당 SP +3 · 받는 피해 경감 +3.5% · 개전 SP +8',
        bonuses: { spPerTurn: 3, dmgTakenReductionPct: 3.5, startSp: 8 },
      },
    ],
  },
  {
    id: 'tal_qinglong_breaker',
    name: '청룡파군부',
    hanja: '靑龍破軍符',
    subtitle: '공격 · 치명 · 방어관통의 파진 탈리스만',
    imageUrl: '/src/assets/images/talisman_qinglong_manhwa_1797595704170.jpg',
    accentColor: '#3ED1A5',
    maxLevel: MAX_TALISMAN_LEVEL,
    unlockGold: 380,
    unlockManuals: 1,
    baseGoldCost: 160,
    goldCostStep: 50,
    description:
      '청룡의 파군 기세를 담은 옥패 부적입니다. 단계가 오를수록 전군의 물리·책략 화력, 치명타율, 치명타 피해, 적 방어 관통력이 크게 높아집니다.',
    perLevelBonuses: {
      atkPct: 0.65,
      magPct: 0.65,
      critBonus: 0.45,
      critDmgPct: 0.9,
      defPiercePct: 0.4,
    },
    milestones: [
      {
        level: 5,
        title: '+5강 예리한 용아',
        summary: '물리·책략 공격 +3% · 치명타 +3%',
        bonuses: { atkPct: 3, magPct: 3, critBonus: 3 },
      },
      {
        level: 10,
        title: '+10강 청룡 파갑격',
        summary: '방어 관통 +4% · 치명타 피해 +8%',
        bonuses: { defPiercePct: 4, critDmgPct: 8 },
      },
      {
        level: 15,
        title: '+15강 비룡 승천세',
        summary: '물리·책략 공격 +4.5% · 방어 관통 +4%',
        bonuses: { atkPct: 4.5, magPct: 4.5, defPiercePct: 4 },
      },
      {
        level: 20,
        title: '+20강 무쌍 파군신부',
        summary: '치명타 피해 +14% · 치명타 +4% · 물리·책략 +4%',
        bonuses: { critDmgPct: 14, critBonus: 4, atkPct: 4, magPct: 4 },
      },
    ],
  },
  {
    id: 'tal_xuanwu_guardian',
    name: '현무진수부',
    hanja: '玄武鎭守符',
    subtitle: '방어 · 마방 · 회피 · 반격의 수호 탈리스만',
    imageUrl: '/src/assets/images/talisman_xuanwu_manhwa_1797595705752.jpg',
    accentColor: '#E59A4B',
    maxLevel: MAX_TALISMAN_LEVEL,
    unlockGold: 360,
    unlockManuals: 1,
    baseGoldCost: 150,
    goldCostStep: 48,
    description:
      '북방 현무의 철벽 수호를 담은 부적입니다. 전군의 물리·마법 방어, 회피, 반격 위력, 개전 기력을 동시에 보강해 장기전 안정성을 완성합니다.',
    perLevelBonuses: {
      defPct: 0.7,
      magDef: 0.85,
      evadeBonus: 0.35,
      counterDmgPct: 0.65,
    },
    milestones: [
      {
        level: 5,
        title: '+5강 현무 갑주',
        summary: '방어력 +3.5% · 마법 방어 +6',
        bonuses: { defPct: 3.5, magDef: 6 },
      },
      {
        level: 10,
        title: '+10강 철벽 응수진',
        summary: '반격 피해 +6% · 회피 +3%',
        bonuses: { counterDmgPct: 6, evadeBonus: 3 },
      },
      {
        level: 15,
        title: '+15강 진수 결계',
        summary: '받는 피해 경감 +3% · 개전 기력 +8',
        bonuses: { dmgTakenReductionPct: 3, startSp: 8 },
      },
      {
        level: 20,
        title: '+20강 천하부동 현무진',
        summary: '방어력 +5% · 마법 방어 +12 · 반격 피해 +10%',
        bonuses: { defPct: 5, magDef: 12, counterDmgPct: 10 },
      },
    ],
  },
];

export const SPECIAL_TALISMAN_MAP: Record<SpecialTalismanId, SpecialTalismanDef> =
  Object.fromEntries(SPECIAL_TALISMANS.map((t) => [t.id, t])) as Record<
    SpecialTalismanId,
    SpecialTalismanDef
  >;

export const PRIMARY_TALISMAN_AMP_MULT = 1.35;

export const TALISMAN_RESONANCE_MILESTONES: {
  totalLevel: number;
  title: string;
  summary: string;
  bonuses: SpecialTalismanBonusSet;
}[] = [
  {
    totalLevel: 10,
    title: '삼부 공명 1단 · 초명',
    summary: '전군 공/책 +2% · 방어 +2% · 개전 SP +4',
    bonuses: { atkPct: 2, magPct: 2, defPct: 2, startSp: 4 },
  },
  {
    totalLevel: 25,
    title: '삼부 공명 2단 · 융성',
    summary: '전군 최대 병력 +4% · 치명 +3% · 피격 경감 +2%',
    bonuses: { hpPct: 4, critBonus: 3, dmgTakenReductionPct: 2 },
  },
  {
    totalLevel: 40,
    title: '삼부 공명 3단 · 천화',
    summary: '전군 공/책 +4% · 방어 관통 +4% · 매 턴 SP +2',
    bonuses: { atkPct: 4, magPct: 4, defPiercePct: 4, spPerTurn: 2 },
  },
  {
    totalLevel: 60,
    title: '삼부 공명 극성 · 태평신부',
    summary: '전군 공/책/방/병력 +6% · 치명 피해 +10% · 개전 SP +10',
    bonuses: { atkPct: 6, magPct: 6, defPct: 6, hpPct: 6, critDmgPct: 10, startSp: 10 },
  },
];

export function createInitialSpecialTalismansState(): Record<string, SpecialTalismanState> {
  return Object.fromEntries(
    SPECIAL_TALISMANS.map((t) => [
      t.id,
      {
        unlocked: false, // 병영 기능 전체 조건부 해금 적용
        level: 0,
        failBonusPct: 0,
        isPrimary: false,
      },
    ])
  );
}

export function normalizeSpecialTalismansState(
  raw?: Record<string, Partial<SpecialTalismanState>> | null
): Record<string, SpecialTalismanState> {
  const base = createInitialSpecialTalismansState();
  if (!raw || typeof raw !== 'object') return base;
  let primaryAssigned = false;
  for (const def of SPECIAL_TALISMANS) {
    const prev = raw[def.id];
    if (!prev) continue;
    const unlocked = Boolean(prev.unlocked);
    const level = unlocked
      ? Math.max(1, Math.min(def.maxLevel, Math.floor(prev.level ?? 1)))
      : Math.max(0, Math.min(def.maxLevel, Math.floor(prev.level ?? 0)));
    const isPrimary = unlocked && Boolean(prev.isPrimary) && !primaryAssigned;
    if (isPrimary) primaryAssigned = true;
    base[def.id] = {
      unlocked,
      level,
      failBonusPct: Math.max(0, Math.min(100, Math.floor(prev.failBonusPct ?? 0))),
      isPrimary,
    };
  }
  return base;
}

export function getTalismanTotalLevel(
  talismans?: Record<string, SpecialTalismanState> | null
): number {
  const norm = normalizeSpecialTalismansState(talismans);
  return SPECIAL_TALISMANS.reduce(
    (sum, def) => sum + (norm[def.id]?.unlocked ? norm[def.id].level : 0),
    0
  );
}

export function getTalismanResonanceBonus(
  talismans?: Record<string, SpecialTalismanState> | null
): {
  totalLevel: number;
  activeMilestones: typeof TALISMAN_RESONANCE_MILESTONES;
  bonuses: Required<SpecialTalismanBonusSet>;
} {
  const totalLevel = getTalismanTotalLevel(talismans);
  const bonuses: Required<SpecialTalismanBonusSet> = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critDmgPct: 0,
    evadeBonus: 0,
    defPiercePct: 0,
    dmgTakenReductionPct: 0,
    counterDmgPct: 0,
    magDef: 0,
    stunResistPct: 0,
    startSp: 0,
    spPerTurn: 0,
  };
  const activeMilestones = TALISMAN_RESONANCE_MILESTONES.filter(
    (ms) => totalLevel >= ms.totalLevel
  );
  for (const ms of activeMilestones) {
    for (const k of Object.keys(bonuses) as (keyof SpecialTalismanBonusSet)[]) {
      if (ms.bonuses[k]) {
        bonuses[k] = Number((bonuses[k] + (ms.bonuses[k] ?? 0)).toFixed(2));
      }
    }
  }
  return { totalLevel, activeMilestones, bonuses };
}

export function getTalismanUpgradeSuccessRate(currentLevel: number, failBonusPct = 0): number {
  const lv = Math.max(1, Math.floor(currentLevel || 1));
  const baseRate =
    lv < 5
      ? 100
      : lv < 10
      ? 78
      : lv < 15
      ? 58
      : 40;
  return Math.min(100, baseRate + Math.max(0, failBonusPct));
}

export function getTalismanUpgradeCosts(
  def: SpecialTalismanDef,
  currentLevel: number
): { goldCost: number; manualCost: number } {
  const lv = Math.max(1, Math.floor(currentLevel || 1));
  return {
    goldCost: def.baseGoldCost + (lv - 1) * def.goldCostStep,
    manualCost: lv >= 12 ? 2 : lv >= 6 ? 1 : 0,
  };
}

export function getSpecialTalismanBonuses(
  talismanId: string,
  state?: SpecialTalismanState | null
): Required<SpecialTalismanBonusSet> {
  const def = SPECIAL_TALISMAN_MAP[talismanId as SpecialTalismanId];
  const empty: Required<SpecialTalismanBonusSet> = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critDmgPct: 0,
    evadeBonus: 0,
    defPiercePct: 0,
    dmgTakenReductionPct: 0,
    counterDmgPct: 0,
    magDef: 0,
    stunResistPct: 0,
    startSp: 0,
    spPerTurn: 0,
  };
  if (!def || !state || !state.unlocked || state.level <= 0) return empty;
  const lv = Math.min(def.maxLevel, Math.max(1, Math.floor(state.level)));
  const mult = state.isPrimary ? PRIMARY_TALISMAN_AMP_MULT : 1;

  const totals: Required<SpecialTalismanBonusSet> = { ...empty };
  for (const k of Object.keys(empty) as (keyof SpecialTalismanBonusSet)[]) {
    totals[k] = Number(((def.perLevelBonuses[k] ?? 0) * lv).toFixed(2));
  }
  for (const ms of def.milestones) {
    if (lv >= ms.level) {
      for (const k of Object.keys(empty) as (keyof SpecialTalismanBonusSet)[]) {
        if (ms.bonuses[k]) {
          totals[k] = Number((totals[k] + (ms.bonuses[k] ?? 0)).toFixed(2));
        }
      }
    }
  }
  if (mult > 1) {
    for (const k of Object.keys(empty) as (keyof SpecialTalismanBonusSet)[]) {
      totals[k] = Number((totals[k] * mult).toFixed(2));
    }
  }
  return totals;
}

export function getArmySpecialTalismanTotals(
  talismans?: Record<string, SpecialTalismanState> | null
): Required<SpecialTalismanBonusSet> {
  const norm = normalizeSpecialTalismansState(talismans);
  const sum: Required<SpecialTalismanBonusSet> = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critDmgPct: 0,
    evadeBonus: 0,
    defPiercePct: 0,
    dmgTakenReductionPct: 0,
    counterDmgPct: 0,
    magDef: 0,
    stunResistPct: 0,
    startSp: 0,
    spPerTurn: 0,
  };
  for (const def of SPECIAL_TALISMANS) {
    const b = getSpecialTalismanBonuses(def.id, norm[def.id]);
    for (const k of Object.keys(sum) as (keyof SpecialTalismanBonusSet)[]) {
      sum[k] = Number((sum[k] + b[k]).toFixed(2));
    }
  }
  const { bonuses: resBonus } = getTalismanResonanceBonus(norm);
  for (const k of Object.keys(sum) as (keyof SpecialTalismanBonusSet)[]) {
    sum[k] = Number((sum[k] + resBonus[k]).toFixed(2));
  }
  return sum;
}
