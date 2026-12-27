import assert from 'node:assert/strict';
import test from 'node:test';
import { DESTINY_SOUL_RING_BY_TEMPLATE_ID } from '../data/destinySoulData';
import { ITEM_TEMPLATES } from '../data/gameData';
import type { GameSaveState, InventoryItem } from '../types/game';
import {
  MAX_SAFE_ITEM_UPGRADE_LEVEL,
  MAX_SAFE_MYTHIC_ENHANCE_LEVEL,
  PALADIN_SHINGI_RELIC_IDS,
  buildInventoryMap,
  createUniqueItemInstanceId,
  dedupeAndSanitizeInventory,
  isProtectedNonSalvageableItem,
  sanitizeEquippedItemsForRoster,
  sanitizeNonNegInt,
} from './itemIntegrity';
import { shouldFlushSaveImmediately, writeSaveToStorage } from './savePersistence';

test('isProtectedNonSalvageableItem blocks TROOP, MYTHIC, all 8 Shingi/Paladin relics, and all 6 Destiny Soul rings', () => {
  for (const id of PALADIN_SHINGI_RELIC_IDS) {
    assert.ok(ITEM_TEMPLATES[id], `Missing relic template ${id}`);
    assert.equal(isProtectedNonSalvageableItem(id), true, `Relic ${id} must be protected from salvage`);
  }
  const ringIds = Object.keys(DESTINY_SOUL_RING_BY_TEMPLATE_ID);
  assert.ok(ringIds.length >= 6);
  for (const id of ringIds) {
    assert.ok(ITEM_TEMPLATES[id], `Missing destiny ring template ${id}`);
    assert.equal(isProtectedNonSalvageableItem(id), true, `Destiny ring ${id} must be protected from salvage`);
  }
  for (const tpl of Object.values(ITEM_TEMPLATES)) {
    if (tpl.slot === 'TROOP' || tpl.rarity === 'MYTHIC') {
      assert.equal(isProtectedNonSalvageableItem(tpl.id), true, `${tpl.id} must be protected`);
    }
  }
  // Regular salvageable weapons/armors must remain salvageable
  const normalSalvageable = Object.values(ITEM_TEMPLATES).find(
    (t) => t.slot === 'WEAPON' && (t.rarity === 'COMMON' || t.rarity === 'RARE') && !PALADIN_SHINGI_RELIC_IDS.includes(t.id as never)
  );
  assert.ok(normalSalvageable);
  assert.equal(isProtectedNonSalvageableItem(normalSalvageable.id), false);
});

test('dedupeAndSanitizeInventory drops malformed items, unknown templates, starter troops, and duplicate instanceIds, and clamps levels', () => {
  const validTpl = Object.values(ITEM_TEMPLATES).find((t) => t.slot === 'WEAPON');
  assert.ok(validTpl);
  const raw = [
    null,
    undefined,
    { instanceId: 123, templateId: validTpl.id },
    { instanceId: 'start_trp_legacy', templateId: validTpl.id },
    { instanceId: 'starter_bonus_flag', templateId: validTpl.id },
    { instanceId: 'unknown_tpl', templateId: 'does_not_exist' },
    {
      instanceId: 'dup_1',
      templateId: validTpl.id,
      upgradeLevel: 999,
      mythicEnhanceLevel: 99,
      mythicEnhanceFails: -5,
      inscription: 'INVALID_INSCRIPTION',
    },
    {
      instanceId: 'dup_1',
      templateId: validTpl.id,
      upgradeLevel: 0,
    },
    {
      instanceId: 'bad_nums',
      templateId: validTpl.id,
      upgradeLevel: Number.NaN,
      mythicEnhanceLevel: Number.POSITIVE_INFINITY,
    },
  ];
  const cleaned = dedupeAndSanitizeInventory(raw);
  assert.equal(cleaned.length, 2);
  assert.equal(cleaned[0].instanceId, 'dup_1');
  assert.equal(cleaned[0].upgradeLevel, MAX_SAFE_ITEM_UPGRADE_LEVEL);
  assert.equal(cleaned[0].mythicEnhanceLevel, MAX_SAFE_MYTHIC_ENHANCE_LEVEL);
  assert.equal(cleaned[0].mythicEnhanceFails, 0);
  assert.equal(cleaned[0].inscription, undefined);
  assert.equal(cleaned[1].instanceId, 'bad_nums');
  assert.equal(cleaned[1].upgradeLevel, 0);
  assert.equal(cleaned[1].mythicEnhanceLevel, undefined);
});

test('sanitizeEquippedItemsForRoster prevents orphaned IDs, wrong slots, exclusive violations, and cross-hero duplication', () => {
  const wpn = Object.values(ITEM_TEMPLATES).find((t) => t.slot === 'WEAPON' && !t.exclusiveHeroId);
  const arm = Object.values(ITEM_TEMPLATES).find((t) => t.slot === 'ARMOR' && !t.exclusiveHeroId);
  const exclusive = Object.values(ITEM_TEMPLATES).find((t) => t.exclusiveHeroId);
  assert.ok(wpn && arm && exclusive);

  const inv: InventoryItem[] = [
    { instanceId: 'i_wpn', templateId: wpn.id, upgradeLevel: 0 },
    { instanceId: 'i_arm', templateId: arm.id, upgradeLevel: 0 },
    { instanceId: 'i_exc', templateId: exclusive.id, upgradeLevel: 0 },
  ];

  const out = sanitizeEquippedItemsForRoster(
    {
      heroA: {
        WEAPON: 'i_wpn',
        ARMOR: 'i_wpn', // wrong slot + duplicate
        HELMET: 'missing_id', // orphan
      },
      heroB: {
        WEAPON: 'i_wpn', // already claimed by heroA
        ARMOR: 'i_arm',
        [exclusive.slot]: 'i_exc', // exclusive violation
      },
    },
    inv,
    (hid, tid) => {
      const ex = ITEM_TEMPLATES[tid]?.exclusiveHeroId;
      return !ex || ex === hid;
    }
  );

  assert.deepEqual(out.heroA, { WEAPON: 'i_wpn' });
  assert.deepEqual(out.heroB, { ARMOR: 'i_arm' });
});

test('sanitizeNonNegInt rejects NaN, Infinity, negatives, and non-numbers', () => {
  assert.equal(sanitizeNonNegInt(123.9, 5), 123);
  assert.equal(sanitizeNonNegInt(-50, 5), 0);
  assert.equal(sanitizeNonNegInt(Number.NaN, 7), 7);
  assert.equal(sanitizeNonNegInt(Number.POSITIVE_INFINITY, 7), 7);
  assert.equal(sanitizeNonNegInt('100', 12), 12);
  assert.equal(sanitizeNonNegInt(undefined, -10), 0);
});

test('createUniqueItemInstanceId produces 1000 unique IDs in tight loop', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 1000; i++) {
    const id = createUniqueItemInstanceId('test');
    assert.equal(seen.has(id), false);
    seen.add(id);
  }
  assert.equal(seen.size, 1000);
});

test('buildInventoryMap provides O(1) lookup and keeps first entry on duplicates', () => {
  const map = buildInventoryMap([
    { instanceId: 'a', templateId: 't1', upgradeLevel: 2 },
    { instanceId: 'b', templateId: 't2', upgradeLevel: 5 },
    { instanceId: 'a', templateId: 't3', upgradeLevel: 9 },
  ]);
  assert.equal(map.size, 2);
  assert.equal(map.get('a')?.templateId, 't1');
  assert.equal(map.get('b')?.upgradeLevel, 5);
  assert.equal(map.get('c'), undefined);
});

test('savePersistence defers minor economy ticks and recovers from QuotaExceededError', () => {
  const base = {
    started: true,
    day: 1,
    totalBattles: 1,
    totalVictories: 1,
    battleHistory: Array.from({ length: 50 }, (_, i) => ({ id: i })),
    gachaHistory: Array.from({ length: 50 }, (_, i) => ({ id: i })),
    warChronicle: Array.from({ length: 60 }, (_, i) => ({ id: i })),
    financeLedger: Array.from({ length: 60 }, (_, i) => ({ id: i })),
    citadelChronicle: Array.from({ length: 20 }, (_, i) => ({ id: i })),
    militaryFund: 100,
    munitions: 50,
    roster: { h1: { id: 'h1' } },
  } as unknown as GameSaveState;

  const minorTick = { ...base, militaryFund: 120, munitions: 55 } as unknown as GameSaveState;
  assert.equal(shouldFlushSaveImmediately(base, minorTick), false);

  const dayTick = { ...base, day: 2 } as unknown as GameSaveState;
  assert.equal(shouldFlushSaveImmediately(base, dayTick), true);

  const origLS = globalThis.localStorage;
  const writes: string[] = [];
  let first = true;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      setItem: (_k: string, v: string) => {
        if (first) {
          first = false;
          throw new Error('QuotaExceededError');
        }
        writes.push(v);
      },
    },
  });
  try {
    const ok = writeSaveToStorage('test_key', base);
    assert.equal(ok, true);
    assert.equal(writes.length, 1);
    const parsed = JSON.parse(writes[0]) as GameSaveState;
    assert.equal(parsed.battleHistory?.length, 25);
    assert.equal(parsed.gachaHistory?.length, 25);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: origLS,
    });
  }
});
