import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KEYBOARD_SHORTCUTS,
  PATCH_NOTES_2026,
  analyzeDeployedTeamBalance,
  evaluateBattlePerformance,
  evaluateWarlordRank,
  getBondAffinityMood,
  getContextBattleTip,
  getDailyMilitaryOmen,
  getKillStreakTitle,
  getResourceHealthStatus,
  getThreeKingdomsSeason,
  resolveHeroArchetype,
} from './rpgPolish2026';
import type { HeroInstance } from '../types/game';

test('getThreeKingdomsSeason cycles cleanly across all 4 seasons', () => {
  const spring = getThreeKingdomsSeason(1);
  const summer = getThreeKingdomsSeason(100);
  const autumn = getThreeKingdomsSeason(200);
  const winter = getThreeKingdomsSeason(320);

  assert.equal(spring.id, 'SPRING');
  assert.equal(summer.id, 'SUMMER');
  assert.equal(autumn.id, 'AUTUMN');
  assert.equal(winter.id, 'WINTER');
  assert.equal(spring.year, 190);
  assert.ok(getThreeKingdomsSeason(361).year === 191);
});

test('evaluateWarlordRank scales monotonically and caps at max rank', () => {
  const rookie = evaluateWarlordRank({ wins: 0, heroCount: 1, avgHeroLevel: 1 });
  const veteran = evaluateWarlordRank({
    wins: 40,
    heroCount: 12,
    avgHeroLevel: 25,
    bestTowerFloor: 15,
    achievementsUnlocked: 8,
    capturedRegions: 6,
    totalDay: 120,
  });
  const legend = evaluateWarlordRank({
    wins: 300,
    heroCount: 60,
    avgHeroLevel: 60,
    bestTowerFloor: 80,
    achievementsUnlocked: 40,
    capturedRegions: 20,
    totalDay: 600,
  });

  assert.equal(rookie.current.level, 1);
  assert.ok(veteran.points > rookie.points);
  assert.ok(veteran.current.level > rookie.current.level);
  assert.equal(legend.current.level, 12);
  assert.equal(legend.next, null);
  assert.equal(legend.progressPct, 100);
});

test('evaluateBattlePerformance awards S+ for flawless blitz victory and C for defeat', () => {
  const flawless = evaluateBattlePerformance({
    victory: true,
    turns: 2,
    alliesAlive: 5,
    alliesTotal: 5,
    comboCount: 5,
    critCount: 6,
  });
  const defeat = evaluateBattlePerformance({
    victory: false,
    turns: 8,
    alliesAlive: 0,
    alliesTotal: 5,
  });

  assert.equal(flawless.grade, 'S+');
  assert.equal(flawless.survivalRatePct, 100);
  assert.equal(defeat.grade, 'C');
});

test('getKillStreakTitle returns progressive RPG momentum titles', () => {
  assert.equal(getKillStreakTitle(0), null);
  assert.equal(getKillStreakTitle(1)?.label, '선봉 돌파');
  assert.equal(getKillStreakTitle(3)?.label, '일당백');
  assert.equal(getKillStreakTitle(6)?.label, '무쌍난무');
  assert.equal(getKillStreakTitle(10)?.label, '천하무적');
});

test('getDailyMilitaryOmen is deterministic per day', () => {
  const omenA = getDailyMilitaryOmen(42);
  const omenB = getDailyMilitaryOmen(42);
  assert.deepEqual(omenA, omenB);
  assert.ok(omenA.title.length > 0);
  assert.ok(omenA.guidance.length > 0);
});

test('analyzeDeployedTeamBalance evaluates frontline, backline, strategist, and elements', () => {
  const makeHero = (id: string, troopClass: HeroInstance['troopClass'], level = 10): HeroInstance =>
    ({
      id,
      level,
      exp: 0,
      troopClass,
      promotionTier: 1,
      allocatedStats: { ldr: 0, str: 0, int: 0, agi: 0, luk: 0 },
      equippedIds: {},
      learnedSkillIds: [],
      skillLevels: {},
      activeTraits: [],
      awakenedTraitUnlocked: false,
      battlesWon: 0,
      kills: 0,
    }) as unknown as HeroInstance;

  const roster: Record<string, HeroInstance> = {
    guanyu: makeHero('guanyu', 'heavy_cavalry', 15),
    zhaoyun: makeHero('zhaoyun', 'spearman', 14),
    zhugeliang: makeHero('zhugeliang', 'strategist', 16),
    sunshangxiang: makeHero('sunshangxiang', 'archer', 13),
  };

  const analysis = analyzeDeployedTeamBalance(roster, Object.keys(roster));
  assert.equal(analysis.deployedCount, 4);
  assert.ok(analysis.frontlineCount >= 1);
  assert.ok(analysis.backlineCount >= 1);
  assert.equal(analysis.strategistCount, 1);
  assert.ok(analysis.elementCoverageCount >= 2);
  assert.ok(analysis.tips.length >= 1);

  const arch = resolveHeroArchetype(roster.zhugeliang);
  assert.equal(arch.id, 'STRATEGIST');
});

test('getBondAffinityMood and getResourceHealthStatus return clear Korean RPG labels', () => {
  assert.equal(getBondAffinityMood(0).label, '교류 전');
  assert.equal(getBondAffinityMood(75).label, '의형제 결속');
  assert.equal(getBondAffinityMood(95).label, '생사여탈의 의');

  assert.equal(getResourceHealthStatus(9000, 3000).status, 'ABUNDANT');
  assert.equal(getResourceHealthStatus(2000, 600).status, 'STABLE');
  assert.equal(getResourceHealthStatus(500, 150).status, 'CAUTION');
  assert.equal(getResourceHealthStatus(50, 10).status, 'CRITICAL');
});

test('getContextBattleTip adapts to battle situation', () => {
  assert.ok(getContextBattleTip({ turn: 1, lowHpAlliesCount: 0, enemyBossPresent: true }).includes('적 수장'));
  assert.ok(getContextBattleTip({ turn: 3, lowHpAlliesCount: 2, enemyBossPresent: false }).includes('위험 아군'));
  assert.ok(getContextBattleTip({ turn: 2, lowHpAlliesCount: 0, enemyBossPresent: false, autoBattle: true }).includes('자동 전투'));
});

test('PATCH_NOTES_2026 contains 50+ unique numbered improvements and valid shortcuts', () => {
  assert.ok(PATCH_NOTES_2026.length >= 50, `Expected >= 50 patches, got ${PATCH_NOTES_2026.length}`);
  const uniqueIds = new Set(PATCH_NOTES_2026.map((p) => p.id));
  assert.equal(uniqueIds.size, PATCH_NOTES_2026.length);
  assert.ok(KEYBOARD_SHORTCUTS.length >= 12);
});
