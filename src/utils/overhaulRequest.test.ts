import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_TEMPLATES, SKILLS } from '../data/gameData';
import {
  WORLD_TRAVEL_REGIONS,
  RIVAL_AI_CARAVANS,
  CARAVAN_MARKET_TRENDS,
} from '../data/citadelFutureSystemsData';
import {
  BASE_SKILL_SLOT_EXP_THRESHOLDS,
  INITIAL_OPEN_BASE_SKILL_SLOTS,
  MAX_ACTIVE_BASE_SKILL_SLOTS,
  NATURAL_ELITE_STAT_CAP,
  BREAKTHROUGH_STAT_CAP_MAX,
  applyStatBreakthroughItem,
  canHeroBreakthroughStat,
  getHeroActiveBaseSkills,
  getHeroAttributeCaps,
  getHeroNaturalStatCapForBase,
  getHeroUnlockedBaseSkillSlotCount,
  getPromotionCritBonus,
  getPromotionStatMult,
  normalizeHeroBaseSkills,
} from './combatMath';
import type { HeroInstance } from '../types/game';

function makeMinimalHero(id: string): HeroInstance {
  const tpl = HERO_TEMPLATES[id];
  return {
    id,
    level: 1,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    bookBonusStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: 0,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    baseSkillIds: normalizeHeroBaseSkills({ id, troopClass: tpl.defaultClass }),
    learnedSkillIds: [],
    equippedSkillIds: [],
    skillLevels: {},
    activeTraits: [],
    equippedItems: {},
  } as unknown as HeroInstance;
}

test('1. Awakened skills (awk_*) and awakenedSkillId are completely removed', () => {
  const awkSkills = Object.keys(SKILLS).filter((id) => id.startsWith('awk_'));
  assert.equal(awkSkills.length, 0);
  for (const [id, tpl] of Object.entries(HERO_TEMPLATES)) {
    assert.equal('awakenedSkillId' in tpl, false, `${id} should not have awakenedSkillId`);
    assert.ok(SKILLS[tpl.signatureSkillId], `${id} must retain valid signatureSkillId`);
  }
});

test('2. All hero signature skills have zero AoE and lore-aligned names', () => {
  const sigSkills = Object.values(SKILLS).filter((sk) => sk.id.startsWith('sig_'));
  assert.ok(sigSkills.length >= 80, `Expected at least 80 signature skills, got ${sigSkills.length}`);
  for (const sk of sigSkills) {
    assert.equal(sk.aoeRadius, 0, `${sk.id} (${sk.name}) must not be AoE`);
  }
  assert.equal(SKILLS.sig_baekli_astral_decree.name, '사마문하 병략책');
  assert.equal(SKILLS.sig_diaochan_shingi_blade.name, '장안 월하 쌍절검');
});

test('3. Base skills start with 2 open slots and unlock +3 via ability exp (max 5 active of 6 candidates) for all heroes', () => {
  assert.equal(INITIAL_OPEN_BASE_SKILL_SLOTS, 2);
  assert.equal(MAX_ACTIVE_BASE_SKILL_SLOTS, 5);
  assert.deepEqual([...BASE_SKILL_SLOT_EXP_THRESHOLDS], [120, 260, 420]);

  for (const id of Object.keys(HERO_TEMPLATES)) {
    const h = makeMinimalHero(id);
    assert.equal(h.baseSkillIds?.length, 6, `${id} has 6 candidate base skills`);
    assert.equal(getHeroUnlockedBaseSkillSlotCount(h), 2);
    assert.equal(getHeroActiveBaseSkills(h).length, 2);

    const h1 = { ...h, level: 11 }; // 10*12 = 120
    assert.equal(getHeroUnlockedBaseSkillSlotCount(h1), 3);
    assert.equal(getHeroActiveBaseSkills(h1).length, 3);

    const h2 = { ...h, level: 23 }; // 22*12 = 264
    assert.equal(getHeroUnlockedBaseSkillSlotCount(h2), 4);

    const h3 = { ...h, level: 40, promotionTier: 4 as const };
    assert.equal(getHeroUnlockedBaseSkillSlotCount(h3), 5);
    assert.equal(getHeroActiveBaseSkills(h3).length, 5);
  }
});

test('4. Individual per-hero stat caps vary across heroes and elite stats break up to 150', () => {
  assert.equal(NATURAL_ELITE_STAT_CAP, 98);
  assert.equal(BREAKTHROUGH_STAT_CAP_MAX, 150);

  const distinctStrCaps = new Set<number>();
  let eliteCount = 0;
  let nonEliteCount = 0;
  for (const [id, tpl] of Object.entries(HERO_TEMPLATES)) {
    const cap = getHeroNaturalStatCapForBase(tpl.baseStats.str);
    assert.ok(cap <= 98, `${id} natural str cap ${cap} must not exceed 98`);
    distinctStrCaps.add(cap);
    if (canHeroBreakthroughStat(id, 'str')) eliteCount++;
    else nonEliteCount++;
  }
  assert.ok(distinctStrCaps.size >= 4, 'Natural stat caps must vary across heroes');
  assert.ok(eliteCount > 0 && nonEliteCount > 0, 'Only top-tier starting stats should qualify for 100+ breakthrough');

  // Verify elite breakthrough works up to 150 and non-elite is rejected
  const lubu = { ...makeMinimalHero('lubu'), promotionTier: 4 as const };
  assert.equal(canHeroBreakthroughStat('lubu', 'str'), true);
  const lubuBaseCap = getHeroAttributeCaps('lubu', lubu.troopClass, 4).str;
  assert.ok(lubuBaseCap >= 120, `lubu S-tier str cap (${lubuBaseCap}) should be >= 120`);
  const res1 = applyStatBreakthroughItem(lubu, 'str');
  assert.equal(res1.ok, true);
  assert.equal(
    getHeroAttributeCaps('lubu', lubu.troopClass, 4, res1.nextHero.statBreakthroughBonus).str,
    Math.min(150, lubuBaseCap + 4)
  );

  const resInt = applyStatBreakthroughItem(lubu, 'int');
  assert.equal(resInt.ok, false, 'Low-starting stat must NOT be allowed to break past max cap');
});

test('5. Rebalanced promotion multipliers and Citadel future systems (구현중) data integrity', () => {
  assert.equal(getPromotionStatMult(0), 1.0);
  assert.equal(getPromotionStatMult(1), 1.0);
  assert.equal(getPromotionStatMult(2), 1.0);
  assert.equal(getPromotionStatMult(3), 1.0);
  assert.equal(getPromotionStatMult(4), 1.04);
  assert.equal(getPromotionStatMult(5), 1.08);
  assert.equal(getPromotionCritBonus(3), 0);
  assert.equal(getPromotionCritBonus(4), 4);
  assert.equal(getPromotionCritBonus(5), 7);

  assert.ok(WORLD_TRAVEL_REGIONS.length >= 8);
  assert.ok(WORLD_TRAVEL_REGIONS.every((r) => r.implemented === false));
  assert.ok(RIVAL_AI_CARAVANS.length >= 4);
  assert.ok(RIVAL_AI_CARAVANS.every((g) => g.implemented === false));
  assert.ok(CARAVAN_MARKET_TRENDS.length >= 4);
});
