import type {
  CastleDecreeId,
  CastleManagementState,
  CastleTrapId,
  GameSaveState,
} from '../../types/game';

/* ============================================================================
 * 1. 12주 성채 고유 명소 · 특화 랜드마크 (12종)
 * ============================================================================ */
export interface CastleLandmarkDef {
  provinceId: string;
  name: string;
  hanja: string;
  description: string;
  maxLv: number;
  baseGold: number;
  baseWood: number;
  baseIron: number;
  baseStone: number;
  bonusesPerLv: {
    defenseFlat?: number;
    attackFlat?: number;
    taxGold?: number;
    foodYield?: number;
    woodYield?: number;
    ironYield?: number;
    moraleBonus?: number;
    heroExpPct?: number;
    lootProtectPct?: number;
    trapDmgPct?: number;
  };
  effectSummary: string;
}

export const CASTLE_LANDMARKS: Record<string, CastleLandmarkDef> = {
  youzhou: {
    provinceId: 'youzhou',
    name: '유주마장',
    hanja: '幽州馬場',
    description: '북방 명마를 길러 기병 방어와 기동 반격을 강화하는 유주 명소입니다.',
    maxLv: 5,
    baseGold: 220,
    baseWood: 16,
    baseIron: 12,
    baseStone: 10,
    bonusesPerLv: { attackFlat: 110, defenseFlat: 75, moraleBonus: 2 },
    effectSummary: 'Lv당 공격 +110 · 방어 +75 · 일일 사기 +2',
  },
  jizhou: {
    provinceId: 'jizhou',
    name: '동작대',
    hanja: '銅雀臺',
    description: '하북의 위엄을 드러내는 거대 누각으로 세수와 장수 명망을 크게 끌어올립니다.',
    maxLv: 5,
    baseGold: 280,
    baseWood: 22,
    baseIron: 10,
    baseStone: 18,
    bonusesPerLv: { taxGold: 55, heroExpPct: 8, moraleBonus: 2 },
    effectSummary: 'Lv당 세수 +55은 · 장수 성무EXP +8% · 사기 +2',
  },
  qingzhou: {
    provinceId: 'qingzhou',
    name: '염철관',
    hanja: '鹽鐵官',
    description: '동해 소금과 철강 전매를 총괄하여 재정과 철광 산출을 안정화합니다.',
    maxLv: 5,
    baseGold: 240,
    baseWood: 14,
    baseIron: 16,
    baseStone: 12,
    bonusesPerLv: { taxGold: 62, ironYield: 3 },
    effectSummary: 'Lv당 세수 +62은 · 철광 생산 +3/일',
  },
  yanzhou: {
    provinceId: 'yanzhou',
    name: '중원교두보',
    hanja: '中原橋頭堡',
    description: '사방에서 몰려오는 공세를 꺾는 이중 보루와 함정 연계 망루입니다.',
    maxLv: 5,
    baseGold: 250,
    baseWood: 18,
    baseIron: 14,
    baseStone: 18,
    bonusesPerLv: { defenseFlat: 130, trapDmgPct: 12 },
    effectSummary: 'Lv당 방어 +130 · 함정 화력 +12%',
  },
  xuzhou: {
    provinceId: 'xuzhou',
    name: '수문방벽',
    hanja: '水門防壁',
    description: '강물의 수위를 제어해 적 공성대를 저지하고 목재와 군량을 보전합니다.',
    maxLv: 5,
    baseGold: 240,
    baseWood: 22,
    baseIron: 8,
    baseStone: 16,
    bonusesPerLv: { defenseFlat: 115, woodYield: 4, foodYield: 18 },
    effectSummary: 'Lv당 방어 +115 · 목재 +4 · 군량 +18/일',
  },
  yuzhou: {
    provinceId: 'yuzhou',
    name: '승상부별관',
    hanja: '丞相府別館',
    description: '천자의 조서를 받들어 행정 효율과 배속 장수 육성 속도를 극대화합니다.',
    maxLv: 5,
    baseGold: 300,
    baseWood: 18,
    baseIron: 10,
    baseStone: 16,
    bonusesPerLv: { taxGold: 70, heroExpPct: 12 },
    effectSummary: 'Lv당 세수 +70은 · 장수 성무EXP +12%',
  },
  sili: {
    provinceId: 'sili',
    name: '천자태극단',
    hanja: '天子太極壇',
    description: '황도 낙양의 상징 제단으로 전 방면에서 압도적인 국위와 수성력을 발휘합니다.',
    maxLv: 5,
    baseGold: 360,
    baseWood: 24,
    baseIron: 18,
    baseStone: 26,
    bonusesPerLv: { defenseFlat: 140, attackFlat: 120, taxGold: 85, moraleBonus: 3 },
    effectSummary: 'Lv당 방어 +140 · 공격 +120 · 세수 +85은 · 사기 +3',
  },
  yongzhou: {
    provinceId: 'yongzhou',
    name: '관중철문',
    hanja: '關中鐵門',
    description: '함곡관·동관의 기세를 잇는 철갑 성문으로 방어력과 함정 위력을 높입니다.',
    maxLv: 5,
    baseGold: 310,
    baseWood: 16,
    baseIron: 24,
    baseStone: 24,
    bonusesPerLv: { defenseFlat: 175, lootProtectPct: 4 },
    effectSummary: 'Lv당 방어 +175 · 약탈 보호 +4%',
  },
  jingzhou: {
    provinceId: 'jingzhou',
    name: '한수수채',
    hanja: '漢水水寨',
    description: '형주 수륙 교통을 장악하여 군량 비축과 선제 타워 화력을 끌어올립니다.',
    maxLv: 5,
    baseGold: 270,
    baseWood: 24,
    baseIron: 12,
    baseStone: 12,
    bonusesPerLv: { foodYield: 36, attackFlat: 95, defenseFlat: 80 },
    effectSummary: 'Lv당 군량 +36 · 공격 +95 · 방어 +80',
  },
  yangzhou: {
    provinceId: 'yangzhou',
    name: '석두성수군',
    hanja: '石頭城水軍',
    description: '강동 험지에 세워진 요새와 조선소로 상업 세수와 수성 화력이 뛰어납니다.',
    maxLv: 5,
    baseGold: 290,
    baseWood: 24,
    baseIron: 16,
    baseStone: 14,
    bonusesPerLv: { attackFlat: 130, taxGold: 60, trapDmgPct: 8 },
    effectSummary: 'Lv당 공격 +130 · 세수 +60은 · 함정 +8%',
  },
  yizhou: {
    provinceId: 'yizhou',
    name: '도강언수리',
    hanja: '都江堰水利',
    description: '천부지국의 수리 시설을 정비하여 폭발적인 군량과 재정을 공급합니다.',
    maxLv: 5,
    baseGold: 280,
    baseWood: 20,
    baseIron: 10,
    baseStone: 22,
    bonusesPerLv: { foodYield: 48, taxGold: 50, lootProtectPct: 3 },
    effectSummary: 'Lv당 군량 +48 · 세수 +50은 · 약탈 보호 +3%',
  },
  jiaozhou: {
    provinceId: 'jiaozhou',
    name: '남해무역관',
    hanja: '南海貿易館',
    description: '남방 해상 무역을 중개하여 막대한 은화와 희귀 목재·철광을 거두어들입니다.',
    maxLv: 5,
    baseGold: 260,
    baseWood: 18,
    baseIron: 14,
    baseStone: 10,
    bonusesPerLv: { taxGold: 78, woodYield: 3, ironYield: 2 },
    effectSummary: 'Lv당 세수 +78은 · 목재 +3 · 철광 +2/일',
  },
};

export function getCastleLandmark(provinceId: string): CastleLandmarkDef {
  return (
    CASTLE_LANDMARKS[provinceId] ?? {
      provinceId,
      name: '군현 본관',
      hanja: '郡縣本館',
      description: '지역 내정과 수비를 보좌하는 성채 본관입니다.',
      maxLv: 5,
      baseGold: 200,
      baseWood: 14,
      baseIron: 10,
      baseStone: 10,
      bonusesPerLv: { defenseFlat: 80, taxGold: 35 },
      effectSummary: 'Lv당 방어 +80 · 세수 +35은',
    }
  );
}

export function getLandmarkUpgradeCost(provinceId: string, curLv: number, discountPct = 0) {
  const def = getCastleLandmark(provinceId);
  const scale = 1 + curLv * 0.65;
  const mult = Math.max(0.65, 1 - discountPct / 100);
  return {
    gold: Math.round(def.baseGold * scale * mult),
    wood: Math.max(1, Math.round(def.baseWood * scale * mult)),
    iron: Math.max(1, Math.round(def.baseIron * scale * mult)),
    stone: Math.max(1, Math.round(def.baseStone * scale * mult)),
  };
}

/* ============================================================================
 * 2. 성채 칙령 · 운영 방침 (12종)
 * ============================================================================ */
export interface CastleDecreeDef {
  id: CastleDecreeId;
  name: string;
  hanja: string;
  effectText: string;
  tradeoffText: string;
  taxMult: number;
  upkeepMult: number;
  foodMult: number;
  atkMult: number;
  defMult: number;
  trapMult: number;
  heroExpMult: number;
  wallRepairBonus: number;
  moraleDailyDelta: number;
  trainDailyDelta: number;
}

export const CASTLE_DECREE_ORDER: CastleDecreeId[] = [
  'IRON_DEFENSE',
  'GOLDEN_MARKET',
  'HEAVY_TRAIN',
  'LIGHT_TAX',
  'NIGHT_PATROL',
  'EMERGENCY_GRAIN',
  'SCHOLAR_GRANT',
  'ENGINEER_CORPS',
  'TRAP_NETWORK',
  'MERCHANT_CONVOY',
  'BOUNTY_HUNT',
  'FESTIVAL_PEACE',
];

export const CASTLE_DECREES: Record<CastleDecreeId, CastleDecreeDef> = {
  IRON_DEFENSE: {
    id: 'IRON_DEFENSE',
    name: '철벽수성령',
    hanja: '鐵壁守城',
    effectText: '방어력 +22% · 일일 성벽 자동보수 +4%',
    tradeoffText: '세수 -8%',
    taxMult: 0.92, upkeepMult: 1.0, foodMult: 1.0, atkMult: 1.0, defMult: 1.22,
    trapMult: 1.05, heroExpMult: 1.0, wallRepairBonus: 4, moraleDailyDelta: 0, trainDailyDelta: 0,
  },
  GOLDEN_MARKET: {
    id: 'GOLDEN_MARKET',
    name: '상단유치령',
    hanja: '商團誘致',
    effectText: '성 세수 +28% · 운영비 -6%',
    tradeoffText: '방어력 -6%',
    taxMult: 1.28, upkeepMult: 0.94, foodMult: 0.95, atkMult: 0.98, defMult: 0.94,
    trapMult: 1.0, heroExpMult: 1.0, wallRepairBonus: 0, moraleDailyDelta: 0, trainDailyDelta: 0,
  },
  HEAVY_TRAIN: {
    id: 'HEAVY_TRAIN',
    name: '혹독훈련령',
    hanja: '苛酷訓練',
    effectText: '일일 훈련도 +5 · 공격력 +15%',
    tradeoffText: '일일 사기 -2 · 운영비 +8%',
    taxMult: 1.0, upkeepMult: 1.08, foodMult: 1.0, atkMult: 1.15, defMult: 1.05,
    trapMult: 1.0, heroExpMult: 1.12, wallRepairBonus: 0, moraleDailyDelta: -2, trainDailyDelta: 5,
  },
  LIGHT_TAX: {
    id: 'LIGHT_TAX',
    name: '경부감세령',
    hanja: '輕賦減稅',
    effectText: '일일 사기 +5 · 군량 산출 +12%',
    tradeoffText: '세수 -16%',
    taxMult: 0.84, upkeepMult: 0.95, foodMult: 1.12, atkMult: 1.0, defMult: 1.04,
    trapMult: 1.0, heroExpMult: 1.05, wallRepairBonus: 0, moraleDailyDelta: 5, trainDailyDelta: 0,
  },
  NIGHT_PATROL: {
    id: 'NIGHT_PATROL',
    name: '야간순찰령',
    hanja: '夜間巡察',
    effectText: '방어력 +12% · 함정 화력 +12% · 사기 +1',
    tradeoffText: '운영비 +5%',
    taxMult: 0.98, upkeepMult: 1.05, foodMult: 1.0, atkMult: 1.04, defMult: 1.12,
    trapMult: 1.12, heroExpMult: 1.04, wallRepairBonus: 0, moraleDailyDelta: 1, trainDailyDelta: 1,
  },
  EMERGENCY_GRAIN: {
    id: 'EMERGENCY_GRAIN',
    name: '비축징발령',
    hanja: '備蓄徵發',
    effectText: '군량 산출 +38%',
    tradeoffText: '일일 사기 -3',
    taxMult: 0.96, upkeepMult: 0.94, foodMult: 1.38, atkMult: 1.0, defMult: 1.0,
    trapMult: 1.0, heroExpMult: 1.0, wallRepairBonus: 0, moraleDailyDelta: -3, trainDailyDelta: 0,
  },
  SCHOLAR_GRANT: {
    id: 'SCHOLAR_GRANT',
    name: '유학장려령',
    hanja: '儒學獎勵',
    effectText: '관직 장수 육성 EXP +40% · 운영비 -5%',
    tradeoffText: '공격력 -5%',
    taxMult: 1.04, upkeepMult: 0.95, foodMult: 1.0, atkMult: 0.95, defMult: 1.02,
    trapMult: 1.0, heroExpMult: 1.4, wallRepairBonus: 0, moraleDailyDelta: 2, trainDailyDelta: 0,
  },
  ENGINEER_CORPS: {
    id: 'ENGINEER_CORPS',
    name: '축성총동원',
    hanja: '築城動員',
    effectText: '일일 성벽 자동보수 +10% · 방어 +10%',
    tradeoffText: '세수 -10% · 운영비 +6%',
    taxMult: 0.9, upkeepMult: 1.06, foodMult: 0.96, atkMult: 1.0, defMult: 1.1,
    trapMult: 1.08, heroExpMult: 1.0, wallRepairBonus: 10, moraleDailyDelta: -1, trainDailyDelta: 0,
  },
  TRAP_NETWORK: {
    id: 'TRAP_NETWORK',
    name: '기문함정령',
    hanja: '奇門陷穽',
    effectText: '함정·방어병기 화력 +45%',
    tradeoffText: '운영비 +10%',
    taxMult: 0.98, upkeepMult: 1.1, foodMult: 1.0, atkMult: 1.08, defMult: 1.06,
    trapMult: 1.45, heroExpMult: 1.05, wallRepairBonus: 0, moraleDailyDelta: 0, trainDailyDelta: 0,
  },
  MERCHANT_CONVOY: {
    id: 'MERCHANT_CONVOY',
    name: '군량교역령',
    hanja: '軍糧交易',
    effectText: '세수 +15% · 군량 산출 +20%',
    tradeoffText: '함정 화력 -10%',
    taxMult: 1.15, upkeepMult: 0.98, foodMult: 1.2, atkMult: 1.0, defMult: 0.98,
    trapMult: 0.9, heroExpMult: 1.0, wallRepairBonus: 0, moraleDailyDelta: 1, trainDailyDelta: 0,
  },
  BOUNTY_HUNT: {
    id: 'BOUNTY_HUNT',
    name: '토벌현상령',
    hanja: '討伐懸賞',
    effectText: '공격력 +18% · 일일 훈련 +2 · 장수 EXP +15%',
    tradeoffText: '운영비 +12%',
    taxMult: 1.05, upkeepMult: 1.12, foodMult: 1.0, atkMult: 1.18, defMult: 1.0,
    trapMult: 1.1, heroExpMult: 1.15, wallRepairBonus: 0, moraleDailyDelta: 1, trainDailyDelta: 2,
  },
  FESTIVAL_PEACE: {
    id: 'FESTIVAL_PEACE',
    name: '태평연회령',
    hanja: '太平宴會',
    effectText: '일일 사기 +6 · 장수 EXP +10%',
    tradeoffText: '세수 -12% · 운영비 +5%',
    taxMult: 0.88, upkeepMult: 1.05, foodMult: 0.9, atkMult: 1.02, defMult: 1.05,
    trapMult: 1.0, heroExpMult: 1.1, wallRepairBonus: 0, moraleDailyDelta: 6, trainDailyDelta: 0,
  },
};

/* ============================================================================
 * 3. 수성 함정 · 방어 병기 (10종)
 * ============================================================================ */
export interface CastleTrapDef {
  id: CastleTrapId;
  name: string;
  hanja: string;
  maxLv: number;
  baseDamage: number;
  siegeReducePct: number;
  baseGold: number;
  baseWood: number;
  baseIron: number;
  baseStone: number;
  description: string;
}

export const CASTLE_TRAP_ORDER: CastleTrapId[] = [
  'BOILING_OIL',
  'CALTROP_FIELD',
  'FIRE_ARROWS',
  'ROLLING_LOGS',
  'ROCK_SLIDE',
  'CHAIN_HOOK',
  'CROSSBOW_VOLLEY',
  'SMOKE_SCREEN',
  'HIDDEN_TRENCH',
  'THUNDER_BOMB',
];

export const CASTLE_TRAPS: Record<CastleTrapId, CastleTrapDef> = {
  BOILING_OIL: {
    id: 'BOILING_OIL', name: '끓는 기름통', hanja: '沸油', maxLv: 5,
    baseDamage: 65, siegeReducePct: 4, baseGold: 130, baseWood: 8, baseIron: 6, baseStone: 4,
    description: '성벽을 기어오르는 적 선봉에 끓는 기름을 부어 큰 피해를 줍니다.',
  },
  CALTROP_FIELD: {
    id: 'CALTROP_FIELD', name: '철질려 함정', hanja: '鐵蒺藜', maxLv: 5,
    baseDamage: 52, siegeReducePct: 6, baseGold: 120, baseWood: 4, baseIron: 12, baseStone: 4,
    description: '성문 앞 평지에 가시 마름쇠를 깔아 적 기병 돌격을 마비시킵니다.',
  },
  FIRE_ARROWS: {
    id: 'FIRE_ARROWS', name: '화전 일제사격', hanja: '火箭齊射', maxLv: 5,
    baseDamage: 78, siegeReducePct: 5, baseGold: 160, baseWood: 14, baseIron: 8, baseStone: 2,
    description: '불화살을 쏘아 적 공성차와 진영을 동시에 불태웁니다.',
  },
  ROLLING_LOGS: {
    id: 'ROLLING_LOGS', name: '거대 원목 낙하', hanja: '滾木', maxLv: 5,
    baseDamage: 60, siegeReducePct: 5, baseGold: 115, baseWood: 18, baseIron: 4, baseStone: 4,
    description: '가시 박힌 통나무를 성벽 아래로 굴려 대열을 붕괴시킵니다.',
  },
  ROCK_SLIDE: {
    id: 'ROCK_SLIDE', name: '낙석 방어막', hanja: '礌石', maxLv: 5,
    baseDamage: 72, siegeReducePct: 8, baseGold: 140, baseWood: 6, baseIron: 4, baseStone: 18,
    description: '거석 투하로 충차와 사다리를 파쇄해 성벽 피해를 크게 줄입니다.',
  },
  CHAIN_HOOK: {
    id: 'CHAIN_HOOK', name: '구겸창 사슬', hanja: '鉤鐮槍', maxLv: 5,
    baseDamage: 64, siegeReducePct: 7, baseGold: 155, baseWood: 8, baseIron: 16, baseStone: 4,
    description: '철제 갈고리로 공성 사다리와 적 지휘관을 낚아채 제압합니다.',
  },
  CROSSBOW_VOLLEY: {
    id: 'CROSSBOW_VOLLEY', name: '연노 복병진', hanja: '連弩伏兵', maxLv: 5,
    baseDamage: 92, siegeReducePct: 4, baseGold: 210, baseWood: 16, baseIron: 18, baseStone: 4,
    description: '제갈연노의 고속 연사로 개전 초반 적 병력을 대량 삭감합니다.',
  },
  SMOKE_SCREEN: {
    id: 'SMOKE_SCREEN', name: '연막 교란기', hanja: '煙幕', maxLv: 5,
    baseDamage: 48, siegeReducePct: 12, baseGold: 150, baseWood: 12, baseIron: 6, baseStone: 8,
    description: '짙은 연막으로 적 포격·궁병의 조준을 흐트러뜨립니다.',
  },
  HIDDEN_TRENCH: {
    id: 'HIDDEN_TRENCH', name: '매복 함정구', hanja: '陷坑', maxLv: 5,
    baseDamage: 84, siegeReducePct: 8, baseGold: 185, baseWood: 10, baseIron: 8, baseStone: 14,
    description: '위장된 구덩이에 적 선봉대를 빠뜨려 돌격을 완전히 차단합니다.',
  },
  THUNDER_BOMB: {
    id: 'THUNDER_BOMB', name: '진천뢰 폭탄', hanja: '震天雷', maxLv: 5,
    baseDamage: 125, siegeReducePct: 10, baseGold: 280, baseWood: 14, baseIron: 22, baseStone: 16,
    description: '최고위 화약 무기로 적군 대열과 공성 병기에 치명타를 가합니다.',
  },
};

export function getTrapUpgradeCost(trapId: CastleTrapId, curLv: number, discountPct = 0) {
  const def = CASTLE_TRAPS[trapId];
  const scale = 1 + curLv * 0.58;
  const mult = Math.max(0.65, 1 - discountPct / 100);
  return {
    gold: Math.round(def.baseGold * scale * mult),
    wood: Math.max(1, Math.round(def.baseWood * scale * mult)),
    iron: Math.max(1, Math.round(def.baseIron * scale * mult)),
    stone: Math.max(1, Math.round(def.baseStone * scale * mult)),
  };
}

/* ============================================================================
 * 4. 성채 돌발 사건 · 민원 (15종, 선택지 A/B)
 * ============================================================================ */
export interface CastleEventChoiceDef {
  label: string;
  effectText: string;
  goldDelta?: number;
  foodDelta?: number;
  woodDelta?: number;
  ironDelta?: number;
  stoneDelta?: number;
  moraleDelta?: number;
  trainingDelta?: number;
  wallDelta?: number;
  troopsDelta?: number;
  fameDelta?: number;
  heroExpGain?: number;
}

export interface CastleEventDef {
  id: string;
  title: string;
  category: string;
  description: string;
  optionA: CastleEventChoiceDef;
  optionB: CastleEventChoiceDef;
}

export const CASTLE_EVENTS: CastleEventDef[] = [
  {
    id: 'ev_bumper_harvest',
    title: '성밖 대풍년 추수',
    category: '농정',
    description: '비옥한 들판에 풍년이 들었습니다. 잉여 곡식을 창고에 비축하거나 백성에게 나누어줄 수 있습니다.',
    optionA: { label: '전량 부고 비축', effectText: '군량 +180 · 은화 +60', foodDelta: 180, goldDelta: 60 },
    optionB: { label: '백성 환원 연회', effectText: '사기 +12 · 위명 +15 · 군량 +60', moraleDelta: 12, fameDelta: 15, foodDelta: 60 },
  },
  {
    id: 'ev_merchant_envoy',
    title: '서역 상단의 방문',
    category: '교역',
    description: '큰 상단이 성채 시전에 도착해 귀중한 철광과 목재의 특가 거래를 제안합니다.',
    optionA: { label: '철광·목재 매입', effectText: '은화 -90 · 목재 +18 · 철광 +16', goldDelta: -90, woodDelta: 18, ironDelta: 16 },
    optionB: { label: '통행세만 징수', effectText: '은화 +130 · 사기 -2', goldDelta: 130, moraleDelta: -2 },
  },
  {
    id: 'ev_deserter_rumor',
    title: '병영 내 탈영 징후',
    category: '군기',
    description: '고된 경계 근무로 야간 탈영 조짐이 보고되었습니다.',
    optionA: { label: '특별 포상 지급', effectText: '은화 -80 · 군량 -40 · 사기 +14', goldDelta: -80, foodDelta: -40, moraleDelta: 14 },
    optionB: { label: '군법 엄정 집행', effectText: '훈련 +10 · 병력 -30 · 사기 -3', trainingDelta: 10, troopsDelta: -30, moraleDelta: -3 },
  },
  {
    id: 'ev_talent_recommend',
    title: '지방 호족의 인재 추천',
    category: '인사',
    description: '고을의 명사가 성내 관원들에게 학식과 전술을 전수하겠다며 나섰습니다.',
    optionA: { label: '융숭히 초빙', effectText: '은화 -70 · 배속 장수 전원 EXP +80', goldDelta: -70, heroExpGain: 80 },
    optionB: { label: '병법 교본만 수집', effectText: '훈련 +8 · 위명 +10', trainingDelta: 8, fameDelta: 10 },
  },
  {
    id: 'ev_earth_crack',
    title: '외벽 균열 발견',
    category: '축성',
    description: '작은 지진으로 성벽 외곽에 균열이 생겼습니다.',
    optionA: { label: '석재로 즉시 보강', effectText: '석재 -8 · 목재 -6 · 성벽 +18%', stoneDelta: -8, woodDelta: -6, wallDelta: 18 },
    optionB: { label: '응급 흙더미 축성', effectText: '은화 -30 · 성벽 +6%', goldDelta: -30, wallDelta: 6 },
  },
  {
    id: 'ev_bandit_raid',
    title: '산적 무리 약탈 출몰',
    category: '치안',
    description: '주변 산악의 도적 떼가 성곽 마을을 기습했습니다.',
    optionA: { label: '주둔군 출동 토벌', effectText: '은화 +120 · 위명 +18 · 훈련 +6', goldDelta: 120, fameDelta: 18, trainingDelta: 6 },
    optionB: { label: '성문 봉쇄 방어', effectText: '군량 -50 · 병력 손실 없음', foodDelta: -50 },
  },
  {
    id: 'ev_plague_sign',
    title: '역병 조짐 포착',
    category: '보건',
    description: '습한 날씨로 병영 일부에서 열병이 돌고 있습니다.',
    optionA: { label: '의원 총동원 방역', effectText: '은화 -75 · 사기 +8 · 위명 +12', goldDelta: -75, moraleDelta: 8, fameDelta: 12 },
    optionB: { label: '구역 격리 유지', effectText: '병력 -25 · 사기 -4', troopsDelta: -25, moraleDelta: -4 },
  },
  {
    id: 'ev_auspicious_star',
    title: '천문 길조 출현',
    category: '서기',
    description: '성루 위로 상서로운 구름과 별빛이 드리워 백성들이 환호합니다.',
    optionA: { label: '제천 의례 거행', effectText: '위명 +28 · 사기 +10 · 장수 EXP +40', fameDelta: 28, moraleDelta: 10, heroExpGain: 40 },
    optionB: { label: '봉납 성금 수령', effectText: '은화 +150 · 사기 +4', goldDelta: 150, moraleDelta: 4 },
  },
  {
    id: 'ev_fire_drill',
    title: '야간 화공 방비 훈련',
    category: '군사',
    description: '적의 화공에 대비해 모의 야간 수성 훈련을 실시할지 결정합니다.',
    optionA: { label: '전군 합동 훈련', effectText: '목재 -8 · 훈련 +12 · 장수 EXP +55', woodDelta: -8, trainingDelta: 12, heroExpGain: 55 },
    optionB: { label: '간소 점검 실시', effectText: '훈련 +4 · 사기 +3', trainingDelta: 4, moraleDelta: 3 },
  },
  {
    id: 'ev_refugee_influx',
    title: '전란 유민 유입',
    category: '인구',
    description: '이웃 전장에서 피란 온 백성과 장정들이 성문 앞에 모였습니다.',
    optionA: { label: '장정 징집 편입', effectText: '군량 -70 · 주둔병 +110명', foodDelta: -70, troopsDelta: 110 },
    optionB: { label: '농지로 정착 지원', effectText: '군량 +110 · 사기 +6 · 위명 +10', foodDelta: 110, moraleDelta: 6, fameDelta: 10 },
  },
  {
    id: 'ev_spy_caught',
    title: '적 밀정 색출',
    category: '첩보',
    description: '성내 창고 근처를 염탐하던 적 세작이 붙잡혔습니다.',
    optionA: { label: '심문 후 역정보 유포', effectText: '훈련 +6 · 위명 +16 · 은화 +90', trainingDelta: 6, fameDelta: 16, goldDelta: 90 },
    optionB: { label: '군자금 몰수 처형', effectText: '은화 +160 · 사기 +2', goldDelta: 160, moraleDelta: 2 },
  },
  {
    id: 'ev_ore_vein',
    title: '노천 철광맥 발견',
    category: '채굴',
    description: '근처 산자락에서 질 좋은 철광석과 석재 맥이 확인되었습니다.',
    optionA: { label: '집중 채굴단 파견', effectText: '은화 -60 · 철광 +26 · 석재 +24', goldDelta: -60, ironDelta: 26, stoneDelta: 24 },
    optionB: { label: '채굴권 임대', effectText: '은화 +140 · 철광 +8', goldDelta: 140, ironDelta: 8 },
  },
  {
    id: 'ev_ancient_scroll',
    title: '고대 병서 발굴',
    category: '학술',
    description: '성내 옛 서고를 보수하던 중 낡은 수성 병법서가 발견되었습니다.',
    optionA: { label: '관원·장수 공동 연구', effectText: '배속 장수 전원 EXP +110 · 훈련 +5', heroExpGain: 110, trainingDelta: 5 },
    optionB: { label: '사본 판매 및 보관', effectText: '은화 +145 · 위명 +12', goldDelta: 145, fameDelta: 12 },
  },
  {
    id: 'ev_clan_tax_resist',
    title: '호족의 납세 지연',
    category: '정치',
    description: '유력 가문이 흉년 핑계로 세금 납부를 미루고 있습니다.',
    optionA: { label: '강제 추징 단행', effectText: '은화 +190 · 사기 -5', goldDelta: 190, moraleDelta: -5 },
    optionB: { label: '납부 유예·회유', effectText: '은화 +55 · 사기 +9 · 위명 +12', goldDelta: 55, moraleDelta: 9, fameDelta: 12 },
  },
  {
    id: 'ev_discipline_award',
    title: '모범 수비대 표창',
    category: '사기',
    description: '성문을 묵묵히 지킨 수비 병사들의 공로가 높게 평가되었습니다.',
    optionA: { label: '대대적 훈장 수여', effectText: '은화 -65 · 사기 +16 · 훈련 +7 · 위명 +14', goldDelta: -65, moraleDelta: 16, trainingDelta: 7, fameDelta: 14 },
    optionB: { label: '간소한 칭찬 교서', effectText: '사기 +6 · 위명 +8', moraleDelta: 6, fameDelta: 8 },
  },
];

/* ============================================================================
 * 5. 성채 도독부 위업 · 업적 보상 (10종)
 * ============================================================================ */
export interface CastleMilestoneDef {
  id: string;
  title: string;
  conditionText: string;
  rewardGold: number;
  rewardFood: number;
  rewardWood: number;
  rewardIron: number;
  rewardStone: number;
  rewardFame: number;
  check: (save: GameSaveState, castles: Record<string, CastleManagementState>) => { done: boolean; progress: string };
}

export const CASTLE_MILESTONES: CastleMilestoneDef[] = [
  {
    id: 'cm_first_castle',
    title: '첫 군현 수성관',
    conditionText: '장악한 성채 1곳 이상 보유',
    rewardGold: 220, rewardFood: 160, rewardWood: 18, rewardIron: 12, rewardStone: 12, rewardFame: 25,
    check: (s) => {
      const c = (s.conqueredProvinceIds ?? []).length;
      return { done: c >= 1, progress: `${Math.min(1, c)}/1` };
    },
  },
  {
    id: 'cm_three_castles',
    title: '삼주 도독',
    conditionText: '장악한 성채 3곳 이상 보유',
    rewardGold: 480, rewardFood: 300, rewardWood: 30, rewardIron: 24, rewardStone: 24, rewardFame: 60,
    check: (s) => {
      const c = (s.conqueredProvinceIds ?? []).length;
      return { done: c >= 3, progress: `${Math.min(3, c)}/3` };
    },
  },
  {
    id: 'cm_six_castles',
    title: '반벽강산의 주인',
    conditionText: '장악한 성채 6곳 이상 보유',
    rewardGold: 900, rewardFood: 500, rewardWood: 55, rewardIron: 45, rewardStone: 45, rewardFame: 120,
    check: (s) => {
      const c = (s.conqueredProvinceIds ?? []).length;
      return { done: c >= 6, progress: `${Math.min(6, c)}/6` };
    },
  },
  {
    id: 'cm_full_unification',
    title: '십이주 천하도독부',
    conditionText: '12주 전 성채 장악 완료',
    rewardGold: 2200, rewardFood: 1200, rewardWood: 120, rewardIron: 100, rewardStone: 100, rewardFame: 350,
    check: (s) => {
      const c = (s.conqueredProvinceIds ?? []).length;
      return { done: c >= 12, progress: `${Math.min(12, c)}/12` };
    },
  },
  {
    id: 'cm_first_defense_win',
    title: '성문 사수 성공',
    conditionText: '자동 방어전 시뮬 1승 이상',
    rewardGold: 260, rewardFood: 180, rewardWood: 16, rewardIron: 14, rewardStone: 14, rewardFame: 35,
    check: (_s, cs) => {
      const wins = Object.values(cs).reduce((a, c) => a + (c.totalDefensesWon ?? 0), 0);
      return { done: wins >= 1, progress: `${Math.min(1, wins)}/1` };
    },
  },
  {
    id: 'cm_ten_defense_wins',
    title: '난공불락의 명장',
    conditionText: '누적 방어전 10승 달성',
    rewardGold: 750, rewardFood: 450, rewardWood: 40, rewardIron: 36, rewardStone: 36, rewardFame: 110,
    check: (_s, cs) => {
      const wins = Object.values(cs).reduce((a, c) => a + (c.totalDefensesWon ?? 0), 0);
      return { done: wins >= 10, progress: `${Math.min(10, wins)}/10` };
    },
  },
  {
    id: 'cm_wall_lv5',
    title: '철옹성 축조',
    conditionText: '아무 성채나 성벽 Lv.5 이상',
    rewardGold: 380, rewardFood: 200, rewardWood: 28, rewardIron: 20, rewardStone: 32, rewardFame: 45,
    check: (_s, cs) => {
      const maxW = Object.values(cs).reduce((a, c) => Math.max(a, c.facilities.wall ?? 1), 0);
      return { done: maxW >= 5, progress: `Lv.${Math.min(5, maxW)}/5` };
    },
  },
  {
    id: 'cm_trap_master',
    title: '기문함정 설계자',
    conditionText: '수성 함정 총합 레벨 5 이상',
    rewardGold: 420, rewardFood: 220, rewardWood: 30, rewardIron: 32, rewardStone: 24, rewardFame: 55,
    check: (_s, cs) => {
      const sum = Object.values(cs).reduce(
        (acc, c) => acc + Object.values(c.unlockedTraps ?? {}).reduce((x, y) => x + (y ?? 0), 0),
        0
      );
      return { done: sum >= 5, progress: `${Math.min(5, sum)}/5` };
    },
  },
  {
    id: 'cm_landmark_builder',
    title: '천하 명소 건립',
    conditionText: '고유 명소 1곳 이상 Lv.2 달성',
    rewardGold: 520, rewardFood: 260, rewardWood: 32, rewardIron: 24, rewardStone: 32, rewardFame: 75,
    check: (_s, cs) => {
      const maxL = Object.values(cs).reduce((a, c) => Math.max(a, c.landmarkLevel ?? 0), 0);
      return { done: maxL >= 2, progress: `Lv.${Math.min(2, maxL)}/2` };
    },
  },
  {
    id: 'cm_events_five',
    title: '민심 살피는 수령',
    conditionText: '성채 돌발 민원·사건 5건 해결',
    rewardGold: 400, rewardFood: 260, rewardWood: 22, rewardIron: 16, rewardStone: 16, rewardFame: 65,
    check: (_s, cs) => {
      const sum = Object.values(cs).reduce((a, c) => a + (c.eventsResolvedCount ?? 0), 0);
      return { done: sum >= 5, progress: `${Math.min(5, sum)}/5` };
    },
  },
];
