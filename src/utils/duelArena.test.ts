import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMY_TEMPLATES, HERO_TEMPLATES } from '../data/gameData';
import {
  DUEL_PRESTIGE_RANKS,
  DUEL_STAGES,
  buildDuelEnemyCombatant,
  buildDuelPlayerCombatant,
  compareDuelStances,
  getDuelPrestigeRank,
  resolveDuelTurnExchange,
} from '../data/duelArenaData';
import { BuildingId, GameSaveState, HeroInstance } from '../types/game';
import { shouldFlushSaveImmediately } from './savePersistence';

const DEFAULT_BUILDINGS: Record<BuildingId, number> = {
  granary_mill: 1,
  iron_mine: 1,
  stone_quarry: 1,
  imperial_forge: 0,
  war_academy: 0,
  grand_citadel: 0,
  book_hall: 0,
  war_shrine: 0,
  cathedral: 0,
  windmill: 0,
  royal_stable: 0,
  apothecary_hall: 0,
  shadow_pavilion: 0,
  merchant_guild: 0,
};

function createTestHero(id = 'guanyu', level = 20): HeroInstance {
  const tpl = HERO_TEMPLATES[id];
  return {
    id,
    level,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 4, int: 0, ldr: 2, agi: 2 },
    promotionTier: 1,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    elementLevel: 2,
    affection: 20,
    legendAwakened: false,
    activeTraits: [...tpl.innateTraits],
    awakenedTraitUnlocked: false,
    learnedSkillIds: [...tpl.startingSkills],
    equippedSkillIds: [],
    skillLevels: { [tpl.signatureSkillId]: 2 },
    equippedItems: {},
    kills: 0,
    battlesWon: 0,
    formationId: 'CRANE',
  };
}

function createTestSave(duelClearedStages: string[] = []): GameSaveState {
  const guanyu = createTestHero('guanyu', 25);
  return {
    started: true,
    day: 5,
    canAdvanceDay: true,
    gold: 2000,
    fame: 300,
    wood: 100,
    iron: 100,
    stone: 100,
    refinementStones: 5,
    classManuals: 1,
    giftWine: 2,
    recruitTickets: 1,
    promotionSeals: 2,
    masterBooks: 0,
    warlordFactionTokens: 0,
    lastSupplyCheckDate: '2026-01-01',
    lastSupplyClaimDate: null,
    accumulatedSupplyDays: 0,
    heroMaterials: {},
    buildings: { ...DEFAULT_BUILDINGS },
    formationLevels: {
      CRANE: 1,
      FISH: 1,
      SQUARE: 1,
      CRESCENT: 1,
      ARROW: 1,
      SNAKE: 1,
      ANHANG: 1,
      PURSUIT: 1,
      BAGUA: 1,
      BAISHUI: 1,
      HEXAGRAM: 1,
      IRON_BUCKET: 1,
      HWARYONG: 1,
      SAMJAE: 1,
      TAEGEUK: 1,
    },
    roster: { guanyu },
    deployedIds: ['guanyu'],
    formationId: 'CRANE',
    formationSlots: [{ heroId: 'guanyu', row: 'FRONT', lane: 0 }],
    inventory: [],
    bonds: {},
    unlockedSkillBooks: [],
    duelClearedStages,
    duelDailyWinsToday: 0,
    duelTotalWins: duelClearedStages.length,
    soundMuted: false,
    missionsSeed: 1,
  };
}

test('All 18 DUEL_STAGES reference valid ENEMY_TEMPLATES and scale monotonically', () => {
  assert.equal(DUEL_STAGES.length, 18);
  let prevOrder = 0;
  let prevLevel = 0;
  for (const stage of DUEL_STAGES) {
    assert.ok(ENEMY_TEMPLATES[stage.enemyTemplateId], `Missing enemy ${stage.enemyTemplateId}`);
    assert.ok(stage.order > prevOrder);
    assert.ok(stage.enemyLevel > prevLevel);
    assert.ok((stage.firstClearReward.gold ?? 0) > 0);
    assert.ok((stage.dailyRepeatReward.gold ?? 0) > 0);
    prevOrder = stage.order;
    prevLevel = stage.enemyLevel;
  }
});

test('getDuelPrestigeRank advances monotonically from 0 to 18 cleared stages', () => {
  assert.equal(getDuelPrestigeRank(0).statPctBonus, 0);
  let prevBonus = -1;
  for (let i = 0; i <= 18; i++) {
    const rank = getDuelPrestigeRank(i);
    assert.ok(rank.statPctBonus >= prevBonus);
    prevBonus = rank.statPctBonus;
  }
  assert.equal(
    getDuelPrestigeRank(18).title,
    DUEL_PRESTIGE_RANKS[DUEL_PRESTIGE_RANKS.length - 1].title
  );
});

test('compareDuelStances follows RPS triangle and ULTIMATE override', () => {
  assert.equal(compareDuelStances('POWER', 'STRATAGEM'), 'WIN');
  assert.equal(compareDuelStances('STRATAGEM', 'COUNTER'), 'WIN');
  assert.equal(compareDuelStances('COUNTER', 'POWER'), 'WIN');
  assert.equal(compareDuelStances('POWER', 'COUNTER'), 'LOSE');
  assert.equal(compareDuelStances('POWER', 'POWER'), 'DRAW');
  assert.equal(compareDuelStances('ULTIMATE', 'COUNTER'), 'ULTIMATE');
});

test('buildDuelPlayerCombatant, buildDuelEnemyCombatant, and resolveDuelTurnExchange produce valid combat outcomes', () => {
  const save = createTestSave(['duel_stage_1', 'duel_stage_2']);
  const player = buildDuelPlayerCombatant(save.roster.guanyu, save);
  const enemy = buildDuelEnemyCombatant(DUEL_STAGES[0]);

  assert.ok(player.maxHp >= 400);
  assert.ok(player.power > 0);
  assert.ok(enemy.maxHp >= 420);
  assert.ok(enemy.power > 0);

  const turnRes = resolveDuelTurnExchange({
    turn: 1,
    player,
    enemy,
    playerHp: player.maxHp,
    enemyHp: enemy.maxHp,
    playerSp: 100,
    enemySp: 20,
    playerStance: 'ULTIMATE',
    rngRolls: [0.2, 0.5, 0.5],
  });

  assert.equal(turnRes.stanceResult, 'ULTIMATE');
  assert.ok(turnRes.playerDamageDealt > 0);
  assert.ok(turnRes.playerHeal > 0);
  assert.equal(turnRes.nextPlayerSp, 0);
  assert.ok(turnRes.nextEnemyHp < enemy.maxHp);
  assert.ok(turnRes.logLines.length >= 2);
});

test('All 18 DUEL_STAGES include trainingTokens rewards and scale monotonically', () => {
  for (const stage of DUEL_STAGES) {
    assert.ok((stage.firstClearReward.trainingTokens ?? 0) > 0, `Stage ${stage.id} firstClearReward.trainingTokens`);
    assert.ok((stage.dailyRepeatReward.trainingTokens ?? 0) > 0, `Stage ${stage.id} dailyRepeatReward.trainingTokens`);
  }
});

test('resolveDuelTurnExchange double-KO honors strike priority', () => {
  const save = createTestSave([]);
  const player = { ...buildDuelPlayerCombatant(save.roster.guanyu, save), atk: 900, spd: 10 };
  const enemy = { ...buildDuelEnemyCombatant(DUEL_STAGES[0]), atk: 900, spd: 99 };

  // Both start at 1 HP; player loses speed tie on DRAW so enemy has strike priority -> victory must be false
  const firstDraw = resolveDuelTurnExchange({
    turn: 1,
    player,
    enemy,
    playerHp: 1,
    enemyHp: 1,
    playerSp: 0,
    enemySp: 0,
    playerStance: 'POWER',
    rngRolls: [0.0, 0.5, 0.5],
  });
  // Ensure enemy didn't die before hitting player (either player won first strike so enemy didn't hit, or both fell)
  if (firstDraw.stanceResult === 'DRAW' || firstDraw.stanceResult === 'LOSE') {
    assert.equal(firstDraw.nextEnemyHp, 0);
    assert.equal(firstDraw.nextPlayerHp, 0);
    assert.equal(firstDraw.finished, true);
    assert.equal(firstDraw.victory, false);
  } else {
    assert.equal(firstDraw.finished, true);
    assert.equal(firstDraw.victory, true);
  }

  // Explicitly choose enemy's exact stance from turn=1 seed=0.0 -> guaranteed DRAW with enemy spd advantage
  const enemyFirstDoubleKo = resolveDuelTurnExchange({
    turn: 1,
    player,
    enemy,
    playerHp: 1,
    enemyHp: 1,
    playerSp: 0,
    enemySp: 0,
    playerStance: firstDraw.enemyStance,
    rngRolls: [0.0, 0.5, 0.5],
  });
  assert.equal(enemyFirstDoubleKo.stanceResult, 'DRAW');
  assert.equal(enemyFirstDoubleKo.nextEnemyHp, 0);
  assert.equal(enemyFirstDoubleKo.nextPlayerHp, 0);
  assert.equal(enemyFirstDoubleKo.finished, true);
  assert.equal(enemyFirstDoubleKo.victory, false);
});

test('shouldFlushSaveImmediately flushes when duelTotalWins or duelClearedStages changes', () => {
  const prev = createTestSave([]);
  const nextWin = { ...prev, duelTotalWins: 1, duelClearedStages: ['duel_stage_1'] };
  assert.equal(shouldFlushSaveImmediately(prev, nextWin), true);
  assert.equal(shouldFlushSaveImmediately(prev, prev), false);
});

