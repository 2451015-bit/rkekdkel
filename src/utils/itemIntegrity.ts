import { DESTINY_SOUL_RING_BY_TEMPLATE_ID } from '../data/destinySoulData';
import { ITEM_TEMPLATES } from '../data/gameData';
import type { HeroInstance, InventoryItem, ItemInscriptionId, ItemSlot } from '../types/game';

export const MAX_SAFE_ITEM_UPGRADE_LEVEL = 10;
export const MAX_SAFE_MYTHIC_ENHANCE_LEVEL = 10;
export const VALID_INSCRIPTION_IDS: ReadonlySet<ItemInscriptionId> = new Set([
  'MIGHT',
  'WISDOM',
  'BASTION',
  'SWIFT',
  'LETHAL',
]);

export const PALADIN_SHINGI_RELIC_IDS = [
  'wpn_paladin_oath_hammer',
  'arm_paladin_crusade_plate',
  'wpn_diaochan_shingi_glaive',
  'arm_diaochan_shingi_silkmail',
  'wpn_tianfeng_shingi_scroll',
  'arm_tianfeng_shingi_robe',
  'wpn_jushou_shingi_sword',
  'arm_jushou_shingi_mail',
] as const;

export const NON_SALVAGEABLE_UNIQUE_ITEM_IDS: ReadonlySet<string> = new Set([
  ...PALADIN_SHINGI_RELIC_IDS,
  ...Object.keys(DESTINY_SOUL_RING_BY_TEMPLATE_ID),
]);

const ALL_EQUIP_SLOTS: readonly ItemSlot[] = [
  'TROOP',
  'WEAPON',
  'ARMOR',
  'HELMET',
  'GAUNTLET',
  'BOOK',
  'SHIP',
  'HORSE',
  'RING',
  'FLAG',
];

let instanceSeq = 0;

/**
 * Generates collision-free inventory instanceIds even when multiple items
 * are created inside the same millisecond loop or rapid double-clicks.
 */
export function createUniqueItemInstanceId(prefix: string): string {
  instanceSeq = (instanceSeq + 1) & 0xffffff;
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${Date.now()}_${instanceSeq}_${rand}`;
}

/**
 * Returns true if the item template must never be salvaged/dismantled.
 * Protects TROOP flags, MYTHIC artifacts, and one-time forgeable Paladin/Shingi relics
 * and Destiny Soul rings whose forge flags would otherwise permanently soft-lock re-forging.
 */
export function isProtectedNonSalvageableItem(templateId: string): boolean {
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl) return true;
  if (tpl.slot === 'TROOP' || tpl.rarity === 'MYTHIC') return true;
  if (NON_SALVAGEABLE_UNIQUE_ITEM_IDS.has(templateId)) return true;
  return false;
}

export function sanitizeNonNegInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return Math.max(0, Math.floor(fallback));
  }
  return Math.max(0, Math.floor(value));
}

export function buildInventoryMap(inventory: readonly InventoryItem[]): Map<string, InventoryItem> {
  const map = new Map<string, InventoryItem>();
  for (let i = 0; i < inventory.length; i++) {
    const it = inventory[i];
    if (it?.instanceId && !map.has(it.instanceId)) {
      map.set(it.instanceId, it);
    }
  }
  return map;
}

/**
 * Validates, clamps, and deduplicates saved inventory entries.
 * Removes legacy starter troop items, malformed objects, unknown templateIds,
 * and duplicate instanceIds so React keys and equip/salvage lookups stay consistent.
 */
export function dedupeAndSanitizeInventory(rawInventory: unknown): InventoryItem[] {
  if (!Array.isArray(rawInventory)) return [];
  const seenIds = new Set<string>();
  const out: InventoryItem[] = [];

  for (let i = 0; i < rawInventory.length; i++) {
    const it = rawInventory[i] as Partial<InventoryItem> | null | undefined;
    if (!it || typeof it !== 'object') continue;
    if (typeof it.instanceId !== 'string' || !it.instanceId) continue;
    if (typeof it.templateId !== 'string' || !it.templateId) continue;
    if (it.instanceId.startsWith('start_trp_') || it.instanceId === 'starter_bonus_flag') {
      continue;
    }
    const tpl = ITEM_TEMPLATES[it.templateId];
    if (!tpl?.slot) continue;
    if (seenIds.has(it.instanceId)) continue;
    seenIds.add(it.instanceId);

    const sanitized: InventoryItem = {
      ...it,
      instanceId: it.instanceId,
      templateId: it.templateId,
      upgradeLevel: Math.min(MAX_SAFE_ITEM_UPGRADE_LEVEL, sanitizeNonNegInt(it.upgradeLevel, 0)),
    };

    if (typeof it.mythicEnhanceLevel === 'number' && Number.isFinite(it.mythicEnhanceLevel)) {
      sanitized.mythicEnhanceLevel = Math.min(
        MAX_SAFE_MYTHIC_ENHANCE_LEVEL,
        Math.max(0, Math.floor(it.mythicEnhanceLevel))
      );
    } else {
      delete sanitized.mythicEnhanceLevel;
    }

    if (typeof it.mythicEnhanceFails === 'number' && Number.isFinite(it.mythicEnhanceFails)) {
      sanitized.mythicEnhanceFails = Math.max(0, Math.floor(it.mythicEnhanceFails));
    } else {
      delete sanitized.mythicEnhanceFails;
    }

    if (it.inscription && VALID_INSCRIPTION_IDS.has(it.inscription)) {
      sanitized.inscription = it.inscription;
    } else {
      delete sanitized.inscription;
    }

    out.push(sanitized);
  }

  return out;
}

/**
 * Ensures each inventory instanceId is equipped on at most one hero, in its matching slot,
 * and respects exclusive-hero restrictions.
 */
export function sanitizeEquippedItemsForRoster(
  equippedByHero: Record<string, HeroInstance['equippedItems'] | undefined>,
  inventory: readonly InventoryItem[],
  canUseExclusive: (heroId: string, templateId: string) => boolean
): Record<string, HeroInstance['equippedItems']> {
  const invMap = buildInventoryMap(inventory);
  const claimedIds = new Set<string>();
  const out: Record<string, HeroInstance['equippedItems']> = {};

  for (const [heroId, rawEq] of Object.entries(equippedByHero)) {
    const cleanEq: HeroInstance['equippedItems'] = {};
    if (rawEq && typeof rawEq === 'object') {
      for (const eqSlot of ALL_EQUIP_SLOTS) {
        const instId = rawEq[eqSlot];
        if (typeof instId !== 'string' || !instId) continue;
        if (claimedIds.has(instId)) continue;
        const invItem = invMap.get(instId);
        if (!invItem) continue;
        const tpl = ITEM_TEMPLATES[invItem.templateId];
        if (!tpl || tpl.slot !== eqSlot) continue;
        if (!canUseExclusive(heroId, invItem.templateId)) continue;
        claimedIds.add(instId);
        cleanEq[eqSlot] = instId;
      }
    }
    out[heroId] = cleanEq;
  }

  return out;
}
