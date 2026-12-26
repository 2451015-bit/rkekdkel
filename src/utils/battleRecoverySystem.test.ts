import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_TEMPLATES, SKILLS } from '../data/gameData';
import { BattleUnit, GameSaveState, HeroInstance, SkillDef } from '../types/game';
import {
  applyHeroDeathCostsOnSave,
  applySelfHealToBattleUnit,
  buildBattleRecoveryReport,
  classifyBattleTroopCasualties,
  computeBattleHealAmount,
  computeHeroDeathCostBreakdown,
  computeHeroElementAffinityScore,
  computeHeroWoundedTreatmentQuote,
  evaluateFreeHealingCoverage,
  getElementAffinityHealMultiplier,
  normalizeHeroRecoveryState,
  reviveFallenHeroOnSave,
  treatHeroWoundedTroopsOnSave,
} from '../systems/domestic/battleRecoverySystem';
import {
  INITIAL_MILITARY_FUND,
  INITIAL_MUNITIONS,
  applyBattleTroopLossesToRoster,
  computeFinanceLedgerCategoryTotals,
  computeHeroMaxTroops,
  migrateLegacyFinanceSave,
} from '../systems/domestic/lordFinanceSystem';

function makeHero(id: string, overrides: Partial<HeroInstance> = {}): HeroInstance {
  const tpl = HERO_TEMPLATES[id] ?? Object.values(HERO_TEMPLATES)[0];
  return {
    id: tpl.id,
    level: 10,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: 0,
    elementLevel: 1,
    affection: 10,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    equippedItems: {},
    baseSkillIds: ['slash'],
    equippedSkillIds: [],
    learnedSkillIds: [],
    skillLevels: {},
    activeTraits: [],
    kills: 0,
    battlesWon: 0,
    awakenedTraitUnlocked: false,
    ...overrides,
  };
}

function makeBaseSave(overrides: Partial<GameSaveState> = {}): GameSaveState {
  const roster = overrides.roster ?? {
    liubei: makeHero('liubei', { level: 10, troopClass: 'shield_infantry' }),
    guanyu: makeHero('guanyu', { level: 10, troopClass: 'spearman' }),
    zhangfei: makeHero('zhangfei', { level: 10, troopClass: 'light_cavalry' }),
  };
  return {
    started: true,
    saveSchemaVersion: 3,
    day: 5,
    canAdvanceDay: true,
    gold: 5000,
    fame: 500,
    wood: 200,
    iron: 200,
    stone: 200,
    food: 3000,
    herbs: 40,
    militaryFund: INITIAL_MILITARY_FUND,
    munitions: INITIAL_MUNITIONS,
    lastFinanceSettleDay: 5,
    financeLedger: [],
    financeShortageState: { stipendShortageDays: 0, supplyShortageDays: 0 },
    refinementStones: 20,
    classManuals: 20,
    giftWine: 5,
    recruitTickets: 5,
    promotionSeals: 5,
    roster,
    deployedIds: Object.keys(roster).slice(0, 3),
    formationId: 'PURSUIT',
    formationLevels: {},
    formationSlots: Object.keys(roster)
      .slice(0, 3)
      .map((heroId, idx) => ({ heroId, row: idx === 0 ? 'FRONT' : 'BACK' })),
    inventory: [],
    bonds: {},
    buildings: {
      grand_citadel: 1,
      war_academy: 0,
      imperial_forge: 0,
      lumber_mill: 1,
      iron_mine: 1,
      stone_quarry: 1,
      granary_mill: 1,
      alchemy_hall: 0,
      royal_stable: 0,
      merchant_guild: 1,
      cathedral: 0,
      apothecary_hall: 0,
      book_hall: 0,
      shadow_pavilion: 0,
      war_shrine: 0,
      windmill: 0,
    } as GameSaveState['buildings'],
    conqueredProvinceIds: [],
    provinceStates: {},
    strategyTechLevels: {},
    specialRegiments: {},
    strategicFlags: {},
    warArts: {},
    ...overrides,
  } as GameSaveState;
}

function makeUnit(overrides: Partial<BattleUnit> = {}): BattleUnit {
  return {
    unitId: 'u_test',
    heroId: 'liubei',
    name: '유비',
    team: 'ALLY',
    row: 'FRONT',
    col: 1,
    x: 1,
    y: 1,
    facing: 'RIGHT',
    element: 'WOOD',
    elementLevel: 3,
    affection: 50,
    troopClass: 'shield_infantry',
    stats: {
      maxHp: 1000,
      atk: 100,
      def: 80,
      mag: 90,
      spd: 70,
      mov: 3,
      range: 1,
      crit: 10,
      eva: 5,
    },
    hp: 600,
    battleStartHp: 900,
    inBattleHealedTotal: 0,
    sp: 50,
    maxSp: 100,
    skills: [SKILLS.sig_benevolence],
    traits: [],
    statusEffects: [],
    cooldowns: {},
    acted: false,
    moved: false,
    ...overrides,
  } as BattleUnit;
}

const selfOnlyHealSkill: SkillDef = {
  id: 'test_self_mend',
  name: '자가 운기조식',
  baseGrade: 'B',
  type: 'HEAL',
  element: 'WOOD',
  spCost: 15,
  cooldown: 2,
  range: 0,
  aoeRadius: 0,
  powerRatio: 1.0,
  description: '자기 부대만 회복',
  scalingDetail: '테스트 전용',
  learnableFamilies: ['GUARDIAN'],
};

test('1. Self-heal skill works across INSTANT, SELF_ONLY, and CONDITIONAL modes', () => {
  const unitInstant = makeUnit({ hp: 500, battleStartHp: 1000 });
  const rInstant = applySelfHealToBattleUnit({
    unit: unitInstant,
    skill: SKILLS.sig_benevolence,
    skillLevel: 1,
    baseHeal: 120,
    currentTurn: 1,
    healKind: 'INSTANT',
  });
  assert.ok(rInstant.finalHeal > 0);
  assert.equal(unitInstant.hp, 500 + rInstant.finalHeal);
  assert.equal(unitInstant.inBattleHealedTotal, rInstant.finalHeal);

  const unitSelf = makeUnit({ hp: 500, battleStartHp: 1000 });
  const rSelf = applySelfHealToBattleUnit({
    unit: unitSelf,
    skill: selfOnlyHealSkill,
    skillLevel: 1,
    baseHeal: 100,
    currentTurn: 2,
    healKind: 'SELF_ONLY',
  });
  assert.ok(rSelf.finalHeal > 0);

  // CONDITIONAL blocks above threshold, heals below threshold
  const unitHigh = makeUnit({ hp: 850, battleStartHp: 1000 });
  const rHigh = applySelfHealToBattleUnit({
    unit: unitHigh,
    skill: SKILLS.sig_benevolence,
    skillLevel: 1,
    baseHeal: 100,
    currentTurn: 1,
    healKind: 'CONDITIONAL',
    hpThresholdRatio: 0.65,
  });
  assert.equal(rHigh.finalHeal, 0);
  assert.equal(rHigh.blockedReason, 'NO_MISSING_HP');

  const unitLow = makeUnit({ hp: 500, battleStartHp: 1000 });
  const rLow = applySelfHealToBattleUnit({
    unit: unitLow,
    skill: SKILLS.sig_benevolence,
    skillLevel: 1,
    baseHeal: 100,
    currentTurn: 1,
    healKind: 'CONDITIONAL',
    hpThresholdRatio: 0.65,
  });
  assert.ok(rLow.finalHeal > 0);
});

test('2. Element affinity heal multiplier matches table (0.70 / 0.85 / 1.00 / 1.20 / 1.50)', () => {
  assert.equal(getElementAffinityHealMultiplier(0).multiplier, 0.7);
  assert.equal(getElementAffinityHealMultiplier(19).multiplier, 0.7);
  assert.equal(getElementAffinityHealMultiplier(20).multiplier, 0.85);
  assert.equal(getElementAffinityHealMultiplier(39).multiplier, 0.85);
  assert.equal(getElementAffinityHealMultiplier(40).multiplier, 1.0);
  assert.equal(getElementAffinityHealMultiplier(59).multiplier, 1.0);
  assert.equal(getElementAffinityHealMultiplier(60).multiplier, 1.2);
  assert.equal(getElementAffinityHealMultiplier(79).multiplier, 1.2);
  assert.equal(getElementAffinityHealMultiplier(80).multiplier, 1.5);
  assert.equal(getElementAffinityHealMultiplier(100).multiplier, 1.5);

  const heals = [10, 30, 50, 70, 90].map(
    (score) =>
      computeBattleHealAmount({
        caster: { id: 'guanyu', element: 'WOOD', elementLevel: 1, affection: 10 },
        skill: SKILLS.sig_benevolence,
        skillLevel: 1,
        baseHeal: 100,
        targetCurrentHp: 200,
        targetMaxHp: 1000,
        targetBattleStartHp: 1000,
        explicitAffinityScore: score,
      }).finalHeal
  );
  assert.deepEqual(heals, [70, 85, 100, 120, 150]);

  // Element mismatch lowers affinity score relative to exact match
  const match = computeHeroElementAffinityScore({ id: 'liubei', element: 'WOOD', elementLevel: 4, affection: 60 }, 'WOOD');
  const oppose = computeHeroElementAffinityScore({ id: 'liubei', element: 'WOOD', elementLevel: 4, affection: 60 }, 'METAL');
  assert.ok(match.score > oppose.score);
  assert.ok(match.multiplier > oppose.multiplier);
});

test('3. Skill level scales heal amount strictly (Lv.1 < Lv.5 < Lv.10)', () => {
  const calc = (lv: number) =>
    computeBattleHealAmount({
      caster: { id: 'guanyu', element: 'WOOD' },
      skill: SKILLS.sig_benevolence,
      skillLevel: lv,
      baseHeal: 100,
      targetCurrentHp: 100,
      targetMaxHp: 1000,
      targetBattleStartHp: 1000,
      explicitAffinityScore: 50,
    });
  const l1 = calc(1);
  const l5 = calc(5);
  const l10 = calc(10);
  assert.ok(l1.finalHeal < l5.finalHeal && l5.finalHeal < l10.finalHeal);
  assert.equal(l1.finalHeal, 100);
  assert.equal(l5.finalHeal, 140);
  assert.equal(l10.finalHeal, 190);
});

test('4. Healing never exceeds maxHp or battleStartHp', () => {
  // Capped by battleStartHp (800 < maxHp 1000)
  const unit = makeUnit({ hp: 750, battleStartHp: 800 });
  const res = applySelfHealToBattleUnit({
    unit,
    skill: SKILLS.sig_benevolence,
    skillLevel: 5,
    baseHeal: 300,
    currentTurn: 1,
    healKind: 'INSTANT',
  });
  assert.equal(res.finalHeal, 50);
  assert.equal(unit.hp, 800);

  // Blocked once battleStartHp is already reached
  const blocked = applySelfHealToBattleUnit({
    unit,
    skill: SKILLS.sig_benevolence,
    skillLevel: 5,
    baseHeal: 300,
    currentTurn: 2,
    healKind: 'INSTANT',
  });
  assert.equal(blocked.finalHeal, 0);
  assert.equal(blocked.blockedReason, 'START_CAP_REACHED');

  // Capped by maxHp when battleStartHp === maxHp
  const fullCap = makeUnit({ hp: 960, battleStartHp: 1000 });
  const rFull = applySelfHealToBattleUnit({
    unit: fullCap,
    skill: SKILLS.sig_benevolence,
    skillLevel: 3,
    baseHeal: 400,
    currentTurn: 1,
    healKind: 'INSTANT',
  });
  assert.equal(rFull.finalHeal, 40);
  assert.equal(fullCap.hp, 1000);
});

test('5. Dead unit (hp <= 0) cannot be healed', () => {
  const deadUnit = makeUnit({ hp: 0, battleStartHp: 1000 });
  const res = applySelfHealToBattleUnit({
    unit: deadUnit,
    skill: SKILLS.sig_benevolence,
    skillLevel: 5,
    baseHeal: 250,
    currentTurn: 1,
    healKind: 'INSTANT',
  });
  assert.equal(res.finalHeal, 0);
  assert.equal(res.blockedReason, 'DEAD_UNIT');
  assert.equal(deadUnit.hp, 0);
});

test('6. Duplicate same-turn self-heal is blocked', () => {
  const unit = makeUnit({ hp: 400, battleStartHp: 1000 });
  const first = applySelfHealToBattleUnit({
    unit,
    skill: SKILLS.sig_benevolence,
    skillLevel: 1,
    baseHeal: 100,
    currentTurn: 3,
    healKind: 'INSTANT',
  });
  assert.ok(first.finalHeal > 0);
  const hpAfterFirst = unit.hp;

  const dup = applySelfHealToBattleUnit({
    unit,
    skill: SKILLS.sig_benevolence,
    skillLevel: 1,
    baseHeal: 100,
    currentTurn: 3,
    healKind: 'INSTANT',
  });
  assert.equal(dup.finalHeal, 0);
  assert.equal(dup.blockedReason, 'DUPLICATE_TURN');
  assert.equal(unit.hp, hpAfterFirst);

  // Next turn works again
  const nextTurn = applySelfHealToBattleUnit({
    unit,
    skill: SKILLS.sig_benevolence,
    skillLevel: 1,
    baseHeal: 100,
    currentTurn: 4,
    healKind: 'INSTANT',
  });
  assert.ok(nextTurn.finalHeal > 0);
});

test('7. Post-battle casualty triage satisfies start === surviving + wounded + dead', () => {
  const cases = [
    { startTroops: 1000, endRatio: 0.72, maxTroops: 1000 },
    { startTroops: 800, endRatio: 0.45, maxTroops: 1000 },
    { startTroops: 600, endRatio: 0.1, maxTroops: 1000 },
    { startTroops: 1000, endRatio: 0, maxTroops: 1000, isFallen: true },
    { startTroops: 1200, endRatio: 1, maxTroops: 1200 },
  ];
  for (const c of cases) {
    const r = classifyBattleTroopCasualties(c);
    assert.equal(r.startTroops, r.survivingTroops + r.woundedTroops + r.deadTroops);
  }
});

test('8. Compatibility with existing 15% wounded survival guarantee (zero double-counting)', () => {
  const wiped = classifyBattleTroopCasualties({
    startTroops: 1000,
    endRatio: 0,
    maxTroops: 1000,
    isFallen: true,
  });
  assert.equal(wiped.survivingTroops, 0);
  assert.equal(wiped.woundedTroops, 150);
  assert.equal(wiped.deadTroops, 850);
  assert.equal(wiped.isFallen, true);
  assert.equal(wiped.survivingTroops + wiped.woundedTroops + wiped.deadTroops, 1000);

  // Near-wipe also guarantees surviving + wounded >= 15% floor
  const nearWipe = classifyBattleTroopCasualties({
    startTroops: 1000,
    endRatio: 0.05,
    maxTroops: 1000,
  });
  assert.ok(nearWipe.survivingTroops + nearWipe.woundedTroops >= 150);
  assert.equal(nearWipe.survivingTroops + nearWipe.woundedTroops + nearWipe.deadTroops, 1000);

  // Existing applyBattleTroopLossesToRoster contract stays intact (15% floor on currentTroops)
  const save = makeBaseSave();
  const nextRoster = applyBattleTroopLossesToRoster(save.roster, save, { liubei: 0 });
  const maxT = computeHeroMaxTroops(save.roster.liubei, save);
  assert.equal(nextRoster.liubei.currentTroops, Math.round(maxT * 0.15));
});

test('9. Element affinity reduces treatment cost up to 30% cap (never 0 by affinity alone)', () => {
  const lowAffSave = makeBaseSave({
    roster: {
      zhangfei: makeHero('zhangfei', {
        elementLevel: 1,
        affection: 0,
        woundedTroops: 300,
        equippedSkillIds: [],
        baseSkillIds: ['slash'],
      }),
    },
  });
  const highAffSave = makeBaseSave({
    roster: {
      zhangfei: makeHero('zhangfei', {
        elementLevel: 5,
        affection: 100,
        woundedTroops: 300,
        equippedSkillIds: [],
        baseSkillIds: ['slash'],
      }),
    },
  });
  const lowQ = computeHeroWoundedTreatmentQuote('zhangfei', lowAffSave)!;
  const highQ = computeHeroWoundedTreatmentQuote('zhangfei', highAffSave)!;
  assert.ok(highQ.affinityDiscountPct > lowQ.affinityDiscountPct);
  assert.ok(highQ.affinityDiscountPct <= 30);
  assert.ok(highQ.goldCost < lowQ.goldCost);
  assert.ok(highQ.goldCost >= 1);
  assert.ok(highQ.foodCost >= 1);
});

test('10. Medical skill free healing respects scope (SELF_ONLY never covers other heroes)', () => {
  // Temporarily verify with a hero carrying a SELF_ONLY heal skill vs medic skill
  const origSkills = SKILLS.test_self_mend_scope;
  SKILLS.test_self_mend_scope = { ...selfOnlyHealSkill, id: 'test_self_mend_scope' };
  try {
    const squadWithSelfOnly: Record<string, HeroInstance> = {
      guanyu: makeHero('guanyu', { baseSkillIds: ['test_self_mend_scope'], equippedSkillIds: [] }),
      zhangfei: makeHero('zhangfei', { baseSkillIds: ['slash'], equippedSkillIds: [], woundedTroops: 80 }),
    };
    const otherCov = evaluateFreeHealingCoverage('zhangfei', 80, squadWithSelfOnly);
    assert.equal(otherCov.coveredTroops, 0);
    assert.equal(otherCov.fullFree, false);

    // Self IS covered by SELF_ONLY skill
    squadWithSelfOnly.guanyu.woundedTroops = 80;
    const selfCov = evaluateFreeHealingCoverage('guanyu', 80, squadWithSelfOnly);
    assert.ok(selfCov.coveredTroops > 0);
  } finally {
    if (origSkills) SKILLS.test_self_mend_scope = origSkills;
    else delete SKILLS.test_self_mend_scope;
  }

  // Squad medic (tac_battle_medic) covers other heroes for free
  const squadWithMedic: Record<string, HeroInstance> = {
    liubei: makeHero('liubei', { equippedSkillIds: ['tac_battle_medic'], elementLevel: 4, affection: 60 }),
    zhangfei: makeHero('zhangfei', { baseSkillIds: ['slash'], currentTroops: 300, woundedTroops: 60 }),
  };
  const medicCov = evaluateFreeHealingCoverage('zhangfei', 60, squadWithMedic);
  assert.equal(medicCov.fullFree, true);
  assert.equal(medicCov.coveredTroops, 60);

  const save = makeBaseSave({ roster: squadWithMedic, gold: 1000, food: 1000 });
  const freeRes = treatHeroWoundedTroopsOnSave(save, 'zhangfei', 'FREE');
  assert.equal(freeRes.ok, true);
  assert.equal(freeRes.treated, 60);
  assert.equal(freeRes.nextSave.gold, 1000);
  assert.equal(freeRes.nextSave.food, 1000);
  assert.equal(freeRes.nextSave.roster.zhangfei.woundedTroops, 0);
});

test('11. Partial free healing waives cost only for covered troops; PARTIAL charges only requested count', () => {
  const save = makeBaseSave({
    roster: {
      liubei: makeHero('liubei', {
        equippedSkillIds: ['tac_battle_medic'],
        elementLevel: 1,
        affection: 10,
      }),
      zhangfei: makeHero('zhangfei', {
        baseSkillIds: ['slash'],
        currentTroops: 200,
        woundedTroops: 500,
      }),
    },
    gold: 2000,
    food: 2000,
  });
  const qFull = computeHeroWoundedTreatmentQuote('zhangfei', save)!;
  assert.ok(qFull.freeCoveredTroops > 0 && qFull.freeCoveredTroops < 500);
  assert.equal(qFull.billableTroops, 500 - qFull.freeCoveredTroops);
  assert.ok(qFull.goldCost > 0);

  const qPartial = computeHeroWoundedTreatmentQuote('zhangfei', save, { requestedCount: 250 })!;
  assert.equal(qPartial.treatCount, 250);
  assert.ok(qPartial.goldCost < qFull.goldCost);

  // Insufficient funds never partially deduct
  const brokeSave = { ...save, gold: 0, food: 0 };
  const failRes = treatHeroWoundedTroopsOnSave(brokeSave, 'zhangfei', 'FULL');
  assert.equal(failRes.ok, false);
  assert.equal(failRes.nextSave.gold, 0);
  assert.equal(failRes.nextSave.food, 0);
  assert.equal(failRes.nextSave.roster.zhangfei.woundedTroops, 500);

  // FREE mode treats covered portion with 0 cost even when broke
  const freePartRes = treatHeroWoundedTroopsOnSave(brokeSave, 'zhangfei', 'FREE');
  assert.equal(freePartRes.ok, true);
  assert.equal(freePartRes.treated, qFull.freeCoveredTroops);
  assert.equal(freePartRes.nextSave.gold, 0);
  assert.equal(freePartRes.nextSave.roster.zhangfei.woundedTroops, 500 - qFull.freeCoveredTroops);
});

test('12. Special regiment treatment requires munitions and costs more than standard troop', () => {
  const stdSave = makeBaseSave({
    roster: {
      zhangfei: makeHero('zhangfei', { troopClass: 'light_cavalry', woundedTroops: 300 }),
    },
    specialRegiments: {},
  });
  const spSave = makeBaseSave({
    roster: {
      zhangfei: makeHero('zhangfei', { troopClass: 'light_cavalry', woundedTroops: 300 }),
    },
    specialRegiments: {
      xiliang_cavalry: {
        unlocked: true,
        level: 2,
        progress: 0,
        assignedHeroId: 'zhangfei',
      },
    },
  });
  const qStd = computeHeroWoundedTreatmentQuote('zhangfei', stdSave)!;
  const qSp = computeHeroWoundedTreatmentQuote('zhangfei', spSave)!;
  assert.equal(qStd.isSpecialTier, false);
  assert.equal(qStd.munitionsCost, 0);
  assert.equal(qSp.isSpecialTier, true);
  assert.ok(qSp.munitionsCost > 0);
  assert.ok(qSp.goldCost > qStd.goldCost);
});

test('13. Hero grade scales death cost strictly (B < A < S < EX)', () => {
  const byGrade: Record<string, string> = {};
  for (const tpl of Object.values(HERO_TEMPLATES)) {
    if (!byGrade[tpl.baseGrade]) byGrade[tpl.baseGrade] = tpl.id;
  }
  const requiredGrades = ['B', 'A', 'S', 'EX'].filter((g) => Boolean(byGrade[g]));
  assert.ok(requiredGrades.length >= 3, 'Expected at least 3 distinct hero grades in HERO_TEMPLATES');

  const costs = requiredGrades.map((g) => {
    const id = byGrade[g];
    const save = makeBaseSave({ roster: { [id]: makeHero(id, { level: 15 }) } });
    return computeHeroDeathCostBreakdown(id, save)!.funeralCost;
  });
  for (let i = 1; i < costs.length; i++) {
    assert.ok(
      costs[i] > costs[i - 1],
      `Expected ${requiredGrades[i]} funeralCost (${costs[i]}) > ${requiredGrades[i - 1]} (${costs[i - 1]})`
    );
  }
});

test('14. Hero death cost items weight distinct stats by role (not uniform)', () => {
  const baseHero = makeHero('zhangfei', { level: 15, affection: 20 });
  const baseSave = makeBaseSave({ roster: { zhangfei: baseHero } });
  const baseCost = computeHeroDeathCostBreakdown('zhangfei', baseSave)!;

  // High INT boosts commandReplacementCost, NOT funeralCost / condolenceCost / regimentReorgCost
  const intSave = makeBaseSave({
    roster: { zhangfei: { ...baseHero, allocatedStats: { str: 0, int: 60, ldr: 0, agi: 0 } } },
  });
  const intCost = computeHeroDeathCostBreakdown('zhangfei', intSave)!;
  assert.ok(intCost.commandReplacementCost > baseCost.commandReplacementCost);
  assert.equal(intCost.funeralCost, baseCost.funeralCost);
  assert.equal(intCost.condolenceCost, baseCost.condolenceCost);
  assert.equal(intCost.regimentReorgCost, baseCost.regimentReorgCost);

  // High STR boosts regimentReorgCost only
  const strSave = makeBaseSave({
    roster: { zhangfei: { ...baseHero, allocatedStats: { str: 60, int: 0, ldr: 0, agi: 0 } } },
  });
  const strCost = computeHeroDeathCostBreakdown('zhangfei', strSave)!;
  assert.ok(strCost.regimentReorgCost > baseCost.regimentReorgCost);
  assert.equal(strCost.funeralCost, baseCost.funeralCost);
  assert.equal(strCost.commandReplacementCost, baseCost.commandReplacementCost);

  // High LDR boosts condolenceCost & regimentReorgCost, NOT funeralCost or commandReplacementCost
  const ldrSave = makeBaseSave({
    roster: { zhangfei: { ...baseHero, allocatedStats: { str: 0, int: 0, ldr: 60, agi: 0 } } },
  });
  const ldrCost = computeHeroDeathCostBreakdown('zhangfei', ldrSave)!;
  assert.ok(ldrCost.condolenceCost > baseCost.condolenceCost);
  assert.ok(ldrCost.regimentReorgCost > baseCost.regimentReorgCost);
  assert.equal(ldrCost.funeralCost, baseCost.funeralCost);
  assert.equal(ldrCost.commandReplacementCost, baseCost.commandReplacementCost);

  // High CHR (affection) boosts funeralCost only
  const chrSave = makeBaseSave({
    roster: { zhangfei: { ...baseHero, affection: 100 } },
  });
  const chrCost = computeHeroDeathCostBreakdown('zhangfei', chrSave)!;
  assert.ok(chrCost.funeralCost > baseCost.funeralCost);
  assert.equal(chrCost.condolenceCost, baseCost.condolenceCost);
  assert.equal(chrCost.commandReplacementCost, baseCost.commandReplacementCost);
  assert.equal(chrCost.regimentReorgCost, baseCost.regimentReorgCost);
});

test('15. Duplicate death fee prevented by battleRunId & separated from revival cost', () => {
  const save = makeBaseSave({ gold: 5000, food: 3000, munitions: 200 });
  const runId = 'battle_run_dup_check_001';
  const first = applyHeroDeathCostsOnSave(save, ['zhangfei'], runId);
  assert.equal(first.skipped, false);
  assert.ok(first.totalGoldCharged > 0);
  assert.equal(first.nextSave.roster.zhangfei.isFallenInBattle, true);
  assert.equal(first.nextSave.roster.zhangfei.fallenBattleRunId, runId);
  assert.ok(first.nextSave.roster.zhangfei, 'Fallen hero must never be permanently deleted');

  // Calling again with same battleRunId charges 0 and skips
  const second = applyHeroDeathCostsOnSave(first.nextSave, ['zhangfei'], runId);
  assert.equal(second.skipped, true);
  assert.equal(second.totalGoldCharged, 0);
  assert.equal(second.nextSave.gold, first.nextSave.gold);

  // Revival charges a SEPARATE HERO_REVIVAL ledger entry
  const revival = reviveFallenHeroOnSave(first.nextSave, 'zhangfei');
  assert.equal(revival.ok, true);
  assert.equal(revival.nextSave.roster.zhangfei.isFallenInBattle, false);
  assert.ok(revival.nextSave.gold < first.nextSave.gold);

  const totals = computeFinanceLedgerCategoryTotals(revival.nextSave.financeLedger);
  assert.equal(totals.deathCostGold, first.totalGoldCharged);
  assert.ok(totals.revivalGold > 0);
});

test('16. Legacy save compatibility (migrateLegacyFinanceSave & normalizeHeroRecoveryState)', () => {
  const legacyHero = makeHero('liubei');
  delete legacyHero.woundedTroops;
  delete legacyHero.battleDeadTroops;
  delete legacyHero.isFallenInBattle;
  const legacySave = makeBaseSave({
    roster: { liubei: legacyHero },
    militaryFund: undefined,
    munitions: undefined,
    financeLedger: undefined,
  });
  const migrated = migrateLegacyFinanceSave(legacySave);
  assert.equal(migrated.roster.liubei.woundedTroops, 0);
  assert.equal(migrated.roster.liubei.battleDeadTroops, 0);
  assert.equal(migrated.roster.liubei.isFallenInBattle, false);

  const normalized = normalizeHeroRecoveryState({
    ...legacyHero,
    woundedTroops: Number.NaN,
    battleDeadTroops: -5,
  });
  assert.equal(normalized.woundedTroops, 0);
  assert.equal(normalized.battleDeadTroops, 0);
  assert.equal(normalized.isFallenInBattle, false);
});

test('17. Save/reload JSON round-trip preserves wounded, dead, fallen state, and recovery report', () => {
  const base = makeBaseSave({ gold: 5000, food: 3000 });
  const report = buildBattleRecoveryReport({
    save: base,
    battleRunId: 'roundtrip_run_001',
    heroEndTroopRatios: { liubei: 0.6, zhangfei: 0 },
    heroInBattleHealedMap: { liubei: 120 },
    fallenHeroIds: ['zhangfei'],
  });

  const updated: GameSaveState = {
    ...base,
    roster: {
      ...base.roster,
      liubei: {
        ...base.roster.liubei,
        currentTroops: report.heroReports.find((r) => r.heroId === 'liubei')!.survivingTroops,
        woundedTroops: report.heroReports.find((r) => r.heroId === 'liubei')!.woundedTroops,
        battleDeadTroops: report.heroReports.find((r) => r.heroId === 'liubei')!.deadTroops,
        lastCasualtyBattleRunId: report.battleRunId,
      },
      zhangfei: {
        ...base.roster.zhangfei,
        currentTroops: 0,
        woundedTroops: report.heroReports.find((r) => r.heroId === 'zhangfei')!.woundedTroops,
        battleDeadTroops: report.heroReports.find((r) => r.heroId === 'zhangfei')!.deadTroops,
        lastCasualtyBattleRunId: report.battleRunId,
      },
    },
    lastBattleRecoveryReport: report,
  };
  const afterDeath = applyHeroDeathCostsOnSave(updated, ['zhangfei'], report.battleRunId).nextSave;

  // Simulate localStorage JSON save/reload
  const reloaded = JSON.parse(JSON.stringify(afterDeath)) as GameSaveState;
  assert.equal(reloaded.roster.liubei.woundedTroops, afterDeath.roster.liubei.woundedTroops);
  assert.equal(reloaded.roster.liubei.battleDeadTroops, afterDeath.roster.liubei.battleDeadTroops);
  assert.equal(reloaded.roster.zhangfei.isFallenInBattle, true);
  assert.equal(reloaded.roster.zhangfei.fallenBattleRunId, 'roundtrip_run_001');
  assert.ok(reloaded.appliedDeathFeeBattleRunIds?.includes('roundtrip_run_001'));
  assert.equal(reloaded.lastBattleRecoveryReport?.battleRunId, 'roundtrip_run_001');
  assert.equal(
    reloaded.lastBattleRecoveryReport?.totalStartTroops,
    (reloaded.lastBattleRecoveryReport?.totalSurvivingTroops ?? 0) +
      (reloaded.lastBattleRecoveryReport?.totalWoundedTroops ?? 0) +
      (reloaded.lastBattleRecoveryReport?.totalDeadTroops ?? 0)
  );
});

test('18. Replenish reserves wounded troop slots and treatment never charges for zero gain', async () => {
  const { replenishHeroTroopsOnSave, replenishAllHeroTroopsOnSave } = await import(
    '../systems/domestic/lordFinanceSystem'
  );
  const wipedSave = makeBaseSave({
    gold: 5000,
    food: 5000,
    roster: {
      zhangfei: makeHero('zhangfei', {
        level: 15,
        currentTroops: 0,
        maxTroops: 647,
        woundedTroops: 150,
        battleDeadTroops: 497,
        isFallenInBattle: true,
      }),
    },
  });
  const maxT = computeHeroMaxTroops(wipedSave.roster.zhangfei, wipedSave);
  const rep = replenishHeroTroopsOnSave(wipedSave, 'zhangfei');
  assert.equal(rep.ok, true);
  assert.equal(rep.replenished, maxT - 150);
  assert.equal(rep.nextSave.roster.zhangfei.currentTroops, maxT - 150);
  assert.equal(rep.nextSave.roster.zhangfei.woundedTroops, 150);

  // Replenishing again refuses because remaining 150 slots belong to wounded troops
  const repAgain = replenishHeroTroopsOnSave(rep.nextSave, 'zhangfei');
  assert.equal(repAgain.ok, false);
  const repAllAgain = replenishAllHeroTroopsOnSave(rep.nextSave);
  assert.equal(repAllAgain.ok, false);

  // Treating wounded now fills the exact 150 reserved slots
  const treated = treatHeroWoundedTroopsOnSave(rep.nextSave, 'zhangfei', 'FULL');
  assert.equal(treated.ok, true);
  assert.equal(treated.treated, 150);
  assert.equal(treated.nextSave.roster.zhangfei.currentTroops, maxT);
  assert.equal(treated.nextSave.roster.zhangfei.woundedTroops, 0);

  // Corrupted/legacy save already at maxTroops with leftover woundedTroops refuses to charge
  const corrupted = makeBaseSave({
    gold: 1000,
    food: 1000,
    roster: {
      zhangfei: makeHero('zhangfei', {
        level: 15,
        currentTroops: maxT,
        maxTroops: maxT,
        woundedTroops: 80,
      }),
    },
  });
  const blockedTreat = treatHeroWoundedTroopsOnSave(corrupted, 'zhangfei', 'FULL');
  assert.equal(blockedTreat.ok, false);
  assert.equal(blockedTreat.treated, 0);
  assert.equal(blockedTreat.nextSave.gold, 1000);
  assert.equal(blockedTreat.nextSave.food, 1000);
});
