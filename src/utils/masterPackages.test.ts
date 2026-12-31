import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_TEMPLATES, MASTER_ELIGIBLE_HERO_IDS, isMasterEligibleHero } from '../data/gameData';
import {
  MASTER_ALLSTAR_PACKAGE_ID,
  MASTER_GROWTH_BOOKS_PACKAGE_ID,
  getConfiguredMasterHeroIds,
  getMasterHeroPackageId,
  getMasterPackageCatalog,
  resolveMasterPackageById,
} from './masterPackages';

test('getConfiguredMasterHeroIds returns strictly the 7 configured Master heroes including lyujun, caoxing, and yisunsin', () => {
  const ids = getConfiguredMasterHeroIds();
  assert.deepEqual(ids, [...MASTER_ELIGIBLE_HERO_IDS]);
  assert.equal(ids.length, 7);
  assert.ok(ids.includes('gongsunzan'));
  assert.ok(ids.includes('zhangliang'));
  assert.ok(ids.includes('guojia'));
  assert.ok(ids.includes('suyeonhwa'));
  assert.ok(ids.includes('lyujun'));
  assert.ok(ids.includes('caoxing'));
  assert.ok(ids.includes('yisunsin'));
  for (const id of ids) {
    assert.equal(isMasterEligibleHero(id), true);
    assert.ok(HERO_TEMPLATES[id], `missing template for ${id}`);
  }
});

test('getMasterPackageCatalog contains ONLY configured Master heroes and zero non-master heroes', () => {
  const catalog = getMasterPackageCatalog();
  const configured = new Set(getConfiguredMasterHeroIds());

  // 1 All-Star + 7 individual exclusive + 1 growth books = 9 packages
  assert.equal(catalog.length, 9);

  const allStar = catalog.find((p) => p.id === MASTER_ALLSTAR_PACKAGE_ID);
  assert.ok(allStar);
  assert.deepEqual(allStar.heroIds, [...MASTER_ELIGIBLE_HERO_IDS]);
  assert.ok(allStar.goldCost > 0 && allStar.recruitTickets >= 5 && allStar.shardsPerHero >= 2);

  const growth = catalog.find((p) => p.id === MASTER_GROWTH_BOOKS_PACKAGE_ID);
  assert.ok(growth);
  assert.ok(growth.masterBooks >= 10 && growth.promotionSeals >= 5);

  const exclusives = catalog.filter((p) => p.kind === 'HERO_EXCLUSIVE');
  assert.equal(exclusives.length, 7);
  for (const pkg of exclusives) {
    assert.ok(pkg.targetHeroId && configured.has(pkg.targetHeroId));
    assert.equal(pkg.id, getMasterHeroPackageId(pkg.targetHeroId));
    assert.deepEqual(pkg.heroIds, [pkg.targetHeroId]);
    assert.ok(pkg.goldCost >= 1000 && pkg.goldCost <= 2000);
    assert.ok(pkg.shardsPerHero >= 1 && (pkg.extraShardsIfOwned ?? 0) >= 2);
  }

  for (const pkg of catalog) {
    for (const hid of pkg.heroIds) {
      assert.equal(isMasterEligibleHero(hid), true, `non-master hero leaked into ${pkg.id}: ${hid}`);
    }
  }
});

test('resolveMasterPackageById resolves valid Master packages and rejects non-master hero IDs', () => {
  assert.ok(resolveMasterPackageById(MASTER_ALLSTAR_PACKAGE_ID));
  assert.ok(resolveMasterPackageById(getMasterHeroPackageId('lyujun')));
  assert.ok(resolveMasterPackageById(getMasterHeroPackageId('gongsunzan')));

  // Non-master heroes must NEVER resolve as Master packages
  assert.equal(resolveMasterPackageById(getMasterHeroPackageId('zhaoyun')), null);
  assert.equal(resolveMasterPackageById(getMasterHeroPackageId('lubu')), null);
  assert.equal(resolveMasterPackageById(getMasterHeroPackageId('huangzhong')), null);
  assert.equal(resolveMasterPackageById('NON_EXISTENT'), null);
});
