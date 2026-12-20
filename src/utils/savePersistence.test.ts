import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { HERO_TEMPLATES, ITEM_TEMPLATES } from '../data/gameData';
import { BuildingId, GameSaveState, HeroInstance } from '../types/game';
import { resolveOptimizedAssetUrl } from './assetUrl';
import { createEmptyDailyQuestState, validateImportedSaveJson } from './progressionLogic';
import { shouldFlushSaveImmediately, writeSaveToStorage } from './savePersistence';

const DEFAULT_BUILDINGS: Record<BuildingId, number> = {
  granary_mill: 1,
  iron_mine: 1,
  stone_quarry: 1,
  imperial_forge: 0,
  war_academy: 0,
  grand_citadel: 0,
  book_hall: 0,
  war_shrine: 0,
  cathedral: 0,
  windmill: 0,
  royal_stable: 0,
  apothecary_hall: 0,
  shadow_pavilion: 0,
  merchant_guild: 0,
};

function makeHero(id: string): HeroInstance {
  const tpl = HERO_TEMPLATES[id];
  return {
    id,
    level: 5,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 1, int: 0, ldr: 1, agi: 0 },
    promotionTier: 0,
    elementLevel: 1,
    affection: 0,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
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

function makeTestSave(overrides: Partial<GameSaveState> = {}): GameSaveState {
  const liubei = makeHero('liubei');
  const guanyu = makeHero('guanyu');
  return {
    started: true,
    day: 2,
    canAdvanceDay: false,
    gold: 1000,
    fame: 100,
    wood: 100,
    iron: 100,
    stone: 100,
    refinementStones: 5,
    classManuals: 2,
    giftWine: 2,
    recruitTickets: 1,
    promotionSeals: 3,
    masterBooks: 0,
    warlordFactionTokens: 0,
    lastSupplyCheckDate: '2026-01-01',
    lastSupplyClaimDate: null,
    accumulatedSupplyDays: 1,
    heroMaterials: {},
    buildings: { ...DEFAULT_BUILDINGS },
    formationLevels: {
      CRANE: 1,
      FISH: 1,
      SQUARE: 1,
      CRESCENT: 1,
      ARROW: 1,
      SNAKE: 1,
      ANHANG: 1,
      PURSUIT: 1,
      BAGUA: 1,
      BAISHUI: 1,
      HEXAGRAM: 1,
      IRON_BUCKET: 1,
      HWARYONG: 1,
      SAMJAE: 1,
      TAEGEUK: 1,
    },
    roster: {
      liubei,
      guanyu,
    },
    deployedIds: ['liubei', 'guanyu'],
    formationId: 'CRANE',
    formationSlots: [
      { heroId: 'liubei', row: 'FRONT', lane: 0 },
      { heroId: 'guanyu', row: 'FRONT', lane: 1 },
    ],
    inventory: [],
    bonds: {},
    unlockedSkillBooks: [],
    droppedMilitaryBooks: { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 },
    soundMuted: false,
    missionsSeed: 42,
    totalBattles: 3,
    totalVictories: 2,
    battleHistory: [],
    highestTowerFloor: 4,
    worldBossPoints: 120,
    conqueredProvinceIds: ['sili'],
    gachaHistory: [],
    claimedAchievementIds: [],
    dailyQuests: createEmptyDailyQuestState(),
    ...overrides,
  };
}

test('shouldFlushSaveImmediately flushes on critical progression milestones and debounces routine edits', () => {
  const prev = makeTestSave();

  assert.equal(shouldFlushSaveImmediately(null, prev), true);
  assert.equal(
    shouldFlushSaveImmediately(prev, { ...prev, gold: prev.gold + 50, soundMuted: true }),
    false
  );
  assert.equal(shouldFlushSaveImmediately(prev, { ...prev, started: false }), true);
  assert.equal(shouldFlushSaveImmediately(prev, { ...prev, day: prev.day + 1 }), true);
  assert.equal(
    shouldFlushSaveImmediately(prev, { ...prev, totalBattles: (prev.totalBattles ?? 0) + 1 }),
    true
  );
  assert.equal(
    shouldFlushSaveImmediately(prev, { ...prev, totalVictories: (prev.totalVictories ?? 0) + 1 }),
    true
  );
  assert.equal(
    shouldFlushSaveImmediately(prev, {
      ...prev,
      highestTowerFloor: (prev.highestTowerFloor ?? 0) + 1,
    }),
    true
  );
  assert.equal(
    shouldFlushSaveImmediately(prev, { ...prev, lastSupplyClaimDate: '2026-01-02' }),
    true
  );
  assert.equal(
    shouldFlushSaveImmediately(prev, {
      ...prev,
      worldBossPoints: (prev.worldBossPoints ?? 0) + 10,
    }),
    true
  );
  assert.equal(
    shouldFlushSaveImmediately(prev, {
      ...prev,
      conqueredProvinceIds: [...(prev.conqueredProvinceIds ?? []), 'jizhou'],
    }),
    true
  );
  assert.equal(
    shouldFlushSaveImmediately(prev, {
      ...prev,
      dailyQuests: {
        progress: prev.dailyQuests!.progress,
        claimed: { ...prev.dailyQuests!.claimed, daily_battle: true },
      },
    }),
    true
  );
  assert.equal(
    shouldFlushSaveImmediately(prev, {
      ...prev,
      roster: { ...prev.roster, zhaoyun: makeHero('zhaoyun') },
    }),
    true
  );
  // Same roster size (hero stat edit) should debounce
  assert.equal(
    shouldFlushSaveImmediately(prev, {
      ...prev,
      roster: {
        ...prev.roster,
        liubei: { ...prev.roster.liubei, exp: 99 },
      },
    }),
    false
  );
  // Collection, family chronicle, pet milestone, and jinhaeChangryongUpgraded flush immediately
  assert.equal(
    shouldFlushSaveImmediately(prev, {
      ...prev,
      collectionState: {
        acquiredHeroIds: ['liubei'],
        registeredBondSlots: {},
        completedBondIds: [],
        claimedCollectionIds: ['col_test'],
        claimedUnionIds: [],
      },
    }),
    true
  );
  assert.equal(
    shouldFlushSaveImmediately(prev, {
      ...prev,
      familyChronicle: {
        children: {},
        unionBoardAssignments: {},
        unionCoins: 50,
        promotedRank: 1,
      },
    }),
    true
  );
  assert.equal(
    shouldFlushSaveImmediately(prev, {
      ...prev,
      pets: {
        activePetId: 'jade_rabbit',
        herbFeedCount: 1,
        treatFeedCount: 0,
        lastSupplyClaimDay: 1,
        dailyRemainingActions: 2,
        pets: {} as NonNullable<GameSaveState['pets']>['pets'],
      },
    }),
    true
  );
  assert.equal(
    shouldFlushSaveImmediately(prev, {
      ...prev,
      jinhaeChangryongUpgraded: true,
    }),
    true
  );
});

test('validateImportedSaveJson accepts legacy saves with unlockedSkillBooks and repeated validation is idempotent', () => {
  const legacyRaw = JSON.stringify({
    started: true,
    day: 5,
    gold: 1200,
    food: 800,
    roster: {
      liubei: makeHero('liubei'),
    },
    bonds: {},
    unlockedSkillBooks: ['tac_fire_ploy'],
  });
  const first = validateImportedSaveJson(legacyRaw);
  assert.equal(first.ok, true);
  if (!first.ok) return;
  const second = validateImportedSaveJson(JSON.stringify(first.data));
  assert.equal(second.ok, true);
  if (!second.ok) return;
  assert.deepEqual(second.data.unlockedSkillBooks, ['tac_fire_ploy']);
  assert.equal(second.data.gold, 1200);
  assert.equal(second.data.day, 5);
});

test('writeSaveToStorage persists JSON compatible with validateImportedSaveJson', () => {
  const store = new Map<string, string>();
  const origLocalStorage = (globalThis as { localStorage?: Storage }).localStorage;
  (globalThis as { localStorage?: Storage }).localStorage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };

  try {
    const sample = makeTestSave({ gold: 2450, day: 7 });
    writeSaveToStorage('test_save_key', sample);
    const raw = store.get('test_save_key');
    assert.ok(raw);
    const validation = validateImportedSaveJson(raw);
    assert.equal(validation.ok, true);
    if (validation.ok) {
      assert.equal(validation.data.gold, 2450);
      assert.equal(validation.data.day, 7);
      assert.equal(Object.keys(validation.data.roster ?? {}).length, 2);
    }
  } finally {
    if (origLocalStorage === undefined) {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    } else {
      (globalThis as { localStorage?: Storage }).localStorage = origLocalStorage;
    }
  }
});

test('resolveOptimizedAssetUrl resolves local assets to existing .webp files while leaving external/data URLs untouched', () => {
  const repoRoot = process.cwd();
  assert.equal(resolveOptimizedAssetUrl(undefined), '');
  assert.equal(resolveOptimizedAssetUrl('data:image/png;base64,abc'), 'data:image/png;base64,abc');
  assert.equal(resolveOptimizedAssetUrl('https://example.com/a.jpg'), 'https://example.com/a.jpg');

  const sampleHeroUrl = HERO_TEMPLATES.liubei.portraitUrl;
  const webpHeroUrl = resolveOptimizedAssetUrl(sampleHeroUrl);
  assert.ok(webpHeroUrl.endsWith('.webp'));
  assert.equal(fs.existsSync(path.join(repoRoot, webpHeroUrl.slice(1))), true);

  const sampleItemUrl = Object.values(ITEM_TEMPLATES).find((i) =>
    i.imageUrl.startsWith('/src/assets/images/')
  )?.imageUrl;
  assert.ok(sampleItemUrl);
  const webpItemUrl = resolveOptimizedAssetUrl(sampleItemUrl);
  assert.ok(webpItemUrl.endsWith('.webp'));
  assert.equal(fs.existsSync(path.join(repoRoot, webpItemUrl.slice(1))), true);
});
