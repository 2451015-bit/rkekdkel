import {
  CitadelMilestoneDef,
  ElementType,
  ImperialEventDef,
  ImperialRankDef,
  MissionDef,
  MissionDifficulty,
  ProvinceDef,
  StrategyTechDef,
  TerrainType,
  TroopClassId,
  WorldBossDef,
  WorldBossMilestoneDef,
} from '../types/game';
import { ENEMY_TEMPLATES, TROOP_CLASSES } from './gameData';

export const MAX_WORLD_BOSS_ATTEMPTS_PER_DAY = 3;

export const STRATEGY_TECH_DEFS: StrategyTechDef[] = [
  // ============================================================================
  // 국기 1 : 농업 · 내정 · 치세 · 군수 아이템 (GOVERNANCE, 15개)
  // ============================================================================
  {
    id: 'tech_gov_farming',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 1,
    title: '둔전 개간',
    hanja: '屯田開墾',
    portraitUrl: '/src/assets/images/tech_farming_plow_1797094325819.jpg',
    statAttribute: '자재 증산',
    description: '군사와 백성이 함께 황무지를 일구어 매일 산출되는 치소 자재를 늘립니다.',
    effectPerLevelLabel: '일일 목재·철광·석재 +15%',
    maxLevel: 6,
    fameCostBase: 35,
    goldCostBase: 190,
  },
  {
    id: 'tech_gov_commerce',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 2,
    title: '상업 진흥',
    hanja: '商業振興',
    portraitUrl: '/src/assets/images/tech_commerce_coins_1797094326860.jpg',
    statAttribute: '세수 · 은화',
    description: '관문 통행과 시장을 활성화해 세수 및 전장·소탕 은화 획득량을 늘립니다.',
    effectPerLevelLabel: '일일 세수 및 전투·소탕 은화 +10%',
    maxLevel: 6,
    fameCostBase: 60,
    goldCostBase: 320,
    prerequisiteId: 'tech_gov_farming',
  },
  {
    id: 'tech_gov_fame',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 3,
    title: '현인 예우',
    hanja: '賢人禮遇',
    portraitUrl: '/src/assets/images/item_supply_wine_1795745304200.jpg',
    statAttribute: '위명 획득',
    description: '선비와 백성에게 덕정을 베풀어 전투·소탕 시 위명 획득량이 크게 상승합니다.',
    effectPerLevelLabel: '전투·소탕 위명 획득 +15%',
    maxLevel: 5,
    fameCostBase: 85,
    goldCostBase: 460,
    prerequisiteId: 'tech_gov_commerce',
  },
  {
    id: 'tech_gov_peace',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 4,
    title: '태평 성대',
    hanja: '太平盛世',
    portraitUrl: '/src/assets/images/backdrop_citadel_1794960463660.jpg',
    statAttribute: '치안 · 소탕',
    description: '성내 치안·민심을 매일 안정시키고 일일 빠른 소탕 가능 횟수를 확장합니다.',
    effectPerLevelLabel: '매일 치안·민심 +2 · Lv.1/2/4당 일일 소탕 +1회 (최대 +3)',
    maxLevel: 5,
    fameCostBase: 115,
    goldCostBase: 660,
    prerequisiteId: 'tech_gov_fame',
  },
  {
    id: 'tech_gov_granary',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 5,
    title: '상평창 비축',
    hanja: '常平倉備',
    portraitUrl: '/src/assets/images/tech_granary_rice_1797094328747.jpg',
    statAttribute: '군량 · 병력',
    description: '상평창 군량 보급망을 확충해 일일 군량 생산과 아군 기초 병력을 보강합니다.',
    effectPerLevelLabel: '일일 군량 +18% · 전군 최대 HP +2%',
    maxLevel: 5,
    fameCostBase: 55,
    goldCostBase: 280,
    prerequisiteId: 'tech_gov_farming',
  },
  {
    id: 'tech_gov_academy',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 6,
    title: '태학 강학',
    hanja: '太學講學',
    portraitUrl: '/src/assets/images/wpn_taigong_tome_1795964720957.jpg',
    statAttribute: '지력 · 경험치',
    description: '태학에서 경전과 병법을 강론하여 장수 지력과 전장 경험치 습득을 높입니다.',
    effectPerLevelLabel: '전군 지력 +1 · 전투 장수 경험치 +8%',
    maxLevel: 6,
    fameCostBase: 75,
    goldCostBase: 400,
  },
  {
    id: 'tech_gov_herbs',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 7,
    title: '명의 구휼',
    hanja: '名醫救恤',
    portraitUrl: '/src/assets/images/tech_herbs_mortar_1797094328317.jpg',
    statAttribute: '약초 · 재생',
    description: '약방을 확장해 매일 약초를 확보하고 전장의 치유 및 턴당 병력 회복을 높입니다.',
    effectPerLevelLabel: '일일 약초 +3 · 치유 효과 +4% · 턴당 회복 +0.4%',
    maxLevel: 5,
    fameCostBase: 85,
    goldCostBase: 450,
  },
  {
    id: 'tech_gov_forge',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 8,
    title: '천공 병기감',
    hanja: '天工兵器',
    portraitUrl: '/src/assets/images/backdrop_barracks_armory_1797048137063.jpg',
    statAttribute: '관통 · 공방',
    description: '정밀 야금과 기관 기술을 도입해 전군 방어관통과 일일 철광 산출을 보강합니다.',
    effectPerLevelLabel: '전군 방어관통 +1.5% · 일일 철광 +6%',
    maxLevel: 7,
    fameCostBase: 100,
    goldCostBase: 540,
  },
  {
    id: 'tech_gov_posthorse',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 9,
    title: '파발 역참',
    hanja: '驛站傳令',
    portraitUrl: '/src/assets/images/tr_horse_feidian_1796004458018.jpg',
    statAttribute: '전마 · 민첩',
    description: '천리 역참과 마정을 정비해 전마 능력 보정과 전군 민첩을 끌어올립니다.',
    effectPerLevelLabel: '전마 위력 +4% · 전군 민첩 +1',
    maxLevel: 4,
    fameCostBase: 105,
    goldCostBase: 580,
  },
  {
    id: 'tech_gov_imperial_tax',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 10,
    title: '치국 경세',
    hanja: '治國經世',
    portraitUrl: '/src/assets/images/seal_imperial_jade_1796795028011.jpg',
    statAttribute: '통솔 · 교역',
    description: '천하 경세의 법도를 세워 장수 통솔력을 높이고 상단 교역 할인과 세수를 확충합니다.',
    effectPerLevelLabel: '전군 통솔 +1 · 상점 할인 +2% · 일일 세수 +6%',
    maxLevel: 8,
    fameCostBase: 120,
    goldCostBase: 660,
  },
  {
    id: 'tech_gov_irrigation',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 11,
    title: '농정 수리',
    hanja: '農政水利',
    portraitUrl: '/src/assets/images/tech_granary_rice_1797094328747.jpg',
    statAttribute: '수리 · 생활숙련',
    description: '치소 전역에 관개 수로를 정비해 군량·약초 수확량을 늘리고 생활 제작 숙련 획득을 크게 높입니다.',
    effectPerLevelLabel: '일일 군량·약초 +15% · 생활 제작 숙련 EXP +12%',
    maxLevel: 5,
    fameCostBase: 95,
    goldCostBase: 520,
    prerequisiteId: 'tech_gov_granary',
  },
  {
    id: 'tech_gov_composure',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 12,
    title: '경세 냉정',
    hanja: '經世冷靜',
    portraitUrl: '/src/assets/images/seal_imperial_jade_1796795028011.jpg',
    statAttribute: '냉정 · 치안 · 제작절감',
    description: '어떠한 전황과 재해 앞에서도 흔들리지 않는 경세의 냉정함으로 민심을 다스리고 생활 제작비와 상태이상 피해를 줄입니다.',
    effectPerLevelLabel: '매일 치안·민심 추가 +2 · 생활 제작 은화 -4% · 상태이상 저항 +3%',
    maxLevel: 5,
    fameCostBase: 145,
    goldCostBase: 840,
    prerequisiteId: 'tech_gov_peace',
  },
  {
    id: 'tech_gov_item_drop',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 13,
    title: '전리품 수색',
    hanja: '戰利品搜索',
    portraitUrl: '/src/assets/images/item_supply_stone_1795745304241.jpg',
    statAttribute: '아이템 드랍 · 전리품',
    description: '전장 수습과 유물 감식 체계를 정비해 전투·소탕 시 장비·재료 아이템 획득 확률을 높입니다.',
    effectPerLevelLabel: '전투·소탕 아이템 및 재료 드랍 보너스 +8%',
    maxLevel: 5,
    fameCostBase: 70,
    goldCostBase: 360,
    prerequisiteId: 'tech_gov_commerce',
  },
  {
    id: 'tech_gov_item_enhance',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 14,
    title: '신장 단련',
    hanja: '神匠鍛鍊',
    portraitUrl: '/src/assets/images/backdrop_barracks_armory_1797048137063.jpg',
    statAttribute: '장비 강화 비용 절감',
    description: '대장간 단련 표준화와 화로 효율을 개선해 장비 강화에 소모되는 은화 비용을 줄입니다.',
    effectPerLevelLabel: '장비 강화 은화 비용 -5% · 방어 관통 +0.5%',
    maxLevel: 5,
    fameCostBase: 90,
    goldCostBase: 480,
    prerequisiteId: 'tech_gov_forge',
  },
  {
    id: 'tech_gov_item_craft',
    branch: 'GOVERNANCE',
    gukgiGroup: 'GUKGI1',
    tier: 15,
    title: '공방 비전',
    hanja: '工房秘傳',
    portraitUrl: '/src/assets/images/sacred_shingi_manhwa_1797569244698.jpg',
    statAttribute: '제작 · 감정 · 교역',
    description: '치소 공방의 장인 비전을 집대성해 제작·감정 효율과 아이템 상점 판매 가치를 끌어올립니다.',
    effectPerLevelLabel: '아이템 판매가·제작 효율 +6% · 상점 할인 +1%',
    maxLevel: 5,
    fameCostBase: 110,
    goldCostBase: 600,
    prerequisiteId: 'tech_gov_item_enhance',
  },

  // ============================================================================
  // 국기 2 : 병법 · 계략 (MILITARY 5개 + STRATAGEM 5개 = 10개)
  // ============================================================================
  {
    id: 'tech_mil_hp',
    branch: 'MILITARY',
    gukgiGroup: 'GUKGI2',
    tier: 1,
    title: '강군 양병',
    hanja: '强軍養兵',
    portraitUrl: '/src/assets/images/backdrop_training_courtyard_1797048136225.jpg',
    statAttribute: '최대 병력',
    description: '삼군 병사들의 기초 체력과 군량을 확충해 전군 최대 생명력을 높입니다.',
    effectPerLevelLabel: '전군 최대 HP +5%',
    maxLevel: 8,
    fameCostBase: 40,
    goldCostBase: 220,
  },
  {
    id: 'tech_mil_atk',
    branch: 'MILITARY',
    gukgiGroup: 'GUKGI2',
    tier: 2,
    title: '예봉 연마',
    hanja: '銳鋒硏磨',
    portraitUrl: '/src/assets/images/wpn_twin_swords_1795913693188.jpg',
    statAttribute: '공격 · 책략',
    description: '무기와 전술 서책 연마로 물리 공격력과 책략 위력을 동시에 끌어올립니다.',
    effectPerLevelLabel: '전군 공격·책략 +4%',
    maxLevel: 7,
    fameCostBase: 65,
    goldCostBase: 360,
    prerequisiteId: 'tech_mil_hp',
  },
  {
    id: 'tech_mil_def',
    branch: 'MILITARY',
    gukgiGroup: 'GUKGI2',
    tier: 3,
    title: '철벽 수성',
    hanja: '鐵壁守城',
    portraitUrl: '/src/assets/images/arm_myeonggwang_plate_1795964721180.jpg',
    statAttribute: '물리 방어',
    description: '중갑 편제와 진형 결속을 다져 전군 방어력을 견고히 합니다.',
    effectPerLevelLabel: '전군 방어력 +5%',
    maxLevel: 6,
    fameCostBase: 90,
    goldCostBase: 510,
    prerequisiteId: 'tech_mil_atk',
  },
  {
    id: 'tech_mil_sp',
    branch: 'MILITARY',
    gukgiGroup: 'GUKGI2',
    tier: 4,
    title: '선제 필승',
    hanja: '先制必勝',
    portraitUrl: '/src/assets/images/wpn_dragon_spear_1795913691229.jpg',
    statAttribute: '기력 · 치명',
    description: '개전과 동시에 사기를 끌어올려 초기 기력과 치명타 확률을 강화합니다.',
    effectPerLevelLabel: '전투 시작 기력 +10 · 치명타 +3%',
    maxLevel: 5,
    fameCostBase: 125,
    goldCostBase: 720,
    prerequisiteId: 'tech_mil_def',
  },
  {
    id: 'tech_mil_pierce',
    branch: 'MILITARY',
    gukgiGroup: 'GUKGI2',
    tier: 5,
    title: '파갑 정예',
    hanja: '破甲精銳',
    portraitUrl: '/src/assets/images/wpn_kaishan_axe_1795964719518.jpg',
    statAttribute: '치명 피해 · 파갑',
    description: '적의 중갑을 꿰뚫는 극한의 타격과 치명타 폭발력을 수련합니다.',
    effectPerLevelLabel: '전군 치명타 피해 +6% · 방어관통 +2%',
    maxLevel: 6,
    fameCostBase: 110,
    goldCostBase: 620,
  },
  {
    id: 'tech_tac_mobility',
    branch: 'STRATAGEM',
    gukgiGroup: 'GUKGI2',
    tier: 6,
    title: '신속 행군',
    hanja: '迅速行軍',
    portraitUrl: '/src/assets/images/tr_horse_chitu_full_1797428629669.jpg',
    statAttribute: '회피 · 기동',
    description: '기동 진군과 회피 기동 훈련으로 적의 공격을 흘려보냅니다.',
    effectPerLevelLabel: '전군 회피 +4% (Lv.2 이상 시 이동력 +1)',
    maxLevel: 5,
    fameCostBase: 45,
    goldCostBase: 250,
  },
  {
    id: 'tech_tac_spoils',
    branch: 'STRATAGEM',
    gukgiGroup: 'GUKGI2',
    tier: 7,
    title: '군수 약탈',
    hanja: '軍需略奪',
    portraitUrl: '/src/assets/images/item_supply_stone_1795745304241.jpg',
    statAttribute: '전리품 · 제련',
    description: '전장 수색조를 편성해 전리품 제련석과 드롭 효율을 끌어올립니다.',
    effectPerLevelLabel: '전리품·제련석 획득 보너스 +15%',
    maxLevel: 6,
    fameCostBase: 70,
    goldCostBase: 380,
    prerequisiteId: 'tech_tac_mobility',
  },
  {
    id: 'tech_tac_skill',
    branch: 'STRATAGEM',
    gukgiGroup: 'GUKGI2',
    tier: 8,
    title: '병법 비전',
    hanja: '兵法秘傳',
    portraitUrl: '/src/assets/images/war_art_scheme_scroll_1796795027124.jpg',
    statAttribute: '스킬 위력',
    description: '모든 장수의 액티브 책략 및 무예 스킬 피해 위력을 극대화합니다.',
    effectPerLevelLabel: '전군 스킬 피해 위력 +8%',
    maxLevel: 7,
    fameCostBase: 100,
    goldCostBase: 560,
    prerequisiteId: 'tech_tac_spoils',
  },
  {
    id: 'tech_tac_hegemon',
    branch: 'STRATAGEM',
    gukgiGroup: 'GUKGI2',
    tier: 9,
    title: '패왕의 위엄',
    hanja: '覇王之威',
    portraitUrl: '/src/assets/images/tr_gauntlet_bawang_1795968393594.jpg',
    statAttribute: '전 능력치',
    description: '천하를 호령하는 군주의 기백으로 모든 아군 장수의 핵심 능력을 끌어올립니다.',
    effectPerLevelLabel: '전군 무력·지력·통솔·민첩 +2',
    maxLevel: 5,
    fameCostBase: 140,
    goldCostBase: 820,
    prerequisiteId: 'tech_tac_skill',
  },
  {
    id: 'tech_tac_insight',
    branch: 'STRATAGEM',
    gukgiGroup: 'GUKGI2',
    tier: 10,
    title: '귀모 필살',
    hanja: '鬼謀必殺',
    portraitUrl: '/src/assets/images/arm_bagua_robe_1795964721858.jpg',
    statAttribute: '상태적중 · 마방',
    description: '전장의 빈틈을 읽는 귀모로 상태이상 적중률과 적 책략에 대한 마법방어를 높입니다.',
    effectPerLevelLabel: '상태이상 적중 +4% · 마법방어 +8',
    maxLevel: 6,
    fameCostBase: 115,
    goldCostBase: 640,
  },

  // ============================================================================
  // 국기 3 : 시나리오 디버프 해결 · 청명 수호 (DEBUFF_CURE, 10개)
  // ============================================================================
  {
    id: 'tech_debuff_burn_ward',
    branch: 'DEBUFF_CURE',
    gukgiGroup: 'GUKGI3',
    tier: 1,
    title: '화액 진무',
    hanja: '火厄鎭撫',
    portraitUrl: '/src/assets/images/tech_burn_ward_vessel_1797094328538.jpg',
    statAttribute: '화상 · 작열 해결',
    debuffCategory: 'BURN',
    description: '적벽 화공·작열 지형 시나리오의 지속 화상 피해를 진화하고 화상 피격 확률을 줄입니다.',
    effectPerLevelLabel: '화상 피해 -10% · 작열 지형 피해 -12% · 화상 피격 -5%',
    maxLevel: 6,
    fameCostBase: 45,
    goldCostBase: 240,
  },
  {
    id: 'tech_debuff_stun_clear',
    branch: 'DEBUFF_CURE',
    gukgiGroup: 'GUKGI3',
    tier: 2,
    title: '청명 심법',
    hanja: '淸明心法',
    portraitUrl: '/src/assets/images/talisman_qinglong_1796836305188.jpg',
    statAttribute: '기절 · 행동불가 해결',
    debuffCategory: 'STUN',
    description: '강력한 뇌격·돌격에 의한 기절(STUN)을 저항하고 아군 턴 개시 시 즉시 각성 해제합니다.',
    effectPerLevelLabel: '기절 저항 +8% · 턴 개시 기절 조기 해제 +10%',
    maxLevel: 6,
    fameCostBase: 55,
    goldCostBase: 290,
  },
  {
    id: 'tech_debuff_confusion_ward',
    branch: 'DEBUFF_CURE',
    gukgiGroup: 'GUKGI3',
    tier: 3,
    title: '진정 호혼',
    hanja: '鎭靜護魂',
    portraitUrl: '/src/assets/images/seal_bronze_tiger_1796795027236.jpg',
    statAttribute: '혼란 · 정신계 해결',
    debuffCategory: 'CONFUSION',
    description: '연환계·호통·도술로 인한 혼란(CONFUSION)을 막아내고 군진 통제를 보존합니다.',
    effectPerLevelLabel: '혼란 저항 +9% · 정신 디버프 턴 단축 확률 +12%',
    maxLevel: 5,
    fameCostBase: 65,
    goldCostBase: 340,
  },
  {
    id: 'tech_debuff_rout_anchor',
    branch: 'DEBUFF_CURE',
    gukgiGroup: 'GUKGI3',
    tier: 4,
    title: '불퇴 군기',
    hanja: '不退軍紀',
    portraitUrl: '/src/assets/images/flag_imperial_guard_banner_1796747193750.jpg',
    statAttribute: '궤주 · 붕괴 해결',
    debuffCategory: 'ROUT',
    description: '돌격과 포위로 발생하는 궤주(ROUT) 이탈과 출혈 피해를 군율로 틀어막습니다.',
    effectPerLevelLabel: '궤주 저항 +8% · 궤주 지속 피해 -12% · 피해 경감 +1.5%',
    maxLevel: 6,
    fameCostBase: 70,
    goldCostBase: 370,
  },
  {
    id: 'tech_debuff_slow_march',
    branch: 'DEBUFF_CURE',
    gukgiGroup: 'GUKGI3',
    tier: 5,
    title: '신행 해박',
    hanja: '神行解縛',
    portraitUrl: '/src/assets/images/arm_qingluan_cloud_cloak_1797000109378.jpg',
    statAttribute: '둔화 · 빙결속박 해결',
    debuffCategory: 'SLOW',
    description: '빙결·늪지·속박으로 인한 둔화(SLOW) 이동력 저하를 파훼합니다.',
    effectPerLevelLabel: '둔화 피격 -10% · Lv.3 이상 시 둔화 이동감소 완전 무효',
    maxLevel: 5,
    fameCostBase: 75,
    goldCostBase: 400,
  },
  {
    id: 'tech_debuff_morale_rally',
    branch: 'DEBUFF_CURE',
    gukgiGroup: 'GUKGI3',
    tier: 6,
    title: '고무 사기',
    hanja: '鼓舞士氣',
    portraitUrl: '/src/assets/images/tech_war_drum_rally_1797094329288.jpg',
    statAttribute: '사기저하 · 공방약화 해결',
    debuffCategory: 'MORALE',
    description: '위압과 군량차단으로 걸리는 사기 저하(MORALE_DOWN) 약화를 경감하고 기력을 끌어올립니다.',
    effectPerLevelLabel: '사기저하 피격 -10% · 사기저하 페널티 -15% · 턴당 SP +1(격단계)',
    maxLevel: 6,
    fameCostBase: 80,
    goldCostBase: 430,
  },
  {
    id: 'tech_debuff_weather_adapt',
    branch: 'DEBUFF_CURE',
    gukgiGroup: 'GUKGI3',
    tier: 7,
    title: '천기 순응',
    hanja: '天氣順應',
    portraitUrl: '/src/assets/images/wpn_feather_fan_1795913692112.jpg',
    statAttribute: '악천후 디버프 해결',
    debuffCategory: 'WEATHER',
    description: '강우·강풍·안개 등 시나리오 악천후가 아군 화력·명중·기동에 주는 역보정을 해소합니다.',
    effectPerLevelLabel: '악천후 원소·원거리 약화 페널티 18% 완화 (최대 90%)',
    maxLevel: 5,
    fameCostBase: 85,
    goldCostBase: 460,
  },
  {
    id: 'tech_debuff_terrain_tread',
    branch: 'DEBUFF_CURE',
    gukgiGroup: 'GUKGI3',
    tier: 8,
    title: '험지 돌파',
    hanja: '險地突破',
    portraitUrl: '/src/assets/images/battlefield_terrain_realistic_1795613840970.jpg',
    statAttribute: '험지 지형 디버프 해결',
    debuffCategory: 'TERRAIN',
    description: '산악·강·수풀 시나리오의 이동력 소모 증가와 기병/중갑 지형 감속 페널티를 극복합니다.',
    effectPerLevelLabel: '전군 지형 방어 +3% · Lv.3 험지이동 경감 · Lv.5 험지 추가소모 무시',
    maxLevel: 5,
    fameCostBase: 95,
    goldCostBase: 520,
  },
  {
    id: 'tech_debuff_boss_seal',
    branch: 'DEBUFF_CURE',
    gukgiGroup: 'GUKGI3',
    tier: 9,
    title: '패왕 봉쇄',
    hanja: '覇王封鎖',
    portraitUrl: '/src/assets/images/talisman_xuanwu_1796836304101.jpg',
    statAttribute: '보스 패턴 · 기력강탈 해결',
    debuffCategory: 'BOSS_AURA',
    description: '시나리오 보스의 업화·천벌·혈흡·빙결 등 특수 패턴 피해와 기력 강탈을 대폭 감쇄합니다.',
    effectPerLevelLabel: '보스 고유 패턴 피해·SP 강탈 11% 경감 (최대 77%)',
    maxLevel: 7,
    fameCostBase: 110,
    goldCostBase: 610,
  },
  {
    id: 'tech_debuff_panacea',
    branch: 'DEBUFF_CURE',
    gukgiGroup: 'GUKGI3',
    tier: 10,
    title: '태평 해독진',
    hanja: '太平解毒陣',
    portraitUrl: '/src/assets/images/talisman_taiping_1796836303355.jpg',
    statAttribute: '전 디버프 자동 정화',
    debuffCategory: 'CLEANSE',
    description: '매 턴 개시 시 아군 전체에 걸린 모든 부정적 디버프를 자동 정화하고 병력을 회복합니다.',
    effectPerLevelLabel: '턴 개시 디버프 1종 정화 확률 +8% · 정화 시 HP +1% 회복',
    maxLevel: 8,
    fameCostBase: 125,
    goldCostBase: 740,
  },
];

export const IMPERIAL_RANKS: ImperialRankDef[] = [
  { rank: 1, title: '의용군 교위', hanja: '義勇校尉', requiredProvinces: 0, dailyGoldBonus: 0, allStatsPct: 0 },
  { rank: 2, title: '군국 태수', hanja: '郡國太守', requiredProvinces: 2, dailyGoldBonus: 120, allStatsPct: 3 },
  { rank: 3, title: '일주 자사', hanja: '一州刺史', requiredProvinces: 4, dailyGoldBonus: 260, allStatsPct: 6 },
  { rank: 4, title: '사방 주목', hanja: '四方州牧', requiredProvinces: 6, dailyGoldBonus: 420, allStatsPct: 9 },
  { rank: 5, title: '진국 대장군', hanja: '鎭國大將軍', requiredProvinces: 8, dailyGoldBonus: 620, allStatsPct: 12 },
  { rank: 6, title: '한실 승상', hanja: '漢室丞相', requiredProvinces: 10, dailyGoldBonus: 880, allStatsPct: 16 },
  { rank: 7, title: '천하패왕', hanja: '天下覇王', requiredProvinces: 12, dailyGoldBonus: 1300, allStatsPct: 22 },
];

export const PROVINCE_DEFS: ProvinceDef[] = [
  {
    id: 'youzhou',
    name: '유주',
    hanja: '幽州',
    tier: 1,
    regionLabel: '북방 요충 · 계현',
    factionName: '황건 북방 잔당',
    governorBossId: 'en_zhangjiao',
    escortIds: ['en_huaxiong', 'en_yanliang'],
    difficulty: 1,
    recommendedLevel: 3,
    mapX: 68,
    mapY: 16,
    neighbors: ['jizhou'],
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    enemyFormationId: 'CRANE',
    captureReward: { gold: 450, fame: 70, tickets: 1, seals: 2, lowBooks: 2 },
    dailyTributeLabel: '은화 +70 · 철광 +12 · 위명 +12',
    dailyTribute: { gold: 70, iron: 12, fame: 12 },
  },
  {
    id: 'jizhou',
    name: '기주',
    hanja: '冀州',
    tier: 1,
    regionLabel: '하북 평야 · 업성',
    factionName: '원소군 하북진',
    governorBossId: 'en_yuanshao',
    escortIds: ['en_yanliang', 'en_wenchou', 'en_gaoshun'],
    difficulty: 2,
    recommendedLevel: 5,
    mapX: 52,
    mapY: 30,
    neighbors: ['youzhou', 'qingzhou', 'yanzhou', 'sili'],
    weather: 'CLEAR',
    terrainFocus: 'PLAIN',
    enemyFormationId: 'ARROW',
    captureReward: { gold: 600, fame: 90, tickets: 1, seals: 3, horseSummon: 1 },
    dailyTributeLabel: '은화 +90 · 철광 +16 · 공훈인장 +1',
    dailyTribute: { gold: 90, iron: 16, seals: 1 },
  },
  {
    id: 'qingzhou',
    name: '청주',
    hanja: '靑州',
    tier: 1,
    regionLabel: '동해 연안 · 임치',
    factionName: '태사자 수비대',
    governorBossId: 'en_taishici',
    escortIds: ['en_ganning', 'en_huaxiong'],
    difficulty: 2,
    recommendedLevel: 6,
    mapX: 86,
    mapY: 22,
    neighbors: ['jizhou', 'xuzhou', 'yanzhou'],
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    enemyFormationId: 'FISH',
    captureReward: { gold: 650, fame: 100, stones: 4, midBooks: 1, giftWine: 2 },
    dailyTributeLabel: '은화 +85 · 목재 +18 · 위명 +15',
    dailyTribute: { gold: 85, wood: 18, fame: 15 },
  },
  {
    id: 'yanzhou',
    name: '연주',
    hanja: '兗州',
    tier: 1,
    regionLabel: '중원 북부 · 복양',
    factionName: '조조 선봉진',
    governorBossId: 'en_caoren',
    escortIds: ['en_xiahoudun', 'en_xuchu', 'en_guojia'],
    difficulty: 3,
    recommendedLevel: 8,
    mapX: 68,
    mapY: 45,
    neighbors: ['jizhou', 'qingzhou', 'xuzhou', 'yuzhou', 'sili'],
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'SQUARE',
    captureReward: { gold: 800, fame: 120, tickets: 1, seals: 3, midBooks: 2 },
    dailyTributeLabel: '은화 +110 · 철광 +18 · 명장비결 +15',
    dailyTribute: { gold: 110, iron: 18, masterBooks: 15 },
  },
  {
    id: 'xuzhou',
    name: '서주',
    hanja: '徐州',
    tier: 2,
    regionLabel: '회북 요새 · 하비',
    factionName: '함진영 최정예',
    governorBossId: 'en_gaoshun',
    escortIds: ['en_huaxiong', 'en_pangde', 'en_xuchu'],
    difficulty: 4,
    recommendedLevel: 10,
    mapX: 86,
    mapY: 47,
    neighbors: ['qingzhou', 'yanzhou', 'yuzhou', 'yangzhou'],
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'SQUARE',
    captureReward: { gold: 950, fame: 140, tickets: 2, stones: 5, classManuals: 2 },
    dailyTributeLabel: '은화 +125 · 목재 +20 · 석재 +15',
    dailyTribute: { gold: 125, wood: 20, stoneMat: 15 },
  },
  {
    id: 'yuzhou',
    name: '예주',
    hanja: '豫州',
    tier: 2,
    regionLabel: '중원 남부 · 허창',
    factionName: '허창 친위대',
    governorBossId: 'en_xuchu',
    escortIds: ['en_dianwei', 'en_caoren', 'en_guojia', 'en_xiahoudun'],
    difficulty: 5,
    recommendedLevel: 13,
    mapX: 59,
    mapY: 65,
    neighbors: ['yanzhou', 'xuzhou', 'sili', 'jingzhou', 'yangzhou'],
    weather: 'FOG',
    terrainFocus: 'PLAIN',
    enemyFormationId: 'CRESCENT',
    captureReward: { gold: 1200, fame: 170, tickets: 2, seals: 4, highBooks: 1, masterBooks: 60 },
    dailyTributeLabel: '은화 +145 · 명장비결 +25 · 위명 +20',
    dailyTribute: { gold: 145, masterBooks: 25, fame: 20 },
  },
  {
    id: 'sili',
    name: '사예(낙양)',
    hanja: '司隸',
    tier: 2,
    regionLabel: '황도 · 낙양·장안',
    factionName: '서량 철기군',
    governorBossId: 'en_pangde',
    escortIds: ['en_huaxiong', 'en_dianwei', 'en_guojia', 'en_gaoshun'],
    difficulty: 6,
    recommendedLevel: 16,
    mapX: 33,
    mapY: 40,
    neighbors: ['jizhou', 'yanzhou', 'yuzhou', 'yongzhou', 'jingzhou'],
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'ARROW',
    captureReward: { gold: 1500, fame: 220, tickets: 3, seals: 5, highBooks: 2, horseSummon: 1 },
    dailyTributeLabel: '은화 +180 · 공훈인장 +1 · 명장비결 +35',
    dailyTribute: { gold: 180, seals: 1, masterBooks: 35 },
  },
  {
    id: 'yongzhou',
    name: '옹주',
    hanja: '雍州',
    tier: 2,
    regionLabel: '서북 관중 · 기산',
    factionName: '북방 수성군',
    governorBossId: 'en_limu',
    escortIds: ['en_pangde', 'en_jiangwei', 'en_lianpo', 'en_huangzhong'],
    difficulty: 7,
    recommendedLevel: 19,
    mapX: 14,
    mapY: 23,
    neighbors: ['sili', 'yizhou'],
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    enemyFormationId: 'CRESCENT',
    captureReward: { gold: 1700, fame: 240, stones: 7, seals: 5, highBooks: 2, masterBooks: 80 },
    dailyTributeLabel: '은화 +160 · 석재 +28 · 철광 +22',
    dailyTribute: { gold: 160, stoneMat: 28, iron: 22 },
  },
  {
    id: 'jingzhou',
    name: '형주',
    hanja: '荊州',
    tier: 2,
    regionLabel: '장강 중류 · 양양·적벽',
    factionName: '형남·수군 연합',
    governorBossId: 'en_huangzhong',
    escortIds: ['en_pangtong', 'en_ganning', 'en_taishici', 'en_jiangwei'],
    difficulty: 6,
    recommendedLevel: 17,
    mapX: 37,
    mapY: 68,
    neighbors: ['sili', 'yuzhou', 'yangzhou', 'yizhou', 'jiaozhou'],
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    enemyFormationId: 'SNAKE',
    captureReward: { gold: 1550, fame: 210, tickets: 2, stones: 6, highBooks: 2, giftWine: 3 },
    dailyTributeLabel: '은화 +160 · 목재 +25 · 위명 +25',
    dailyTribute: { gold: 160, wood: 25, fame: 25 },
  },
  {
    id: 'yangzhou',
    name: '양주',
    hanja: '揚州',
    tier: 3,
    regionLabel: '강동 요충 · 건업',
    factionName: '강동 정예 수군',
    governorBossId: 'en_ganning',
    escortIds: ['en_taishici', 'en_sunwu', 'en_pangtong', 'en_huangzhong'],
    difficulty: 8,
    recommendedLevel: 22,
    mapX: 85,
    mapY: 73,
    neighbors: ['xuzhou', 'yuzhou', 'jingzhou', 'jiaozhou'],
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    enemyFormationId: 'PURSUIT',
    captureReward: { gold: 2100, fame: 280, tickets: 3, seals: 6, legendBooks: 1, masterBooks: 100 },
    dailyTributeLabel: '은화 +210 · 목재 +30 · 위명 +30',
    dailyTribute: { gold: 210, wood: 30, fame: 30 },
  },
  {
    id: 'yizhou',
    name: '익주',
    hanja: '益州',
    tier: 3,
    regionLabel: '천부지국 · 성도·남만',
    factionName: '서촉·남만 방어군',
    governorBossId: 'en_jiangwei',
    escortIds: ['en_menghuo', 'en_huangzhong', 'en_pangtong', 'en_baiqi'],
    difficulty: 9,
    recommendedLevel: 25,
    mapX: 14,
    mapY: 64,
    neighbors: ['yongzhou', 'jingzhou', 'jiaozhou'],
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    enemyFormationId: 'ANHANG',
    captureReward: { gold: 2500, fame: 340, tickets: 3, seals: 7, legendBooks: 1, horseSummon: 1 },
    dailyTributeLabel: '은화 +230 · 석재 +32 · 명장비결 +45',
    dailyTribute: { gold: 230, stoneMat: 32, masterBooks: 45 },
  },
  {
    id: 'jiaozhou',
    name: '교주',
    hanja: '交州',
    tier: 3,
    regionLabel: '남방 최전선 · 번우',
    factionName: '패왕 최후 군단',
    governorBossId: 'en_xiangyu',
    escortIds: ['en_hanxin', 'en_baiqi', 'en_sunwu', 'en_huoqubing', 'en_menghuo'],
    difficulty: 10,
    recommendedLevel: 28,
    mapX: 54,
    mapY: 86,
    neighbors: ['yizhou', 'jingzhou', 'yangzhou'],
    weather: 'WIND',
    terrainFocus: 'FOREST',
    enemyFormationId: 'ARROW',
    captureReward: { gold: 3600, fame: 500, tickets: 5, seals: 10, legendBooks: 2, masterBooks: 200 },
    dailyTributeLabel: '은화 +300 · 공훈인장 +2 · 명장비결 +60',
    dailyTribute: { gold: 300, seals: 2, masterBooks: 60 },
  },
];

export interface ProvinceTierDomesticConfig {
  tier: 1 | 2 | 3;
  tierLabel: string;
  dailyOrderDecay: number;
  rebellionThreshold: number;
  rebellionBasePct: number;
  lootBonusLabel: string;
  patrolCost: { gold: number; food: number };
  pacifyCost: { giftWine: number; herbs: number; gold: number };
  developCost: { gold: number; wood: number; iron: number; stoneMat: number };
}

export const PROVINCE_TIER_DOMESTIC_CONFIG: Record<1 | 2 | 3, ProvinceTierDomesticConfig> = {
  1: {
    tier: 1,
    tierLabel: '초급 · 안정 권역 (1군)',
    dailyOrderDecay: 3,
    rebellionThreshold: 40,
    rebellionBasePct: 8,
    lootBonusLabel: '기본 전리품 · 내정 Lv당 조공 +20% · 소비템 소량',
    patrolCost: { gold: 70, food: 18 },
    pacifyCost: { giftWine: 1, herbs: 3, gold: 40 },
    developCost: { gold: 180, wood: 20, iron: 14, stoneMat: 14 },
  },
  2: {
    tier: 2,
    tierLabel: '중급 · 요충 격전지 (2군)',
    dailyOrderDecay: 5,
    rebellionThreshold: 50,
    rebellionBasePct: 16,
    lootBonusLabel: '정예 전리품 +25% · 내정 Lv당 조공 +25% · 소비템 중량',
    patrolCost: { gold: 120, food: 32 },
    pacifyCost: { giftWine: 1, herbs: 6, gold: 90 },
    developCost: { gold: 300, wood: 35, iron: 28, stoneMat: 28 },
  },
  3: {
    tier: 3,
    tierLabel: '고난도 · 패권 전선 (3군)',
    dailyOrderDecay: 8,
    rebellionThreshold: 60,
    rebellionBasePct: 28,
    lootBonusLabel: '신화 전리품 +50% · 내정 Lv당 조공 +30% · 소비템 대량',
    patrolCost: { gold: 180, food: 50 },
    pacifyCost: { giftWine: 2, herbs: 10, gold: 150 },
    developCost: { gold: 460, wood: 55, iron: 45, stoneMat: 45 },
  },
};

export const WORLD_BOSS_DEFS: WorldBossDef[] = [
  {
    id: 'wb_xiangyu',
    name: '서초패왕 항우',
    title: '역발산기개세 패왕 군단',
    bossTemplateId: 'en_xiangyu',
    escortIds: ['en_baiqi', 'en_hanxin', 'en_huoqubing', 'en_pangde'],
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'ARROW',
    description: '전설 속 초패왕 항우가 팽성의 정예 기병과 고대 무신을 이끌고 진격합니다.',
    loreQuote: '힘은 산을 뽑고 기개는 세상을 덮으리라!',
  },
  {
    id: 'wb_zhangjiao',
    name: '천공장군 장각',
    title: '태평도 창천 강림',
    bossTemplateId: 'en_zhangjiao',
    escortIds: ['en_guojia', 'en_pangtong', 'en_dianwei', 'en_gaoshun'],
    weather: 'FOG',
    terrainFocus: 'FOREST',
    enemyFormationId: 'ANHANG',
    description: '황천의 뇌화와 오행 책략을 다루는 장각의 대현량사 친위 군단입니다.',
    loreQuote: '창천은 이미 다하였으니, 황천이 마땅히 서리라!',
  },
  {
    id: 'wb_xuchu_wei',
    name: '호치 허저 · 위왕 친위대',
    title: '허창 정예 근위 총집결',
    bossTemplateId: 'en_xuchu',
    escortIds: ['en_dianwei', 'en_caoren', 'en_xiahoudun', 'en_guojia'],
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'SQUARE',
    description: '전위와 조인, 하후돈이 곽가의 계략 아래 철벽 방진을 구축한 최강 근위대입니다.',
    loreQuote: '감히 허창 어가를 넘보는 자, 한 걸음도 물러서지 않겠다!',
  },
  {
    id: 'wb_hanxin',
    name: '국사무쌍 한신',
    title: '다다익선 대군 배수진',
    bossTemplateId: 'en_hanxin',
    escortIds: ['en_sunwu', 'en_limu', 'en_lianpo', 'en_huoqubing'],
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    enemyFormationId: 'PURSUIT',
    description: '병성 손무와 천리 기병 곽거병이 합류한 역대 병법가들의 총력 포진입니다.',
    loreQuote: '죽을 땅에 들어선 뒤에야 비로소 살아날 길이 열린다!',
  },
  {
    id: 'wb_baiqi',
    name: '살신 무안군 백기',
    title: '장평 혈곡 포위 섬멸군',
    bossTemplateId: 'en_baiqi',
    escortIds: ['en_lianpo', 'en_limu', 'en_dianwei', 'en_gaoshun'],
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    enemyFormationId: 'CRESCENT',
    description: '백전백승의 살신 백기가 산악 지형에서 퇴로를 차단하고 섬멸을 노립니다.',
    loreQuote: '전장에 자비는 없다. 살아 돌아가는 적도 남기지 않는다!',
  },
  {
    id: 'wb_sunwu',
    name: '병성 손무',
    title: '손자병법 오행 허실진',
    bossTemplateId: 'en_sunwu',
    escortIds: ['en_guojia', 'en_pangtong', 'en_jiangwei', 'en_zhangjiao'],
    weather: 'WIND',
    terrainFocus: 'FOREST',
    enemyFormationId: 'BAGUA',
    description: '기정과 허실을 자유자재로 뒤바꾸는 병성 손무의 정예 책략 연합군입니다.',
    loreQuote: '지피지기면 백전불태라. 승패는 싸우기 전에 이미 정해졌다!',
  },
  {
    id: 'wb_huoqubing',
    name: '표기장군 곽거병',
    title: '막북 질풍 천리기병단',
    bossTemplateId: 'en_huoqubing',
    escortIds: ['en_xiahoudun', 'en_pangde', 'en_yanliang', 'en_ganning'],
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    enemyFormationId: 'PURSUIT',
    description: '천리를 질주해 적 본진을 단숨에 분쇄하는 곽거병의 초고속 기마 군단입니다.',
    loreQuote: '흉노가 남아 있는 한, 어찌 내 집을 돌볼 겨를이 있으랴!',
  },
  {
    id: 'wb_limu_lianpo',
    name: '북방 철벽 이목 · 염파',
    title: '조나라 쌍벽 불패 수성진',
    bossTemplateId: 'en_limu',
    escortIds: ['en_lianpo', 'en_caoren', 'en_huangzhong', 'en_taishici'],
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'IRON_BUCKET',
    description: '명장 이목과 노익장 염파가 난공불락의 성채를 지키며 반격을 노립니다.',
    loreQuote: '우리가 관문을 지키는 한, 어떤 대군도 한 치를 넘지 못한다!',
  },
];

export const WORLD_BOSS_MILESTONES: WorldBossMilestoneDef[] = [
  {
    id: 'wb_ms_1',
    pointsRequired: 120,
    label: '선봉 타격상',
    reward: { gold: 400, stones: 3, seals: 2 },
  },
  {
    id: 'wb_ms_2',
    pointsRequired: 350,
    label: '정예 토벌상',
    reward: { gold: 750, tickets: 1, midBooks: 2 },
  },
  {
    id: 'wb_ms_3',
    pointsRequired: 700,
    label: '패왕 대적상',
    reward: { gold: 1200, tickets: 2, seals: 4, highBooks: 1 },
  },
  {
    id: 'wb_ms_4',
    pointsRequired: 1200,
    label: '천하 무위상',
    reward: { gold: 1800, seals: 6, masterBooks: 150, horseSummon: 1 },
  },
  {
    id: 'wb_ms_5',
    pointsRequired: 2000,
    label: '무쌍 패왕 정복상',
    reward: { gold: 3000, tickets: 3, seals: 8, legendBooks: 2, masterBooks: 250 },
  },
  {
    id: 'wb_ms_6',
    pointsRequired: 3000,
    label: '천하 수라 평정상',
    reward: { gold: 4200, tickets: 4, seals: 12, legendBooks: 2, masterBooks: 360 },
  },
  {
    id: 'wb_ms_7',
    pointsRequired: 4400,
    label: '태고 명장 제압상',
    reward: { gold: 5600, tickets: 5, seals: 16, legendBooks: 3, horseSummon: 1, masterBooks: 480 },
  },
  {
    id: 'wb_ms_8',
    pointsRequired: 6000,
    label: '신화 절명 패왕상',
    reward: { gold: 8000, tickets: 7, seals: 22, legendBooks: 4, horseSummon: 2, masterBooks: 650 },
  },
];

export const IMPERIAL_EVENT_DEFS: ImperialEventDef[] = [
  {
    id: 'evt_refugees',
    title: '성문 앞 유랑 민초의 청원',
    categoryLabel: '내정 · 민심',
    description: '전란을 피해 치소 밖으로 피난민 행렬이 당도했습니다. 어떻게 조치하시겠습니까?',
    optionA: {
      label: '관창을 열어 수용 (은화 -120)',
      summary: '민심 +10 · 위명 +40 · 병종교본 +1',
      costGold: 120,
      reward: { fame: 40, classManuals: 1 },
      supportDelta: 10,
    },
    optionB: {
      label: '질서 정돈 및 병참 노역 징발',
      summary: '치안 +8 · 목재 +35 · 석재 +30',
      reward: { wood: 35, stoneMat: 30 },
      orderDelta: 8,
    },
  },
  {
    id: 'evt_western_caravan',
    title: '서역 대상의 진귀한 보물',
    categoryLabel: '상업 · 군수',
    description: '비단길을 건너온 대상이 병서와 제련석을 내놓았습니다.',
    optionA: {
      label: '자금을 들여 매입 (은화 -220)',
      summary: '제련석 +4 · 중급병서 +1 · 명장비결 +40',
      costGold: 220,
      reward: { stones: 4, midBooks: 1, masterBooks: 40 },
    },
    optionB: {
      label: '관문을 열어 통행세 징수',
      summary: '은화 +260 · 치안 +3',
      reward: { gold: 260 },
      orderDelta: 3,
    },
  },
  {
    id: 'evt_warhorse_rumor',
    title: '변방 준마 무리 출현',
    categoryLabel: '군비 · 마정',
    description: '서량 초원 지대에서 혈통 좋은 명마 무리가 목격되었다는 첩보가 들어왔습니다.',
    optionA: {
      label: '포획대 파견 (은화 -240)',
      summary: '명마소환패 +1 · 사료 +3 · 위명 +25',
      costGold: 240,
      reward: { horseSummon: 1, horseFeed: 3, fame: 25 },
    },
    optionB: {
      label: '정보를 판매해 군자금 확보',
      summary: '은화 +220 · 공훈인장 +1',
      reward: { gold: 220, seals: 1 },
    },
  },
  {
    id: 'evt_defector',
    title: '적진 밀사의 내응 제의',
    categoryLabel: '첩보 · 군사',
    description: '적군의 보급 대장이 밤을 틈타 귀순 의사를 타진해 왔습니다.',
    optionA: {
      label: '후한 상금으로 포섭 (은화 -180)',
      summary: '등용패 +1 · 위명 +50 · 공훈인장 +2',
      costGold: 180,
      reward: { tickets: 1, fame: 50, seals: 2 },
    },
    optionB: {
      label: '위장 귀순 경계 후 기율 엄단',
      summary: '치안 +10 · 철광 +45 · 공훈인장 +1',
      reward: { iron: 45, seals: 1 },
      orderDelta: 10,
    },
  },
  {
    id: 'evt_hermit_scholar',
    title: '산중 은사의 병법 강론',
    categoryLabel: '학문 · 인재',
    description: '명성이 높은 은거 선비가 치소 장수들의 무예와 병법을 시험하고자 찾아왔습니다.',
    optionA: {
      label: '전군 연무 대회 개최 (은화 -150)',
      summary: '명장비결 +90 · 병서 잔편 +6 · 위명 +35',
      costGold: 150,
      reward: { masterBooks: 90, fragments: 6, fame: 35 },
    },
    optionB: {
      label: '두강주 연회로 예우',
      summary: '두강주 +2 · 민심 +6 · 위명 +25',
      reward: { giftWine: 2, fame: 25 },
      supportDelta: 6,
    },
  },
  {
    id: 'evt_rich_harvest',
    title: '성내 풍년과 군량 잉여',
    categoryLabel: '내정 · 경제',
    description: '올가을 기상이 순조로워 치소 일대에 넉넉한 수확이 거두어졌습니다.',
    optionA: {
      label: '백성에게 감세하고 성대히 베품',
      summary: '민심 +12 · 위명 +45 · 등용패 +1',
      reward: { fame: 45, tickets: 1 },
      supportDelta: 12,
    },
    optionB: {
      label: '국고에 비축해 군비 확충',
      summary: '은화 +380 · 목재 +30 · 철광 +25',
      reward: { gold: 380, wood: 30, iron: 25 },
    },
  },
  {
    id: 'evt_blacksmith_master',
    title: '명장 야철공의 치소 방문',
    categoryLabel: '공방 · 단조',
    description: '강동의 명장 대장장이가 치소를 지나며 제련 비법을 전수하겠다고 합니다.',
    optionA: {
      label: '대장간 가동 지원 (은화 -160)',
      summary: '제련석 +5 · 철광 +40 · 석재 +35',
      costGold: 160,
      reward: { stones: 5, iron: 40, stoneMat: 35 },
    },
    optionB: {
      label: '장비 수리 의뢰 및 보답',
      summary: '공훈인장 +2 · 명장비결 +45',
      reward: { seals: 2, masterBooks: 45 },
    },
  },
  {
    id: 'evt_bandit_raid',
    title: '산적 무리의 보급로 출몰',
    categoryLabel: '치안 · 토벌',
    description: '치소 외곽 산적들이 상단을 위협하고 있습니다.',
    optionA: {
      label: '기병대 토벌 출격',
      summary: '치안 +12 · 은화 +240 · 초급병서 +2',
      reward: { gold: 240, lowBooks: 2 },
      orderDelta: 12,
    },
    optionB: {
      label: '귀순 권유 및 정예 편입',
      summary: '민심 +6 · 병종교본 +2 · 위명 +30',
      reward: { classManuals: 2, fame: 30 },
      supportDelta: 6,
    },
  },
];

export interface EnemyDifficultyMilitiaInfo {
  pct: number;
  label: string;
}

/**
 * Smart difficulty-scaled militia curve for enemy armies across difficulties 1–15.
 * Early/standard tiers (1–3) stay clean (0%) so players aren't penalized on step-up difficulties.
 */
export function getEnemyDifficultyMilitiaInfo(
  difficulty: number,
  isBoss = false
): EnemyDifficultyMilitiaInfo {
  if (difficulty <= 3) return { pct: 0, label: '' };
  if (difficulty <= 5) {
    return isBoss ? { pct: 14, label: '관군 의병' } : { pct: 8, label: '관군 의병' };
  }
  if (difficulty <= 8) {
    return isBoss ? { pct: 24, label: '향토 의병' } : { pct: 15, label: '향토 의병' };
  }
  if (difficulty <= 11) {
    return isBoss ? { pct: 32, label: '결사 의병' } : { pct: 22, label: '결사 의병' };
  }
  return isBoss ? { pct: 40, label: '총동원 의병' } : { pct: 28, label: '총동원 의병' };
}

export interface ProvinceCampaignAct {
  act: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  provinceIds: string[];
  accent: string;
}

export const PROVINCE_CAMPAIGN_ACTS: ProvinceCampaignAct[] = [
  {
    act: 1,
    title: '제1장 · 하북 평정',
    subtitle: '유주·기주·청주 요충 장악',
    provinceIds: ['youzhou', 'jizhou', 'qingzhou'],
    accent: '#5ED098',
  },
  {
    act: 2,
    title: '제2장 · 중원 쟁패',
    subtitle: '연주·서주·예주 격전',
    provinceIds: ['yanzhou', 'xuzhou', 'yuzhou'],
    accent: '#F2C15A',
  },
  {
    act: 3,
    title: '제3장 · 황도·강남',
    subtitle: '사예·옹주·형주 관문 돌파',
    provinceIds: ['sili', 'yongzhou', 'jingzhou'],
    accent: '#7DD3FC',
  },
  {
    act: 4,
    title: '제4장 · 천하 결전',
    subtitle: '양주·익주·교주 삼분 종결',
    provinceIds: ['yangzhou', 'yizhou', 'jiaozhou'],
    accent: '#FB7185',
  },
];

export interface ProvinceScenarioLore {
  act: 1 | 2 | 3 | 4;
  chapterTitle: string;
  quote: string;
  tacticalHint: string;
}

export const PROVINCE_SCENARIO_LORE: Record<string, ProvinceScenarioLore> = {
  youzhou: {
    act: 1,
    chapterTitle: '황건 잔당 소탕 · 북방 거병',
    quote: '“창천이 기울었으니 백성을 지킬 기치를 세워라!”',
    tacticalHint: '초원 중앙 돌파와 좌우 숲 매복을 활용해 선봉을 각개격파하세요.',
  },
  jizhou: {
    act: 1,
    chapterTitle: '업성 대회전 · 하북 평야',
    quote: '“하북을 얻는 자가 천하의 곡창과 명마를 얻으리라.”',
    tacticalHint: '여울(물가)과 강줄기를 끼고 기병 돌격 경로를 차단하세요.',
  },
  qingzhou: {
    act: 1,
    chapterTitle: '동해 연안 상륙 · 임치 공략',
    quote: '“바다와 강이 맞닿은 땅, 수전을 제압하는 자가 이긴다.”',
    tacticalHint: '넓은 물가와 강 지형에서는 수공·수군 적응 부대가 크게 유리합니다.',
  },
  yanzhou: {
    act: 2,
    chapterTitle: '복양 화공전 · 조조 선봉 저지',
    quote: '“성채를 등진 철벽 방진, 측면을 흔들어 균열을 내라.”',
    tacticalHint: '늪지대를 우회해 성채 정면과 숲 우회로를 동시에 압박하세요.',
  },
  xuzhou: {
    act: 2,
    chapterTitle: '하비성 수공전 · 함진영 격파',
    quote: '“물길이 성벽을 감싸니 적의 중장 보병이 움직일 수 없으리.”',
    tacticalHint: '물가와 늪을 활용해 적 방진의 기동력을 묶은 뒤 원거리로 제압하세요.',
  },
  yuzhou: {
    act: 2,
    chapterTitle: '허창 쟁탈전 · 천자를 향한 진군',
    quote: '“중원의 심장을 장악하면 천하의 대의가 자연히 따른다.”',
    tacticalHint: '초원 기동전과 남측 늪지 우회 기습을 결합해 초승달진을 무너뜨리세요.',
  },
  sili: {
    act: 3,
    chapterTitle: '황도 낙양 탈환 · 서량 철기 격돌',
    quote: '“낙양의 종소리가 다시 울리는 날, 난세의 주인이 정해진다.”',
    tacticalHint: '적 기병은 늪·물가에서 약화됩니다. 수변 거점을 선점해 반격하세요.',
  },
  yongzhou: {
    act: 3,
    chapterTitle: '기산 출병 · 서북 험로 돌파',
    quote: '“깎아지른 산맥과 깊은 숲을 지나야 관중의 평야가 열린다.”',
    tacticalHint: '산악 고지와 숲의 방어 보정을 확보하고 매복 책략을 전개하세요.',
  },
  jingzhou: {
    act: 3,
    chapterTitle: '장강 적벽 회랑 · 형남 수륙 결전',
    quote: '“동남풍이 불고 장강이 붉게 물드니 천하가 셋으로 갈리리라.”',
    tacticalHint: '장강·물가·늪이 교차합니다. 수군·화공 연계를 적극 활용하세요.',
  },
  yangzhou: {
    act: 4,
    chapterTitle: '강동 건업 총공세 · 삼각주 돌파',
    quote: '“강동의 거센 물살조차 천하를 품은 대군을 막지 못하리라!”',
    tacticalHint: '강과 늪이 얽힌 삼각주에서 적 의병 증원을 고려해 화력을 집중하세요.',
  },
  yizhou: {
    act: 4,
    chapterTitle: '천부지국 성도 · 남만 비경 정벌',
    quote: '“촉도의 험난함도 백성의 뜻과 지략 앞에서는 평지가 된다.”',
    tacticalHint: '산악·밀림·독늪이 연속됩니다. 둔화 대비와 원거리 책략이 핵심입니다.',
  },
  jiaozhou: {
    act: 4,
    chapterTitle: '패왕 최후의 전장 · 천하통일 완성',
    quote: '“모든 강과 산을 건너 마침내 12주 일통의 대업을 이루라!”',
    tacticalHint: '밀림·늪·수변이 어우러진 최종전입니다. 총력 진형과 명장 버프를 총동원하세요.',
  },
};

function buildProvinceTerrainMap(prov: ProvinceDef): TerrainType[][] {
  const tiles: TerrainType[][] = Array.from({ length: 6 }, () =>
    Array.from({ length: 14 }, () => 'PLAIN' as TerrainType)
  );
  const set = (x: number, y: number, t: TerrainType) => {
    if (y >= 0 && y < 6 && x >= 0 && x < 14) tiles[y][x] = t;
  };

  // Classic ally flank cover & enemy stronghold battlements
  set(0, 0, 'FOREST');
  set(0, 5, 'FOREST');
  set(1, 0, 'FOREST');
  set(1, 5, 'FOREST');
  set(11, 1, 'FORTRESS');
  set(11, 4, 'FORTRESS');

  switch (prov.id) {
    case 'youzhou':
      // Open northern meadow with twin forest ambush pockets & a shallow ford
      set(4, 0, 'FOREST'); set(5, 0, 'FOREST'); set(4, 5, 'FOREST'); set(5, 5, 'FOREST');
      set(7, 1, 'WATERSIDE'); set(7, 2, 'RIVER'); set(7, 3, 'WATERSIDE');
      set(8, 2, 'WATERSIDE'); set(6, 4, 'FOREST'); set(9, 4, 'SWAMP');
      break;
    case 'jizhou':
      // Hebei plains split by Yellow River ford & flanking wetlands
      for (let y = 0; y < 6; y++) {
        if (y === 2 || y === 3) { set(6, y, 'WATERSIDE'); set(7, y, 'WATERSIDE'); }
        else { set(6, y, 'RIVER'); set(7, y, 'WATERSIDE'); }
      }
      set(5, 0, 'SWAMP'); set(5, 5, 'SWAMP');
      set(9, 1, 'FOREST'); set(9, 4, 'FOREST');
      break;
    case 'qingzhou':
      // Coastal East Sea bay with sandy waterside & reed marshes
      for (let y = 0; y < 6; y++) {
        set(6, y, 'WATERSIDE');
        set(7, y, y === 1 || y === 4 ? 'WATERSIDE' : 'RIVER');
        set(8, y, 'WATERSIDE');
      }
      set(4, 0, 'SWAMP'); set(5, 0, 'SWAMP'); set(5, 5, 'FOREST'); set(9, 5, 'SWAMP');
      set(3, 2, 'FOREST');
      break;
    case 'yanzhou':
      // Puyang siege with swamps guarding the south approach & forests north
      set(4, 0, 'FOREST'); set(5, 1, 'FOREST'); set(6, 0, 'FOREST');
      set(5, 4, 'SWAMP'); set(6, 4, 'SWAMP'); set(6, 5, 'SWAMP'); set(7, 5, 'SWAMP');
      set(8, 2, 'FORTRESS'); set(8, 3, 'WATERSIDE'); set(9, 3, 'RIVER'); set(9, 4, 'WATERSIDE');
      break;
    case 'xuzhou':
      // Xiapi flooded valley — waterside moats + heavy swamp flanks
      for (let y = 1; y <= 4; y++) {
        set(6, y, 'RIVER');
        set(5, y, 'WATERSIDE');
        set(7, y, 'WATERSIDE');
      }
      set(4, 0, 'SWAMP'); set(5, 0, 'SWAMP'); set(8, 5, 'SWAMP'); set(7, 5, 'SWAMP');
      set(9, 0, 'FOREST'); set(10, 2, 'FORTRESS'); set(10, 3, 'FORTRESS');
      break;
    case 'yuzhou':
      // Xuchang royal plains with twin swamps & forest ridge
      set(4, 2, 'FOREST'); set(4, 3, 'FOREST');
      set(6, 0, 'SWAMP'); set(7, 0, 'SWAMP'); set(6, 5, 'SWAMP'); set(7, 5, 'SWAMP');
      set(8, 1, 'WATERSIDE'); set(8, 2, 'WATERSIDE'); set(9, 2, 'RIVER');
      set(9, 4, 'FOREST'); set(10, 1, 'FORTRESS');
      break;
    case 'sili':
      // Luoyang imperial approach — mountain ridges + river moat + fortress
      set(4, 0, 'MOUNTAIN'); set(5, 0, 'MOUNTAIN'); set(4, 5, 'MOUNTAIN'); set(5, 5, 'MOUNTAIN');
      set(7, 1, 'RIVER'); set(7, 2, 'WATERSIDE'); set(7, 3, 'WATERSIDE'); set(7, 4, 'RIVER');
      set(6, 2, 'WATERSIDE'); set(8, 4, 'SWAMP'); set(9, 1, 'FORTRESS'); set(10, 4, 'FORTRESS');
      break;
    case 'yongzhou':
      // Mount Qi rugged alpine pass & ambush woods
      set(4, 0, 'MOUNTAIN'); set(5, 0, 'MOUNTAIN'); set(6, 1, 'MOUNTAIN');
      set(4, 5, 'MOUNTAIN'); set(5, 5, 'MOUNTAIN'); set(6, 4, 'MOUNTAIN');
      set(7, 2, 'FOREST'); set(8, 3, 'FOREST'); set(8, 0, 'FOREST'); set(8, 5, 'FOREST');
      set(9, 2, 'WATERSIDE'); set(9, 3, 'SWAMP');
      break;
    case 'jingzhou':
      // Yangtze / Red Cliffs wide waterway + wetlands
      for (let y = 0; y < 6; y++) {
        set(5, y, 'WATERSIDE');
        set(6, y, y === 2 ? 'WATERSIDE' : 'RIVER');
        set(7, y, y === 3 ? 'WATERSIDE' : 'RIVER');
        set(8, y, 'WATERSIDE');
      }
      set(4, 1, 'SWAMP'); set(4, 4, 'SWAMP'); set(9, 0, 'FOREST'); set(9, 5, 'SWAMP');
      break;
    case 'yangzhou':
      // Jiangdong delta — meandering river, broad waterside, deep bog
      for (let y = 0; y < 6; y++) {
        set(6, y, y === 1 || y === 4 ? 'WATERSIDE' : 'RIVER');
        set(7, y, 'WATERSIDE');
      }
      set(4, 0, 'SWAMP'); set(5, 0, 'SWAMP'); set(5, 5, 'SWAMP');
      set(8, 1, 'SWAMP'); set(8, 4, 'SWAMP'); set(9, 2, 'FOREST'); set(9, 3, 'FOREST');
      break;
    case 'yizhou':
      // Chengdu & Nanman highlands — mountain passes, jungle, poison bog
      set(4, 0, 'MOUNTAIN'); set(4, 1, 'FOREST'); set(5, 0, 'MOUNTAIN');
      set(4, 5, 'MOUNTAIN'); set(5, 5, 'SWAMP'); set(6, 4, 'SWAMP'); set(6, 5, 'SWAMP');
      set(7, 1, 'FOREST'); set(7, 2, 'SWAMP'); set(8, 2, 'FOREST'); set(8, 3, 'MOUNTAIN');
      set(9, 0, 'MOUNTAIN'); set(9, 4, 'WATERSIDE'); set(9, 5, 'RIVER');
      break;
    case 'jiaozhou':
    default:
      // Southern finale — dense jungle, tropical swamp, river crossing & citadel
      for (let x = 3; x <= 9; x++) {
        if ((x + 0) % 2 === 0) set(x, 0, 'FOREST');
        if ((x + 1) % 2 === 0) set(x, 5, 'FOREST');
      }
      set(4, 2, 'SWAMP'); set(5, 2, 'SWAMP'); set(5, 3, 'SWAMP');
      set(6, 1, 'WATERSIDE'); set(6, 2, 'RIVER'); set(6, 3, 'RIVER'); set(6, 4, 'WATERSIDE');
      set(7, 2, 'WATERSIDE'); set(7, 3, 'SWAMP');
      set(8, 1, 'FOREST'); set(8, 4, 'FOREST'); set(9, 2, 'FORTRESS'); set(9, 3, 'FORTRESS');
      break;
  }

  return tiles;
}

export function buildProvinceSiegeMission(provinceId: string): MissionDef {
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId) ?? PROVINCE_DEFS[0];
  const bossTpl = ENEMY_TEMPLATES[prov.governorBossId] ?? Object.values(ENEMY_TEMPLATES)[0];
  const lore = PROVINCE_SCENARIO_LORE[prov.id];
  const tiles = buildProvinceTerrainMap(prov);

  const coords = [
    { x: 13, y: 2 },
    { x: 12, y: 1 },
    { x: 12, y: 4 },
    { x: 13, y: 3 },
    { x: 13, y: 0 },
    { x: 13, y: 5 },
  ];
  const elements: ElementType[] = ['FIRE', 'WATER', 'WOOD', 'METAL', 'EARTH'];
  const enemyIds = [prov.governorBossId, ...prov.escortIds].slice(0, 6);

  const enemies = enemyIds.map((tid, idx) => {
    const tpl = ENEMY_TEMPLATES[tid] ?? bossTpl;
    const isBoss = idx === 0;
    const coord = coords[idx] ?? { x: 12, y: idx % 6 };
    const cls: TroopClassId = tpl.defaultClass;
    const fam = TROOP_CLASSES[cls].family;
    const roleTag: '선봉' | '돌격' | '궁수' | '책사' | '총수' = isBoss
      ? '총수'
      : fam === 'ARCHER'
      ? '궁수'
      : fam === 'STRATEGIST'
      ? '책사'
      : fam === 'CAVALRY'
      ? '돌격'
      : '선봉';

    return {
      enemyTemplateId: tpl.id,
      name: tpl.name,
      title: tpl.title,
      era: tpl.era,
      troopClass: cls,
      roleTag,
      element: isBoss ? tpl.element : elements[(idx + prov.difficulty) % elements.length],
      level: prov.recommendedLevel + (isBoss ? 2 : 0),
      isBoss,
      equippedSkillIds: [...tpl.equippedSkillIds].slice(0, 5),
      skillGradeLevel: Math.min(8, Math.max(1, Math.ceil(prov.difficulty * 0.8))),
      x: coord.x,
      y: coord.y,
    };
  });

  const enemyMilitia = getEnemyDifficultyMilitiaInfo(prov.difficulty, false);

  return {
    id: `province_siege_${prov.id}`,
    title: `${prov.name}(${prov.hanja}) 공성전`,
    region: prov.regionLabel,
    category: 'PEOPLES_REBELLION',
    type: 'SIEGE',
    difficulty: prov.difficulty,
    recommendedLevel: prov.recommendedLevel,
    weather: prov.weather,
    terrainFocus: prov.terrainFocus,
    provinceId: prov.id,
    enemyFormationId: prov.enemyFormationId,
    tacticalDoctrine: `${prov.factionName} · ${lore?.chapterTitle ?? '영지 쟁탈전'}`,
    tacticalDoctrineDesc: `${prov.name}를 점령하면 매일 ${prov.dailyTributeLabel} 조공이 자동 입금됩니다.${
      enemyMilitia.pct > 0 ? ` (난이도 의병: 적 +${enemyMilitia.pct}%)` : ''
    }`,
    bonusDropHint: `첫 점령 특전 · ${prov.dailyTributeLabel}`,
    description: `${lore ? `${lore.quote} ` : ''}${prov.regionLabel}을 장악한 ${prov.factionName} 총수 ${bossTpl.name}을 격파하고 ${prov.name}를 아군 영토로 복속시키세요.`,
    rewardsPreview: {
      gold: 300 + prov.difficulty * 120,
      fame: 45 + prov.difficulty * 15,
      stones: 2 + Math.floor(prov.difficulty / 2),
      wood: 25 + prov.difficulty * 8,
      iron: 25 + prov.difficulty * 8,
      stoneMat: 25 + prov.difficulty * 8,
      exp: 0,
      lootTier: prov.difficulty >= 8 ? 'LEGENDARY' : prov.difficulty >= 5 ? 'EPIC' : prov.difficulty >= 3 ? 'RARE' : 'COMMON',
    },
    enemies,
    tiles,
  };
}

export type WorldBossTier = 1 | 2 | 3 | 4 | 5;

export function buildWorldBossMission(bossId: string, tier: WorldBossTier): MissionDef {
  const boss = WORLD_BOSS_DEFS.find((b) => b.id === bossId) ?? WORLD_BOSS_DEFS[0];
  const bossTpl = ENEMY_TEMPLATES[boss.bossTemplateId] ?? Object.values(ENEMY_TEMPLATES)[0];
  const diffMap: Record<WorldBossTier, MissionDifficulty> = { 1: 4, 2: 7, 3: 10, 4: 12, 5: 14 };
  const lvMap: Record<WorldBossTier, number> = { 1: 11, 2: 21, 3: 33, 4: 42, 5: 52 };
  const tierLabelMap: Record<WorldBossTier, string> = {
    1: '정예 토벌',
    2: '패왕 토벌',
    3: '무신 극한',
    4: '천하 수라',
    5: '신화 절명',
  };
  const tierLabel = tierLabelMap[tier];
  const difficulty = diffMap[tier];
  const recLevel = lvMap[tier];

  const tiles: TerrainType[][] = Array.from({ length: 6 }, (_, y) =>
    Array.from({ length: 14 }, (_, x) => {
      if (x <= 1) return 'PLAIN';
      if (boss.terrainFocus === 'FORTRESS' && x >= 11 && (y === 1 || y === 4)) return 'FORTRESS';
      if (boss.terrainFocus === 'RIVER' && x === 6 && y >= 1 && y <= 4) return 'RIVER';
      if (boss.terrainFocus === 'MOUNTAIN' && (x === 7 || x === 8) && (y === 0 || y === 5)) return 'MOUNTAIN';
      if (boss.terrainFocus === 'FOREST' && (x + y) % 3 === 0) return 'FOREST';
      return 'PLAIN';
    })
  );

  const coords = [
    { x: 13, y: 2 },
    { x: 12, y: 1 },
    { x: 12, y: 4 },
    { x: 13, y: 1 },
    { x: 13, y: 4 },
    { x: 13, y: 3 },
    { x: 12, y: 2 },
  ];
  const baseEnemyIds = [boss.bossTemplateId, ...boss.escortIds].slice(0, 5);
  const enemyIds =
    tier >= 5
      ? [...baseEnemyIds, boss.escortIds[0], boss.escortIds[1]]
      : tier >= 3
      ? [...baseEnemyIds, boss.escortIds[0]]
      : baseEnemyIds;
  const enemies = enemyIds.map((tid, idx) => {
    const tpl = ENEMY_TEMPLATES[tid] ?? bossTpl;
    const isBoss = idx === 0;
    const coord = coords[idx] ?? { x: 13, y: idx % 6 };
    const cls: TroopClassId = tpl.defaultClass;
    return {
      enemyTemplateId: tpl.id,
      name: tpl.name,
      title: tpl.title,
      era: tpl.era,
      troopClass: cls,
      roleTag: (isBoss ? '총수' : '선봉') as '총수' | '선봉',
      element: tpl.element,
      level: recLevel + (isBoss ? (tier >= 4 ? 4 : 3) : 0),
      isBoss,
      equippedSkillIds: Array.from(new Set([...tpl.equippedSkillIds, 'tac_iron_aegis'])).slice(0, 6),
      skillGradeLevel: tier === 5 ? 12 : tier === 4 ? 10 : tier === 3 ? 9 : tier === 2 ? 6 : 4,
      x: coord.x,
      y: coord.y,
    };
  });

  return {
    id: `raid_boss_${boss.id}_t${tier}`,
    title: `[패왕 토벌] ${boss.name} · ${tierLabel}`,
    region: boss.title,
    category: 'HERO_PATH',
    type: 'SIEGE',
    difficulty,
    recommendedLevel: recLevel,
    weather: boss.weather,
    terrainFocus: boss.terrainFocus,
    raidBossId: boss.id,
    enemyFormationId: boss.enemyFormationId,
    tacticalDoctrine: `${boss.title} (${tierLabel})`,
    tacticalDoctrineDesc: '패왕 토벌전은 승패와 무관하게 토벌 전공 점수를 획득하며, 금일 수배 보스 공략 시 전공 +25% 보너스를 받습니다.',
    bonusDropHint: `토벌 점수 획득 · 누적 마일스톤 보상`,
    description: boss.description,
    rewardsPreview: {
      gold: 400 + tier * 420,
      fame: 60 + tier * 60,
      stones: 2 + tier * 3,
      wood: 30 * tier,
      iron: 30 * tier,
      stoneMat: 30 * tier,
      exp: 0,
      lootTier: tier >= 3 ? 'LEGENDARY' : tier === 2 ? 'EPIC' : 'RARE',
    },
    enemies,
    tiles,
  };
}

export const CITADEL_MILESTONES: CitadelMilestoneDef[] = [
  {
    id: 'cm_lv10',
    title: '성곽 요새화 기틀',
    description: '치소 13개 시설 총합 레벨 Lv.10 달성',
    metric: 'TOTAL_LEVEL',
    target: 10,
    reward: { gold: 450, wood: 45, iron: 45, stoneMat: 45, tickets: 1 },
  },
  {
    id: 'cm_officers4',
    title: '백관 분담 정무',
    description: '치소 시설 관원 4명 이상 동시 배속',
    metric: 'ASSIGNED_OFFICERS',
    target: 4,
    reward: { gold: 500, fame: 40, stones: 3, lowBooks: 2 },
  },
  {
    id: 'cm_adj3',
    title: '문명 구획 연계망',
    description: '치소 문명 인접 시너지 3개 이상 동시 활성화',
    metric: 'ACTIVE_SYNERGY',
    target: 3,
    reward: { gold: 700, seals: 3, classManuals: 2, horseSummon: 1 },
  },
  {
    id: 'cm_lv25',
    title: '중원 거점 웅성',
    description: '치소 13개 시설 총합 레벨 Lv.25 달성',
    metric: 'TOTAL_LEVEL',
    target: 25,
    reward: { gold: 950, wood: 80, iron: 80, stoneMat: 80, masterBooks: 60, tickets: 2 },
  },
  {
    id: 'cm_wall2500',
    title: '철옹성 성방 축성',
    description: '치소 총 성방력 2,500 이상 달성',
    metric: 'WALL_DEFENSE',
    target: 2500,
    reward: { gold: 1200, stones: 6, seals: 4, midBooks: 2 },
  },
  {
    id: 'cm_lv45',
    title: '패업 왕도 완성',
    description: '치소 13개 시설 총합 레벨 Lv.45 달성',
    metric: 'TOTAL_LEVEL',
    target: 45,
    reward: { gold: 2000, fame: 150, masterBooks: 150, tickets: 3, legendBooks: 1 },
  },
];

export function buildCitadelDefenseMission(day: number, castleTotalLv: number): MissionDef {
  const recLevel = Math.max(4, Math.min(35, 3 + Math.floor(day * 1.1) + Math.floor(castleTotalLv / 6)));
  const difficulty = Math.max(2, Math.min(9, Math.ceil(recLevel / 4))) as MissionDifficulty;

  // Ally side (x <= 1) stands on fortified Citadel ramparts
  const tiles: TerrainType[][] = Array.from({ length: 6 }, (_, y) =>
    Array.from({ length: 14 }, (_, x) => {
      if (x <= 1) return 'FORTRESS';
      if (x === 6 && (y === 1 || y === 4)) return 'RIVER';
      if (x === 7 && (y === 0 || y === 5)) return 'FOREST';
      return 'PLAIN';
    })
  );

  const raidPool = ['en_huaxiong', 'en_yanliang', 'en_wenchou', 'en_gaoshun', 'en_xuchu', 'en_pangde', 'en_dianwei'];
  const bossIdx = Math.max(0, day - 1) % raidPool.length;
  const enemyIds = [
    raidPool[bossIdx],
    raidPool[(bossIdx + 1) % raidPool.length],
    raidPool[(bossIdx + 2) % raidPool.length],
    raidPool[(bossIdx + 3) % raidPool.length],
    raidPool[(bossIdx + 4) % raidPool.length],
  ];

  const coords = [
    { x: 13, y: 2 },
    { x: 12, y: 1 },
    { x: 12, y: 4 },
    { x: 13, y: 1 },
    { x: 13, y: 4 },
  ];

  const enemies = enemyIds.map((tid, idx) => {
    const fallback = Object.values(ENEMY_TEMPLATES)[0];
    const tpl = ENEMY_TEMPLATES[tid] ?? fallback;
    const isBoss = idx === 0;
    const coord = coords[idx] ?? { x: 12, y: idx % 6 };
    const cls: TroopClassId = tpl.defaultClass;
    const fam = TROOP_CLASSES[cls].family;
    const roleTag: '선봉' | '돌격' | '궁수' | '책사' | '총수' = isBoss
      ? '총수'
      : fam === 'ARCHER'
      ? '궁수'
      : fam === 'STRATEGIST'
      ? '책사'
      : fam === 'CAVALRY'
      ? '돌격'
      : '선봉';

    return {
      enemyTemplateId: tpl.id,
      name: tpl.name,
      title: tpl.title,
      era: tpl.era,
      troopClass: cls,
      roleTag,
      element: tpl.element,
      level: recLevel + (isBoss ? 2 : 0),
      isBoss,
      equippedSkillIds: [...tpl.equippedSkillIds].slice(0, 5),
      skillGradeLevel: Math.min(7, Math.max(1, Math.ceil(difficulty * 0.75))),
      x: coord.x,
      y: coord.y,
    };
  });

  const bossName = enemies[0]?.name ?? '적장';

  return {
    id: `citadel_defense_d${day}`,
    title: `[치소 방어전] ${bossName} 약탈대 격퇴`,
    region: '주공 치소 외곽',
    category: 'PEOPLES_REBELLION',
    type: 'SIEGE',
    difficulty,
    recommendedLevel: recLevel,
    weather: day % 3 === 0 ? 'RAIN' : day % 3 === 1 ? 'CLEAR' : 'WIND',
    terrainFocus: 'FORTRESS',
    isCitadelDefense: true,
    enemyFormationId: 'ARROW',
    tacticalDoctrine: '아군 성벽 방어전 · 치안/민심 사수',
    tacticalDoctrineDesc: '아군 시작 진영이 모두 [요새] 지형으로 배치되어 방어·회피·지형 회복 혜택을 받습니다.',
    bonusDropHint: '승리 시 치안 +6 · 민심 +4 · 치소 자재 대량 확보',
    description: `치소 보급로를 노리고 침공한 ${bossName}의 기습 부대를 요새 성벽에서 요격하고 백성과 군량을 지켜내세요.`,
    rewardsPreview: {
      gold: 360 + difficulty * 90,
      fame: 45 + difficulty * 12,
      stones: 2 + Math.floor(difficulty / 3),
      wood: 35 + difficulty * 8,
      iron: 35 + difficulty * 8,
      stoneMat: 35 + difficulty * 8,
      exp: 0,
      lootTier: difficulty >= 7 ? 'EPIC' : difficulty >= 4 ? 'RARE' : 'COMMON',
    },
    enemies,
    tiles,
  };
}

export const CITADEL_READINESS_STANCES: import('../types/game').CitadelReadinessStanceDef[] = [
  {
    id: 'NORMAL_GARRISON',
    name: '상비 수성 태세',
    hanja: '常備守成',
    subtitle: '백성과 군량이 안정된 평시 균형 군령',
    effectLabel: '전 아군 방어 +6% · 병력 +6% · 일일 치안/민심 +1',
    tradeoffLabel: '특수 소모 없음 (안정 운용)',
    atkPct: 0,
    magPct: 0,
    defPct: 6,
    hpPct: 6,
    critBonus: 0,
    moveBonus: 0,
    startSp: 4,
    dmgTakenReductionPct: 0,
    dailyOrderDelta: 1,
    dailySupportDelta: 1,
    dailyGoldCost: 0,
  },
  {
    id: 'FORCED_MARCH',
    name: '속전 강행군',
    hanja: '速戰强行',
    subtitle: '선제 기동으로 적의 허를 찌르는 기습 편제',
    effectLabel: '전 아군 이동력 +1 · 개전 SP +18 · 치명 +6%',
    tradeoffLabel: '방어 -6% · 하루 결산 시 치안 -2',
    atkPct: 4,
    magPct: 4,
    defPct: -6,
    hpPct: 0,
    critBonus: 6,
    moveBonus: 1,
    startSp: 18,
    dmgTakenReductionPct: 0,
    dailyOrderDelta: -2,
    dailySupportDelta: 0,
    dailyGoldCost: 0,
  },
  {
    id: 'TOTAL_MOBILIZATION',
    name: '총동원 전시령',
    hanja: '總動員令',
    subtitle: '전 군비를 총투입해 결전을 도모하는 전시 동원',
    effectLabel: '전 아군 공격 +12% · 책략 +12% · 개전 SP +10',
    tradeoffLabel: '하루 결산 시 은화 80 소모 · 민심 -3',
    atkPct: 12,
    magPct: 12,
    defPct: 0,
    hpPct: 4,
    critBonus: 4,
    moveBonus: 0,
    startSp: 10,
    dmgTakenReductionPct: 0,
    dailyOrderDelta: 0,
    dailySupportDelta: -3,
    dailyGoldCost: 80,
  },
  {
    id: 'IRON_PHALANX',
    name: '견벽청야 수비진',
    hanja: '堅壁淸野',
    subtitle: '성루와 보급선을 닫아걸고 적을 소모시키는 철벽 진령',
    effectLabel: '전 아군 방어 +16% · 피격 경감 8% · 개전 2턴 [방어 상승]',
    tradeoffLabel: '전 아군 공격·책략 -4%',
    atkPct: -4,
    magPct: -4,
    defPct: 16,
    hpPct: 10,
    critBonus: 0,
    moveBonus: 0,
    startSp: 0,
    dmgTakenReductionPct: 8,
    dailyOrderDelta: 2,
    dailySupportDelta: -1,
    dailyGoldCost: 0,
  },
];

export const CITADEL_STRATAGEM_OPS: import('../types/game').CitadelStratagemOpDef[] = [
  {
    id: 'DISCORD_SCHEME',
    name: '이간계 공작',
    hanja: '離間計',
    subtitle: '적장 간 내분을 조장해 적 전열을 붕괴시키는 첩보전',
    goldCost: 140,
    effectDesc: '다음 전투 개전 시 모든 적에게 2턴 [사기 저하] 부여 + 적 공/방 -10%',
    strategistScalingDesc: '군사 지력·병법연구원 Lv에 따라 적 약화율 최대 -18%까지 강화',
  },
  {
    id: 'FIRE_AMBUSH',
    name: '화공 매복',
    hanja: '火攻埋伏',
    subtitle: '적 진군 협곡에 섶과 유황을 매복해 기습 점화',
    goldCost: 160,
    woodCost: 20,
    effectDesc: '다음 전투 개전 시 모든 적 최대 병력 12% 피해 + 2턴 [화상] 부여',
    strategistScalingDesc: '군사 지력·병법연구원 Lv에 따라 개전 화공 피해 최대 20%까지 상승',
  },
  {
    id: 'SUPPLY_RAID',
    name: '병량 기습 · 오소작전',
    hanja: '兵糧奇襲',
    subtitle: '적 보급창을 기습 소각해 군량을 탈취하고 사기를 꺾음',
    goldCost: 170,
    ironCost: 15,
    effectDesc: '다음 전투 개전 시 적 SP -25·공격 -12%, 전투 승리 전리품(은화·자재) +20%',
    strategistScalingDesc: '군사 지력·병법연구원 Lv에 따라 전리품 보너스 최대 +32%까지 증가',
  },
  {
    id: 'COUNTER_INTEL',
    name: '십면매복 · 철통방첩',
    hanja: '十面埋伏',
    subtitle: '허실 전술로 아군을 엄폐하고 성내 치안을 장악',
    goldCost: 150,
    effectDesc: '즉시 치안 +6, 다음 전투 개전 시 전 아군 2턴 [보호막]·[공격 상승] 부여',
    strategistScalingDesc: '군사 지력·병법연구원 Lv에 따라 아군 개전 SP +10~+20 추가 확보',
  },
];

export const CITADEL_DIPLOMACY_ACTIONS: import('../types/game').CitadelDiplomacyActionDef[] = [
  {
    id: 'ALLIANCE_TRIBUTE',
    name: '이호경식 외교 사절',
    hanja: '二虎競食',
    subtitle: '인접 제후 간 견제를 유도하고 우호 조공을 교환',
    goldCost: 150,
    rewardSummary: '명성 +14 · 등용패 +1 · 공훈인장 +1 · 민심 +4',
  },
  {
    id: 'RECRUIT_DEFECTORS',
    name: '투항 권유 · 귀순 공작',
    hanja: '招降納叛',
    subtitle: '적 진영의 정예 병사를 회유해 편제를 확충',
    goldCost: 180,
    woodCost: 20,
    rewardSummary: '병종교본 +2 · 제련석 +3 · 치안 +4 · 명성 +8',
  },
  {
    id: 'IMPERIAL_CHARTER',
    name: '천자 알현 · 협천자령',
    hanja: '挾天子令',
    subtitle: '황실 칙서를 봉대해 대의명분과 군심을 결집',
    goldCost: 220,
    rewardSummary: '명성 +20 · 명장비결 +150 · 동일진영인장 +1 · 민심 +6',
  },
];

