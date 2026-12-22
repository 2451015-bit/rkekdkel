import test from 'node:test';
import assert from 'node:assert/strict';
import type { BattleUnit } from '../types/game';
import {
  BATTLE_AURA_DEFS,
  computeHeroGradeBonusStats,
  computeUnitRankOrb,
  countBattlefieldAuras,
  isTileVisibleInViewport,
  isTurtleShipUnit,
  isUnitNavalVisual,
  resolveClanBannerChar,
  resolveFactionNameplateTheme,
  resolveHeroGradePatchMeta,
  resolveUnitBattleAura,
  resolveUnitTacticalChevron,
  shouldShowVortexRing,
} from './battleAuraSystem';

function makeUnit(overrides: Partial<BattleUnit> = {}): BattleUnit {
  return {
    uid: 'u_test',
    heroId: 'generic_soldier',
    name: '병사',
    portraitUrl: '',
    team: 'ENEMY',
    row: 'FRONT',
    level: 5,
    troopClass: 'spearman',
    element: 'WOOD',
    traits: [],
    stats: {
      maxHp: 500,
      maxSp: 100,
      atk: 80,
      mag: 60,
      def: 70,
      spd: 60,
      critRate: 10,
      rawCritRate: 10,
      critCap: 70,
      critRuleName: '기본',
      evadeRate: 5,
      moveRange: 3,
      attackRange: 1,
    },
    hp: 500,
    sp: 100,
    x: 2,
    y: 2,
    movedDistThisTurn: 0,
    hasMoved: false,
    hasActed: false,
    isGuarding: false,
    cooldowns: {},
    statuses: [],
    equippedSkillIds: [],
    signatureSkillId: '',
    skillLevels: {},
    ldr: 60,
    str: 60,
    int: 60,
    ...overrides,
  } as BattleUnit;
}

test('enforces exact aura priority: 군주 > 군사 > 통솔95+ > 무력95+ > 지력95+ > 매력95+', () => {
  const monarch = makeUnit({ heroId: 'liubei', name: '유비', ldr: 99, str: 99, int: 99 });
  assert.equal(resolveUnitBattleAura(monarch)?.id, 'MONARCH');
  assert.equal(resolveUnitBattleAura(monarch)?.colorName, '황금색');

  const strategist = makeUnit({ heroId: 'zhugeliang', name: '제갈량', ldr: 98, int: 100 });
  assert.equal(resolveUnitBattleAura(strategist)?.id, 'STRATEGIST');
  assert.equal(resolveUnitBattleAura(strategist)?.colorName, '하늘색');

  const ldrHigh = makeUnit({ heroId: 'custom_ldr', name: '선봉장', ldr: 96, str: 97, int: 96 });
  assert.equal(resolveUnitBattleAura(ldrHigh)?.id, 'LEADERSHIP_95');
  assert.equal(resolveUnitBattleAura(ldrHigh)?.colorName, '은백색');

  const strHigh = makeUnit({ heroId: 'custom_str', name: '맹장', ldr: 80, str: 97, int: 60 });
  assert.equal(resolveUnitBattleAura(strHigh)?.id, 'MIGHT_95');
  assert.equal(resolveUnitBattleAura(strHigh)?.colorName, '빨간색');

  const intHigh = makeUnit({ heroId: 'custom_int', name: '지략가', ldr: 70, str: 55, int: 96 });
  assert.equal(resolveUnitBattleAura(intHigh)?.id, 'INTEL_95');
  assert.equal(resolveUnitBattleAura(intHigh)?.colorName, '초록색');

  const charmHigh = makeUnit({ heroId: 'diaochan', name: '초선', ldr: 60, str: 50, int: 75, affection: 20 });
  assert.equal(resolveUnitBattleAura(charmHigh)?.id, 'CHARM_95');
  assert.equal(resolveUnitBattleAura(charmHigh)?.colorName, '핑크색');

  const regular = makeUnit({ heroId: 'regular', name: '졸병', ldr: 65, str: 65, int: 55 });
  assert.equal(resolveUnitBattleAura(regular), null);
});

test('returns null aura for defeated units', () => {
  const deadBoss = makeUnit({ isBoss: true, hp: 0 });
  assert.equal(resolveUnitBattleAura(deadBoss), null);
});

test('correctly culls off-screen tiles for viewport-only aura rendering', () => {
  const base = {
    cols: 10,
    rows: 6,
    layoutW: 1000,
    layoutH: 600,
    viewportW: 500,
    viewportH: 400,
    panX: 0,
    panY: 0,
    renderScale: 1,
  };
  assert.equal(isTileVisibleInViewport({ ...base, tileX: 1, tileY: 1 }), true);
  assert.equal(isTileVisibleInViewport({ ...base, tileX: 8, tileY: 1 }), false);
  assert.equal(isTileVisibleInViewport({ ...base, tileX: 8, tileY: 1, panX: -500 }), true);
});

test('computes circular rank orb tiers (1-10) and clan banner characters', () => {
  assert.equal(computeUnitRankOrb(makeUnit({ isBoss: true })), 10);
  assert.ok(computeUnitRankOrb(makeUnit({ promotionTier: 2, level: 8 })) >= 5);
  assert.equal(computeUnitRankOrb(makeUnit({ promotionTier: 0, level: 1 })), 1);

  assert.equal(resolveClanBannerChar(makeUnit({ name: '제갈량' })), '갈');
  assert.equal(resolveClanBannerChar(makeUnit({ name: '맹획' })), '맹');
  assert.equal(resolveClanBannerChar(makeUnit({ name: '태사자' })), '태');
  assert.equal(resolveClanBannerChar(makeUnit({ name: '장합' })), '합');
  assert.equal(resolveClanBannerChar(makeUnit({ name: '한복' })), '한');
});

test('resolves faction nameplate themes, naval/turtle ship states, chevrons, and vortex', () => {
  const allyShu = resolveFactionNameplateTheme(makeUnit({ team: 'ALLY' }), 'SHU');
  assert.equal(allyShu.headerBorder, '#6EE7B7');

  const enemyBoss = resolveFactionNameplateTheme(makeUnit({ team: 'ENEMY', isBoss: true }));
  assert.equal(enemyBoss.headerBorder, '#FACC15');

  const enemyOchre = resolveFactionNameplateTheme(makeUnit({ team: 'ENEMY', name: '한복' }));
  assert.equal(enemyOchre.headerBorder, '#F59E0B');

  const riverUnit = makeUnit({ heroId: 'zhouyu', name: '주유' });
  assert.equal(isUnitNavalVisual(riverUnit, 'RIVER'), true);
  assert.equal(isUnitNavalVisual(riverUnit, 'PLAIN'), false);
  assert.equal(isTurtleShipUnit(riverUnit), true);

  assert.equal(resolveUnitTacticalChevron(makeUnit({ team: 'ENEMY' }), false, true), 'DANGER_TARGET');
  assert.equal(resolveUnitTacticalChevron(makeUnit({ team: 'ALLY' }), true, false), 'ACTIVE_ALLY');
  assert.equal(resolveUnitTacticalChevron(makeUnit({ statuses: [{ type: 'ATK_UP', turns: 2 }] }), false, false), 'BUFFED');
  assert.equal(resolveUnitTacticalChevron(makeUnit({ statuses: [{ type: 'BURN', turns: 2 }] }), false, false), 'DEBUFFED');

  assert.equal(shouldShowVortexRing(makeUnit({ statuses: [{ type: 'SHIELD', turns: 1 }] }), 'PLAIN'), true);
  assert.equal(shouldShowVortexRing(makeUnit({ element: 'WATER' }), 'RIVER'), true);
  assert.equal(shouldShowVortexRing(makeUnit({ element: 'WOOD' }), 'PLAIN'), false);
});

test('counts alive aura units accurately across all 6 tiers', () => {
  const units = [
    makeUnit({ uid: '1', heroId: 'liubei', name: '유비' }),
    makeUnit({ uid: '2', heroId: 'zhugeliang', name: '제갈량' }),
    makeUnit({ uid: '3', heroId: 'diaochan', name: '초선', ldr: 50, str: 50, int: 60, affection: 20 }),
    makeUnit({ uid: '4', heroId: 'dead', isBoss: true, hp: 0 }),
  ];
  const counts = countBattlefieldAuras(units);
  assert.equal(counts.MONARCH, 1);
  assert.equal(counts.STRATEGIST, 1);
  assert.equal(counts.CHARM_95, 1);
  assert.equal(BATTLE_AURA_DEFS.MONARCH.priority, 1);
  assert.equal(BATTLE_AURA_DEFS.CHARM_95.priority, 6);
});

test('resolves hero-grade quilt patchwork themes and bonus stat deltas across tiers', () => {
  const basic = makeUnit({ promotionTier: 0 });
  const basicMeta = resolveHeroGradePatchMeta(basic);
  assert.equal(basicMeta.id, 'BASIC');
  assert.equal(basicMeta.isHighTierShimmer, false);
  assert.equal(computeHeroGradeBonusStats(basic, basicMeta).hasBonus, false);

  const bUnit = makeUnit({ promotionTier: 1 });
  const bMeta = resolveHeroGradePatchMeta(bUnit);
  assert.equal(bMeta.id, 'B_JADE');
  assert.equal(computeHeroGradeBonusStats(bUnit, bMeta).atkDelta, 3);

  const aUnit = makeUnit({ promotionTier: 2 });
  const aMeta = resolveHeroGradePatchMeta(aUnit);
  assert.equal(aMeta.id, 'A_COBALT');
  assert.equal(computeHeroGradeBonusStats(aUnit, aMeta).defDelta, 6);

  const sUnit = makeUnit({ promotionTier: 3 });
  const sMeta = resolveHeroGradePatchMeta(sUnit);
  assert.equal(sMeta.id, 'S_VERMILION');
  assert.equal(sMeta.isHighTierShimmer, true);
  assert.equal(computeHeroGradeBonusStats(sUnit, sMeta).atkDelta, 11);

  const legendUnit = makeUnit({ promotionTier: 4 });
  const legendMeta = resolveHeroGradePatchMeta(legendUnit);
  assert.equal(legendMeta.id, 'LEGEND_GOLD');
  assert.equal(legendMeta.isHighTierShimmer, true);
  assert.equal(computeHeroGradeBonusStats(legendUnit, legendMeta).critDelta, 11);

  const bossUnit = makeUnit({ isBoss: true });
  const bossMeta = resolveHeroGradePatchMeta(bossUnit);
  assert.equal(bossMeta.id, 'BOSS_IMPERIAL');
  assert.equal(bossMeta.isHighTierShimmer, true);
  const bossBonus = computeHeroGradeBonusStats(bossUnit, bossMeta);
  assert.equal(bossBonus.atkDelta, 21);
  assert.equal(bossBonus.defDelta, 15);
  assert.equal(bossBonus.magDelta, 12);
  assert.equal(bossBonus.critDelta, 12);
  assert.equal(bossBonus.evadeDelta, 6);
  assert.equal(bossBonus.hasBonus, true);
});

