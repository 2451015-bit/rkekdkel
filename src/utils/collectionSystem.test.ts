import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_TEMPLATES, makePairKey } from '../data/gameData';
import {
  ALL_HERO_COLLECTION_ENTRIES,
  HERO_COMBO_COLLECTIONS,
  HISTORICAL_BOND_DEFS,
  MODERN_UNION_GROUPS,
} from '../data/historicalBondsAndCollection';
import {
  claimCollectionReward,
  claimUnionReward,
  computeUnifiedCollectionBonuses,
  normalizeUnifiedCollectionState,
  recordHeroFirstAcquisition,
  registerHeroToBondSlot,
} from './collectionSystem';
import { getHeroRivalSynergies } from './combatMath';
import type { BondState, HeroInstance } from '../types/game';

function makeMockHero(id: string): HeroInstance {
  return { id, level: 1 } as unknown as HeroInstance;
}

test('All 80 playable heroes have role-tailored collection bonuses and valid references', () => {
  const heroIds = Object.keys(HERO_TEMPLATES);
  assert.equal(heroIds.length, 80);
  assert.equal(ALL_HERO_COLLECTION_ENTRIES.length, 80);

  const distinctLabels = new Set(ALL_HERO_COLLECTION_ENTRIES.map((e) => e.bonusLabel));
  assert.ok(distinctLabels.size >= 15, 'Bonuses must be varied by role rather than all identical ATK');

  for (const b of HISTORICAL_BOND_DEFS) {
    assert.ok(b.members.length >= 2);
    for (const m of b.members) {
      assert.ok(HERO_TEMPLATES[m], `Bond ${b.id} references unknown hero ${m}`);
    }
  }
  for (const c of HERO_COMBO_COLLECTIONS) {
    for (const m of c.members) {
      assert.ok(HERO_TEMPLATES[m], `Collection ${c.id} references unknown hero ${m}`);
    }
  }
  for (const u of MODERN_UNION_GROUPS) {
    assert.ok(u.minRequired >= 1 && u.minRequired <= u.members.length);
    for (const m of u.members) {
      assert.ok(HERO_TEMPLATES[m], `Union ${u.id} references unknown hero ${m}`);
    }
  }
});

test('Legacy save migration safely seeds acquiredHeroIds and preserves Lv.2+ historical bond progress', () => {
  const roster: Record<string, HeroInstance> = {
    liubei: makeMockHero('liubei'),
    guanyu: makeMockHero('guanyu'),
    zhugeliang: makeMockHero('zhugeliang'),
  };
  const legacyBonds: Record<string, BondState> = {
    [makePairKey('liubei', 'zhugeliang')]: { affinity: 180, level: 2 } as unknown as BondState,
  };

  const state = normalizeUnifiedCollectionState(undefined, roster, legacyBonds);
  assert.equal(state.migratedLegacyBonds, true);
  assert.ok(state.acquiredHeroIds.includes('liubei'));
  assert.ok(state.acquiredHeroIds.includes('guanyu'));
  assert.ok(state.acquiredHeroIds.includes('zhugeliang'));
  // 삼고초려(liubei + zhugeliang) 마이그레이션 자동 완성
  assert.ok(state.completedBondIds.includes('hb_three_visits'));
});

test('Duplicate hero token registration consumes 1 material without deleting hero or first-acquisition record', () => {
  const roster: Record<string, HeroInstance> = {
    zhugeliang: makeMockHero('zhugeliang'),
    simayi: makeMockHero('simayi'),
  };
  let state = normalizeUnifiedCollectionState(undefined, roster);
  let mats: Record<string, number> = { zhugeliang: 1, simayi: 0 };

  // 조각 0개인 사마의는 등록 불가
  const failRes = registerHeroToBondSlot(state, mats, 'hb_rival_zhuge_sima', 'simayi');
  assert.equal(failRes.ok, false);

  // 조각 1개인 제갈량 등록 성공 -> 조각 0, 영구 획득 기록 유지
  const ok1 = registerHeroToBondSlot(state, mats, 'hb_rival_zhuge_sima', 'zhugeliang');
  assert.equal(ok1.ok, true);
  assert.equal(ok1.nextMaterials.zhugeliang, 0);
  assert.ok(ok1.nextState.acquiredHeroIds.includes('zhugeliang'));
  assert.ok(roster.zhugeliang);
  assert.equal(ok1.completedBond, undefined);

  // 중복 슬롯 재등록 차단
  const dupSlot = registerHeroToBondSlot(ok1.nextState, { zhugeliang: 2 }, 'hb_rival_zhuge_sima', 'zhugeliang');
  assert.equal(dupSlot.ok, false);

  // 사마의 조각 1개 획득 후 완성 + 숙적 중복 적립 방지 확인
  mats = { ...ok1.nextMaterials, simayi: 1 };
  const ok2 = registerHeroToBondSlot(ok1.nextState, mats, 'hb_rival_zhuge_sima', 'simayi');
  assert.equal(ok2.ok, true);
  assert.equal(ok2.completedBond?.id, 'hb_rival_zhuge_sima');
  state = ok2.nextState;

  const summary = computeUnifiedCollectionBonuses(state);
  assert.ok(summary.completedBondPairs.includes(makePairKey('zhugeliang', 'simayi')));

  // 완성된 숙적 쌍은 구버전 rivalSynergy에서 중복 적립되지 않는다.
  const withoutSup = getHeroRivalSynergies('zhugeliang', roster, {}, ['zhugeliang']);
  const withSup = getHeroRivalSynergies('zhugeliang', roster, {}, ['zhugeliang'], summary.completedBondPairs);
  assert.ok(withoutSup.magPct > withSup.magPct);
});

test('Combo collection and Union claim guards prevent double-claiming and enforce caps', () => {
  let state = normalizeUnifiedCollectionState(undefined, {});
  for (const id of ['liubei', 'guanyu', 'zhangfei', 'zhugeliang', 'zhaoyun', 'machao', 'huangzhong', 'jiangwei']) {
    state = recordHeroFirstAcquisition(state, id);
  }

  const colClaim1 = claimCollectionReward(state, 'col_peach_brothers');
  assert.equal(colClaim1.ok, true);
  assert.ok(colClaim1.rewardGold > 0);
  const colClaim2 = claimCollectionReward(colClaim1.nextState, 'col_peach_brothers');
  assert.equal(colClaim2.ok, false);

  const unionClaim1 = claimUnionReward(colClaim1.nextState, 'un_fac_shu');
  assert.equal(unionClaim1.ok, true);
  const unionClaim2 = claimUnionReward(unionClaim1.nextState, 'un_fac_shu');
  assert.equal(unionClaim2.ok, false);

  // 모든 79명 영웅 보유 시에도 상한(cap)이 정상 작동해야 한다.
  let fullState = normalizeUnifiedCollectionState(undefined, {});
  for (const id of Object.keys(HERO_TEMPLATES)) {
    fullState = recordHeroFirstAcquisition(fullState, id);
  }
  const fullBonus = computeUnifiedCollectionBonuses(fullState);
  assert.ok(fullBonus.atkPct <= 38);
  assert.ok(fullBonus.magPct <= 38);
  assert.ok(fullBonus.defPct <= 36);
  assert.ok(fullBonus.hpPct <= 38);
  assert.ok(fullBonus.critBonus <= 14);
  assert.ok(fullBonus.critDmgPct <= 30);
  assert.ok(fullBonus.evadeBonus <= 14);
  assert.ok(fullBonus.magDef <= 56);
  assert.ok(fullBonus.spPerTurn <= 8);
  assert.ok(fullBonus.armorPiercePct <= 22);
  assert.ok(fullBonus.dmgReductionPct <= 14);
});

test('Repeated legacy migration is idempotent and JSON save reload restores identical bonuses', () => {
  const roster: Record<string, HeroInstance> = {
    liubei: makeMockHero('liubei'),
    guanyu: makeMockHero('guanyu'),
    zhangfei: makeMockHero('zhangfei'),
    zhugeliang: makeMockHero('zhugeliang'),
  };
  const legacyBonds: Record<string, BondState> = {
    [makePairKey('liubei', 'zhugeliang')]: { affinity: 180, level: 2 } as unknown as BondState,
    [makePairKey('liubei', 'guanyu')]: { affinity: 220, level: 3 } as unknown as BondState,
  };

  const pass1 = normalizeUnifiedCollectionState(undefined, roster, legacyBonds);
  const pass2 = normalizeUnifiedCollectionState(pass1, roster, legacyBonds);
  const pass3 = normalizeUnifiedCollectionState(pass2, roster, legacyBonds);

  assert.deepEqual(pass2, pass1);
  assert.deepEqual(pass3, pass1);
  assert.equal(new Set(pass3.acquiredHeroIds).size, pass3.acquiredHeroIds.length);
  assert.equal(new Set(pass3.completedBondIds).size, pass3.completedBondIds.length);
  for (const [bondId, slots] of Object.entries(pass3.registeredBondSlots)) {
    assert.equal(new Set(slots).size, slots.length, `Duplicate slot entry found in ${bondId}`);
  }

  // 세이브 직렬화/역직렬화 재로드 복원 검증
  const reloaded = normalizeUnifiedCollectionState(
    JSON.parse(JSON.stringify(pass3)),
    roster,
    legacyBonds
  );
  assert.deepEqual(reloaded, pass3);
  assert.deepEqual(computeUnifiedCollectionBonuses(reloaded), computeUnifiedCollectionBonuses(pass3));
});

test('SCORCH_TILE protects RIVER and FORTRESS unconditionally while scorching PLAIN', async () => {
  const { applySkillOffenseTargetExtraEffects } = await import('./combatMath');
  const makeTiles = () => [
    ['PLAIN', 'RIVER', 'FORTRESS'] as const,
  ].map((r) => [...r]);

  const tiles = makeTiles();
  const mockSkill = {
    id: 'test_scorch',
    name: '테스트 화공',
    type: 'STRATAGEM',
    element: 'FIRE',
    extraEffects: [{ kind: 'SCORCH_TILE' }],
  } as unknown as Parameters<typeof applySkillOffenseTargetExtraEffects>[0]['skill'];
  const mockCaster = { id: 'zhouyu', name: '주유', hp: 100 } as unknown as Parameters<typeof applySkillOffenseTargetExtraEffects>[0]['caster'];
  const callbacks = { applyStatus: () => {}, rng: () => 0 };

  for (let x = 0; x < 3; x++) {
    const enemy = { id: `e${x}`, name: `적${x}`, hp: 100, x, y: 0, statuses: [] } as unknown as Parameters<typeof applySkillOffenseTargetExtraEffects>[0]['enemy'];
    applySkillOffenseTargetExtraEffects({ caster: mockCaster, skill: mockSkill, enemy, tiles, callbacks });
  }

  assert.equal(tiles[0][0], 'SCORCHED');
  assert.equal(tiles[0][1], 'RIVER');
  assert.equal(tiles[0][2], 'FORTRESS');
});

test('Single-tile fire and unifiedCollectionBonuses spPerTurn audit fixes remain wired', async () => {
  const { readFileSync } = await import('node:fs');
  const { resolve } = await import('node:path');
  const { buildSimPreset, simulateBattle } = await import('./battleSim');
  const { generateSandboxMissions } = await import('../data/gameData');

  const battleViewSrc = readFileSync(resolve('src/components/BattleView.tsx'), 'utf8');
  const battleSimSrc = readFileSync(resolve('src/utils/battleSim.ts'), 'utf8');

  assert.ok(
    battleViewSrc.includes("skill.element === 'FIRE' && skill.type === 'STRATAGEM'"),
    'haebeon heirloom must only ignite on FIRE STRATAGEM skills'
  );
  assert.ok(
    battleViewSrc.includes('unifiedColSpRegen'),
    'BattleView turn-end SP regen must apply unifiedCollectionBonuses.spPerTurn'
  );
  assert.ok(
    battleSimSrc.includes('unifiedColSpRegen'),
    'battleSim turn-end SP regen must apply unifiedCollectionBonuses.spPerTurn'
  );

  // simulateBattle smoke check with full capped unifiedCollectionBonuses (spPerTurn = 8)
  let state = normalizeUnifiedCollectionState(undefined, {});
  const mats: Record<string, number> = {};
  for (const id of Object.keys(HERO_TEMPLATES)) {
    state = recordHeroFirstAcquisition(state, id);
    mats[id] = 99;
  }
  for (const b of HISTORICAL_BOND_DEFS) {
    for (const m of b.members) {
      const r = registerHeroToBondSlot(state, mats, b.id, m);
      if (r.ok) {
        state = r.nextState;
        Object.assign(mats, r.nextMaterials);
      }
    }
  }
  for (const c of HERO_COMBO_COLLECTIONS) {
    const r = claimCollectionReward(state, c.id);
    if (r.ok) state = r.nextState;
  }
  for (const u of MODERN_UNION_GROUPS) {
    const r = claimUnionReward(state, u.id);
    if (r.ok) state = r.nextState;
  }
  const bonuses = computeUnifiedCollectionBonuses(state);
  assert.equal(bonuses.spPerTurn, 8);
  assert.equal(bonuses.sourceCounts.historicalBonds, 40);
  assert.ok(bonuses.completedBondPairs.includes(makePairKey('lubu', 'guanyu')));
  assert.ok(bonuses.completedBondPairs.includes(makePairKey('luxun', 'zhugeliang')));

  // Verify weather-scaled SCORCHED burn parity and CMD_CHAIN_FIRE single-tile aiming
  assert.ok(battleSimSrc.includes("currentWeather === 'WIND'"));
  assert.ok(battleSimSrc.includes('0.06 * wScale * scorchScale'));
  assert.ok(battleViewSrc.includes("actionMode.tacticId === 'CMD_CHAIN_FIRE'"));
  assert.ok(battleViewSrc.includes("CMD_TACTICAL_RAIN"));

  const combatMathSrc = readFileSync(resolve('src/utils/combatMath.ts'), 'utf8');
  assert.ok(combatMathSrc.includes('underLevelPhysPierce'));

  const hubSrc = readFileSync(resolve('src/components/HistoricalBondUnionHub.tsx'), 'utf8');
  assert.ok(hubSrc.includes('data-testid="hub-empty-state"'));
  assert.ok(hubSrc.includes('data-testid="hub-reset-filters-btn"'));
  assert.ok(hubSrc.includes('onOpenFamilyChronicle'));

  // Verify 4 same-member-set COL vs BOND pairs have zero overlapping stat keys
  for (const b of HISTORICAL_BOND_DEFS) {
    const bSet = new Set(b.members);
    for (const c of HERO_COMBO_COLLECTIONS) {
      if (c.members.length === b.members.length && c.members.every((m) => bSet.has(m))) {
        const sharedKeys = Object.keys(c.bonuses).filter((k) => k in b.bonuses);
        assert.deepEqual(sharedKeys, [], `Unexpected stat overlap between ${c.id} and ${b.id}`);
      }
    }
  }

  const preset = { ...buildSimPreset('EARLY_MID'), unifiedCollectionBonuses: bonuses };
  const mission = generateSandboxMissions(4, 100)[0];
  const simRes = simulateBattle(preset, mission, 101);
  assert.ok(simRes.winner === 'ALLY' || simRes.winner === 'ENEMY');
  assert.ok(simRes.turns >= 1);
});
