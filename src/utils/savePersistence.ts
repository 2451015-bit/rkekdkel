import { GameSaveState } from '../types/game';

/**
 * Determines whether a save state transition represents a critical progression milestone
 * that must be persisted to localStorage synchronously without debouncing.
 */
export function shouldFlushSaveImmediately(
  prev: GameSaveState | null,
  next: GameSaveState
): boolean {
  if (!prev) return true;
  if (prev.started !== next.started) return true;
  if (prev.day !== next.day) return true;
  if ((prev.totalBattles ?? 0) !== (next.totalBattles ?? 0)) return true;
  if ((prev.totalVictories ?? 0) !== (next.totalVictories ?? 0)) return true;
  if ((prev.battleHistory?.length ?? 0) !== (next.battleHistory?.length ?? 0)) return true;
  if ((prev.highestTowerFloor ?? 0) !== (next.highestTowerFloor ?? 0)) return true;
  if (prev.lastSupplyClaimDate !== next.lastSupplyClaimDate) return true;
  if ((prev.worldBossPoints ?? 0) !== (next.worldBossPoints ?? 0)) return true;
  if ((prev.duelTotalWins ?? 0) !== (next.duelTotalWins ?? 0)) return true;
  if ((prev.duelClearedStages?.length ?? 0) !== (next.duelClearedStages?.length ?? 0)) return true;
  if ((prev.conqueredProvinceIds?.length ?? 0) !== (next.conqueredProvinceIds?.length ?? 0)) {
    return true;
  }
  if ((prev.gachaHistory?.length ?? 0) !== (next.gachaHistory?.length ?? 0)) return true;
  if ((prev.claimedAchievementIds?.length ?? 0) !== (next.claimedAchievementIds?.length ?? 0)) {
    return true;
  }
  if ((prev.warChronicle?.length ?? 0) !== (next.warChronicle?.length ?? 0)) {
    return true;
  }
  if ((prev.trainingMasteryClaims?.length ?? 0) !== (next.trainingMasteryClaims?.length ?? 0)) {
    return true;
  }
  if (prev.dailyTrainingDrills?.claimed !== next.dailyTrainingDrills?.claimed) {
    const pd = prev.dailyTrainingDrills?.claimed;
    const nd = next.dailyTrainingDrills?.claimed;
    if (
      Boolean(pd?.drill_dummy) !== Boolean(nd?.drill_dummy) ||
      Boolean(pd?.drill_sim) !== Boolean(nd?.drill_sim) ||
      Boolean(pd?.drill_battle) !== Boolean(nd?.drill_battle) ||
      Boolean(pd?.drill_upgrade) !== Boolean(nd?.drill_upgrade)
    ) {
      return true;
    }
  }
  if (prev.threeExcellencies !== next.threeExcellencies) {
    return true;
  }
  if (prev.dailyQuests?.claimed !== next.dailyQuests?.claimed) {
    const pc = prev.dailyQuests?.claimed;
    const nc = next.dailyQuests?.claimed;
    if (
      Boolean(pc?.daily_battle) !== Boolean(nc?.daily_battle) ||
      Boolean(pc?.daily_citadel) !== Boolean(nc?.daily_citadel) ||
      Boolean(pc?.daily_growth) !== Boolean(nc?.daily_growth) ||
      Boolean(pc?.daily_bond) !== Boolean(nc?.daily_bond) ||
      Boolean(pc?.daily_all) !== Boolean(nc?.daily_all)
    ) {
      return true;
    }
  }
  if (
    prev.trainingGlobalUnlocks?.rpgTraitsGlobal !== next.trainingGlobalUnlocks?.rpgTraitsGlobal ||
    prev.trainingGlobalUnlocks?.statShopGlobal !== next.trainingGlobalUnlocks?.statShopGlobal
  ) {
    return true;
  }
  if (
    (prev.trainingSeasonState?.treasuryClaimCount ?? 0) !== (next.trainingSeasonState?.treasuryClaimCount ?? 0) ||
    (prev.trainingSeasonState?.weekIndex ?? 1) !== (next.trainingSeasonState?.weekIndex ?? 1) ||
    (prev.trainingSeasonState?.savedPlans?.length ?? 0) !== (next.trainingSeasonState?.savedPlans?.length ?? 0)
  ) {
    return true;
  }
  if (
    (prev.itemEconomy?.claimedBattleRunIds?.length ?? 0) !==
      (next.itemEconomy?.claimedBattleRunIds?.length ?? 0) ||
    (prev.itemEconomy?.craftingState?.totalCraftedCount ?? 0) !==
      (next.itemEconomy?.craftingState?.totalCraftedCount ?? 0) ||
    (prev.itemEconomy?.tradeHistory?.length ?? 0) !== (next.itemEconomy?.tradeHistory?.length ?? 0) ||
    (prev.itemEconomy?.auctionState?.listings?.length ?? 0) !==
      (next.itemEconomy?.auctionState?.listings?.length ?? 0)
  ) {
    return true;
  }
  if (
    prev.roster !== next.roster &&
    Object.keys(prev.roster).length !== Object.keys(next.roster).length
  ) {
    return true;
  }
  return false;
}

export function writeSaveToStorage(storageKey: string, state: GameSaveState): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
