import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getAllTimedPatches,
  getLatestPatchWave,
  getUnreadPatchCount,
  groupPatchWavesByDate,
  PATCH_WAVES,
} from '../data/patchNotesData';
import {
  buildDailyCommandBriefing,
  computeHeroMoraleStatus,
  computeHeroNextMilestone,
  diagnoseSaveHealth,
  evaluateEquipmentReadiness,
  evaluateMissionStars,
  evaluateMissionThreatForecast,
  evaluateMomentumBonus,
  evaluateSquadDoctrineResonance,
  getProverbForDay,
  resolveEnhancedVfxKind,
  THREE_KINGDOMS_PROVERBS,
} from './rpgMajorWave2';
import type { GameSaveState, HeroInstance } from '../types/game';

function makeHero(overrides: Partial<HeroInstance> & { id: string }): HeroInstance {
  return {
    id: overrides.id,
    level: overrides.level ?? 12,
    exp: 0,
    unspentPoints: overrides.unspentPoints ?? 0,
    allocatedStats: { str: 5, int: 5, agi: 5, ldr: 5 },
    promotionTier: overrides.promotionTier ?? 1,
    elementLevel: 1,
    affection: 10,
    legendAwakened: false,
    troopClass: overrides.troopClass ?? 'spearman',
    unlockedClasses: [overrides.troopClass ?? 'spearman'],
    equippedItems: overrides.equippedItems ?? {},
    equippedSkillIds: [],
    learnedSkillIds: [],
    skillLevels: {},
    activeTraits: [],
    awakenedTraitUnlocked: false,
    battlesWon: overrides.battlesWon ?? 3,
    kills: 5,
  } as unknown as HeroInstance;
}

test('PATCH_WAVES contains 125+ unique patches with valid YYYY-MM-DD and HH:mm stamps', () => {
  const all = getAllTimedPatches();
  assert.ok(all.length >= 125, `expected >=125 patches, got ${all.length}`);

  const ids = new Set<number>();
  const waveIds = new Set<string>();
  for (const w of PATCH_WAVES) {
    assert.match(w.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(w.time, /^\d{2}:\d{2}$/);
    assert.ok(!waveIds.has(w.waveId), `duplicate waveId ${w.waveId}`);
    waveIds.add(w.waveId);
    for (const p of w.patches) {
      assert.ok(!ids.has(p.id), `duplicate patch id ${p.id}`);
      ids.add(p.id);
      assert.ok(p.title.length > 0 && p.detail.length > 0);
    }
  }
});

test('groupPatchWavesByDate orders NEWEST/OLDEST and getUnreadPatchCount tracks waves', () => {
  const newest = groupPatchWavesByDate(PATCH_WAVES, 'NEWEST');
  const oldest = groupPatchWavesByDate(PATCH_WAVES, 'OLDEST');
  assert.ok(newest.length >= 1);
  assert.equal(newest[0].waves[0].waveId, getLatestPatchWave().waveId);
  assert.equal(oldest[0].waves[0].waveId, PATCH_WAVES[0].waveId);

  const totalCount = getAllTimedPatches().length;
  assert.equal(getUnreadPatchCount(null), totalCount);
  assert.equal(getUnreadPatchCount(getLatestPatchWave().waveId), 0);
  assert.ok(getUnreadPatchCount(PATCH_WAVES[0].waveId) > 0);
  assert.ok(getUnreadPatchCount(PATCH_WAVES[0].waveId) < totalCount);
});

test('THREE_KINGDOMS_PROVERBS and getProverbForDay cycle deterministically', () => {
  assert.ok(THREE_KINGDOMS_PROVERBS.length >= 24);
  const p1 = getProverbForDay(1, 0);
  const p2 = getProverbForDay(1, 0);
  const p3 = getProverbForDay(1, 1);
  assert.deepEqual(p1, p2);
  assert.notDeepEqual(p1, p3);
});

test('evaluateSquadDoctrineResonance evaluates 8 doctrines cleanly', () => {
  const roster: Record<string, HeroInstance> = {
    guanYu: makeHero({ id: 'guanYu', troopClass: 'spearman' }),
    zhangFei: makeHero({ id: 'zhangFei', troopClass: 'spearman' }),
    zhaoYun: makeHero({ id: 'zhaoYun', troopClass: 'light_cavalry' }),
    zhugeLiang: makeHero({ id: 'zhugeLiang', troopClass: 'strategist' }),
  };
  const res = evaluateSquadDoctrineResonance(roster, Object.keys(roster));
  assert.equal(res.length, 8);
  const spearDoc = res.find((d) => d.id === 'doc_spear_vanguard');
  assert.ok(spearDoc?.active);
});

test('evaluateMissionThreatForecast classifies dominant and extreme battles accurately', () => {
  const roster = {
    h1: makeHero({ id: 'h1', level: 25 }),
    h2: makeHero({ id: 'h2', level: 25 }),
    h3: makeHero({ id: 'h3', level: 25 }),
    h4: makeHero({ id: 'h4', level: 25 }),
  };
  const easy = evaluateMissionThreatForecast(roster, ['h1', 'h2', 'h3', 'h4'], {
    difficulty: 1,
    enemies: [{ level: 5 } as never],
  });
  const hard = evaluateMissionThreatForecast(roster, ['h1'], {
    difficulty: 12,
    enemies: [{ level: 45, isBoss: true } as never],
    hegemonyBossMechanicId: 'FIRE_STORM' as never,
  });
  assert.equal(easy.tier, 'DOMINANT');
  assert.equal(hard.tier, 'EXTREME');
});

test('hero morale, equipment readiness, and next milestone produce valid Korean guidance', () => {
  const bare = makeHero({ id: 'bareHero', level: 5, equippedItems: {} });
  const morale = computeHeroMoraleStatus(bare, 7);
  assert.ok(['PEAK', 'HIGH', 'STEADY', 'TIRED'].includes(morale.status));

  const ready0 = evaluateEquipmentReadiness(bare);
  assert.equal(ready0.filledSlots, 0);
  assert.equal(ready0.totalSlots, 4);
  assert.equal(ready0.pct, 0);
  assert.equal(computeHeroNextMilestone(bare).priority, 'HIGH');

  const geared = makeHero({
    id: 'gearedHero',
    level: 20,
    promotionTier: 4,
    equippedItems: { WEAPON: 'w1', ARMOR: 'a1', RING: 'r1', HORSE: 'h1' },
  });
  const ready100 = evaluateEquipmentReadiness(geared);
  assert.equal(ready100.pct, 100);
  assert.equal(ready100.label, '무장 완비');
});

test('mission stars, momentum bonus, and enhanced VFX resolver work as expected', () => {
  assert.equal(
    evaluateMissionStars({ victory: true, turns: 4, alliesAlive: 4, alliesTotal: 4 }).stars,
    3
  );
  assert.equal(
    evaluateMissionStars({ victory: true, turns: 9, alliesAlive: 3, alliesTotal: 4 }).stars,
    1
  );
  assert.equal(
    evaluateMissionStars({ victory: false, turns: 5, alliesAlive: 0, alliesTotal: 4 }).stars,
    0
  );
  assert.equal(evaluateMomentumBonus(6).dmgBonusPct, 18);
  assert.equal(evaluateMomentumBonus(0).dmgBonusPct, 0);

  assert.equal(resolveEnhancedVfxKind({ isHeal: true }), 'JADE_BLOOM');
  assert.equal(resolveEnhancedVfxKind({ skillName: '천뢰 낙하' }), 'THUNDER_STRIKE');
  assert.equal(resolveEnhancedVfxKind({ skillName: '황제의 칙령', isBuff: true }), 'SEAL_STAMP');
  assert.equal(resolveEnhancedVfxKind({ isUltimate: true }), 'DRAGON_ROAR');
  assert.equal(resolveEnhancedVfxKind({ skillName: '청룡 일격' }), 'INK_SLASH');
});

test('buildDailyCommandBriefing and diagnoseSaveHealth produce healthy actionable outputs', () => {
  const save = {
    day: 4,
    gold: 8000,
    food: 1500,
    wood: 300,
    iron: 200,
    stone: 150,
    accumulatedSupplyDays: 2,
    pendingImperialEventId: 'ev_1',
    recruitTickets: 3,
    totalBattles: 10,
    totalVictories: 9,
    roster: {
      h1: makeHero({ id: 'h1', level: 12 }),
    },
    deployedIds: ['h1'],
  } as unknown as GameSaveState;

  const briefing = buildDailyCommandBriefing(save, 2);
  assert.ok(briefing.items.length >= 4);
  assert.equal(briefing.items[0].priority, 'URGENT');

  const diag = diagnoseSaveHealth(save);
  assert.equal(diag.status, 'HEALTHY');
  assert.equal(diag.checks.length, 5);
  assert.ok(diag.estimatedSizeKb >= 0);
});
