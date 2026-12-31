import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BATTLE_FORMATION_SHAPES,
  getHeroPrestigeBadge,
  getRegimentBannerLabel,
  getSpecialRegimentBannerTheme,
  isShingiHeroId,
  resolveSquadFormationPoints,
  SHINGI_HERO_IDS,
  SPECIAL_REGIMENT_BANNER_THEMES,
} from './battleUnitVisuals';
import {
  ENEMY_CORPS_DEFS,
  getEnemyCorpsDamageReductionPct,
  isSpecialFormation,
  pickEnemyFormationForDifficulty,
  resolveEnemyCorps,
  resolveEnemyCorpsById,
  SPECIAL_FORMATIONS_SET,
} from '../data/enemySystemData';
import {
  PUYANG_ALLY_SPAWN_RECT,
  PUYANG_COLS,
  PUYANG_ENEMY_CANDIDATE_RECTS,
  PUYANG_ENEMY_MIN_ALLY_DIST_PX,
  PUYANG_ROWS,
  PUYANG_WORLD_H,
  PUYANG_WORLD_W,
} from '../components/puyangMapData';
import { isMasterEligibleHeroId } from '../data/masterEmblems';
import { FormationId } from '../types/game';

const ALL_FORMATIONS: FormationId[] = [
  'PURSUIT',
  'SQUARE',
  'FISH',
  'ANHANG',
  'CRANE',
  'ARROW',
  'SNAKE',
  'CRESCENT',
  'BAGUA',
  'BAISHUI',
  'HEXAGRAM',
  'IRON_BUCKET',
  'HWARYONG',
  'SAMJAE',
  'TAEGEUK',
];

test('All 15 tactical formation shapes exist and mirror cleanly for enemies', () => {
  assert.equal(Object.keys(BATTLE_FORMATION_SHAPES).length, 15);

  for (const fid of ALL_FORMATIONS) {
    const allyPts = resolveSquadFormationPoints(fid, true, 1);
    const enemyPts = resolveSquadFormationPoints(fid, false, 1);
    assert.ok(allyPts.length >= 7, `${fid} should render at least 7 soldiers at full HP`);
    assert.equal(allyPts.length, enemyPts.length, `${fid} ally & enemy counts must match`);

    for (const p of allyPts) {
      assert.ok(p.x >= 10 && p.x <= 54, `${fid} x out of sprite bounds: ${p.x}`);
      assert.ok(p.y >= 34 && p.y <= 58, `${fid} y out of sprite bounds: ${p.y}`);
    }

    // Back-to-front depth sort invariant
    for (let i = 1; i < allyPts.length; i++) {
      assert.ok(allyPts[i].y >= allyPts[i - 1].y, `${fid} must be sorted by y`);
    }

    // Enemy mirror invariant: horizontal center sum reflects around canvas center (x = 32)
    const allyMeanX = allyPts.reduce((s, p) => s + p.x, 0) / allyPts.length;
    const enemyMeanX = enemyPts.reduce((s, p) => s + p.x, 0) / enemyPts.length;
    assert.ok(
      Math.abs(allyMeanX + enemyMeanX - 64) < 0.01,
      `${fid} horizontal mirror failed: ${allyMeanX} + ${enemyMeanX} !== 64`
    );
  }
});

test('resolveSquadFormationPoints degrades cleanly on low HP and invalid formationId', () => {
  const lowHp = resolveSquadFormationPoints('SQUARE', true, 0.2);
  const fullHp = resolveSquadFormationPoints('SQUARE', true, 1);
  assert.ok(lowHp.length >= 4 && lowHp.length < fullHp.length);

  const fallback = resolveSquadFormationPoints(undefined, true, Number.NaN);
  assert.equal(fallback.length, BATTLE_FORMATION_SHAPES.PURSUIT.length);
});

test('All 25 special regiments have unique banner themes and non-empty crests', () => {
  const entries = Object.entries(SPECIAL_REGIMENT_BANNER_THEMES);
  assert.equal(entries.length, 25);

  const seenKeys = new Set<string>();
  for (const [id, theme] of entries) {
    assert.ok(!seenKeys.has(theme.key), `Duplicate banner key: ${theme.key}`);
    seenKeys.add(theme.key);
    assert.ok(theme.crest.length === 1, `${id} crest should be single character`);
    assert.match(theme.main, /^#[0-9A-Fa-f]{6}$/, `${id} main color should be hex`);
    assert.equal(getSpecialRegimentBannerTheme(id)?.key, theme.key);
    assert.equal(getRegimentBannerLabel(id), theme.label);
  }
  assert.equal(getSpecialRegimentBannerTheme(undefined), null);
});

test('Shingi and Master prestige badges resolve properly (including caoxing)', () => {
  for (const sid of SHINGI_HERO_IDS) {
    assert.equal(isShingiHeroId(sid), true);
    const badge = getHeroPrestigeBadge(sid, 'ALLY');
    assert.equal(badge?.kind, 'SHINGI');
    assert.equal(badge?.label, '신기');
    // Enemies must not show player prestige badges
    assert.equal(getHeroPrestigeBadge(sid, 'ENEMY'), null);
  }
  assert.equal(isMasterEligibleHeroId('caoxing'), true);
  assert.equal(getHeroPrestigeBadge('caoxing', 'ALLY')?.kind, 'MASTER');
  assert.equal(isMasterEligibleHeroId('yisunsin'), true);
  assert.equal(getHeroPrestigeBadge('yisunsin', 'ALLY')?.kind, 'MASTER');
  assert.equal(isMasterEligibleHeroId('charles_valois'), false);
  assert.equal(isMasterEligibleHeroId('suriya_racha'), false);
  assert.equal(isMasterEligibleHeroId('granan_prince'), false);
  assert.equal(isMasterEligibleHeroId('xishi'), false);
  assert.equal(getHeroPrestigeBadge('unknown_militia', 'ALLY'), null);
});

test('Independent Enemy Corps system scales properly and never depends on player state', () => {
  assert.ok(Object.keys(ENEMY_CORPS_DEFS).length >= 7);
  const lowMilitia = resolveEnemyCorps({ difficulty: 1, troopFamily: 'GUARDIAN', seed: 1 });
  assert.equal(lowMilitia.id, 'ec_frontier_watch');

  const mythicBoss = resolveEnemyCorps({ difficulty: 6, troopFamily: 'CAVALRY', isBoss: true, seed: 2 });
  assert.equal(mythicBoss.id, 'ec_overlord_legion');
  assert.equal(getEnemyCorpsDamageReductionPct(mythicBoss.id), 8);

  const imperialBoss = resolveEnemyCorps({ difficulty: 3, troopFamily: 'SPEAR', isBoss: true, seed: 3 });
  assert.equal(imperialBoss.id, 'ec_imperial_guard');
  assert.equal(resolveEnemyCorpsById('ec_imperial_guard')?.tier, 'IMPERIAL');
  assert.equal(resolveEnemyCorpsById('nonexistent'), null);
  assert.equal(getEnemyCorpsDamageReductionPct('nonexistent'), 0);
});

test('Difficulty-scaled enemy formations avoid specials at Lv.1 and allow specials at high difficulty', () => {
  for (let seed = 0; seed < 25; seed++) {
    const low = pickEnemyFormationForDifficulty(1, seed, 0, false);
    assert.equal(low.isSpecial, false, `Difficulty 1 must not roll special formation (${low.formationId})`);
  }

  let specialCount = 0;
  for (let seed = 0; seed < 25; seed++) {
    const high = pickEnemyFormationForDifficulty(6, seed, 0, true);
    assert.ok(ALL_FORMATIONS.includes(high.formationId));
    if (isSpecialFormation(high.formationId)) specialCount += 1;
    assert.equal(high.isSpecial, SPECIAL_FORMATIONS_SET.has(high.formationId));
  }
  assert.ok(specialCount >= 20, `Expected mostly special formations for D6 boss, got ${specialCount}/25`);
});

test('Puyang 30x22 map keeps top-left ally spawn and safe candidate enemy spawns', () => {
  assert.equal(PUYANG_COLS, 30);
  assert.equal(PUYANG_ROWS, 22);
  assert.equal(PUYANG_WORLD_W, 1800);
  assert.equal(PUYANG_WORLD_H, 1320);

  // Ally spawn locked in extreme top-left corner
  assert.equal(PUYANG_ALLY_SPAWN_RECT.x, 60);
  assert.equal(PUYANG_ALLY_SPAWN_RECT.y, 60);

  const allyCx = PUYANG_ALLY_SPAWN_RECT.x + PUYANG_ALLY_SPAWN_RECT.w / 2;
  const allyCy = PUYANG_ALLY_SPAWN_RECT.y + PUYANG_ALLY_SPAWN_RECT.h / 2;
  for (const rect of PUYANG_ENEMY_CANDIDATE_RECTS) {
    assert.ok(rect.x >= 0 && rect.x + rect.w <= PUYANG_WORLD_W);
    assert.ok(rect.y >= 0 && rect.y + rect.h <= PUYANG_WORLD_H);
    const ex = rect.x + rect.w / 2;
    const ey = rect.y + rect.h / 2;
    const dist = Math.hypot(ex - allyCx, ey - allyCy);
    assert.ok(dist >= PUYANG_ENEMY_MIN_ALLY_DIST_PX, `Candidate spawn too close to allies: ${dist}`);
  }
});
