import { ENEMY_TEMPLATES } from './gameData';
import {
  HeroStatShopKey,
  MissionDef,
  MissionDifficulty,
  RpgTraitId,
  TerrainType,
  TrainingBattlefieldBuffId,
  TrainingSupplyId,
  WeatherType,
} from '../types/game';

export interface TrainingSupplyDef {
  id: TrainingSupplyId;
  name: string;
  hanja: string;
  subtitle: string;
  description: string;
  goldCost: number;
  tokenCost: number;
  imageUrl: string;
  atkPct: number;
  magPct: number;
  defPct: number;
  critBonus: number;
  evadeBonus: number;
  magDefBonus: number;
  dmgRedBonus: number;
  stunAccBonus: number;
  stunResBonus: number;
  tokenYieldBonusPct: number;
  startSpBonus?: number;
}

export const TRAINING_SUPPLIES: Record<TrainingSupplyId, TrainingSupplyDef> = {
  SUP_WAR_RATIONS: {
    id: 'SUP_WAR_RATIONS',
    name: '연무 특식 군량',
    hanja: '軍糧',
    subtitle: '공격 · 방어 균형 보급품',
    description: '연무장 출정 시 전 아군 물리/책략 공격 +12% · 방어 +12% · 개전 기력 +15를 부여합니다.',
    goldCost: 220,
    tokenCost: 0,
    imageUrl: '/src/assets/images/item_supply_wine_1795745304200.jpg',
    atkPct: 12,
    magPct: 12,
    defPct: 12,
    critBonus: 0,
    evadeBonus: 0,
    magDefBonus: 0,
    dmgRedBonus: 0,
    stunAccBonus: 0,
    stunResBonus: 0,
    tokenYieldBonusPct: 0,
    startSpBonus: 15,
  },
  SUP_ELIXIR_FOCUS: {
    id: 'SUP_ELIXIR_FOCUS',
    name: '집중 결투 비약',
    hanja: '秘藥',
    subtitle: '치명 · 회피 · 스턴적중 특화',
    description: '연무장 및 토벌 출정 시 전 아군 치명타 +10% · 회피 +8% · 스턴 적중 +14%를 부여합니다.',
    goldCost: 340,
    tokenCost: 10,
    imageUrl: '/src/assets/images/item_supply_stone_1795745304241.jpg',
    atkPct: 6,
    magPct: 6,
    defPct: 0,
    critBonus: 10,
    evadeBonus: 8,
    magDefBonus: 0,
    dmgRedBonus: 0,
    stunAccBonus: 14,
    stunResBonus: 0,
    tokenYieldBonusPct: 0,
  },
  SUP_WARD_TALISMAN: {
    id: 'SUP_WARD_TALISMAN',
    name: '호신 철벽 부적',
    hanja: '護符',
    subtitle: '마방 · 피해 리덕션 · 스턴저항',
    description: '전 아군 마법방어 +25 · 피해 리덕션 +10% · 스턴 저항 +18%를 부여해 보스 제압을 돕습니다.',
    goldCost: 360,
    tokenCost: 10,
    imageUrl: '/src/assets/images/item_supply_scroll_1795745303079.jpg',
    atkPct: 0,
    magPct: 0,
    defPct: 10,
    critBonus: 0,
    evadeBonus: 0,
    magDefBonus: 25,
    dmgRedBonus: 10,
    stunAccBonus: 0,
    stunResBonus: 18,
    tokenYieldBonusPct: 0,
  },
  SUP_TACTICAL_SCROLL: {
    id: 'SUP_TACTICAL_SCROLL',
    name: '연무 훈령 전서',
    hanja: '訓令',
    subtitle: '연무 증표 추가 획득 보급',
    description: '연무장 전장 승리 시 획득하는 [연무 증표]가 +40% 증가하며 전군 공방 +8%가 적용됩니다.',
    goldCost: 420,
    tokenCost: 0,
    imageUrl: '/src/assets/images/item_supply_book_1795745304529.jpg',
    atkPct: 8,
    magPct: 8,
    defPct: 8,
    critBonus: 4,
    evadeBonus: 0,
    magDefBonus: 0,
    dmgRedBonus: 0,
    stunAccBonus: 0,
    stunResBonus: 0,
    tokenYieldBonusPct: 40,
  },
};

export const TRAINING_SUPPLY_ORDER: TrainingSupplyId[] = [
  'SUP_WAR_RATIONS',
  'SUP_ELIXIR_FOCUS',
  'SUP_WARD_TALISMAN',
  'SUP_TACTICAL_SCROLL',
];

export interface TrainingBattlefieldBuffDef {
  id: TrainingBattlefieldBuffId;
  name: string;
  hanja: string;
  accentColor: string;
  summary: string;
  atkPct: number;
  magPct: number;
  defPct: number;
  critBonus: number;
  critDmgBonus: number;
  evadeBonus: number;
  magDefBonus: number;
  dmgRedBonus: number;
  stunAccBonus: number;
  stunResBonus: number;
  moveBonus: number;
  startSpBonus: number;
}

export const TRAINING_BATTLEFIELD_BUFFS: Record<
  TrainingBattlefieldBuffId,
  TrainingBattlefieldBuffDef
> = {
  BUFF_BLITZ_VANGUARD: {
    id: 'BUFF_BLITZ_VANGUARD',
    name: '선봉 질풍 기세',
    hanja: '疾風',
    accentColor: '#60A5FA',
    summary: '아군 이동 +1 · 회피 +12% · 물리 공격 +18% · 치명타 +10%',
    atkPct: 18,
    magPct: 0,
    defPct: 0,
    critBonus: 10,
    critDmgBonus: 15,
    evadeBonus: 12,
    magDefBonus: 0,
    dmgRedBonus: 0,
    stunAccBonus: 8,
    stunResBonus: 0,
    moveBonus: 1,
    startSpBonus: 15,
  },
  BUFF_ARCANE_CONDUIT: {
    id: 'BUFF_ARCANE_CONDUIT',
    name: '팔진 성좌 공명',
    hanja: '星陣',
    accentColor: '#C084FC',
    summary: '아군 책략 +24% · 마법 방어 +30 · 스턴 저항 +15% · 개전 SP +30',
    atkPct: 6,
    magPct: 24,
    defPct: 6,
    critBonus: 8,
    critDmgBonus: 12,
    evadeBonus: 0,
    magDefBonus: 30,
    dmgRedBonus: 6,
    stunAccBonus: 10,
    stunResBonus: 15,
    moveBonus: 0,
    startSpBonus: 30,
  },
  BUFF_IRON_CITADEL: {
    id: 'BUFF_IRON_CITADEL',
    name: '철벽 반격 수성진',
    hanja: '鐵壁',
    accentColor: '#34D399',
    summary: '아군 방어 +24% · 피해 리덕션 +14% · 스턴 저항 +25% · 마방 +20',
    atkPct: 8,
    magPct: 8,
    defPct: 24,
    critBonus: 4,
    critDmgBonus: 0,
    evadeBonus: 4,
    magDefBonus: 20,
    dmgRedBonus: 14,
    stunAccBonus: 0,
    stunResBonus: 25,
    moveBonus: 0,
    startSpBonus: 20,
  },
  BUFF_THUNDER_STRIKE: {
    id: 'BUFF_THUNDER_STRIKE',
    name: '패왕 뇌전 강림',
    hanja: '雷電',
    accentColor: '#F59E0B',
    summary: '치명타 +14% · 치명타 피해 +30% · 스턴 적중 +22% · 공/책 +16%',
    atkPct: 16,
    magPct: 16,
    defPct: 10,
    critBonus: 14,
    critDmgBonus: 30,
    evadeBonus: 6,
    magDefBonus: 15,
    dmgRedBonus: 6,
    stunAccBonus: 22,
    stunResBonus: 10,
    moveBonus: 0,
    startSpBonus: 25,
  },
};

export interface TrainingBattlefieldDef {
  id: string;
  name: string;
  subtitle: string;
  difficulty: MissionDifficulty;
  recommendedLv: number;
  buffId: TrainingBattlefieldBuffId;
  imageUrl: string;
  weather: WeatherType;
  terrainFocus: TerrainType;
  bossId: string;
  escortIds: string[];
  tokenReward: number;
  goldReward: number;
  description: string;
}

export const TRAINING_BATTLEFIELDS: TrainingBattlefieldDef[] = [
  {
    id: 'tb_baekma_blitz',
    name: '백마 질풍 교련장',
    subtitle: '기동·회피·치명타 연마 전장',
    difficulty: 2,
    recommendedLv: 4,
    buffId: 'BUFF_BLITZ_VANGUARD',
    imageUrl: '/src/assets/images/hero_gongsunzan_1795924985127.jpg',
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    bossId: 'en_yanliang',
    escortIds: ['en_wenchou', 'en_huaxiong'],
    tokenReward: 26,
    goldReward: 420,
    description: '기존 장수 육성 무대에서 백마의종 기동 교리를 시험합니다. 회피와 선제 돌격으로 적을 제압하세요.',
  },
  {
    id: 'tb_bagua_arcane',
    name: '팔진 성좌 책략장',
    subtitle: '책략·마법방어·상태저항 연마 전장',
    difficulty: 4,
    recommendedLv: 8,
    buffId: 'BUFF_ARCANE_CONDUIT',
    imageUrl: '/src/assets/images/hero_zhugeliang_1795924982789.jpg',
    weather: 'FOG',
    terrainFocus: 'FOREST',
    bossId: 'en_guojia',
    escortIds: ['en_pangtong', 'en_caoren', 'en_zhangjiao'],
    tokenReward: 42,
    goldReward: 680,
    description: '안개 낀 숲의 팔진 진법 위에서 적 책사들의 화공과 상태이상을 마법방어로 받아내며 승리하세요.',
  },
  {
    id: 'tb_iron_bastion',
    name: '현무 철옹 수성장',
    subtitle: '방어·피해 리덕션·스턴저항 연마 전장',
    difficulty: 5,
    recommendedLv: 11,
    buffId: 'BUFF_IRON_CITADEL',
    imageUrl: '/src/assets/images/hero_zhaoyun_1795863800090.jpg',
    weather: 'RAIN',
    terrainFocus: 'FORTRESS',
    bossId: 'en_xuchu',
    escortIds: ['en_dianwei', 'en_caoren', 'en_gaoshun'],
    tokenReward: 62,
    goldReward: 950,
    description: '요새 성곽 위에서 맹장 허저와 전위의 강타·스턴 연계를 피해 리덕션과 스턴 저항으로 버텨 격파하세요.',
  },
  {
    id: 'tb_hegemon_thunder',
    name: '무쌍 패왕 극한 연무장',
    subtitle: '전 RPG 특성 종합 실전 전장',
    difficulty: 7,
    recommendedLv: 15,
    buffId: 'BUFF_THUNDER_STRIKE',
    imageUrl: '/src/assets/images/hero_lubu_1795924983978.jpg',
    weather: 'CLEAR',
    terrainFocus: 'MOUNTAIN',
    bossId: 'en_xiangyu',
    escortIds: ['en_baiqi', 'en_hanxin', 'en_limu', 'en_huoqubing'],
    tokenReward: 95,
    goldReward: 1500,
    description: '고대 명장 항우·백기·한신이 총출동하는 최상급 연무전입니다. 패배 시에도 전력이 남지 않는 순수 실전입니다.',
  },
];

export function buildTrainingBattlefieldMission(
  fieldId: string,
  avgPartyLv = 5
): MissionDef {
  const def =
    TRAINING_BATTLEFIELDS.find((b) => b.id === fieldId) ?? TRAINING_BATTLEFIELDS[0];
  const buff = TRAINING_BATTLEFIELD_BUFFS[def.buffId];
  const targetLv = Math.max(def.recommendedLv, Math.min(22, Math.round(avgPartyLv)));
  const bossTpl = ENEMY_TEMPLATES[def.bossId] ?? Object.values(ENEMY_TEMPLATES)[0];

  const coords = [
    { x: 6, y: 2 },
    { x: 6, y: 1 },
    { x: 6, y: 3 },
    { x: 7, y: 1 },
    { x: 7, y: 3 },
  ];

  const enemies: MissionDef['enemies'] = [
    {
      enemyTemplateId: bossTpl.id,
      name: `${bossTpl.name} [연무 교관]`,
      title: bossTpl.title,
      era: bossTpl.era,
      troopClass: bossTpl.defaultClass,
      roleTag: '총수',
      element: bossTpl.element,
      level: targetLv + 2,
      isBoss: true,
      equippedSkillIds: bossTpl.equippedSkillIds,
      skillGradeLevel: Math.min(8, Math.max(2, def.difficulty)),
      bossSkillMechanicId:
        def.difficulty >= 7
          ? 'THUNDER_JUDGMENT'
          : def.difficulty >= 5
          ? 'HEGEMON_BARRIER'
          : undefined,
      x: coords[0].x,
      y: coords[0].y,
    },
    ...def.escortIds.slice(0, 4).map((eid, idx) => {
      const tpl = ENEMY_TEMPLATES[eid] ?? bossTpl;
      return {
        enemyTemplateId: tpl.id,
        name: tpl.name,
        title: tpl.title,
        era: tpl.era,
        troopClass: tpl.defaultClass,
        roleTag: (idx % 2 === 0 ? '선봉' : '책사') as '선봉' | '책사',
        element: tpl.element,
        level: targetLv,
        isBoss: false,
        equippedSkillIds: tpl.equippedSkillIds.slice(0, 2),
        skillGradeLevel: Math.min(6, Math.max(1, def.difficulty - 1)),
        x: coords[idx + 1].x,
        y: coords[idx + 1].y,
      };
    }),
  ];

  const tiles: TerrainType[][] = Array.from({ length: 5 }, (_, y) =>
    Array.from({ length: 8 }, (_, x) => {
      if (def.terrainFocus === 'FORTRESS' && (x === 2 || x === 5) && (y === 1 || y === 3)) {
        return 'FORTRESS';
      }
      if (def.terrainFocus === 'FOREST' && (x + y) % 3 === 0) return 'FOREST';
      if (def.terrainFocus === 'MOUNTAIN' && (x === 3 || x === 4) && y % 2 === 0) return 'MOUNTAIN';
      return 'PLAIN';
    })
  );

  return {
    id: `training_${def.id}`,
    title: `[연무전] ${def.name}`,
    region: `연무장 특설 전장 · ${buff.name}`,
    category: 'STANDARD',
    type: 'SKIRMISH',
    difficulty: def.difficulty,
    recommendedLevel: def.recommendedLv,
    weather: def.weather,
    terrainFocus: def.terrainFocus,
    isTrainingBattlefield: true,
    trainingBattlefieldId: def.id,
    trainingBattlefieldBuffId: def.buffId,
    trainingTokenReward: def.tokenReward,
    enemyFormationId: def.difficulty >= 6 ? 'IRON_BUCKET' : def.difficulty >= 4 ? 'BAGUA' : 'CRANE',
    tacticalDoctrine: `${buff.name} (${buff.hanja})`,
    tacticalDoctrineDesc: buff.summary,
    bonusDropHint: `전용 재화 [연무 증표] +${def.tokenReward} 확정 드롭`,
    description: `${def.description} (전장 버프: ${buff.summary})`,
    rewardsPreview: {
      gold: def.goldReward,
      fame: 20 + def.difficulty * 12,
      stones: Math.max(1, Math.floor(def.difficulty / 2)),
      wood: 20 + def.difficulty * 10,
      iron: 20 + def.difficulty * 10,
      stoneMat: 15 + def.difficulty * 8,
      exp: 0,
      lootTier: def.difficulty >= 6 ? 'LEGENDARY' : def.difficulty >= 4 ? 'EPIC' : 'RARE',
    },
    enemies,
    tiles,
  };
}

export interface RpgTraitDef {
  id: RpgTraitId;
  name: string;
  hanja: string;
  category: 'OFFENSE' | 'DEFENSE' | 'CONTROL';
  maxLevel: number;
  perLevelBonus: number;
  unitSuffix: string;
  baseTokenCost: number;
  stepTokenCost: number;
  description: string;
}

export const RPG_TRAIT_DEFS: RpgTraitDef[] = [
  {
    id: 'EVADE',
    name: '신법 회피',
    hanja: '閃避',
    category: 'DEFENSE',
    maxLevel: 15,
    perLevelBonus: 1.5,
    unitSuffix: '%',
    baseTokenCost: 18,
    stepTokenCost: 10,
    description: '전 아군 회피율을 올려 적의 공격을 빗겨내게 합니다. (연무 증표 전용)',
  },
  {
    id: 'CRIT_RATE',
    name: '치명타 급소',
    hanja: '致命',
    category: 'OFFENSE',
    maxLevel: 15,
    perLevelBonus: 1.5,
    unitSuffix: '%',
    baseTokenCost: 20,
    stepTokenCost: 12,
    description: '전 아군 치명타 발동 확률을 영구 상승시킵니다. (연무 증표 전용)',
  },
  {
    id: 'CRIT_DMG',
    name: '치명타 피해',
    hanja: '暴傷',
    category: 'OFFENSE',
    maxLevel: 15,
    perLevelBonus: 4,
    unitSuffix: '%',
    baseTokenCost: 22,
    stepTokenCost: 12,
    description: '치명타 적중 시 추가 피해 배율을 영구 증가시킵니다. (연무 증표 전용)',
  },
  {
    id: 'MAG_DEF',
    name: '마법 방어력',
    hanja: '魔防',
    category: 'DEFENSE',
    maxLevel: 20,
    perLevelBonus: 12,
    unitSuffix: '',
    baseTokenCost: 16,
    stepTokenCost: 9,
    description: '적 책사 및 패왕 화공·뇌격 계략 피해를 직접 경감합니다. (연무 증표 전용)',
  },
  {
    id: 'DMG_REDUCTION',
    name: '피해 리덕션',
    hanja: '減傷',
    category: 'DEFENSE',
    maxLevel: 15,
    perLevelBonus: 1.4,
    unitSuffix: '%',
    baseTokenCost: 24,
    stepTokenCost: 14,
    description: '물리·책략 구분 없이 최종 피격 피해를 % 단위로 감소시킵니다. (연무 증표 전용)',
  },
  {
    id: 'STUN_ACCURACY',
    name: '스턴 적중',
    hanja: '震擊',
    category: 'CONTROL',
    maxLevel: 15,
    perLevelBonus: 2.5,
    unitSuffix: '%',
    baseTokenCost: 20,
    stepTokenCost: 11,
    description: '기절·혼란 등 행동불능 제어 효과의 성공률을 상승시킵니다. (연무 증표 전용)',
  },
  {
    id: 'STUN_RESIST',
    name: '스턴 저항',
    hanja: '抗暈',
    category: 'CONTROL',
    maxLevel: 15,
    perLevelBonus: 3,
    unitSuffix: '%',
    baseTokenCost: 18,
    stepTokenCost: 10,
    description: '적의 기절·혼란 상태이상 시도를 높은 확률로 무효화합니다. (연무 증표 전용)',
  },
  {
    id: 'LIFE_STEAL',
    name: '전투 흡혈',
    hanja: '吸血',
    category: 'OFFENSE',
    maxLevel: 12,
    perLevelBonus: 1.0,
    unitSuffix: '%',
    baseTokenCost: 25,
    stepTokenCost: 14,
    description: '공격 및 스킬 적중 시 피해량 일부만큼 아군 병력을 회복합니다. (연무 증표 전용)',
  },
];

export function getRpgTraitUpgradeCost(traitId: RpgTraitId, currentLv: number): number | null {
  const def = RPG_TRAIT_DEFS.find((t) => t.id === traitId);
  if (!def || currentLv >= def.maxLevel) return null;
  return def.baseTokenCost + currentLv * def.stepTokenCost;
}

export function getArmyRpgTraitTotals(
  levels?: Partial<Record<RpgTraitId, number>>
): {
  evadePct: number;
  critRatePct: number;
  critDmgPct: number;
  magDef: number;
  dmgReductionPct: number;
  stunAccuracyPct: number;
  stunResistPct: number;
  lifeStealPct: number;
} {
  const lv = (id: RpgTraitId) => Math.max(0, levels?.[id] ?? 0);
  return {
    evadePct: Math.round(lv('EVADE') * 1.5 * 10) / 10,
    critRatePct: Math.round(lv('CRIT_RATE') * 1.5 * 10) / 10,
    critDmgPct: lv('CRIT_DMG') * 4,
    magDef: lv('MAG_DEF') * 12,
    dmgReductionPct: Math.round(lv('DMG_REDUCTION') * 1.4 * 10) / 10,
    stunAccuracyPct: Math.round(lv('STUN_ACCURACY') * 2.5 * 10) / 10,
    stunResistPct: lv('STUN_RESIST') * 3,
    lifeStealPct: lv('LIFE_STEAL') * 1,
  };
}

export interface HeroStatShopItemDef {
  key: HeroStatShopKey;
  name: string;
  hanja: string;
  perLevelLabel: string;
  perLevelAmount: number;
  maxLevel: number;
  goldCostBase: number;
  fameCostBase: number;
  description: string;
}

export const HERO_STAT_SHOP_ITEMS: HeroStatShopItemDef[] = [
  {
    key: 'STR',
    name: '무력 비전 교범',
    hanja: '武力',
    perLevelLabel: '전 장수 무력 +2',
    perLevelAmount: 2,
    maxLevel: 20,
    goldCostBase: 480,
    fameCostBase: 25,
    description: '구매 즉시 아군 모든 장수의 기본 무력이 영구히 증가합니다.',
  },
  {
    key: 'INT',
    name: '지력 천문 병서',
    hanja: '智力',
    perLevelLabel: '전 장수 지력 +2',
    perLevelAmount: 2,
    maxLevel: 20,
    goldCostBase: 480,
    fameCostBase: 25,
    description: '구매 즉시 아군 모든 장수의 기본 지력이 영구히 증가합니다.',
  },
  {
    key: 'LDR',
    name: '통솔 군령 제요',
    hanja: '統率',
    perLevelLabel: '전 장수 통솔 +2',
    perLevelAmount: 2,
    maxLevel: 20,
    goldCostBase: 480,
    fameCostBase: 25,
    description: '구매 즉시 아군 모든 장수의 기본 통솔이 영구히 증가합니다.',
  },
  {
    key: 'AGI',
    name: '민첩 보법 수련서',
    hanja: '敏捷',
    perLevelLabel: '전 장수 민첩 +2',
    perLevelAmount: 2,
    maxLevel: 20,
    goldCostBase: 480,
    fameCostBase: 25,
    description: '구매 즉시 아군 모든 장수의 기본 민첩이 영구히 증가합니다.',
  },
  {
    key: 'HP',
    name: '강건 군량 정제환',
    hanja: '兵力',
    perLevelLabel: '전 장수 최대 병력 +45',
    perLevelAmount: 45,
    maxLevel: 25,
    goldCostBase: 420,
    fameCostBase: 20,
    description: '구매 즉시 아군 모든 장수의 최대 병력(HP)이 영구 상승합니다.',
  },
  {
    key: 'ATK',
    name: '파갑 벼림 숫돌',
    hanja: '攻擊',
    perLevelLabel: '전 장수 물리 공격 +16',
    perLevelAmount: 16,
    maxLevel: 25,
    goldCostBase: 460,
    fameCostBase: 22,
    description: '구매 즉시 아군 모든 장수의 물리 공격력이 영구 상승합니다.',
  },
  {
    key: 'MAG',
    name: '비책 현현 인장',
    hanja: '策略',
    perLevelLabel: '전 장수 책략 위력 +16',
    perLevelAmount: 16,
    maxLevel: 25,
    goldCostBase: 460,
    fameCostBase: 22,
    description: '구매 즉시 아군 모든 장수의 책략 위력이 영구 상승합니다.',
  },
  {
    key: 'DEF',
    name: '철갑 보강 인장',
    hanja: '防禦',
    perLevelLabel: '전 장수 물리 방어 +14',
    perLevelAmount: 14,
    maxLevel: 25,
    goldCostBase: 440,
    fameCostBase: 20,
    description: '구매 즉시 아군 모든 장수의 물리 방어력이 영구 상승합니다.',
  },
];

export function getHeroStatShopCost(
  key: HeroStatShopKey,
  currentLv: number
): { gold: number; fame: number } | null {
  const def = HERO_STAT_SHOP_ITEMS.find((i) => i.key === key);
  if (!def || currentLv >= def.maxLevel) return null;
  return {
    gold: Math.round(def.goldCostBase * (1 + currentLv * 0.22)),
    fame: Math.round(def.fameCostBase * (1 + currentLv * 0.18)),
  };
}
