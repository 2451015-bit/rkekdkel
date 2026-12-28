import { HERO_TEMPLATES } from '../../data/gameData';
import { PROVINCE_DEFS } from '../../data/strategyExpansionData';
import {
  CastleBattleRoundLog,
  CastleDecreeId,
  CastleDefenseSimResult,
  CastleFacilityKey,
  CastleManagementState,
  CastleRoleId,
  CastleThreatWave,
  CastleTrapId,
  CastleWarehouseStock,
  GameSaveState,
  HeroInstance,
  ProvinceDef,
  RegionalTrendSnapshot,
} from '../../types/game';
import { getTotalDailyTribute, normalizeProvinceStates } from '../../utils/progressionLogic';
import { getHeroDomesticStats, grantHeroDomesticRpgExp } from '../rpg/heroGrowthSystem';
import {
  CASTLE_DECREES,
  CASTLE_EVENTS,
  CASTLE_MILESTONES,
  CASTLE_TRAP_ORDER,
  CASTLE_TRAPS,
  getCastleLandmark,
  getLandmarkUpgradeCost,
  getTrapUpgradeCost,
} from './castleExpansionData';

export interface CastleMetaDef {
  provinceId: string;
  castleName: string;
  hanja: string;
  specialtyNote: string;
  baseThreatTroops: number;
  enemyCommanderPool: string[];
}

export const CASTLE_META_BY_PROVINCE: Record<string, CastleMetaDef> = {
  youzhou: {
    provinceId: 'youzhou',
    castleName: '계성',
    hanja: '薊城',
    specialtyNote: '북방 요충 · 기병 방어 보정',
    baseThreatTroops: 420,
    enemyCommanderPool: ['오환족장 답돈', '선비 기병대장', '원소군 북방장수'],
  },
  jizhou: {
    provinceId: 'jizhou',
    castleName: '업성',
    hanja: '業城',
    specialtyNote: '하북 패자 본성 · 곡창·병영 우세',
    baseThreatTroops: 620,
    enemyCommanderPool: ['안량 선봉장', '문추 돌격대', '장합 별동대'],
  },
  qingzhou: {
    provinceId: 'qingzhou',
    castleName: '임치성',
    hanja: '臨淄城',
    specialtyNote: '해안 상업 거점 · 비단 세수 강화',
    baseThreatTroops: 520,
    enemyCommanderPool: ['황건 잔당 수괴', '해적 수군장', '청주 토벌장'],
  },
  yanzhou: {
    provinceId: 'yanzhou',
    castleName: '복양성',
    hanja: '濮陽城',
    specialtyNote: '중원 전략 요충 · 공성전 빈발',
    baseThreatTroops: 680,
    enemyCommanderPool: ['여포군 기습장', '하후돈 정예대', '악진 공성대'],
  },
  xuzhou: {
    provinceId: 'xuzhou',
    castleName: '하비성',
    hanja: '下邳城',
    specialtyNote: '수륙 요새 · 목재·성벽 보강 유리',
    baseThreatTroops: 640,
    enemyCommanderPool: ['도겸 잔군장', '진등군 수비대', '조조군 동진대'],
  },
  yuzhou: {
    provinceId: 'yuzhou',
    castleName: '허창성',
    hanja: '許昌城',
    specialtyNote: '천자 봉안 도읍 · 세수·행정 최상',
    baseThreatTroops: 760,
    enemyCommanderPool: ['우금 별동대', '서황 중갑대', '허저 호위대'],
  },
  sili: {
    provinceId: 'sili',
    castleName: '낙양성',
    hanja: '洛陽城',
    specialtyNote: '구주 황도 · 최고 방어·조세 거점',
    baseThreatTroops: 900,
    enemyCommanderPool: ['서량 철기장', '금군 반란장', '사예 정벌도독'],
  },
  yongzhou: {
    provinceId: 'yongzhou',
    castleName: '장안성',
    hanja: '長安城',
    specialtyNote: '관중 철벽 · 성벽·투석 방어 극대화',
    baseThreatTroops: 860,
    enemyCommanderPool: ['마초 서량 기병', '한수 강병대', '장로 유격군'],
  },
  jingzhou: {
    provinceId: 'jingzhou',
    castleName: '양양성',
    hanja: '襄陽城',
    specialtyNote: '수전·철벽 요새 · 군량 비축 우수',
    baseThreatTroops: 780,
    enemyCommanderPool: ['채모 수군대', '문빙 방위군', '유표 잔존장'],
  },
  yangzhou: {
    provinceId: 'yangzhou',
    castleName: '건업성',
    hanja: '建業城',
    specialtyNote: '강동 패권 거점 · 상업·타워 강세',
    baseThreatTroops: 800,
    enemyCommanderPool: ['주태 강동 수병', '감녕 야습대', '능통 선봉대'],
  },
  yizhou: {
    provinceId: 'yizhou',
    castleName: '성도성',
    hanja: '成都城',
    specialtyNote: '천부지국 · 천연 험지 방어력 최상',
    baseThreatTroops: 820,
    enemyCommanderPool: ['남만 맹획 유격대', '장임 촉병대', '엄안 철궁대'],
  },
  jiaozhou: {
    provinceId: 'jiaozhou',
    castleName: '번우성',
    hanja: '番禺城',
    specialtyNote: '남방 무역항 · 철광·은화 특산',
    baseThreatTroops: 560,
    enemyCommanderPool: ['남방 교지군', '산월족 기습대', '남해 밀수병단'],
  },
};

export interface CastleRoleDef {
  id: CastleRoleId;
  title: string;
  hanja: string;
  primaryStat: 'str' | 'int' | 'ldr' | 'pol' | 'chr';
  secondaryStat: 'str' | 'int' | 'ldr' | 'pol' | 'chr';
  growthLabel: string;
  effectSummary: string;
  dailySalary: number;
}

export const CASTLE_ROLE_ORDER: CastleRoleId[] = [
  'GOVERNOR',
  'STRATEGIST',
  'COMMANDER',
  'QUARTERMASTER',
  'INSPECTOR',
  'ENGINEER',
];

export const CASTLE_ROLE_DEFS: Record<CastleRoleId, CastleRoleDef> = {
  GOVERNOR: {
    id: 'GOVERNOR',
    title: '태수 · 군주대리',
    hanja: '太守',
    primaryStat: 'pol',
    secondaryStat: 'chr',
    growthLabel: '정치·매력·통솔 EXP',
    effectSummary: '성 세수·민심·사기·일일 조공 효율 상승',
    dailySalary: 32,
  },
  STRATEGIST: {
    id: 'STRATEGIST',
    title: '군사 · 참모',
    hanja: '參謀',
    primaryStat: 'int',
    secondaryStat: 'pol',
    growthLabel: '지력·정치 EXP',
    effectSummary: '화살타워/계책 화력↑ · 성 운영비 절감 · 승률 보정',
    dailySalary: 28,
  },
  COMMANDER: {
    id: 'COMMANDER',
    title: '도독 · 군직',
    hanja: '都督',
    primaryStat: 'ldr',
    secondaryStat: 'str',
    growthLabel: '통솔·무력 EXP',
    effectSummary: '주둔군 공격력·방어력·훈련도·방어전 승률 극대화',
    dailySalary: 30,
  },
  QUARTERMASTER: {
    id: 'QUARTERMASTER',
    title: '창고관 · 군량관',
    hanja: '倉曹',
    primaryStat: 'pol',
    secondaryStat: 'ldr',
    growthLabel: '정치·통솔 EXP',
    effectSummary: '성 창고 한도↑ · 군량 생산↑ · 약탈 피해 방어',
    dailySalary: 20,
  },
  INSPECTOR: {
    id: 'INSPECTOR',
    title: '순찰관 · 독우',
    hanja: '督郵',
    primaryStat: 'str',
    secondaryStat: 'chr',
    growthLabel: '무력·매력 EXP',
    effectSummary: '치안 회복·반란 억제·주둔병 징병 비용 절감',
    dailySalary: 18,
  },
  ENGINEER: {
    id: 'ENGINEER',
    title: '공조 · 축성관',
    hanja: '工曹',
    primaryStat: 'int',
    secondaryStat: 'pol',
    growthLabel: '지력·정치 EXP',
    effectSummary: '성벽/타워/포대 방어력↑ · 증축 비용 할인 · 자동 수리',
    dailySalary: 22,
  },
};

export interface CastleFacilityDef {
  key: CastleFacilityKey;
  name: string;
  hanja: string;
  minLv: number;
  maxLv: number;
  baseGold: number;
  baseWood: number;
  baseIron: number;
  baseStone: number;
  dailyUpkeepGold: number;
  effectText: string;
}

export const CASTLE_FACILITY_ORDER: CastleFacilityKey[] = [
  'wall',
  'tower',
  'catapult',
  'barracks',
  'warehouse',
  'market',
  'moat',
  'beacon',
  'armory',
  'academy',
  'granary',
  'clinic',
];

export const CASTLE_FACILITY_DEFS: Record<CastleFacilityKey, CastleFacilityDef> = {
  wall: {
    key: 'wall',
    name: '성벽 · 성문',
    hanja: '城壁',
    minLv: 1,
    maxLv: 10,
    baseGold: 180,
    baseWood: 14,
    baseIron: 6,
    baseStone: 18,
    dailyUpkeepGold: 10,
    effectText: 'Lv당 기본 방어력 +140 · 성문 내구 +120 · 공성 피해 감소',
  },
  tower: {
    key: 'tower',
    name: '망루 · 화살타워',
    hanja: '箭樓',
    minLv: 1,
    maxLv: 10,
    baseGold: 160,
    baseWood: 16,
    baseIron: 12,
    baseStone: 8,
    dailyUpkeepGold: 12,
    effectText: 'Lv당 선제 타워 화력 +95 · 방어전 개전 적 병력 선제 타격',
  },
  catapult: {
    key: 'catapult',
    name: '투석포대 · 병기',
    hanja: '投石臺',
    minLv: 0,
    maxLv: 5,
    baseGold: 320,
    baseWood: 22,
    baseIron: 20,
    baseStone: 26,
    dailyUpkeepGold: 22,
    effectText: 'Lv당 광역 포격 화력 +210 · 적 공성력 크게 저하',
  },
  barracks: {
    key: 'barracks',
    name: '성채 병영',
    hanja: '兵營',
    minLv: 1,
    maxLv: 10,
    baseGold: 170,
    baseWood: 14,
    baseIron: 14,
    baseStone: 8,
    dailyUpkeepGold: 14,
    effectText: 'Lv당 주둔 상한 +320명 · 징병·훈련 효율 증가',
  },
  warehouse: {
    key: 'warehouse',
    name: '성채 창고 · 부고',
    hanja: '府庫',
    minLv: 1,
    maxLv: 10,
    baseGold: 140,
    baseWood: 18,
    baseIron: 6,
    baseStone: 10,
    dailyUpkeepGold: 8,
    effectText: 'Lv당 자원 비축 한도↑ · 패배 시 창고 약탈 보호율 +7%',
  },
  market: {
    key: 'market',
    name: '시전 · 민가',
    hanja: '市廛',
    minLv: 1,
    maxLv: 10,
    baseGold: 150,
    baseWood: 12,
    baseIron: 4,
    baseStone: 6,
    dailyUpkeepGold: 4,
    effectText: 'Lv당 일일 은화 세수 +75 · 군량 생산 +22',
  },
  moat: {
    key: 'moat',
    name: '해자 · 수성수로',
    hanja: '濠池',
    minLv: 0,
    maxLv: 10,
    baseGold: 190,
    baseWood: 10,
    baseIron: 6,
    baseStone: 20,
    dailyUpkeepGold: 8,
    effectText: 'Lv당 성벽 방어력 +95 · 적 공성 피해 추가 감소',
  },
  beacon: {
    key: 'beacon',
    name: '봉수대 · 조기경보',
    hanja: '烽燧',
    minLv: 0,
    maxLv: 5,
    baseGold: 165,
    baseWood: 18,
    baseIron: 8,
    baseStone: 10,
    dailyUpkeepGold: 6,
    effectText: 'Lv당 타워·함정 선제 화력 +8% · 성채 방어력 +55',
  },
  armory: {
    key: 'armory',
    name: '성내 병기창',
    hanja: '武庫',
    minLv: 0,
    maxLv: 10,
    baseGold: 220,
    baseWood: 14,
    baseIron: 22,
    baseStone: 8,
    dailyUpkeepGold: 12,
    effectText: 'Lv당 주둔군 공격력 +6% · 방어력 +5%',
  },
  academy: {
    key: 'academy',
    name: '향교 · 태학분원',
    hanja: '鄕校',
    minLv: 0,
    maxLv: 5,
    baseGold: 230,
    baseWood: 18,
    baseIron: 6,
    baseStone: 14,
    dailyUpkeepGold: 10,
    effectText: 'Lv당 관직 장수 육성 EXP +16% · 일일 사기 +1',
  },
  granary: {
    key: 'granary',
    name: '의창 · 비상곡창',
    hanja: '義倉',
    minLv: 0,
    maxLv: 10,
    baseGold: 155,
    baseWood: 16,
    baseIron: 4,
    baseStone: 10,
    dailyUpkeepGold: 5,
    effectText: 'Lv당 일일 군량 +38 · 창고 군량 한도 대폭 확장',
  },
  clinic: {
    key: 'clinic',
    name: '혜민서 · 성내 의원',
    hanja: '惠民署',
    minLv: 0,
    maxLv: 5,
    baseGold: 185,
    baseWood: 14,
    baseIron: 6,
    baseStone: 8,
    dailyUpkeepGold: 8,
    effectText: 'Lv당 방어전 손실 병력 +7% 생존 환원 · 사기 회복',
  },
};

export function getCastleMeta(provinceId: string): CastleMetaDef {
  return (
    CASTLE_META_BY_PROVINCE[provinceId] ?? {
      provinceId,
      castleName: '관할성',
      hanja: '城',
      specialtyNote: '지방 거점 성채',
      baseThreatTroops: 450,
      enemyCommanderPool: ['변방 적장', '유격 두목'],
    }
  );
}

export function getCastleFacilityUpgradeCost(
  key: CastleFacilityKey,
  currentLv: number,
  engineerDiscountPct = 0
): { gold: number; wood: number; iron: number; stone: number } {
  const def = CASTLE_FACILITY_DEFS[key];
  const scale = 1 + currentLv * 0.52;
  const mult = Math.max(0.65, 1 - engineerDiscountPct / 100);
  return {
    gold: Math.round(def.baseGold * scale * mult),
    wood: Math.max(1, Math.round(def.baseWood * scale * mult)),
    iron: Math.max(1, Math.round(def.baseIron * scale * mult)),
    stone: Math.max(1, Math.round(def.baseStone * scale * mult)),
  };
}

export function generateCastleThreat(
  castle: CastleManagementState,
  province: ProvinceDef | undefined,
  day: number,
  seedOffset = 0
): CastleThreatWave {
  const meta = getCastleMeta(castle.provinceId);
  const f = castle.facilities;
  const avgFacLv =
    ((f.wall ?? 1) + (f.tower ?? 1) + (f.barracks ?? 1) + (f.moat ?? 0) + (f.armory ?? 0)) / 5;
  const castleDevScale = 0.78 + Math.min(1.15, (avgFacLv - 0.6) * 0.17);
  const diffScale = 1 + Math.min(0.95, Math.max(0, day - 1) * 0.022);
  const rankFactor = 1 + ((province?.tier ?? 1) - 1) * 0.12;
  const hash = Math.abs(
    castle.provinceId.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7) + day * 17 + seedOffset * 13
  );
  const variance = 0.78 + (hash % 36) / 100; // 0.78 ~ 1.13
  const isBossWave = hash % 7 === 0 && day >= 6;
  const bossMult = isBossWave ? 1.24 : 1;

  const troops = Math.max(
    180,
    Math.round(meta.baseThreatTroops * castleDevScale * diffScale * rankFactor * variance * bossMult * 0.82)
  );
  const attack = Math.round((105 + troops * 0.54) * (isBossWave ? 1.14 : 1));
  const siege = Math.round((68 + troops * 0.28) * (isBossWave ? 1.2 : 1));
  const defense = Math.round((85 + troops * 0.39) * (isBossWave ? 1.1 : 1));
  const commanderName = meta.enemyCommanderPool[hash % meta.enemyCommanderPool.length];
  const threatLevel: CastleThreatWave['threatLevel'] = isBossWave
    ? 'BOSS'
    : troops >= meta.baseThreatTroops * 0.9
    ? 'HIGH'
    : troops >= meta.baseThreatTroops * 0.62
    ? 'MID'
    : 'LOW';

  return {
    id: `threat_${castle.provinceId}_d${day}_${seedOffset}`,
    name: isBossWave ? `${commanderName} 총공세` : `${commanderName} 침공대`,
    commanderName,
    troops,
    attack,
    siege,
    defense,
    threatLevel,
    rewardGold: Math.round(140 + troops * 0.38),
    rewardFame: Math.round(18 + troops * 0.05),
    rewardFood: Math.round(60 + troops * 0.16),
    rewardWood: Math.round(8 + troops * 0.018),
    rewardIron: Math.round(6 + troops * 0.015),
    generatedDay: day,
  };
}

export function createDefaultCastleState(provinceId: string, day = 1): CastleManagementState {
  const meta = getCastleMeta(provinceId);
  const province = PROVINCE_DEFS.find((p) => p.id === provinceId);
  const baseCastle: CastleManagementState = {
    provinceId,
    castleName: `${meta.castleName}(${meta.hanja})`,
    roles: {},
    facilities: {
      wall: 1,
      tower: 1,
      catapult: 0,
      barracks: 1,
      warehouse: 1,
      market: 1,
      moat: 0,
      beacon: 0,
      armory: 0,
      academy: 0,
      granary: 0,
      clinic: 0,
    },
    garrisonTroops: 350,
    trainingLevel: 45,
    morale: 78,
    wallIntegrity: 100,
    warehouse: {
      gold: 300,
      food: 240,
      wood: 20,
      iron: 14,
      stone: 14,
    },
    autoDefend: true,
    dutyUsedToday: false,
    lastBattleResult: null,
    activeThreat: null,
    totalDefensesWon: 0,
    totalDefensesLost: 0,
    landmarkLevel: 0,
    activeDecreeId: 'IRON_DEFENSE',
    unlockedTraps: {},
    pendingEvent: null,
    eventsResolvedCount: 0,
  };
  baseCastle.activeThreat = generateCastleThreat(baseCastle, province, day, 0);
  return baseCastle;
}

export function normalizeCastleStates(
  conqueredProvinceIds: string[] | undefined,
  rawStates: Record<string, CastleManagementState> | undefined,
  day = 1
): Record<string, CastleManagementState> {
  const out: Record<string, CastleManagementState> = {};
  const conquered = conqueredProvinceIds ?? [];
  for (const pid of conquered) {
    const existing = rawStates?.[pid];
    const def = createDefaultCastleState(pid, day);
    if (!existing) {
      out[pid] = def;
      continue;
    }
    const prov = PROVINCE_DEFS.find((p) => p.id === pid);
    const merged: CastleManagementState = {
      ...def,
      ...existing,
      facilities: {
        wall: Math.max(1, Math.min(10, existing.facilities?.wall ?? 1)),
        tower: Math.max(1, Math.min(10, existing.facilities?.tower ?? 1)),
        catapult: Math.max(0, Math.min(5, existing.facilities?.catapult ?? 0)),
        barracks: Math.max(1, Math.min(10, existing.facilities?.barracks ?? 1)),
        warehouse: Math.max(1, Math.min(10, existing.facilities?.warehouse ?? 1)),
        market: Math.max(1, Math.min(10, existing.facilities?.market ?? 1)),
        moat: Math.max(0, Math.min(10, existing.facilities?.moat ?? 0)),
        beacon: Math.max(0, Math.min(5, existing.facilities?.beacon ?? 0)),
        armory: Math.max(0, Math.min(10, existing.facilities?.armory ?? 0)),
        academy: Math.max(0, Math.min(5, existing.facilities?.academy ?? 0)),
        granary: Math.max(0, Math.min(10, existing.facilities?.granary ?? 0)),
        clinic: Math.max(0, Math.min(5, existing.facilities?.clinic ?? 0)),
      },
      warehouse: {
        gold: Math.max(0, existing.warehouse?.gold ?? 0),
        food: Math.max(0, existing.warehouse?.food ?? 0),
        wood: Math.max(0, existing.warehouse?.wood ?? 0),
        iron: Math.max(0, existing.warehouse?.iron ?? 0),
        stone: Math.max(0, existing.warehouse?.stone ?? 0),
      },
      roles: { ...(existing.roles ?? {}) },
      garrisonTroops: Math.max(0, Math.round(existing.garrisonTroops ?? 350)),
      trainingLevel: Math.max(0, Math.min(100, Math.round(existing.trainingLevel ?? 45))),
      morale: Math.max(0, Math.min(100, Math.round(existing.morale ?? 78))),
      wallIntegrity: Math.max(10, Math.min(100, Math.round(existing.wallIntegrity ?? 100))),
      autoDefend: existing.autoDefend ?? true,
      dutyUsedToday: Boolean(existing.dutyUsedToday),
      totalDefensesWon: existing.totalDefensesWon ?? 0,
      totalDefensesLost: existing.totalDefensesLost ?? 0,
      landmarkLevel: Math.max(0, Math.min(5, existing.landmarkLevel ?? 0)),
      activeDecreeId: existing.activeDecreeId && CASTLE_DECREES[existing.activeDecreeId] ? existing.activeDecreeId : 'IRON_DEFENSE',
      unlockedTraps: { ...(existing.unlockedTraps ?? {}) },
      pendingEvent: existing.pendingEvent ?? null,
      eventsResolvedCount: existing.eventsResolvedCount ?? 0,
    };
    if (!merged.activeThreat) {
      merged.activeThreat = generateCastleThreat(merged, prov, day, 0);
    }
    out[pid] = merged;
  }
  return out;
}

export function evaluateCastleRoleEfficiency(
  roleId: CastleRoleId,
  hero: HeroInstance | undefined
): { pct: number; primaryVal: number; secondaryVal: number; heroName: string } {
  if (!hero) return { pct: 0, primaryVal: 0, secondaryVal: 0, heroName: '미배속' };
  const def = CASTLE_ROLE_DEFS[roleId];
  const stats = getHeroDomesticStats(hero);
  const pVal = stats[def.primaryStat] ?? 50;
  const sVal = stats[def.secondaryStat] ?? 50;
  const jobLv = hero.domesticProfile?.jobLevel ?? 1;
  const score = pVal * 0.65 + sVal * 0.35 + (jobLv - 1) * 4;
  return {
    pct: Math.max(12, Math.min(150, Math.round(score))),
    primaryVal: pVal,
    secondaryVal: sVal,
    heroName: HERO_TEMPLATES[hero.id]?.name ?? hero.id,
  };
}

export interface CastleFinanceEval {
  maxGarrison: number;
  warehouseCaps: CastleWarehouseStock;
  lootProtectionPct: number;
  engineerDiscountPct: number;
  strategistUpkeepDiscountPct: number;
  roleEfficiencies: Record<CastleRoleId, { pct: number; primaryVal: number; secondaryVal: number; heroName: string }>;
  taxGold: number;
  foodYield: number;
  woodYield: number;
  ironYield: number;
  troopWageGold: number;
  troopFoodNeed: number;
  facilityUpkeepGold: number;
  officerSalaryGold: number;
  totalUpkeepGold: number;
  netGold: number;
  netFood: number;
  wallDefensePower: number;
  towerAttackPower: number;
  catapultPower: number;
  trapPower: number;
  garrisonAttackPower: number;
  garrisonDefensePower: number;
  totalAttackPower: number;
  totalDefensePower: number;
  totalCombatPower: number;
  hasFoodSupply: boolean;
  heroExpMultPct: number;
  clinicRecoveryPct: number;
}

export function evaluateCastleFinance(
  castle: CastleManagementState,
  province: ProvinceDef | undefined,
  roster: Record<string, HeroInstance>
): CastleFinanceEval {
  const f = castle.facilities;
  const landmarkDef = getCastleLandmark(castle.provinceId);
  const landmarkLv = castle.landmarkLevel ?? 0;
  const lb = landmarkDef.bonusesPerLv;
  const decree = CASTLE_DECREES[castle.activeDecreeId ?? 'IRON_DEFENSE'] ?? CASTLE_DECREES.IRON_DEFENSE;

  const roleEff: CastleFinanceEval['roleEfficiencies'] = {
    GOVERNOR: evaluateCastleRoleEfficiency('GOVERNOR', castle.roles.GOVERNOR ? roster[castle.roles.GOVERNOR] : undefined),
    STRATEGIST: evaluateCastleRoleEfficiency('STRATEGIST', castle.roles.STRATEGIST ? roster[castle.roles.STRATEGIST] : undefined),
    COMMANDER: evaluateCastleRoleEfficiency('COMMANDER', castle.roles.COMMANDER ? roster[castle.roles.COMMANDER] : undefined),
    QUARTERMASTER: evaluateCastleRoleEfficiency('QUARTERMASTER', castle.roles.QUARTERMASTER ? roster[castle.roles.QUARTERMASTER] : undefined),
    INSPECTOR: evaluateCastleRoleEfficiency('INSPECTOR', castle.roles.INSPECTOR ? roster[castle.roles.INSPECTOR] : undefined),
    ENGINEER: evaluateCastleRoleEfficiency('ENGINEER', castle.roles.ENGINEER ? roster[castle.roles.ENGINEER] : undefined),
  };

  const maxGarrison = 400 + f.barracks * 320;
  const capMult = 1 + roleEff.QUARTERMASTER.pct * 0.006;
  const warehouseCaps: CastleWarehouseStock = {
    gold: Math.round((900 + f.warehouse * 650) * capMult),
    food: Math.round((700 + f.warehouse * 500 + (f.granary ?? 0) * 350) * capMult),
    wood: Math.round((60 + f.warehouse * 40) * capMult),
    iron: Math.round((45 + f.warehouse * 32) * capMult),
    stone: Math.round((45 + f.warehouse * 32) * capMult),
  };
  const lootProtectionPct = Math.min(
    95,
    18 + f.warehouse * 7 + (lb.lootProtectPct ?? 0) * landmarkLv + Math.round(roleEff.QUARTERMASTER.pct * 0.14)
  );
  const engineerDiscountPct = Math.min(35, Math.round(roleEff.ENGINEER.pct * 0.25));
  const strategistUpkeepDiscountPct = Math.min(28, Math.round(roleEff.STRATEGIST.pct * 0.2));

  // 일일 수입 (시전 + 명소 + 의창 + 칙령 반영)
  const tierGoldBase = (province?.tier ?? 1) * 35;
  const govBonusMult = 1 + roleEff.GOVERNOR.pct * 0.0065;
  const taxGold = Math.round(
    (85 + f.market * 75 + tierGoldBase + (lb.taxGold ?? 0) * landmarkLv) * govBonusMult * decree.taxMult
  );
  const foodYield = Math.round(
    (55 + f.market * 22 + f.warehouse * 12 + (f.granary ?? 0) * 38 + (lb.foodYield ?? 0) * landmarkLv) *
      (1 + roleEff.QUARTERMASTER.pct * 0.005) *
      decree.foodMult
  );
  const woodYield = Math.max(2, Math.round(2 + f.market * 0.7 + (lb.woodYield ?? 0) * landmarkLv + roleEff.ENGINEER.pct * 0.03));
  const ironYield = Math.max(1, Math.round(1 + f.barracks * 0.5 + (lb.ironYield ?? 0) * landmarkLv + roleEff.COMMANDER.pct * 0.02));

  // 일일 운영비
  const troopWageGold = Math.round(castle.garrisonTroops * 0.14);
  const troopFoodNeed = Math.round(castle.garrisonTroops * 0.12);
  let facilityUpkeepGold = 0;
  for (const key of CASTLE_FACILITY_ORDER) {
    facilityUpkeepGold += (f[key] ?? 0) * CASTLE_FACILITY_DEFS[key].dailyUpkeepGold;
  }
  let officerSalaryGold = 0;
  for (const rId of CASTLE_ROLE_ORDER) {
    if (castle.roles[rId]) officerSalaryGold += CASTLE_ROLE_DEFS[rId].dailySalary;
  }
  const rawUpkeep = troopWageGold + facilityUpkeepGold + officerSalaryGold;
  const totalUpkeepGold = Math.round(rawUpkeep * (1 - strategistUpkeepDiscountPct / 100) * decree.upkeepMult);

  const netGold = taxGold - totalUpkeepGold;
  const netFood = foodYield - troopFoodNeed;
  const hasFoodSupply = castle.warehouse.food + Math.max(0, foodYield) >= troopFoodNeed;

  // 방어 · 공격 · 타워 · 함정 전투력
  const wallFactor = castle.wallIntegrity / 100;
  const supplyFactor = hasFoodSupply ? 1.0 : 0.72;
  const moraleFactor = 0.7 + (castle.morale / 100) * 0.5;
  const trainFactor = 0.75 + (castle.trainingLevel / 100) * 0.55;
  const beaconMult = 1 + (f.beacon ?? 0) * 0.08;
  const armoryAtkMult = 1 + (f.armory ?? 0) * 0.06;
  const armoryDefMult = 1 + (f.armory ?? 0) * 0.05;

  let rawTrapPower = 0;
  for (const tId of CASTLE_TRAP_ORDER) {
    const lv = castle.unlockedTraps?.[tId] ?? 0;
    if (lv > 0) {
      rawTrapPower += CASTLE_TRAPS[tId].baseDamage * lv;
    }
  }
  const trapPower = Math.round(
    rawTrapPower * beaconMult * (1 + ((lb.trapDmgPct ?? 0) * landmarkLv) / 100) * decree.trapMult
  );

  const wallDefensePower = Math.round(
    (120 + f.wall * 140 + (f.moat ?? 0) * 95 + (f.beacon ?? 0) * 55 + (lb.defenseFlat ?? 0) * landmarkLv) *
      wallFactor *
      (1 + roleEff.ENGINEER.pct * 0.005)
  );
  const towerAttackPower = Math.round(
    (75 + f.tower * 95) * beaconMult * (1 + roleEff.STRATEGIST.pct * 0.0055 + roleEff.ENGINEER.pct * 0.003)
  );
  const catapultPower = Math.round(
    f.catapult * 210 * (1 + roleEff.ENGINEER.pct * 0.004 + roleEff.STRATEGIST.pct * 0.003)
  );
  const garrisonAttackPower = Math.round(
    (castle.garrisonTroops * 0.62 * trainFactor * moraleFactor * supplyFactor * armoryAtkMult + (lb.attackFlat ?? 0) * landmarkLv) *
      (1 + roleEff.COMMANDER.pct * 0.006)
  );
  const garrisonDefensePower = Math.round(
    castle.garrisonTroops * 0.55 * trainFactor * moraleFactor * supplyFactor * armoryDefMult * (1 + roleEff.COMMANDER.pct * 0.005 + roleEff.INSPECTOR.pct * 0.003)
  );

  const totalAttackPower = Math.round((towerAttackPower + catapultPower + trapPower + garrisonAttackPower) * decree.atkMult);
  const totalDefensePower = Math.round((wallDefensePower + garrisonDefensePower) * decree.defMult);
  const totalCombatPower = totalAttackPower + totalDefensePower;
  const heroExpMultPct = Math.round(
    ((f.academy ?? 0) * 16 + (lb.heroExpPct ?? 0) * landmarkLv + (decree.heroExpMult - 1) * 100)
  );
  const clinicRecoveryPct = Math.min(40, (f.clinic ?? 0) * 7);

  return {
    maxGarrison,
    warehouseCaps,
    lootProtectionPct,
    engineerDiscountPct,
    strategistUpkeepDiscountPct,
    roleEfficiencies: roleEff,
    taxGold,
    foodYield,
    woodYield,
    ironYield,
    troopWageGold,
    troopFoodNeed,
    facilityUpkeepGold,
    officerSalaryGold,
    totalUpkeepGold,
    netGold,
    netFood,
    wallDefensePower,
    towerAttackPower,
    catapultPower,
    trapPower,
    garrisonAttackPower,
    garrisonDefensePower,
    totalAttackPower,
    totalDefensePower,
    totalCombatPower,
    hasFoodSupply,
    heroExpMultPct,
    clinicRecoveryPct,
  };
}

export interface CastleMatchupPreview {
  allyPower: number;
  enemyPower: number;
  winRatePct: number;
  verdictLabel: '압승 예상' | '우세' | '박빙' | '열세' | '위험';
  finance: CastleFinanceEval;
}

export function evaluateCastleMatchup(
  castle: CastleManagementState,
  province: ProvinceDef | undefined,
  roster: Record<string, HeroInstance>,
  threat: CastleThreatWave
): CastleMatchupPreview {
  const finance = evaluateCastleFinance(castle, province, roster);
  const allyPower = Math.max(1, finance.totalCombatPower);
  const enemyPower = Math.max(1, Math.round(threat.troops * 0.85 + threat.attack * 1.15 + threat.siege * 1.35 + threat.defense * 0.7));
  const ratio = allyPower / enemyPower;
  const winRatePct = Math.max(5, Math.min(98, Math.round(100 / (1 + Math.exp(-(ratio - 1) * 4.4)))));
  const verdictLabel: CastleMatchupPreview['verdictLabel'] =
    winRatePct >= 82
      ? '압승 예상'
      : winRatePct >= 62
      ? '우세'
      : winRatePct >= 44
      ? '박빙'
      : winRatePct >= 25
      ? '열세'
      : '위험';
  return { allyPower, enemyPower, winRatePct, verdictLabel, finance };
}

function growHeroForCastleRole(
  hero: HeroInstance,
  roleId: CastleRoleId,
  expGain: number
): { hero: HeroInstance; note: string } {
  const name = HERO_TEMPLATES[hero.id]?.name ?? hero.id;
  const polDelta = roleId === 'GOVERNOR' || roleId === 'QUARTERMASTER' || roleId === 'ENGINEER' ? 1 : 0;
  const chrDelta = roleId === 'GOVERNOR' || roleId === 'INSPECTOR' ? 1 : 0;
  const res = grantHeroDomesticRpgExp(hero, expGain, polDelta, chrDelta);
  let next = res.hero;

  // 역할별 실전 스탯 소폭 육성 (도독=통솔/무력, 참모=지력, 독우=무력, 공조=지력)
  const alloc = { ...(next.allocatedStats ?? { str: 0, int: 0, ldr: 0, agi: 0 }) };
  let statMsg = '';
  if (roleId === 'COMMANDER') {
    alloc.ldr = (alloc.ldr ?? 0) + 1;
    statMsg = '통솔 +1';
  } else if (roleId === 'STRATEGIST') {
    alloc.int = (alloc.int ?? 0) + 1;
    statMsg = '지력 +1';
  } else if (roleId === 'INSPECTOR') {
    alloc.str = (alloc.str ?? 0) + 1;
    statMsg = '무력 +1';
  } else if (roleId === 'ENGINEER') {
    alloc.int = (alloc.int ?? 0) + 1;
    statMsg = '지력 +1';
  } else {
    statMsg = polDelta ? '정치 +1' : '매력 +1';
  }

  const curProf = next.domesticProfile!;
  const nextJobExp = (curProf.jobExp ?? 0) + Math.round(expGain * 0.8);
  const jobReq = 100 + (curProf.jobLevel ?? 1) * 45;
  const jobLeveled = nextJobExp >= jobReq && (curProf.jobLevel ?? 1) < 10;

  next = {
    ...next,
    allocatedStats: alloc,
    loyalty: Math.min(100, (next.loyalty ?? 78) + 1),
    domesticProfile: {
      ...curProf,
      jobExp: jobLeveled ? nextJobExp - jobReq : nextJobExp,
      jobLevel: jobLeveled ? Math.min(10, (curProf.jobLevel ?? 1) + 1) : curProf.jobLevel ?? 1,
      proficiency: Math.min(1000, (curProf.proficiency ?? 0) + Math.round(expGain * 0.5)),
      tenureDays: (curProf.tenureDays ?? 0) + 1,
      totalDomesticContribution: (curProf.totalDomesticContribution ?? 0) + expGain,
    },
  };

  return {
    hero: next,
    note: `${name}(${CASTLE_ROLE_DEFS[roleId].hanja}) EXP+${expGain} · ${statMsg}${res.leveledUp ? ` · Lv.${next.level} 달성!` : ''}${jobLeveled ? ` · 직무 Lv.${next.domesticProfile?.jobLevel}!` : ''}`,
  };
}

export function simulateCastleDefenseBattle(
  castle: CastleManagementState,
  province: ProvinceDef | undefined,
  roster: Record<string, HeroInstance>,
  threat: CastleThreatWave,
  day: number
): CastleDefenseSimResult {
  const preview = evaluateCastleMatchup(castle, province, roster, threat);
  const f = preview.finance;
  const rounds: CastleBattleRoundLog[] = [];

  let allyTroops = Math.max(0, castle.garrisonTroops);
  let enemyTroops = Math.max(1, threat.troops);

  // 결정론적 편차 (시뮬레이션이지만 동일 입력에 일관성 + 소폭 전술 변수)
  const seed = Math.abs(
    (threat.id.split('').reduce((a, c) => a * 19 + c.charCodeAt(0), 11) + allyTroops * 3 + day * 7) % 100
  );
  const luckFactor = 0.9 + (seed / 100) * 0.2; // 0.90 ~ 1.10

  // Round 1: 망루 · 화살타워 선제 사격
  const towerDmg = Math.max(
    0,
    Math.round(f.towerAttackPower * (0.42 + castle.facilities.tower * 0.03) * luckFactor)
  );
  enemyTroops = Math.max(0, enemyTroops - towerDmg);
  rounds.push({
    round: 1,
    phase: '망루 선제 사격',
    text: `화살타워 Lv.${castle.facilities.tower} 일제 사격! 적군 ${towerDmg.toLocaleString()}명 제압`,
    allyDamage: towerDmg,
    enemyDamage: 0,
    allyTroopsLeft: allyTroops,
    enemyTroopsLeft: enemyTroops,
    tone: 'ALLY',
  });

  // Round 2: 수성 함정 일제 발동 (함정 보유 시)
  if (f.trapPower > 0 && enemyTroops > 0) {
    const trapDmg = Math.max(20, Math.round(f.trapPower * 0.55 * luckFactor));
    enemyTroops = Math.max(0, enemyTroops - trapDmg);
    const activeNames = CASTLE_TRAP_ORDER
      .filter((t) => (castle.unlockedTraps?.[t] ?? 0) > 0)
      .slice(0, 3)
      .map((t) => CASTLE_TRAPS[t].name);
    rounds.push({
      round: rounds.length + 1,
      phase: '수성 함정 매복',
      text: `${activeNames.join('·')} 연쇄 발동! 적 선봉 ${trapDmg.toLocaleString()}명 기습 타격`,
      allyDamage: trapDmg,
      enemyDamage: 0,
      allyTroopsLeft: allyTroops,
      enemyTroopsLeft: enemyTroops,
      tone: 'STRATAGEM',
    });
  }

  // Round 3: 투석포대 포격 vs 적 공성 병기 (해자·함정 피해감소 반영)
  const catapultDmg =
    castle.facilities.catapult > 0
      ? Math.round(f.catapultPower * 0.45 * luckFactor)
      : 0;
  let trapSiegeRed = 0;
  for (const tId of CASTLE_TRAP_ORDER) {
    const lv = castle.unlockedTraps?.[tId] ?? 0;
    if (lv > 0) trapSiegeRed += CASTLE_TRAPS[tId].siegeReducePct * 0.004 * lv;
  }
  const siegeMitigation = Math.min(
    0.78,
    castle.facilities.wall * 0.05 + (castle.facilities.moat ?? 0) * 0.032 + trapSiegeRed + f.roleEfficiencies.ENGINEER.pct * 0.0015
  );
  const wallHitByEnemy = Math.max(
    10,
    Math.round(threat.siege * (1 - siegeMitigation) * (castle.facilities.catapult > 0 ? 0.72 : 1))
  );
  enemyTroops = Math.max(0, enemyTroops - catapultDmg);
  const wallDmgPct = Math.max(3, Math.min(48, Math.round(wallHitByEnemy / Math.max(10, 12 + castle.facilities.wall * 3.5))));
  rounds.push({
    round: rounds.length + 1,
    phase: '공성 포격전',
    text:
      catapultDmg > 0
        ? `투석포대 Lv.${castle.facilities.catapult} 포격으로 적 공성대 ${catapultDmg.toLocaleString()}명 붕괴 · 성벽 내구 -${wallDmgPct}%`
        : `적 공성 병기가 성벽을 강타! (투석포대 미건설) 성벽 내구 -${wallDmgPct}%`,
    allyDamage: catapultDmg,
    enemyDamage: wallHitByEnemy,
    allyTroopsLeft: allyTroops,
    enemyTroopsLeft: enemyTroops,
    tone: catapultDmg > 0 ? 'STRATAGEM' : 'ENEMY',
  });

  // Round 4: 참모 방어 계책
  const stratEff = f.roleEfficiencies.STRATEGIST.pct;
  const stratDmg =
    stratEff > 0
      ? Math.round((90 + stratEff * 2.4) * (1 + castle.facilities.wall * 0.08))
      : 0;
  if (stratEff > 0 && enemyTroops > 0) {
    enemyTroops = Math.max(0, enemyTroops - stratDmg);
    rounds.push({
      round: rounds.length + 1,
      phase: '참모 계책 발동',
      text: `${f.roleEfficiencies.STRATEGIST.heroName}의 수성 화공·함정 계책! 적군 ${stratDmg.toLocaleString()}명 추가 혼란 격파`,
      allyDamage: stratDmg,
      enemyDamage: 0,
      allyTroopsLeft: allyTroops,
      enemyTroopsLeft: enemyTroops,
      tone: 'STRATAGEM',
    });
  }

  // Round 5: 주둔군 vs 적군 근접 난전 (혜민서 생존 환원 반영)
  const effectiveAllyRatio = (preview.allyPower * luckFactor) / Math.max(1, preview.enemyPower);
  const victory = effectiveAllyRatio >= 1.0 && allyTroops > 0;
  const allyKillPower = Math.max(
    60,
    Math.round(f.garrisonAttackPower * (victory ? 0.68 : 0.42) * luckFactor)
  );
  const enemyKillPower = Math.max(
    45,
    Math.round(
      ((threat.attack * 0.65 + threat.troops * 0.35) / Math.max(0.75, effectiveAllyRatio)) *
        (victory ? 0.32 : 0.66) *
        (1 - Math.min(0.45, castle.facilities.wall * 0.035))
    )
  );
  const rawAllyLost = Math.min(allyTroops, enemyKillPower);
  const clinicSaved = Math.round(rawAllyLost * (f.clinicRecoveryPct / 100));
  const allyLostRound4 = Math.max(0, rawAllyLost - clinicSaved);
  const enemyLostRound4 = Math.min(enemyTroops, allyKillPower);
  allyTroops = Math.max(0, allyTroops - allyLostRound4);
  enemyTroops = victory ? 0 : Math.max(0, enemyTroops - enemyLostRound4);

  rounds.push({
    round: rounds.length + 1,
    phase: '성문 결전',
    text: victory
      ? `주둔군(${f.roleEfficiencies.COMMANDER.heroName}) 총반격! 적 잔여 병력 격퇴 (아군 -${allyLostRound4.toLocaleString()}명${clinicSaved > 0 ? `, 혜민서 +${clinicSaved}명 환원` : ''})`
      : `병력·방어력 열세로 성문이 돌파당했습니다! 아군 -${allyLostRound4.toLocaleString()}명 손실${clinicSaved > 0 ? ` (혜민서 +${clinicSaved}명 구조)` : ''}`,
    allyDamage: enemyLostRound4,
    enemyDamage: allyLostRound4,
    allyTroopsLeft: allyTroops,
    enemyTroopsLeft: enemyTroops,
    tone: victory ? 'VICTORY' : 'DEFEAT',
  });

  const allyLosses = Math.max(0, castle.garrisonTroops - allyTroops);
  const enemyLosses = Math.max(0, threat.troops - enemyTroops);
  const actualWallDmg = victory ? Math.max(3, Math.floor(wallDmgPct * 0.45)) : wallDmgPct;
  const unprotRatio = 1 - f.lootProtectionPct / 100;
  const lootedGold = victory ? 0 : Math.min(castle.warehouse.gold, Math.round(castle.warehouse.gold * 0.32 * unprotRatio + 60 * unprotRatio));
  const lootedFood = victory ? 0 : Math.min(castle.warehouse.food, Math.round(castle.warehouse.food * 0.28 * unprotRatio + 40 * unprotRatio));

  return {
    provinceId: castle.provinceId,
    castleName: castle.castleName,
    day,
    victory,
    allyPower: preview.allyPower,
    enemyPower: preview.enemyPower,
    winRatePct: preview.winRatePct,
    allyStartTroops: castle.garrisonTroops,
    allyEndTroops: allyTroops,
    allyLosses,
    enemyStartTroops: threat.troops,
    enemyEndTroops: enemyTroops,
    enemyLosses,
    wallDamage: actualWallDmg,
    lootedGold,
    lootedFood,
    rewardGold: victory ? threat.rewardGold : 0,
    rewardFame: victory ? threat.rewardFame : 0,
    rewardFood: victory ? threat.rewardFood : 0,
    rewardWood: victory ? threat.rewardWood : 0,
    rewardIron: victory ? threat.rewardIron : 0,
    heroGrowthNotes: [],
    rounds,
    summary: victory
      ? `[수비 승리] ${castle.castleName} 방어 성공! 아군 손실 ${allyLosses}명 · 전리품 은화 +${threat.rewardGold}, 위명 +${threat.rewardFame}`
      : `[수비 패배] ${castle.castleName} 함락 위기! 병력 -${allyLosses}명 · 성벽 -${actualWallDmg}% · 약탈 은화 -${lootedGold}, 군량 -${lootedFood}`,
  };
}

export function assignCastleRoleOnSave(
  save: GameSaveState,
  provinceId: string,
  roleId: CastleRoleId,
  heroId: string | null
): { ok: boolean; message: string; nextSave: GameSaveState } {
  if (!(save.conqueredProvinceIds ?? []).includes(provinceId)) {
    return { ok: false, message: '장악한 성만 관직을 배속할 수 있습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (!castle) return { ok: false, message: '성 정보를 찾을 수 없습니다.', nextSave: save };

  // 같은 장수가 다른 성/직책에 중복 배치되지 않도록 해제
  if (heroId) {
    for (const c of Object.values(castles)) {
      for (const r of CASTLE_ROLE_ORDER) {
        if (c.roles[r] === heroId) {
          delete c.roles[r];
        }
      }
    }
    castle.roles[roleId] = heroId;
  } else {
    delete castle.roles[roleId];
  }

  const roleDef = CASTLE_ROLE_DEFS[roleId];
  const heroName = heroId ? HERO_TEMPLATES[heroId]?.name ?? heroId : null;
  return {
    ok: true,
    message: heroName
      ? `${castle.castleName} [${roleDef.title}]에 ${heroName} 임명 완료!`
      : `${castle.castleName} [${roleDef.title}] 관직을 해임했습니다.`,
    nextSave: {
      ...save,
      castleStates: castles,
    },
  };
}

export function autoAssignCastleRolesOnSave(
  save: GameSaveState,
  provinceId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  if (!(save.conqueredProvinceIds ?? []).includes(provinceId)) {
    return { ok: false, message: '장악한 성만 자동 배속할 수 있습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  const usedHeroes = new Set<string>();
  for (const c of Object.values(castles)) {
    if (c.provinceId === provinceId) continue;
    for (const r of CASTLE_ROLE_ORDER) {
      if (c.roles[r]) usedHeroes.add(c.roles[r]!);
    }
  }
  const available = Object.values(save.roster).filter((h) => !usedHeroes.has(h.id));
  if (available.length === 0) {
    return { ok: false, message: '배속 가능한 유휴 장수가 없습니다.', nextSave: save };
  }
  castle.roles = {};
  const assignedNames: string[] = [];
  const chosenLocal = new Set<string>();
  for (const r of CASTLE_ROLE_ORDER) {
    const candidates = available.filter((h) => !chosenLocal.has(h.id));
    if (candidates.length === 0) break;
    candidates.sort(
      (a, b) =>
        evaluateCastleRoleEfficiency(r, b).pct - evaluateCastleRoleEfficiency(r, a).pct
    );
    const best = candidates[0];
    castle.roles[r] = best.id;
    chosenLocal.add(best.id);
    assignedNames.push(`${CASTLE_ROLE_DEFS[r].hanja}:${HERO_TEMPLATES[best.id]?.name ?? best.id}`);
  }
  return {
    ok: true,
    message: `${castle.castleName} 자동 배속 완료 (${assignedNames.join(', ')})`,
    nextSave: { ...save, castleStates: castles },
  };
}

export function upgradeCastleFacilityOnSave(
  save: GameSaveState,
  provinceId: string,
  facilityKey: CastleFacilityKey
): { ok: boolean; message: string; nextSave: GameSaveState } {
  if (!(save.conqueredProvinceIds ?? []).includes(provinceId)) {
    return { ok: false, message: '장악한 성만 증축할 수 있습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  const def = CASTLE_FACILITY_DEFS[facilityKey];
  const curLv = castle.facilities[facilityKey] ?? 0;
  if (curLv >= def.maxLv) {
    return { ok: false, message: `${def.name}이(가) 이미 최대 레벨(Lv.${def.maxLv})입니다.`, nextSave: save };
  }
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  const fin = evaluateCastleFinance(castle, prov, save.roster);
  const cost = getCastleFacilityUpgradeCost(facilityKey, curLv, fin.engineerDiscountPct);
  if (save.gold < cost.gold || save.wood < cost.wood || save.iron < cost.iron || save.stone < cost.stone) {
    return {
      ok: false,
      message: `자원 부족: 은화 ${cost.gold} · 목재 ${cost.wood} · 철광 ${cost.iron} · 석재 ${cost.stone} 필요`,
      nextSave: save,
    };
  }
  castle.facilities[facilityKey] = curLv + 1;
  if (facilityKey === 'wall') {
    castle.wallIntegrity = Math.min(100, castle.wallIntegrity + 20);
  }
  return {
    ok: true,
    message: `${castle.castleName} [${def.name}] Lv.${curLv + 1} 증축 완료! (공조 할인 ${fin.engineerDiscountPct}% 적용)`,
    nextSave: {
      ...save,
      gold: save.gold - cost.gold,
      wood: save.wood - cost.wood,
      iron: save.iron - cost.iron,
      stone: save.stone - cost.stone,
      castleStates: castles,
    },
  };
}

export function recruitCastleTroopsOnSave(
  save: GameSaveState,
  provinceId: string,
  amount: number
): { ok: boolean; message: string; nextSave: GameSaveState } {
  if (!(save.conqueredProvinceIds ?? []).includes(provinceId)) {
    return { ok: false, message: '장악한 성만 주둔병을 징병할 수 있습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  const fin = evaluateCastleFinance(castle, prov, save.roster);
  const room = Math.max(0, fin.maxGarrison - castle.garrisonTroops);
  if (room <= 0) {
    return { ok: false, message: `주둔 병력 상한(${fin.maxGarrison}명)에 도달했습니다. 병영을 증축하세요.`, nextSave: save };
  }
  const qty = Math.min(room, Math.max(50, Math.round(amount)));
  const discount = Math.min(0.3, fin.roleEfficiencies.INSPECTOR.pct * 0.002);
  const goldCost = Math.round(qty * 0.72 * (1 - discount));
  const foodCost = Math.round(qty * 0.45);
  if (save.gold < goldCost || (save.food ?? 0) < foodCost) {
    return { ok: false, message: `징병 자원 부족: 은화 ${goldCost} · 치소 군량 ${foodCost} 필요`, nextSave: save };
  }
  castle.garrisonTroops += qty;
  castle.trainingLevel = Math.max(25, Math.round(castle.trainingLevel - qty * 0.01));
  return {
    ok: true,
    message: `${castle.castleName} 주둔병 +${qty}명 징병 완료! (현재 ${castle.garrisonTroops}/${fin.maxGarrison}명)`,
    nextSave: {
      ...save,
      gold: save.gold - goldCost,
      food: Math.max(0, (save.food ?? 0) - foodCost),
      castleStates: castles,
    },
  };
}

export function trainCastleTroopsOnSave(
  save: GameSaveState,
  provinceId: string,
  mode: 'DRILL' | 'FEAST'
): { ok: boolean; message: string; nextSave: GameSaveState } {
  if (!(save.conqueredProvinceIds ?? []).includes(provinceId)) {
    return { ok: false, message: '장악한 성만 병력 훈련을 할 수 있습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (mode === 'DRILL') {
    const goldCost = 90;
    const foodCost = 55;
    if (save.gold < goldCost || (save.food ?? 0) < foodCost) {
      return { ok: false, message: `은화 ${goldCost} · 치소 군량 ${foodCost}가 필요합니다.`, nextSave: save };
    }
    const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
    const fin = evaluateCastleFinance(castle, prov, save.roster);
    const gain = Math.min(20, 8 + Math.round(fin.roleEfficiencies.COMMANDER.pct * 0.08));
    castle.trainingLevel = Math.min(100, castle.trainingLevel + gain);
    castle.morale = Math.min(100, castle.morale + 3);
    // 도독 육성 연동
    const nextRoster = { ...save.roster };
    let extra = '';
    if (castle.roles.COMMANDER && nextRoster[castle.roles.COMMANDER]) {
      const g = growHeroForCastleRole(nextRoster[castle.roles.COMMANDER], 'COMMANDER', 45);
      nextRoster[castle.roles.COMMANDER] = g.hero;
      extra = ` · ${g.note}`;
    }
    return {
      ok: true,
      message: `${castle.castleName} 정예 훈련 완료! 훈련도 +${gain} (현재 ${castle.trainingLevel})${extra}`,
      nextSave: {
        ...save,
        gold: save.gold - goldCost,
        food: Math.max(0, (save.food ?? 0) - foodCost),
        roster: nextRoster,
        castleStates: castles,
      },
    };
  }
  // FEAST (사기 진작)
  const foodCost = 110;
  const goldCost = 60;
  if (save.gold < goldCost || (save.food ?? 0) < foodCost) {
    return { ok: false, message: `은화 ${goldCost} · 치소 군량 ${foodCost}가 필요합니다.`, nextSave: save };
  }
  castle.morale = Math.min(100, castle.morale + 18);
  return {
    ok: true,
    message: `${castle.castleName} 주둔군 연회 개최! 사기 +18 (현재 ${castle.morale})`,
    nextSave: {
      ...save,
      gold: save.gold - goldCost,
      food: Math.max(0, (save.food ?? 0) - foodCost),
      castleStates: castles,
    },
  };
}

export function repairCastleWallOnSave(
  save: GameSaveState,
  provinceId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (!castle) return { ok: false, message: '장악한 성이 아닙니다.', nextSave: save };
  if (castle.wallIntegrity >= 100) {
    return { ok: false, message: '성벽이 이미 완전한 상태(100%)입니다.', nextSave: save };
  }
  const missing = 100 - castle.wallIntegrity;
  const woodCost = Math.max(4, Math.ceil(missing * 0.25));
  const stoneCost = Math.max(4, Math.ceil(missing * 0.3));
  const goldCost = Math.max(40, missing * 2);
  if (save.gold < goldCost || save.wood < woodCost || save.stone < stoneCost) {
    return { ok: false, message: `수리 자원 부족: 은화 ${goldCost} · 목재 ${woodCost} · 석재 ${stoneCost}`, nextSave: save };
  }
  castle.wallIntegrity = 100;
  return {
    ok: true,
    message: `${castle.castleName} 성벽·성문 완전 보수 완료! (내구 100%)`,
    nextSave: {
      ...save,
      gold: save.gold - goldCost,
      wood: save.wood - woodCost,
      stone: save.stone - stoneCost,
      castleStates: castles,
    },
  };
}

export function transferCastleSupplyOnSave(
  save: GameSaveState,
  provinceId: string,
  resource: keyof CastleWarehouseStock,
  direction: 'TO_CASTLE' | 'TO_CITADEL',
  amount: number
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (!castle) return { ok: false, message: '장악한 성이 아닙니다.', nextSave: save };
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  const fin = evaluateCastleFinance(castle, prov, save.roster);
  const qty = Math.max(1, Math.round(amount));
  const citadelVal = resource === 'food' ? save.food ?? 0 : save[resource];
  const labelMap: Record<keyof CastleWarehouseStock, string> = {
    gold: '은화',
    food: '군량',
    wood: '목재',
    iron: '철광',
    stone: '석재',
  };

  if (direction === 'TO_CASTLE') {
    const space = Math.max(0, fin.warehouseCaps[resource] - castle.warehouse[resource]);
    const move = Math.min(qty, citadelVal, space);
    if (move <= 0) {
      return {
        ok: false,
        message: space <= 0 ? `성 창고 ${labelMap[resource]} 한도에 도달했습니다.` : `치소 ${labelMap[resource]}이(가) 부족합니다.`,
        nextSave: save,
      };
    }
    castle.warehouse[resource] += move;
    return {
      ok: true,
      message: `${castle.castleName} 창고로 ${labelMap[resource]} ${move.toLocaleString()} 보급 완료`,
      nextSave: {
        ...save,
        [resource]: Math.max(0, citadelVal - move),
        castleStates: castles,
      },
    };
  }

  const move = Math.min(qty, castle.warehouse[resource]);
  if (move <= 0) {
    return { ok: false, message: `성 창고에 회수할 ${labelMap[resource]}이(가) 없습니다.`, nextSave: save };
  }
  castle.warehouse[resource] -= move;
  return {
    ok: true,
    message: `${castle.castleName} 창고에서 ${labelMap[resource]} ${move.toLocaleString()} 회수 완료`,
    nextSave: {
      ...save,
      [resource]: citadelVal + move,
      castleStates: castles,
    },
  };
}

export function performCastleOfficerDutyOnSave(
  save: GameSaveState,
  provinceId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  if (!(save.conqueredProvinceIds ?? []).includes(provinceId)) {
    return { ok: false, message: '장악한 성만 성무 집무가 가능합니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (castle.dutyUsedToday) {
    return { ok: false, message: `${castle.castleName}의 금일 성무 육성을 이미 완료했습니다.`, nextSave: save };
  }
  const assignedRoles = CASTLE_ROLE_ORDER.filter((r) => Boolean(castle.roles[r] && save.roster[castle.roles[r]!]));
  if (assignedRoles.length === 0) {
    return { ok: false, message: '먼저 관직에 장수를 1명 이상 배속해 주세요.', nextSave: save };
  }

  const nextRoster = { ...save.roster };
  const notes: string[] = [];
  for (const rId of assignedRoles) {
    const hId = castle.roles[rId]!;
    const grown = growHeroForCastleRole(nextRoster[hId], rId, 65 + (castle.facilities.market + castle.facilities.wall) * 4);
    nextRoster[hId] = grown.hero;
    notes.push(grown.note);
  }
  const bonusGold = 45 + assignedRoles.length * 18;
  const bonusFood = 30 + assignedRoles.length * 14;
  castle.dutyUsedToday = true;
  castle.morale = Math.min(100, castle.morale + 5);
  castle.trainingLevel = Math.min(100, castle.trainingLevel + 4);
  castle.warehouse.gold += Math.round(bonusGold * 0.5);
  castle.warehouse.food += Math.round(bonusFood * 0.5);

  return {
    ok: true,
    message: `[${castle.castleName} 성무 집무] 장수 ${assignedRoles.length}명 육성 완료! 은화 +${bonusGold}·군량 +${bonusFood} (${notes.slice(0, 2).join(' / ')}${notes.length > 2 ? ' 등' : ''})`,
    nextSave: {
      ...save,
      gold: save.gold + Math.round(bonusGold * 0.5),
      food: (save.food ?? 0) + Math.round(bonusFood * 0.5),
      roster: nextRoster,
      castleStates: castles,
    },
  };
}

export function runCastleDefenseSimulationOnSave(
  save: GameSaveState,
  provinceId: string
): { ok: boolean; message: string; result?: CastleDefenseSimResult; nextSave: GameSaveState } {
  if (!(save.conqueredProvinceIds ?? []).includes(provinceId)) {
    return { ok: false, message: '장악한 성만 방어전 시뮬레이션을 실행할 수 있습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  const threat = castle.activeThreat ?? generateCastleThreat(castle, prov, save.day, 0);
  const result = simulateCastleDefenseBattle(castle, prov, save.roster, threat, save.day);

  // 병력 · 성벽 · 창고 · 전적 반영
  castle.garrisonTroops = result.allyEndTroops;
  castle.wallIntegrity = Math.max(10, castle.wallIntegrity - result.wallDamage);
  castle.warehouse.gold = Math.max(0, castle.warehouse.gold - result.lootedGold);
  castle.warehouse.food = Math.max(0, castle.warehouse.food - result.lootedFood);
  if (result.victory) {
    castle.totalDefensesWon += 1;
    castle.morale = Math.min(100, castle.morale + 8);
    castle.trainingLevel = Math.min(100, castle.trainingLevel + 5);
  } else {
    castle.totalDefensesLost += 1;
    castle.morale = Math.max(20, castle.morale - 14);
  }

  // 배치된 장수 실전 방어 경험치 육성 (향교·명소·칙령 보너스 반영, 전투 불능 장수 제외 버그 수정)
  const finAfter = evaluateCastleFinance(castle, prov, save.roster);
  const expMult = 1 + finAfter.heroExpMultPct / 100;
  const nextRoster = { ...save.roster };
  const growthNotes: string[] = [];
  for (const rId of CASTLE_ROLE_ORDER) {
    const hId = castle.roles[rId];
    if (hId && nextRoster[hId] && !nextRoster[hId].isFallenInBattle) {
      const g = growHeroForCastleRole(nextRoster[hId], rId, Math.round((result.victory ? 95 : 40) * expMult));
      nextRoster[hId] = g.hero;
      growthNotes.push(g.note);
    }
  }
  result.heroGrowthNotes = growthNotes;
  castle.lastBattleResult = result;
  castle.activeThreat = generateCastleThreat(castle, prov, save.day, castle.totalDefensesWon + castle.totalDefensesLost + 1);

  const history = [result, ...(save.castleBattleHistory ?? [])].slice(0, 20);
  return {
    ok: true,
    message: result.summary,
    result,
    nextSave: {
      ...save,
      gold: save.gold + result.rewardGold,
      fame: save.fame + result.rewardFame,
      food: (save.food ?? 0) + result.rewardFood,
      wood: save.wood + result.rewardWood,
      iron: save.iron + result.rewardIron,
      roster: nextRoster,
      castleStates: castles,
      castleBattleHistory: history,
    },
  };
}

export function toggleCastleAutoDefendOnSave(
  save: GameSaveState,
  provinceId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (!castle) return { ok: false, message: '장악한 성이 아닙니다.', nextSave: save };
  castle.autoDefend = !castle.autoDefend;
  return {
    ok: true,
    message: `${castle.castleName} 자동 방어 시뮬레이션: ${castle.autoDefend ? 'ON' : 'OFF'}`,
    nextSave: { ...save, castleStates: castles },
  };
}

export function scoutCastleThreatOnSave(
  save: GameSaveState,
  provinceId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (!castle) return { ok: false, message: '장악한 성이 아닙니다.', nextSave: save };
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  const nextThreat = generateCastleThreat(
    castle,
    prov,
    save.day,
    (castle.totalDefensesWon + castle.totalDefensesLost + 3) * 7 + Math.floor(Math.random() * 19)
  );
  castle.activeThreat = nextThreat;
  return {
    ok: true,
    message: `[첩보 갱신] ${castle.castleName} 접근 적군: ${nextThreat.name} (병력 ${nextThreat.troops}명)`,
    nextSave: { ...save, castleStates: castles },
  };
}

export function applyCastlesDailyTurn(
  save: GameSaveState,
  nextDay: number
): { nextSave: GameSaveState; summaryLines: string[]; netGoldTotal: number; autoBattlesCount: number } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (conquered.length === 0) {
    return { nextSave: save, summaryLines: [], netGoldTotal: 0, autoBattlesCount: 0 };
  }
  const castles = normalizeCastleStates(conquered, save.castleStates, nextDay);
  const nextRoster = { ...save.roster };
  const history = [...(save.castleBattleHistory ?? [])];
  const summaryLines: string[] = [];
  let gold = save.gold;
  let fame = save.fame;
  let food = save.food ?? 0;
  let wood = save.wood;
  let iron = save.iron;
  let netGoldTotal = 0;
  let autoBattlesCount = 0;

  for (const pid of conquered) {
    const castle = castles[pid];
    const prov = PROVINCE_DEFS.find((p) => p.id === pid);
    const fin = evaluateCastleFinance(castle, prov, nextRoster);

    // 수입 - 운영비 정산 (성 창고 우선, 부족분은 본성 은화/군량)
    netGoldTotal += fin.netGold;
    if (fin.netGold >= 0) {
      const toWh = Math.min(fin.netGold, Math.max(0, fin.warehouseCaps.gold - castle.warehouse.gold));
      castle.warehouse.gold += toWh;
      gold += fin.netGold - toWh;
    } else {
      const need = Math.abs(fin.netGold);
      const fromWh = Math.min(castle.warehouse.gold, need);
      castle.warehouse.gold -= fromWh;
      const remain = need - fromWh;
      if (gold >= remain) {
        gold -= remain;
      } else {
        gold = 0;
        castle.morale = Math.max(20, castle.morale - 6);
        summaryLines.push(`${castle.castleName} 운영비 적자 (사기 -6)`);
      }
    }

    if (fin.netFood >= 0) {
      const toFoodWh = Math.min(fin.netFood, Math.max(0, fin.warehouseCaps.food - castle.warehouse.food));
      castle.warehouse.food += toFoodWh;
      food += fin.netFood - toFoodWh;
    } else {
      const needF = Math.abs(fin.netFood);
      const fromF = Math.min(castle.warehouse.food, needF);
      castle.warehouse.food -= fromF;
      if (needF > fromF) {
        const rem = needF - fromF;
        if (food >= rem) food -= rem;
        else {
          food = 0;
          castle.morale = Math.max(20, castle.morale - 8);
          summaryLines.push(`${castle.castleName} 군량 부족 (사기 -8)`);
        }
      }
    }

    wood += fin.woodYield;
    iron += fin.ironYield;
    castle.dutyUsedToday = false;

    const decree = CASTLE_DECREES[castle.activeDecreeId ?? 'IRON_DEFENSE'] ?? CASTLE_DECREES.IRON_DEFENSE;
    const landmarkDef = getCastleLandmark(pid);
    const landmarkLv = castle.landmarkLevel ?? 0;

    // 공조 · 칙령 자동 성벽 수리
    const repairAmt = (castle.roles.ENGINEER ? 8 : 0) + decree.wallRepairBonus;
    if (repairAmt > 0 && castle.wallIntegrity < 100) {
      castle.wallIntegrity = Math.min(100, castle.wallIntegrity + repairAmt);
    }

    // 자동 주둔군 보충 (병영·혜민서·도독 통솔 기반, 식량 여유 시)
    if (castle.garrisonTroops < fin.maxGarrison && fin.hasFoodSupply) {
      const barracksBonus = (castle.facilities.barracks ?? 1) * 28;
      const clinicBonus = (castle.facilities.clinic ?? 0) * 18;
      const commanderBonus = Math.round(fin.roleEfficiencies.COMMANDER.pct * 0.55);
      const baseLevy = 55 + barracksBonus + clinicBonus + commanderBonus;
      const deficit = fin.maxGarrison - castle.garrisonTroops;
      const reinforce = Math.min(deficit, baseLevy);
      castle.garrisonTroops = Math.min(fin.maxGarrison, castle.garrisonTroops + reinforce);
    }

    // 일일 사기 · 훈련도 (칙령 · 향교 · 명소 · 혜민서 · 충분한 군량 반영)
    const dailyMoraleDelta =
      decree.moraleDailyDelta +
      (castle.facilities.academy ?? 0) +
      Math.floor((castle.facilities.clinic ?? 0) / 2) +
      (landmarkDef.bonusesPerLv.moraleBonus ?? 0) * landmarkLv +
      (fin.hasFoodSupply && fin.netGold >= 0 ? 2 : 0);
    if (dailyMoraleDelta !== 0) {
      castle.morale = Math.max(20, Math.min(100, castle.morale + dailyMoraleDelta));
    }
    if (decree.trainDailyDelta !== 0) {
      castle.trainingLevel = Math.max(20, Math.min(100, castle.trainingLevel + decree.trainDailyDelta));
    }

    // 일일 돌발 사건 자동 발생 (비어있을 때 약 50% 확률로 발생)
    if (!castle.pendingEvent && ((nextDay * 13 + pid.length * 7) % 2 === 0)) {
      const evIdx = Math.abs(nextDay * 17 + pid.charCodeAt(0) * 11) % CASTLE_EVENTS.length;
      castle.pendingEvent = { eventId: CASTLE_EVENTS[evIdx].id, triggeredDay: nextDay };
    }

    // 배치된 장수 매일 자동 성무 육성 (전투 불능 장수 제외 + 향교·칙령 EXP 보정)
    const expMult = 1 + fin.heroExpMultPct / 100;
    for (const rId of CASTLE_ROLE_ORDER) {
      const hId = castle.roles[rId];
      if (hId && nextRoster[hId] && !nextRoster[hId].isFallenInBattle) {
        const g = growHeroForCastleRole(nextRoster[hId], rId, Math.round(28 * expMult));
        nextRoster[hId] = g.hero;
      }
    }

    // 자동 수비 시뮬레이션 (3일 주기)
    const shouldRaidToday = castle.autoDefend && ((nextDay + pid.length) % 3 === 0);
    if (shouldRaidToday) {
      const threat = castle.activeThreat ?? generateCastleThreat(castle, prov, nextDay, 0);
      const sim = simulateCastleDefenseBattle(castle, prov, nextRoster, threat, nextDay);
      castle.garrisonTroops = sim.allyEndTroops;
      castle.wallIntegrity = Math.max(10, castle.wallIntegrity - sim.wallDamage);
      castle.warehouse.gold = Math.max(0, castle.warehouse.gold - sim.lootedGold);
      castle.warehouse.food = Math.max(0, castle.warehouse.food - sim.lootedFood);
      if (sim.victory) {
        castle.totalDefensesWon += 1;
        gold += sim.rewardGold;
        fame += sim.rewardFame;
        food += sim.rewardFood;
        wood += sim.rewardWood;
        iron += sim.rewardIron;
        castle.morale = Math.min(100, castle.morale + 5);
      } else {
        castle.totalDefensesLost += 1;
        castle.morale = Math.max(20, castle.morale - 10);
      }
      castle.lastBattleResult = sim;
      castle.activeThreat = generateCastleThreat(castle, prov, nextDay, castle.totalDefensesWon + castle.totalDefensesLost + 2);
      history.unshift(sim);
      autoBattlesCount += 1;
      summaryLines.push(`${castle.castleName} 자동방어 ${sim.victory ? '승리' : '패배'}`);
    }
  }

  return {
    nextSave: {
      ...save,
      gold,
      fame,
      food,
      wood,
      iron,
      roster: nextRoster,
      castleStates: castles,
      castleBattleHistory: history.slice(0, 20),
    },
    summaryLines,
    netGoldTotal,
    autoBattlesCount,
  };
}

export function buildRegionalTrendSnapshot(save: GameSaveState): RegionalTrendSnapshot {
  const conquered = save.conqueredProvinceIds ?? [];
  const provStates = normalizeProvinceStates(conquered, save.provinceStates);
  const castles = normalizeCastleStates(conquered, save.castleStates, save.day);
  const tribute = getTotalDailyTribute(conquered, provStates, save.rebelliousProvinceIds ?? []);

  if (conquered.length === 0) {
    return {
      day: save.day,
      conqueredCount: 0,
      avgOrder: 0,
      avgWallIntegrity: 0,
      avgMorale: 0,
      avgTraining: 0,
      totalGarrison: 0,
      totalMaxGarrison: 0,
      totalThreatTroops: 0,
      tributeGold: tribute.gold,
      castleTaxGold: 0,
      castleUpkeepGold: 0,
      castleNetGold: 0,
      foodYield: 0,
      netFood: 0,
      avgWinRatePct: 0,
    };
  }

  let orderSum = 0;
  let wallSum = 0;
  let moraleSum = 0;
  let trainSum = 0;
  let winRateSum = 0;
  let totalGarrison = 0;
  let totalMaxGarrison = 0;
  let totalThreatTroops = 0;
  let castleTaxGold = 0;
  let castleUpkeepGold = 0;
  let castleNetGold = 0;
  let foodYield = 0;
  let netFood = 0;

  for (const pid of conquered) {
    const prov = PROVINCE_DEFS.find((p) => p.id === pid);
    const st = provStates[pid];
    const castle = castles[pid];
    orderSum += st?.order ?? 78;
    if (!castle) continue;
    const threat = castle.activeThreat ?? generateCastleThreat(castle, prov, save.day, 0);
    const matchup = evaluateCastleMatchup(castle, prov, save.roster, threat);
    const fin = matchup.finance;
    wallSum += castle.wallIntegrity;
    moraleSum += castle.morale;
    trainSum += castle.trainingLevel;
    winRateSum += matchup.winRatePct;
    totalGarrison += castle.garrisonTroops;
    totalMaxGarrison += fin.maxGarrison;
    totalThreatTroops += threat.troops;
    castleTaxGold += fin.taxGold;
    castleUpkeepGold += fin.totalUpkeepGold;
    castleNetGold += fin.netGold;
    foodYield += fin.foodYield;
    netFood += fin.netFood;
  }

  const n = conquered.length;
  return {
    day: save.day,
    conqueredCount: n,
    avgOrder: Math.round(orderSum / n),
    avgWallIntegrity: Math.round(wallSum / n),
    avgMorale: Math.round(moraleSum / n),
    avgTraining: Math.round(trainSum / n),
    totalGarrison,
    totalMaxGarrison,
    totalThreatTroops,
    tributeGold: tribute.gold,
    castleTaxGold,
    castleUpkeepGold,
    castleNetGold,
    foodYield,
    netFood,
    avgWinRatePct: Math.round(winRateSum / n),
  };
}

export function appendRegionalTrendSnapshot(save: GameSaveState): RegionalTrendSnapshot[] {
  const snap = buildRegionalTrendSnapshot(save);
  const existing = [...(save.regionalTrendHistory ?? [])];
  const filtered = existing.filter((entry) => entry.day !== snap.day);
  return [...filtered, snap].sort((a, b) => a.day - b.day).slice(-14);
}

export function transferCastleTroopsOnSave(
  save: GameSaveState,
  fromProvinceId: string,
  toProvinceId: string,
  amount: number
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (!conquered.includes(fromProvinceId) || !conquered.includes(toProvinceId)) {
    return { ok: false, message: '장악한 성끼리만 주둔 병력을 이동할 수 있습니다.', nextSave: save };
  }
  if (fromProvinceId === toProvinceId) {
    return { ok: false, message: '서로 다른 성채를 선택해 주세요.', nextSave: save };
  }
  const castles = normalizeCastleStates(conquered, save.castleStates, save.day);
  const fromCastle = castles[fromProvinceId];
  const toCastle = castles[toProvinceId];
  if (!fromCastle || !toCastle) {
    return { ok: false, message: '성채 정보를 찾을 수 없습니다.', nextSave: save };
  }
  const toProv = PROVINCE_DEFS.find((p) => p.id === toProvinceId);
  const toFin = evaluateCastleFinance(toCastle, toProv, save.roster);
  const room = Math.max(0, toFin.maxGarrison - toCastle.garrisonTroops);
  const avail = Math.max(0, fromCastle.garrisonTroops - 50);
  if (avail <= 0) {
    return { ok: false, message: `${fromCastle.castleName}에 이동 가능한 여유 병력이 없습니다 (최소 수비 50명 유지).`, nextSave: save };
  }
  if (room <= 0) {
    return { ok: false, message: `${toCastle.castleName}의 병영 수용 상한(${toFin.maxGarrison}명)에 도달했습니다.`, nextSave: save };
  }
  const move = Math.min(Math.max(50, Math.round(amount)), avail, room);
  const foodCost = Math.max(10, Math.round(move * 0.12));
  if ((save.food ?? 0) < foodCost) {
    return { ok: false, message: `병력 수송 군량이 부족합니다 (필요: 군량 ${foodCost}).`, nextSave: save };
  }

  fromCastle.garrisonTroops -= move;
  // 훈련도 가중 평균 반영
  const nextTotal = toCastle.garrisonTroops + move;
  toCastle.trainingLevel = Math.round(
    (toCastle.trainingLevel * toCastle.garrisonTroops + fromCastle.trainingLevel * move) / Math.max(1, nextTotal)
  );
  toCastle.garrisonTroops = nextTotal;

  return {
    ok: true,
    message: `${fromCastle.castleName} → ${toCastle.castleName} 병력 ${move.toLocaleString()}명 이동 완료 (수송 군량 -${foodCost})`,
    nextSave: {
      ...save,
      food: Math.max(0, (save.food ?? 0) - foodCost),
      castleStates: castles,
    },
  };
}

export function reinforceCastleFromCitadelOnSave(
  save: GameSaveState,
  provinceId: string,
  amount: number
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (!conquered.includes(provinceId)) {
    return { ok: false, message: '장악한 성만 증원할 수 있습니다.', nextSave: save };
  }
  const activePool = save.nationalMilitary?.activeTroops ?? 0;
  if (activePool <= 0) {
    return { ok: false, message: '본성 현역 병력 풀에 여유 병력이 없습니다. 통합 국정에서 먼저 징병하세요.', nextSave: save };
  }
  const castles = normalizeCastleStates(conquered, save.castleStates, save.day);
  const castle = castles[provinceId];
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  const fin = evaluateCastleFinance(castle, prov, save.roster);
  const room = Math.max(0, fin.maxGarrison - castle.garrisonTroops);
  if (room <= 0) {
    return { ok: false, message: `주둔 상한(${fin.maxGarrison.toLocaleString()}명)에 도달했습니다. 병영을 증축하세요.`, nextSave: save };
  }
  const qty = Math.min(Math.max(50, Math.round(amount)), room, activePool);
  const foodCost = Math.max(10, Math.round(qty * 0.1));
  if ((save.food ?? 0) < foodCost) {
    return { ok: false, message: `증원 수송 군량 ${foodCost}이(가) 부족합니다.`, nextSave: save };
  }
  castle.garrisonTroops += qty;
  const mil = save.nationalMilitary!;
  return {
    ok: true,
    message: `본성 현역군 ${qty.toLocaleString()}명 → ${castle.castleName} 증원 완료 (수송 군량 -${foodCost})`,
    nextSave: {
      ...save,
      food: Math.max(0, (save.food ?? 0) - foodCost),
      nationalMilitary: {
        ...mil,
        activeTroops: Math.max(0, mil.activeTroops - qty),
      },
      castleStates: castles,
    },
  };
}

export function autoAssignAllCastlesRolesOnSave(
  save: GameSaveState
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (conquered.length === 0) {
    return { ok: false, message: '장악한 성이 없습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(conquered, save.castleStates, save.day);
  const heroPool = Object.values(save.roster);
  if (heroPool.length === 0) {
    return { ok: false, message: '배속할 보유 장수가 없습니다.', nextSave: save };
  }
  const used = new Set<string>();
  let assignedCount = 0;

  // 핵심 직책(태수/도독/참모)부터 전 성 균등 배분 후 보조 직책 채우기
  const priorityRoles: CastleRoleId[] = [
    'GOVERNOR',
    'COMMANDER',
    'STRATEGIST',
    'QUARTERMASTER',
    'ENGINEER',
    'INSPECTOR',
  ];
  for (const pid of conquered) {
    castles[pid].roles = {};
  }
  for (const roleId of priorityRoles) {
    for (const pid of conquered) {
      const candidates = heroPool.filter((h) => !used.has(h.id));
      if (candidates.length === 0) break;
      candidates.sort(
        (a, b) =>
          evaluateCastleRoleEfficiency(roleId, b).pct -
          evaluateCastleRoleEfficiency(roleId, a).pct
      );
      const best = candidates[0];
      castles[pid].roles[roleId] = best.id;
      used.add(best.id);
      assignedCount += 1;
    }
  }

  return {
    ok: true,
    message: `전 장악 성(${conquered.length}성) 균등 최적 배속 완료! 총 ${assignedCount}석 임명`,
    nextSave: { ...save, castleStates: castles },
  };
}

export function performAllCastlesDutyOnSave(
  save: GameSaveState
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (conquered.length === 0) {
    return { ok: false, message: '장악한 성이 없습니다.', nextSave: save };
  }
  let curSave = save;
  let doneCount = 0;
  for (const pid of conquered) {
    const res = performCastleOfficerDutyOnSave(curSave, pid);
    if (res.ok) {
      curSave = res.nextSave;
      doneCount += 1;
    }
  }
  if (doneCount === 0) {
    return { ok: false, message: '집무 가능한 성이 없습니다 (이미 완료했거나 배속 장수가 없음).', nextSave: save };
  }
  return {
    ok: true,
    message: `전 성 일괄 성무 집무 완료! (${doneCount}개 성 배속 장수 육성·조공 수령)`,
    nextSave: curSave,
  };
}

export function runAllCastlesDefenseSimOnSave(
  save: GameSaveState
): { ok: boolean; message: string; wins: number; losses: number; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (conquered.length === 0) {
    return { ok: false, message: '장악한 성이 없습니다.', wins: 0, losses: 0, nextSave: save };
  }
  let curSave = save;
  let wins = 0;
  let losses = 0;
  for (const pid of conquered) {
    const res = runCastleDefenseSimulationOnSave(curSave, pid);
    if (res.ok && res.result) {
      curSave = res.nextSave;
      if (res.result.victory) wins += 1;
      else losses += 1;
    }
  }
  return {
    ok: wins + losses > 0,
    wins,
    losses,
    message: `전 성(${wins + losses}성) 일괄 방어전 시뮬 완료! ${wins}승 ${losses}패`,
    nextSave: curSave,
  };
}

/* ============================================================================
 * 6. 대규모 성채 확장 액션 (고유 명소 · 칙령 · 함정 · 사건/민원 · 위업 · 일괄 보수)
 * ============================================================================ */

export function upgradeCastleLandmarkOnSave(
  save: GameSaveState,
  provinceId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (!conquered.includes(provinceId)) {
    return { ok: false, message: '장악한 성의 고유 명소만 증축할 수 있습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(conquered, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (!castle) return { ok: false, message: '성채 정보를 찾을 수 없습니다.', nextSave: save };
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  const fin = evaluateCastleFinance(castle, prov, save.roster);
  const def = getCastleLandmark(provinceId);
  const curLv = castle.landmarkLevel ?? 0;
  if (curLv >= def.maxLv) {
    return { ok: false, message: `${def.name}이(가) 이미 최대 단계(Lv.${def.maxLv})입니다.`, nextSave: save };
  }
  const cost = getLandmarkUpgradeCost(provinceId, curLv, fin.engineerDiscountPct);
  if (
    save.gold < cost.gold ||
    save.wood < cost.wood ||
    save.iron < cost.iron ||
    save.stone < cost.stone
  ) {
    return {
      ok: false,
      message: `명소 증축 자원 부족: 은 ${cost.gold} · 목 ${cost.wood} · 철 ${cost.iron} · 석 ${cost.stone}`,
      nextSave: save,
    };
  }
  castle.landmarkLevel = curLv + 1;
  const nextRoster = { ...save.roster };
  const engId = castle.roles.ENGINEER;
  if (engId && nextRoster[engId] && !nextRoster[engId].isFallenInBattle) {
    const expGain = Math.round(55 * (1 + fin.heroExpMultPct / 100));
    nextRoster[engId] = growHeroForCastleRole(nextRoster[engId], 'ENGINEER', expGain).hero;
  }
  return {
    ok: true,
    message: `${castle.castleName} 고유 명소 [${def.name}] Lv.${castle.landmarkLevel} 완공! (${def.effectSummary})`,
    nextSave: {
      ...save,
      gold: save.gold - cost.gold,
      wood: save.wood - cost.wood,
      iron: save.iron - cost.iron,
      stone: save.stone - cost.stone,
      fame: (save.fame ?? 0) + 18,
      roster: nextRoster,
      castleStates: castles,
    },
  };
}

export function enactCastleDecreeOnSave(
  save: GameSaveState,
  provinceId: string,
  decreeId: CastleDecreeId
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (!conquered.includes(provinceId)) {
    return { ok: false, message: '장악한 성에서만 칙령을 반포할 수 있습니다.', nextSave: save };
  }
  const def = CASTLE_DECREES[decreeId];
  if (!def) return { ok: false, message: '알 수 없는 칙령입니다.', nextSave: save };
  const castles = normalizeCastleStates(conquered, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (!castle) return { ok: false, message: '성채 정보를 찾을 수 없습니다.', nextSave: save };
  if (castle.activeDecreeId === decreeId) {
    return { ok: false, message: `이미 [${def.name}] 칙령이 시행 중입니다.`, nextSave: save };
  }
  const goldCost = 40;
  if (save.gold < goldCost) {
    return { ok: false, message: `칙령 반포 비용(은화 ${goldCost})이 부족합니다.`, nextSave: save };
  }
  castle.activeDecreeId = decreeId;
  return {
    ok: true,
    message: `${castle.castleName}에 [${def.name}(${def.hanja})] 반포 완료! (${def.effectText})`,
    nextSave: {
      ...save,
      gold: save.gold - goldCost,
      castleStates: castles,
    },
  };
}

export function upgradeCastleTrapOnSave(
  save: GameSaveState,
  provinceId: string,
  trapId: CastleTrapId
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (!conquered.includes(provinceId)) {
    return { ok: false, message: '장악한 성에서만 함정을 설치·강화할 수 있습니다.', nextSave: save };
  }
  const def = CASTLE_TRAPS[trapId];
  if (!def) return { ok: false, message: '알 수 없는 함정입니다.', nextSave: save };
  const castles = normalizeCastleStates(conquered, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (!castle) return { ok: false, message: '성채 정보를 찾을 수 없습니다.', nextSave: save };
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  const fin = evaluateCastleFinance(castle, prov, save.roster);
  const traps = { ...(castle.unlockedTraps ?? {}) };
  const curLv = traps[trapId] ?? 0;
  if (curLv >= def.maxLv) {
    return { ok: false, message: `${def.name}이(가) 이미 최대 레벨(Lv.${def.maxLv})입니다.`, nextSave: save };
  }
  const cost = getTrapUpgradeCost(trapId, curLv, fin.engineerDiscountPct);
  if (
    save.gold < cost.gold ||
    save.wood < cost.wood ||
    save.iron < cost.iron ||
    save.stone < cost.stone
  ) {
    return {
      ok: false,
      message: `함정 강화 자원 부족: 은 ${cost.gold} · 목 ${cost.wood} · 철 ${cost.iron} · 석 ${cost.stone}`,
      nextSave: save,
    };
  }
  traps[trapId] = curLv + 1;
  castle.unlockedTraps = traps;
  const nextRoster = { ...save.roster };
  const engId = castle.roles.ENGINEER;
  if (engId && nextRoster[engId] && !nextRoster[engId].isFallenInBattle) {
    const expGain = Math.round(35 * (1 + fin.heroExpMultPct / 100));
    nextRoster[engId] = growHeroForCastleRole(nextRoster[engId], 'ENGINEER', expGain).hero;
  }
  return {
    ok: true,
    message: `${castle.castleName} 수성 함정 [${def.name}] Lv.${curLv + 1} 배치 완료! (기본 화력 +${def.baseDamage})`,
    nextSave: {
      ...save,
      gold: save.gold - cost.gold,
      wood: save.wood - cost.wood,
      iron: save.iron - cost.iron,
      stone: save.stone - cost.stone,
      roster: nextRoster,
      castleStates: castles,
    },
  };
}

export function rollCastleEventOnSave(
  save: GameSaveState,
  provinceId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (!conquered.includes(provinceId)) {
    return { ok: false, message: '장악한 성에서만 민원을 접수할 수 있습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(conquered, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (!castle) return { ok: false, message: '성채 정보를 찾을 수 없습니다.', nextSave: save };
  if (castle.pendingEvent) {
    const existing = CASTLE_EVENTS.find((e) => e.id === castle.pendingEvent?.eventId);
    return {
      ok: false,
      message: `이미 처리 대기 중인 민원 [${existing?.title ?? '성채 사건'}]이(가) 있습니다.`,
      nextSave: save,
    };
  }
  const idx = Math.floor(Math.random() * CASTLE_EVENTS.length);
  const picked = CASTLE_EVENTS[idx];
  castle.pendingEvent = { eventId: picked.id, triggeredDay: save.day };
  return {
    ok: true,
    message: `${castle.castleName} 신규 민원 접수: [${picked.title}] (${picked.category})`,
    nextSave: { ...save, castleStates: castles },
  };
}

export function resolveCastleEventOnSave(
  save: GameSaveState,
  provinceId: string,
  option: 'A' | 'B'
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (!conquered.includes(provinceId)) {
    return { ok: false, message: '장악한 성에서만 민원을 처리할 수 있습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(conquered, save.castleStates, save.day);
  const castle = castles[provinceId];
  if (!castle || !castle.pendingEvent) {
    return { ok: false, message: '처리할 민원·사건이 없습니다.', nextSave: save };
  }
  const def = CASTLE_EVENTS.find((e) => e.id === castle.pendingEvent?.eventId);
  if (!def) {
    castle.pendingEvent = null;
    return { ok: false, message: '사건 정보를 찾을 수 없어 초기화했습니다.', nextSave: { ...save, castleStates: castles } };
  }
  const choice = option === 'A' ? def.optionA : def.optionB;
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  const fin = evaluateCastleFinance(castle, prov, save.roster);

  const nextGold = save.gold + (choice.goldDelta ?? 0);
  const nextFood = (save.food ?? 0) + (choice.foodDelta ?? 0);
  const nextWood = save.wood + (choice.woodDelta ?? 0);
  const nextIron = save.iron + (choice.ironDelta ?? 0);
  const nextStone = save.stone + (choice.stoneDelta ?? 0);

  if (nextGold < 0 || nextFood < 0 || nextWood < 0 || nextIron < 0 || nextStone < 0) {
    return {
      ok: false,
      message: `선택지 [${choice.label}] 실행에 필요한 자원이 부족합니다. (${choice.effectText})`,
      nextSave: save,
    };
  }

  castle.morale = Math.max(20, Math.min(100, castle.morale + (choice.moraleDelta ?? 0)));
  castle.trainingLevel = Math.max(0, Math.min(100, castle.trainingLevel + (choice.trainingDelta ?? 0)));
  castle.wallIntegrity = Math.max(15, Math.min(100, castle.wallIntegrity + (choice.wallDelta ?? 0)));
  castle.garrisonTroops = Math.max(
    50,
    Math.min(fin.maxGarrison, castle.garrisonTroops + (choice.troopsDelta ?? 0))
  );
  castle.pendingEvent = null;
  castle.eventsResolvedCount = (castle.eventsResolvedCount ?? 0) + 1;

  const nextRoster = { ...save.roster };
  if (choice.heroExpGain && choice.heroExpGain > 0) {
    const expGain = Math.round(choice.heroExpGain * (1 + fin.heroExpMultPct / 100));
    for (const rId of CASTLE_ROLE_ORDER) {
      const hId = castle.roles[rId];
      if (!hId || !nextRoster[hId] || nextRoster[hId].isFallenInBattle) continue;
      nextRoster[hId] = growHeroForCastleRole(nextRoster[hId], rId, expGain).hero;
    }
  }

  return {
    ok: true,
    message: `[${def.title}] → '${choice.label}' 결정 완료! (${choice.effectText})`,
    nextSave: {
      ...save,
      gold: nextGold,
      food: nextFood,
      wood: nextWood,
      iron: nextIron,
      stone: nextStone,
      fame: Math.max(0, (save.fame ?? 0) + (choice.fameDelta ?? 0)),
      roster: nextRoster,
      castleStates: castles,
    },
  };
}

export function claimCastleMilestoneOnSave(
  save: GameSaveState,
  milestoneId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const claimed = save.claimedCastleMilestoneIds ?? [];
  if (claimed.includes(milestoneId)) {
    return { ok: false, message: '이미 수령한 도독부 위업 보상입니다.', nextSave: save };
  }
  const def = CASTLE_MILESTONES.find((m) => m.id === milestoneId);
  if (!def) {
    return { ok: false, message: '위업 정보를 찾을 수 없습니다.', nextSave: save };
  }
  const castles = normalizeCastleStates(save.conqueredProvinceIds, save.castleStates, save.day);
  const status = def.check(save, castles);
  if (!status.done) {
    return { ok: false, message: `아직 달성하지 못했습니다 (${status.progress}).`, nextSave: save };
  }
  return {
    ok: true,
    message: `위업 [${def.title}] 보상 수령! (은+${def.rewardGold} · 량+${def.rewardFood} · 목+${def.rewardWood} · 철+${def.rewardIron} · 석+${def.rewardStone} · 위명+${def.rewardFame})`,
    nextSave: {
      ...save,
      gold: save.gold + def.rewardGold,
      food: (save.food ?? 0) + def.rewardFood,
      wood: save.wood + def.rewardWood,
      iron: save.iron + def.rewardIron,
      stone: save.stone + def.rewardStone,
      fame: (save.fame ?? 0) + def.rewardFame,
      claimedCastleMilestoneIds: [...claimed, milestoneId],
    },
  };
}

export function repairAllCastlesWallOnSave(
  save: GameSaveState
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (conquered.length === 0) {
    return { ok: false, message: '장악한 성이 없습니다.', nextSave: save };
  }
  let curSave = save;
  let repaired = 0;
  for (const pid of conquered) {
    const res = repairCastleWallOnSave(curSave, pid);
    if (res.ok) {
      curSave = res.nextSave;
      repaired += 1;
    }
  }
  if (repaired === 0) {
    return { ok: false, message: '보수가 필요한 성벽이 없거나 자원이 부족합니다.', nextSave: save };
  }
  return {
    ok: true,
    message: `전 성 일괄 성벽 보수 완료! (${repaired}개 성 내구 100% 복원)`,
    nextSave: curSave,
  };
}

