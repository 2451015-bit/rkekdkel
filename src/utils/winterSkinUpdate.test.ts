import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_SKINS,
  WINTER_SKIN_DUPLICATE_GOLD,
  WINTER_SKIN_DUPLICATE_STONES,
  WINTER_SKIN_PITY_LIMIT,
  createInitialHeroSkinState,
  isWinterSkinSetComplete,
  rollNewYearItemBox,
  rollWinterSkinGacha,
  syncActiveSkinRuntimeState,
} from '../data/skinsData';
import { HERO_TEMPLATES, ITEM_TEMPLATES, SKILLS, TRAITS } from '../data/gameData';
import { getHeroNaturalStatCapAtTier, resolveHeroPortraitUrl } from './combatMath';

test('winter skins cover sunshangxiang and lyujun and override resolved portraits when equipped', () => {
  assert.equal(HERO_SKINS.length, 2);
  const ssx = HERO_SKINS.find((s) => s.heroId === 'sunshangxiang');
  const lyu = HERO_SKINS.find((s) => s.heroId === 'lyujun');
  assert.ok(ssx && ssx.portraitUrl.includes('skin_sunshangxiang_winter'));
  assert.ok(lyu && lyu.portraitUrl.includes('skin_lyujun_winter'));

  const baseCap = getHeroNaturalStatCapAtTier('sunshangxiang', 'ldr', 0);
  syncActiveSkinRuntimeState({
    ownedSkinIds: [ssx.id, lyu.id],
    equippedByHero: { sunshangxiang: ssx.id, lyujun: lyu.id },
  });

  assert.equal(resolveHeroPortraitUrl('sunshangxiang'), ssx.portraitUrl);
  assert.equal(resolveHeroPortraitUrl('lyujun'), lyu.portraitUrl);
  assert.equal(getHeroNaturalStatCapAtTier('sunshangxiang', 'ldr', 0), baseCap + 1);

  // Restore clean runtime state
  syncActiveSkinRuntimeState(createInitialHeroSkinState());
  assert.equal(getHeroNaturalStatCapAtTier('sunshangxiang', 'ldr', 0), baseCap);
});

test('winter skin gacha enforces pity guarantee and refunds duplicate pulls', () => {
  const nearPity = {
    ...createInitialHeroSkinState(),
    pityCount: WINTER_SKIN_PITY_LIMIT - 1,
    winterTickets: 1,
  };
  // RNG always returns 0.99 (miss), but pity guarantees a skin hit
  const res = rollWinterSkinGacha(nearPity, 1, true, 0, () => 0.99);
  assert.ok(!('error' in res));
  assert.equal(res.newlyUnlockedSkinIds.length, 1);
  assert.equal(res.nextState.pityCount, 0);
  assert.equal(res.nextState.winterTickets, 0);

  // Already owning both skins triggers duplicate refund on guaranteed hit
  const ownedBoth = {
    ownedSkinIds: HERO_SKINS.map((s) => s.id),
    equippedByHero: {},
    pullCount: 20,
    pityCount: WINTER_SKIN_PITY_LIMIT - 1,
    winterTickets: 1,
    lastDailyTicketDay: 0,
  };
  assert.equal(isWinterSkinSetComplete(ownedBoth), true);
  const dupRes = rollWinterSkinGacha(ownedBoth, 1, true, 0, () => 0.5);
  assert.ok(!('error' in dupRes));
  assert.equal(dupRes.goldBonusTotal, WINTER_SKIN_DUPLICATE_GOLD);
  assert.equal(dupRes.refinementStonesBonusTotal, WINTER_SKIN_DUPLICATE_STONES);
  assert.equal(dupRes.setJustCompleted, false);
});

test('new year item box strictly caps drops at EPIC grade and excludes LEGENDARY/MYTHIC', () => {
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const counts = { COMMON: 0, RARE: 0, EPIC: 0 };
  for (let i = 0; i < 500; i += 1) {
    const drop = rollNewYearItemBox(ITEM_TEMPLATES, rng, 5);
    assert.ok(drop, 'drop should never be null');
    assert.ok(
      drop.rarity === 'COMMON' || drop.rarity === 'RARE' || drop.rarity === 'EPIC',
      `unexpected rarity: ${drop.rarity}`
    );
    assert.notEqual(drop.template.rarity, 'LEGENDARY');
    assert.notEqual(drop.template.rarity, 'MYTHIC');
    assert.ok(!drop.template.exclusiveHeroId, 'should not drop hero-exclusive items');
    assert.equal(drop.inventoryItem.templateId, drop.template.id);
    assert.equal(drop.inventoryItem.origin?.acquisitionPath, 'QUEST_REWARD');
    counts[drop.rarity] += 1;
  }
  assert.ok(counts.RARE > 0 && counts.EPIC > 0 && counts.COMMON === 0);
  assert.ok(counts.RARE > counts.EPIC, 'RARE should drop more frequently than EPIC for balance');
});

test('new skills (2), balanced items (6), and Three Kingdoms generals (5) are registered cleanly', () => {
  for (const sid of ['skl_winter_volley', 'skl_frost_bastion']) {
    assert.ok(SKILLS[sid], `missing skill ${sid}`);
  }

  const newItems = [
    ['wpn_hanbing_bow', 'WEAPON'],
    ['wpn_iron_frost_halberd', 'WEAPON'],
    ['hlm_frost_fox_cap', 'HELMET'],
    ['hlm_iron_bulwark_helm', 'HELMET'],
    ['arm_snow_wolf_mail', 'ARMOR'],
    ['arm_northern_steel_plate', 'ARMOR'],
  ] as const;
  for (const [id, slot] of newItems) {
    const item = ITEM_TEMPLATES[id];
    assert.ok(item, `missing item ${id}`);
    assert.equal(item.slot, slot);
    assert.ok(item.rarity === 'RARE' || item.rarity === 'EPIC');
  }

  for (const hid of ['xiahouyuan', 'dengai', 'lukang', 'madai', 'zhangren']) {
    const hero = HERO_TEMPLATES[hid];
    assert.ok(hero, `missing hero ${hid}`);
    for (const tid of [...hero.innateTraits, ...hero.awakenableTraits]) {
      assert.ok(TRAITS[tid], `invalid trait ${tid} on ${hid}`);
    }
    for (const sid of [hero.signatureSkillId, ...hero.startingSkills]) {
      assert.ok(SKILLS[sid], `invalid skill ${sid} on ${hid}`);
    }
  }
});
