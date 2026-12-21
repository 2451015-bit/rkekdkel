import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BACKDROP_BANQUET_HALL,
  BACKDROP_BARRACKS_ARMORY,
  BACKDROP_HERO_HALL,
  BACKDROP_TOWER_ARENA,
  BACKDROP_TRAINING_COURTYARD,
  BACKDROP_WORLD_BOSS,
  generateSandboxMissions,
} from '../data/gameData';
import { PATCH_WAVES, getAllTimedPatches } from '../data/patchNotesData';
import { resolveOptimizedAssetUrl } from './assetUrl';
import { buildSimPreset, simulateBattle } from './battleSim';
import {
  BATTLEFIELD_MUTATOR_ORDER,
  CAMPAIGN_DIFFICULTIES,
  CAMPAIGN_DIFFICULTY_ORDER,
  CAMPAIGN_TACTICS_PRESETS,
  DEFAULT_CAMPAIGN_TACTICS,
  MAX_ACTIVE_MUTATORS,
  MAX_REWARD_MULTIPLIER,
  TACTIC_ORDER_LIST,
  analyzeMissionBossCounters,
  buildBattleObjectives,
  computeCampaignModifiers,
  evaluateBattleObjectives,
  evaluateCampaignThreat,
  evaluateFormationMatchup,
  formatCampaignModifierBadge,
  normalizeCampaignTactics,
  toggleCampaignMutator,
  type CampaignTacticsState,
} from './tacticalExpansion2026';

test('all 6 new 2026 HD backdrops exist on disk and resolve without broken webp rewrite', () => {
  const urls = [
    BACKDROP_HERO_HALL,
    BACKDROP_TRAINING_COURTYARD,
    BACKDROP_BARRACKS_ARMORY,
    BACKDROP_BANQUET_HALL,
    BACKDROP_WORLD_BOSS,
    BACKDROP_TOWER_ARENA,
  ];
  assert.equal(urls.length, 6);
  for (const url of urls) {
    const resolved = resolveOptimizedAssetUrl(url);
    assert.equal(resolved, url, `${url} must preserve exact jpg path`);
    const diskPath = path.resolve(process.cwd(), url.slice(1));
    assert.ok(fs.existsSync(diskPath), `${diskPath} must exist on disk`);
  }
});

test('campaign difficulty tiers scale monotonically across all 5 levels', () => {
  assert.equal(CAMPAIGN_DIFFICULTY_ORDER.length, 5);
  let prevHp = 0;
  let prevAtk = 0;
  let prevReward = 0;
  for (const id of CAMPAIGN_DIFFICULTY_ORDER) {
    const d = CAMPAIGN_DIFFICULTIES[id];
    assert.ok(d.enemyHpMult > prevHp, `${id} hp mult must ascend`);
    assert.ok(d.enemyAtkMult > prevAtk, `${id} atk mult must ascend`);
    assert.ok(d.rewardMult > prevReward, `${id} reward mult must ascend`);
    prevHp = d.enemyHpMult;
    prevAtk = d.enemyAtkMult;
    prevReward = d.rewardMult;
  }
});

test('mutators support 10 distinct entries, max 3 active swap, and capped reward multiplier', () => {
  assert.equal(BATTLEFIELD_MUTATOR_ORDER.length, 10);
  let state: CampaignTacticsState = { ...DEFAULT_CAMPAIGN_TACTICS, mutatorIds: [] };
  state = toggleCampaignMutator(state, 'IRON_WALL');
  state = toggleCampaignMutator(state, 'BLITZ_CLOCK');
  state = toggleCampaignMutator(state, 'NO_HEAL_FOG');
  assert.equal(state.mutatorIds.length, MAX_ACTIVE_MUTATORS);
  // Adding 4th rotates oldest out
  state = toggleCampaignMutator(state, 'TREASURE_LURE');
  assert.equal(state.mutatorIds.length, MAX_ACTIVE_MUTATORS);
  assert.ok(!state.mutatorIds.includes('IRON_WALL'));
  assert.ok(state.mutatorIds.includes('TREASURE_LURE'));

  // Toggle off
  state = toggleCampaignMutator(state, 'TREASURE_LURE');
  assert.equal(state.mutatorIds.length, 2);

  // Reward cap enforcement under HEAVEN + highest reward mutators
  const extreme = computeCampaignModifiers({
    difficultyId: 'HEAVEN',
    mutatorIds: ['TREASURE_LURE', 'CRIMSON_OATH', 'NO_HEAL_FOG'],
    tacticOrderId: 'AMBUSH',
  });
  assert.ok(extreme.rewardMult <= MAX_REWARD_MULTIPLIER);
  assert.ok(extreme.enemyHpMult > 2.0);
  assert.equal(extreme.allyStartHpPct, 82);
  assert.equal(extreme.enemyOpeningShield, true);
  assert.equal(extreme.allyOpeningAtkUp, true);
});

test('all 5 tactic orders and 3 presets normalize safely against corrupted payloads', () => {
  assert.equal(TACTIC_ORDER_LIST.length, 5);
  assert.equal(CAMPAIGN_TACTICS_PRESETS.length, 3);
  const bad = normalizeCampaignTactics({
    difficultyId: 'INVALID_ID',
    mutatorIds: ['IRON_WALL', 'IRON_WALL', 'FAKE', 'BOSS_RAGE', 'BLITZ_CLOCK', 'STORM_GALE'],
    tacticOrderId: 'UNKNOWN',
  });
  assert.equal(bad.difficultyId, 'STANDARD');
  assert.equal(bad.tacticOrderId, 'BALANCED');
  assert.deepEqual(bad.mutatorIds, ['IRON_WALL', 'BOSS_RAGE', 'BLITZ_CLOCK']);
});

test('formation matchup matrix and boss counter guide return valid Korean tactical advice', () => {
  const adv = evaluateFormationMatchup('ARROW', 'SQUARE');
  assert.equal(adv.relation, 'ADVANTAGE');
  assert.ok(adv.damageDeltaPct > 0);

  const dis = evaluateFormationMatchup('SQUARE', 'ARROW');
  assert.equal(dis.relation, 'DISADVANTAGE');
  assert.ok(dis.damageDeltaPct < 0);

  const flex = evaluateFormationMatchup('BAGUA', 'ARROW');
  assert.equal(flex.relation, 'EVEN');

  const mission = generateSandboxMissions(1, 10)[0];
  const guide = analyzeMissionBossCounters(mission);
  assert.ok(guide.bossName.length > 0);
  assert.ok(guide.recommendedElementLabel.length > 0);
  assert.ok(guide.cautionText.length > 0);
});

test('battle objectives and threat forecast evaluate accurately', () => {
  const mission = generateSandboxMissions(1, 10)[0];
  const mods = computeCampaignModifiers({
    difficultyId: 'SHURA',
    mutatorIds: ['BOSS_RAGE'],
    tacticOrderId: 'TURTLE',
  });
  const defs = buildBattleObjectives(mission, mods);
  assert.equal(defs.length, 3);

  const res = evaluateBattleObjectives({
    mission,
    victory: true,
    turnsTaken: 4,
    alliesAlive: 5,
    alliesTotal: 5,
    mods,
  });
  assert.equal(res.completedCount, 3);
  assert.ok(res.totalBonusGoldPct >= 30);

  const threat = evaluateCampaignThreat(mission, 3, mods);
  assert.ok(threat.estimatedGold > mission.rewardsPreview.gold);
  assert.ok(formatCampaignModifierBadge(mods).includes('수라'));
});

test('simulateBattle applies real campaign difficulty scaling to enemy stats', () => {
  const mission = generateSandboxMissions(1, 10)[0];
  const party = buildSimPreset('EARLY_MID');
  const peace = simulateBattle(party, mission, 7, {
    difficultyId: 'PEACE',
    mutatorIds: [],
    tacticOrderId: 'BALANCED',
  });
  const heaven = simulateBattle(party, mission, 7, {
    difficultyId: 'HEAVEN',
    mutatorIds: ['TREASURE_LURE', 'BOSS_RAGE'],
    tacticOrderId: 'BALANCED',
  });
  assert.ok(heaven.bossHp > peace.bossHp * 2, 'HEAVEN + TREASURE_LURE must drastically raise boss HP');
  assert.ok(heaven.bossAtk > peace.bossAtk * 1.5, 'HEAVEN + BOSS_RAGE must drastically raise boss ATK');
});

test('patchNotesData contains Wave v3.0.0 with 55+ new unique patches (#136-#190)', () => {
  const wave3 = PATCH_WAVES.find((w) => w.version === 'v3.0.0');
  assert.ok(wave3, 'v3.0.0 wave must exist');
  assert.equal(wave3.patches.length, 55);
  const all = getAllTimedPatches();
  const ids = new Set(all.map((p) => p.id));
  assert.equal(ids.size, all.length, 'All patch IDs must remain strictly unique');
  assert.ok(all.length >= 190);
});
