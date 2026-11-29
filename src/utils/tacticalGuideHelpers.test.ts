import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROMOTION_TIER_ORDER,
  computeTacticalInteractionPreview,
  getPromotionTierVisualMeta,
} from './tacticalGuideHelpers';

test('promotion tier visual metadata scales monotonically across C to S★★', () => {
  let prevMult = 0;
  let prevCap = -1;

  for (const tier of PROMOTION_TIER_ORDER) {
    const meta = getPromotionTierVisualMeta(tier);
    assert.equal(meta.tier, tier);
    assert.equal(meta.litStars, tier);
    assert.equal(meta.maxStars, 5);
    assert.ok(meta.statMult > prevMult, `tier ${tier} statMult should increase`);
    assert.ok(meta.attrCapBonus > prevCap, `tier ${tier} attrCapBonus should increase`);
    prevMult = meta.statMult;
    prevCap = meta.attrCapBonus;
  }

  const cMeta = getPromotionTierVisualMeta(0);
  assert.equal(cMeta.code, 'C');
  assert.equal(cMeta.unlocksTraitAwakening, false);

  const bMeta = getPromotionTierVisualMeta(1);
  assert.equal(bMeta.code, 'B');
  assert.equal(bMeta.unlocksTraitAwakening, true);
  assert.equal(bMeta.unlocksCrescentCritCap, false);

  const sStarMeta = getPromotionTierVisualMeta(4);
  assert.equal(sStarMeta.code, 'S★');
  assert.equal(sStarMeta.unlocksCrescentCritCap, true);

  const maxMeta = getPromotionTierVisualMeta(5);
  assert.equal(maxMeta.code, 'S★★');
  assert.equal(maxMeta.litStars, 5);
  assert.equal(maxMeta.critBonus, 8);
});

test('tactical interaction preview combines formation, bond bonuses, and element levels accurately', () => {
  const result = computeTacticalInteractionPreview({
    attackerFormation: 'ARROW', // FRONT ATK x1.18; beats CRANE (+24%, 10% pierce)
    defenderFormation: 'CRANE',
    attackerRow: 'FRONT',
    doctrineLevel: 1,
    attackerElement: 'FIRE', // beats METAL (+30%)
    defenderElement: 'METAL',
    elementLevel: 5, // +12% ATK/MAG/DEF
    weather: 'WIND', // FIRE x1.30
    terrain: 'FOREST', // FIRE x1.15
    adjacentBondLevel: 3, // +8% adjacent + unlocks combo
    hasLoyalGuardianTrait: true, // +14% adjacent
    isHistoricalRivalEncounter: true, // +15% rival bonus
  });

  assert.equal(result.formationRowAtkMult, 1.18);
  assert.equal(result.formationRelation, 'ADVANTAGE');
  assert.equal(result.formationMatchupMult, 1.24);
  assert.equal(result.formationPiercePct, 10);
  assert.equal(result.elementMasteryPct, 12);
  assert.equal(result.elementRelation, 'ADVANTAGE');
  // 1.3 (FIRE>METAL) * 1.3 (WIND) * 1.15 (FOREST) = 1.9435 -> 1.94
  assert.equal(result.elementMatchupMult, 1.94);
  assert.equal(result.adjacentBondAtkPct, 22);
  assert.equal(result.rivalEncounterPct, 15);
  assert.equal(result.comboSkillUnlocked, true);
  // 1.12 * 1.18 * 1.37 * 1.24 * 1.9435 = 4.3649 -> 4.36
  assert.equal(result.combinedPhysicalMult, 4.36);
});

test('tactical interaction preview handles neutral and disadvantaged scenarios', () => {
  const result = computeTacticalInteractionPreview({
    attackerFormation: 'CRANE', // weak to ARROW (-20%, crit -5%)
    defenderFormation: 'ARROW',
    attackerRow: 'FRONT',
    doctrineLevel: 1,
    attackerElement: 'FIRE',
    defenderElement: 'WATER', // weak to WATER (-20%)
    elementLevel: 1, // +0%
    weather: 'RAIN', // FIRE x0.70
    terrain: 'PLAIN',
    adjacentBondLevel: 0,
    hasLoyalGuardianTrait: false,
    isHistoricalRivalEncounter: false,
  });

  assert.equal(result.formationRelation, 'DISADVANTAGE');
  assert.equal(result.formationMatchupMult, 0.8);
  assert.equal(result.formationMatchupCritMod, -5);
  assert.equal(result.elementRelation, 'DISADVANTAGE');
  // 0.8 * 0.7 = 0.56
  assert.equal(result.elementMatchupMult, 0.56);
  assert.equal(result.elementMasteryPct, 0);
  assert.equal(result.adjacentBondAtkPct, 0);
  assert.equal(result.comboSkillUnlocked, false);
  // 1.0 * 1.0 * 1.0 * 0.8 * 0.56 = 0.448 -> 0.45
  assert.equal(result.combinedPhysicalMult, 0.45);
});
