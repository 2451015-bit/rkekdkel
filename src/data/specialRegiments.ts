import { SpecialCampDef, SpecialRegimentDef } from '../types/game';

export const MAX_REGIMENT_LEVEL = 10;
export const REGIMENT_TRAINING_MILESTONE_LEVELS = [1, 3, 5, 7, 10] as const;

export const SPECIAL_REGIMENT_CAMPS: SpecialCampDef[] = [
  {
    id: 'hobun',
    name: '호분대영',
    hanja: '虎賁大營',
    subtitle: '선봉 보병 · 공성 돌파',
    systemOverview:
      '전열 방진 유지, 성벽·방어태세 분쇄, 기병 돌격 제압에 특화된 호분 보병 3군단입니다.',
    regiments: [
      {
        id: 'cheongju',
        campId: 'hobun',
        name: '청주군',
        hanja: '靑州軍',
        commanderHint: '조조 직속 정예 보병',
        imageUrl: '/src/assets/images/troop_spearman_rtk_1795745198394.jpg',
        suitability: '적합: 의병 · 반격 유파',
        troopFamilyLabel: '전열 창방진',
        systemRole: '전선 유지 · 아군 엄호 · 반격 제압',
        description:
          '황건 정예를 편입해 조조가 육성한 주력 보병 편제입니다. 병영 훈련 Lv이 오를수록 전열 방어·최대 병력·반격 위력이 단계적으로 상승합니다.',
        bonusSummary: '방어 +8~32% · 반격 피해 +10~46% · 체력 +4~23% · 피격 -3%',
        defaultUnlocked: true,
        defaultLevel: 1,
        unlockGold: 0,
        unlockManuals: 0,
        trainGold: 150,
        baseStatsLv1: {
          defPct: 6,
          counterDmgPct: 10,
          hpPct: 4,
          coreLdr: 1,
        },
        perLevelGain: {
          defPct: 1.5,
          counterDmgPct: 2,
          hpPct: 1,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 황건 정예 편입',
            description: '기본 편제 개방과 함께 전열 방어력이 추가 확보됩니다.',
            bonuses: { defPct: 2 },
          },
          {
            level: 3,
            title: 'Lv.3 청주 장창 방진',
            description: '병력 총량과 피격 경감 훈련 보너스가 해금됩니다.',
            bonuses: { hpPct: 4, dmgTakenReductionPct: 3 },
          },
          {
            level: 5,
            title: 'Lv.5 연환 반격 훈련',
            description: '반격 피해와 지휘관 통솔력이 크게 강화됩니다.',
            bonuses: { counterDmgPct: 8, coreLdr: 2 },
          },
          {
            level: 7,
            title: 'Lv.7 호분 철벽 방패',
            description: '방어 관통과 추가 방어 보너스가 부여됩니다.',
            bonuses: { defPct: 4, defPiercePct: 6 },
          },
          {
            level: 10,
            title: 'Lv.10 조조 친위 극의',
            description: '전투 개시 시 방어 상승(2턴)을 부여받고 반격·체력이 극대화됩니다.',
            bonuses: { counterDmgPct: 10, hpPct: 6, defPct: 6 },
          },
        ],
        heirloomHeroIds: ['caocao', 'xuhuang', 'xunyu'],
        heirloomFeatureName: '청주 철벽 엄호·반격진',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 인접 1칸 아군 피격 20%(만렙 28%) 추가 엄호, 근접 반격 치명타 가능 + 반격 적중 시 적 2턴 사기 저하 & 자신 최대 HP 8%(만렙 12%) 회복.',
        heirloomStatBonuses: { coreLdr: 2, defPct: 6, counterDmgPct: 8 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '전열 방어력(+8~32%)과 반격 위력(+10~46%)을 상시 강화해 아군 전선의 붕괴를 막습니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장 지휘 시 인접 1칸 아군의 단일 피격을 20% 대신 흡수하며 전열을 수호합니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장은 근접 반격 시 치명타가 발동하며, 적중 대상에게 2턴 사기 저하와 함께 자신 HP 8%를 회복합니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '전투 개시 시 자동으로 2턴간 방어 상승(DEF_UP) 태세를 부여받습니다.',
          '전승 무장 지휘 시 인접 아군 엄호 흡수율이 20% → 28%로 상승합니다.',
          '전승 무장 반격 적중 시 자체 최대 체력 회복량이 8% → 12%로 강화됩니다.',
        ],
      },
      {
        id: 'hamjin',
        campId: 'hobun',
        name: '함진영',
        hanja: '陷陣營',
        commanderHint: '고순 백전불패 돌파대',
        imageUrl: '/src/assets/images/troop_blade_infantry_rtk_1795745202390.jpg',
        suitability: '적합: 돌파 · 공성 유파',
        troopFamilyLabel: '중갑 돌파 보병',
        systemRole: '적진 파쇄 · 성관 공성 · 기절 제압',
        description:
          '칠백 명의 결사로 어떤 성벽과 진형도 무너뜨렸던 고순의 중갑 돌격 편제입니다. 공격력·공성 피해·피해 감소를 동시에 육성합니다.',
        bonusSummary: '공격 +8~28% · 공성 피해 +12~40% · 피격 -5~15% · 관통 +10%',
        defaultUnlocked: false,
        defaultLevel: 1,
        unlockGold: 420,
        unlockManuals: 1,
        trainGold: 180,
        baseStatsLv1: {
          atkPct: 6,
          siegeDmgPct: 12,
          dmgTakenReductionPct: 5,
          coreStr: 1,
        },
        perLevelGain: {
          atkPct: 1.5,
          siegeDmgPct: 2,
          dmgTakenReductionPct: 0.5,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 칠백 결사 편성',
            description: '초기 선봉 공격력이 즉시 상승합니다.',
            bonuses: { atkPct: 2 },
          },
          {
            level: 3,
            title: 'Lv.3 파갑 강습 교범',
            description: '적 장갑을 꿰뚫는 방어 관통 훈련 보너스가 해금됩니다.',
            bonuses: { defPiercePct: 5 },
          },
          {
            level: 5,
            title: 'Lv.5 중갑 불굴 정신',
            description: '무력과 피격 경감이 추가로 강화됩니다.',
            bonuses: { dmgTakenReductionPct: 5, coreStr: 2 },
          },
          {
            level: 7,
            title: 'Lv.7 성벽 돌파 진법',
            description: '성관·방어태세 대상 피해 및 방어 관통이 상승합니다.',
            bonuses: { siegeDmgPct: 10, defPiercePct: 5 },
          },
          {
            level: 10,
            title: 'Lv.10 백전불패 함진극의',
            description: '개전 기력 +10과 공격력 극대 훈련 보너스를 얻습니다.',
            bonuses: { atkPct: 6, startSp: 10 },
          },
        ],
        heirloomHeroIds: ['lubu', 'weiyan', 'zhangfei'],
        heirloomFeatureName: '함진 파성 돌격',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 적 방어태세·보호막·지형 방어 50% 관통, 공격 시 35%(방어/성관 적 75%) 확률 1턴 기절, 격파 시 SP+30 & 인접 적 25% 충격파(만렙 HP 8% 회복).',
        heirloomStatBonuses: { coreStr: 2, atkPct: 5, siegeDmgPct: 10 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '성루·방어 태세 적에게 공성 피해(+12~40%)와 피격 경감(-5~15%)을 적용해 정면 돌파에 최적화됩니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장 지휘 시 적 방어 태세·보호막·지형 방어 보너스를 50% 무시하고 35%(방어/성관 적 75%) 확률로 1턴 기절시킵니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장이 적을 격파하면 기력 SP+30을 즉시 회복하고 인접 1칸 적에게 25% 돌파 충격파를 가합니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '전투 개시 기력 +10과 공격력 극대화가 적용되어 첫 턴 스킬 돌파가 가능해집니다.',
          '전승 무장 지휘 시 적 격파마다 자체 최대 체력의 8%를 추가 회복합니다.',
          '성루·방어 태세 대상 누적 공성 피해 보너스가 40%(전승 시 50%)에 도달합니다.',
        ],
      },
      {
        id: 'daegeuksa',
        campId: 'hobun',
        name: '대극사',
        hanja: '大戟士',
        commanderHint: '하북 정예 장극 보병',
        imageUrl: '/src/assets/images/troop_halberdier_rtk_1795745199592.jpg',
        suitability: '적합: 장창 · 제압 유파',
        troopFamilyLabel: '장극 대기병 보병',
        systemRole: '기병 카운터 · 방어 관통 · 종심 타격',
        description:
          '긴 양날 극창으로 기병의 돌격을 정면에서 꺾어버리는 하북 명문 최정예입니다. 대기병 특효와 방어 관통 성장 폭이 가장 높습니다.',
        bonusSummary: '대기병 +18~44% · 방어 관통 +6~27% · 공격 +4~23% · 치명 +6%',
        defaultUnlocked: false,
        defaultLevel: 1,
        unlockGold: 450,
        unlockManuals: 1,
        trainGold: 190,
        baseStatsLv1: {
          antiCavPct: 14,
          defPiercePct: 6,
          atkPct: 4,
          coreStr: 1,
        },
        perLevelGain: {
          antiCavPct: 2,
          defPiercePct: 1,
          atkPct: 1,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 장극 제압 초식',
            description: '기병 상대 제압 피해가 즉시 증가합니다.',
            bonuses: { antiCavPct: 4 },
          },
          {
            level: 3,
            title: 'Lv.3 장창 파갑 찌르기',
            description: '관통 훈련으로 중갑 부대 상대 효율이 올라갑니다.',
            bonuses: { defPiercePct: 4 },
          },
          {
            level: 5,
            title: 'Lv.5 하북 명문 창진',
            description: '공격력과 지휘관 통솔력이 함께 상승합니다.',
            bonuses: { atkPct: 4, coreLdr: 2 },
          },
          {
            level: 7,
            title: 'Lv.7 기병 분쇄 방진',
            description: '대기병 위력과 전열 방어가 대폭 강화됩니다.',
            bonuses: { antiCavPct: 8, defPct: 4 },
          },
          {
            level: 10,
            title: 'Lv.10 천하 대극 극의',
            description: '고급 방어 관통과 치명타가 추가로 개방됩니다.',
            bonuses: { defPiercePct: 8, critBonus: 6, atkPct: 6 },
          },
        ],
        heirloomHeroIds: ['zhanghe', 'guanyu', 'lyujun'],
        heirloomFeatureName: '장극 선제 제압진',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 적 기병 근접 피격 직전 65%(만렙 80%) 선제 반격(돌격 가속 무효화) + 일반 공격 시 목표 1칸 후방 적 40%(만렙 50%) 종심 관통 피해.',
        heirloomStatBonuses: { coreStr: 2, antiCavPct: 10, defPiercePct: 6 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '기병 계열 상대 추가 피해(+18~44%)와 방어 관통(+6~27%)으로 적 중기병 돌파를 정면 차단합니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장 지휘 시 적 기병이 근접 공격을 시도하기 직전 돌격 가속을 무효화하고 65% 선제 반격을 가합니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장의 일반 공격 적중 시 목표 1칸 후방의 적에게도 40% 종심 관통 피해를 입힙니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '방어 관통 +8% · 치명타 +6% · 공격 +6%가 추가로 개방됩니다.',
          '전승 무장 지휘 시 적 기병 상대 선제 창진 반격 계수가 65% → 80%로 증가합니다.',
          '전승 무장 일반 공격의 후방 종심 관통 피해가 40% → 50%로 강화됩니다.',
        ],
      },
    ],
  },
  {
    id: 'cheolgi',
    name: '철기대영',
    hanja: '鐵騎大營',
    subtitle: '천하 최강 기병 군단',
    systemOverview:
      '평지 고속 돌파, 연쇄 추격 재행동, 우회 기습으로 적 전열을 분쇄하는 철기 기병 4군단입니다.',
    regiments: [
      {
        id: 'xiliang_cavalry',
        campId: 'cheolgi',
        name: '서량철기',
        hanja: '西凉鐵騎',
        commanderHint: '마초 · 서량 최강 중기병',
        imageUrl: '/src/assets/images/troop_xiliang_iron_cavalry_1795868625399.jpg',
        suitability: '적합: 철갑 · 강습 유파',
        troopFamilyLabel: '서량 철갑 중기병',
        systemRole: '고속 돌격 · 전선 붕괴 · 중갑 격돌',
        description:
          '인마 모두 두꺼운 철갑을 두르고 황야를 질주해 적 진형을 분쇄하는 서량 최강 중기병입니다. 공격력·방어력·체력이 균형 있게 급성장합니다.',
        bonusSummary: '공격 +10~35% · 방어 +5~18% · 체력 +0~13% · 치명 +5% · 이동 +1',
        defaultUnlocked: true,
        defaultLevel: 1,
        unlockGold: 0,
        unlockManuals: 0,
        trainGold: 160,
        baseStatsLv1: {
          atkPct: 7,
          defPct: 5,
          coreStr: 1,
          coreLdr: 1,
        },
        perLevelGain: {
          atkPct: 1.5,
          defPct: 1,
          hpPct: 1,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 서량 철갑 편성',
            description: '중기병 돌격 화력이 즉시 보강됩니다.',
            bonuses: { atkPct: 3 },
          },
          {
            level: 3,
            title: 'Lv.3 황야 철갑진',
            description: '병력 내구와 마갑 방어가 함께 증가합니다.',
            bonuses: { defPct: 4, hpPct: 4 },
          },
          {
            level: 5,
            title: 'Lv.5 철기 파갑 강습',
            description: '지휘관 무력과 방어 관통이 크게 상승합니다.',
            bonuses: { defPiercePct: 6, coreStr: 2 },
          },
          {
            level: 7,
            title: 'Lv.7 질풍 격돌 술법',
            description: '치명타와 공격력이 한 단계 더 도약합니다.',
            bonuses: { critBonus: 5, atkPct: 5 },
          },
          {
            level: 10,
            title: 'Lv.10 서량 천하제일기',
            description: '기동력이 +1 증가하고 돌격 가속 상한 +12%가 개방됩니다.',
            bonuses: { moveBonus: 1, atkPct: 6 },
          },
        ],
        heirloomHeroIds: ['machao', 'dongzhuo', 'lvlingqi'],
        heirloomFeatureName: '서량 철갑 분습',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 평지(PLAIN) 출정 시 이동력 +1, 기병 돌격 가속 칸당 14%(최대 +56%) 상승, 2칸 이상 이동 공격 시 2턴 궤주(ROUT) 부여.',
        heirloomStatBonuses: { coreStr: 2, atkPct: 6, defPct: 4 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '공격(+10~35%)·방어(+5~18%)·체력(+13%)이 균형 있게 상승해 정면 충격전에 강한 중기병 편제입니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장 지휘 시 평지 타일에서 이동력이 +1 증가하며 칸당 돌격 가속이 +14%(최대 +56%)까지 확장됩니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장이 2칸 이상 이동해 공격하면 대상에게 2턴 궤주(ROUT · 방어 -40%, 지속 피해)를 부여합니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '기병 기본 이동력이 영구 +1 증가해 장거리 우회 돌파가 가능해집니다.',
          '돌격 가속 피해 최대 상한이 +12% 추가로 확장됩니다.',
          '평지 전승 이동(+1)과 합산 시 단숨에 전장을 가로질러 적 후열을 타격합니다.',
        ],
      },
      {
        id: 'hopyogi',
        campId: 'cheolgi',
        name: '호표기',
        hanja: '虎豹騎',
        commanderHint: '조조 친위 정예 중기병',
        imageUrl: '/src/assets/images/troop_heavy_cavalry_rtk_1795745200053.jpg',
        suitability: '적합: 섬멸 · 추격 유파',
        troopFamilyLabel: '친위 정예 돌격기병',
        systemRole: '약화 적 처형 · 연쇄 재행동 · 일격 필살',
        description:
          '백인장 이상 장수들로만 편성된 조조 최정예 친위 기병대입니다. 치명타·방어 관통·기동 화력을 집중 육성합니다.',
        bonusSummary: '치명 +9~22% · 공격 +5~30% · 관통 +5~18% · 개전 SP+15',
        defaultUnlocked: false,
        defaultLevel: 1,
        unlockGold: 480,
        unlockManuals: 1,
        trainGold: 200,
        baseStatsLv1: {
          critBonus: 6,
          atkPct: 5,
          defPiercePct: 5,
          coreAgi: 1,
        },
        perLevelGain: {
          critBonus: 1,
          atkPct: 1.5,
          defPiercePct: 0.8,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 백인장 정예 선발',
            description: '치명타 훈련 보너스가 즉시 추가됩니다.',
            bonuses: { critBonus: 3 },
          },
          {
            level: 3,
            title: 'Lv.3 약화 추격전',
            description: '돌격 및 추격 공격력이 상승합니다.',
            bonuses: { atkPct: 5 },
          },
          {
            level: 5,
            title: 'Lv.5 질풍 친위 기동',
            description: '민첩과 기동 회피가 함께 증가합니다.',
            bonuses: { evadeBonus: 4, coreAgi: 2 },
          },
          {
            level: 7,
            title: 'Lv.7 호표 관통 섬멸',
            description: '방어 관통과 치명타 확률이 크게 강화됩니다.',
            bonuses: { defPiercePct: 6, critBonus: 4 },
          },
          {
            level: 10,
            title: 'Lv.10 천리 추격 호표극의',
            description: '개전 기력 +15 및 재기동 추가 기력 회복이 개방됩니다.',
            bonuses: { startSp: 15, atkPct: 6 },
          },
        ],
        heirloomHeroIds: ['caocao', 'zhangliao', 'xuhuang', 'zhenji'],
        heirloomFeatureName: '호표 섬멸 재기동',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 HP 65% 이하 또는 상태이상 적 대상 치명+25%·관통+25%, 적 격파 시 턴당 1회 재이동/재행동 + 2턴 공격 상승(만렙 SP+15 회복).',
        heirloomStatBonuses: { coreAgi: 2, critBonus: 5, defPiercePct: 6 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '높은 치명타(+9~22%)와 방어 관통(+5~18%)을 바탕으로 단기 결전과 각개격파에 특화됩니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장 지휘 시 HP 65% 이하 또는 부정 상태이상에 걸린 적에게 치명타 +25% · 방어 관통 +25%가 적용됩니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장이 적을 격파하면 턴당 1회 즉시 재이동·재행동 권한과 2턴 공격 상승(ATK_UP)을 획득합니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '개전 기력 +15와 공격력 극대화가 적용됩니다.',
          '전승 무장의 섬멸 재기동 발동 시 기력 SP+15를 추가로 회복해 연속 스킬 연계가 가능합니다.',
          '전승 명장 시너지 포함 시 처형 대상 치명타·관통 위력이 정점에 도달합니다.',
        ],
      },
      {
        id: 'baekma',
        campId: 'cheolgi',
        name: '백마의종',
        hanja: '白馬義從',
        commanderHint: '공손찬 전용 전승 · 백마 기병',
        imageUrl: '/src/assets/images/troop_light_cavalry_rtk_1795745199462.jpg',
        suitability: '적합: 공손찬 · 난사 유파',
        troopFamilyLabel: '공손찬 백마 궁기병',
        systemRole: 'Lv.1 격침/난사 습득 · 천착 연쇄 · 반사 차단',
        description:
          '공손찬이 이끄는 유주 최강 백마 기병대입니다. Lv.1 편제 착용만으로도 장수가 [격침](난사 100% 치명타)·[난사]·[천착] 스킬을 즉시 습득하며, 공손찬이 주장을 맡으면 연쇄 난사와 사거리·통솔 반사 경감 효과가 해방됩니다.',
        bonusSummary: '회피 +8~21% · 치명 +5~16% · 공격 +5~25% · Lv.1 격침/난사/천착',
        defaultUnlocked: false,
        defaultLevel: 1,
        unlockGold: 440,
        unlockManuals: 1,
        trainGold: 180,
        baseStatsLv1: {
          evadeBonus: 5,
          critBonus: 5,
          atkPct: 5,
          coreAgi: 2,
        },
        perLevelGain: {
          evadeBonus: 1,
          critBonus: 0.8,
          atkPct: 1.2,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 백마 편성 · 격침 습득',
            description: '착용 장수가 [격침](난사 100% 치명타)·[난사]·[천착]을 습득하고 회피율이 상승합니다.',
            bonuses: { evadeBonus: 3 },
          },
          {
            level: 3,
            title: 'Lv.3 백마 속사술',
            description: '선제 사격 위력과 치명타가 올라갑니다.',
            bonuses: { atkPct: 4, critBonus: 4 },
          },
          {
            level: 5,
            title: 'Lv.5 험지 질주 훈련',
            description: '민첩과 매 턴 기력 회복 보너스를 얻습니다.',
            bonuses: { coreAgi: 2, spPerTurn: 4 },
          },
          {
            level: 7,
            title: 'Lv.7 선제 유격진',
            description: '공격력과 기동 회피가 더욱 강화됩니다.',
            bonuses: { atkPct: 5, evadeBonus: 4 },
          },
          {
            level: 10,
            title: 'Lv.10 백마의종 만렙 극의',
            description: '이동력 +1·개전 SP+12와 더불어 반사 차단 +70% 등 4대 만렙 훈련 효과가 개방됩니다.',
            bonuses: { moveBonus: 1, startSp: 12 },
          },
        ],
        heirloomHeroIds: ['gongsunzan'],
        heirloomFeatureName: '공손찬 백마의종 전승 · 연쇄 난사',
        heirloomFeatureDesc:
          '공손찬 전용 전승: 육지 천착·돌격 시 사거리 +1칸 & 추가 난사 1회 발동(총 2회), 돌격·천착 처치 및 난사 피해 +30%(만렙 추가 +60%), 통솔력 비례 반사 피해 최대 70% 감소, 모든 지형 이동 소모 1 고정 & 적 격파 시 전 아군 SP+10.',
        heirloomStatBonuses: { coreAgi: 2, coreLdr: 2, atkPct: 5 },
        grantedSkillIds: ['reg_gyeokchim', 'reg_nansa', 'reg_cheonchak'],
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '백마의종(Lv.1+) 착용 시 [격침](난사 100% 치명타)·[난사]·[천착] 스킬을 얻습니다. 육지에서 천착과 돌격을 시전한 후 1회 난사를 무소모로 자동 발동합니다. (연쇄 난사 피해 30%, SP 소모 없음)',
          },
          {
            label: '기초 효과 2',
            text: '육지에서 근접전 공격을 입을 시, 정면으로 응전합니다.',
          },
          {
            label: '기초 효과 3',
            text: '천착과 돌격 사용 후 발동되는 난사는 아군을 공격하지 않습니다. 돌격/기사 계열 스킬을 보유하고 있으면 30% 확률로 타깃의 반사 사격(반격)을 실패하게 합니다.',
          },
          {
            label: '기초 효과 4',
            text: '공손찬이 주장일 경우, 천착과 돌격 스킬 시전 후 사거리가 1칸 증가하고 난사를 추가로 1회 발동합니다. 돌격과 천착 사용하여 적을 처치하거나 발동되는 난사 피해가 30% 증가합니다. 천착이 받는 반사 피해는 자신의 통솔력(LDR)과 관련이 있으며 최대 70% 감소될 수 있습니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '기사·돌격 계열 스킬이 있으면 타깃의 반사 사격(반격)이 실패할 확률이 추가로 70% 증가합니다. (총 100%)',
          '공손찬이 주장일 경우, 돌격이나 천착으로 적을 처치하거나 난사로 입히는 피해가 추가로 60% 증가합니다.',
          '공손찬이 주장일 경우, 천착과 돌격 스킬 시전 후 화살(연계·사격) 피해가 35% 증가합니다.',
          '공손찬이 주장일 경우, 돌격이나 천착으로 적을 처치하거나 난사 발동 후 65% 확률로 1개 타깃을 여러 차례(2~3회) 사격합니다.',
        ],
      },
      {
        id: 'bingzhou_wolf',
        campId: 'cheolgi',
        name: '병주랑기',
        hanja: '并州狼騎',
        commanderHint: '여포 · 병주 최강 무쌍기병',
        imageUrl: '/src/assets/images/troop_bingzhou_wolf_cavalry_1795874576290.jpg',
        suitability: '적합: 무쌍 · 화극 돌격 유파',
        troopFamilyLabel: '여포 직속 무쌍 기병',
        systemRole: '고립 적 참살 · 광역 충격파 · 치명 극대화',
        description:
          '변방 병주의 맹렬한 늑대 기병을 규합해 여포가 직접 휘하에 두었던 돌격 기병대입니다. 공격력·방어 관통·치명타 위력이 고르게 극대화됩니다.',
        bonusSummary: '공격 +10~28% · 관통 +6~20% · 치명 +6~21% · 이동 +1',
        defaultUnlocked: false,
        defaultLevel: 1,
        unlockGold: 520,
        unlockManuals: 1,
        trainGold: 210,
        baseStatsLv1: {
          atkPct: 7,
          defPiercePct: 6,
          critBonus: 6,
          coreStr: 2,
        },
        perLevelGain: {
          atkPct: 1.4,
          defPiercePct: 1,
          critBonus: 0.8,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 병주 낭기 규합',
            description: '선봉 공격력이 즉시 추가로 증가합니다.',
            bonuses: { atkPct: 3 },
          },
          {
            level: 3,
            title: 'Lv.3 방천화극 돌파진',
            description: '방어 관통과 치명타 훈련 보너스가 해금됩니다.',
            bonuses: { defPiercePct: 5, critBonus: 3 },
          },
          {
            level: 5,
            title: 'Lv.5 적토마 질풍 추격',
            description: '지휘관 무력과 민첩이 함께 대폭 상승합니다.',
            bonuses: { coreStr: 2, coreAgi: 2 },
          },
          {
            level: 7,
            title: 'Lv.7 일기당천 무쌍기세',
            description: '돌격 화력과 피격 경감이 추가로 강화됩니다.',
            bonuses: { atkPct: 5, dmgTakenReductionPct: 4 },
          },
          {
            level: 10,
            title: 'Lv.10 천하무쌍 병주극의',
            description: '이동력 +1, 개전 기력 +14, 치명타 +5%가 부여됩니다.',
            bonuses: { moveBonus: 1, startSp: 14, critBonus: 5 },
          },
        ],
        heirloomHeroIds: ['lubu', 'zhangliao', 'lvlingqi', 'lyujun'],
        heirloomFeatureName: '적토화극 무쌍참',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 인접 아군이 없는 고립 적 피해 +25%, 치명타 배율 +25%(1.80배), 공격 명중 시 대상 주변 1칸 적 25% 화극 충격파 & 기력(SP)+10 회복.',
        heirloomStatBonuses: { coreStr: 2, critBonus: 4, atkPct: 5 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '공격(+10~28%)·방어 관통(+6~20%)·치명타(+6~21%)의 3중 화력 스탯을 동시에 끌어올립니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장 지휘 시 주변에 아군이 없는 고립된 적에게 +25% 추가 피해를 입히고 치명타 배율이 1.80배로 증가합니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장이 공격·스킬을 명중시키면 기력 SP+10을 회복하고 대상 인접 적에게 25% 화극 충격파를 발산합니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '이동력 +1 · 개전 기력 +14 · 치명타 +5%가 동시에 개방됩니다.',
          '전승 무장 지휘 시 고립 적 참살과 광역 화극 충격파가 극한 화력으로 결합됩니다.',
          '여포 등 무장 계열 지휘관의 초전 폭딜 안정성을 완성합니다.',
        ],
      },
    ],
  },
  {
    id: 'jujak',
    name: '주작대영',
    hanja: '朱雀大營',
    subtitle: '강동 궁술 · 근위 호위대',
    systemOverview:
      '십자 화살 합공, 연환 화공 전이, 인접 아군 대수호·정화에 특화된 주작 군단입니다.',
    regiments: [
      {
        id: 'gongyaoji_guard',
        campId: 'jujak',
        name: '궁요희 친위대',
        hanja: '弓腰姬親衛',
        commanderHint: '손상향 대표 · 시비 무사대',
        imageUrl: '/src/assets/images/troop_gongyaoji_guard_1795868624269.jpg',
        suitability: '적합: 합공 · 궁술 유파',
        troopFamilyLabel: '강동 합공 시위대',
        systemRole: '이중 지원 사격 · 화상 견제 · 치명 연격',
        description:
          '허리에 활과 검을 찬 손상향의 호위 무사대입니다. 치명타·공격력·기동 회피가 함께 자라며 아군 합공의 위력을 끌어올립니다.',
        bonusSummary: '치명 +9~23% · 공격 +5~34% · 회피 +4~12% · 관통 +6% · 턴SP+6',
        defaultUnlocked: true,
        defaultLevel: 1,
        unlockGold: 0,
        unlockManuals: 0,
        trainGold: 150,
        baseStatsLv1: {
          critBonus: 6,
          atkPct: 5,
          evadeBonus: 4,
          coreAgi: 1,
        },
        perLevelGain: {
          critBonus: 1,
          atkPct: 1.5,
          evadeBonus: 0.6,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 강동 시비 무사',
            description: '기본 치명타 보너스가 즉시 상승합니다.',
            bonuses: { critBonus: 3 },
          },
          {
            level: 3,
            title: 'Lv.3 연환 궁검술',
            description: '공격력과 회피가 균형 있게 증가합니다.',
            bonuses: { atkPct: 4, evadeBonus: 3 },
          },
          {
            level: 5,
            title: 'Lv.5 쌍검 파갑 속사',
            description: '방어 관통과 민첩 보너스가 해금됩니다.',
            bonuses: { defPiercePct: 6, coreAgi: 2 },
          },
          {
            level: 7,
            title: 'Lv.7 친위 합공 진법',
            description: '치명타와 공격력이 크게 강화됩니다.',
            bonuses: { critBonus: 5, atkPct: 5 },
          },
          {
            level: 10,
            title: 'Lv.10 궁요희 쌍절 극의',
            description: '매 턴 SP +6 회복과 지원 사격 60% 강화가 개방됩니다.',
            bonuses: { spPerTurn: 6, atkPct: 6 },
          },
        ],
        heirloomHeroIds: ['sunshangxiang', 'xiaoqiao', 'lyulin', 'wangyuanji'],
        heirloomFeatureName: '궁요희 십자 지원사격',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 아군 공격 시 지원 사격 최대 2발(본인 지원 시 50%→만렙 60% 화살 추가), 치명타/인접 인연 합공 시 적 2턴 화상 + 자신 1턴 보호막.',
        heirloomStatBonuses: { coreAgi: 2, critBonus: 5, evadeBonus: 4 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '치명타(+9~23%)·공격(+5~34%)·회피(+4~12%)가 균형 있게 자라며 아군 합공의 축을 담당합니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장이 생존해 있으면 아군의 일반 공격마다 사거리 내 궁병 지원 사격이 최대 2회까지 연쇄 발동합니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장의 치명타 또는 인연 합공이 명중하면 적에게 2턴 화상을 입히고 자신은 1턴 보호막을 얻습니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '매 턴 기력 SP+6 자동 회복과 최종 공격력 +6% 보너스가 적용됩니다.',
          '전승 무장이 지원 사격에 참여할 때 화살 위력 계수가 50% → 60%로 상승합니다.',
          '긴급 회피와 높은 치명타 상성으로 전열·후열 어느 위치에서도 활약합니다.',
        ],
      },
      {
        id: 'haebeon',
        campId: 'jujak',
        name: '해번군',
        hanja: '解煩軍',
        commanderHint: '손권 · 강동 오나라 정예',
        imageUrl: '/src/assets/images/troop_archer_rtk_1795745200414.jpg',
        suitability: '적합: 화공 · 수군 유파',
        troopFamilyLabel: '강동 화공 정예대',
        systemRole: '화공 전이 · 화염 지형화 · 전군 화상 증폭',
        description:
          '강동의 난국을 평정하기 위해 편성된 오나라 정예군입니다. 화(火) 속성 피해와 책략·공격 위력을 폭넓게 향상시킵니다.',
        bonusSummary: '화속성 +15~46% · 책략 +6~25% · 공격 +4~17% · 턴SP+8',
        defaultUnlocked: false,
        defaultLevel: 1,
        unlockGold: 400,
        unlockManuals: 1,
        trainGold: 170,
        baseStatsLv1: {
          fireDmgPct: 10,
          magPct: 6,
          atkPct: 4,
          coreInt: 1,
        },
        perLevelGain: {
          fireDmgPct: 1.8,
          magPct: 1.5,
          atkPct: 1,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 화시 조준 훈련',
            description: '화(火) 속성 피해가 즉시 상승합니다.',
            bonuses: { fireDmgPct: 5 },
          },
          {
            level: 3,
            title: 'Lv.3 강동 수군 화술',
            description: '책략 위력과 개전 기력이 증가합니다.',
            bonuses: { magPct: 5, startSp: 8 },
          },
          {
            level: 5,
            title: 'Lv.5 적벽 연화진',
            description: '화공 위력과 지휘관 지력이 상승합니다.',
            bonuses: { fireDmgPct: 7, coreInt: 2 },
          },
          {
            level: 7,
            title: 'Lv.7 열화 사격 공명',
            description: '물리 공격과 치명타가 함께 보강됩니다.',
            bonuses: { atkPct: 4, critBonus: 4 },
          },
          {
            level: 10,
            title: 'Lv.10 동오 화공 대도독',
            description: '매 턴 SP +8과 화속성 +8% 추가 보너스를 얻습니다.',
            bonuses: { spPerTurn: 8, fireDmgPct: 8 },
          },
        ],
        heirloomHeroIds: ['sunquan', 'zhouyu', 'luxun', 'lusu'],
        heirloomFeatureName: '연환 화공 전이',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 화(火)/책략 명중 시 십자 1칸 적에게 2턴 화상 전이 + 목표 타일 화염지대 전환, 지휘관 생존 시 전 아군 화상 적 대상 피해 +22%(만렙 +28%).',
        heirloomStatBonuses: { coreInt: 2, magPct: 5, fireDmgPct: 8 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '화(火) 속성 피해(+15~46%)와 책략 위력(+6~25%)을 동시에 증폭시키는 오나라 화공 핵심 병종입니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장이 화속성 또는 책략 스킬을 명중시키면 타일을 화염지대(SCORCHED)로 바꾸고 십자 1칸 적에게 2턴 화상을 전이합니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장이 전장에 살아있는 동안 모든 아군이 화상 상태 적에게 가하는 피해가 +22% 상승합니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '매 턴 기력 SP+8 자동 수급과 화속성 추가 피해 +8%가 적용됩니다.',
          '전승 무장 생존 시 전 아군 화상 적 대상 추가 피해가 +22% → +28%로 증폭됩니다.',
          '책략·화공 중심 주유/육손 조합의 광역 점화 회전율을 완성합니다.',
        ],
      },
      {
        id: 'baegibyeong',
        campId: 'jujak',
        name: '백이병',
        hanja: '白毦兵',
        commanderHint: '유비 · 진도 촉한 근위대',
        imageUrl: '/src/assets/images/troop_shield_infantry_rtk_1795745202160.jpg',
        suitability: '적합: 호위 · 방진 유파',
        troopFamilyLabel: '촉한 근위 수호대',
        systemRole: '인접 아군 호위 · 상태이상 정화 · 반사 둔화',
        description:
          '진도가 지휘하고 유비의 곁을 지켰던 촉한 최정예 근위대입니다. 체력·방어력·피해 경감을 탄탄히 끌어올립니다.',
        bonusSummary: '체력 +9~28% · 방어 +6~28% · 피격 -6~20% · 개전 SP+15',
        defaultUnlocked: false,
        defaultLevel: 1,
        unlockGold: 430,
        unlockManuals: 1,
        trainGold: 180,
        baseStatsLv1: {
          hpPct: 6,
          defPct: 6,
          dmgTakenReductionPct: 6,
          coreLdr: 1,
        },
        perLevelGain: {
          hpPct: 1.5,
          defPct: 1.4,
          dmgTakenReductionPct: 0.6,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 촉한 백이 호위',
            description: '최대 체력이 즉시 상승합니다.',
            bonuses: { hpPct: 3 },
          },
          {
            level: 3,
            title: 'Lv.3 진도 철벽 수비',
            description: '방어력과 피격 경감이 추가로 확보됩니다.',
            bonuses: { defPct: 4, dmgTakenReductionPct: 3 },
          },
          {
            level: 5,
            title: 'Lv.5 충의 정예 진법',
            description: '통솔력과 최대 병력이 한층 증가합니다.',
            bonuses: { coreLdr: 2, hpPct: 5 },
          },
          {
            level: 7,
            title: 'Lv.7 군주 호위 맹세',
            description: '방어력과 매 턴 기력 수급이 강화됩니다.',
            bonuses: { defPct: 5, spPerTurn: 6 },
          },
          {
            level: 10,
            title: 'Lv.10 백이 불굴 친위극의',
            description: '피격 추가 경감과 개전 기력 +15, 호위·반사 강화를 얻습니다.',
            bonuses: { dmgTakenReductionPct: 6, startSp: 15 },
          },
        ],
        heirloomHeroIds: ['liubei', 'zhoutai', 'zhangxingcai', 'daqiao'],
        heirloomFeatureName: '백이 충의 대수호',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 인접 1칸 전 아군 단일 피격 30%(만렙 38%) 대신 감수 + 매 턴 아군 개시 시 인접 아군 부정 상태이상 1건 정화; 피격 시 방어력 45%(만렙 60%) 반사 & 1턴 둔화.',
        heirloomStatBonuses: { coreLdr: 2, hpPct: 6, defPct: 5 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '최대 체력(+9~28%)·방어(+6~28%)·피격 경감(-6~20%)으로 아군 진영 전체의 버팀목이 됩니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장 지휘 시 인접 1칸 모든 아군의 단일 피격을 30% 대신 감수하고 매 턴 개시 시 인접 아군의 해로운 상태이상을 1건 정화합니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장이 적에게 피격되면 방어력의 45% 피해를 즉시 반사하고 공격한 적에게 1턴 둔화를 겁니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '개전 기력 +15와 피격 피해 경감 +6%가 추가로 개방됩니다.',
          '전승 무장 지휘 시 인접 아군 피격 감수율이 30% → 38%로 강화됩니다.',
          '전승 무장의 피격 방어 반사 계수가 방어력의 45% → 60%로 상승합니다.',
        ],
      },
    ],
  },
  {
    id: 'mudang',
    name: '무당대영',
    hanja: '無當大營',
    subtitle: '산악 연노 · 남만 특수군',
    systemOverview:
      '험지 장거리 저격, 고체력 적 파쇄·기력 흡수, 물리 반탄 중갑에 특화된 무당·남만 특수 3군단입니다.',
    regiments: [
      {
        id: 'wudang_flying',
        campId: 'mudang',
        name: '무당비군',
        hanja: '無當飛軍',
        commanderHint: '제갈량 · 왕평 산악 연노대',
        imageUrl: '/src/assets/images/troop_wudang_flying_army_1795868625052.jpg',
        suitability: '적합: 산악 · 연노 유파',
        troopFamilyLabel: '촉한 산악 연노대',
        systemRole: '험지 사격 확장 · 기력 흡수 · 둔화 제어',
        description:
          '제갈량이 남만 정예 병사들을 모아 창설한 촉한의 산악 연노 군단입니다. 방어 관통·책략·공격을 고르게 끌어올립니다.',
        bonusSummary: '관통 +11~25% · 책략 +5~27% · 공격 +4~19% · 턴SP+6',
        defaultUnlocked: true,
        defaultLevel: 1,
        unlockGold: 0,
        unlockManuals: 0,
        trainGold: 160,
        baseStatsLv1: {
          defPiercePct: 7,
          magPct: 5,
          atkPct: 4,
          coreInt: 1,
        },
        perLevelGain: {
          defPiercePct: 1,
          magPct: 1.3,
          atkPct: 1.2,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 산악 매복 사격',
            description: '초기 방어 관통력이 즉시 상승합니다.',
            bonuses: { defPiercePct: 4 },
          },
          {
            level: 3,
            title: 'Lv.3 독시 연노 개량',
            description: '물리 공격과 책략 위력이 함께 올라갑니다.',
            bonuses: { atkPct: 4, magPct: 4 },
          },
          {
            level: 5,
            title: 'Lv.5 남만 경신 기동',
            description: '민첩과 회피 능력이 강화됩니다.',
            bonuses: { coreAgi: 2, evadeBonus: 4 },
          },
          {
            level: 7,
            title: 'Lv.7 험지 정밀 저격',
            description: '치명타와 방어 관통이 크게 증가합니다.',
            bonuses: { critBonus: 5, defPiercePct: 5 },
          },
          {
            level: 10,
            title: 'Lv.10 왕평 철벽 비군진',
            description: '매 턴 SP+6 수급 및 험지 피해·흡기 강화가 개방됩니다.',
            bonuses: { spPerTurn: 6, magPct: 6 },
          },
        ],
        heirloomHeroIds: ['zhugeliang', 'huangyueying', 'fazheng'],
        heirloomFeatureName: '산악 연노 족쇄·흡기',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 숲·산악·성관 배치 시 사거리 +1 & 피해 +25%(만렙 +30%), 공격 적중 시 적 2턴 둔화(SLOW) 부여 및 적 기력(SP) 15(만렙 20) 흡수.',
        heirloomStatBonuses: { coreInt: 2, magPct: 5, defPiercePct: 5 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '방어 관통(+11~25%)·책략(+5~27%)·공격(+4~19%)이 고루 성장해 하이브리드 연노·책략 운용이 가능합니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장이 숲·산악·성관 타일에 배치되면 사거리 +1칸과 피해 +25%를 동시에 획득합니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장의 공격·스킬 적중 시 대상에게 2턴 둔화(SLOW)를 부여하고 기력 SP 15를 빼앗아옵니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '매 턴 기력 SP+6 자동 회복 및 책략 위력 +6%가 추가로 개방됩니다.',
          '전승 무장의 숲·산악·성관 지형 추가 피해가 +25% → +30%로 상승합니다.',
          '전승 무장 적중 시 적 기력(SP) 흡수량이 15 → 20으로 증가합니다.',
        ],
      },
      {
        id: 'seondeung',
        campId: 'mudang',
        name: '선등사',
        hanja: '先登死士',
        commanderHint: '국의 · 철갑 강노 결사대',
        imageUrl: '/src/assets/images/troop_crossbowman_rtk_1795745200546.jpg',
        suitability: '적합: 관통 · 선봉 유파',
        troopFamilyLabel: '철갑 강노 결사대',
        systemRole: '보호막 파쇄 · 대기병 일제사격 · 역전 사격',
        description:
          '계교 전투에서 백마의종을 꺾었던 철갑 강노 결사대입니다. 대기병 특효, 방어 관통, 치명타 화력을 집중 강화합니다.',
        bonusSummary: '대기병 +17~40% · 관통 +6~20% · 치명 +5~17% · 개전 SP+12',
        defaultUnlocked: false,
        defaultLevel: 1,
        unlockGold: 420,
        unlockManuals: 1,
        trainGold: 180,
        baseStatsLv1: {
          antiCavPct: 12,
          critBonus: 5,
          defPiercePct: 6,
          coreStr: 1,
        },
        perLevelGain: {
          antiCavPct: 1.8,
          critBonus: 0.8,
          defPiercePct: 1,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 계교 선등 진형',
            description: '대기병 피해가 즉시 추가 확보됩니다.',
            bonuses: { antiCavPct: 5 },
          },
          {
            level: 3,
            title: 'Lv.3 철갑 강노 장전',
            description: '방어 관통 훈련으로 장갑 관통력이 올라갑니다.',
            bonuses: { defPiercePct: 5 },
          },
          {
            level: 5,
            title: 'Lv.5 결사 일제사격',
            description: '무력과 일반 공격력이 강화됩니다.',
            bonuses: { coreStr: 2, atkPct: 4 },
          },
          {
            level: 7,
            title: 'Lv.7 파진 치명 연노',
            description: '치명타와 대기병 특효가 대폭 상승합니다.',
            bonuses: { critBonus: 5, antiCavPct: 7 },
          },
          {
            level: 10,
            title: 'Lv.10 선등 결사대 극의',
            description: '개전 기력 +12와 대기병 전승 위력 극대화가 개방됩니다.',
            bonuses: { startSp: 12, atkPct: 6 },
          },
        ],
        heirloomHeroIds: ['guanyinping', 'lumeng', 'simayi'],
        heirloomFeatureName: '결사 역전 파갑사',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 자신 HP%가 적보다 낮을수록 비례 추가 피해(최대 +35%, 최소 +15%) + 기병 상대 +35%(만렙 +45%), 적 보호막 즉시 제거 & 40% 기절/궤주.',
        heirloomStatBonuses: { coreStr: 2, antiCavPct: 8, defPiercePct: 6 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '대기병 피해(+17~40%)와 방어 관통(+6~20%)으로 철갑 기병과 보호막 적을 철저히 분쇄합니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장의 체력 비율이 적보다 낮으면 +15~35% 역전 피해가 발동하며 기병 상대로 +35% 추가 피해를 입힙니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장 공격 적중 시 적의 보호막(SHIELD)을 즉시 파쇄하고 40% 확률로 1턴 기절 또는 궤주를 부여합니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '개전 기력 +12와 최종 공격력 +6% 보너스가 개방됩니다.',
          '전승 무장 지휘 시 기병 계열 대상 전승 추가 피해가 +35% → +45%로 강화됩니다.',
          '만렙 기준 기본 대기병 +40%와 합산 시 최강 기병 천적 강노대로 완성됩니다.',
        ],
      },
      {
        id: 'deunggap',
        campId: 'mudang',
        name: '등갑군',
        hanja: '藤甲軍',
        commanderHint: '올돌골 · 남만 등갑 특수병',
        imageUrl: '/src/assets/images/troop_siege_rtk_1795745202019.jpg',
        suitability: '적합: 물방 · 남만 유파',
        troopFamilyLabel: '남만 중갑 반탄병',
        systemRole: '물리·원거리 철벽 경감 · 재생 · 위압 진형',
        description:
          '기름에 절인 등나무 갑옷으로 칼날과 화살을 튕겨내는 남만 특수 부대입니다. 압도적인 방어력과 피격 경감·체력을 길러냅니다.',
        bonusSummary: '방어 +14~43% · 피격 -8~25% · 체력 +5~26% · 턴SP+4',
        defaultUnlocked: false,
        defaultLevel: 1,
        unlockGold: 460,
        unlockManuals: 1,
        trainGold: 190,
        baseStatsLv1: {
          defPct: 10,
          dmgTakenReductionPct: 8,
          hpPct: 5,
          coreLdr: 1,
        },
        perLevelGain: {
          defPct: 1.8,
          dmgTakenReductionPct: 0.8,
          hpPct: 1.2,
        },
        trainingMilestones: [
          {
            level: 1,
            title: 'Lv.1 유지 등갑 가공',
            description: '초기 물리 방어력이 즉시 증가합니다.',
            bonuses: { defPct: 4 },
          },
          {
            level: 3,
            title: 'Lv.3 도검 화살 반탄',
            description: '받는 피해 경감과 체력이 추가로 확보됩니다.',
            bonuses: { dmgTakenReductionPct: 4, hpPct: 4 },
          },
          {
            level: 5,
            title: 'Lv.5 남만 불침 중갑',
            description: '지휘관 통솔력과 방어력이 한층 견고해집니다.',
            bonuses: { coreLdr: 2, defPct: 5 },
          },
          {
            level: 7,
            title: 'Lv.7 수호 강인 육신',
            description: '최대 체력과 매 턴 기력 회복이 증가합니다.',
            bonuses: { hpPct: 6, spPerTurn: 4 },
          },
          {
            level: 10,
            title: 'Lv.10 천하 불패 등갑진',
            description: '피격 피해 감소와 방어력이 극한에 달합니다.',
            bonuses: { dmgTakenReductionPct: 6, defPct: 8 },
          },
        ],
        heirloomHeroIds: ['zhoutai', 'jiaxu', 'diaochan', 'wangyun'],
        heirloomFeatureName: '등갑 반탄 재생진',
        heirloomFeatureDesc:
          '전승 무장 지휘 시 비책략(물리/원거리) 피격 피해 -25%(만렙 -32%), 화상 지속 피해 -50%, 매 턴 잃은 HP 10%(만렙 14%) 재생 + 인접 1칸 적 1턴 사기 저하 부여.',
        heirloomStatBonuses: { coreLdr: 2, defPct: 6, dmgTakenReductionPct: 4 },
        skillEffects: [
          {
            label: '기초 효과 1',
            text: '압도적인 방어(+14~43%)·피격 경감(-8~25%)·체력(+5~26%)으로 아군 최전선을 묵묵히 지탱합니다.',
          },
          {
            label: '기초 효과 2',
            text: '전승 무장 지휘 시 물리/원거리 피격 피해를 25% 추가 경감하고 화상 지속 피해를 절반(-50%)으로 줄입니다.',
          },
          {
            label: '기초 효과 3',
            text: '전승 무장은 매 턴 잃은 체력의 10%를 재생하며 인접 1칸 적에게 1턴 사기 저하(방어 -20%)를 퍼뜨립니다.',
          },
        ],
        maxLevelTrainingEffects: [
          '방어력 +8% · 피격 경감 +6%가 추가로 개방되어 물리 방어의 정점을 찍습니다.',
          '전승 무장 지휘 시 비책략(물리/원거리) 피격 경감이 -25% → -32%로 강화됩니다.',
          '전승 무장의 매 턴 잃은 체력 재생량이 10% → 14%로 상승합니다.',
        ],
      },
    ],
  },
];

export const SPECIAL_REGIMENTS: SpecialRegimentDef[] = SPECIAL_REGIMENT_CAMPS.flatMap(
  (c) => c.regiments
);

export const SPECIAL_REGIMENT_MAP: Record<string, SpecialRegimentDef> = Object.fromEntries(
  SPECIAL_REGIMENTS.map((r) => [r.id, r])
);
