import {
  MasterEmblemDef,
  MasterEmblemId,
  MasterEmblemState,
  SpecialRegimentDef,
  SpecialRegimentScalingStats,
} from '../types/game';

export const MAX_MASTER_EMBLEM_LEVEL = 10;
export const MAX_MASTER_EMBLEMS_PER_HERO = 3;

export function isMasterEligibleHeroId(heroId?: string | null): boolean {
  return (
    heroId === 'gongsunzan' ||
    heroId === 'zhangliang' ||
    heroId === 'guojia' ||
    heroId === 'suyeonhwa' ||
    heroId === 'lyujun' ||
    heroId === 'caoxing' ||
    heroId === 'yisunsin'
  );
}

export const YELLOW_TURBAN_REGIMENT: SpecialRegimentDef = {
  id: 'hwanggeon_taepyeong',
  campId: 'yellow_turban',
  name: '장량 태평 명장군',
  hanja: '張梁太平名將軍',
  commanderHint: '장량 명장 전승 지휘 · 부상 환원 오라',
  imageUrl: '/src/assets/images/reg_yellow_turban_manhwa_1797595706517.jpg',
  suitability: '적합: 부상 환원 · 지속 전투 · 명장 보조',
  troopFamilyLabel: '장량 명장 전용 태평 정예군',
  systemRole: '부상 병력 주변 아군 환원 · 보호막·공격 버프 · 광역 도술',
  description:
    '인공장군 명장 장량이 조련한 전용 명장 정예 군단입니다. 전투 중 입은 자신의 부상 병력 일부를 매 턴과 피격 시 주변 2칸 아군의 병력 회복·보호막·공격 상승 버프로 되돌려주는 [장량 명장 환원진] 오라를 발동합니다.',
  bonusSummary: '체력 +10~38% · 책략 +8~28% · 방어 +8~26% · 부상 병력 아군 환원 오라',
  defaultUnlocked: false,
  defaultLevel: 1,
  unlockGold: 420,
  unlockManuals: 1,
  trainGold: 185,
  baseStatsLv1: {
    hpPct: 10,
    magPct: 8,
    defPct: 8,
    dmgTakenReductionPct: 5,
    coreLdr: 2,
    coreInt: 2,
  },
  perLevelGain: {
    hpPct: 2.2,
    magPct: 1.5,
    defPct: 1.4,
    dmgTakenReductionPct: 0.4,
  },
  trainingMilestones: [
    {
      level: 1,
      title: 'Lv.1 황건 결집 · 부상 환원 개시',
      description: '자신의 부상 병력 20%를 주위 2칸 아군 치유·기력 버프로 전환하고 황건 3대 비결 스킬을 습득합니다.',
      bonuses: { spPerTurn: 3 },
    },
    {
      level: 3,
      title: 'Lv.3 태평 부적 호신진',
      description: '최대 체력과 방어력이 크게 상승하여 전선 유지력이 강화됩니다.',
      bonuses: { hpPct: 5, defPct: 5 },
    },
    {
      level: 5,
      title: 'Lv.5 인공장군 기적 진법',
      description: '지력과 통솔, 책략 화력이 동시에 증가합니다.',
      bonuses: { coreInt: 3, coreLdr: 3, magPct: 5 },
    },
    {
      level: 7,
      title: 'Lv.7 황천 수호 결속',
      description: '피격 경감과 매 턴 SP 회복이 추가 상승합니다.',
      bonuses: { dmgTakenReductionPct: 4, spPerTurn: 4 },
    },
    {
      level: 10,
      title: 'Lv.10 황건적의 난 · 태평 극의',
      description: '개전 기력 +14, 턴당 SP+4, 최대 체력 +6%, 부상 환원 효율 극대화(32%)가 해방됩니다.',
      bonuses: { startSp: 14, spPerTurn: 4, hpPct: 6, defPct: 4 },
    },
  ],
  heirloomHeroIds: ['zhangliang'],
  heirloomFeatureName: '황건적의 난 · 인공장군 부상 환원진',
  heirloomFeatureDesc:
    '장량 지휘 시 부상 병력 환원율이 20% → 32%(만렙 42%)로 증폭되며, 환원 치유를 받은 아군은 2턴 [보호막]과 [공격 상승], 기력 SP +6을 함께 획득합니다.',
  heirloomStatBonuses: { coreInt: 3, coreLdr: 3, hpPct: 6, dmgTakenReductionPct: 4 },
  grantedSkillIds: ['reg_hwanggeon_hwanwon', 'reg_taepyeong_bujeok', 'reg_changcheon_pokryeol'],
  skillEffects: [
    {
      label: '황건적의 난 버프',
      text: '턴 개시 및 피격 반동 시 자신의 잃은 병력(부상 병력)의 20~42%를 주위 2칸 내 아군에게 치유·보호막 버프로 되돌려줍니다.',
    },
    {
      label: '태평 3대 비결',
      text: '장착 시 [태평 부상 환원진](패시브)·[황천 태평 부적]·[창천 황건 폭렬진] 3종 특수 스킬을 즉시 구사합니다.',
    },
    {
      label: '명장 전용 증표 연계',
      text: '공손찬·장량 명장 전용 6종 증표를 함께 장착하면 부상 환원 효율과 명장 전투력이 비약적으로 상승합니다.',
    },
  ],
  maxLevelTrainingEffects: [
    '개전 기력 +14 · 턴당 SP+4 · 체력 +6% · 방어 +4%가 동시에 해방됩니다.',
    '부상 병력 아군 환원 비율이 기본 20%에서 전승 만렙 기준 최대 42%까지 확장됩니다.',
    '환원 버프 대상이 최대 HP 상태여도 초과 치유량만큼 2턴 [보호막]·[공격 상승]으로 전환됩니다.',
  ],
};

export const GUOJIA_ORACLE_REGIMENT: SpecialRegimentDef = {
  id: 'wei_cheongi_corps',
  campId: 'wei_oracle',
  name: '봉효 천기군',
  hanja: '奉孝天機軍',
  commanderHint: '곽가 전승 지휘 · 십승십패 전장 분석·방진 와해',
  imageUrl: '/src/assets/images/reg_guojia_oracle_manhwa_1797595709227.jpg',
  suitability: '적합: 책략 지휘 · 진형 와해 · 조건부 광역 책략',
  troopFamilyLabel: '특수 조위 기모 책사단',
  systemRole: '적진 허점 분석 · 방어 관통 · 기력 순환 · 전열 붕괴 추격',
  description:
    '조위의 귀재 모사 곽가가 조련한 전속 참모 책사단입니다. 적군의 밀집 대형과 방어 취약·사기 저하 상태를 실시간으로 포착하여 지력 화력과 방어 관통을 끌어올리고, 조건부 명장 전술 [십승십패 · 천기예단]의 순환을 가속합니다.',
  bonusSummary: '책략 +10~38% · 지력 +3~8 · 민첩 +2~6 · 방어 관통 +8~24% · 턴당 SP +4~11',
  defaultUnlocked: false,
  defaultLevel: 1,
  unlockGold: 420,
  unlockManuals: 1,
  trainGold: 185,
  baseStatsLv1: {
    magPct: 10,
    hpPct: 6,
    evadeBonus: 4,
    defPiercePct: 8,
    coreInt: 3,
    coreAgi: 2,
  },
  perLevelGain: {
    magPct: 2.3,
    hpPct: 1.2,
    defPiercePct: 1.2,
    evadeBonus: 0.4,
  },
  trainingMilestones: [
    {
      level: 1,
      title: 'Lv.1 십승 정찰망 · 기모 개시',
      description: '개전 기력 +8 · 턴당 SP +4를 얻고 [십승 통찰진]·[허실 분석책]·[천기 파진격] 3대 비책을 습득합니다.',
      bonuses: { startSp: 8, spPerTurn: 4 },
    },
    {
      level: 3,
      title: 'Lv.3 허실 간파 · 방진 침투',
      description: '책략 화력과 방어 관통력이 상승해 견고한 전열을 꿰뚫습니다.',
      bonuses: { magPct: 5, defPiercePct: 4 },
    },
    {
      level: 5,
      title: 'Lv.5 유주 원정 연산진',
      description: '지력과 통솔, 치명타 확률이 크게 오릅니다.',
      bonuses: { coreInt: 3, coreLdr: 2, critBonus: 4 },
    },
    {
      level: 7,
      title: 'Lv.7 기선 제압 · 신산 기동',
      description: '민첩과 회피, 매 턴 기력 수급이 강화됩니다.',
      bonuses: { coreAgi: 3, evadeBonus: 4, spPerTurn: 3 },
    },
    {
      level: 10,
      title: 'Lv.10 십승십패 · 천기 극성',
      description: '개전 기력 +14 · 턴당 SP +4 · 책략 +8% · 치명 +5%가 해방되어 [천기예단] 적중 시 약화 적진 추가 방진 붕괴가 발동합니다.',
      bonuses: { startSp: 14, spPerTurn: 4, magPct: 8, critBonus: 5 },
    },
  ],
  heirloomHeroIds: ['guojia'],
  heirloomFeatureName: '십승십패 · 봉효 전장 통찰진 & 회춘 비책',
  heirloomFeatureDesc:
    '곽가 지휘 시 지력·통솔·방어 관통이 추가 상승하며, 적군 밀집·전열 붕괴·사기 저하 포착 시 책략 피해 증폭(+12%, 만렙 +20%)과 아군 SP 환류가 발동합니다. [추가 조건] 서적 보물 [회춘천기비록]을 보유·장착해 전용 비책 [천기 회춘 비책]이 활성화된 경우 곽가가 젊은 시절의 모습으로 회춘하여 책략·기동·치명타·초기 기력이 비약적으로 상승합니다.',
  heirloomStatBonuses: { coreInt: 3, coreLdr: 2, magPct: 6, defPiercePct: 5 },
  grantedSkillIds: ['reg_cheongi_tongchal', 'reg_cheongi_heosil', 'reg_cheongi_pajin'],
  skillEffects: [
    {
      label: '십승 통찰 오라',
      text: '지력·책략·회피·기력 순환을 강화하고 약화된 적 대상에게 가하는 책략 피해와 방어 관통을 끌어올립니다.',
    },
    {
      label: '천기 3대 비책',
      text: '장착 시 [십승 통찰진](패시브)·[허실 분석책]·[천기 파진격] 3종의 전속 책략을 즉시 사용할 수 있습니다.',
    },
    {
      label: '추가 조건 · 젊은 시절 회춘',
      text: '곽가에게 [봉효 천기군]을 배속하고 아이템으로만 획득 가능한 [회춘천기비록] 장착 시 [천기 회춘 비책]과 함께 초상화가 젊은 시절로 자동 전환되며 책략 +15% · 치명 +8% · 이동 +1 · 개전 SP +12 · [천기예단] +15%가 발동합니다.',
    },
    {
      label: '만렙 전승 효과',
      text: '곽가 지휘 Lv.10 도달 시 책략 공격 적중 후 약화 상태의 적에게 사기 저하·SP 압박을 퍼뜨리고 자신의 재사용 순환을 돕습니다.',
    },
  ],
  maxLevelTrainingEffects: [
    '개전 기력 +14 · 턴당 SP +4 · 책략 +8% · 치명 +5%가 동시에 해방됩니다.',
    '곽가 전승 만렙 시 취약 적군 대상 책략 추가 피해(+20%) 및 조건부 전술 발동 효율이 극대화됩니다.',
    '명장 전용 증표(최대 3슬롯)와 결합 시 개전 SP와 지력·방어 관통이 크게 상승합니다.',
  ],
};

export const SUYEONHWA_LOTUS_REGIMENT: SpecialRegimentDef = {
  id: 'wu_cheongyeon_corps',
  campId: 'wu_lotus',
  name: '청련비창군',
  hanja: '靑蓮飛槍軍',
  commanderHint: '소연화 전용 지휘 · 화염 창무 · 연쇄 연화돌격',
  imageUrl: '/src/assets/images/reg_suyeonhwa_lotus_manhwa_1797595709987.jpg',
  suitability: '적합: 소연화 전속 · 기동 창진 · 화상 연쇄 폭발',
  troopFamilyLabel: '특수 강동 비련 화창대',
  systemRole: '선봉 창무 돌격 · 화상 적 대상 추가 피해 · 치명/연격 순환',
  description:
    '청련여장군 소연화가 직접 조련한 강동 정예 홍련 화창대입니다. 붉은 연꽃 창기를 앞세워 적 방진을 정면에서 관통하고, 불타는 적을 베어 넘길 때마다 기력과 이동 탄력을 되돌려받습니다.',
  bonusSummary: '물리 +11~40% · 무력 +3~8 · 민첩 +3~8 · 방관 +8~24% · 치명 +6~16% · 이동 +1',
  defaultUnlocked: false,
  defaultLevel: 1,
  unlockGold: 420,
  unlockManuals: 1,
  trainGold: 185,
  baseStatsLv1: {
    atkPct: 11,
    hpPct: 6,
    critBonus: 6,
    defPiercePct: 8,
    moveBonus: 1,
    coreStr: 3,
    coreAgi: 3,
  },
  perLevelGain: {
    atkPct: 2.3,
    hpPct: 1.3,
    defPiercePct: 1.2,
    critBonus: 0.6,
  },
  trainingMilestones: [
    {
      level: 1,
      title: 'Lv.1 청련 개진 · 홍련 창무',
      description: '개전 SP +10 · 턴당 SP +3을 얻고 [청련 염화창]·[홍련 비보진]·[만화 연격살] 3대 비기를 습득합니다.',
      bonuses: { startSp: 10, spPerTurn: 3 },
    },
    {
      level: 3,
      title: 'Lv.3 열화 돌관 · 철갑 분쇄',
      description: '물리 공격과 방어 관통력이 상승해 전열 중갑을 꿰뚫습니다.',
      bonuses: { atkPct: 5, defPiercePct: 4 },
    },
    {
      level: 5,
      title: 'Lv.5 월영 비련 · 선봉 맹진',
      description: '무력과 민첩, 치명타 확률이 크게 강화됩니다.',
      bonuses: { coreStr: 3, coreAgi: 3, critBonus: 4 },
    },
    {
      level: 7,
      title: 'Lv.7 비화 연환 · 붉은 소용돌이',
      description: '통솔과 화염 피해, 매 턴 기력 수급이 상승합니다.',
      bonuses: { coreLdr: 2, fireDmgPct: 14, spPerTurn: 3 },
    },
    {
      level: 10,
      title: 'Lv.10 청련월화 · 불패여신강림',
      description: '개전 SP +14 · 턴당 SP +4 · 물리 +8% · 치명 +5%가 해방되어 [만화파진] 및 화창 공격 시 추가 폭발이 발동합니다.',
      bonuses: { startSp: 14, spPerTurn: 4, atkPct: 8, critBonus: 5 },
    },
  ],
  heirloomHeroIds: ['suyeonhwa'],
  heirloomFeatureName: '청련비화 · 화상 적 추가타 & 만화파진 연쇄',
  heirloomFeatureDesc:
    '소연화 전용 지휘 시 무력·민첩·화염 위력이 추가 상승하며, [화상]·[사기 저하] 상태의 적 공격 시 물리/창술 피해 증폭(+14%, 만렙 +24%)과 처치·치명 시 반경 1칸 홍련 화염 파동이 연쇄 발동합니다.',
  heirloomStatBonuses: { coreStr: 3, coreAgi: 3, atkPct: 7, fireDmgPct: 12 },
  grantedSkillIds: ['reg_cheongyeon_yeomhwa', 'reg_cheongyeon_bibo', 'reg_cheongyeon_yeongyeok'],
  skillEffects: [
    {
      label: '청련 비화 오라',
      text: '물리 공격·민첩·화염 피해·이동력을 강화하고 화상 상태 적을 상대로 한 창술 돌파 피해를 극대화합니다.',
    },
    {
      label: '청련 3대 비기',
      text: '배속 시 [청련 염화창]·[홍련 비보진]·[만화 연격살] 3종의 전속 비기를 즉시 사용할 수 있습니다.',
    },
    {
      label: '만렙 전승 효과',
      text: '소연화 지휘 Lv.10 도달 시 치명 또는 화상 적 공격 후 반경 1칸 적에게 추가 화염 창기 피해를 퍼붓고 SP를 회수합니다.',
    },
  ],
  maxLevelTrainingEffects: [
    '개전 SP +14 · 턴당 SP +4 · 물리 +8% · 치명 +5%가 동시에 해방됩니다.',
    '소연화 전승 만렙 시 화상/사기저하 적 대상 물리 피해 증폭(+24%) 및 1칸 화염 여파가 발동합니다.',
    '전용 신화 무기 [청련비화창] 및 명장 증표와 결합 시 강동 최강의 선봉 돌파 병종으로 완성됩니다.',
  ],
};

export const LYUJUN_HWAGEUK_REGIMENT: SpecialRegimentDef = {
  id: 'lyujun_hwageuk_corps',
  campId: 'lyujun_hwageuk',
  name: '여준 화극 명장군',
  hanja: '呂俊火戟名將軍',
  commanderHint: '여준 명장 전용 지휘 · 문무겸비 팔진 화극창대',
  imageUrl: '/src/assets/images/hero_lyujun_1796747145905.jpg',
  suitability: '적합: 여준 전속 · 물리/책략 쌍극 · 팔진 돌파',
  troopFamilyLabel: '여준 명장 전용 화극 친위군',
  systemRole: '쌍극 화극 돌격 · 팔진 방어관통 · 화상/사기저하 연쇄 제어',
  description:
    '여포의 무예와 초선의 슬기, 제갈량의 팔진 병법을 모두 물려받은 명장 여준이 조련한 전용 정예 군단입니다. 물리 화력과 책략 위력을 동시에 끌어올려 전장의 모든 상성에 대응하는 문무겸비 돌파 부대입니다.',
  bonusSummary: '공·책 +10~34% · 무·지 +3~8 · 방관 +8~24% · 치명 +6~16% · 이동 +1',
  defaultUnlocked: false,
  defaultLevel: 1,
  unlockGold: 460,
  unlockManuals: 2,
  trainGold: 190,
  baseStatsLv1: {
    atkPct: 10,
    magPct: 10,
    hpPct: 6,
    critBonus: 6,
    defPiercePct: 8,
    moveBonus: 1,
    coreStr: 3,
    coreInt: 3,
  },
  perLevelGain: {
    atkPct: 2.0,
    magPct: 2.0,
    hpPct: 1.2,
    defPiercePct: 1.2,
    critBonus: 0.6,
  },
  trainingMilestones: [
    {
      level: 1,
      title: 'Lv.1 화극 개진 · 팔진 입문',
      description: '개전 SP +10 · 턴당 SP +3을 얻고 [화극 쌍룡격]·[팔진 화염장]·[천명 패도진] 3대 비기를 습득합니다.',
      bonuses: { startSp: 10, spPerTurn: 3 },
    },
    {
      level: 3,
      title: 'Lv.3 문무 쌍극 연마',
      description: '공격·책략·방어 관통이 균형 있게 상승합니다.',
      bonuses: { atkPct: 5, magPct: 5, defPiercePct: 4 },
    },
    {
      level: 5,
      title: 'Lv.5 백봉 화극 돌격',
      description: '무력·지력·치명타 확률이 크게 강화됩니다.',
      bonuses: { coreStr: 3, coreInt: 3, critBonus: 4 },
    },
    {
      level: 7,
      title: 'Lv.7 와룡 진법 공명',
      description: '통솔·피격 경감·턴당 기력 수급이 강화됩니다.',
      bonuses: { coreLdr: 3, dmgTakenReductionPct: 5, spPerTurn: 3 },
    },
    {
      level: 10,
      title: 'Lv.10 여준 화극 극의',
      description: '개전 SP +14 · 턴당 SP +4 · 공/책 +6% · 치명 +5%가 해방되어 화극팔진 위력이 극대화됩니다.',
      bonuses: { startSp: 14, spPerTurn: 4, atkPct: 6, magPct: 6, critBonus: 5 },
    },
  ],
  heirloomHeroIds: ['lyujun'],
  heirloomFeatureName: '화극팔진 · 문무쌍극 파쇄진',
  heirloomFeatureDesc:
    '여준 지휘 시 물리·책략·방어 관통이 추가 상승하며, 적에게 화상/사기저하를 걸 때 치명타와 반격 억제 기세를 함께 발휘합니다.',
  heirloomStatBonuses: { coreStr: 3, coreInt: 3, atkPct: 7, magPct: 7, defPiercePct: 5 },
  grantedSkillIds: ['reg_lyujun_hwageuk', 'reg_lyujun_paljin', 'reg_lyujun_cheonmyeong'],
  skillEffects: [
    {
      label: '문무쌍극 오라',
      text: '물리 공격과 책략 화력, 방어 관통·기동력을 동시에 상승시켜 어떤 방진에도 대응합니다.',
    },
    {
      label: '화극 3대 비기',
      text: '배속 시 [화극 쌍룡격]·[팔진 화염장]·[천명 패도진] 3종의 전속 비기를 구사합니다.',
    },
    {
      label: '만렙 전승 효과',
      text: '여준 지휘 Lv.10 도달 시 개전 SP+24 · 턴당 SP+10 · 쌍극 위력 극대화로 첫 턴부터 필살 연계를 전개합니다.',
    },
  ],
  maxLevelTrainingEffects: [
    '개전 SP +14 · 턴당 SP +4 · 공/책 +6% · 치명 +5%가 동시에 해방됩니다.',
    '여준 전승 시 물리·책략 쌍극 피해와 방어 관통이 크게 증폭됩니다.',
    '명장 전용 증표(최대 3슬롯) 장착 시 천하 최강의 만능 선봉 명장으로 완성됩니다.',
  ],
};

export const MASTER_EMBLEMS: MasterEmblemDef[] = [
  {
    id: 'emblem_huangtian',
    name: '황천태평 증표',
    hanja: '黃天太平之證',
    rarityLabel: '신화',
    accentColor: '#F5C451',
    roleTag: '부상 환원 · 치유 증폭',
    recommendedMasterId: 'zhangliang',
    unlockGold: 360,
    unlockManuals: 1,
    upgradeGoldBase: 170,
    maxLevel: MAX_MASTER_EMBLEM_LEVEL,
    description: '황건적의 난 태평도를 상징하는 명장 전용 첫 번째 증표입니다. 부상 환원 버프 효율과 최대 병력·책략을 높입니다.',
    effectSummary: '체력 +8~26% · 책략 +6~18% · 부상 아군 환원율 +8~17%',
    woundedReturnBonusPct: 8,
    baseBonuses: { hpPct: 8, magPct: 6, coreInt: 2, spPerTurn: 2 },
    perLevelBonuses: { hpPct: 2.0, magPct: 1.3, coreInt: 0.4, spPerTurn: 0.3 },
  },
  {
    id: 'emblem_baekma_sky',
    name: '백마천위 증표',
    hanja: '白馬天威之證',
    rarityLabel: '신화',
    accentColor: '#E8B85B',
    roleTag: '기동 · 원거리 극대화',
    recommendedMasterId: 'gongsunzan',
    unlockGold: 360,
    unlockManuals: 1,
    upgradeGoldBase: 170,
    maxLevel: MAX_MASTER_EMBLEM_LEVEL,
    description: '유주 정예 백마의종의 천위를 계승한 명장 전용 증표입니다. 물리 공격·치명·기동력을 크게 끌어올립니다.',
    effectSummary: '공격 +8~26% · 치명 +4~13% · 민첩 +3~7 · 이동 +1',
    baseBonuses: { atkPct: 8, critBonus: 4, coreAgi: 3, moveBonus: 1 },
    perLevelBonuses: { atkPct: 2.0, critBonus: 1.0, coreAgi: 0.5 },
  },
  {
    id: 'emblem_ren_gong',
    name: '인공장군 인신',
    hanja: '人公將軍印信',
    rarityLabel: '명장',
    accentColor: '#E58F4B',
    roleTag: '수호 · 피해 경감',
    recommendedMasterId: 'zhangliang',
    unlockGold: 340,
    unlockManuals: 1,
    upgradeGoldBase: 160,
    maxLevel: MAX_MASTER_EMBLEM_LEVEL,
    description: '인공장군 장량의 지휘 권위를 새긴 증표입니다. 전열 유지력과 부상 환원 버프 빈도를 강화합니다.',
    effectSummary: '방어 +8~24% · 피격 경감 +4~11% · 통솔 +3~7 · 부상 환원 +6%',
    woundedReturnBonusPct: 6,
    baseBonuses: { defPct: 8, dmgTakenReductionPct: 4, coreLdr: 3 },
    perLevelBonuses: { defPct: 1.8, dmgTakenReductionPct: 0.75, coreLdr: 0.5 },
  },
  {
    id: 'emblem_taiping_seal',
    name: '태평도문 옥패',
    hanja: '太平道紋玉佩',
    rarityLabel: '명장',
    accentColor: '#5ED098',
    roleTag: '기력 · 명장 스킬 순환',
    recommendedMasterId: 'zhangliang',
    unlockGold: 380,
    unlockManuals: 1,
    upgradeGoldBase: 180,
    maxLevel: MAX_MASTER_EMBLEM_LEVEL,
    description: '태평도 비전의 기력을 응축한 옥패 증표입니다. 개전 기력과 매 턴 SP 수급을 가속해 명장 필살기 가동을 앞당깁니다.',
    effectSummary: '개전 SP +12~30 · 턴당 SP +4~10 · 책략 +5~16% · 치명 +3~8%',
    baseBonuses: { startSp: 12, spPerTurn: 4, magPct: 5, critBonus: 3 },
    perLevelBonuses: { startSp: 2, spPerTurn: 0.65, magPct: 1.2, critBonus: 0.5 },
  },
  {
    id: 'emblem_northern_vanguard',
    name: '유주선봉 금패',
    hanja: '幽州先鋒金牌',
    rarityLabel: '명장',
    accentColor: '#69B4F2',
    roleTag: '관통 · 반격 파쇄',
    recommendedMasterId: 'gongsunzan',
    unlockGold: 380,
    unlockManuals: 1,
    upgradeGoldBase: 180,
    maxLevel: MAX_MASTER_EMBLEM_LEVEL,
    description: '북방 이민족과 군웅을 격파한 선봉 금패 증표입니다. 방어 관통과 반격 피해를 극대화합니다.',
    effectSummary: '방어 관통 +6~18% · 반격 피해 +8~22% · 무력 +3~8 · 공격 +5~15%',
    baseBonuses: { defPiercePct: 6, counterDmgPct: 8, coreStr: 3, atkPct: 5 },
    perLevelBonuses: { defPiercePct: 1.3, counterDmgPct: 1.5, coreStr: 0.55, atkPct: 1.1 },
  },
  {
    id: 'emblem_three_lords',
    name: '천명명장 금인',
    hanja: '天命名將金印',
    rarityLabel: '신화',
    accentColor: '#F37A5A',
    roleTag: '전능력치 통합 강화',
    recommendedMasterId: 'gongsunzan',
    unlockGold: 440,
    unlockManuals: 2,
    upgradeGoldBase: 200,
    maxLevel: MAX_MASTER_EMBLEM_LEVEL,
    description: '명장 등급 장수에게만 허락된 지존 증표입니다. 무력·지력·통솔·민첩과 공·책·방·병력을 균형 있게 끌어올립니다.',
    effectSummary: '무·지·통·민 +2~6 · 공/책/방/체 +5~16% · 피격 경감 +3~8%',
    baseBonuses: {
      coreStr: 2,
      coreInt: 2,
      coreLdr: 2,
      coreAgi: 2,
      atkPct: 5,
      magPct: 5,
      defPct: 5,
      hpPct: 5,
      dmgTakenReductionPct: 3,
    },
    perLevelBonuses: {
      coreStr: 0.45,
      coreInt: 0.45,
      coreLdr: 0.45,
      coreAgi: 0.45,
      atkPct: 1.2,
      magPct: 1.2,
      defPct: 1.2,
      hpPct: 1.2,
      dmgTakenReductionPct: 0.55,
    },
  },
];

export const MASTER_EMBLEM_MAP: Record<MasterEmblemId, MasterEmblemDef> = Object.fromEntries(
  MASTER_EMBLEMS.map((e) => [e.id, e])
) as Record<MasterEmblemId, MasterEmblemDef>;

export function createInitialMasterEmblemsState(): Record<string, MasterEmblemState> {
  return Object.fromEntries(
    MASTER_EMBLEMS.map((e) => [
      e.id,
      {
        unlocked: false, // 병영 조건부 해금 원칙: 첫 단계부터 자동 적용되지 않음
        level: 1,
        assignedHeroId: undefined,
      },
    ])
  );
}

export function normalizeMasterEmblemsState(
  raw?: Record<string, Partial<MasterEmblemState>> | null
): Record<string, MasterEmblemState> {
  const base = createInitialMasterEmblemsState();
  if (!raw || typeof raw !== 'object') return base;
  const heroCounts: Record<string, number> = {};
  for (const def of MASTER_EMBLEMS) {
    const prev = raw[def.id];
    if (!prev) continue;
    const unlocked = Boolean(prev.unlocked);
    const level = Math.max(1, Math.min(def.maxLevel, Math.floor(prev.level ?? 1)));
    let assignedHeroId =
      unlocked && prev.assignedHeroId && isMasterEligibleHeroId(prev.assignedHeroId)
        ? prev.assignedHeroId
        : undefined;
    if (assignedHeroId) {
      const cnt = heroCounts[assignedHeroId] ?? 0;
      if (cnt >= MAX_MASTER_EMBLEMS_PER_HERO) {
        assignedHeroId = undefined;
      } else {
        heroCounts[assignedHeroId] = cnt + 1;
      }
    }
    base[def.id] = { unlocked, level, assignedHeroId };
  }
  return base;
}

export function getMasterEmblemBonusesForLevel(
  emblemId: string,
  level: number
): SpecialRegimentScalingStats & { woundedReturnBonusPct: number } {
  const def = MASTER_EMBLEM_MAP[emblemId as MasterEmblemId];
  if (!def) return { woundedReturnBonusPct: 0 };
  const lv = Math.max(1, Math.min(def.maxLevel, Math.floor(level || 1)));
  const steps = lv - 1;
  const totals: SpecialRegimentScalingStats & { woundedReturnBonusPct: number } = {
    woundedReturnBonusPct:
      (def.woundedReturnBonusPct ?? 0) > 0
        ? Math.round((def.woundedReturnBonusPct ?? 0) + steps)
        : 0,
  };
  const keys = new Set<keyof SpecialRegimentScalingStats>([
    ...(Object.keys(def.baseBonuses) as (keyof SpecialRegimentScalingStats)[]),
    ...(Object.keys(def.perLevelBonuses) as (keyof SpecialRegimentScalingStats)[]),
  ]);
  for (const k of keys) {
    totals[k] = Number(
      ((def.baseBonuses[k] ?? 0) + (def.perLevelBonuses[k] ?? 0) * steps).toFixed(1)
    );
  }
  return totals;
}

export function getHeroMasterEmblemsSummary(
  heroId: string,
  masterEmblems?: Record<string, MasterEmblemState> | null
): {
  equippedDefs: { def: MasterEmblemDef; level: number }[];
  equippedIds: MasterEmblemId[];
  levels: Record<string, number>;
  totals: SpecialRegimentScalingStats;
  woundedReturnBonusPct: number;
} {
  if (!isMasterEligibleHeroId(heroId)) {
    return { equippedDefs: [], equippedIds: [], levels: {}, totals: {}, woundedReturnBonusPct: 0 };
  }
  const norm = normalizeMasterEmblemsState(masterEmblems);
  const totals: SpecialRegimentScalingStats = {};
  const equippedDefs: { def: MasterEmblemDef; level: number }[] = [];
  const equippedIds: MasterEmblemId[] = [];
  const levels: Record<string, number> = {};
  let woundedReturnBonusPct = 0;

  for (const def of MASTER_EMBLEMS) {
    const st = norm[def.id];
    if (!st?.unlocked || st.assignedHeroId !== heroId) continue;
    equippedDefs.push({ def, level: st.level });
    equippedIds.push(def.id);
    levels[def.id] = st.level;
    const b = getMasterEmblemBonusesForLevel(def.id, st.level);
    woundedReturnBonusPct += b.woundedReturnBonusPct;
    for (const k of Object.keys(b) as (keyof SpecialRegimentScalingStats)[]) {
      if ((k as string) === 'woundedReturnBonusPct') continue;
      totals[k] = Number(((totals[k] ?? 0) + (b[k] ?? 0)).toFixed(1));
    }
  }
  return { equippedDefs, equippedIds, levels, totals, woundedReturnBonusPct };
}
