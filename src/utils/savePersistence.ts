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
  if (
    (prev.destinySoul?.level ?? 1) !== (next.destinySoul?.level ?? 1) ||
    Boolean(prev.destinySoul?.unlocked) !== Boolean(next.destinySoul?.unlocked)
  ) {
    return true;
  }
  if (
    prev.moonlightBondEvent !== next.moonlightBondEvent &&
    (
      (prev.moonlightBondEvent?.clearedChapterIds?.length ?? 0) !==
        (next.moonlightBondEvent?.clearedChapterIds?.length ?? 0) ||
      Boolean(prev.moonlightBondEvent?.grandRewardClaimed) !==
        Boolean(next.moonlightBondEvent?.grandRewardClaimed) ||
      (prev.moonlightBondEvent?.unlockedEndingIds?.length ?? 0) !==
        (next.moonlightBondEvent?.unlockedEndingIds?.length ?? 0)
    )
  ) {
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
  if (prev.collectionState !== next.collectionState) {
    const pc = prev.collectionState;
    const nc = next.collectionState;
    if (
      (pc?.acquiredHeroIds?.length ?? 0) !== (nc?.acquiredHeroIds?.length ?? 0) ||
      (pc?.completedBondIds?.length ?? 0) !== (nc?.completedBondIds?.length ?? 0) ||
      (pc?.claimedCollectionIds?.length ?? 0) !== (nc?.claimedCollectionIds?.length ?? 0) ||
      (pc?.claimedUnionIds?.length ?? 0) !== (nc?.claimedUnionIds?.length ?? 0)
    ) {
      return true;
    }
  }
  if (prev.familyChronicle !== next.familyChronicle) {
    const pf = prev.familyChronicle;
    const nf = next.familyChronicle;
    if (
      Object.keys(pf?.children ?? {}).length !== Object.keys(nf?.children ?? {}).length ||
      (pf?.promotedRank ?? 0) !== (nf?.promotedRank ?? 0) ||
      (pf?.unionCoins ?? 0) !== (nf?.unionCoins ?? 0)
    ) {
      return true;
    }
  }
  if (prev.pets !== next.pets) {
    const pp = prev.pets;
    const np = next.pets;
    if (
      pp?.activePetId !== np?.activePetId ||
      (pp?.lastSupplyClaimDay ?? 0) !== (np?.lastSupplyClaimDay ?? 0) ||
      (pp?.herbFeedCount ?? 0) !== (np?.herbFeedCount ?? 0) ||
      (pp?.treatFeedCount ?? 0) !== (np?.treatFeedCount ?? 0)
    ) {
      return true;
    }
  }
  if (Boolean(prev.jinhaeChangryongUpgraded) !== Boolean(next.jinhaeChangryongUpgraded)) {
    return true;
  }
  if (
    (prev.lastFinanceSettleDay ?? 0) !== (next.lastFinanceSettleDay ?? 0) ||
    (prev.financeLedger?.length ?? 0) !== (next.financeLedger?.length ?? 0) ||
    (prev.castleBattleHistory?.length ?? 0) !== (next.castleBattleHistory?.length ?? 0)
  ) {
    return true;
  }
  if (prev.caravanGuild !== next.caravanGuild) {
    const pg = prev.caravanGuild;
    const ng = next.caravanGuild;
    if (
      (pg?.settlementHistory?.length ?? 0) !== (ng?.settlementHistory?.length ?? 0) ||
      (pg?.lastSettlementDay ?? 0) !== (ng?.lastSettlementDay ?? 0) ||
      pg?.autoSettleOnDay !== ng?.autoSettleOnDay ||
      pg?.settlementCycleDays !== ng?.settlementCycleDays
    ) {
      return true;
    }
  }
  if (prev.stableFeedStorage !== next.stableFeedStorage) {
    const ps = prev.stableFeedStorage;
    const ns = next.stableFeedStorage;
    if (
      (ps?.lastAutoFeedDay ?? 0) !== (ns?.lastAutoFeedDay ?? 0) ||
      ps?.autoFeedEnabled !== ns?.autoFeedEnabled
    ) {
      return true;
    }
  }
  if (prev.chisoIndustry !== next.chisoIndustry) {
    const pi = prev.chisoIndustry;
    const ni = next.chisoIndustry;
    const prevLevelsSum = Object.values(pi?.fieldLevels ?? {}).reduce((a, b) => a + (b || 0), 0) +
      Object.values(pi?.workshopLevels ?? {}).reduce((a, b) => a + (b || 0), 0);
    const nextLevelsSum = Object.values(ni?.fieldLevels ?? {}).reduce((a, b) => a + (b || 0), 0) +
      Object.values(ni?.workshopLevels ?? {}).reduce((a, b) => a + (b || 0), 0);
    if (
      prevLevelsSum !== nextLevelsSum ||
      (pi?.placedFurnitureIds?.length ?? 0) !== (ni?.placedFurnitureIds?.length ?? 0) ||
      (pi?.lastResetDay ?? 0) !== (ni?.lastResetDay ?? 0)
    ) {
      return true;
    }
  }
  return false;
}

function buildCompactSaveForQuota(state: GameSaveState): GameSaveState {
  return {
    ...state,
    battleHistory: Array.isArray(state.battleHistory) ? state.battleHistory.slice(0, 25) : [],
    gachaHistory: Array.isArray(state.gachaHistory) ? state.gachaHistory.slice(0, 25) : [],
    warChronicle: Array.isArray(state.warChronicle) ? state.warChronicle.slice(0, 40) : [],
    financeLedger: Array.isArray(state.financeLedger) ? state.financeLedger.slice(0, 30) : [],
    citadelChronicle: Array.isArray(state.citadelChronicle) ? state.citadelChronicle.slice(0, 6) : [],
  };
}

export function writeSaveToStorage(storageKey: string, state: GameSaveState): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    try {
      const compact = buildCompactSaveForQuota(state);
      localStorage.setItem(storageKey, JSON.stringify(compact));
      return true;
    } catch {
      return false;
    }
  }
}
