import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHUNHYANG_HERO_ID,
  DESTINY_SOUL_HERO_IDS,
  DESTINY_SOUL_LEVELS,
  DESTINY_SOUL_MAX_LEVEL,
  DESTINY_SOUL_PAIRS,
  DESTINY_SOUL_RINGS,
  HODONG_HERO_ID,
  MONGRYONG_HERO_ID,
  NAKRANG_HERO_ID,
  ONDAL_HERO_ID,
  PYEONGGANG_HERO_ID,
  computeDestinySoulBattleBonuses,
  computeDestinySoulRingOwnerPassive,
  evaluateAllDestinySoulPairs,
  evaluateDestinySoulPairStatus,
  evaluateDestinySoulStatus,
  getDestinySoulUpgradeCost,
  normalizeDestinySoulState,
} from './destinySoulData';
import { HERO_TEMPLATES, ITEM_TEMPLATES, makePairKey } from './gameData';
import type { HeroInstance, InventoryItem } from '../types/game';

function makeHero(
  heroId: string,
  level: number,
  promotionTier: 0 | 1 | 2 | 3 | 4 | 5 | 6 = 0,
  ringInstId?: string
): HeroInstance {
  return {
    id: heroId,
    level,
    promotionTier,
    equippedItems: ringInstId ? { RING: ringInstId } : {},
  } as HeroInstance;
}

function makeRingInv(instanceId: string, templateId: string): InventoryItem {
  return {
    instanceId,
    templateId,
    upgradeLevel: 0,
  };
}

test('All 8 Destiny Soul heroes are registered with portraits and all 8 rings use RING slot', () => {
  assert.equal(DESTINY_SOUL_PAIRS.length, 4);
  assert.equal(DESTINY_SOUL_HERO_IDS.length, 8);
  assert.equal(DESTINY_SOUL_RINGS.length, 8);

  for (const hid of DESTINY_SOUL_HERO_IDS) {
    const tpl = HERO_TEMPLATES[hid];
    assert.ok(tpl, `${hid} template missing`);
    if (hid === 'lubu') {
      assert.equal(tpl.baseGrade, 'S', `${hid} should be S`);
    } else if (hid === 'diaochan') {
      assert.equal(tpl.baseGrade, 'A', `${hid} should be A`);
    } else {
      assert.equal(tpl.baseGrade, 'UR', `${hid} should be UR`);
    }
    assert.ok(tpl.portraitUrl.length > 0, `${hid} missing portraitUrl`);
  }

  for (const ring of DESTINY_SOUL_RINGS) {
    const item = ITEM_TEMPLATES[ring.templateId];
    assert.ok(item, `${ring.templateId} missing in ITEM_TEMPLATES`);
    assert.equal(item.slot, 'RING', `${ring.templateId} must be RING slot`);
    assert.equal(item.craftOnly, true, `${ring.templateId} should be craftOnly`);
  }
});

test('All 4 Shingi heroes are EX with updated paladin portrait and 2 relics each', () => {
  const shingiIds = ['xuchu_paladin', 'diaochan_shingi', 'tianfeng_shingi', 'jushou_shingi'];
  for (const hid of shingiIds) {
    const tpl = HERO_TEMPLATES[hid];
    assert.ok(tpl, `${hid} template missing`);
    assert.equal(tpl.baseGrade, 'EX', `${hid} should be EX`);
    assert.ok(tpl.portraitUrl.length > 0, `${hid} missing portraitUrl`);
  }
  assert.ok(
    HERO_TEMPLATES.xuchu_paladin.portraitUrl.includes('hero_xuchu_paladin_v2'),
    'xuchu_paladin should use new v2 portrait'
  );
  for (const relId of [
    'wpn_tianfeng_shingi_scroll',
    'arm_tianfeng_shingi_robe',
    'wpn_jushou_shingi_sword',
    'arm_jushou_shingi_mail',
  ]) {
    assert.ok(ITEM_TEMPLATES[relId], `${relId} missing in ITEM_TEMPLATES`);
  }
});

test('destinySoul normalization clamps level within 1..10 and filters invalid forgedRingIds', () => {
  assert.equal(normalizeDestinySoulState({ level: 0 }).level, 1);
  assert.equal(normalizeDestinySoulState({ level: 99 }).level, DESTINY_SOUL_MAX_LEVEL);
  const norm = normalizeDestinySoulState({
    level: 5,
    unlocked: true,
    forgedRingIds: ['rng_destiny_nakrang_jade', 'invalid_ring', 'rng_destiny_nakrang_jade'],
  });
  assert.equal(norm.level, 5);
  assert.deepEqual(norm.forgedRingIds, ['rng_destiny_nakrang_jade']);
  assert.equal(getDestinySoulUpgradeCost(DESTINY_SOUL_MAX_LEVEL), null);
  assert.ok(getDestinySoulUpgradeCost(1)!.goldCost > 0);
});

test('resonance requires both deployed, both Lv.15+, and C+ promotion or bond 30+', () => {
  const roster = {
    [NAKRANG_HERO_ID]: makeHero(NAKRANG_HERO_ID, 15, 0),
    [HODONG_HERO_ID]: makeHero(HODONG_HERO_ID, 15, 0),
  };
  const s1 = evaluateDestinySoulStatus({
    roster,
    deployedIds: [NAKRANG_HERO_ID, HODONG_HERO_ID],
    bonds: {},
    soulState: { level: 3 },
  });
  assert.equal(s1.isResonanceActive, false);
  assert.equal(s1.growthGateOk, false);

  const pairKey = makePairKey(NAKRANG_HERO_ID, HODONG_HERO_ID);
  const s2 = evaluateDestinySoulStatus({
    roster,
    deployedIds: [NAKRANG_HERO_ID],
    bonds: { [pairKey]: { heroes: [NAKRANG_HERO_ID, HODONG_HERO_ID], affinity: 35, level: 1 } as any },
    soulState: { level: 3 },
  });
  assert.equal(s2.bothDeployed, false);
  assert.equal(s2.growthGateOk, true);
  assert.equal(s2.isResonanceActive, false);

  const s3 = evaluateDestinySoulStatus({
    roster,
    deployedIds: [NAKRANG_HERO_ID, HODONG_HERO_ID],
    bonds: { [pairKey]: { heroes: [NAKRANG_HERO_ID, HODONG_HERO_ID], affinity: 30, level: 1 } as any },
    soulState: { level: 3 },
  });
  assert.equal(s3.isResonanceActive, true);
});

test('ring owner base passive applies when owned even if unworn', () => {
  const inv = [makeRingInv('r1', 'rng_destiny_pyeonggang_gold')];
  const passiveOwned = computeDestinySoulRingOwnerPassive({
    heroId: PYEONGGANG_HERO_ID,
    inventory: inv,
  });
  assert.equal(passiveOwned.owned, true);
  assert.ok(passiveOwned.magPct > 0 || passiveOwned.defPct > 0);

  const passiveMissing = computeDestinySoulRingOwnerPassive({
    heroId: ONDAL_HERO_ID,
    inventory: inv,
  });
  assert.equal(passiveMissing.owned, false);
  assert.equal(passiveMissing.atkPct, 0);
});

test('pairRingsActive strictly requires BOTH paired heroes wearing their OWN respective ring', () => {
  const rA = makeRingInv('inst_c', 'rng_destiny_chunhyang_jade');
  const rB = makeRingInv('inst_m', 'rng_destiny_mongryong_gold');

  // Only hero A wears ring A
  const onlyOne = evaluateDestinySoulPairStatus({
    pairId: 'chunhyang_mongryong',
    roster: {
      [CHUNHYANG_HERO_ID]: makeHero(CHUNHYANG_HERO_ID, 20, 1, 'inst_c'),
      [MONGRYONG_HERO_ID]: makeHero(MONGRYONG_HERO_ID, 20, 1),
    },
    deployedIds: [CHUNHYANG_HERO_ID, MONGRYONG_HERO_ID],
    inventory: [rA, rB],
  });
  assert.equal(onlyOne.ringAWornByA, true);
  assert.equal(onlyOne.ringBWornByB, false);
  assert.equal(onlyOne.pairRingsActive, false);

  // Swapped rings -> MUST NOT activate!
  const swapped = evaluateDestinySoulPairStatus({
    pairId: 'chunhyang_mongryong',
    roster: {
      [CHUNHYANG_HERO_ID]: makeHero(CHUNHYANG_HERO_ID, 20, 1, 'inst_m'),
      [MONGRYONG_HERO_ID]: makeHero(MONGRYONG_HERO_ID, 20, 1, 'inst_c'),
    },
    deployedIds: [CHUNHYANG_HERO_ID, MONGRYONG_HERO_ID],
    inventory: [rA, rB],
  });
  assert.equal(swapped.pairRingsActive, false);

  // Both wearing their OWN ring (even when NOT deployed!) -> pairRingsActive is true
  const bothCorrect = evaluateDestinySoulPairStatus({
    pairId: 'chunhyang_mongryong',
    roster: {
      [CHUNHYANG_HERO_ID]: makeHero(CHUNHYANG_HERO_ID, 10, 0, 'inst_c'),
      [MONGRYONG_HERO_ID]: makeHero(MONGRYONG_HERO_ID, 10, 0, 'inst_m'),
    },
    deployedIds: [],
    inventory: [rA, rB],
  });
  assert.equal(bothCorrect.isResonanceActive, false);
  assert.equal(bothCorrect.pairRingsActive, true);
  const ringOnlyBonus = computeDestinySoulBattleBonuses({
    status: bothCorrect,
    heroId: CHUNHYANG_HERO_ID,
  });
  assert.equal(ringOnlyBonus.active, true);
  assert.equal(ringOnlyBonus.pairRingsActive, true);
  assert.ok(ringOnlyBonus.atkPct > 0);
  assert.ok(ringOnlyBonus.turnHealPct > 0);

  // All 4 pairs evaluated cleanly
  const all4 = evaluateAllDestinySoulPairs({
    roster: {
      [CHUNHYANG_HERO_ID]: makeHero(CHUNHYANG_HERO_ID, 10, 0, 'inst_c'),
      [MONGRYONG_HERO_ID]: makeHero(MONGRYONG_HERO_ID, 10, 0, 'inst_m'),
    },
    deployedIds: [],
    inventory: [rA, rB],
  });
  assert.equal(all4.length, 4);
  assert.equal(all4.filter((s) => s.pairRingsActive).length, 1);
});

test('destinySoul Lv.1..10 scales strictly upward and stacks with pair rings', () => {
  assert.equal(DESTINY_SOUL_LEVELS.length, 10);
  const rA = makeRingInv('inst_p', 'rng_destiny_pyeonggang_gold');
  const rB = makeRingInv('inst_o', 'rng_destiny_ondal_iron');
  const roster = {
    [PYEONGGANG_HERO_ID]: makeHero(PYEONGGANG_HERO_ID, 30, 2, 'inst_p'),
    [ONDAL_HERO_ID]: makeHero(ONDAL_HERO_ID, 30, 2, 'inst_o'),
  };
  const noRingRoster = {
    [PYEONGGANG_HERO_ID]: makeHero(PYEONGGANG_HERO_ID, 30, 2),
    [ONDAL_HERO_ID]: makeHero(ONDAL_HERO_ID, 30, 2),
  };

  const lv10NoRing = evaluateDestinySoulPairStatus({
    pairId: 'pyeonggang_ondal',
    roster: noRingRoster,
    deployedIds: [PYEONGGANG_HERO_ID, ONDAL_HERO_ID],
    soulState: { level: 10 },
  });
  const lv10WithRing = evaluateDestinySoulPairStatus({
    pairId: 'pyeonggang_ondal',
    roster,
    deployedIds: [PYEONGGANG_HERO_ID, ONDAL_HERO_ID],
    soulState: { level: 10 },
    inventory: [rA, rB],
  });

  const bNoRing = computeDestinySoulBattleBonuses({ status: lv10NoRing, heroId: ONDAL_HERO_ID });
  const bWithRing = computeDestinySoulBattleBonuses({ status: lv10WithRing, heroId: ONDAL_HERO_ID });
  const bOther = computeDestinySoulBattleBonuses({ status: lv10WithRing, heroId: 'zhaoyun' });

  assert.equal(bOther.active, false);
  assert.equal(bNoRing.pairRingsActive, false);
  assert.equal(bWithRing.pairRingsActive, true);
  assert.ok(bWithRing.atkPct > bNoRing.atkPct);
  assert.ok(bWithRing.defPct > bNoRing.defPct);
  assert.equal(bWithRing.lethalSavePct, 47);
  assert.equal(bWithRing.autoCleansePerTurn, false);
  assert.equal(bWithRing.enemyOpeningDebuff, false);
  assert.equal(bWithRing.armyTurnHealPct, 2);
  assert.equal(bWithRing.autoShieldPerTurn, true);
});
