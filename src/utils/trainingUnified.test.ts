import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMATIONS, HERO_TEMPLATES, SKILLS } from '../data/gameData';
import {
  FORMATION_GRID_ORDER,
  MAX_TRAINING_ATTR_RAISE_COUNT,
  MAX_TRAINING_CONSCRIPT_COUNT,
  TRAINING_CONSCRIPT_HP_PER_USE,
  createDefaultTrainingNurtureInventory,
  createDefaultTrainingSeasonState,
  deduplicateSkillIdsPreservingOrder,
  getEffectiveHeroFormationTierForScope,
  getHeroActiveTrainingSkillIdsForScope,
  getHeroTrainingAttrBonusForScope,
  getMilitaryCommandBreakdown,
  getSyncedHeroBookAttrRaises,
  getTrainingArmySystemGlobalUnlockCost,
  getTrainingAttrGlobalUnlockCost,
  getTrainingFormationGlobalUnlockCost,
  getTrainingSkillGlobalUnlockCost,
  normalizeTrainingNurtureInventory,
  normalizeTrainingSeasonState,
  resolveTrainingMarketBoxRoll,
} from '../data/trainingOverhaulData';
import { FormationId, HeroInstance, TrainingGlobalUnlocks } from '../types/game';
import { calculateHeroCoreAndDerived, getHeroPassiveSkillBonuses } from './combatMath';

function makeTestHero(id: string, overrides: Partial<HeroInstance> = {}): HeroInstance {
  const tpl = HERO_TEMPLATES[id] ?? HERO_TEMPLATES.sunshangxiang ?? HERO_TEMPLATES.liubei;
  return {
    id: tpl.id,
    level: 10,
    exp: 0,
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

test('병서 육성 속성(bookBonusStats + attrKeywords)은 연무장 최대 3회 제한과 동기화된다', () => {
  const heroNone = makeTestHero('sunshangxiang');
  const syncNone = getSyncedHeroBookAttrRaises(heroNone, 'str');
  assert.equal(syncNone.maxRaises, MAX_TRAINING_ATTR_RAISE_COUNT);
  assert.equal(syncNone.syncedBookRaises, 0);
  assert.equal(syncNone.remainingRaises, 3);

  // 병서 스탯 4점 -> 1회 차감, attrKeywords 4점 -> 합계 8점 -> 2회 차감
  const heroSynced = makeTestHero('sunshangxiang', {
    bookBonusStats: { str: 4, int: 0, ldr: 0, agi: 0 },
    attrKeywords: [
      { id: 'kw1', label: '명궁 무력', statKey: 'str', bonus: 4 },
    ],
    trainingAttrCounts: { str: 1 },
  });
  const syncTwoPlusOne = getSyncedHeroBookAttrRaises(heroSynced, 'str');
  assert.equal(syncTwoPlusOne.syncedBookRaises, 2);
  assert.equal(syncTwoPlusOne.trainingRaises, 1);
  assert.equal(syncTwoPlusOne.totalRaises, 3);
  assert.equal(syncTwoPlusOne.remainingRaises, 0);

  // 친화(aff)는 병서 동기화 없이 자체 횟수만 계산
  const heroAff = makeTestHero('sunshangxiang', {
    trainingAttrCounts: { aff: 2 },
  });
  const syncAff = getSyncedHeroBookAttrRaises(heroAff, 'aff');
  assert.equal(syncAff.syncedBookRaises, 0);
  assert.equal(syncAff.remainingRaises, 1);
});

test('연무장 육성은 기본적으로 TRAINING 전용이며, 비용 해금 전에는 GLOBAL 전장/시나리오에 미적용된다', () => {
  const hero = makeTestHero('liubei', {
    formationId: 'ARROW',
    learnedTrainingSkillIds: ['tg_passive_vanguard'],
    equippedTrainingSkillIds: ['tg_passive_vanguard'],
    trainingGlobalUnlockedSkillIds: [],
    trainingFormationLevels: { ARROW: 3 },
    trainingGlobalUnlockedFormations: [],
    trainingAttrBonusStats: { str: 10, int: 6, ldr: 8, agi: 6, aff: 30 },
    trainingFameLevel: 3,
    trainingExpBonus: 1800,
    trainingAttrGlobalUnlocked: {},
  });

  // 1) 패시브 스킬 스코프 분리 검증
  const passiveTraining = getHeroPassiveSkillBonuses(hero, [], 'TRAINING');
  const passiveGlobalLocked = getHeroPassiveSkillBonuses(hero, [], 'GLOBAL');
  assert.ok(passiveTraining.str >= 4 && passiveTraining.atkPct >= 10);
  assert.equal(passiveGlobalLocked.str, 0);
  assert.equal(passiveGlobalLocked.atkPct, 0);

  // 2) 진형 및 속성 스코프 분리 검증
  assert.equal(
    getEffectiveHeroFormationTierForScope(hero, 'ARROW', ['PURSUIT'], {}, 'TRAINING'),
    3
  );
  assert.equal(
    getEffectiveHeroFormationTierForScope(hero, 'ARROW', ['PURSUIT'], {}, 'GLOBAL'),
    0
  );
  assert.equal(getHeroTrainingAttrBonusForScope(hero, 'TRAINING').str, 10);
  assert.equal(getHeroTrainingAttrBonusForScope(hero, 'GLOBAL').str, 0);

  // 3) 전체 전투 스탯 계산(calculateHeroCoreAndDerived)에서 TRAINING vs GLOBAL 분리 검증
  const lockedGlobalUnlocks: TrainingGlobalUnlocks = {
    rpgTraitsGlobal: false,
    statShopGlobal: false,
  };
  const baseGlobal = calculateHeroCoreAndDerived(hero, [], {}, {
    formationId: 'ARROW',
    formationLevel: 1,
    unlockedFormations: ['PURSUIT'],
    formationLevels: {},
    rpgTraitLevels: { CRIT_RATE: 4 },
    heroStatShopLevels: { ATK: 5, STR: 3 },
    battleScope: 'GLOBAL',
    trainingGlobalUnlocks: lockedGlobalUnlocks,
  });
  const trainingCalc = calculateHeroCoreAndDerived(hero, [], {}, {
    formationId: 'ARROW',
    formationLevel: 1,
    unlockedFormations: ['PURSUIT'],
    formationLevels: {},
    rpgTraitLevels: { CRIT_RATE: 4 },
    heroStatShopLevels: { ATK: 5, STR: 3 },
    battleScope: 'TRAINING',
    trainingGlobalUnlocks: lockedGlobalUnlocks,
  });

  assert.ok(trainingCalc.core.str > baseGlobal.core.str);
  assert.ok(trainingCalc.derived.atk > baseGlobal.derived.atk);
  assert.ok(trainingCalc.derived.critRate > baseGlobal.derived.critRate);

  // 4) 유료 전장 해금 적용 시 GLOBAL에서도 동일하게 활성화
  const unlockedHero: HeroInstance = {
    ...hero,
    trainingGlobalUnlockedSkillIds: ['tg_passive_vanguard'],
    trainingGlobalUnlockedFormations: ['ARROW'],
    trainingAttrGlobalUnlocked: {
      str: true,
      int: true,
      ldr: true,
      agi: true,
      aff: true,
      fame: true,
      exp: true,
    },
  };
  const unlockedGlobalCalc = calculateHeroCoreAndDerived(unlockedHero, [], {}, {
    formationId: 'ARROW',
    formationLevel: 1,
    unlockedFormations: ['PURSUIT'],
    formationLevels: {},
    rpgTraitLevels: { CRIT_RATE: 4 },
    heroStatShopLevels: { ATK: 5, STR: 3 },
    battleScope: 'GLOBAL',
    trainingGlobalUnlocks: { rpgTraitsGlobal: true, statShopGlobal: true },
  });

  assert.equal(unlockedGlobalCalc.core.str, trainingCalc.core.str);
  assert.equal(unlockedGlobalCalc.derived.atk, trainingCalc.derived.atk);
  assert.equal(unlockedGlobalCalc.derived.critRate, trainingCalc.derived.critRate);
  assert.deepEqual(
    getHeroActiveTrainingSkillIdsForScope(unlockedHero, 'GLOBAL'),
    ['tg_passive_vanguard']
  );
});

test('유료 전장 해금 비용 산출과 중복 스킬 제거가 올바르게 동작한다', () => {
  const skillCostLv1 = getTrainingSkillGlobalUnlockCost('tg_passive_vanguard', 1);
  const skillCostLv3 = getTrainingSkillGlobalUnlockCost('tg_passive_vanguard', 3);
  assert.ok(skillCostLv1.gold > 0 && skillCostLv1.tokens > 0);
  assert.ok(skillCostLv3.gold > skillCostLv1.gold);

  const formCost = getTrainingFormationGlobalUnlockCost('CRANE', 2);
  assert.ok(formCost.gold > 0 && formCost.tokens > 0);

  const attrCost = getTrainingAttrGlobalUnlockCost('str', 6);
  const fameCost = getTrainingAttrGlobalUnlockCost('fame', 4);
  assert.ok(attrCost.gold > 0 && attrCost.tokens > 0);
  assert.ok(fameCost.gold > 0 && fameCost.tokens > 0);

  const rpgCost = getTrainingArmySystemGlobalUnlockCost('RPG_TRAITS', { RPG_CRIT_MASTERY: 3 });
  const shopCost = getTrainingArmySystemGlobalUnlockCost('STAT_SHOP', { atk: 4 });
  assert.ok(rpgCost.gold > 0 && rpgCost.tokens > 0);
  assert.ok(shopCost.gold > 0 && shopCost.tokens > 0);

  // 동일 ID 및 동일 sharedEffectTemplateId 중복 제거 검증
  const dedupedSelf = deduplicateSkillIdsPreservingOrder([
    'tg_passive_vanguard',
    'tg_passive_vanguard',
    'tg_passive_strategist',
  ]);
  assert.deepEqual(dedupedSelf, ['tg_passive_vanguard', 'tg_passive_strategist']);

  // 동일 템플릿 그룹이 있을 경우 첫 번째만 유지
  const groups = new Map<string, string[]>();
  for (const [sid, sk] of Object.entries(SKILLS)) {
    const key = sk.sharedEffectTemplateId;
    if (!key) continue;
    const list = groups.get(key) ?? [];
    list.push(sid);
    groups.set(key, list);
  }
  const sharedGroup = Array.from(groups.values()).find((ids) => ids.length >= 2);
  if (sharedGroup) {
    const dedupedShared = deduplicateSkillIdsPreservingOrder([sharedGroup[0], sharedGroup[1]]);
    assert.deepEqual(dedupedShared, [sharedGroup[0]]);
  }
});

test('군장 획득 8개 항목 표와 연무장 시즌/인벤토리 정규화가 정상 동작한다', () => {
  const hero = makeTestHero('sunshangxiang', {
    formationId: 'ANHANG',
    trainingFormationLevels: { ANHANG: 2 },
    learnedTrainingSkillIds: ['tg_passive_vanguard', 'tg_fire_rain'],
    equippedTrainingSkillIds: ['tg_passive_vanguard', 'tg_fire_rain'],
  });
  const breakdown = getMilitaryCommandBreakdown(
    hero,
    {
      inventory: [],
      unlockedFormations: ['PURSUIT'],
      formationLevels: { PURSUIT: 1 } as Record<FormationId, number>,
      formationDoctrineStates: {},
    },
    'TRAINING'
  );

  assert.deepEqual(
    breakdown.rows.map((r) => r.source),
    ['병부', '진형', '레벨', '명장', '전선', '전마', '지휘 스킬', '전장 스킬']
  );
  assert.equal(breakdown.rows.length, 8);
  assert.ok(breakdown.totals.bowAtkBonus > 0);

  // 시즌/인벤토리 기본 생성 및 정규화 검증
  const roster = { sunshangxiang: hero };
  const defSeason = createDefaultTrainingSeasonState(roster, ['sunshangxiang']);
  const normSeason = normalizeTrainingSeasonState(
    {
      weekIndex: -5 as unknown as number,
      activeSquadTab: 99 as unknown as 1,
      squads: { 1: ['non_existent_hero'], 2: ['sunshangxiang'] } as unknown as Record<1 | 2 | 3 | 4, string[]>,
    },
    roster,
    ['sunshangxiang']
  );
  assert.equal(defSeason.weekIndex, 1);
  assert.equal(normSeason.weekIndex, 1);
  assert.equal(normSeason.activeSquadTab, 1);
  assert.deepEqual(normSeason.squads[1], ['sunshangxiang']);
  assert.deepEqual(normSeason.squads[2], ['sunshangxiang']);

  const defInv = createDefaultTrainingNurtureInventory();
  const normInv = normalizeTrainingNurtureInventory({
    formationScrolls: { CRANE: 3, INVALID_FORM: 99 } as unknown as Record<string, number>,
    attrBooks: { attr_str_mid: -2, attr_ldr_low: 4 },
  });
  assert.ok((defInv.formationScrolls.CRANE ?? 0) > 0);
  assert.equal(normInv.formationScrolls.CRANE, 3);
  assert.equal(normInv.attrBooks.attr_ldr_low, 4);
  assert.equal(normInv.attrBooks.attr_str_mid, undefined);
  assert.equal(FORMATION_GRID_ORDER.every((fid) => Boolean(FORMATIONS[fid])), true);
});

test('군사 시장 상자/징집령/증원령 판정 및 연무장 전용 병력(+1,000 × 최대 6회) 적용을 검증한다', () => {
  const heroBase = makeTestHero('liubei', { trainingTroopBoostCount: 0 });
  const heroConscripted = makeTestHero('liubei', { trainingTroopBoostCount: 3 });

  // 1) 증표 부족 시 실패
  const failTokens = resolveTrainingMarketBoxRoll({
    boxId: 'box_exp',
    trainingTokens: 10,
  });
  assert.equal(failTokens.ok, false);

  // 2) 경험치/진형/고급 능력치/고급 스킬 상자 & 증원령 판정
  const expRoll = resolveTrainingMarketBoxRoll({
    boxId: 'box_exp',
    trainingTokens: 100,
    rng: () => 0.1,
  });
  assert.equal(expRoll.ok, true);
  assert.equal(expRoll.grantedAttrBookId, 'attr_exp_low');

  const formRoll = resolveTrainingMarketBoxRoll({
    boxId: 'box_formation',
    trainingTokens: 200,
    rng: () => 0.0,
  });
  assert.equal(formRoll.ok, true);
  assert.ok(formRoll.grantedFormationId);

  const skillHighRoll = resolveTrainingMarketBoxRoll({
    boxId: 'box_skill_high',
    trainingTokens: 300,
    rng: () => 0.95,
  });
  assert.equal(skillHighRoll.ok, true);
  assert.equal(skillHighRoll.grantedSkillGrade, 'LEGEND');

  const reinforceRoll = resolveTrainingMarketBoxRoll({
    boxId: 'order_reinforce',
    trainingTokens: 200,
  });
  assert.equal(reinforceRoll.ok, true);
  assert.equal(reinforceRoll.grantedFame, 60);
  assert.equal(reinforceRoll.grantedAttrBookId, 'attr_fame_high');

  // 3) 징집령: 6회 미만 성공, 6회 도달 시 7회 차단
  const conscriptOk = resolveTrainingMarketBoxRoll({
    boxId: 'order_conscript',
    trainingTokens: 500,
    targetHero: heroConscripted,
  });
  assert.equal(conscriptOk.ok, true);
  assert.equal(conscriptOk.conscriptNewCount, 4);

  const heroMaxed = makeTestHero('liubei', {
    trainingTroopBoostCount: MAX_TRAINING_CONSCRIPT_COUNT,
  });
  const conscriptBlocked = resolveTrainingMarketBoxRoll({
    boxId: 'order_conscript',
    trainingTokens: 500,
    targetHero: heroMaxed,
  });
  assert.equal(conscriptBlocked.ok, false);

  // 4) 징집령 maxHp +1,000 보너스는 TRAINING 스코프에서만 적용되고 GLOBAL은 영향 없음
  const globalBase = calculateHeroCoreAndDerived(heroBase, [], {}, {
    battleScope: 'GLOBAL',
    formationId: 'PURSUIT',
    formationLevel: 1,
    unlockedFormations: ['PURSUIT'],
  });
  const globalConscripted = calculateHeroCoreAndDerived(heroConscripted, [], {}, {
    battleScope: 'GLOBAL',
    formationId: 'PURSUIT',
    formationLevel: 1,
    unlockedFormations: ['PURSUIT'],
  });
  assert.equal(globalConscripted.derived.maxHp, globalBase.derived.maxHp);

  const trainingBase = calculateHeroCoreAndDerived(heroBase, [], {}, {
    battleScope: 'TRAINING',
    formationId: 'PURSUIT',
    formationLevel: 1,
    unlockedFormations: ['PURSUIT'],
  });
  const trainingConscripted = calculateHeroCoreAndDerived(heroConscripted, [], {}, {
    battleScope: 'TRAINING',
    formationId: 'PURSUIT',
    formationLevel: 1,
    unlockedFormations: ['PURSUIT'],
  });
  assert.equal(
    trainingConscripted.derived.maxHp - trainingBase.derived.maxHp,
    3 * TRAINING_CONSCRIPT_HP_PER_USE
  );
});

