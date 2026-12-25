import {
  DerivedStats,
  DuelPrestigeRank,
  DuelStageDef,
  DuelStanceId,
  ElementType,
  EnemyTemplate,
  GameSaveState,
  HeroInstance,
  HeroTemplate,
  TroopClassId,
} from '../types/game';
import { ENEMY_TEMPLATES, HERO_TEMPLATES, SKILLS } from './gameData';
import {
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  getElementMultiplier,
  getHeroActiveTroopClass,
} from '../utils/combatMath';
import { scoreUnitPower } from '../utils/progressionLogic';

export const MAX_DAILY_DUEL_WINS = 3;

export const DUEL_STAGES: DuelStageDef[] = [
  {
    id: 'duel_stage_1',
    order: 1,
    title: '사수관의 관문',
    subtitle: '서량 맹장 화웅과의 일합',
    enemyTemplateId: 'en_huaxiong',
    enemyLevel: 12,
    isBoss: false,
    difficultyWeight: 2,
    loreQuote: '술이 식기 전에 돌아오리다! 관동 제후들의 목을 내어놓아라!',
    firstClearReward: { gold: 900, fame: 120, stones: 3, seals: 3, tickets: 1, trainingTokens: 18 },
    dailyRepeatReward: { gold: 450, fame: 55, stones: 1, seals: 1, trainingTokens: 8 },
  },
  {
    id: 'duel_stage_2',
    order: 2,
    title: '백마진 선봉전',
    subtitle: '하북 제일검 안량과의 검결',
    enemyTemplateId: 'en_yanliang',
    enemyLevel: 18,
    isBoss: false,
    difficultyWeight: 3,
    loreQuote: '원가의 깃발 아래 나의 칼을 막을 자 누구냐!',
    firstClearReward: { gold: 1300, fame: 180, stones: 4, seals: 4, midBooks: 2, trainingTokens: 24 },
    dailyRepeatReward: { gold: 600, fame: 75, stones: 2, seals: 1, trainingTokens: 10 },
  },
  {
    id: 'duel_stage_3',
    order: 3,
    title: '연진교 추격전',
    subtitle: '하북 쌍벽 문추의 질풍돌격',
    enemyTemplateId: 'en_wenchou',
    enemyLevel: 24,
    isBoss: false,
    difficultyWeight: 4,
    loreQuote: '안량의 몫까지 내가 이 일기토에서 되갚아주겠다!',
    firstClearReward: { gold: 1750, fame: 240, stones: 5, seals: 5, tickets: 1, horseFeed: 4, trainingTokens: 30 },
    dailyRepeatReward: { gold: 780, fame: 95, stones: 2, seals: 2, trainingTokens: 12 },
  },
  {
    id: 'duel_stage_4',
    order: 4,
    title: '신정 야간 일기토',
    subtitle: '동래의 신궁 태사자와의 80합',
    enemyTemplateId: 'en_taishici',
    enemyLevel: 30,
    isBoss: true,
    difficultyWeight: 5,
    loreQuote: '대장부가 태어나 삼척의 칼과 활로 천하 영웅을 겨룰 뿐!',
    firstClearReward: { gold: 2300, fame: 320, stones: 6, seals: 6, highBooks: 1, masterBooks: 60, trainingTokens: 36 },
    dailyRepeatReward: { gold: 950, fame: 120, stones: 3, seals: 2, trainingTokens: 14 },
  },
  {
    id: 'duel_stage_5',
    order: 5,
    title: '금범적의 파도',
    subtitle: '강동 맹장 감녕의 기습 혈전',
    enemyTemplateId: 'en_ganning',
    enemyLevel: 36,
    isBoss: true,
    difficultyWeight: 6,
    loreQuote: '방울 소리가 들리면 이미 내 칼이 목 앞에 닿았을 것이다!',
    firstClearReward: { gold: 2900, fame: 400, stones: 7, seals: 8, tickets: 2, horseSummon: 1, trainingTokens: 44 },
    dailyRepeatReward: { gold: 1150, fame: 145, stones: 3, seals: 2, trainingTokens: 16 },
  },
  {
    id: 'duel_stage_6',
    order: 6,
    title: '동관의 나체 혈투',
    subtitle: '호후 허저와의 무지막지한 힘겨루기',
    enemyTemplateId: 'en_xuchu',
    enemyLevel: 42,
    isBoss: true,
    difficultyWeight: 8,
    loreQuote: '갑옷 따윈 벗어던져라! 호후 허저가 진검으로 상대해주마!',
    firstClearReward: { gold: 3600, fame: 520, stones: 8, seals: 10, highBooks: 2, masterBooks: 100, trainingTokens: 52 },
    dailyRepeatReward: { gold: 1380, fame: 170, stones: 4, seals: 3, trainingTokens: 18 },
  },
  {
    id: 'duel_stage_7',
    order: 7,
    title: '완성 쌍철극 결투',
    subtitle: '고대의 악래 전위와의 생사결',
    enemyTemplateId: 'en_dianwei',
    enemyLevel: 48,
    isBoss: true,
    difficultyWeight: 9,
    loreQuote: '내 쌍극이 부러질 때까지 한 걸음도 물러서지 않는다!',
    firstClearReward: { gold: 4400, fame: 650, stones: 10, seals: 12, tickets: 2, fragments: 10, trainingTokens: 60 },
    dailyRepeatReward: { gold: 1620, fame: 200, stones: 4, seals: 3, trainingTokens: 20 },
  },
  {
    id: 'duel_stage_8',
    order: 8,
    title: '번성의 백마 관극',
    subtitle: '죽음을 각오한 서량 맹장 방덕',
    enemyTemplateId: 'en_pangde',
    enemyLevel: 54,
    isBoss: true,
    difficultyWeight: 11,
    loreQuote: '관을 짜서 가져왔으니 오늘 이 자리에서 반드시 결판을 내리라!',
    firstClearReward: { gold: 5400, fame: 800, stones: 12, seals: 14, legendBooks: 1, masterBooks: 160, trainingTokens: 70 },
    dailyRepeatReward: { gold: 1900, fame: 240, stones: 5, seals: 4, trainingTokens: 22 },
  },
  {
    id: 'duel_stage_9',
    order: 9,
    title: '배수의 진 · 천하 병선',
    subtitle: '만고의 지략·병선 한신과의 최종 관문 전초',
    enemyTemplateId: 'en_hanxin',
    enemyLevel: 60,
    isBoss: true,
    difficultyWeight: 13,
    loreQuote: '다다익선이라 하나 일기토에서도 병법의 수는 끝이 없다.',
    firstClearReward: {
      gold: 6600,
      fame: 980,
      stones: 14,
      seals: 16,
      tickets: 3,
      masterBooks: 220,
      trainingTokens: 82,
    },
    dailyRepeatReward: { gold: 2250, fame: 280, stones: 6, seals: 4, trainingTokens: 26 },
  },
  {
    id: 'duel_stage_10',
    order: 10,
    title: '천하무쌍 패왕전',
    subtitle: '역발산기개세 · 초패왕 항우와의 최후 일기토',
    enemyTemplateId: 'en_xiangyu',
    enemyLevel: 68,
    isBoss: true,
    difficultyWeight: 15,
    loreQuote: '힘은 산을 뽑고 기개는 세상을 덮노니! 누가 나를 일기토로 꺾는가!',
    firstClearReward: {
      gold: 8800,
      fame: 1400,
      stones: 18,
      seals: 22,
      tickets: 4,
      legendBooks: 2,
      masterBooks: 320,
      trainingTokens: 100,
      masterTreasureMaterials: { crimson_cloud_silk: 2, master_forge_jade: 2 },
    },
    dailyRepeatReward: { gold: 2800, fame: 360, stones: 8, seals: 5, masterBooks: 50, trainingTokens: 32 },
  },
  {
    id: 'duel_stage_11',
    order: 11,
    title: '하비 독안의 맹세',
    subtitle: '발시담안의 맹장 하후돈과의 혈전',
    enemyTemplateId: 'en_xiahoudun',
    enemyLevel: 72,
    isBoss: true,
    difficultyWeight: 16,
    loreQuote: '부모의 정혈을 어찌 버릴 수 있으랴! 이 한 몸으로 너의 창을 막아주마!',
    firstClearReward: { gold: 9800, fame: 1550, stones: 20, seals: 24, tickets: 4, masterBooks: 360, trainingTokens: 110 },
    dailyRepeatReward: { gold: 3000, fame: 390, stones: 9, seals: 6, masterBooks: 60, trainingTokens: 36 },
  },
  {
    id: 'duel_stage_12',
    order: 12,
    title: '천수의 기린아 결투',
    subtitle: '와룡의 제자 강유와의 정면 대결',
    enemyTemplateId: 'en_jiangwei',
    enemyLevel: 76,
    isBoss: true,
    difficultyWeight: 17,
    loreQuote: '승상의 뜻을 이은 이 창이 어찌 꺾이리오! 전력을 다해 오너라!',
    firstClearReward: { gold: 10800, fame: 1700, stones: 22, seals: 26, highBooks: 3, masterBooks: 400, trainingTokens: 120 },
    dailyRepeatReward: { gold: 3250, fame: 420, stones: 9, seals: 6, masterBooks: 70, trainingTokens: 40 },
  },
  {
    id: 'duel_stage_13',
    order: 13,
    title: '정군산 신궁 노익장',
    subtitle: '백발백중의 명장 황충과의 극한 일합',
    enemyTemplateId: 'en_huangzhong',
    enemyLevel: 80,
    isBoss: true,
    difficultyWeight: 18,
    loreQuote: '늙었다 비웃는 자의 투구는 이미 내 화살 끝에 꿰뚫렸느니라!',
    firstClearReward: { gold: 12000, fame: 1880, stones: 24, seals: 28, tickets: 5, legendBooks: 2, trainingTokens: 132 },
    dailyRepeatReward: { gold: 3500, fame: 460, stones: 10, seals: 7, masterBooks: 80, trainingTokens: 44 },
  },
  {
    id: 'duel_stage_14',
    order: 14,
    title: '안문관 북방 철벽전',
    subtitle: '불패의 명장 이목과의 수비·반격 일기토',
    enemyTemplateId: 'en_limu',
    enemyLevel: 84,
    isBoss: true,
    difficultyWeight: 19,
    loreQuote: '공격의 빈틈을 기다려 단 한 합에 끝내는 것이 나의 무도다.',
    firstClearReward: { gold: 13500, fame: 2100, stones: 26, seals: 30, horseSummon: 1, masterBooks: 460, trainingTokens: 145 },
    dailyRepeatReward: { gold: 3800, fame: 500, stones: 11, seals: 7, masterBooks: 90, trainingTokens: 48 },
  },
  {
    id: 'duel_stage_15',
    order: 15,
    title: '장평 노장 불굴전',
    subtitle: '천하 명장 염파와의 혼신의 힘겨루기',
    enemyTemplateId: 'en_lianpo',
    enemyLevel: 88,
    isBoss: true,
    difficultyWeight: 20,
    loreQuote: '한 끼에 쌀 한 말과 고기 열 근을 먹거늘, 아직 전장에 설 힘은 차고 넘친다!',
    firstClearReward: { gold: 15200, fame: 2350, stones: 28, seals: 34, tickets: 5, legendBooks: 2, trainingTokens: 160 },
    dailyRepeatReward: { gold: 4100, fame: 540, stones: 12, seals: 8, masterBooks: 100, trainingTokens: 52 },
  },
  {
    id: 'duel_stage_16',
    order: 16,
    title: '막북 질풍 표기 결전',
    subtitle: '전설의 표기장군 곽거병과의 초고속 결투',
    enemyTemplateId: 'en_huoqubing',
    enemyLevel: 92,
    isBoss: true,
    difficultyWeight: 22,
    loreQuote: '생각할 틈은 주지 않는다. 바람보다 빠른 내 창을 받아내 보아라!',
    firstClearReward: { gold: 17000, fame: 2650, stones: 30, seals: 38, horseSummon: 2, masterBooks: 540, trainingTokens: 175 },
    dailyRepeatReward: { gold: 4500, fame: 590, stones: 13, seals: 8, masterBooks: 115, trainingTokens: 56 },
  },
  {
    id: 'duel_stage_17',
    order: 17,
    title: '살신 무안군 극한 결전',
    subtitle: '백전백승의 살신 백기와의 사생결단',
    enemyTemplateId: 'en_baiqi',
    enemyLevel: 96,
    isBoss: true,
    difficultyWeight: 24,
    loreQuote: '네 무예가 진정 천하를 베기에 족한지 이 자리에서 증명해 보아라!',
    firstClearReward: { gold: 19500, fame: 3000, stones: 34, seals: 42, tickets: 6, legendBooks: 3, trainingTokens: 195 },
    dailyRepeatReward: { gold: 4900, fame: 650, stones: 14, seals: 9, masterBooks: 130, trainingTokens: 60 },
  },
  {
    id: 'duel_stage_18',
    order: 18,
    title: '만고의 병성 최종 일기토',
    subtitle: '병법의 정점 손무와의 신화급 최후 승부',
    enemyTemplateId: 'en_sunwu',
    enemyLevel: 102,
    isBoss: true,
    difficultyWeight: 26,
    loreQuote: '싸움의 극치는 칼과 지략이 하나로 어우러지는 경지니라. 마지막 일합을 겨루자!',
    firstClearReward: {
      gold: 24000,
      fame: 3600,
      stones: 40,
      seals: 50,
      tickets: 8,
      legendBooks: 4,
      masterBooks: 700,
      trainingTokens: 230,
      masterTreasureMaterials: { crimson_cloud_silk: 4, master_forge_jade: 4 },
    },
    dailyRepeatReward: { gold: 5600, fame: 750, stones: 16, seals: 10, masterBooks: 160, trainingTokens: 70 },
  },
];

export const DUEL_PRESTIGE_RANKS: DuelPrestigeRank[] = [
  {
    minCleared: 0,
    title: '무명 무관',
    hanja: '無名',
    accentColor: '#9CA3AF',
    bonusDesc: '결투장 첫 관문에 도전하세요',
    statPctBonus: 0,
  },
  {
    minCleared: 2,
    title: '관동 맹장',
    hanja: '猛將',
    accentColor: '#5ED098',
    bonusDesc: '결투 시 공·책 +4%',
    statPctBonus: 4,
  },
  {
    minCleared: 4,
    title: '하북 쌍벽 격파자',
    hanja: '破軍',
    accentColor: '#6BB5F5',
    bonusDesc: '결투 시 공·책 +8% · 최대체력 +5%',
    statPctBonus: 8,
  },
  {
    minCleared: 6,
    title: '만인적 호후',
    hanja: '虎侯',
    accentColor: '#F2C15A',
    bonusDesc: '결투 시 전 능력 +12%',
    statPctBonus: 12,
  },
  {
    minCleared: 8,
    title: '오호 상장군',
    hanja: '上將',
    accentColor: '#F06A59',
    bonusDesc: '결투 시 전 능력 +16%',
    statPctBonus: 16,
  },
  {
    minCleared: 10,
    title: '천하 제일 무쌍',
    hanja: '無雙',
    accentColor: '#E879F9',
    bonusDesc: '결투 시 전 능력 +22% · 일기토 패왕 칭호 달성',
    statPctBonus: 22,
  },
  {
    minCleared: 14,
    title: '만고의 투신',
    hanja: '闘神',
    accentColor: '#38BDF8',
    bonusDesc: '결투 시 전 능력 +27% · 태고 명장 돌파',
    statPctBonus: 27,
  },
  {
    minCleared: 18,
    title: '신화 절정 무신',
    hanja: '武神',
    accentColor: '#FDE047',
    bonusDesc: '결투 시 전 능력 +32% · 일기토 18관문 완전 제패',
    statPctBonus: 32,
  },
];

export function getDuelPrestigeRank(clearedCount: number): DuelPrestigeRank {
  let active = DUEL_PRESTIGE_RANKS[0];
  for (const rank of DUEL_PRESTIGE_RANKS) {
    if (clearedCount >= rank.minCleared) active = rank;
  }
  return active;
}

export interface DuelCombatantProfile {
  id: string;
  name: string;
  title: string;
  portraitUrl: string;
  element: ElementType;
  troopClass: TroopClassId;
  level: number;
  maxHp: number;
  atk: number;
  mag: number;
  def: number;
  spd: number;
  critRate: number;
  critDmgPct: number;
  evadeRate: number;
  power: number;
  signatureSkillName: string;
  quote: string;
}

export function buildDuelPlayerCombatant(
  hero: HeroInstance,
  save: GameSaveState
): DuelCombatantProfile {
  const tpl: HeroTemplate = HERO_TEMPLATES[hero.id] ?? Object.values(HERO_TEMPLATES)[0];
  const clearedCount = (save.duelClearedStages ?? []).length;
  const prestige = getDuelPrestigeRank(clearedCount);
  const prestigeMult = 1 + prestige.statPctBonus / 100;

  const { derived } = calculateHeroCoreAndDerived(hero, save.inventory, save.buildings, {
    formationId: hero.formationId ?? save.formationId,
    formationLevel: save.formationLevels?.[hero.formationId ?? save.formationId] ?? 1,
    row: 'FRONT',
    roster: save.roster,
    bonds: save.bonds,
    deployedIds: save.deployedIds,
    activeCitadelEdicts: save.activeCitadelEdicts,
    specialRegiments: save.specialRegiments,
    strategicFlags: save.strategicFlags,
    warArts: save.warArts,
    commandSeals: save.commandSeals,
    horses: save.horses,
    masterTreasures: save.masterTreasures,
    equippedMasterTreasures: save.equippedMasterTreasures,
    rpgTraitLevels: save.rpgTraitLevels,
    heroStatShopLevels: save.heroStatShopLevels,
    masterEmblems: save.masterEmblems,
    specialTalismans: save.specialTalismans,
    sacredRelics: save.sacredRelics,
  });

  const boostedDerived: DerivedStats = {
    ...derived,
    maxHp: Math.round(derived.maxHp * (1 + (prestige.statPctBonus * 0.6) / 100)),
    atk: Math.round(derived.atk * prestigeMult),
    mag: Math.round(derived.mag * prestigeMult),
    def: Math.round(derived.def * prestigeMult),
  };

  const sigSkill = SKILLS[tpl.signatureSkillId];

  return {
    id: hero.id,
    name: tpl.name,
    title: tpl.title,
    portraitUrl: tpl.portraitUrl,
    element: tpl.element,
    troopClass: getHeroActiveTroopClass(hero, save.inventory),
    level: hero.level,
    maxHp: Math.max(400, Math.round(boostedDerived.maxHp * 2.2)),
    atk: boostedDerived.atk,
    mag: boostedDerived.mag,
    def: boostedDerived.def,
    spd: boostedDerived.spd,
    critRate: boostedDerived.critRate,
    critDmgPct: boostedDerived.critDmgPct ?? 150,
    evadeRate: boostedDerived.evadeRate,
    power: scoreUnitPower(boostedDerived),
    signatureSkillName: sigSkill?.name ?? '무쌍 일격',
    quote: tpl.quote,
  };
}

export function buildDuelEnemyCombatant(stage: DuelStageDef): DuelCombatantProfile {
  const tpl: EnemyTemplate =
    ENEMY_TEMPLATES[stage.enemyTemplateId] ?? Object.values(ENEMY_TEMPLATES)[0];
  const derived = calculateEnemyDerived(
    tpl.id,
    tpl.defaultClass,
    stage.enemyLevel,
    stage.isBoss,
    stage.difficultyWeight
  );
  // Balance 1v1 duel HP pool to feel epic across 5~10 exchanges
  const duelMaxHp = Math.max(420, Math.round(derived.maxHp * 1.45));
  const sigSkill = SKILLS[tpl.signatureSkillId];

  return {
    id: tpl.id,
    name: tpl.name,
    title: tpl.title,
    portraitUrl: tpl.portraitUrl,
    element: tpl.element,
    troopClass: tpl.defaultClass,
    level: stage.enemyLevel,
    maxHp: duelMaxHp,
    atk: derived.atk,
    mag: derived.mag,
    def: derived.def,
    spd: derived.spd,
    critRate: derived.critRate,
    critDmgPct: derived.critDmgPct ?? 150,
    evadeRate: derived.evadeRate,
    power: scoreUnitPower(derived),
    signatureSkillName: sigSkill?.name ?? '패왕 일섬',
    quote: stage.loreQuote || tpl.quote,
  };
}

export const DUEL_STANCE_META: Record<
  DuelStanceId,
  {
    name: string;
    beatsLabel: string;
    shortDesc: string;
    accentColor: string;
  }
> = {
  POWER: {
    name: '맹공 강타',
    beatsLabel: '책략 파쇄 제압',
    shortDesc: '무력 기반 강공. 상대의 책략 시전을 정면 분쇄합니다.',
    accentColor: '#F06A59',
  },
  STRATAGEM: {
    name: '책략 파쇄',
    beatsLabel: '철벽 반격 제압',
    shortDesc: '지력·속성 공세. 적의 방어 태세를 꿰뚫고 약점을 찌릅니다.',
    accentColor: '#A882F5',
  },
  COUNTER: {
    name: '철벽 반격',
    beatsLabel: '맹공 강타 제압',
    shortDesc: '받는 피해를 크게 낮추고 거센 역습을 가합니다.',
    accentColor: '#5EA8F0',
  },
  ULTIMATE: {
    name: '무쌍 필살기',
    beatsLabel: '기력 100 · 상성 무시',
    shortDesc: '고유 궁극기를 발동해 압도적 피해와 함께 병력을 회복합니다.',
    accentColor: '#F2C15A',
  },
};

export type StanceCompareResult = 'WIN' | 'LOSE' | 'DRAW' | 'ULTIMATE';

export function compareDuelStances(
  attacker: DuelStanceId,
  defender: DuelStanceId
): StanceCompareResult {
  if (attacker === 'ULTIMATE' && defender !== 'ULTIMATE') return 'ULTIMATE';
  if (attacker === defender) return 'DRAW';
  if (
    (attacker === 'POWER' && defender === 'STRATAGEM') ||
    (attacker === 'STRATAGEM' && defender === 'COUNTER') ||
    (attacker === 'COUNTER' && defender === 'POWER')
  ) {
    return 'WIN';
  }
  return 'LOSE';
}

export function pickDuelEnemyStance(
  turn: number,
  enemySp: number,
  enemy: DuelCombatantProfile,
  rollSeed: number
): DuelStanceId {
  if (enemySp >= 100) return 'ULTIMATE';
  // Prefer class flavor slightly while mixing RPS patterns unpredictably
  const cycle = Math.abs((turn * 7 + enemy.level * 3 + Math.round(rollSeed * 100)) % 10);
  if (enemy.mag > enemy.atk * 1.05) {
    if (cycle < 4) return 'STRATAGEM';
    if (cycle < 7) return 'COUNTER';
    return 'POWER';
  }
  if (enemy.troopClass === 'shield_infantry' || enemy.troopClass === 'halberdier') {
    if (cycle < 4) return 'COUNTER';
    if (cycle < 8) return 'POWER';
    return 'STRATAGEM';
  }
  if (cycle < 4) return 'POWER';
  if (cycle < 7) return 'STRATAGEM';
  return 'COUNTER';
}

export function pickAutoDuelStance(
  playerSp: number,
  player: DuelCombatantProfile,
  turn: number,
  rollSeed: number
): DuelStanceId {
  if (playerSp >= 100) return 'ULTIMATE';
  const r = Math.abs((turn * 5 + Math.round(rollSeed * 100)) % 10);
  if (player.mag > player.atk * 1.1) {
    if (r < 5) return 'STRATAGEM';
    if (r < 8) return 'COUNTER';
    return 'POWER';
  }
  if (r < 4) return 'POWER';
  if (r < 7) return 'COUNTER';
  return 'STRATAGEM';
}

export interface DuelTurnResolution {
  playerStance: DuelStanceId;
  enemyStance: DuelStanceId;
  stanceResult: StanceCompareResult;
  playerDamageDealt: number;
  enemyDamageDealt: number;
  playerHeal: number;
  playerCrit: boolean;
  enemyCrit: boolean;
  nextPlayerHp: number;
  nextEnemyHp: number;
  nextPlayerSp: number;
  nextEnemySp: number;
  logLines: string[];
  finished: boolean;
  victory: boolean;
}

function computeSingleDuelStrike(
  attacker: DuelCombatantProfile,
  defender: DuelCombatantProfile,
  stance: DuelStanceId,
  outcome: StanceCompareResult,
  defendingCountered: boolean,
  rngVal: number
): { damage: number; crit: boolean } {
  const usesMagic = stance === 'STRATAGEM';
  const rawOffense =
    stance === 'ULTIMATE'
      ? Math.max(attacker.atk, attacker.mag) * 1.12
      : usesMagic
      ? Math.max(attacker.mag, attacker.atk * 0.85)
      : attacker.atk;

  const defFactor = usesMagic ? defender.def * 0.42 : defender.def * 0.56;
  let base = Math.max(28, rawOffense * 1.45 - defFactor);

  // Element multiplier (without weather penalties inside duel ring)
  const elemMult = getElementMultiplier(
    attacker.element,
    defender.element,
    'CLEAR',
    'PLAIN'
  ).mult;
  base *= elemMult;

  if (stance === 'ULTIMATE') {
    base *= 1.85;
  } else if (outcome === 'WIN') {
    base *= 1.32;
  } else if (outcome === 'LOSE') {
    base *= 0.72;
  }

  if (defendingCountered && stance !== 'ULTIMATE') {
    base *= 0.62;
  }

  const critChance = Math.min(0.65, (attacker.critRate + (stance === 'ULTIMATE' ? 15 : 0)) / 100);
  const crit = rngVal < critChance;
  if (crit) {
    const critMult = 1.45 + Math.max(0, (attacker.critDmgPct - 150) / 200);
    base *= critMult;
  }

  // Slight variance ±6%
  const variance = 0.94 + (rngVal % 0.12);
  return {
    damage: Math.max(18, Math.round(base * variance)),
    crit,
  };
}

export function resolveDuelTurnExchange(params: {
  turn: number;
  player: DuelCombatantProfile;
  enemy: DuelCombatantProfile;
  playerHp: number;
  enemyHp: number;
  playerSp: number;
  enemySp: number;
  playerStance: DuelStanceId;
  rngRolls?: [number, number, number];
}): DuelTurnResolution {
  const rolls = params.rngRolls ?? [Math.random(), Math.random(), Math.random()];
  const chosenPlayerStance: DuelStanceId =
    params.playerStance === 'ULTIMATE' && params.playerSp < 100 ? 'POWER' : params.playerStance;

  const enemyStance = pickDuelEnemyStance(params.turn, params.enemySp, params.enemy, rolls[0]);
  const stanceResult = compareDuelStances(chosenPlayerStance, enemyStance);
  const enemyOutcome: StanceCompareResult =
    enemyStance === 'ULTIMATE' && chosenPlayerStance !== 'ULTIMATE'
      ? 'ULTIMATE'
      : stanceResult === 'WIN'
      ? 'LOSE'
      : stanceResult === 'LOSE'
      ? 'WIN'
      : 'DRAW';

  const playerHit = computeSingleDuelStrike(
    params.player,
    params.enemy,
    chosenPlayerStance,
    stanceResult,
    enemyStance === 'COUNTER' && chosenPlayerStance === 'POWER',
    rolls[1]
  );

  const enemyHit = computeSingleDuelStrike(
    params.enemy,
    params.player,
    enemyStance,
    enemyOutcome,
    chosenPlayerStance === 'COUNTER' && enemyStance === 'POWER',
    rolls[2]
  );

  const playerHeal =
    chosenPlayerStance === 'ULTIMATE'
      ? Math.round(params.player.maxHp * 0.12)
      : stanceResult === 'WIN' && chosenPlayerStance === 'COUNTER'
      ? Math.round(params.player.maxHp * 0.04)
      : 0;

  let nextEnemyHp = Math.max(0, params.enemyHp - playerHit.damage);
  let nextPlayerHp = params.playerHp;

  // Higher speed or victorious stance strikes first if enemy falls immediately
  const playerStrikesFirst =
    stanceResult === 'ULTIMATE' ||
    stanceResult === 'WIN' ||
    (stanceResult === 'DRAW' && params.player.spd >= params.enemy.spd);

  let actualEnemyDmg = enemyHit.damage;
  if (playerStrikesFirst && nextEnemyHp <= 0) {
    actualEnemyDmg = 0;
    if (playerHeal > 0) {
      nextPlayerHp = Math.min(params.player.maxHp, params.playerHp + playerHeal);
    }
  } else {
    nextPlayerHp = Math.max(
      0,
      Math.min(params.player.maxHp, params.playerHp + playerHeal) - actualEnemyDmg
    );
  }

  const nextPlayerSp =
    chosenPlayerStance === 'ULTIMATE'
      ? 0
      : Math.min(100, params.playerSp + (stanceResult === 'WIN' ? 40 : 28));
  const nextEnemySp =
    enemyStance === 'ULTIMATE'
      ? 0
      : Math.min(100, params.enemySp + (enemyOutcome === 'WIN' ? 38 : 26));

  const pName = DUEL_STANCE_META[chosenPlayerStance].name;
  const eName = DUEL_STANCE_META[enemyStance].name;
  const outcomeTag =
    stanceResult === 'ULTIMATE'
      ? `필살기 발동 (${params.player.signatureSkillName})`
      : stanceResult === 'WIN'
      ? '초식 제압'
      : stanceResult === 'LOSE'
      ? '초식 열세'
      : '호각 접전';

  const logLines: string[] = [];
  logLines.push(
    `[제${params.turn}합] ${params.player.name} [${pName}] vs ${params.enemy.name} [${eName}] · ${outcomeTag}`
  );
  logLines.push(
    `↳ ${params.player.name} ${playerHit.crit ? '치명타! ' : ''}${playerHit.damage} 피해${
      playerHeal > 0 ? ` · 병력 +${playerHeal} 회복` : ''
    }`
  );
  if (actualEnemyDmg > 0) {
    logLines.push(
      `↳ ${params.enemy.name}의 반격 ${enemyHit.crit ? '치명타! ' : ''}${actualEnemyDmg} 피해`
    );
  } else {
    logLines.push(`↳ ${params.enemy.name}이(가) 반격하기 전에 쓰러졌습니다!`);
  }

  const finished = nextEnemyHp <= 0 || nextPlayerHp <= 0;
  const victory = nextEnemyHp <= 0 && (nextPlayerHp > 0 || playerStrikesFirst);

  return {
    playerStance: chosenPlayerStance,
    enemyStance,
    stanceResult,
    playerDamageDealt: playerHit.damage,
    enemyDamageDealt: actualEnemyDmg,
    playerHeal,
    playerCrit: playerHit.crit,
    enemyCrit: enemyHit.crit,
    nextPlayerHp,
    nextEnemyHp,
    nextPlayerSp,
    nextEnemySp,
    logLines,
    finished,
    victory,
  };
}
