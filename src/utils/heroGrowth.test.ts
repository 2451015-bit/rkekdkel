import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMATIONS, HERO_TEMPLATES, isMasterEligibleHero } from '../data/gameData';
import {
  FORMATION_DOCTRINE_DEFS,
  FORMATION_GRID_ORDER,
  MAX_FORMATION_DOCTRINE_LEVEL,
  MAX_RANK_ONLY_MASTER_LEVEL,
  RANK_ONLY_MASTER_RANKS,
  areCritTraitsMaxed,
  formatCritTraitLines,
  getCommanderStrengthSummary,
  getFormationDoctrineComputed,
  getHeroAttrKeywordBonusStats,
  getHeroFormationSlotsDisplay,
  getHeroMasterCategory,
  getNextRankOnlyMasterRankDef,
  getRankOnlyMasterBonuses,
  getRankOnlyMasterLevel,
  getRankOnlyMasterRankDef,
  getRankOnlyMasterSpentTotals,
  rollHeroAttrKeywords,
  rollHeroCritTraits,
} from '../data/heroGrowthData';
import { calculateHeroCoreAndDerived } from './combatMath';
import { FormationId, HeroInstance } from '../types/game';

function makeTestHero(id: string, overrides: Partial<HeroInstance> = {}): HeroInstance {
  const tpl = HERO_TEMPLATES[id] ?? HERO_TEMPLATES.liubei;
  return {
    id: tpl.id,
    level: 5,
    exp: 100,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: 0,
    elementLevel: 1,
    affection: 0,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    equippedItems: {},
    equippedSkillIds: [...(tpl.startingSkills ?? [])],
    learnedSkillIds: [...(tpl.startingSkills ?? [])],
    skillLevels: {},
    activeTraits: [...(tpl.innateTraits ?? [])],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
    formationId: 'PURSUIT',
    ...overrides,
  };
}

test('3-tier master categorization strictly preserves isMasterEligibleHero invariant', () => {
  const eligibleIds = ['gongsunzan', 'zhangliang', 'guojia', 'suyeonhwa'];
  for (const id of Object.keys(HERO_TEMPLATES)) {
    const tpl = HERO_TEMPLATES[id];
    const cat = getHeroMasterCategory(id);
    if (eligibleIds.includes(id)) {
      assert.equal(isMasterEligibleHero(id), true);
      assert.equal(cat, 'SKILL_AND_RANK');
    } else if (tpl.baseGrade === 'S' || tpl.baseGrade === 'EX') {
      assert.equal(isMasterEligibleHero(id), false);
      assert.equal(cat, 'RANK_ONLY');
    } else {
      assert.equal(isMasterEligibleHero(id), false);
      assert.equal(cat, 'NONE');
    }
  }
  assert.equal(getHeroMasterCategory('unknown_hero_id'), 'NONE');
});

test('RANK_ONLY_MASTER_RANKS and bonus/spent calculations behave deterministically', () => {
  assert.equal(RANK_ONLY_MASTER_RANKS.length, MAX_RANK_ONLY_MASTER_LEVEL);
  assert.equal(getRankOnlyMasterRankDef(0), null);
  assert.equal(getNextRankOnlyMasterRankDef(0)?.rank, 1);
  assert.equal(getNextRankOnlyMasterRankDef(MAX_RANK_ONLY_MASTER_LEVEL), null);

  // NONE hero gets zero rank-only master level & bonuses even if field is populated
  const standardHero = makeTestHero('liubei', { masterRankOnlyLevel: 4 });
  if (getHeroMasterCategory('liubei') === 'NONE') {
    assert.equal(getRankOnlyMasterLevel(standardHero), 0);
    assert.equal(getRankOnlyMasterBonuses(standardHero).meleeAtkBonus, 0);
  }

  // Pick a guaranteed RANK_ONLY hero (S/EX outside eligible 4)
  const rankOnlyId = Object.keys(HERO_TEMPLATES).find(
    (id) => getHeroMasterCategory(id) === 'RANK_ONLY'
  );
  assert.ok(rankOnlyId, 'Expected at least one RANK_ONLY S/EX hero');

  const rankHero = makeTestHero(rankOnlyId!, {
    masterRankOnlyLevel: 3,
    bookBonusStats: { str: 3, int: 3, ldr: 0, agi: 0 }, // 6 extra stats -> floor(6/3) * 180 = 360
  });
  const bonuses = getRankOnlyMasterBonuses(rankHero);
  assert.equal(bonuses.rank, 3);
  assert.equal(bonuses.meleeAtkBonus, RANK_ONLY_MASTER_RANKS[2].meleeAtkBonus);
  assert.equal(bonuses.bowAtkBonus, RANK_ONLY_MASTER_RANKS[2].bowAtkBonus);
  assert.equal(bonuses.critBonus, RANK_ONLY_MASTER_RANKS[2].critBonus);
  assert.equal(bonuses.dmgRedBonus, 4);
  assert.equal(bonuses.hpCapBonus, 360);

  const spent = getRankOnlyMasterSpentTotals(rankHero);
  assert.equal(spent.goldSpent, 300 + 500 + 800);
  assert.equal(spent.shardsSpent, 1 + 2);
  assert.equal(spent.factionTokensSpent, 1);
});

test('All 12 FORMATION_DOCTRINE_DEFS exist, produce unique effectText, and scale with level & variant', () => {
  const allFormationIds = Object.keys(FORMATIONS) as FormationId[];
  assert.equal(allFormationIds.length, 12);
  assert.equal(FORMATION_GRID_ORDER.length, 12);

  const seenPrimaryTexts = new Set<string>();
  const seenAltTexts = new Set<string>();

  for (const fid of allFormationIds) {
    assert.ok(FORMATION_DOCTRINE_DEFS[fid], `Missing doctrine def for ${fid}`);
    const lv1 = getFormationDoctrineComputed(fid, { [fid]: { level: 1, exp: 0, variant: 0 } }, { [fid]: 1 });
    const lv10 = getFormationDoctrineComputed(fid, { [fid]: { level: 10, exp: 0, variant: 0 } }, { [fid]: 1 });
    const lv1Alt = getFormationDoctrineComputed(fid, { [fid]: { level: 1, exp: 0, variant: 1 } }, { [fid]: 1 });
    const lv3Formation = getFormationDoctrineComputed(fid, { [fid]: { level: 1, exp: 0, variant: 0 } }, { [fid]: 3 });

    assert.ok(lv1.effectText.length > 10);
    assert.ok(lv1Alt.effectText.length > 10);
    assert.notEqual(lv1.effectText, lv1Alt.effectText);
    assert.ok(lv10.effectPct > lv1.effectPct, `${fid} effectPct should grow with doctrine level`);
    assert.ok(lv3Formation.effectPct > lv1.effectPct, `${fid} effectPct should scale with formation level`);

    seenPrimaryTexts.add(lv1.effectText);
    seenAltTexts.add(lv1Alt.effectText);
  }

  assert.equal(seenPrimaryTexts.size, 12);
  assert.equal(seenAltTexts.size, 12);

  const maxedDoc = getFormationDoctrineComputed('PURSUIT', {
    PURSUIT: { level: MAX_FORMATION_DOCTRINE_LEVEL + 5, exp: 0, variant: 0 },
  });
  assert.equal(maxedDoc.level, MAX_FORMATION_DOCTRINE_LEVEL);
});

test('getCommanderStrengthSummary aggregates doctrine and rank bonuses', () => {
  const rankOnlyId = Object.keys(HERO_TEMPLATES).find(
    (id) => getHeroMasterCategory(id) === 'RANK_ONLY'
  )!;
  const hero = makeTestHero(rankOnlyId, {
    formationId: 'SQUARE',
    masterRankOnlyLevel: 2,
  });

  const baseSummary = getCommanderStrengthSummary(hero, {}, { SQUARE: 1 }, 'SQUARE');
  const upgradedSummary = getCommanderStrengthSummary(
    hero,
    { SQUARE: { level: 15, exp: 0, variant: 0 } },
    { SQUARE: 2 },
    'SQUARE'
  );

  assert.ok(baseSummary.atkBonus >= RANK_ONLY_MASTER_RANKS[1].meleeAtkBonus);
  assert.ok(upgradedSummary.defBonus >= baseSummary.defBonus);
  assert.ok(upgradedSummary.bowDefBonus >= baseSummary.bowDefBonus);
});

test('rollHeroAttrKeywords, rollHeroCritTraits, and formatCritTraitLines work within caps', () => {
  const hero = makeTestHero('gongsunzan');
  const rolled1 = rollHeroAttrKeywords(hero, 1, 12345);
  assert.ok(rolled1.nextKeywords.length >= 1);
  assert.equal(rolled1.isMaxed, false);

  const bonusStats1 = getHeroAttrKeywordBonusStats({ attrKeywords: rolled1.nextKeywords });
  const totalBonus1 = bonusStats1.str + bonusStats1.int + bonusStats1.ldr + bonusStats1.agi;
  assert.ok(totalBonus1 >= 1 && totalBonus1 <= 2);

  const rolledMax = rollHeroAttrKeywords(hero, 200, 999);
  assert.equal(rolledMax.isMaxed, true);

  const crit1 = rollHeroCritTraits(undefined, 10, 555);
  assert.equal(crit1.gainedCount, 10);
  const lines = formatCritTraitLines(crit1.nextCrit);
  assert.ok(lines.length >= 1);

  const critMax = rollHeroCritTraits(crit1.nextCrit, 300, 777);
  assert.equal(areCritTraitsMaxed(critMax.nextCrit), true);
});

test('calculateHeroCoreAndDerived integrates attrKeywords, rank-only bonuses, critTraits, and formationDoctrineStates', () => {
  const rankOnlyId = Object.keys(HERO_TEMPLATES).find(
    (id) => getHeroMasterCategory(id) === 'RANK_ONLY'
  )!;

  const baseHero = makeTestHero(rankOnlyId, {
    formationId: 'PURSUIT',
    masterRankOnlyLevel: 0,
    attrKeywords: [],
    critTraits: undefined,
  });

  const boostedHero = makeTestHero(rankOnlyId, {
    formationId: 'PURSUIT',
    masterRankOnlyLevel: 5,
    attrKeywords: [{ id: 'kw_muryeok', label: '백전무용', statKey: 'str', bonus: 10 }],
    critTraits: { normalCritPct: 8.5, skillCritPct: 6.0 },
  });

  const baseStats = calculateHeroCoreAndDerived(baseHero, [], undefined, {
    formationId: 'PURSUIT',
    formationDoctrineStates: { PURSUIT: { level: 1, exp: 0, variant: 0 } },
  });

  const boostedStats = calculateHeroCoreAndDerived(boostedHero, [], undefined, {
    formationId: 'PURSUIT',
    formationDoctrineStates: { PURSUIT: { level: 20, exp: 0, variant: 0 } },
  });

  assert.equal(boostedStats.core.str, baseStats.core.str + 10);
  assert.ok(boostedStats.derived.atk > baseStats.derived.atk);
  assert.ok(boostedStats.derived.def > baseStats.derived.def);
  assert.ok(boostedStats.derived.critRate > baseStats.derived.critRate);
  assert.ok(boostedStats.derived.maxHp > baseStats.derived.maxHp);
});

test('getHeroFormationSlotsDisplay resolves valid 3-slot display safely', () => {
  const h = makeTestHero('liubei', {
    formationId: 'ANHANG',
    extraFormationId: 'ARROW',
  });
  assert.deepEqual(getHeroFormationSlotsDisplay(h), ['ANHANG', 'ARROW', 'PURSUIT']);
});
