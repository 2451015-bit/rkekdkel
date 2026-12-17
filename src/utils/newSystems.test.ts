import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CITADEL_SPECIAL_FORMATIONS,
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
  ORB_STAT_BONUS_CAP,
  STARTER_UNLOCKED_FORMATIONS,
} from '../data/gameData';
import {
  TRAINING_BATTLEFIELDS,
  TRAINING_DAILY_DRILLS,
  TRAINING_DUMMY_ORDER,
  TRAINING_DUMMY_TIERS,
  TRAINING_MASTERY_RANKS,
  buildTrainingBattlefieldMission,
  createEmptyDailyTrainingDrills,
  evaluateBattlefieldReadiness,
  evaluateTrainingMasteryRank,
  getDailyTrainingDrillProgress,
  getTrainingBattlefieldMastery,
  normalizeDailyTrainingDrills,
} from '../data/trainingOverhaulData';
import { BuildingId, HeroInstance } from '../types/game';
import {
  GEUKSAL_CONVERSION_REQUIREMENTS,
  PALADIN_SANCTUARY_UNLOCK_REQUIREMENTS,
  advanceDiplomacyOnNewDay,
  applyOrbToHero,
  assignHeroExtraFormation,
  breakDiplomacyTreaty,
  calculateHeroCoreAndDerived,
  convertFormationWeaponToGeuksal,
  craftFormationWithFragments,
  createInitialDiplomacyState,
  evaluateCitadelSpecialFormationUnlock,
  evaluatePaladinSanctuaryUnlock,
  getArmyFormationWeaponBonuses,
  getDiplomacyActiveBonuses,
  getFormationRowBonus,
  getHeroSelectableFormations,
  normalizeOrbBag,
  performDiplomacyNegotiation,
  resolveHeroEffectiveFormation,
  rollFormationGacha,
  signDiplomacyTreaty,
  unlockCitadelSpecialFormation,
  unlockOrToggleFormationGrade,
} from './combatMath';
import { createDefaultItemEconomyState } from '../systems/items/itemInventorySystem';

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

test('all 8 formation weapons require Citadel buildings & lifestyle materials to convert to Geuksal form', () => {
  const firstId = FORMATION_WEAPON_DEFS[0].id;
  // Early-game state must be rejected
  const earlyReject = convertFormationWeaponToGeuksal({
    weaponId: firstId,
    gold: GEUKSAL_WEAPON_GOLD_COST,
    formationFragments: GEUKSAL_WEAPON_FRAGMENT_COST,
    formationWeaponGeuksal: {},
    buildings: DEFAULT_TEST_BUILDINGS,
  });
  assert.equal(earlyReject.ok, false);

  const endgameBuildings = {
    ...DEFAULT_TEST_BUILDINGS,
    imperial_forge: 6,
    granary_mill: 5,
    apothecary_hall: 4,
  };
  const baseEconomy = createDefaultItemEconomyState(1);
  const bagWithLifestyleMats = {
    ...baseEconomy,
    bag: {
      ...baseEconomy.bag,
      craft_mat_imperial_granary_essence: 20,
      craft_mat_geuksal_tempered_silk: 20,
    },
  };

  const singleConv = convertFormationWeaponToGeuksal({
    weaponId: firstId,
    gold: GEUKSAL_WEAPON_GOLD_COST,
    formationFragments: GEUKSAL_WEAPON_FRAGMENT_COST,
    formationWeaponGeuksal: {},
    buildings: endgameBuildings,
    iron: GEUKSAL_CONVERSION_REQUIREMENTS.ironPerWeapon * 10,
    refinementStones: GEUKSAL_CONVERSION_REQUIREMENTS.stonesPerWeapon * 10,
    citadelWorkshopMaterials: { heavenly_iron_ingot: 30 },
    itemEconomy: bagWithLifestyleMats,
  });
  assert.equal(singleConv.ok, true);
  assert.equal(singleConv.convertedCount, 1);
  assert.equal(singleConv.nextFormationWeaponGeuksal[firstId], true);

  const allConv = convertFormationWeaponToGeuksal({
    weaponId: 'ALL',
    gold: 80000,
    formationFragments: 500,
    formationWeaponGeuksal: singleConv.nextFormationWeaponGeuksal,
    buildings: endgameBuildings,
    iron: singleConv.nextIron,
    refinementStones: singleConv.nextRefinementStones,
    citadelWorkshopMaterials: singleConv.nextCitadelWorkshopMaterials,
    itemEconomy: singleConv.nextItemEconomy,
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

test('Citadel special formations are excluded from gacha/fragment craft and unlock via Citadel endgame gates', () => {
  assert.equal(CITADEL_SPECIAL_FORMATIONS.length, 6);
  for (const sf of CITADEL_SPECIAL_FORMATIONS) {
    assert.equal(FORMATION_GACHA_POOL.includes(sf), false, `${sf} must not appear in Training gacha pool`);
    const craftRes = craftFormationWithFragments({
      formationId: sf,
      unlockedFormations: [...STARTER_UNLOCKED_FORMATIONS],
      formationFragments: 999,
    });
    assert.equal(craftRes.ok, false, `${sf} must not be craftable in Training fragment shop`);
  }

  const earlyEval = evaluateCitadelSpecialFormationUnlock('HEXAGRAM', {
    unlockedFormations: [...STARTER_UNLOCKED_FORMATIONS],
    buildings: DEFAULT_TEST_BUILDINGS,
    gold: 10000,
    formationFragments: 100,
    iron: 500,
    stone: 500,
  });
  assert.equal(earlyEval.canUnlock, false);

  const unlockRes = unlockCitadelSpecialFormation({
    formationId: 'TAEGEUK',
    unlockedFormations: [...STARTER_UNLOCKED_FORMATIONS],
    buildings: { ...DEFAULT_TEST_BUILDINGS, grand_citadel: 8, cathedral: 5 },
    conqueredProvinceIds: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'],
    strategyTechLevels: { tech_gov_composure: 2 },
    gold: 10000,
    formationFragments: 100,
    iron: 500,
    stone: 500,
    citadelWorkshopMaterials: { heavenly_iron_ingot: 5, imperial_jade_core: 5 },
    itemEconomy: {
      ...createDefaultItemEconomyState(1),
      bag: {
        craft_mat_imperial_granary_essence: 3,
        craft_mat_geuksal_tempered_silk: 3,
      },
    },
  });
  assert.equal(unlockRes.ok, true);
  assert.ok(unlockRes.nextUnlockedFormations.includes('TAEGEUK'));
});

test('Paladin Sanctuary unlock gates reject early game saves and pass when all endgame criteria are met', () => {
  const earlyCheck = evaluatePaladinSanctuaryUnlock({
    roster: {},
    buildings: DEFAULT_TEST_BUILDINGS,
    conqueredProvinceIds: [],
    highestDifficultyCleared: 1,
    gold: 1000,
    refinementStones: 5,
    iron: 20,
    citadelWorkshopMaterials: {},
  });
  assert.equal(earlyCheck.canUnlock, false);
  assert.ok(earlyCheck.reasons.length >= 4);

  const req = PALADIN_SANCTUARY_UNLOCK_REQUIREMENTS;
  const endgamePaladin: HeroInstance = {
    ...makeTestHero('xuchu_paladin'),
    level: req.minLevel,
    promotionTier: req.minPromotionTier,
  };
  const endgameCheck = evaluatePaladinSanctuaryUnlock({
    roster: { xuchu_paladin: endgamePaladin },
    buildings: { ...DEFAULT_TEST_BUILDINGS, ...req.requiredBuildings },
    conqueredProvinceIds: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
    highestDifficultyCleared: req.minDifficultyCleared,
    gold: req.goldCost,
    refinementStones: req.stonesCost,
    iron: req.ironCost,
    citadelWorkshopMaterials: { heavenly_iron_ingot: 4 },
  });
  assert.equal(endgameCheck.canUnlock, true);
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

test('batch applyOrbToHero consumes requested count and clamps safely at ORB_STAT_BONUS_CAP', () => {
  const hero = makeTestHero('liubei');
  const bag = normalizeOrbBag({ COMMON: 10, RARE: 0, EPIC: 0, LEGENDARY: 0, MYTHIC: 2 });

  const batch5 = applyOrbToHero({
    hero,
    grade: 'COMMON',
    stat: 'str',
    orbBag: bag,
    count: 5,
  });
  assert.equal(batch5.ok, true);
  assert.equal(batch5.usedCount, 5);
  assert.equal(batch5.gain, 5);
  assert.equal(batch5.nextOrbBag.COMMON, 5);
  assert.equal(batch5.nextHero.orbBonusStats?.str, 5);

  // Near-cap clamping: MYTHIC gives +10 per orb; headroom is 15 -> 2 MYTHIC uses 2 orbs for +15
  const nearCapHero: HeroInstance = {
    ...batch5.nextHero,
    orbBonusStats: { str: ORB_STAT_BONUS_CAP - 15, int: 0, ldr: 0, agi: 0 },
  };
  const clamped = applyOrbToHero({
    hero: nearCapHero,
    grade: 'MYTHIC',
    stat: 'str',
    orbBag: batch5.nextOrbBag,
    count: 5,
  });
  assert.equal(clamped.ok, true);
  assert.equal(clamped.usedCount, 2);
  assert.equal(clamped.gain, 15);
  assert.equal(clamped.nextHero.orbBonusStats?.str, ORB_STAT_BONUS_CAP);
  assert.equal(clamped.nextOrbBag.MYTHIC, 0);
});

test('training ground mastery ranks, battlefield stars/readiness, dummy tiers, and daily drills work consistently', () => {
  const hero = makeTestHero('liubei');
  hero.learnedTrainingSkillIds = ['tg_dragon_cleave', 'tg_iron_phalanx'];

  const freshRank = evaluateTrainingMasteryRank({
    trainingBattlefieldClears: {},
    rpgTraitLevels: {},
    unlockedFormations: ['PURSUIT'],
    roster: { liubei: hero },
    heroStatShopLevels: {},
    trainingDummyRecords: undefined,
  });
  assert.equal(freshRank.currentRank.id, TRAINING_MASTERY_RANKS[0].id);
  assert.ok(freshRank.nextRank !== null);

  const highRank = evaluateTrainingMasteryRank({
    trainingBattlefieldClears: { tb_baekma_blitz: 10, tb_goguryeo_salsu: 5, tb_waterloo: 3 },
    rpgTraitLevels: { CRIT_RATE: 10, EVADE: 10, DMG_REDUCTION: 10 },
    unlockedFormations: ['PURSUIT', 'CRANE', 'SQUARE', 'BAGUA'],
    roster: { liubei: hero },
    heroStatShopLevels: { STR: 10, HP: 10 },
    trainingDummyRecords: { totalHits: 40, bestSingleHit: 2500, totalKnockdowns: 5 },
  });
  assert.ok(highRank.score > freshRank.score);
  assert.ok(highRank.currentRank.rankIndex >= 5);

  const bf = TRAINING_BATTLEFIELDS[0];
  const m0 = getTrainingBattlefieldMastery(bf, 0, []);
  assert.equal(m0.stars, 0);
  assert.equal(m0.canClaimFirst, false);

  const m1 = getTrainingBattlefieldMastery(bf, 1, []);
  assert.equal(m1.stars, 1);
  assert.equal(m1.canClaimFirst, true);
  assert.equal(m1.canClaimMaster, false);

  const m10 = getTrainingBattlefieldMastery(bf, 10, [m1.firstClaimKey]);
  assert.equal(m10.stars, 3);
  assert.equal(m10.firstClaimed, true);
  assert.equal(m10.canClaimFirst, false);
  assert.equal(m10.canClaimMaster, true);

  const dom = evaluateBattlefieldReadiness(bf, bf.difficulty, bf.recommendedLv + 6);
  const tough = evaluateBattlefieldReadiness(bf, bf.difficulty, 1);
  const danger = evaluateBattlefieldReadiness(TRAINING_BATTLEFIELDS[1], TRAINING_BATTLEFIELDS[1].difficulty, 1);
  assert.equal(dom.verdictTone, 'DOMINANT');
  assert.equal(tough.verdictTone, 'TOUGH');
  assert.equal(danger.verdictTone, 'DANGER');

  const emptyDrills = createEmptyDailyTrainingDrills();
  const normalized = normalizeDailyTrainingDrills({ ...emptyDrills, dummyHits: 5, simRuns: -3 });
  assert.equal(getDailyTrainingDrillProgress(normalized, 'drill_dummy'), 5);
  assert.equal(getDailyTrainingDrillProgress(normalized, 'drill_sim'), 0);
  assert.equal(TRAINING_DAILY_DRILLS.length, 4);

  for (const tid of TRAINING_DUMMY_ORDER) {
    assert.ok(TRAINING_DUMMY_TIERS[tid].maxHp > 0);
  }
  const mission = buildTrainingBattlefieldMission(bf.id, 12);
  assert.equal(mission.trainingBattlefieldId, bf.id);
  assert.ok(mission.enemies.length >= 2);
});

