import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateElementalHarmony,
  evaluateMissionRoi,
  getHeroTacticalEpithet,
  getItemPowerScore,
  getMoonlightBondCombatBonus,
} from './rpgBalanceAndPolish2027';
import {
  MOONLIGHT_CHAPTERS,
  computeMoonlightEnding,
  getMoonlightSynergyLevel,
  normalizeMoonlightBondState,
} from '../data/specialBondEventData';
import type { HeroInstance, ItemTemplate } from '../types/game';

test('getHeroTacticalEpithet returns progressive RPG epithets', () => {
  const rookie = { id: 'a', level: 5, promotionTier: 0 } as HeroInstance;
  const legend = { id: 'b', level: 70, promotionTier: 5 } as HeroInstance;
  assert.equal(getHeroTacticalEpithet(rookie, 0).tier, 'INITIATE');
  assert.equal(getHeroTacticalEpithet(legend, 3).tier, 'SUPREME');
});

test('getItemPowerScore scales with rarity, upgradeLevel, mythicEnhanceLevel, stats, and granted skills', () => {
  const tpl: ItemTemplate = {
    id: 'wpn_test',
    name: 'Test Blade',
    slot: 'WEAPON',
    rarity: 'LEGENDARY',
    imageUrl: '',
    baseStats: { str: 10, int: 2, ldr: 0, agi: 4, atk: 20, crit: 5 },
    price: 1000,
    description: 'test',
    grantedSkillIds: ['s1'],
  };
  const score0 = getItemPowerScore(undefined, tpl);
  const score5 = getItemPowerScore(
    { instanceId: 'i1', templateId: 'wpn_test', upgradeLevel: 5, mythicEnhanceLevel: 2 },
    tpl
  );
  assert.ok(score5 > score0);
  assert.equal(score5 - score0, 5 * 18 + 2 * 26);
});

test('evaluateElementalHarmony rates 4+ distinct elements as S grade', () => {
  assert.equal(evaluateElementalHarmony(['FIRE', 'WATER', 'WOOD', 'METAL']).grade, 'S');
  assert.equal(evaluateElementalHarmony(['FIRE', 'FIRE']).grade, 'C');
});

test('evaluateMissionRoi classifies high-yield missions correctly', () => {
  assert.equal(
    evaluateMissionRoi({
      difficulty: 2,
      rewardsPreview: {
        gold: 2000,
        fame: 80,
        stones: 5,
        wood: 100,
        iron: 100,
        stoneMat: 100,
        exp: 120,
        lootTier: 'RARE',
      },
    }).tier,
    'HIGH'
  );
});

test('Moonlight bond endings and combat bonus preview match cleared acts', () => {
  const flameChoices = Object.fromEntries(MOONLIGHT_CHAPTERS.map((c) => [c.id, 'A' as const]));
  const moonChoices = Object.fromEntries(MOONLIGHT_CHAPTERS.map((c) => [c.id, 'B' as const]));
  assert.equal(computeMoonlightEnding(flameChoices), 'flame_twin_stars');
  assert.equal(computeMoonlightEnding(moonChoices), 'moonlit_confidants');

  const st = normalizeMoonlightBondState({
    clearedChapterIds: MOONLIGHT_CHAPTERS.map((c) => c.id),
  });
  assert.equal(getMoonlightSynergyLevel(st.clearedChapterIds.length), 3);
  const bonus = getMoonlightBondCombatBonus({ moonlightBondEvent: st });
  assert.equal(bonus.atkPct, 9);
  assert.equal(bonus.critPct, 9);
});
