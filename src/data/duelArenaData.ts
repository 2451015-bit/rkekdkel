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
  } else {
    nextPlayerHp = Math.max(0, Math.min(params.player.maxHp, params.playerHp + playerHeal) - actualEnemyDmg);
  }
  if (!playerStrikesFirst && nextPlayerHp > 0 && playerHeal > 0) {
    nextPlayerHp = Math.min(params.player.maxHp, nextPlayerHp + playerHeal);
  } else if (playerStrikesFirst && nextEnemyHp <= 0 && playerHeal > 0) {
    nextPlayerHp = Math.min(params.player.maxHp, params.playerHp + playerHeal);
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
