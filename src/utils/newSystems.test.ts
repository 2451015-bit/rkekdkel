import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIPLOMACY_FACTIONS,
  FORMATION_CRAFT_FRAGMENT_COST,
  FORMATION_GACHA_POOL,
  FORMATION_GACHA_SINGLE_COST,
  FORMATION_GACHA_TEN_COST,
  FORMATION_WEAPON_DEFS,
  GEUKSAL_WEAPON_FRAGMENT_COST,
  GEUKSAL_WEAPON_GOLD_COST,
  GEUK_GRADE_UNLOCK_FRAGMENTS,
  GEUK_GRADE_UNLOCK_GOLD,
  HERO_TEMPLATES,
  STARTER_UNLOCKED_FORMATIONS,
} from '../data/gameData';
import { BuildingId, HeroInstance } from '../types/game';
import {
  advanceDiplomacyOnNewDay,
  assignHeroExtraFormation,
  breakDiplomacyTreaty,
  calculateHeroCoreAndDerived,
  convertFormationWeaponToGeuksal,
  craftFormationWithFragments,
  createInitialDiplomacyState,
  getArmyFormationWeaponBonuses,
  getDiplomacyActiveBonuses,
  getFormationRowBonus,
  getHeroSelectableFormations,
  performDiplomacyNegotiation,
  resolveHeroEffectiveFormation,
  rollFormationGacha,
  signDiplomacyTreaty,
  unlockOrToggleFormationGrade,
} from './combatMath';

const DEFAULT_TEST_BUILDINGS: Record<BuildingId, number> = {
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

function makeTestHero(heroId = 'liubei'): HeroInstance {
  const tpl = HERO_TEMPLATES[heroId] ?? Object.values(HERO_TEMPLATES)[0];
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
    equippedSkillIds: [],
    learnedSkillIds: [...tpl.startingSkills],
    skillLevels: { [tpl.signatureSkillId]: 1 },
    activeTraits: [...tpl.innateTraits],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
    formationId: 'PURSUIT',
  };
}

test('all generals default to PURSUIT and can equip at most 1 extra unlocked formation', () => {
  assert.deepEqual(STARTER_UNLOCKED_FORMATIONS, ['PURSUIT']);
  const hero = makeTestHero('liubei');

  assert.equal(resolveHeroEffectiveFormation(hero), 'PURSUIT');
  assert.deepEqual(getHeroSelectableFormations(hero), ['PURSUIT']);

  // Cannot equip locked formation
  const lockedFail = assignHeroExtraFormation(hero, 'CRANE', ['PURSUIT']);
  assert.equal(lockedFail.ok, false);
  assert.equal(lockedFail.nextHero.extraFormationId, undefined);

  // Equip 1st unlocked extra formation
  const firstExtra = assignHeroExtraFormation(hero, 'CRANE', ['PURSUIT', 'CRANE', 'SQUARE']);
  assert.equal(firstExtra.ok, true);
  assert.equal(firstExtra.nextHero.extraFormationId, 'CRANE');
  assert.equal(firstExtra.nextHero.formationId, 'CRANE');
  assert.deepEqual(getHeroSelectableFormations(firstExtra.nextHero), ['PURSUIT', 'CRANE']);
  assert.equal(resolveHeroEffectiveFormation(firstExtra.nextHero), 'CRANE');

  // Adding another replaces the 1 extra slot rather than accumulating >1
  const replaced = assignHeroExtraFormation(firstExtra.nextHero, 'SQUARE', ['PURSUIT', 'CRANE', 'SQUARE']);
  assert.equal(replaced.ok, true);
  assert.equal(replaced.nextHero.extraFormationId, 'SQUARE');
  assert.deepEqual(getHeroSelectableFormations(replaced.nextHero), ['PURSUIT', 'SQUARE']);

  // Switching back to PURSUIT keeps the extra slot available
  const backToPursuit = assignHeroExtraFormation(replaced.nextHero, 'PURSUIT', ['PURSUIT', 'SQUARE']);
  assert.equal(backToPursuit.ok, true);
  assert.equal(backToPursuit.nextHero.formationId, 'PURSUIT');
  assert.equal(backToPursuit.nextHero.extraFormationId, 'SQUARE');
  assert.deepEqual(getHeroSelectableFormations(backToPursuit.nextHero), ['PURSUIT', 'SQUARE']);
});

test('formation gacha unlocks formations from non-PURSUIT pool and grants fragments', () => {
  assert.equal(FORMATION_GACHA_POOL.includes('PURSUIT'), false);

  const insufficient = rollFormationGacha({
    pullCount: 1,
    gold: FORMATION_GACHA_SINGLE_COST - 1,
    unlockedFormations: ['PURSUIT'],
    formationFragments: 0,
  });
  assert.equal(insufficient.ok, false);

  let seq = 0;
  const deterministicRng = () => {
    seq = (seq + 1) % 7;
    return seq / 7;
  };

  const single = rollFormationGacha({
    pullCount: 1,
    gold: 1000,
    unlockedFormations: ['PURSUIT'],
    formationFragments: 5,
    rng: deterministicRng,
  });
  assert.equal(single.ok, true);
  assert.equal(single.nextGold, 1000 - FORMATION_GACHA_SINGLE_COST);
  assert.equal(single.entries.length, 1);
  assert.equal(single.nextUnlockedFormations.length, 2);

  const ten = rollFormationGacha({
    pullCount: 10,
    gold: 10000,
    unlockedFormations: ['PURSUIT'],
    formationFragments: 0,
    rng: deterministicRng,
  });
  assert.equal(ten.ok, true);
  assert.equal(ten.nextGold, 10000 - FORMATION_GACHA_TEN_COST);
  assert.equal(ten.entries.length, 10);
  assert.ok(ten.totalFragmentsGained > 0);
  assert.ok(ten.nextFormationFragments === ten.totalFragmentsGained);
});

test('fragment crafting unlocks formations and GEUK grade gives only a slight edge over JIN', () => {
  const craftedNormal = craftFormationWithFragments({
    formationId: 'FISH',
    unlockedFormations: ['PURSUIT'],
    formationFragments: FORMATION_CRAFT_FRAGMENT_COST,
  });
  assert.equal(craftedNormal.ok, true);
  assert.equal(craftedNormal.nextFormationFragments, 0);
  assert.ok(craftedNormal.nextUnlockedFormations.includes('FISH'));

  const jinBonus = getFormationRowBonus('PURSUIT', 'FRONT', 1, 'JIN');
  const geukOpen = unlockOrToggleFormationGrade({
    formationId: 'PURSUIT',
    targetGrade: 'GEUK',
    gold: GEUK_GRADE_UNLOCK_GOLD,
    formationFragments: GEUK_GRADE_UNLOCK_FRAGMENTS,
    geukUnlockedFormations: [],
    formationGrades: {},
  });
  assert.equal(geukOpen.ok, true);
  assert.equal(geukOpen.nextGold, 0);
  assert.equal(geukOpen.nextFormationFragments, 0);
  assert.equal(geukOpen.nextFormationGrades.PURSUIT, 'GEUK');
  assert.ok(geukOpen.nextGeukUnlockedFormations.includes('PURSUIT'));

  const geukBonus = getFormationRowBonus('PURSUIT', 'FRONT', 1, 'GEUK');
  // GEUK should be slightly higher than JIN (~2.5% mult & +1 crit)
  assert.ok(geukBonus.atkMult > jinBonus.atkMult);
  assert.ok(geukBonus.atkMult < jinBonus.atkMult * 1.06);
  assert.equal(geukBonus.critBonus, jinBonus.critBonus + 1);

  // Switching back to JIN and back to GEUK costs nothing once unlocked
  const toJin = unlockOrToggleFormationGrade({
    formationId: 'PURSUIT',
    targetGrade: 'JIN',
    gold: 0,
    formationFragments: 0,
    geukUnlockedFormations: geukOpen.nextGeukUnlockedFormations,
    formationGrades: geukOpen.nextFormationGrades,
  });
  assert.equal(toJin.ok, true);
  assert.equal(toJin.nextFormationGrades.PURSUIT, 'JIN');

  const backToGeuk = unlockOrToggleFormationGrade({
    formationId: 'PURSUIT',
    targetGrade: 'GEUK',
    gold: 0,
    formationFragments: 0,
    geukUnlockedFormations: toJin.nextGeukUnlockedFormations,
    formationGrades: toJin.nextFormationGrades,
  });
  assert.equal(backToGeuk.ok, true);
  assert.equal(backToGeuk.nextFormationGrades.PURSUIT, 'GEUK');
});

test('all 8 formation weapons can convert to Geuksal form and boost formation weapon bonuses', () => {
  const firstId = FORMATION_WEAPON_DEFS[0].id;
  const singleConv = convertFormationWeaponToGeuksal({
    weaponId: firstId,
    gold: GEUKSAL_WEAPON_GOLD_COST,
    formationFragments: GEUKSAL_WEAPON_FRAGMENT_COST,
    formationWeaponGeuksal: {},
  });
  assert.equal(singleConv.ok, true);
  assert.equal(singleConv.convertedCount, 1);
  assert.equal(singleConv.nextFormationWeaponGeuksal[firstId], true);

  const allConv = convertFormationWeaponToGeuksal({
    weaponId: 'ALL',
    gold: 50000,
    formationFragments: 500,
    formationWeaponGeuksal: singleConv.nextFormationWeaponGeuksal,
  });
  assert.equal(allConv.ok, true);
  assert.equal(allConv.convertedCount, FORMATION_WEAPON_DEFS.length - 1);
  for (const w of FORMATION_WEAPON_DEFS) {
    assert.equal(allConv.nextFormationWeaponGeuksal[w.id], true);
  }

  const levels = Object.fromEntries(FORMATION_WEAPON_DEFS.map((w) => [w.id, 3]));
  const baseBonuses = getArmyFormationWeaponBonuses(levels, 'PURSUIT', {});
  const geuksalBonuses = getArmyFormationWeaponBonuses(levels, 'PURSUIT', allConv.nextFormationWeaponGeuksal);
  assert.equal(geuksalBonuses.geuksalCount, FORMATION_WEAPON_DEFS.length);
  assert.ok(geuksalBonuses.atkPct > baseBonuses.atkPct);
  assert.ok(geuksalBonuses.critBonus > baseBonuses.critBonus);
  assert.ok(geuksalBonuses.armorPiercePct > baseBonuses.armorPiercePct);
  assert.ok(geuksalBonuses.activeSynergyWeapons.some((label) => label.startsWith('극살·')));
});

test('daily diplomacy negotiations, treaty signing, day rollover tribute, and combat bonus work together', () => {
  let dip = createInitialDiplomacyState(1);
  assert.equal(Object.keys(dip.factions).length, DIPLOMACY_FACTIONS.length);
  assert.equal(dip.maxDailyActions, 3);

  // Negotiate with 3 distinct factions -> hits daily limit
  const f1 = DIPLOMACY_FACTIONS[0].id;
  const f2 = DIPLOMACY_FACTIONS[1].id;
  const f3 = DIPLOMACY_FACTIONS[2].id;
  const f4 = DIPLOMACY_FACTIONS[3].id;

  const r1 = performDiplomacyNegotiation({
    diplomacy: dip,
    factionId: f1,
    actionId: 'GIFT_TRIBUTE', // +16 relation (42 -> 58)
    gold: 5000,
    food: 500,
    fame: 100,
    day: 1,
  });
  assert.equal(r1.ok, true);
  dip = r1.nextDiplomacy;
  assert.equal(dip.factions[f1].relation, 58);

  // Cannot negotiate twice with same faction on same day
  const dupSameFaction = performDiplomacyNegotiation({
    diplomacy: dip,
    factionId: f1,
    actionId: 'ENVOY_LETTER',
    gold: 5000,
    food: 500,
    fame: 100,
    day: 1,
  });
  assert.equal(dupSameFaction.ok, false);

  const r2 = performDiplomacyNegotiation({
    diplomacy: dip,
    factionId: f2,
    actionId: 'GIFT_TRIBUTE',
    gold: r1.nextGold,
    food: r1.nextFood,
    fame: r1.nextFame,
    day: 1,
  });
  assert.equal(r2.ok, true);
  dip = r2.nextDiplomacy;

  const r3 = performDiplomacyNegotiation({
    diplomacy: dip,
    factionId: f3,
    actionId: 'GIFT_TRIBUTE',
    gold: r2.nextGold,
    food: r2.nextFood,
    fame: r2.nextFame,
    day: 1,
  });
  assert.equal(r3.ok, true);
  dip = r3.nextDiplomacy;
  assert.equal(dip.dailyActionsUsed, 3);

  const overDaily = performDiplomacyNegotiation({
    diplomacy: dip,
    factionId: f4,
    actionId: 'ENVOY_LETTER',
    gold: r3.nextGold,
    food: r3.nextFood,
    fame: r3.nextFame,
    day: 1,
  });
  assert.equal(overDaily.ok, false);

  // Sign Non-Aggression Pact (min relation 45)
  const treatyRes = signDiplomacyTreaty({
    diplomacy: dip,
    factionId: f1,
    treatyType: 'NON_AGGRESSION',
    gold: 5000,
    fame: 500,
    day: 1,
  });
  assert.equal(treatyRes.ok, true);
  dip = treatyRes.nextDiplomacy;
  assert.equal(dip.factions[f1].treaty, 'NON_AGGRESSION');

  const bonuses = getDiplomacyActiveBonuses(dip);
  assert.equal(bonuses.activeTreatiesCount, 1);
  assert.ok(bonuses.dailyGold > 0 || bonuses.dailyFood > 0);
  assert.ok(bonuses.atkPct > 0 || bonuses.defPct > 0 || bonuses.magPct > 0);

  // Combat stats reflect diplomacy treaty bonus
  const hero = makeTestHero('liubei');
  const withoutDip = calculateHeroCoreAndDerived(hero, [], DEFAULT_TEST_BUILDINGS, {
    formationId: 'PURSUIT',
    row: 'FRONT',
  });
  const withDip = calculateHeroCoreAndDerived(hero, [], DEFAULT_TEST_BUILDINGS, {
    formationId: 'PURSUIT',
    row: 'FRONT',
    diplomacyBonuses: bonuses,
  });
  assert.ok(
    withDip.derived.atk >= withoutDip.derived.atk &&
      withDip.derived.def >= withoutDip.derived.def &&
      (withDip.derived.atk > withoutDip.derived.atk ||
        withDip.derived.def > withoutDip.derived.def ||
        withDip.derived.mag > withoutDip.derived.mag)
  );

  // New day resets daily actions & settles tribute
  const rollover = advanceDiplomacyOnNewDay(dip, 2);
  assert.equal(rollover.nextDiplomacy.dailyActionsUsed, 0);
  assert.equal(rollover.nextDiplomacy.factions[f1].negotiatedToday, false);
  assert.equal(rollover.tributeGold, bonuses.dailyGold);
  assert.equal(rollover.tributeFood, bonuses.dailyFood);

  // Abrogate treaty reduces relation by 12
  const brk = breakDiplomacyTreaty({
    diplomacy: rollover.nextDiplomacy,
    factionId: f1,
    day: 2,
  });
  assert.equal(brk.nextDiplomacy.factions[f1].treaty, 'NONE');
  assert.equal(brk.nextDiplomacy.factions[f1].relation, 58 - 12);
});
