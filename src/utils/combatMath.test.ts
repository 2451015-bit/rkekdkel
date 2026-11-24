import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENEMY_TEMPLATES,
  FORMATIONS,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MASTER_FEATURES,
  SKILLS,
  generateSandboxMissions,
  makePairKey,
  scaleMissionToDifficulty,
} from '../data/gameData';
import {
  BattleUnit,
  BondState,
  BuildingId,
  FormationId,
  HeroInstance,
} from '../types/game';
import {
  BASE_MASTER_FEATURE_CAP,
  BOOK_EXP_PER_GAIN,
  MASTER_MAX_GRADE,
  MAX_MASTER_FEATURE_CAP,
  MAX_VARIANT_LEVEL,
  MILITARY_BOOK_GRADE_BY_DIFFICULTY,
  ZHAOYUN_MASTER_MAX_GRADE,
  ZHAOYUN_MASTER_TIERS,
  applyBookExpGain,
  calculateHeroCoreAndDerived,
  canUnlockMasterFeature,
  computeBarrageProfile,
  computeMindAbsorbOutcome,
  computeWhiteHorseChainThrustCount,
  computeWhiteHorseEnemyScale,
  getCoopSurroundingAllies,
  getFormationMatchup,
  getFormationRowBonus,
  getHeroAffectionCap,
  getHeroAttributeCaps,
  getHeroMasterFeatureCap,
  getHeroMasterGrade,
  getHeroMasterTierDef,
  getHeroRivalSynergies,
  getNextZhaoyunMasterTier,
  getReachableTiles,
  getSquadSynergySummary,
  getYeonjuArrowCount,
  getZhaoyunMasterTierDef,
  isWhiteHorseSealUnit,
  isZhaoyunAwakened,
  previewAttackDamage,
  rollSkillGachaPulls,
} from './combatMath';

const ALL_FORMATIONS: FormationId[] = [
  'CRANE',
  'FISH',
  'SQUARE',
  'CRESCENT',
  'ARROW',
  'SNAKE',
  'ANHANG',
  'PURSUIT',
];

const DEFAULT_BUILDINGS: Record<BuildingId, number> = {
  lumber_mill: 1,
  iron_mine: 1,
  stone_quarry: 1,
  imperial_forge: 0,
  war_academy: 0,
  grand_citadel: 0,
};

function makeHeroFixture(id: string, tier: 0 | 1 | 2 | 3 = 0): HeroInstance {
  const tpl = HERO_TEMPLATES[id];
  return {
    id,
    level: 5,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: tier,
    elementLevel: 1,
    affection: 0,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    classVariantLevels: { [tpl.defaultClass]: 1 },
    specialTroopLevels: {},
    equippedBookIds: [],
    bookLevels: {},
    equippedItems: {},
    equippedSkillIds: [],
    learnedSkillIds: [...tpl.startingSkills],
    skillLevels: { [tpl.signatureSkillId]: 1 },
    activeTraits: [...tpl.innateTraits],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
    formationId: 'CRANE',
  };
}

function makeBattleUnitFixture(heroId: string, formationId: FormationId, team: 'ALLY' | 'ENEMY', x: number, y: number): BattleUnit {
  const tpl = HERO_TEMPLATES[heroId];
  return {
    uid: `${team.toLowerCase()}_${heroId}`,
    heroId,
    name: tpl.name,
    portraitUrl: tpl.portraitUrl,
    team,
    row: 'FRONT',
    formationId,
    level: 5,
    troopClass: tpl.defaultClass,
    element: tpl.element,
    traits: [],
    stats: {
      maxHp: 500,
      maxSp: 100,
      atk: 120,
      mag: 100,
      def: 80,
      spd: 25,
      critRate: 15,
      rawCritRate: 15,
      critCap: 40,
      critRuleName: '기본 치명타 상한',
      evadeRate: 5,
      moveRange: 4,
      attackRange: 1,
    },
    hp: 500,
    sp: 100,
    x,
    y,
    movedDistThisTurn: 0,
    hasMoved: false,
    hasActed: false,
    isGuarding: false,
    cooldowns: {},
    statuses: [],
    equippedSkillIds: [],
    signatureSkillId: tpl.signatureSkillId,
    skillLevels: { [tpl.signatureSkillId]: 1 },
  };
}

test('8 formations exist with a symmetric 3-beats / 3-weakTo counter web', () => {
  assert.equal(Object.keys(FORMATIONS).length, 8);
  for (const id of ALL_FORMATIONS) {
    const f = FORMATIONS[id];
    assert.ok(f, `Formation ${id} must exist`);
    assert.equal(f.beatsList.length, 3, `${id} must beat exactly 3 formations`);
    assert.equal(f.weakToList.length, 3, `${id} must be weak to exactly 3 formations`);
    assert.equal(new Set(f.beatsList).size, 3);
    assert.equal(new Set(f.weakToList).size, 3);
    assert.equal(f.beatsList.includes(id), false, `${id} cannot beat itself`);
    assert.equal(f.weakToList.includes(id), false, `${id} cannot be weak to itself`);
    for (const target of f.beatsList) {
      assert.equal(f.weakToList.includes(target), false, `${id} cannot both beat and lose to ${target}`);
    }
  }

  // Mutual symmetry across all 8x8 formation pairs
  for (const a of ALL_FORMATIONS) {
    for (const b of ALL_FORMATIONS) {
      const mAB = getFormationMatchup(a, b);
      const mBA = getFormationMatchup(b, a);
      if (FORMATIONS[a].beatsList.includes(b)) {
        assert.equal(FORMATIONS[b].weakToList.includes(a), true, `${a} beats ${b} so ${b} must be weakTo ${a}`);
        assert.equal(mAB.relation, 'ADVANTAGE');
        assert.equal(mAB.mult, 1.24);
        assert.equal(mAB.critMod, 8);
        assert.equal(mAB.pierceFactor, 0.9);
        assert.equal(mBA.relation, 'DISADVANTAGE');
        assert.equal(mBA.mult, 0.8);
        assert.equal(mBA.critMod, -5);
      } else if (FORMATIONS[a].weakToList.includes(b)) {
        assert.equal(FORMATIONS[b].beatsList.includes(a), true);
        assert.equal(mAB.relation, 'DISADVANTAGE');
        assert.equal(mBA.relation, 'ADVANTAGE');
      } else {
        assert.equal(mAB.relation, 'NEUTRAL');
        assert.equal(mBA.relation, 'NEUTRAL');
        assert.equal(mAB.mult, 1.0);
        assert.equal(mAB.critMod, 0);
      }
    }
  }
});

test('getFormationRowBonus returns non-zero tactical bonuses for all 8 formations including the 4 new ones', () => {
  for (const fid of ALL_FORMATIONS) {
    const front = getFormationRowBonus(fid, 'FRONT', 3);
    const back = getFormationRowBonus(fid, 'BACK', 3);
    const hasFrontEffect =
      front.atkMult !== 1 ||
      front.magMult !== 1 ||
      front.defMult !== 1 ||
      front.hpMult !== 1 ||
      front.skillMult !== 1 ||
      front.dmgTakenMult !== 1 ||
      front.critBonus > 0 ||
      front.moveBonus > 0 ||
      front.spPerTurn > 0;
    const hasBackEffect =
      back.atkMult !== 1 ||
      back.magMult !== 1 ||
      back.defMult !== 1 ||
      back.hpMult !== 1 ||
      back.skillMult !== 1 ||
      back.dmgTakenMult !== 1 ||
      back.critBonus > 0 ||
      back.moveBonus > 0 ||
      back.spPerTurn > 0;
    assert.ok(hasFrontEffect, `${fid} FRONT row bonus should be non-trivial`);
    assert.ok(hasBackEffect, `${fid} BACK row bonus should be non-trivial`);
  }
  assert.ok(getFormationRowBonus('ARROW', 'FRONT', 1).atkMult > 1.1);
  assert.ok(getFormationRowBonus('SNAKE', 'FRONT', 1).moveBonus >= 1);
  assert.ok(getFormationRowBonus('ANHANG', 'BACK', 1).magMult > 1.1);
  assert.ok(getFormationRowBonus('PURSUIT', 'FRONT', 1).critBonus > 0);
});

test('previewAttackDamage reflects 8-formation counter advantage vs disadvantage damage and crit', () => {
  const allyAdv = makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 1, 1); // ARROW beats CRANE
  const allyDis = makeBattleUnitFixture('zhaoyun', 'SQUARE', 'ALLY', 1, 1); // SQUARE weakTo CRANE
  const enemyCrane = makeBattleUnitFixture('caocao', 'CRANE', 'ENEMY', 2, 1);

  const prevAdv = previewAttackDamage({
    attacker: allyAdv,
    defender: enemyCrane,
    allUnits: [allyAdv, enemyCrane],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
    attackerFormationId: 'ARROW',
    defenderFormationId: 'CRANE',
    formationLevel: 1,
  });

  const prevDis = previewAttackDamage({
    attacker: allyDis,
    defender: enemyCrane,
    allUnits: [allyDis, enemyCrane],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
    attackerFormationId: 'SQUARE',
    defenderFormationId: 'CRANE',
    formationLevel: 1,
  });

  assert.equal(prevAdv.formationRelation, 'ADVANTAGE');
  assert.equal(prevDis.formationRelation, 'DISADVANTAGE');
  assert.ok(prevAdv.estimatedDamage > prevDis.estimatedDamage, 'Advantage formation deals strictly more damage');
  assert.equal(prevAdv.estimatedCritRate - prevDis.estimatedCritRate, 13, 'Advantage(+8) vs Disadvantage(-5) differs by +13% crit');
});

test('every hero in 22-hero HERO_TEMPLATES has 1 designated primary rival and activates passive stats even when off-field', () => {
  const heroIds = Object.keys(HERO_TEMPLATES);
  assert.equal(heroIds.length, 22);

  // Confirm all newly added generals & fictional sons exist
  for (const reqId of [
    'machao',
    'zhanghe',
    'zhangxingcai',
    'guanyinping',
    'sunquan',
    'zhangliao',
    'lyujun',
    'lyulin',
  ]) {
    assert.ok(HERO_TEMPLATES[reqId], `Expected hero ${reqId} in HERO_TEMPLATES`);
  }

  // Confirm all 25 ENEMY_TEMPLATES have unique portraits and do not duplicate recruitable heroes
  const enemyList = Object.values(ENEMY_TEMPLATES);
  assert.equal(enemyList.length, 25);
  const enemyPortraits = new Set(enemyList.map((e) => e.portraitUrl));
  assert.equal(enemyPortraits.size, 25, 'Every enemy template must use its own unique portrait');

  const heroNames = new Set(Object.values(HERO_TEMPLATES).map((h) => h.name));
  for (const enemy of enemyList) {
    assert.equal(heroNames.has(enemy.name), false, `Enemy ${enemy.name} must not duplicate a recruitable hero`);
  }

  for (const hid of heroIds) {
    const primaryMeta = HERO_PRIMARY_RIVAL[hid];
    assert.ok(primaryMeta, `Hero ${hid} must have a primary rival defined`);
    assert.ok(HERO_TEMPLATES[primaryMeta.rivalId], `Rival ${primaryMeta.rivalId} for ${hid} must exist`);
    assert.notEqual(primaryMeta.rivalId, hid, `Hero ${hid} cannot be their own rival`);

    const hero = makeHeroFixture(hid, 0);
    const rival = makeHeroFixture(primaryMeta.rivalId, 0);

    // Case 1: Only hero in roster (rival not recruited)
    const soloRoster = { [hid]: hero };
    const soloCalc = calculateHeroCoreAndDerived(hero, [], DEFAULT_BUILDINGS, {
      formationId: 'CRANE',
      formationLevel: 1,
      row: 'FRONT',
      roster: soloRoster,
      bonds: {},
      deployedIds: [hid],
    });
    assert.equal(soloCalc.rivalSynergy.activeOwnedCount, 0);

    // Case 2: Rival is in roster, BUT deployedIds ONLY contains [hid] (rival is OFF-FIELD!)
    const withRivalRoster = { [hid]: hero, [rival.id]: rival };
    const pairKey = makePairKey(hid, rival.id);
    const mockBond: BondState = {
      pairKey,
      heroes: [hid, rival.id],
      affinity: 60,
      level: 1,
      category: 'RIVAL',
      title: primaryMeta.title,
      bonusLabel: '숙적 시너지',
      isHistoricalRival: true,
    };

    const syn = getHeroRivalSynergies(hid, withRivalRoster, { [pairKey]: mockBond }, [hid]);
    assert.equal(syn.activeOwnedCount, 1);
    assert.equal(syn.offFieldActiveCount, 1, `${hid}'s rival should count as off-field active`);
    assert.ok(syn.coreBonus >= 2);
    assert.ok(syn.atkPct >= 8);

    const offFieldCalc = calculateHeroCoreAndDerived(hero, [], DEFAULT_BUILDINGS, {
      formationId: 'CRANE',
      formationLevel: 1,
      row: 'FRONT',
      roster: withRivalRoster,
      bonds: { [pairKey]: mockBond },
      deployedIds: [hid], // Rival is NOT deployed!
    });

    assert.equal(offFieldCalc.rivalSynergy.offFieldActiveCount, 1);
    assert.ok(offFieldCalc.core.str > soloCalc.core.str, `${hid} off-field rival must increase str`);
    assert.ok(offFieldCalc.core.ldr > soloCalc.core.ldr, `${hid} off-field rival must increase ldr`);
    assert.ok(offFieldCalc.derived.atk > soloCalc.derived.atk, `${hid} off-field rival must increase atk`);
    assert.ok(offFieldCalc.derived.mag > soloCalc.derived.mag, `${hid} off-field rival must increase mag`);
    assert.ok(offFieldCalc.derived.def > soloCalc.derived.def, `${hid} off-field rival must increase def`);
    assert.ok(offFieldCalc.derived.rawCritRate > soloCalc.derived.rawCritRate, `${hid} off-field rival must increase rawCritRate`);
  }
});

test('getSquadSynergySummary activates synergies for Ma Chao, Wu Sovereignty, Wei Vanguard, Father-Daughter, and Three Lords', () => {
  const fiveTigers = getSquadSynergySummary(['machao', 'zhaoyun']).map((s) => s.id);
  assert.ok(fiveTigers.includes('syn_five_tigers'));

  const fatherDaughter = getSquadSynergySummary(['guanyu', 'guanyinping']).map((s) => s.id);
  assert.ok(fatherDaughter.includes('syn_father_daughter'));

  const fatherDaughter2 = getSquadSynergySummary(['zhangfei', 'zhangxingcai']).map((s) => s.id);
  assert.ok(fatherDaughter2.includes('syn_father_daughter'));

  const wu = getSquadSynergySummary(['sunquan', 'zhouyu']).map((s) => s.id);
  assert.ok(wu.includes('syn_wu_sovereignty'));

  const wei = getSquadSynergySummary(['zhangliao', 'zhanghe']).map((s) => s.id);
  assert.ok(wei.includes('syn_wei_vanguard'));

  const threeLords = getSquadSynergySummary(['liubei', 'caocao', 'sunquan']).map((s) => s.id);
  assert.ok(threeLords.includes('syn_three_lords'));
});

test('getYeonjuArrowCount scales arrows from 3 (<60 STR) up to 8 (100+ STR) at 10-STR thresholds', () => {
  assert.equal(getYeonjuArrowCount(15), 3);
  assert.equal(getYeonjuArrowCount(50), 3);
  assert.equal(getYeonjuArrowCount(59), 3);
  assert.equal(getYeonjuArrowCount(60), 4);
  assert.equal(getYeonjuArrowCount(69), 4);
  assert.equal(getYeonjuArrowCount(70), 5);
  assert.equal(getYeonjuArrowCount(79), 5);
  assert.equal(getYeonjuArrowCount(80), 6);
  assert.equal(getYeonjuArrowCount(89), 6);
  assert.equal(getYeonjuArrowCount(90), 7);
  assert.equal(getYeonjuArrowCount(99), 7);
  assert.equal(getYeonjuArrowCount(100), 8);
  assert.equal(getYeonjuArrowCount(145), 8);
});

test('wpn_yeonju and tac_assist data definitions match specifications without leaking hidden synergy copy', () => {
  const yeonju = ITEM_TEMPLATES.wpn_yeonju;
  assert.ok(yeonju, 'wpn_yeonju must exist in ITEM_TEMPLATES');
  assert.equal(yeonju.slot, 'WEAPON');
  const combinedText = `${yeonju.name} ${yeonju.description} ${yeonju.specialEffect ?? ''}`;
  assert.equal(combinedText.includes('손상향'), false, 'wpn_yeonju copy must NOT reveal Sun Shangxiang synergy');
  assert.equal(combinedText.includes('치명타'), false, 'wpn_yeonju copy must NOT reveal guaranteed crit');
  assert.equal(combinedText.includes('3회'), false, 'wpn_yeonju copy must NOT reveal 3-assist cap');

  const assist = SKILLS.tac_assist;
  assert.ok(assist, 'tac_assist must exist in SKILLS');
  assert.equal(assist.name, '도움');
  assert.equal(assist.gradeLabel, '영웅등급');
  assert.equal(assist.isPassive, true);
});

test('generateSandboxMissions outputs 15 missions across 3 separated battlefield categories including 5th 폐업 tier', () => {
  const missions = generateSandboxMissions(3, 1);
  assert.equal(missions.length, 15);

  for (const cat of ['STANDARD', 'HERO_PATH', 'PEOPLES_REBELLION'] as const) {
    const byCat = missions.filter((m) => m.category === cat);
    assert.equal(byCat.length, 5, `${cat} must contain 5 difficulty tiers`);
    assert.deepEqual(
      byCat.map((m) => m.difficulty),
      [1, 2, 3, 4, 5]
    );
    const tier5 = byCat.find((m) => m.difficulty === 5);
    assert.ok(tier5?.title.includes('폐업'), `${cat} difficulty 5 must include 폐업 battlefield`);
  }
});

test('Zhao Yun exclusive 명장등급 system scales only zhaoyun and ignores generic legendAwakened for all others', () => {
  assert.equal(ZHAOYUN_MASTER_MAX_GRADE, 5);
  assert.equal(ZHAOYUN_MASTER_TIERS.length, 6);
  assert.equal(getZhaoyunMasterTierDef(0).grade, 0);
  assert.equal(getNextZhaoyunMasterTier(0)?.grade, 1);
  assert.equal(getNextZhaoyunMasterTier(5), null);

  const zhaoyunBase = makeHeroFixture('zhaoyun', 0);
  const zhaoyunMaster = { ...makeHeroFixture('zhaoyun', 0), zhaoyunMasterGrade: 5 };
  const baseCalc = calculateHeroCoreAndDerived(zhaoyunBase, [], DEFAULT_BUILDINGS);
  const masterCalc = calculateHeroCoreAndDerived(zhaoyunMaster, [], DEFAULT_BUILDINGS);

  assert.ok(masterCalc.core.str > baseCalc.core.str);
  assert.ok(masterCalc.derived.atk > baseCalc.derived.atk);
  assert.ok(masterCalc.derived.maxHp > baseCalc.derived.maxHp);
  assert.ok(masterCalc.derived.critCap > baseCalc.derived.critCap);
  assert.ok(masterCalc.derived.moveRange > baseCalc.derived.moveRange);

  // Non-Zhao Yun generals must NOT receive any generic legendAwakened stat boosts
  const zhouyuNormal = makeHeroFixture('zhouyu', 0);
  const zhouyuFlagged = { ...makeHeroFixture('zhouyu', 0), legendAwakened: true };
  const zyNormalCalc = calculateHeroCoreAndDerived(zhouyuNormal, [], DEFAULT_BUILDINGS);
  const zyFlaggedCalc = calculateHeroCoreAndDerived(zhouyuFlagged, [], DEFAULT_BUILDINGS);
  assert.deepEqual(zyFlaggedCalc.core, zyNormalCalc.core);
  assert.deepEqual(zyFlaggedCalc.derived, zyNormalCalc.derived);

  // Consistent awakening detection helper across HeroInstance & BattleUnit shapes
  assert.equal(isZhaoyunAwakened({ id: 'zhaoyun', zhaoyunMasterGrade: 5, legendAwakened: false }), true);
  assert.equal(isZhaoyunAwakened({ heroId: 'zhaoyun', legendAwakened: true }), true);
  assert.equal(isZhaoyunAwakened({ id: 'zhaoyun', zhaoyunMasterGrade: 4, legendAwakened: false }), false);
  assert.equal(isZhaoyunAwakened({ id: 'zhouyu', zhaoyunMasterGrade: 5, legendAwakened: true }), false);
});

test('getReachableTiles respects terrain cost, SLOW penalty, seondeung_sa bypass, enemy blocking, and ally pass-through', () => {
  const tiles: ('PLAIN' | 'MOUNTAIN' | 'RIVER')[][] = [
    ['PLAIN', 'MOUNTAIN', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'RIVER', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'PLAIN', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'PLAIN', 'PLAIN', 'PLAIN'],
  ];

  const mover = {
    ...makeBattleUnitFixture('caocao', 'CRANE', 'ALLY', 0, 0),
    stats: { ...makeBattleUnitFixture('caocao', 'CRANE', 'ALLY', 0, 0).stats, moveRange: 2 },
  };
  const ally = makeBattleUnitFixture('guanyu', 'CRANE', 'ALLY', 0, 1);
  const enemy = makeBattleUnitFixture('lubu', 'CRANE', 'ENEMY', 1, 2);

  const reach = getReachableTiles({
    unit: mover,
    units: [mover, ally, enemy],
    tiles,
    cols: 4,
    rows: 4,
  });

  // (1,0) is MOUNTAIN (cost 2) -> reachable, cannot stop on ally (0,1), can pass through (0,1) to (0,2)
  assert.equal(reach.has('1,0'), true);
  assert.equal(reach.has('2,0'), false, 'MOUNTAIN costs 2 so cannot continue to (2,0) with moveRange 2');
  assert.equal(reach.has('0,1'), false, 'Cannot stop on an occupied ally tile');
  assert.equal(reach.has('0,2'), true, 'Can pass through ally at (0,1) to reach (0,2)');
  assert.equal(reach.has('1,2'), false, 'Enemy tile is impassable');

  // SLOW reduces budget from 2 -> 1, so MOUNTAIN at (1,0) cost 2 becomes unreachable
  const slowedMover = { ...mover, statuses: [{ type: 'SLOW' as const, turns: 1 }] };
  const slowReach = getReachableTiles({
    unit: slowedMover,
    units: [slowedMover, ally, enemy],
    tiles,
    cols: 4,
    rows: 4,
  });
  assert.equal(slowReach.has('1,0'), false, 'SLOW -1 move blocks cost-2 MOUNTAIN');

  // seondeung_sa treats all terrain moveCost as 1
  const climber = { ...mover, troopClass: 'seondeung_sa' as const };
  const climberReach = getReachableTiles({
    unit: climber,
    units: [climber, ally, enemy],
    tiles,
    cols: 4,
    rows: 4,
  });
  assert.equal(climberReach.has('2,0'), true, 'seondeung_sa ignores MOUNTAIN cost penalty');
});

test('백마 철현인장 and new tactical skills (난사, 협동, 심공) data definitions are registered properly', () => {
  const seal = ITEM_TEMPLATES.trp_white_horse;
  assert.ok(seal, 'trp_white_horse must exist');
  assert.equal(seal.name, '백마 철현인장');
  assert.equal(seal.slot, 'TROOP');
  assert.equal(seal.isVariantTroop, true);

  assert.ok(HERO_TEMPLATES.gongsunzan.startingSkills.includes('tac_barrage'));
  assert.equal(SKILLS.tac_barrage?.name, '난사');
  assert.equal(SKILLS.tac_barrage?.consumesAllSp, true);
  assert.equal(SKILLS.tac_coop_strike?.name, '협동');
  assert.equal(SKILLS.tac_mind_absorb?.name, '심공');
});

test('백마 철현인장 scales stronger and recovers more SP vs multiple enemies while penalizing single target, and gains kill-chain thrusts', () => {
  const unitWithSeal = {
    ...makeBattleUnitFixture('caocao', 'CRANE', 'ALLY', 0, 0),
    equippedTroopTemplateId: 'trp_white_horse',
  };
  assert.equal(isWhiteHorseSealUnit(unitWithSeal), true);
  assert.equal(isWhiteHorseSealUnit(makeBattleUnitFixture('caocao', 'CRANE', 'ALLY', 0, 0)), false);

  const single = computeWhiteHorseEnemyScale(1, 1);
  const crowd = computeWhiteHorseEnemyScale(4, 5);
  assert.equal(single.isSingleTargetPenalty, true);
  assert.ok(single.damageMult < 1);
  assert.equal(crowd.isSingleTargetPenalty, false);
  assert.ok(crowd.damageMult > 1);
  assert.ok(crowd.spGain > single.spGain);

  assert.equal(computeWhiteHorseChainThrustCount(0, 1), 0);
  assert.equal(computeWhiteHorseChainThrustCount(1, 1), 1);
  assert.equal(computeWhiteHorseChainThrustCount(2, 5), 3);
});

test('난사 hits allies for normal heroes, excludes allies & scales volley count for 공손찬 + 백마 철현인장, and blocks counter + heals at 만랩', () => {
  const normalCaster = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 2, 2),
    sp: 80,
  };
  const normalProfile = computeBarrageProfile({ caster: normalCaster, variantLevel: 1 });
  assert.equal(normalProfile.consumedSp, 80);
  assert.equal(normalProfile.hitsAllies, true);
  assert.equal(normalProfile.appliesWhiteHorseCharge, false);
  assert.equal(normalProfile.volleyCount, 1);
  assert.equal(normalProfile.blocksCounter, false);
  assert.equal(normalProfile.deadSoldierHeal, 0);

  const gszBase = {
    ...makeBattleUnitFixture('gongsunzan', 'CRANE', 'ALLY', 2, 2),
    equippedTroopTemplateId: 'trp_white_horse',
    classVariantLevel: 2,
    hp: 300,
    sp: 90,
  };
  const gszLv2 = computeBarrageProfile({ caster: gszBase, variantLevel: 2 });
  const gszMax = computeBarrageProfile({ caster: gszBase, variantLevel: MAX_VARIANT_LEVEL });

  assert.equal(gszLv2.hitsAllies, false);
  assert.equal(gszLv2.appliesWhiteHorseCharge, true);
  assert.equal(gszLv2.blocksCounter, false);
  assert.equal(gszLv2.deadSoldierHeal, 0);

  assert.equal(gszMax.hitsAllies, false);
  assert.equal(gszMax.appliesWhiteHorseCharge, true);
  assert.ok(gszMax.volleyCount > gszLv2.volleyCount);
  assert.equal(gszMax.blocksCounter, true);
  assert.ok(gszMax.deadSoldierHeal > 0);
});

test('협동 requires 2+ adjacent active melee allies surrounding the enemy target', () => {
  const enemy = makeBattleUnitFixture('lubu', 'CRANE', 'ENEMY', 3, 3);
  const ally1 = makeBattleUnitFixture('guanyu', 'CRANE', 'ALLY', 3, 2);
  const ally2 = makeBattleUnitFixture('zhangfei', 'CRANE', 'ALLY', 4, 3);
  const stunnedAlly = {
    ...makeBattleUnitFixture('zhaoyun', 'CRANE', 'ALLY', 2, 3),
    statuses: [{ type: 'STUN' as const, turns: 1 }],
  };
  const distantAlly = makeBattleUnitFixture('liubei', 'CRANE', 'ALLY', 0, 0);

  assert.equal(getCoopSurroundingAllies(enemy, [enemy, ally1, stunnedAlly, distantAlly]).length, 1);
  const activeTwo = getCoopSurroundingAllies(enemy, [enemy, ally1, ally2, stunnedAlly, distantAlly]);
  assert.equal(activeTwo.length, 2);
  assert.deepEqual(
    activeTwo.map((u) => u.heroId).sort(),
    ['guanyu', 'zhangfei']
  );
});

test('심공 guarantees fixed minimum heal even vs low-HP targets and scales wounded soldier absorption with 친화력', () => {
  const lowAff = computeMindAbsorbOutcome({
    casterMag: 120,
    skillLv: 2,
    targetHp: 5,
    casterMaxHp: 600,
    casterHp: 200,
    affection: 0,
  });
  assert.ok(lowAff.fixedMinHeal > 0);
  assert.ok(lowAff.totalHeal >= lowAff.fixedMinHeal);

  const zeroAffNormal = computeMindAbsorbOutcome({
    casterMag: 120,
    skillLv: 2,
    targetHp: 450,
    casterMaxHp: 600,
    casterHp: 200,
    affection: 0,
  });
  const maxAffNormal = computeMindAbsorbOutcome({
    casterMag: 120,
    skillLv: 2,
    targetHp: 450,
    casterMaxHp: 600,
    casterHp: 200,
    affection: 100,
  });

  assert.ok(maxAffNormal.absorbedWounded > zeroAffNormal.absorbedWounded);
  assert.ok(maxAffNormal.totalHeal > zeroAffNormal.totalHeal);
  assert.ok(maxAffNormal.actualHeal > zeroAffNormal.actualHeal);
});

test('historical attribute rebalance, class/tier stat caps, and 10,000-EXP book training work properly', () => {
  // Lu Bu historical profile: high str/agi, very low int (4, 0 growth) & capped affection (45)
  assert.equal(HERO_TEMPLATES.lubu.baseStats.int, 4);
  assert.equal(HERO_TEMPLATES.lubu.growthPerLevel.int, 0);
  assert.equal(getHeroAffectionCap('lubu'), 45);
  assert.equal(getHeroAffectionCap('liubei'), 100);

  // Higher promotion tier opens higher attribute caps
  const capC = getHeroAttributeCaps('zhaoyun', HERO_TEMPLATES.zhaoyun.defaultClass, 0);
  const capS2 = getHeroAttributeCaps('zhaoyun', HERO_TEMPLATES.zhaoyun.defaultClass, 5);
  assert.ok(capS2.str > capC.str);
  assert.ok(capS2.agi > capC.agi);

  // Book EXP training: 9000 -> no stat gain yet, +1500 -> consumes 10,000 EXP for +1/+2 gain
  const baseHero = makeHeroFixture('lyujun', 2);
  const res1 = applyBookExpGain(baseHero, 9000, HERO_TEMPLATES.lyujun.defaultClass, () => 0.1);
  assert.equal(res1.gains.length, 0);
  assert.equal(res1.nextHero.bookExp, 9000);

  const res2 = applyBookExpGain(res1.nextHero, 1500, HERO_TEMPLATES.lyujun.defaultClass, () => 0.1);
  assert.equal(res2.gains.length, 1);
  assert.equal(res2.nextHero.bookExp, 10500 - BOOK_EXP_PER_GAIN);
  assert.ok(res2.gains[0].amount === 1 || res2.gains[0].amount === 2);

  // New family & tutor synergies activate for lyujun & lyulin
  const famSyn = getSquadSynergySummary(['lubu', 'diaochan', 'lyujun']).map((s) => s.id);
  assert.ok(famSyn.includes('syn_peaceful_lubu_family'));

  const tutorSyn = getSquadSynergySummary(['lyujun', 'zhugeliang']).map((s) => s.id);
  assert.ok(tutorSyn.includes('syn_sage_sovereign_disciples'));
});

test('universal 명장등급 and 20-feature cap (<=10 base cap, 20 unlocked only at S★★ + 명장 V) work for all heroes', () => {
  assert.equal(MASTER_FEATURES.length, 20);
  assert.equal(MASTER_MAX_GRADE, 5);
  assert.equal(BASE_MASTER_FEATURE_CAP, 10);
  assert.equal(MAX_MASTER_FEATURE_CAP, 20);

  // Cap remains strictly <= 10 whenever promotionTier < 5 OR masterGrade < 5
  assert.equal(getHeroMasterFeatureCap(0, 0), 2);
  assert.equal(getHeroMasterFeatureCap(3, 3), 8);
  assert.equal(getHeroMasterFeatureCap(4, 5), 10);
  assert.equal(getHeroMasterFeatureCap(5, 4), 10);
  assert.equal(getHeroMasterFeatureCap(5, 5), 20);

  // Any hero (e.g. caocao) benefits from masterGrade & unlockedMasterFeatureIds
  const caocaoBase = makeHeroFixture('caocao', 0);
  const caocaoUpgraded: HeroInstance = {
    ...caocaoBase,
    promotionTier: 5,
    masterGrade: 5,
    unlockedMasterFeatureIds: MASTER_FEATURES.slice(0, 12).map((f) => f.id),
  };
  assert.equal(getHeroMasterGrade(caocaoUpgraded), 5);
  assert.ok(getHeroMasterTierDef('caocao', 5).title.includes('명장 Ⅴ'));

  const baseRes = calculateHeroCoreAndDerived(caocaoBase, [], DEFAULT_BUILDINGS);
  const upgRes = calculateHeroCoreAndDerived(caocaoUpgraded, [], DEFAULT_BUILDINGS);
  assert.ok(upgRes.core.str > baseRes.core.str);
  assert.ok(upgRes.derived.atk > baseRes.derived.atk);
  assert.ok(upgRes.derived.critCap > baseRes.derived.critCap);

  // Feature cap enforcement prevents unlocking an 11th feature without S★★ + 명장Ⅴ
  const almostMaxed: HeroInstance = {
    ...makeHeroFixture('guanyu', 0),
    promotionTier: 4,
    masterGrade: 5,
    unlockedMasterFeatureIds: MASTER_FEATURES.slice(0, 10).map((f) => f.id),
  };
  const eleventhFeature = MASTER_FEATURES[10];
  assert.equal(canUnlockMasterFeature(almostMaxed, eleventhFeature).ok, false);

  const trueMaxed: HeroInstance = {
    ...almostMaxed,
    promotionTier: 5,
    masterGrade: 5,
  };
  assert.equal(canUnlockMasterFeature(trueMaxed, eleventhFeature).ok, true);
});

test('scaleMissionToDifficulty scales rewards/enemies across difficulties 1..5 including 폐업', () => {
  const missions = generateSandboxMissions(3, 1);
  const baseMission = missions.find((m) => m.difficulty === 1)!;
  const scaled1 = scaleMissionToDifficulty(baseMission, 1);
  const scaled5 = scaleMissionToDifficulty(baseMission, 5);

  assert.equal(scaled1.difficulty, 1);
  assert.equal(scaled5.difficulty, 5);
  assert.ok(scaled5.rewardsPreview.gold > scaled1.rewardsPreview.gold);
  assert.ok(scaled5.rewardsPreview.exp > scaled1.rewardsPreview.exp);
  assert.ok(scaled5.enemies[0].level > scaled1.enemies[0].level);
  assert.equal(MILITARY_BOOK_GRADE_BY_DIFFICULTY[5], 'LEGEND');
});

test('rollSkillGachaPulls learns new skills, levels duplicates up to Lv.5, and converts maxed duplicates', () => {
  const hero = makeHeroFixture('sunquan', 0);
  const single = rollSkillGachaPulls({ count: 1, hero, rng: () => 0.1 });
  assert.equal(single.results.length, 1);
  assert.equal(single.results[0].outcome, 'NEW');
  assert.ok(single.nextHero.learnedSkillIds.includes(single.results[0].skillId));

  // Deterministic 10-pull awards 10 results and respects pity/high grade
  const ten = rollSkillGachaPulls({ count: 10, hero: single.nextHero, rng: () => 0.25 });
  assert.equal(ten.results.length, 10);

  // Repeated pulls eventually convert maxed active skills into stones/gold
  let progHero = ten.nextHero;
  let sawConverted = false;
  for (let i = 0; i < 6; i++) {
    const batch = rollSkillGachaPulls({ count: 10, hero: progHero, rng: () => 0.05 });
    progHero = batch.nextHero;
    if (batch.results.some((r) => r.outcome === 'CONVERTED')) {
      sawConverted = true;
      assert.ok(batch.totalBonusStones > 0 || batch.totalBonusGold > 0);
      break;
    }
  }
  assert.equal(sawConverted, true);
});




