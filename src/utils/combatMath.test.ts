import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COLLECTIONS,
  ENEMY_TEMPLATES,
  FORMATIONS,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MASTER_ELIGIBLE_HERO_IDS,
  MASTER_FEATURES,
  SKILLS,
  TROOP_CLASSES,
  createInitialBonds,
  generateSandboxMissions,
  getDecisiveSkillDialogue,
  isMasterEligibleHero,
  makePairKey,
  scaleMissionToDifficulty,
} from '../data/gameData';
import {
  BattleUnit,
  BondState,
  BuildingId,
  FormationId,
  HeroInstance,
  HeroPromotionTier,
  TerrainType,
} from '../types/game';
import {
  BASE_MASTER_FEATURE_CAP,
  BOOK_EXP_PER_GAIN,
  MASTER_MAX_GRADE,
  MAX_EQUIPPED_SKILLS,
  MAX_MASTER_FEATURE_CAP,
  MAX_VARIANT_LEVEL,
  MILITARY_BOOK_GRADE_BY_DIFFICULTY,
  ZHAOYUN_MASTER_MAX_GRADE,
  ZHAOYUN_MASTER_TIERS,
  applyBookExpGain,
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  canPromoteHeroMasterTier,
  canUnlockMasterFeature,
  computeBarrageProfile,
  computeGeukdaecheonDirectStrikes,
  computeHealingSkillAmount,
  computeMindAbsorbOutcome,
  computeWhiteHorseChainThrustCount,
  computeWhiteHorseEnemyScale,
  getAdjacentBondedAllies,
  getBarrierRangedDefense,
  getBattleCoopForecast,
  getCastleGlobalBuffs,
  getCoopSurroundingAllies,
  getDiamondDefenseProfile,
  getEnemyRoleCalibration,
  getFormationGradeDef,
  getFormationMatchup,
  getFormationRowBonus,
  getGeukdaecheonMaxReactionRange,
  getUnitTerrainModifiers,
  getGeukdaecheonReactionSpec,
  getHeroAffectionCap,
  getHeroAttributeCaps,
  getHeroMasterFeatureCap,
  getHeroMasterGrade,
  getHeroMasterTierDef,
  getHeroRivalSynergies,
  getMilitaryBookDropCount,
  getNextHeroMasterTier,
  getNextZhaoyunMasterTier,
  MAX_SKILL_LEVEL,
  SKILL_FRAGMENTS_PER_RANDOM_BOOK,
  applyStoredSkillBookToHero,
  canHeroUseExclusiveItem,
  canHeroUseExclusiveTroopClass,
  convertFragmentsToRandomSkillBook,
  dismantleAllNonLegendSkillBooks,
  dismantleStoredSkillBook,
  getAllEnemyThreatTiles,
  getReachableTiles,
  getSkillGrade,
  getSkillGradeBadgeLabel,
  getSquadSynergySummary,
  getUnitThreatEnvelope,
  getYeonjuArrowCount,
  getZhaoyunMasterTierDef,
  isEnemyAdjacentToTroopAlly,
  isInsightStratagemImmune,
  isRangedIncomingAttack,
  isStatusImmune,
  isWhiteHorseSealUnit,
  isZhaoyunAwakened,
  makeSkillBookKey,
  previewAttackDamage,
  rollSkillGachaPulls,
  rollSkillGachaToWarehouse,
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
  book_hall: 0,
  war_shrine: 0,
};

function makeHeroFixture(id: string, tier: HeroPromotionTier = 0): HeroInstance {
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

test('every hero in 37-hero HERO_TEMPLATES has 1 designated primary rival and activates passive stats even when off-field', () => {
  const heroIds = Object.keys(HERO_TEMPLATES);
  assert.equal(heroIds.length, 37);

  // Confirm all newly added generals, fictional sons & 5 popular female heroes exist
  for (const reqId of [
    'machao',
    'zhanghe',
    'zhangxingcai',
    'guanyinping',
    'sunquan',
    'zhangliao',
    'lyujun',
    'lyulin',
    'daqiao',
    'zhenji',
    'wangyuanji',
    'huangyueying',
    'lvlingqi',
  ]) {
    assert.ok(HERO_TEMPLATES[reqId], `Expected hero ${reqId} in HERO_TEMPLATES`);
    assert.ok(HERO_TEMPLATES[reqId].portraitUrl.startsWith('/src/assets/images/'), `${reqId} must use refined local portrait image`);
  }
  assert.equal(HERO_TEMPLATES.gongsunzan.portraitUrl.includes('/assets/aistudio/'), false, 'gongsunzan portrait must no longer use mobile UI screenshot');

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

test('generateSandboxMissions outputs 24 missions across 4 battlefield categories including Hunting Grounds, 폐업, and 악몽', () => {
  const missions = generateSandboxMissions(3, 1);
  assert.equal(missions.length, 24);

  for (const cat of ['STANDARD', 'HERO_PATH', 'PEOPLES_REBELLION', 'HUNTING_GROUND'] as const) {
    const byCat = missions.filter((m) => m.category === cat);
    assert.equal(byCat.length, 6, `${cat} must contain 6 difficulty tiers`);
    const tier5 = byCat.find((m) => m.difficulty === 5);
    assert.ok(tier5?.title.includes('폐업'), `${cat} difficulty 5 must include 폐업 battlefield`);
    const nightmare = byCat.find((m) => m.difficulty >= 6);
    assert.ok(nightmare?.title.includes('악몽'), `${cat} must include an 악몽 battlefield`);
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

test('명장등급 and 20-feature cap apply to the 8 designated master heroes while excluding others', () => {
  assert.deepEqual(
    [...MASTER_ELIGIBLE_HERO_IDS],
    ['zhaoyun', 'lubu', 'gongsunzan', 'guanyu', 'zhugeliang', 'caocao', 'zhouyu', 'sunshangxiang']
  );
  for (const id of MASTER_ELIGIBLE_HERO_IDS) {
    assert.equal(isMasterEligibleHero(id), true);
  }
  assert.equal(isMasterEligibleHero('liubei'), false);
  assert.equal(isMasterEligibleHero('luxun'), false);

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

  // Non-eligible hero (e.g. liubei) does NOT receive masterGrade boosts or unlock features
  const liubeiBase = makeHeroFixture('liubei', 0);
  const liubeiUpgraded: HeroInstance = {
    ...liubeiBase,
    promotionTier: 5,
    masterGrade: 5,
    unlockedMasterFeatureIds: MASTER_FEATURES.slice(0, 12).map((f) => f.id),
  };
  assert.equal(getHeroMasterGrade(liubeiUpgraded), 0);
  assert.equal(canUnlockMasterFeature(liubeiUpgraded, MASTER_FEATURES[0]).ok, false);

  const liubeiBaseMaxTier = { ...liubeiBase, promotionTier: 5 as const };
  const liubeiMaxBaseRes = calculateHeroCoreAndDerived(liubeiBaseMaxTier, [], DEFAULT_BUILDINGS);
  const liubeiMaxFlaggedRes = calculateHeroCoreAndDerived(liubeiUpgraded, [], DEFAULT_BUILDINGS);
  assert.deepEqual(liubeiMaxFlaggedRes.core, liubeiMaxBaseRes.core);
  assert.deepEqual(liubeiMaxFlaggedRes.derived, liubeiMaxBaseRes.derived);

  // Newly added & original eligible heroes benefit from masterGrade & unlockedMasterFeatureIds
  for (const eligibleId of ['lubu', 'gongsunzan', 'guanyu', 'zhugeliang', 'caocao', 'zhouyu', 'sunshangxiang'] as const) {
    const base = makeHeroFixture(eligibleId, 5);
    const upgraded: HeroInstance = {
      ...base,
      masterGrade: 5,
      unlockedMasterFeatureIds: MASTER_FEATURES.slice(0, 12).map((f) => f.id),
    };
    assert.equal(getHeroMasterGrade(upgraded), 5);
    assert.ok(getHeroMasterTierDef(eligibleId, 5).title.includes('명장 Ⅴ'));
    const baseRes = calculateHeroCoreAndDerived(base, [], DEFAULT_BUILDINGS);
    const upgRes = calculateHeroCoreAndDerived(upgraded, [], DEFAULT_BUILDINGS);
    assert.ok(upgRes.core.str > baseRes.core.str);
    assert.ok(upgRes.derived.atk > baseRes.derived.atk || upgRes.derived.mag > baseRes.derived.mag);
    assert.ok(upgRes.derived.critCap > baseRes.derived.critCap);
  }

  // Feature cap enforcement prevents unlocking an 11th feature without S★★ + 명장Ⅴ
  const almostMaxed: HeroInstance = {
    ...makeHeroFixture('lubu', 0),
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

test('scaleMissionToDifficulty scales rewards/enemies across difficulties 1..5 while keeping battle EXP at 0', () => {
  const missions = generateSandboxMissions(3, 1);
  const baseMission = missions.find((m) => m.difficulty === 1)!;
  const scaled1 = scaleMissionToDifficulty(baseMission, 1);
  const scaled5 = scaleMissionToDifficulty(baseMission, 5);

  assert.equal(scaled1.difficulty, 1);
  assert.equal(scaled5.difficulty, 5);
  assert.ok(scaled5.rewardsPreview.gold > scaled1.rewardsPreview.gold);
  assert.equal(scaled1.rewardsPreview.exp, 0);
  assert.equal(scaled5.rewardsPreview.exp, 0);
  assert.ok(scaled5.enemies[0].level > scaled1.enemies[0].level);
  assert.equal(MILITARY_BOOK_GRADE_BY_DIFFICULTY[5], 'LEGEND');
});

test('skill gacha stores books in warehouse, upgrades C->S->전설 Lv.1..5 on duplicates, blocks LEGEND dismantle, and converts 10 fragments randomly', () => {
  assert.equal(MAX_EQUIPPED_SKILLS, 6);
  assert.equal(MAX_SKILL_LEVEL, 9);
  assert.equal(getSkillGrade(1), 'C');
  assert.equal(getSkillGrade(4), 'S');
  assert.equal(getSkillGrade(5), '전설 Lv.1');
  assert.equal(getSkillGrade(9), '전설 Lv.5');
  assert.equal(getSkillGradeBadgeLabel(5), '전설 Lv.1');

  // 1. Gacha stores into warehouse instead of binding to a single hero
  const gacha = rollSkillGachaToWarehouse({
    count: 10,
    storedSkillBooks: {},
    rng: () => 0.25,
  });
  assert.equal(gacha.results.length, 10);
  assert.ok(gacha.results.every((r) => r.outcome === 'STORED'));
  const totalStored = Object.values(gacha.nextStoredSkillBooks).reduce((a, b) => a + b, 0);
  assert.equal(totalStored, 10);

  // 2. Learning and duplicate grade-up through 전설 Lv.1 -> 전설 Lv.5
  let sunquan = makeHeroFixture('sunquan', 0);
  const kC = makeSkillBookKey('tac_armor_pierce', 'C');
  const kS = makeSkillBookKey('tac_armor_pierce', 'S');
  const kLeg = makeSkillBookKey('tac_armor_pierce', 'LEGEND');
  let bag: Record<string, number> = { [kC]: 6, [kS]: 1, [kLeg]: 2 };

  const learnRes = applyStoredSkillBookToHero({
    hero: sunquan,
    skillId: 'tac_armor_pierce',
    bookGrade: 'C',
    storedSkillBooks: bag,
  });
  assert.equal(learnRes.ok, true);
  assert.equal(learnRes.outcome, 'NEW');
  assert.equal(learnRes.newLevel, 1);
  sunquan = learnRes.nextHero;
  bag = learnRes.nextStoredSkillBooks;

  // Duplicate S book jumps to S (Lv.4)
  const upToS = applyStoredSkillBookToHero({
    hero: sunquan,
    skillId: 'tac_armor_pierce',
    bookGrade: 'S',
    storedSkillBooks: bag,
  });
  assert.equal(upToS.ok, true);
  assert.equal(upToS.outcome, 'LEVEL_UP');
  assert.equal(upToS.newLevel, 4);
  sunquan = upToS.nextHero;
  bag = upToS.nextStoredSkillBooks;

  // Duplicate C book promotes S (4) -> 전설 Lv.1 (5) -> ... -> 전설 Lv.5 (9)
  for (let expectedLv = 5; expectedLv <= 9; expectedLv++) {
    const step = applyStoredSkillBookToHero({
      hero: sunquan,
      skillId: 'tac_armor_pierce',
      bookGrade: 'C',
      storedSkillBooks: bag,
    });
    assert.equal(step.ok, true);
    assert.equal(step.newLevel, expectedLv);
    sunquan = step.nextHero;
    bag = step.nextStoredSkillBooks;
  }

  // Maxed out at 전설 Lv.5 (9) refuses further book waste
  const maxedStep = applyStoredSkillBookToHero({
    hero: sunquan,
    skillId: 'tac_armor_pierce',
    bookGrade: 'LEGEND',
    storedSkillBooks: bag,
  });
  assert.equal(maxedStep.ok, false);

  // 3. Dismantle below LEGEND yields fragments, LEGEND cannot be dismantled
  const legendBlocked = dismantleStoredSkillBook({
    storedSkillBooks: bag,
    skillId: 'tac_armor_pierce',
    grade: 'LEGEND',
  });
  assert.equal(legendBlocked.ok, false);

  const bagWithBooks: Record<string, number> = {
    [makeSkillBookKey('tac_ambush_trap', 'S')]: 2, // 5 each = 10
    [makeSkillBookKey('tac_boss_breaker', 'LEGEND')]: 1,
  };
  const bulk = dismantleAllNonLegendSkillBooks(bagWithBooks);
  assert.equal(bulk.dismantledCount, 2);
  assert.equal(bulk.fragmentsGained, 10);
  assert.equal(bulk.nextStoredSkillBooks[makeSkillBookKey('tac_boss_breaker', 'LEGEND')], 1);

  // 4. 10 fragments convert into 1 random skill book
  const convFail = convertFragmentsToRandomSkillBook({
    fragments: SKILL_FRAGMENTS_PER_RANDOM_BOOK - 1,
    storedSkillBooks: bulk.nextStoredSkillBooks,
  });
  assert.equal(convFail.ok, false);

  const convOk = convertFragmentsToRandomSkillBook({
    fragments: bulk.fragmentsGained,
    storedSkillBooks: bulk.nextStoredSkillBooks,
    rng: () => 0.15,
  });
  assert.equal(convOk.ok, true);
  assert.equal(convOk.fragmentsLeft, 0);
  assert.ok(convOk.skillId && convOk.bookKey);
  assert.equal(convOk.nextStoredSkillBooks[convOk.bookKey!], 1);

  // Legacy wrapper still works cleanly for unit simulation
  const legacySingle = rollSkillGachaPulls({ count: 1, hero: makeHeroFixture('zhangfei', 0), rng: () => 0.1 });
  assert.equal(legacySingle.results.length, 1);
});

test('formation grade system maps levels 1..5 to grades C -> B -> A -> S -> SS', () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5].map((lv) => getFormationGradeDef(lv).grade),
    ['C', 'B', 'A', 'S', 'SS']
  );
  assert.ok(getFormationRowBonus('CRANE', 'FRONT', 5).defMult > getFormationRowBonus('CRANE', 'FRONT', 1).defMult);
  assert.ok(getFormationRowBonus('CRANE', 'BACK', 5).atkMult > getFormationRowBonus('CRANE', 'BACK', 1).atkMult);
});

test('백마 철현인장 is LEGENDARY and 극대천 scales strikes and ally melee/ranged reactions properly', () => {
  assert.equal(ITEM_TEMPLATES.trp_white_horse?.rarity, 'LEGENDARY');
  assert.equal(ITEM_TEMPLATES.rel_geukdaecheon?.rarity, 'LEGENDARY');
  assert.equal(ITEM_TEMPLATES.rel_geukdaecheon?.slot, 'RELIC');

  const normalWearer: BattleUnit = {
    ...makeBattleUnitFixture('caocao', 'CRANE', 'ALLY', 2, 3),
    equippedRelicTemplateId: 'rel_geukdaecheon',
    equippedTemplateIds: ['rel_geukdaecheon'],
    classVariantLevel: 10,
  };
  assert.equal(computeGeukdaecheonDirectStrikes(normalWearer).totalStrikes, 2);

  const insightWearer: BattleUnit = {
    ...normalWearer,
    equippedSkillIds: ['tac_insight'],
  };
  assert.equal(computeGeukdaecheonDirectStrikes(insightWearer).totalStrikes, 3);

  const zhaoyunLv9: BattleUnit = {
    ...makeBattleUnitFixture('zhaoyun', 'CRANE', 'ALLY', 2, 3),
    equippedRelicTemplateId: 'rel_geukdaecheon',
    equippedTemplateIds: ['rel_geukdaecheon'],
    classVariantLevel: 9,
  };
  assert.equal(computeGeukdaecheonDirectStrikes(zhaoyunLv9).totalStrikes, 2);

  const zhaoyunLv10: BattleUnit = {
    ...zhaoyunLv9,
    classVariantLevel: 10,
  };
  const zyMaxRes = computeGeukdaecheonDirectStrikes(zhaoyunLv10);
  assert.equal(zyMaxRes.zhaoyunTroopMaxBonus, true);
  assert.equal(zyMaxRes.totalStrikes, 5);

  // Ally melee/ranged reaction strikes only trigger when enemy is adjacent to a troop-equipped ally AND wearer is within reaction range
  const actorMelee = makeBattleUnitFixture('guanyu', 'CRANE', 'ALLY', 3, 2);
  const actorArcher: BattleUnit = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 0, 0),
    troopClass: 'archer',
  };
  const enemyAdj = makeBattleUnitFixture('lubu', 'CRANE', 'ENEMY', 3, 3);
  const enemyFar = makeBattleUnitFixture('dongzhuo', 'CRANE', 'ENEMY', 6, 6);

  assert.equal(isEnemyAdjacentToTroopAlly(enemyAdj, [actorMelee, actorArcher, zhaoyunLv10, enemyAdj]), true);
  assert.equal(isEnemyAdjacentToTroopAlly(enemyFar, [actorMelee, actorArcher, zhaoyunLv10, enemyFar]), false);

  const meleeReact = getGeukdaecheonReactionSpec({
    wearer: normalWearer,
    actor: actorMelee,
    target: enemyAdj,
    allUnits: [normalWearer, actorMelee, enemyAdj],
    isRangedAllyAttack: false,
  });
  assert.equal(meleeReact.canTrigger, true);
  assert.equal(meleeReact.triggerChance, 1);
  assert.equal(meleeReact.strikeCount, 1);

  // Range bug fix: melee wearer >= 2 tiles away (or zhaoyun with white_horse >= 3 tiles away) MUST NOT react across 4+ tiles
  const farMeleeWearer: BattleUnit = { ...normalWearer, x: 0, y: 0 };
  assert.equal(getGeukdaecheonMaxReactionRange(farMeleeWearer), 1);
  assert.equal(
    getGeukdaecheonReactionSpec({
      wearer: farMeleeWearer,
      actor: actorMelee,
      target: enemyAdj,
      allUnits: [farMeleeWearer, actorMelee, enemyAdj],
      isRangedAllyAttack: false,
    }).canTrigger,
    false
  );

  const zhaoyunWhiteHorseFar: BattleUnit = {
    ...zhaoyunLv10,
    troopClass: 'white_horse',
    x: 0,
    y: 2, // Manhattan dist to (3,3) = 4 tiles
  };
  assert.equal(getGeukdaecheonMaxReactionRange(zhaoyunWhiteHorseFar), 2);
  assert.equal(
    getGeukdaecheonReactionSpec({
      wearer: zhaoyunWhiteHorseFar,
      actor: actorMelee,
      target: enemyAdj,
      allUnits: [zhaoyunWhiteHorseFar, actorMelee, enemyAdj],
      isRangedAllyAttack: false,
    }).canTrigger,
    false
  );

  const rangedBlockedNormal = getGeukdaecheonReactionSpec({
    wearer: { ...normalWearer, classVariantLevel: 5 },
    actor: actorArcher,
    target: enemyAdj,
    allUnits: [normalWearer, actorMelee, actorArcher, enemyAdj],
    isRangedAllyAttack: true,
  });
  assert.equal(rangedBlockedNormal.canTrigger, false);

  const rangedZhaoyun = getGeukdaecheonReactionSpec({
    wearer: zhaoyunLv9,
    actor: actorArcher,
    target: enemyAdj,
    allUnits: [zhaoyunLv9, actorMelee, actorArcher, enemyAdj],
    isRangedAllyAttack: true,
  });
  assert.equal(rangedZhaoyun.canTrigger, true);
  assert.equal(rangedZhaoyun.triggerChance, 0.6);

  const rangedSpecialInsightMax = getGeukdaecheonReactionSpec({
    wearer: insightWearer,
    actor: actorArcher,
    target: enemyAdj,
    allUnits: [insightWearer, actorMelee, actorArcher, enemyAdj],
    isRangedAllyAttack: true,
  });
  assert.equal(rangedSpecialInsightMax.canTrigger, true);
  assert.equal(rangedSpecialInsightMax.triggerChance, 0.6);
  assert.equal(rangedSpecialInsightMax.strikeCount, 2);

  const rangedNoAdjAlly = getGeukdaecheonReactionSpec({
    wearer: zhaoyunLv10,
    actor: actorArcher,
    target: enemyFar,
    allUnits: [zhaoyunLv10, actorArcher, enemyFar],
    isRangedAllyAttack: true,
  });
  assert.equal(rangedNoAdjAlly.canTrigger, false);
});

test('new 5 tactical skills (명성, 통찰, 금강, 방어벽, 치유) resolve rules accurately', () => {
  for (const sid of ['tac_fame', 'tac_insight', 'tac_diamond', 'tac_barrier', 'tac_healing']) {
    assert.ok(SKILLS[sid], `Expected skill ${sid} in SKILLS`);
  }

  // 통찰: immune to negative statuses and non-FIRE stratagems, vulnerable to FIRE stratagems
  const insightUnit: BattleUnit = {
    ...makeBattleUnitFixture('zhugeliang', 'CRANE', 'ALLY', 2, 2),
    equippedSkillIds: ['tac_insight'],
  };
  assert.equal(isStatusImmune(insightUnit, 'STUN'), true);
  assert.equal(isStatusImmune(insightUnit, 'MORALE_DOWN'), true);
  assert.equal(isInsightStratagemImmune(insightUnit, { type: 'STRATAGEM', element: 'WATER' }), true);
  assert.equal(isInsightStratagemImmune(insightUnit, { type: 'STRATAGEM', element: 'FIRE' }), false);
  assert.equal(isInsightStratagemImmune(insightUnit, { type: 'PHYSICAL', element: 'METAL' }), false);

  // 금강: boosts DEF and crit-block rate when healthy, nullified when afflicted by negative status
  const diamondClean: BattleUnit = {
    ...makeBattleUnitFixture('zhangfei', 'SQUARE', 'ALLY', 2, 2),
    equippedSkillIds: ['tac_diamond'],
    skillLevels: { tac_diamond: 3 },
  };
  const diamondProfile = getDiamondDefenseProfile(diamondClean);
  assert.equal(diamondProfile.active, true);
  assert.ok(diamondProfile.defBonusRatio > 0);
  assert.ok(diamondProfile.critBlockRate >= 50);

  const diamondDebuffed: BattleUnit = {
    ...diamondClean,
    statuses: [{ type: 'MORALE_DOWN', turns: 2 }],
  };
  const diamondNullified = getDiamondDefenseProfile(diamondDebuffed);
  assert.equal(diamondNullified.active, false);
  assert.equal(diamondNullified.nullifiedByStatus, true);
  assert.equal(diamondNullified.critBlockRate, 0);

  // 방어벽: boosts ranged defense vs ranged attacks only
  const archerAttacker: BattleUnit = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ENEMY', 0, 2),
    troopClass: 'archer',
  };
  const barrierTarget: BattleUnit = {
    ...makeBattleUnitFixture('zhangfei', 'SQUARE', 'ALLY', 2, 2),
    equippedSkillIds: ['tac_barrier'],
    skillLevels: { tac_barrier: 3 },
  };
  const isRanged = isRangedIncomingAttack(archerAttacker, barrierTarget);
  assert.equal(isRanged, true);
  const barrierRes = getBarrierRangedDefense(barrierTarget, isRanged);
  assert.equal(barrierRes.active, true);
  assert.ok(barrierRes.defMult > 1.2);
  assert.ok(barrierRes.dmgTakenMult < 0.8);
  assert.equal(getBarrierRangedDefense(barrierTarget, false).active, false);

  // 치유: scales wounded soldier recovery with affection and can restore up to full HP
  const healerLowAff: BattleUnit = {
    ...makeBattleUnitFixture('liubei', 'CRANE', 'ALLY', 2, 2),
    affection: 10,
    skillLevels: { tac_healing: 3 },
  };
  const healerHighAff: BattleUnit = {
    ...healerLowAff,
    affection: 100,
  };
  const woundedAlly: BattleUnit = {
    ...makeBattleUnitFixture('guanyu', 'CRANE', 'ALLY', 2, 3),
    hp: 200,
  };
  const healLow = computeHealingSkillAmount({ caster: healerLowAff, target: woundedAlly });
  const healHigh = computeHealingSkillAmount({ caster: healerHighAff, target: woundedAlly });
  assert.ok(healHigh > healLow);
  assert.ok(woundedAlly.hp + healHigh <= woundedAlly.stats.maxHp);
});

test('Nightmare difficulties 6..10, Hunting Grounds, Citadel buildings/edicts, and promotionTier master gating scale cleanly', () => {
  const enemyD1 = calculateEnemyDerived('lubu_boss', 'cavalry', 5, true, 1);
  const enemyD5 = calculateEnemyDerived('lubu_boss', 'cavalry', 14, true, 5);
  const enemyD6 = calculateEnemyDerived('lubu_boss', 'cavalry', 18, true, 6);
  const enemyD10 = calculateEnemyDerived('lubu_boss', 'cavalry', 30, true, 10);

  assert.ok(enemyD5.maxHp > enemyD1.maxHp * 2.5);
  assert.ok(enemyD6.maxHp > enemyD5.maxHp);
  assert.ok(enemyD10.maxHp > enemyD6.maxHp * 1.5);
  assert.ok(enemyD10.atk > enemyD5.atk * 1.5);
  assert.ok(enemyD10.def > enemyD5.def * 1.5);

  const missions = generateSandboxMissions(5, 1);
  const hunt = missions.find((m) => m.category === 'HUNTING_GROUND')!;
  const huntNightmare5 = missions.find((m) => m.category === 'HUNTING_GROUND' && m.difficulty === 10)!;
  assert.ok(huntNightmare5.title.includes('악몽Ⅴ'));
  const scaled10 = scaleMissionToDifficulty(hunt, 10);
  assert.equal(scaled10.difficulty, 10);
  assert.equal(scaled10.enemies.length, 8);
  assert.ok(scaled10.rewardsPreview.gold > hunt.rewardsPreview.gold * 3);
  assert.equal(MILITARY_BOOK_GRADE_BY_DIFFICULTY[10], 'LEGEND');
  assert.ok(getMilitaryBookDropCount(10, 'HUNTING_GROUND', 20) >= 6);

  // Citadel new buildings grant crit, skillDmgPct, lootBonusPct, and dailyBooks
  const buffs = getCastleGlobalBuffs({
    ...DEFAULT_BUILDINGS,
    book_hall: 4,
    war_shrine: 3,
  });
  assert.equal(buffs.dailyBooks, 1);
  assert.equal(buffs.critBonus, 4);
  assert.equal(buffs.skillDmgPct, 12);
  assert.equal(buffs.lootBonusPct, 15);

  // Citadel War Edict (WAR_FURY) boosts hero ATK & crit
  const zhaoyun = makeHeroFixture('zhaoyun', 2);
  const plainCalc = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS);
  const edictCalc = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS, {
    activeCitadelEdicts: ['WAR_FURY'],
  });
  assert.ok(edictCalc.derived.atk > plainCalc.derived.atk);
  assert.ok(edictCalc.derived.critRate > plainCalc.derived.critRate);

  // Master tier promotion works at level 1 when promotionTier meets C/B/A/S/S★ gate
  const lv1Hero: HeroInstance = { ...makeHeroFixture('zhaoyun', 3), level: 1 };
  const tier4 = getNextHeroMasterTier('zhaoyun', 3)!;
  assert.equal(canPromoteHeroMasterTier(lv1Hero, tier4), true);
});

test('granular enemy calibration differentiates Tank, Shock, Ranged, Strategist roles and stage doctrines place frontline/backline strategically', () => {
  const tankCal = getEnemyRoleCalibration('en_caoren', 'hamjin', false, 5);
  const shockCal = getEnemyRoleCalibration('en_yanliang', 'cheongnyong_gisa', false, 5);
  const rangedCal = getEnemyRoleCalibration('en_taishici', 'shin_guno', false, 5);
  const stratCal = getEnemyRoleCalibration('en_guojia', 'cheonsa_bokryong', false, 5);

  assert.equal(tankCal.archetype, 'TANK');
  assert.equal(shockCal.archetype, 'SHOCK');
  assert.equal(rangedCal.archetype, 'RANGED');
  assert.equal(stratCal.archetype, 'STRATEGIST');

  assert.ok(tankCal.hpRoleMult > rangedCal.hpRoleMult);
  assert.ok(tankCal.defRoleMult > shockCal.defRoleMult);
  assert.ok(shockCal.offRoleMult > tankCal.offRoleMult);
  assert.ok(stratCal.spBonus > tankCal.spBonus);

  const tankStats = calculateEnemyDerived('en_caoren', 'hamjin', 15, false, 5);
  const rangedStats = calculateEnemyDerived('en_taishici', 'shin_guno', 15, false, 5);
  const ancientBoss = calculateEnemyDerived('en_xiangyu', 'geuksalgeuk', 20, true, 8);
  const tkBoss = calculateEnemyDerived('en_huaxiong', 'peerless_blade', 20, true, 8);
  assert.ok(tankStats.def > rangedStats.def);
  assert.ok(tankStats.maxHp > rangedStats.maxHp);
  assert.ok(rangedStats.critRate > tankStats.critRate);
  assert.ok(ancientBoss.maxHp > tkBoss.maxHp);

  // Stage doctrines & strategic frontline/backline placement
  const missions = generateSandboxMissions(8, 2);
  for (const m of missions) {
    assert.ok(m.tacticalDoctrine && m.tacticalDoctrine.length > 0);
    assert.ok(m.tacticalDoctrineDesc && m.tacticalDoctrineDesc.length > 0);
    const boss = m.enemies.find((e) => e.isBoss);
    assert.ok(boss);
    // Backline-archetype bosses (e.g. strategist/archer) stay in x=7 behind frontline wall
    const bossIsBackline = boss.troopClass === 'archer' || boss.troopClass === 'white_horse' || boss.troopClass === 'shin_guno' || boss.troopClass === 'strategist' || boss.troopClass === 'crouching_sage' || boss.troopClass === 'cheonsa_bokryong';
    if (bossIsBackline) {
      assert.equal(boss.x, 7, `${m.title} backline boss ${boss.name} should deploy at x=7`);
    } else {
      assert.ok(boss.x <= 6, `${m.title} frontline boss ${boss.name} should deploy at x<=6`);
    }
  }

  const nightmareScaled = scaleMissionToDifficulty(missions[0], 9);
  assert.ok(nightmareScaled.tacticalDoctrine?.startsWith('악몽 ·'));
  assert.equal(nightmareScaled.enemies.length, 8);
  const nBoss = nightmareScaled.enemies.find((e) => e.isBoss)!;
  assert.ok(nBoss.equippedSkillIds?.includes('tac_diamond'));
  assert.ok(nBoss.equippedSkillIds?.includes('tac_insight'));
});

test('10 new heroes, 5 popular female heroes, 10 strategic tactical skills, new collections, and Sun Shangxiang exclusive legendary troop class work properly', () => {
  assert.equal(Object.keys(HERO_TEMPLATES).length, 37);
  const newHeroIds = [
    'luxun',
    'lumeng',
    'lusu',
    'zhoutai',
    'xuhuang',
    'xunyu',
    'jiaxu',
    'weiyan',
    'fazheng',
    'xiaoqiao',
    'daqiao',
    'zhenji',
    'wangyuanji',
    'huangyueying',
    'lvlingqi',
  ];
  for (const id of newHeroIds) {
    assert.ok(HERO_TEMPLATES[id], `Expected hero ${id}`);
    assert.ok(HERO_TEMPLATES[id].portraitUrl, `Expected portraitUrl for ${id}`);
    assert.ok(HERO_TEMPLATES[id].portraitUrl.startsWith('/src/assets/images/'), `Expected clean local portraitUrl for ${id}`);
    assert.ok(HERO_PRIMARY_RIVAL[id], `Expected rival for ${id}`);
    assert.ok(SKILLS[HERO_TEMPLATES[id].signatureSkillId], `Expected signature skill for ${id}`);
  }

  const newSkillIds = [
    'tac_purify_array',
    'tac_armor_pierce',
    'tac_flame_brand',
    'tac_frost_snare',
    'tac_iron_aegis',
    'tac_sp_siphon',
    'tac_ambush_trap',
    'tac_blood_reap',
    'tac_boss_breaker',
    'tac_tactical_tempo',
  ];
  for (const sid of newSkillIds) {
    assert.ok(SKILLS[sid], `Expected tactical skill ${sid}`);
  }

  for (const colId of [
    'col_wu_four_admirals',
    'col_wu_guardians_blossom',
    'col_wei_architects',
    'col_shu_hanzhong_conquerors',
    'col_hyohui_legend',
    'col_jiangdong_two_qiaos',
    'col_three_kingdoms_heroines',
  ]) {
    assert.ok(COLLECTIONS.some((c) => c.id === colId), `Expected collection ${colId}`);
  }

  // New squad synergies trigger cleanly
  const wuAdm = getSquadSynergySummary(['zhouyu', 'luxun']).map((s) => s.id);
  assert.ok(wuAdm.includes('syn_wu_four_admirals'));
  const weiArch = getSquadSynergySummary(['xunyu', 'jiaxu']).map((s) => s.id);
  assert.ok(weiArch.includes('syn_wei_architects'));
  assert.ok(getSquadSynergySummary(['daqiao', 'xiaoqiao']).some((s) => s.id === 'syn_two_qiaos'));
  assert.ok(getSquadSynergySummary(['zhugeliang', 'huangyueying']).some((s) => s.id === 'syn_zhuge_yueying'));
  assert.ok(getSquadSynergySummary(['zhenji', 'wangyuanji']).some((s) => s.id === 'syn_wei_ladies'));
  assert.ok(getSquadSynergySummary(['lubu', 'lvlingqi']).some((s) => s.id === 'syn_lubu_lingqi_family'));

  // Sun Shangxiang exclusive legendary troop class & seal
  assert.equal(TROOP_CLASSES.hyohui_archers.exclusiveHeroId, 'sunshangxiang');
  assert.equal(ITEM_TEMPLATES.trp_hyohui_archers.rarity, 'LEGENDARY');
  assert.equal(ITEM_TEMPLATES.trp_hyohui_archers.exclusiveHeroId, 'sunshangxiang');
  assert.equal(canHeroUseExclusiveTroopClass('sunshangxiang', 'hyohui_archers'), true);
  assert.equal(canHeroUseExclusiveTroopClass('huangzhong', 'hyohui_archers'), false);
  assert.equal(canHeroUseExclusiveItem('sunshangxiang', 'trp_hyohui_archers'), true);
  assert.equal(canHeroUseExclusiveItem('zhaoyun', 'trp_hyohui_archers'), false);

  // Guard-piercing tactical skills increase damage against guarding/boss units
  const attacker = makeBattleUnitFixture('weiyan', 'CRANE', 'ALLY', 2, 2);
  const tankBoss: BattleUnit = {
    ...makeBattleUnitFixture('zhangfei', 'SQUARE', 'ENEMY', 2, 3),
    isBoss: true,
    isGuarding: true,
  };
  const normalHit = previewAttackDamage({
    attacker,
    defender: tankBoss,
    allUnits: [attacker, tankBoss],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'FORTRESS',
  });
  const pierceHit = previewAttackDamage({
    attacker,
    defender: tankBoss,
    allUnits: [attacker, tankBoss],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'FORTRESS',
    skill: SKILLS.tac_armor_pierce,
  });
  const bossBreakerHit = previewAttackDamage({
    attacker,
    defender: tankBoss,
    allUnits: [attacker, tankBoss],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'FORTRESS',
    skill: SKILLS.tac_boss_breaker,
  });
  assert.ok(pierceHit.estimatedDamage > normalHit.estimatedDamage);
  assert.ok(bossBreakerHit.estimatedDamage > normalHit.estimatedDamage);
});

test('Sun Shangxiang normal attack does not trigger Zhou Yu assist without tac_assist skill', () => {
  const bonds = createInitialBonds();
  const ssx = makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 1, 2);
  const zhouyu: BattleUnit = {
    ...makeBattleUnitFixture('zhouyu', 'CRANE', 'ALLY', 1, 3),
    stats: {
      ...makeBattleUnitFixture('zhouyu', 'CRANE', 'ALLY', 1, 3).stats,
      attackRange: 2,
    },
  };
  const enemy = makeBattleUnitFixture('zhangfei', 'SQUARE', 'ENEMY', 2, 3);

  // Bond starts at level >= 1 between zhouyu & sunshangxiang, yet neither has tac_assist
  assert.deepEqual(
    getAdjacentBondedAllies(ssx, enemy, [ssx, zhouyu, enemy], bonds),
    [],
    'Bonded hero without tac_assist must never join basic attack'
  );

  const preview = previewAttackDamage({
    attacker: ssx,
    defender: enemy,
    allUnits: [ssx, zhouyu, enemy],
    bonds,
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  });
  assert.equal(preview.assistAllyNames.includes('주유'), false);

  // When Zhou Yu explicitly equips tac_assist, he becomes an eligible assist helper
  const zhouyuWithAssist: BattleUnit = {
    ...zhouyu,
    equippedSkillIds: ['tac_assist'],
  };
  const previewWithAssist = previewAttackDamage({
    attacker: ssx,
    defender: enemy,
    allUnits: [ssx, zhouyuWithAssist, enemy],
    bonds,
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  });
  assert.equal(previewWithAssist.assistAllyNames.includes('주유'), true);
});

test('getDecisiveSkillDialogue returns unique tactical dialogue for signature and awakened skills', () => {
  const zhaoyunSig = getDecisiveSkillDialogue({
    skillId: 'sig_seven_dragons',
    skillName: '칠진칠출',
    heroId: 'zhaoyun',
    heroName: '조운',
  });
  const guanyuAwk = getDecisiveSkillDialogue({
    skillId: 'awk_azure_eclipse',
    skillName: '각성 · 청룡승천 일섬',
    heroId: 'guanyu',
    heroName: '관우',
  });
  const tplFallback = getDecisiveSkillDialogue({
    skillId: 'unknown_skill_id',
    skillName: '신속기동',
    heroId: 'zhaoyun',
    heroName: '조운',
    isEnemy: false,
  });
  const genericFallback = getDecisiveSkillDialogue({
    skillId: 'unknown_skill_id',
    skillName: '신속기동',
    heroId: 'custom_officer',
    heroName: '무명장수',
    isEnemy: false,
  });
  assert.ok(zhaoyunSig.includes('조자룡') || zhaoyunSig.length > 10);
  assert.ok(guanyuAwk.includes('청룡') && guanyuAwk.length > 10);
  assert.notEqual(zhaoyunSig, guanyuAwk);
  assert.ok(tplFallback.length > 5);
  assert.ok(genericFallback.includes('신속기동'));
});

test('getUnitThreatEnvelope & getAllEnemyThreatTiles accurately compute direct/move attack & skill ranges with terrain bonuses', () => {
  const tiles: TerrainType[][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 8 }, () => 'PLAIN' as TerrainType)
  );
  // Put an elevated fortress at (4, 2) for archer +1 range bonus & a river barrier at (5, 1)
  tiles[2][4] = 'FORTRESS';
  tiles[1][5] = 'RIVER';

  const enemyArcher: BattleUnit = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ENEMY', 5, 2),
    troopClass: 'archer',
    sp: 60,
    stats: {
      ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ENEMY', 5, 2).stats,
      moveRange: 2,
      attackRange: 2,
      maxSp: 100,
    },
    equippedSkillIds: ['tac_snipe'],
    skillLevels: { tac_snipe: 2 },
  };
  const allyBlocker: BattleUnit = makeBattleUnitFixture('zhangfei', 'SQUARE', 'ALLY', 3, 2);

  const env = getUnitThreatEnvelope({
    unit: enemyArcher,
    units: [enemyArcher, allyBlocker],
    tiles,
    cols: 8,
    rows: 5,
  });

  // Standing on PLAIN at (5,2), archer basic range is 2 -> hits (3,2), does not reach (2,2) directly
  assert.equal(env.maxBasicRange, 2);
  assert.equal(env.directAttackTiles.has('3,2'), true);
  assert.equal(env.directAttackTiles.has('2,2'), false);
  // tac_snipe has range 3 -> hits (2,2) directly
  assert.equal(env.directSkillTiles.has('2,2'), true);
  assert.equal(env.maxReadySkillRange, 3);

  // Moving onto FORTRESS (4,2) grants archer +1 range (=3 basic range), so (1,2) becomes moveAttackTiles
  assert.equal(env.moveTiles.has('4,2'), true);
  assert.equal(env.moveAttackTiles.has('1,2'), true);
  // Cannot step through or stand on occupied ally tile (3,2)
  assert.equal(env.moveTiles.has('3,2'), false);

  // Stunned enemy cannot move or attack
  const stunnedEnemy: BattleUnit = {
    ...enemyArcher,
    statuses: [{ type: 'STUN', turns: 1 }],
  };
  const stunnedEnv = getUnitThreatEnvelope({
    unit: stunnedEnemy,
    units: [stunnedEnemy, allyBlocker],
    tiles,
    cols: 8,
    rows: 5,
  });
  assert.equal(stunnedEnv.moveTiles.size, 0);
  assert.equal(stunnedEnv.directAttackTiles.size, 0);
  assert.equal(stunnedEnv.moveAttackTiles.size, 0);

  // Combined enemy threat across multiple enemies
  const enemyMelee: BattleUnit = {
    ...makeBattleUnitFixture('lubu', 'ARROW', 'ENEMY', 6, 4),
    troopClass: 'cavalry',
    stats: {
      ...makeBattleUnitFixture('lubu', 'ARROW', 'ENEMY', 6, 4).stats,
      moveRange: 3,
      attackRange: 1,
    },
  };
  const allThreat = getAllEnemyThreatTiles({
    units: [enemyArcher, enemyMelee, allyBlocker],
    tiles,
    cols: 8,
    rows: 5,
  });
  assert.equal(allThreat.attackThreat.has('3,2'), true);
  assert.equal(allThreat.attackThreat.has('5,4'), true);
  assert.equal(allThreat.attackThreat.has('2,4'), true);
});

test('getUnitTerrainModifiers computes exact unit-specific ATK/DEF/evade/range modifiers by troop class, trait, and element', () => {
  const cavUnit: BattleUnit = {
    ...makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 1, 1),
    troopClass: 'cavalry',
    traits: ['iron_bulwark', 'phantom_step'],
  };
  const plainCav = getUnitTerrainModifiers(cavUnit, 'PLAIN');
  assert.equal(plainCav.atkModPct, 10);
  assert.equal(plainCav.defBonusPct, 0);

  const forestCav = getUnitTerrainModifiers(cavUnit, 'FOREST');
  assert.equal(forestCav.atkModPct, -12);
  assert.equal(forestCav.defBonusPct, 12);
  assert.equal(forestCav.dmgTakenReductionPct, 22);
  assert.equal(forestCav.evadeBonusPct, 30); // +15 forest +15 phantom_step

  const mountainCav = getUnitTerrainModifiers(cavUnit, 'MOUNTAIN');
  assert.equal(mountainCav.atkModPct, -15);
  assert.equal(mountainCav.defBonusPct, 18);

  const archerUnit: BattleUnit = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 1, 2),
    troopClass: 'archer',
    element: 'FIRE',
  };
  const mountainArcher = getUnitTerrainModifiers(archerUnit, 'MOUNTAIN', 'WIND');
  assert.equal(mountainArcher.atkModPct, 12);
  assert.equal(mountainArcher.defBonusPct, 18);
  assert.equal(mountainArcher.rangeBonus, 1);

  const scorchedFire = getUnitTerrainModifiers(archerUnit, 'SCORCHED');
  assert.equal(scorchedFire.defBonusPct, -10);
  assert.equal(scorchedFire.elemTerrainBonusPct, 15);
  assert.equal(scorchedFire.turnHpBurnPct, 7);

  const fortressMod = getUnitTerrainModifiers(archerUnit, 'FORTRESS');
  assert.equal(fortressMod.defBonusPct, 25);
  assert.equal(fortressMod.rangeBonus, 1);
  assert.equal(fortressMod.turnHpRegenPct, 6);
});

test('getBattleCoopForecast accurately predicts adjacent bond ATK%, spear cover, archer support, 연주/도움 assists, 극대천, and counter', () => {
  const tiles: TerrainType[][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 8 }, () => 'PLAIN' as TerrainType)
  );
  const bonds = createInitialBonds();
  // Lv.2 bond between zhaoyun and guanyu
  const zgKey = makePairKey('zhaoyun', 'guanyu');
  bonds[zgKey] = {
    pairKey: zgKey,
    heroes: ['zhaoyun', 'guanyu'],
    affinity: 120,
    level: 2,
    category: 'COMRADE',
    title: '상산·운장 결의',
    bonusLabel: '인접 공격 +8%',
    isHistoricalRival: false,
  };

  const zhaoyun: BattleUnit = {
    ...makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 3, 2),
    troopClass: 'cavalry',
    stats: { ...makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 3, 2).stats, attackRange: 1 },
  };
  const guanyu: BattleUnit = {
    ...makeBattleUnitFixture('guanyu', 'ARROW', 'ALLY', 2, 2),
    troopClass: 'spearman', // adjacent spearman + Lv.2 bond
    equippedRelicTemplateId: 'rel_geukdaecheon',
    equippedTemplateIds: ['rel_geukdaecheon'],
  };
  const archerAlly: BattleUnit = {
    ...makeBattleUnitFixture('gongsunzan', 'CRANE', 'ALLY', 4, 3),
    troopClass: 'archer',
    stats: { ...makeBattleUnitFixture('gongsunzan', 'CRANE', 'ALLY', 4, 3).stats, attackRange: 2 },
  };
  const ssx: BattleUnit = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 4, 4),
    troopClass: 'archer',
    equippedWeaponTemplateId: 'wpn_yeonju',
    equippedTemplateIds: ['wpn_yeonju'],
    stats: { ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 4, 4).stats, attackRange: 2 },
  };
  const helperZhouyu: BattleUnit = {
    ...makeBattleUnitFixture('zhouyu', 'CRANE', 'ALLY', 4, 0),
    equippedSkillIds: ['tac_assist'],
    stats: { ...makeBattleUnitFixture('zhouyu', 'CRANE', 'ALLY', 4, 0).stats, attackRange: 2 },
  };
  const enemy: BattleUnit = {
    ...makeBattleUnitFixture('lubu', 'SQUARE', 'ENEMY', 4, 2),
    troopClass: 'guardian',
    stats: { ...makeBattleUnitFixture('lubu', 'SQUARE', 'ENEMY', 4, 2).stats, attackRange: 1 },
  };

  const allUnits = [zhaoyun, guanyu, archerAlly, ssx, helperZhouyu, enemy];
  const coop = getBattleCoopForecast({
    unit: zhaoyun,
    defender: enemy,
    allUnits,
    tiles,
    bonds,
    weather: 'CLEAR',
    yeonjuUsesRemaining: 2,
    usedAssistUids: new Set(),
  });

  assert.equal(coop.totalAdjacentBondAtkPct, 8);
  assert.equal(coop.adjacentBondAllies[0]?.name, '관우');
  assert.equal(coop.coveringSpearman?.name, '관우');
  assert.equal(coop.supportingArchers.some((a) => a.name === '공손찬' && a.willFire), true);
  assert.equal(coop.assistAllies.some((a) => a.name === '손상향' && a.inRangeOfTarget), true);
  assert.equal(coop.assistAllies.some((a) => a.name === '주유' && a.inRangeOfTarget), true);
  assert.equal(
    coop.geukdaecheonReactors[0]?.inRangeOfTarget,
    false,
    'Guan Yu at (2,2) is dist 2 from enemy (4,2) with melee range 1'
  );
  assert.ok(coop.estimatedCoopBonusDmg > 0);
  assert.equal(coop.enemyCounter?.willCounter, true);
  assert.equal(coop.enemyCounter?.spearCoveredBy, '관우');

  // If zhouyu already used assist & yeonju uses exhausted, neither shows up
  const exhaustedCoop = getBattleCoopForecast({
    unit: zhaoyun,
    defender: enemy,
    allUnits,
    tiles,
    bonds,
    weather: 'CLEAR',
    yeonjuUsesRemaining: 0,
    usedAssistUids: new Set([helperZhouyu.uid]),
  });
  assert.equal(exhaustedCoop.assistAllies.length, 0);

  // Lethal primary hit suppresses both supporting archer follow-up and enemy counterattack
  const lowHpEnemy: BattleUnit = { ...enemy, hp: 20 };
  const lethalCoop = getBattleCoopForecast({
    unit: zhaoyun,
    defender: lowHpEnemy,
    allUnits: [zhaoyun, guanyu, archerAlly, ssx, helperZhouyu, lowHpEnemy],
    tiles,
    bonds,
    weather: 'CLEAR',
    yeonjuUsesRemaining: 2,
    usedAssistUids: new Set(),
  });
  assert.equal(lethalCoop.supportingArchers.every((a) => a.willFire === false), true);
  assert.equal(lethalCoop.enemyCounter?.willCounter, false);
});

