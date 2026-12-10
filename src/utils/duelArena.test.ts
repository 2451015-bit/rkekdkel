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

test('All 10 DUEL_STAGES reference valid ENEMY_TEMPLATES and scale monotonically', () => {
  assert.equal(DUEL_STAGES.length, 10);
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

test('getDuelPrestigeRank advances monotonically from 0 to 10 cleared stages', () => {
  assert.equal(getDuelPrestigeRank(0).statPctBonus, 0);
  let prevBonus = -1;
  for (let i = 0; i <= 10; i++) {
    const rank = getDuelPrestigeRank(i);
    assert.ok(rank.statPctBonus >= prevBonus);
    prevBonus = rank.statPctBonus;
  }
  assert.equal(
    getDuelPrestigeRank(10).title,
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

test('shouldFlushSaveImmediately flushes when duelTotalWins or duelClearedStages changes', () => {
  const prev = createTestSave([]);
  const nextWin = { ...prev, duelTotalWins: 1, duelClearedStages: ['duel_stage_1'] };
  assert.equal(shouldFlushSaveImmediately(prev, nextWin), true);
  assert.equal(shouldFlushSaveImmediately(prev, prev), false);
});
