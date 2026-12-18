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
    triggerLabel: '짝수 턴 개시 · HP 60% 이하 반경 2칸 충격파',
    effectSummary:
      '보스가 2턴 [보호막·방어 상승]을 전개하고, HP 60% 이하 시 반경 2칸 아군에게 충격파(DEF 비례)를 방출합니다.',
    counterTip: '짝수 턴 전 반경 2칸 밖으로 이탈하거나 스턴으로 결계를 끊고 방어관통으로 돌파하세요.',
  },
  INFERNO_DOMAIN: {
    id: 'INFERNO_DOMAIN',
    name: '업화 초토 진영',
    hanja: '業火',
    accentColor: '#EF4444',
    triggerLabel: '짝수 턴 반경 2칸 화염 지대 폭발',
    effectSummary:
      '적 보스가 반경 2칸 타일을 [초토화]로 태우고 범위 내 아군 전원에게 화염 피해와 2턴 [화상]·1턴 [사기 저하]를 겁니다.',
    counterTip: '짝수 턴 전 반경 2칸 밖으로 물러나거나 강·성채·우천·원거리 사격으로 제압하세요.',
  },
  PHANTOM_DOPPEL: {
    id: 'PHANTOM_DOPPEL',
    name: '환영 신법 교란',
    hanja: '幻影',
    accentColor: '#A855F7',
    triggerLabel: '짝수 턴 반경 4칸 기력 탈취 & 기절 파동',
    effectSummary:
      '보스가 [보호막·공격 상승·SP+20]을 취하고 반경 4칸 내 가장 가까운 아군의 SP 20을 탈취하며 확률 기절을 시도합니다.',
    counterTip: '연무장 [스턴 저항] 특성과 반경 4칸 거리 유지 및 광역 책략으로 분신을 돌파하세요.',
  },
  THUNDER_JUDGMENT: {
    id: 'THUNDER_JUDGMENT',
    name: '뇌전 패업 심판',
    hanja: '雷罰',
    accentColor: '#38BDF8',
    triggerLabel: '짝수 턴 · HP 65% 이하 진입 시 전장 낙뢰',
    effectSummary:
      '보스 HP 65% 이하에서 고압 뇌전을 소환해 전 아군에게 마법 피해를 입히고 확률적으로 [기절]·[사기 저하]를 부여합니다.',
    counterTip: 'HP 65% 이하 진입 후 짝수 턴 전에 스턴으로 봉쇄하거나 마법방어·스턴 저항으로 버티세요.',
  },
  BLOOD_BERSERK: {
    id: 'BLOOD_BERSERK',
    name: '혈전 광기 포효',
    hanja: '血狂',
    accentColor: '#FB7185',
    triggerLabel: '짝수 턴 · HP 75% 이하 반경 2칸 혈흡 각성',
    effectSummary:
      '보스 HP 75% 이하(40% 이하 강화) 시 반경 2칸 아군 병력을 흡수해 회복하고 [공격 상승]을 얻습니다.',
    counterTip: '짝수 턴 전 반경 2칸 밖으로 거리를 벌려 흡수를 차단하거나 스턴으로 행동을 끊으세요.',
  },
  FROST_SHACKLE: {
    id: 'FROST_SHACKLE',
    name: '빙결 쇄도 결박',
    hanja: '冰結',
    accentColor: '#67E8F9',
    triggerLabel: '짝수 턴 반경 5칸 둔화 & 기력 냉각',
    effectSummary:
      '보스가 [방어 상승]을 얻고 반경 5칸 내 아군에게 2턴 [둔화]와 기력 SP -12 냉각을 부여합니다.',
    counterTip: '이동 보정 진형·반경 5칸 밖 원거리 포진·기력 회복 수단으로 요격하세요.',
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

export function resolveBossMechanicForMission(
  mission: MissionDef,
  bossEnemy?: MissionDef['enemies'][number],
  bossOrderIndex = 0
): BossSkillMechanicDef | null {
  if (bossEnemy?.bossSkillMechanicId && BOSS_SKILL_MECHANICS[bossEnemy.bossSkillMechanicId]) {
    return BOSS_SKILL_MECHANICS[bossEnemy.bossSkillMechanicId];
  }
  const boss = bossEnemy ?? mission.enemies.find((e) => e.isBoss);
  if (boss?.bossSkillMechanicId && BOSS_SKILL_MECHANICS[boss.bossSkillMechanicId]) {
    return BOSS_SKILL_MECHANICS[boss.bossSkillMechanicId];
  }
  if (mission.hegemonyBossMechanicId && BOSS_SKILL_MECHANICS[mission.hegemonyBossMechanicId]) {
    return BOSS_SKILL_MECHANICS[mission.hegemonyBossMechanicId];
  }
  // 패업(난이도 4+)·천하통일·패왕토벌전·무한등반(3층+)에서는 보스 전용 특수 스킬 시스템 자동 가동
  const qualifies =
    mission.difficulty >= 4 ||
    Boolean(mission.provinceId) ||
    Boolean(mission.raidBossId) ||
    (mission.towerFloor ?? 0) >= 3;
  if (!qualifies || !boss) return null;

  let hash = 0;
  const seedStr =
    bossOrderIndex > 0
      ? `${mission.id}_${boss.enemyTemplateId}_${mission.difficulty}_b${bossOrderIndex}`
      : `${mission.id}_${boss.enemyTemplateId}_${mission.difficulty}`;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const mechId = ALL_BOSS_MECHANIC_IDS[hash % ALL_BOSS_MECHANIC_IDS.length];
  return BOSS_SKILL_MECHANICS[mechId];
}

export function resolveEnemyBossMechanicId(
  mission: MissionDef,
  enemy: MissionDef['enemies'][number],
  bossOrderIndex = 0
): BossSkillMechanicId | undefined {
  if (!enemy.isBoss) return undefined;
  if (enemy.bossSkillMechanicId && BOSS_SKILL_MECHANICS[enemy.bossSkillMechanicId]) {
    return enemy.bossSkillMechanicId;
  }
  return resolveBossMechanicForMission(mission, enemy, bossOrderIndex)?.id;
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

export function isBossSupremeSkillActive(
  mission: Pick<
    MissionDef,
    'difficulty' | 'hegemonyBossMechanicId' | 'raidBossId' | 'provinceId' | 'towerFloor' | 'isCitadelDefense'
  >
): boolean {
  return (
    mission.difficulty >= 6 ||
    Boolean(mission.hegemonyBossMechanicId) ||
    Boolean(mission.raidBossId) ||
    Boolean(mission.provinceId) ||
    Boolean(mission.isCitadelDefense) ||
    (mission.towerFloor ?? 0) >= 5
  );
}

