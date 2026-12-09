import { BossSkillMechanicId, MissionDef } from '../types/game';

export interface BossSkillMechanicDef {
  id: BossSkillMechanicId;
  name: string;
  hanja: string;
  accentColor: string;
  triggerLabel: string;
  effectSummary: string;
  counterTip: string;
}

export const BOSS_SKILL_MECHANICS: Record<BossSkillMechanicId, BossSkillMechanicDef> = {
  HEGEMON_BARRIER: {
    id: 'HEGEMON_BARRIER',
    name: '패왕 철벽 결계',
    hanja: '霸壁',
    accentColor: '#F59E0B',
    triggerLabel: '매 2턴 개시 · HP 60% 이하 강화',
    effectSummary:
      '보스가 [보호막·방어 상승] 결계를 전개하고 반경 2칸 아군에게 충격파(DEF 비례)를 방출합니다.',
    counterTip: '연무장에서 마법방어·방어관통·피해 리덕션을 보강해 장기전을 대비하세요.',
  },
  INFERNO_DOMAIN: {
    id: 'INFERNO_DOMAIN',
    name: '업화 초토 진영',
    hanja: '業火',
    accentColor: '#EF4444',
    triggerLabel: '2턴마다 보스 주위 화염 지대 폭발',
    effectSummary:
      '적 보스가 주위 타일을 [초토화]로 태우고 사거리 내 아군 전원에게 2턴 [화상]과 방어 저하를 겁니다.',
    counterTip: '마법방어력 특성과 우천·원거리 사격으로 화염 지대 밖에서 제압하세요.',
  },
  PHANTOM_DOPPEL: {
    id: 'PHANTOM_DOPPEL',
    name: '환영 신법 교란',
    hanja: '幻影',
    accentColor: '#A855F7',
    triggerLabel: '보스 행동 시 기력 탈취 & 기절 파동',
    effectSummary:
      '보스가 회피·치명 태세를 취하며 가장 가까운 아군의 SP 20을 탈취하고 스턴을 시도합니다.',
    counterTip: '연무장 [스턴 저항] 특성과 높은 적중·광역 책략으로 분신을 돌파하세요.',
  },
  THUNDER_JUDGMENT: {
    id: 'THUNDER_JUDGMENT',
    name: '뇌전 패업 심판',
    hanja: '雷罰',
    accentColor: '#38BDF8',
    triggerLabel: 'HP 65% 이하 진입 시 전장 낙뢰',
    effectSummary:
      '보스가 고압 뇌전을 소환해 전 아군에게 마법 피해를 입히고 확률적으로 [기절]·[사기 저하]를 부여합니다.',
    counterTip: '마법방어·스턴 저항·호신 철벽 부적으로 낙뢰 턴을 버텨낸 뒤 역습하세요.',
  },
  BLOOD_BERSERK: {
    id: 'BLOOD_BERSERK',
    name: '혈전 광기 포효',
    hanja: '血狂',
    accentColor: '#FB7185',
    triggerLabel: 'HP 70%·40% 구간마다 광폭 각성',
    effectSummary:
      '체력이 줄수록 보스의 공격력과 치명타가 폭증하며 입힌 피해의 25%를 병력으로 흡수합니다.',
    counterTip: '스턴 적중으로 보스 행동을 끊거나 일점사로 광폭 구간을 빠르게 넘기세요.',
  },
  FROST_SHACKLE: {
    id: 'FROST_SHACKLE',
    name: '빙결 쇄도 결박',
    hanja: '冰結',
    accentColor: '#67E8F9',
    triggerLabel: '짝수 턴 아군 이동·공격 둔화 파동',
    effectSummary:
      '전장에 한기를 퍼뜨려 전 아군에게 [둔화]를 부여하고 보스의 마법 방어와 피해 경감을 상승시킵니다.',
    counterTip: '이동 보정 진형(장사진·추행진) 또는 원거리 집중 사격으로 요격하세요.',
  },
};

export interface SpecialEnemyArchetypeDef {
  id: string;
  label: string;
  badgeColor: string;
  summary: string;
  atkBonusPct: number;
  magDefBonus: number;
  dmgRedPct: number;
  stunAccPct: number;
  stunResPct: number;
}

export const SPECIAL_ENEMY_ARCHETYPES: Record<string, SpecialEnemyArchetypeDef> = {
  IRON_JUGGERNAUT: {
    id: 'IRON_JUGGERNAUT',
    label: '중장 철벽대',
    badgeColor: '#60A5FA',
    summary: '피해 리덕션 +18% · 스턴 저항 +25%',
    atkBonusPct: 4,
    magDefBonus: 20,
    dmgRedPct: 18,
    stunAccPct: 0,
    stunResPct: 25,
  },
  HEX_SABOTEUR: {
    id: 'HEX_SABOTEUR',
    label: '교란 주술대',
    badgeColor: '#C084FC',
    summary: '마법방어 +35 · 스턴 적중 +22%',
    atkBonusPct: 8,
    magDefBonus: 35,
    dmgRedPct: 6,
    stunAccPct: 22,
    stunResPct: 10,
  },
  CRIMSON_RAIDER: {
    id: 'CRIMSON_RAIDER',
    label: '혈전 강습대',
    badgeColor: '#FB7185',
    summary: '공격력 +16% · 치명피해 강화',
    atkBonusPct: 16,
    magDefBonus: 8,
    dmgRedPct: 4,
    stunAccPct: 12,
    stunResPct: 8,
  },
};

const ALL_BOSS_MECHANIC_IDS: BossSkillMechanicId[] = [
  'HEGEMON_BARRIER',
  'INFERNO_DOMAIN',
  'PHANTOM_DOPPEL',
  'THUNDER_JUDGMENT',
  'BLOOD_BERSERK',
  'FROST_SHACKLE',
];

export function resolveBossMechanicForMission(mission: MissionDef): BossSkillMechanicDef | null {
  if (mission.hegemonyBossMechanicId && BOSS_SKILL_MECHANICS[mission.hegemonyBossMechanicId]) {
    return BOSS_SKILL_MECHANICS[mission.hegemonyBossMechanicId];
  }
  const boss = mission.enemies.find((e) => e.isBoss);
  if (boss?.bossSkillMechanicId && BOSS_SKILL_MECHANICS[boss.bossSkillMechanicId]) {
    return BOSS_SKILL_MECHANICS[boss.bossSkillMechanicId];
  }
  // 패업(난이도 4+)·천하통일·패왕토벌전·무한등반(3층+)에서는 보스 전용 특수 스킬 시스템 자동 가동
  const qualifies =
    mission.difficulty >= 4 ||
    Boolean(mission.provinceId) ||
    Boolean(mission.raidBossId) ||
    (mission.towerFloor ?? 0) >= 3;
  if (!qualifies || !boss) return null;

  let hash = 0;
  const seedStr = `${mission.id}_${boss.enemyTemplateId}_${mission.difficulty}`;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const mechId = ALL_BOSS_MECHANIC_IDS[hash % ALL_BOSS_MECHANIC_IDS.length];
  return BOSS_SKILL_MECHANICS[mechId];
}

export function resolveEnemySpecialArchetype(
  mission: MissionDef,
  enemyIndex: number,
  isBoss?: boolean
): SpecialEnemyArchetypeDef | null {
  if (isBoss) return null;
  if (mission.difficulty < 4 && !mission.provinceId && !mission.raidBossId) return null;
  if (enemyIndex % 2 !== 0) return null;
  const list = Object.values(SPECIAL_ENEMY_ARCHETYPES);
  return list[(mission.difficulty + enemyIndex) % list.length];
}
