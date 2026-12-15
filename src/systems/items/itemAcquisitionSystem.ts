import { ITEM_TEMPLATES } from '../../data/gameData';
import { GameSaveState, InventoryItem } from '../../types/game';
import { ACQUISITION_PATH_LABELS, getCatalogItem } from './itemCatalog';
import {
  AcquisitionPath,
  ItemAcquisitionRecord,
  ItemEconomySaveState,
  ItemOriginMeta,
} from './itemTypes';

const MAX_ACQUISITION_HISTORY = 120;
const MAX_CLAIMED_BATTLE_RUNS = 80;
const MAX_UNIQUE_DROPS = 120;

export function canAcquireViaPath(itemId: string, path: AcquisitionPath): boolean {
  const def = getCatalogItem(itemId);
  if (!def) return false;
  return def.allowedPaths.includes(path);
}

export function isBattleRunAlreadyClaimed(
  itemEconomy: ItemEconomySaveState | undefined,
  battleRunId: string | undefined
): boolean {
  if (!battleRunId || !itemEconomy) return false;
  return (itemEconomy.claimedBattleRunIds ?? []).includes(battleRunId);
}

export function markBattleRunClaimed(
  itemEconomy: ItemEconomySaveState,
  battleRunId: string
): ItemEconomySaveState {
  if (!battleRunId) return itemEconomy;
  const existing = itemEconomy.claimedBattleRunIds ?? [];
  if (existing.includes(battleRunId)) return itemEconomy;
  return {
    ...itemEconomy,
    claimedBattleRunIds: [...existing, battleRunId].slice(-MAX_CLAIMED_BATTLE_RUNS),
  };
}

export interface GrantCatalogItemParams {
  itemId: string;
  quantity: number;
  origin: ItemOriginMeta;
  battleRunId?: string;
  markUnique?: boolean;
}

export interface GrantCatalogItemResult {
  save: GameSaveState;
  granted: boolean;
  reason?: string;
}

/**
 * 모든 신규/기존 아이템 지급의 단일 관문.
 * - 허용되지 않은 획득 경로(allowedPaths) 차단
 * - 동일 전투 battleRunId 중복 지급 방지
 * - 기존 ITEM_TEMPLATES 장비는 save.inventory와 출처 메타를 함께 보존
 * - 생활·전리품·특산품은 itemEconomy.bag에 안전 누적
 */
export function grantCatalogItemToSave(
  save: GameSaveState,
  ensureEconomy: (s: GameSaveState) => ItemEconomySaveState,
  params: GrantCatalogItemParams
): GrantCatalogItemResult {
  const { itemId, quantity, origin, battleRunId, markUnique } = params;
  const qty = Math.floor(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { save, granted: false, reason: '유효하지 않은 수량입니다.' };
  }

  const def = getCatalogItem(itemId);
  if (!def) {
    return { save, granted: false, reason: `존재하지 않는 아이템 ID(${itemId})입니다.` };
  }

  if (!canAcquireViaPath(itemId, origin.acquisitionPath)) {
    return {
      save,
      granted: false,
      reason: `[${def.name}]은(는) '${ACQUISITION_PATH_LABELS[origin.acquisitionPath].label}' 경로로 획득할 수 없습니다.`,
    };
  }

  let eco = ensureEconomy(save);
  if (battleRunId && isBattleRunAlreadyClaimed(eco, battleRunId)) {
    return {
      save,
      granted: false,
      reason: '이미 보상이 지급된 전투 실행입니다.',
    };
  }

  const nextOrigin: ItemOriginMeta = {
    ...origin,
    sourceLabel: origin.sourceLabel || def.sourceLabel,
    acquiredDay: origin.acquiredDay ?? save.day,
  };

  let nextInventory = save.inventory;
  let nextBag = eco.bag;

  if (ITEM_TEMPLATES[itemId]) {
    const added: InventoryItem[] = [];
    for (let i = 0; i < qty; i += 1) {
      added.push({
        instanceId: `${itemId}_${save.day}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}_${i}`,
        templateId: itemId,
        upgradeLevel: 0,
        origin: nextOrigin,
      });
    }
    nextInventory = [...save.inventory, ...added];
  } else {
    nextBag = {
      ...eco.bag,
      [itemId]: Math.max(0, (eco.bag[itemId] ?? 0) + qty),
    };
  }

  const record: ItemAcquisitionRecord = {
    id: `acq_${save.day}_${itemId}_${Math.random().toString(36).slice(2, 7)}`,
    itemId,
    quantity: qty,
    origin: nextOrigin,
  };

  const nextUnique =
    markUnique && !eco.claimedUniqueBattleDrops.includes(itemId)
      ? [...eco.claimedUniqueBattleDrops, itemId].slice(-MAX_UNIQUE_DROPS)
      : eco.claimedUniqueBattleDrops;

  eco = {
    ...eco,
    bag: nextBag,
    latestOrigins: {
      ...eco.latestOrigins,
      [itemId]: eco.latestOrigins[itemId] ?? nextOrigin,
    },
    claimedUniqueBattleDrops: nextUnique,
    acquisitionHistory: [...eco.acquisitionHistory, record].slice(-MAX_ACQUISITION_HISTORY),
  };

  return {
    granted: true,
    save: {
      ...save,
      inventory: nextInventory,
      itemEconomy: eco,
    },
  };
}

export function getItemOriginSummary(
  save: GameSaveState,
  itemId: string
): ItemOriginMeta | null {
  const def = getCatalogItem(itemId);
  if (!def) return null;
  const recorded = save.itemEconomy?.latestOrigins?.[itemId];
  if (recorded) return recorded;

  const invOrigin = save.inventory.find((item) => item.templateId === itemId)?.origin;
  if (invOrigin) return invOrigin;

  return {
    acquisitionPath: def.primaryPath,
    sourceLabel: def.sourceLabel,
    acquiredDay: save.day,
    lootGrade: def.lootGrade,
  };
}
