import {
  CASTLE_BUILDINGS,
  ENEMY_TEMPLATES,
  FORMATIONS,
  HERO_TEMPLATES,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
} from '../data/gameData';
import {
  ACHIEVEMENT_DEFS,
  DAILY_QUEST_DEFS,
  MAX_DAILY_SWEEPS,
} from '../data/progressionData';
import {
  IMPERIAL_EVENT_DEFS,
  IMPERIAL_RANKS,
  PROVINCE_DEFS,
  PROVINCE_TIER_DOMESTIC_CONFIG,
  STRATEGY_TECH_DEFS,
  WORLD_BOSS_DEFS,
} from '../data/strategyExpansionData';
import {
  BuildingId,
  CitadelCivicActionId,
  CitadelDispatchMissionId,
  CitadelDispatchSlot,
  CitadelEdictId,
  DailyQuestId,
  DailyQuestState,
  DerivedStats,
  FormationId,
  FormationSlot,
  GameSaveState,
  HeroInstance,
  ImperialRankDef,
  MasterTreasureMaterialId,
  MilitaryBookGrade,
  MissionDef,
  MissionDifficulty,
  ProvinceControlState,
  ProvinceDef,
  ProgressionRewardBundle,
  StrategyTechDef,
  TerrainType,
  TroopFamily,
  WarChronicleCategory,
  WarChronicleEntry,
  WorldBossDef,
} from '../types/game';
import {
  MILITARY_BOOK_GRADE_BY_DIFFICULTY,
  applyBookExpGain,
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  evaluateCollections,
  evaluateEquipmentSetResonance,
  evaluateThreeExcellencies,
  getBuildingOfficerSynergy,
  getCitadelTotalLevel,
  getFormationMatchup,
  getHeroActiveTroopClass,
  getSquadSynergySummary,
  getSweepMasterTreasureDrops,
  mergeMasterTreasureMaterials,
  normalizeCommandSeals,
  normalizeHorseItems,
  normalizeSpecialRegiments,
  normalizeStrategicFlags,
  normalizeWarArts,
} from './combatMath';
import { evaluateNationalOfficers } from '../systems/governance/officerSystem';
import { getActiveNationalPolicy } from '../systems/governance/policySystem';
import { getHeroDomesticStats } from '../systems/rpg/heroGrowthSystem';
import { evaluateFamilyUnion } from '../data/familyUnionData';
import {
  computeUnifiedCollectionBonuses,
  normalizeUnifiedCollectionState,
} from './collectionSystem';
import { SimPartyPreset, SimResult, simulateBattle } from './battleSim';

export function createEmptyDailyQuestState(): DailyQuestState {
  return {
    progress: {
      daily_battle: 0,
      daily_citadel: 0,
      daily_growth: 0,
      daily_bond: 0,
      daily_all: 0,
    },
    claimed: {
      daily_battle: false,
      daily_citadel: false,
      daily_growth: false,
      daily_bond: false,
      daily_all: false,
    },
  };
}

export function normalizeDailyQuestState(raw?: DailyQuestState): DailyQuestState {
  const base = createEmptyDailyQuestState();
  if (!raw) return base;
  const p = { ...base.progress, ...(raw.progress ?? {}) };
  const c = { ...base.claimed, ...(raw.claimed ?? {}) };
  const subIds: DailyQuestId[] = ['daily_battle', 'daily_citadel', 'daily_growth', 'daily_bond'];
  const completedCount = subIds.filter((id) => (p[id] ?? 0) >= 1).length;
  p.daily_all = completedCount;
  return { progress: p, claimed: c };
}

export function incrementDailyQuest(
  raw: DailyQuestState | undefined,
  questId: Exclude<DailyQuestId, 'daily_all'>,
  delta = 1
): DailyQuestState {
  const cur = normalizeDailyQuestState(raw);
  const nextProgress = {
    ...cur.progress,
    [questId]: Math.min(10, (cur.progress[questId] ?? 0) + delta),
  };
  const subIds: DailyQuestId[] = ['daily_battle', 'daily_citadel', 'daily_growth', 'daily_bond'];
  nextProgress.daily_all = subIds.filter((id) => (nextProgress[id] ?? 0) >= 1).length;
  return {
    progress: nextProgress,
    claimed: cur.claimed,
  };
}

export function applyProgressionReward(
  save: GameSaveState,
  reward: ProgressionRewardBundle
): GameSaveState {
  const prevBooks = save.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 };
  const prevBag = normalizeHorseItems(save.horseItems);
  return {
    ...save,
    gold: save.gold + (reward.gold ?? 0),
    fame: save.fame + (reward.fame ?? 0),
    refinementStones: save.refinementStones + (reward.stones ?? 0),
    recruitTickets: save.recruitTickets + (reward.tickets ?? 0),
    promotionSeals: save.promotionSeals + (reward.seals ?? 0),
    masterBooks: (save.masterBooks ?? 0) + (reward.masterBooks ?? 0),
    trainingTokens: (save.trainingTokens ?? 0) + (reward.trainingTokens ?? 0),
    giftWine: save.giftWine + (reward.giftWine ?? 0),
    classManuals: save.classManuals + (reward.classManuals ?? 0),
    wood: save.wood + (reward.wood ?? 0),
    iron: save.iron + (reward.iron ?? 0),
    stone: save.stone + (reward.stoneMat ?? 0),
    droppedMilitaryBooks: {
      LOW: (prevBooks.LOW ?? 0) + (reward.lowBooks ?? 0),
      MID: (prevBooks.MID ?? 0) + (reward.midBooks ?? 0),
      HIGH: (prevBooks.HIGH ?? 0) + (reward.highBooks ?? 0),
      LEGEND: (prevBooks.LEGEND ?? 0) + (reward.legendBooks ?? 0),
    },
    dismantledSkillFragments: (save.dismantledSkillFragments ?? 0) + (reward.fragments ?? 0),
    horseItems: {
      ...prevBag,
      summonTicket: (prevBag.summonTicket ?? 0) + (reward.horseSummon ?? 0),
      feed: (prevBag.feed ?? 0) + (reward.horseFeed ?? 0),
    },
    ...(reward.masterTreasureMaterials
      ? {
          masterTreasureMaterials: mergeMasterTreasureMaterials(
            save.masterTreasureMaterials,
            reward.masterTreasureMaterials
          ),
        }
      : {}),
  };
}

export function computeAchievementProgress(save: GameSaveState): Record<string, number> {
  const heroes = Object.values(save.roster);
  const heroCount = heroes.length;
  const maxPromoTier = heroes.reduce((mx, h) => Math.max(mx, h.promotionTier ?? 0), 0);
  const totalBattlesWonFromHeroes = heroes.reduce((sum, h) => sum + (h.battlesWon ?? 0), 0);
  const totalKillsFromHeroes = heroes.reduce((sum, h) => sum + (h.kills ?? 0), 0);
  const totalWins = Math.max(save.totalVictories ?? 0, totalBattlesWonFromHeroes);
  const totalKills = Math.max(save.totalKills ?? 0, totalKillsFromHeroes);
  const maxDiff = save.highestDifficultyCleared ?? 0;
  const maxTower = save.highestTowerFloor ?? 0;

  const totalBuildingLv = (Object.keys(CASTLE_BUILDINGS) as BuildingId[]).reduce(
    (sum, bid) => sum + (save.buildings?.[bid] ?? 0),
    0
  );
  const maxBondLv3Count = Object.values(save.bonds ?? {}).filter((b) => (b.level ?? 0) >= 3).length;
  const itemCount = save.inventory?.length ?? 0;
  const maxHorseLv = (save.horses ?? []).reduce((mx, h) => Math.max(mx, h.level ?? 1), 0);
  const conqueredCount = (save.conqueredProvinceIds ?? []).length;
  const totalTechLv = Object.values(save.strategyTechLevels ?? {}).reduce((s, lv) => s + (lv ?? 0), 0);
  const wbWins = save.worldBossWins ?? 0;
  const eventsResolved = save.imperialEventsResolved ?? 0;
  const samgongEval = evaluateThreeExcellencies(save.threeExcellencies, save.roster);
  const colEval = evaluateCollections(save.roster, save.inventory ?? []);
  let hasAnyEquipSet = 0;
  let maxEquipSetTier = 0;
  for (const h of heroes) {
    const res = evaluateEquipmentSetResonance(h, save.inventory ?? []);
    if (res.activeSets.length > 0) hasAnyEquipSet = 1;
    if (res.maxActiveTierPieces > maxEquipSetTier) maxEquipSetTier = res.maxActiveTierPieces;
  }
  const chronicleCount = (save.warChronicle ?? []).length;
  const cmdTacticUses = save.commanderTacticUsageCount ?? 0;
  const activePresetPlacements =
    save.familyChronicle?.presets?.[save.familyChronicle?.activePresetId ?? 'preset_1']?.placements?.length ?? 0;
  const legacyUnionCount = Object.values(save.familyChronicle?.unionBoardAssignments ?? {}).filter(
    (v) => Array.isArray(v) && v.length > 0
  ).length;
  const unionAssignedCount = Math.max(activePresetPlacements, legacyUnionCount);
  const unlockedWarArtCount = Object.values(normalizeWarArts(save.warArts)).filter((w) => w.unlocked).length;

  return {
    ach_win_1: totalWins,
    ach_win_10: totalWins,
    ach_win_30: totalWins,
    ach_kills_50: totalKills,
    ach_kills_200: totalKills,
    ach_diff_5: maxDiff,
    ach_diff_8: maxDiff,
    ach_diff_12: maxDiff,
    ach_tower_5: maxTower,
    ach_tower_15: maxTower,
    ach_tower_30: maxTower,
    ach_tower_40: maxTower,
    ach_tower_50: maxTower,
    ach_hero_6: heroCount,
    ach_hero_15: heroCount,
    ach_hero_30: heroCount,
    ach_hero_45: heroCount,
    ach_promo_b: maxPromoTier,
    ach_promo_s: maxPromoTier,
    ach_citadel_12: totalBuildingLv,
    ach_citadel_35: totalBuildingLv,
    ach_citadel_65: totalBuildingLv,
    ach_bond_1: maxBondLv3Count,
    ach_items_10: itemCount,
    ach_horse_lv5: maxHorseLv,
    ach_prov_3: conqueredCount,
    ach_prov_6: conqueredCount,
    ach_prov_12: conqueredCount,
    ach_tech_8: totalTechLv,
    ach_tech_24: totalTechLv,
    ach_wb_win_1: wbWins,
    ach_event_5: eventsResolved,
    ach_samgong_3: samgongEval.appointedCount,
    ach_samgong_rank: samgongEval.totalRank,
    ach_equip_set_1: hasAnyEquipSet,
    ach_equip_set_full: maxEquipSetTier,
    ach_collection_8: colEval.completedCount,
    ach_chronicle_10: chronicleCount,
    ach_cmd_tactic_20: cmdTacticUses,
    ach_union_all: unionAssignedCount,
    ach_war_art_5: unlockedWarArtCount,
  };
}

export function getClaimableRewardsCount(save: GameSaveState): {
  dailyCount: number;
  achievementCount: number;
  total: number;
} {
  const dq = normalizeDailyQuestState(save.dailyQuests);
  const dailyCount = DAILY_QUEST_DEFS.filter(
    (def) => (dq.progress[def.id] ?? 0) >= def.target && !dq.claimed[def.id]
  ).length;

  const claimedSet = new Set(save.claimedAchievementIds ?? []);
  const achProgress = computeAchievementProgress(save);
  const achievementCount = ACHIEVEMENT_DEFS.filter(
    (def) => (achProgress[def.id] ?? 0) >= def.target && !claimedSet.has(def.id)
  ).length;

  return {
    dailyCount,
    achievementCount,
    total: dailyCount + achievementCount,
  };
}

export function scoreUnitPower(stats: DerivedStats): number {
  const offense = Math.max(stats.atk, stats.mag);
  return Math.round(
    stats.maxHp * 0.62 +
      offense * 2.5 +
      stats.def * 1.9 +
      stats.spd * 2.1 +
      stats.critRate * 5 +
      stats.evadeRate * 3.5
  );
}

export function calculateHeroCombatPower(
  hero: HeroInstance,
  save: GameSaveState,
  row: 'FRONT' | 'BACK' = 'FRONT'
): number {
  const colEval = evaluateCollections(save.roster, save.inventory);
  const squadSynergies = getSquadSynergySummary(save.deployedIds);
  const synAtkPct = squadSynergies.reduce((acc, s) => acc + s.atkPct, 0);
  const synMagPct = squadSynergies.reduce((acc, s) => acc + s.magPct, 0);
  const synDefPct = squadSynergies.reduce((acc, s) => acc + s.defPct, 0);
  const synHpPct = squadSynergies.reduce((acc, s) => acc + s.hpPct, 0);
  const synCrit = squadSynergies.reduce((acc, s) => acc + s.critBonus, 0);
  const effectiveFormId: FormationId = hero.formationId ?? save.formationId;
  const familyUnionBonuses = evaluateFamilyUnion(save).bonuses;
  const unifiedCollectionBonuses = computeUnifiedCollectionBonuses(
    normalizeUnifiedCollectionState(save.collectionState, save.roster, save.bonds)
  );
  const res = calculateHeroCoreAndDerived(hero, save.inventory, save.buildings, {
    formationId: effectiveFormId,
    formationLevel: save.formationLevels?.[effectiveFormId] ?? 1,
    row,
    collectionBonuses: colEval.bonuses,
    squadCritBonus: synCrit,
    squadAtkPct: synAtkPct,
    squadMagPct: synMagPct,
    squadDefPct: synDefPct,
    squadHpPct: synHpPct,
    roster: save.roster,
    bonds: save.bonds,
    deployedIds: save.deployedIds,
    activeCitadelEdicts: save.activeCitadelEdicts,
    specialRegiments: save.specialRegiments,
    strategicFlags: save.strategicFlags,
    warArts: save.warArts,
    commandSeals: save.commandSeals,
    horses: save.horses,
    masterTreasures: save.masterTreasures,
    equippedMasterTreasures: save.equippedMasterTreasures,
    rpgTraitLevels: save.rpgTraitLevels,
    heroStatShopLevels: save.heroStatShopLevels,
    familyUnionBonuses,
    unifiedCollectionBonuses,
    threeExcellencies: save.threeExcellencies,
    paladinSanctuary: save.paladinSanctuary,
    citadelGovernance: {
      assignments: save.citadelAssignments,
      roster: save.roster,
      councilStrategistId: save.citadelCouncilStrategistId,
      publicOrder: save.citadelPublicOrder,
      popularSupport: save.citadelPopularSupport,
      day: save.day,
      policyId: save.citadelPolicy ?? 'BALANCED',
      strategyTechLevels: save.strategyTechLevels,
      conqueredProvinceIds: save.conqueredProvinceIds,
      threeExcellencies: save.threeExcellencies,
      gukgiBenefitLevels: save.gukgiBenefitLevels,
    },
  });
  return scoreUnitPower(res.derived);
}

export interface TacticalComparisonReport {
  allyPower: number;
  enemyPower: number;
  ratio: number;
  verdict: 'DOMINANT' | 'FAVORABLE' | 'EVEN' | 'RISKY';
  verdictLabel: string;
  verdictColor: string;
  formationTip: string;
  troopTip: string;
}

export function evaluateExpeditionMatchup(
  save: GameSaveState,
  mission: MissionDef
): TacticalComparisonReport {
  const slots: FormationSlot[] = save.formationSlots ?? [];
  const colEval = evaluateCollections(save.roster, save.inventory);
  const squadSynergies = getSquadSynergySummary(save.deployedIds);
  const synAtkPct = squadSynergies.reduce((acc, s) => acc + s.atkPct, 0);
  const synMagPct = squadSynergies.reduce((acc, s) => acc + s.magPct, 0);
  const synDefPct = squadSynergies.reduce((acc, s) => acc + s.defPct, 0);
  const synHpPct = squadSynergies.reduce((acc, s) => acc + s.hpPct, 0);
  const synCrit = squadSynergies.reduce((acc, s) => acc + s.critBonus, 0);

  let allyPower = 0;
  const allyFamilies = new Set<TroopFamily>();
  const allyForms = new Set<FormationId>();
  const familyUnionBonuses = evaluateFamilyUnion(save).bonuses;
  const unifiedCollectionBonuses = computeUnifiedCollectionBonuses(
    normalizeUnifiedCollectionState(save.collectionState, save.roster, save.bonds)
  );

  for (const sl of slots) {
    const hero = save.roster[sl.heroId];
    if (!hero) continue;
    const fId: FormationId = hero.formationId ?? save.formationId;
    allyForms.add(fId);
    const res = calculateHeroCoreAndDerived(hero, save.inventory, save.buildings, {
      formationId: fId,
      formationLevel: save.formationLevels?.[fId] ?? 1,
      row: sl.row,
      collectionBonuses: colEval.bonuses,
      squadCritBonus: synCrit,
      squadAtkPct: synAtkPct,
      squadMagPct: synMagPct,
      squadDefPct: synDefPct,
      squadHpPct: synHpPct,
      roster: save.roster,
      bonds: save.bonds,
      deployedIds: save.deployedIds,
      activeCitadelEdicts: save.activeCitadelEdicts,
      specialRegiments: save.specialRegiments,
      strategicFlags: save.strategicFlags,
      warArts: save.warArts,
      commandSeals: save.commandSeals,
      horses: save.horses,
      masterTreasures: save.masterTreasures,
      equippedMasterTreasures: save.equippedMasterTreasures,
      rpgTraitLevels: save.rpgTraitLevels,
      heroStatShopLevels: save.heroStatShopLevels,
      familyUnionBonuses,
      unifiedCollectionBonuses,
      trainingBattlefieldBuffId: mission.trainingBattlefieldBuffId,
      activeTrainingSupplyId: save.activeTrainingSupplyId,
      threeExcellencies: save.threeExcellencies,
      paladinSanctuary: save.paladinSanctuary,
      citadelGovernance: {
        assignments: save.citadelAssignments,
        roster: save.roster,
        councilStrategistId: save.citadelCouncilStrategistId,
        publicOrder: save.citadelPublicOrder,
        popularSupport: save.citadelPopularSupport,
        day: save.day,
        policyId: save.citadelPolicy ?? 'BALANCED',
        strategyTechLevels: save.strategyTechLevels,
        conqueredProvinceIds: save.conqueredProvinceIds,
        threeExcellencies: save.threeExcellencies,
        gukgiBenefitLevels: save.gukgiBenefitLevels,
      },
    });
    allyPower += scoreUnitPower(res.derived);
    allyFamilies.add(TROOP_CLASSES[hero.troopClass]?.family ?? 'SPEAR');
  }

  let enemyPower = 0;
  const enemyFamilyCounts: Partial<Record<TroopFamily, number>> = {};
  for (const en of mission.enemies) {
    const derived = calculateEnemyDerived(
      en.enemyTemplateId,
      en.troopClass,
      en.level,
      en.isBoss,
      mission.difficulty
    );
    enemyPower += scoreUnitPower(derived);
    const fam = TROOP_CLASSES[en.troopClass]?.family ?? 'SPEAR';
    enemyFamilyCounts[fam] = (enemyFamilyCounts[fam] ?? 0) + 1;
  }

  const ratio = enemyPower > 0 ? allyPower / enemyPower : 1;
  let verdict: TacticalComparisonReport['verdict'] = 'EVEN';
  let verdictLabel = '백중세 · 전술 승부';
  let verdictColor = '#F2C15A';
  if (slots.length === 0) {
    verdict = 'RISKY';
    verdictLabel = '출정 장수 미편성';
    verdictColor = '#F06A59';
  } else if (ratio >= 1.25) {
    verdict = 'DOMINANT';
    verdictLabel = '압도 우세';
    verdictColor = '#5ED098';
  } else if (ratio >= 1.02) {
    verdict = 'FAVORABLE';
    verdictLabel = '전력 우위';
    verdictColor = '#6BB5F5';
  } else if (ratio < 0.82) {
    verdict = 'RISKY';
    verdictLabel = '전력 열세 · 주의';
    verdictColor = '#F06A59';
  }

  const enemyFormId: FormationId = mission.enemyFormationId ?? 'SQUARE';
  const enemyFormDef = FORMATIONS[enemyFormId];
  const primaryAllyForm = Array.from(allyForms)[0] ?? save.formationId;
  const matchup = getFormationMatchup(primaryAllyForm, enemyFormId);

  let formationTip = '';
  if (matchup.relation === 'ADVANTAGE') {
    formationTip = `진형 상성 유리 (${FORMATIONS[primaryAllyForm].name.split(' ')[0]} > ${enemyFormDef.name.split(' ')[0]})`;
  } else if (matchup.relation === 'DISADVANTAGE') {
    const counters = enemyFormDef.weakToList.map((f) => FORMATIONS[f].name.replace('진', '')).join('·');
    formationTip = `진형 불리 · 추천 전환: ${counters}`;
  } else {
    const counters = enemyFormDef.weakToList.slice(0, 2).map((f) => FORMATIONS[f].name.replace('진', '')).join('·');
    formationTip = `진형 호각 · 유리 진형: ${counters}`;
  }

  const dominantEnemyFam = (Object.entries(enemyFamilyCounts).sort(
    (a, b) => (b[1] ?? 0) - (a[1] ?? 0)
  )[0]?.[0] ?? 'SPEAR') as TroopFamily;
  const counterFamilyMap: Record<TroopFamily, TroopFamily> = {
    CAVALRY: 'SPEAR',
    SPEAR: 'GUARDIAN',
    GUARDIAN: 'ARCHER',
    ARCHER: 'CAVALRY',
    STRATEGIST: 'CAVALRY',
  };
  const recFam = counterFamilyMap[dominantEnemyFam];
  const hasCounter = allyFamilies.has(recFam);
  const troopTip = hasCounter
    ? `적 주력 ${TROOP_FAMILY_NAMES[dominantEnemyFam]} 대응 병종(${TROOP_FAMILY_NAMES[recFam]}) 편성됨`
    : `적 주력 ${TROOP_FAMILY_NAMES[dominantEnemyFam]} 대비 → ${TROOP_FAMILY_NAMES[recFam]} 배치 권장`;

  return {
    allyPower,
    enemyPower,
    ratio,
    verdict,
    verdictLabel,
    verdictColor,
    formationTip,
    troopTip,
  };
}

export function buildQuickSweepOutcome(params: {
  mission: MissionDef;
  activeCitadelEdicts?: CitadelEdictId[];
  lootBonusPct?: number;
}): {
  gold: number;
  fame: number;
  stones: number;
  wood: number;
  iron: number;
  stoneMat: number;
  bookGrade: MilitaryBookGrade;
  bookCount: number;
  masterBooks: number;
  masterTreasureMaterials: Partial<Record<MasterTreasureMaterialId, number>>;
} {
  const { mission, activeCitadelEdicts = [], lootBonusPct = 0 } = params;
  const hasSpoilsEdict = activeCitadelEdicts.includes('SPOILS_HUNTER');
  const mult = 0.85 * (1 + lootBonusPct / 100) * (hasSpoilsEdict ? 1.2 : 1);
  const bookGrade: MilitaryBookGrade =
    MILITARY_BOOK_GRADE_BY_DIFFICULTY[mission.difficulty] ?? 'LOW';
  const bookCount = mission.difficulty >= 6 ? 2 : 1;

  return {
    gold: Math.round(mission.rewardsPreview.gold * mult),
    fame: Math.round(mission.rewardsPreview.fame * 0.85),
    stones: Math.max(1, Math.round(mission.rewardsPreview.stones * (hasSpoilsEdict ? 1.2 : 0.9))),
    wood: Math.round(mission.rewardsPreview.wood * 0.85),
    iron: Math.round(mission.rewardsPreview.iron * 0.85),
    stoneMat: Math.round(mission.rewardsPreview.stoneMat * 0.85),
    bookGrade,
    bookCount,
    masterBooks: mission.difficulty >= 5 ? 25 + (mission.difficulty - 5) * 10 : 0,
    masterTreasureMaterials: getSweepMasterTreasureDrops(mission),
  };
}

export function getMaxDailySweeps(save: GameSaveState): number {
  const peaceLv = save.strategyTechLevels?.tech_gov_peace ?? 0;
  return MAX_DAILY_SWEEPS + (peaceLv >= 4 ? 3 : peaceLv >= 2 ? 2 : peaceLv >= 1 ? 1 : 0);
}

export function canSweepMission(
  save: GameSaveState,
  mission: MissionDef
): { ok: boolean; remaining: number; maxSweeps: number; reason?: string } {
  const maxSweeps = getMaxDailySweeps(save);
  const used = save.dailySweepsUsed ?? 0;
  const remaining = Math.max(0, maxSweeps - used);
  if ((save.formationSlots?.length ?? 0) === 0) {
    return { ok: false, remaining, maxSweeps, reason: '출정 편성에 최소 1명의 장수가 필요합니다.' };
  }
  if (remaining <= 0) {
    return { ok: false, remaining: 0, maxSweeps, reason: `금일 소탕 횟수(${maxSweeps}회)를 모두 사용했습니다. 하루를 보내면 초기화됩니다.` };
  }
  if (mission.towerFloor) {
    if ((save.highestTowerFloor ?? 0) < mission.towerFloor) {
      return { ok: false, remaining, maxSweeps, reason: '최초 돌파한 비무탑 층만 소탕할 수 있습니다.' };
    }
    return { ok: true, remaining, maxSweeps };
  }
  const clearedDiffs = save.clearedDifficulties ?? [];
  if (!clearedDiffs.includes(mission.difficulty)) {
    return { ok: false, remaining, maxSweeps, reason: '해당 난이도 이상을 직접 1회 이상 승리해야 소탕이 해금됩니다.' };
  }
  return { ok: true, remaining, maxSweeps };
}

export function getImperialRank(conqueredProvinceIds: string[] = []): {
  current: ImperialRankDef;
  next: ImperialRankDef | null;
  conqueredCount: number;
} {
  const count = conqueredProvinceIds.length;
  let current = IMPERIAL_RANKS[0];
  for (const r of IMPERIAL_RANKS) {
    if (count >= r.requiredProvinces) current = r;
  }
  const next = IMPERIAL_RANKS.find((r) => r.rank === current.rank + 1) ?? null;
  return { current, next, conqueredCount: count };
}

export function getProvinceDomesticConfig(prov: Pick<ProvinceDef, 'tier'>) {
  return PROVINCE_TIER_DOMESTIC_CONFIG[prov.tier] ?? PROVINCE_TIER_DOMESTIC_CONFIG[1];
}

export function normalizeProvinceStates(
  conqueredProvinceIds: string[] = [],
  rawStates?: Record<string, ProvinceControlState>
): Record<string, ProvinceControlState> {
  const out: Record<string, ProvinceControlState> = {};
  for (const id of conqueredProvinceIds) {
    const existing = rawStates?.[id];
    out[id] = {
      order:
        typeof existing?.order === 'number' && Number.isFinite(existing.order)
          ? Math.max(0, Math.min(100, Math.round(existing.order)))
          : 78,
      domesticLv:
        typeof existing?.domesticLv === 'number' && Number.isFinite(existing.domesticLv)
          ? Math.max(1, Math.min(5, Math.round(existing.domesticLv)))
          : 1,
      patrolledToday: Boolean(existing?.patrolledToday),
      pacifiedToday: Boolean(existing?.pacifiedToday),
      developedToday: Boolean(existing?.developedToday),
    };
  }
  return out;
}

export function computeProvinceRebellionChancePct(
  prov: Pick<ProvinceDef, 'tier'>,
  state?: ProvinceControlState
): number {
  const cfg = getProvinceDomesticConfig(prov);
  const order = state?.order ?? 78;
  const domesticLv = state?.domesticLv ?? 1;
  if (order >= cfg.rebellionThreshold + 20) return 0;
  if (order >= cfg.rebellionThreshold) {
    return Math.max(2, Math.round(cfg.rebellionBasePct * 0.25) - (domesticLv - 1));
  }
  const deficitRatio = (cfg.rebellionThreshold - order) / Math.max(1, cfg.rebellionThreshold);
  const rawPct = cfg.rebellionBasePct + deficitRatio * (26 + prov.tier * 10) - (domesticLv - 1) * 2;
  return Math.max(2, Math.min(85, Math.round(rawPct)));
}

export function resolveProvinceDailyTurn(params: {
  conqueredProvinceIds: string[];
  provinceStates?: Record<string, ProvinceControlState>;
  rebelliousProvinceIds?: string[];
  citadelOrderBonus?: number;
  seedDay: number;
}): {
  nextConqueredIds: string[];
  nextStates: Record<string, ProvinceControlState>;
  nextRebelliousIds: string[];
  rebelledProvinceNames: string[];
} {
  const normalized = normalizeProvinceStates(params.conqueredProvinceIds, params.provinceStates);
  const rebSet = new Set(params.rebelliousProvinceIds ?? []);
  const nextConqueredIds: string[] = [];
  const nextStates: Record<string, ProvinceControlState> = {};
  const rebelledProvinceNames: string[] = [];
  const citadelBonus = params.citadelOrderBonus ?? 0;

  params.conqueredProvinceIds.forEach((id, idx) => {
    const prov = PROVINCE_DEFS.find((p) => p.id === id);
    if (!prov) return;
    const cfg = getProvinceDomesticConfig(prov);
    const cur = normalized[id];
    const nextOrder = Math.max(
      10,
      Math.min(100, cur.order - cfg.dailyOrderDecay + Math.floor(cur.domesticLv / 2) + citadelBonus)
    );
    const updatedState: ProvinceControlState = {
      order: nextOrder,
      domesticLv: cur.domesticLv,
      patrolledToday: false,
      pacifiedToday: false,
      developedToday: false,
    };
    const rebChance = computeProvinceRebellionChancePct(prov, updatedState);
    // Deterministic-friendly pseudo-roll mixed with day & index so testability & fairness hold
    const roll = ((params.seedDay * 37 + idx * 53 + prov.difficulty * 19 + nextOrder * 7) % 100);
    if (rebChance > 0 && nextOrder < cfg.rebellionThreshold && roll < rebChance) {
      rebSet.add(prov.id);
      rebelledProvinceNames.push(prov.name);
    }
    nextConqueredIds.push(prov.id);
    nextStates[prov.id] = updatedState;
  });

  return {
    nextConqueredIds,
    nextStates,
    nextRebelliousIds: Array.from(rebSet),
    rebelledProvinceNames,
  };
}

export function getTotalDailyTribute(
  conqueredProvinceIds: string[] = [],
  provinceStates?: Record<string, ProvinceControlState>,
  rebelliousProvinceIds: string[] = []
): {
  gold: number;
  wood: number;
  iron: number;
  stoneMat: number;
  fame: number;
  seals: number;
  masterBooks: number;
} {
  const rebSet = new Set(rebelliousProvinceIds);
  const activeConquered = conqueredProvinceIds.filter((id) => !rebSet.has(id));
  const conqueredSet = new Set(activeConquered);
  const rank = getImperialRank(activeConquered).current;
  const totals = {
    gold: rank.dailyGoldBonus,
    wood: 0,
    iron: 0,
    stoneMat: 0,
    fame: 0,
    seals: 0,
    masterBooks: 0,
  };
  for (const p of PROVINCE_DEFS) {
    if (!conqueredSet.has(p.id)) continue;
    const st = provinceStates?.[p.id];
    const domesticLv = Math.max(1, Math.min(5, st?.domesticLv ?? 1));
    const order = st?.order ?? 78;
    const tierDomesticStep = p.tier === 3 ? 0.3 : p.tier === 2 ? 0.25 : 0.2;
    const orderFactor = order >= 80 ? 1.1 : order < 40 ? 0.75 : 1.0;
    const mult = (1 + (domesticLv - 1) * tierDomesticStep) * orderFactor;

    totals.gold += Math.round((p.dailyTribute.gold ?? 0) * mult);
    totals.wood += Math.round((p.dailyTribute.wood ?? 0) * mult);
    totals.iron += Math.round((p.dailyTribute.iron ?? 0) * mult);
    totals.stoneMat += Math.round((p.dailyTribute.stoneMat ?? 0) * mult);
    totals.fame += Math.round((p.dailyTribute.fame ?? 0) * mult);
    totals.seals += p.dailyTribute.seals ? Math.max(1, Math.round(p.dailyTribute.seals * (1 + (domesticLv >= 4 ? 1 : 0)))) : 0;
    totals.masterBooks += Math.round((p.dailyTribute.masterBooks ?? 0) * mult);
  }
  return totals;
}

export function isProvinceAttackable(provinceId: string, conqueredProvinceIds: string[] = []): boolean {
  if (conqueredProvinceIds.includes(provinceId)) return true; // can always re-challenge conquered province
  if (provinceId === 'youzhou') return true; // starter frontier province is always open
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  if (!prov) return false;
  const conqueredSet = new Set(conqueredProvinceIds);
  return prov.neighbors.some((n) => conqueredSet.has(n));
}

export function evaluateTechResearchDiscount(
  save?: Partial<
    Pick<
      GameSaveState,
      | 'nationalPolicyId'
      | 'monarchHeroId'
      | 'chancellorHeroId'
      | 'citadelCouncilStrategistId'
      | 'roster'
      | 'buildings'
      | 'strategyTechLevels'
      | 'strategyTechOfficers'
    >
  >
): {
  policyDiscountPct: number;
  officerDiscountPct: number;
  researcherDiscountPct: number;
  totalDiscountPct: number;
  researcherNames: string[];
  combinedResearcherScore: number;
} {
  if (!save) {
    return {
      policyDiscountPct: 0,
      officerDiscountPct: 0,
      researcherDiscountPct: 0,
      totalDiscountPct: 0,
      researcherNames: [],
      combinedResearcherScore: 0,
    };
  }
  const policyDiscountPct = Math.max(
    0,
    getActiveNationalPolicy(save.nationalPolicyId).modifiers.researchDiscountPct ?? 0
  );
  const roster = save.roster ?? {};
  const officersEval = evaluateNationalOfficers({
    monarchHeroId: save.monarchHeroId,
    chancellorHeroId: save.chancellorHeroId,
    citadelCouncilStrategistId: save.citadelCouncilStrategistId,
    roster,
    buildings: save.buildings ?? ({} as GameSaveState['buildings']),
    nationalPolicyId: save.nationalPolicyId,
    strategyTechLevels: save.strategyTechLevels,
  } as GameSaveState);
  const officerDiscountPct = officersEval.researchCostDiscountPct;

  const assigned = save.strategyTechOfficers ?? [null, null];
  const uniqueIds = Array.from(
    new Set(assigned.filter((hid): hid is string => Boolean(hid && roster[hid])))
  );
  let combinedResearcherScore = 0;
  const researcherNames: string[] = [];
  for (const hid of uniqueIds) {
    const hero = roster[hid];
    if (!hero) continue;
    const dom = getHeroDomesticStats(hero);
    const tplInt = (HERO_TEMPLATES[hid]?.baseStats.int ?? 50) + (hero.allocatedStats?.int ?? 0);
    const heroInt = Math.max(tplInt, dom.int);
    combinedResearcherScore += Math.round((heroInt + dom.pol) * 0.5);
    researcherNames.push(HERO_TEMPLATES[hid]?.name ?? hid);
  }
  // 2명의 지력·정치 합산 평균 기준 최대 30% 연구비 추가 절감
  const researcherDiscountPct = Math.min(30, Math.round(combinedResearcherScore * 0.15));
  const totalDiscountPct = Math.min(55, policyDiscountPct + officerDiscountPct + researcherDiscountPct);

  return {
    policyDiscountPct,
    officerDiscountPct,
    researcherDiscountPct,
    totalDiscountPct,
    researcherNames,
    combinedResearcherScore,
  };
}

export function assignStrategyTechOfficer(
  save: GameSaveState,
  slotIndex: 0 | 1,
  heroId: string | null
): { ok: boolean; message: string; nextSave: GameSaveState } {
  if (heroId && !save.roster[heroId]) {
    return { ok: false, message: '보유하지 않은 장수입니다.', nextSave: save };
  }
  const cur: [string | null, string | null] = [
    save.strategyTechOfficers?.[0] ?? null,
    save.strategyTechOfficers?.[1] ?? null,
  ];
  const otherIndex: 0 | 1 = slotIndex === 0 ? 1 : 0;
  if (heroId && cur[otherIndex] === heroId) {
    // Move hero cleanly between slots without leaving a duplicate
    cur[otherIndex] = cur[slotIndex];
  }
  cur[slotIndex] = heroId;
  const heroName = heroId ? HERO_TEMPLATES[heroId]?.name ?? heroId : null;
  const disc = evaluateTechResearchDiscount({ ...save, strategyTechOfficers: cur });
  return {
    ok: true,
    message: heroName
      ? `${heroName} 장수를 국기·기술 연구원 ${slotIndex + 1}번 슬롯에 배속했습니다. (총 연구 절감 ${disc.totalDiscountPct}%)`
      : `연구원 ${slotIndex + 1}번 슬롯 배속을 해제했습니다.`,
    nextSave: {
      ...save,
      strategyTechOfficers: cur,
    },
  };
}

export function getTechUpgradeCost(
  def: StrategyTechDef,
  currentLevel: number,
  save?: Partial<
    Pick<
      GameSaveState,
      | 'nationalPolicyId'
      | 'monarchHeroId'
      | 'chancellorHeroId'
      | 'citadelCouncilStrategistId'
      | 'roster'
      | 'buildings'
      | 'strategyTechLevels'
      | 'strategyTechOfficers'
    >
  >
): {
  fameCost: number;
  goldCost: number;
  baseFameCost: number;
  baseGoldCost: number;
  discountPct: number;
} {
  const mult = currentLevel + 1;
  const baseFameCost = Math.round(def.fameCostBase * mult);
  const baseGoldCost = Math.round(def.goldCostBase * mult);
  const discountPct = save ? evaluateTechResearchDiscount(save).totalDiscountPct : 0;
  const factor = Math.max(0.45, 1 - discountPct / 100);
  return {
    fameCost: Math.max(1, Math.round(baseFameCost * factor)),
    goldCost: Math.max(1, Math.round(baseGoldCost * factor)),
    baseFameCost,
    baseGoldCost,
    discountPct,
  };
}

export function canResearchTech(
  save: GameSaveState,
  techId: string
): { ok: boolean; reason?: string; fameCost: number; goldCost: number; currentLevel: number } {
  const def = STRATEGY_TECH_DEFS.find((t) => t.id === techId);
  if (!def) return { ok: false, reason: '존재하지 않는 연구입니다.', fameCost: 0, goldCost: 0, currentLevel: 0 };
  const levels = save.strategyTechLevels ?? {};
  const cur = levels[techId] ?? 0;
  if (cur >= def.maxLevel) {
    return { ok: false, reason: '이미 최고 연구 단계에 도달했습니다.', fameCost: 0, goldCost: 0, currentLevel: cur };
  }
  if (def.prerequisiteId && (levels[def.prerequisiteId] ?? 0) < 1) {
    const pre = STRATEGY_TECH_DEFS.find((t) => t.id === def.prerequisiteId);
    return {
      ok: false,
      reason: `선행 연구 [${pre?.title ?? def.prerequisiteId}] Lv.1 이상이 필요합니다.`,
      fameCost: 0,
      goldCost: 0,
      currentLevel: cur,
    };
  }
  const { fameCost, goldCost } = getTechUpgradeCost(def, cur, save);
  if (save.fame < fameCost) {
    return { ok: false, reason: `위명 ${fameCost} 필요 (현재 ${save.fame})`, fameCost, goldCost, currentLevel: cur };
  }
  if (save.gold < goldCost) {
    return { ok: false, reason: `은화 ${goldCost} 필요`, fameCost, goldCost, currentLevel: cur };
  }
  return { ok: true, fameCost, goldCost, currentLevel: cur };
}

export function applyResearchTech(save: GameSaveState, techId: string): GameSaveState {
  const check = canResearchTech(save, techId);
  if (!check.ok) return save;
  return {
    ...save,
    fame: save.fame - check.fameCost,
    gold: save.gold - check.goldCost,
    strategyTechLevels: {
      ...(save.strategyTechLevels ?? {}),
      [techId]: check.currentLevel + 1,
    },
  };
}

export function getTodayWorldBoss(day: number): WorldBossDef {
  const idx = Math.max(0, day - 1) % WORLD_BOSS_DEFS.length;
  return WORLD_BOSS_DEFS[idx] ?? WORLD_BOSS_DEFS[0];
}

export function pickNextImperialEventId(day: number): string {
  const idx = Math.max(0, day - 1) % IMPERIAL_EVENT_DEFS.length;
  return IMPERIAL_EVENT_DEFS[idx].id;
}

export function resolveImperialEventChoice(
  save: GameSaveState,
  eventId: string,
  choice: 'A' | 'B'
): { ok: boolean; nextSave: GameSaveState; message: string } {
  const def = IMPERIAL_EVENT_DEFS.find((e) => e.id === eventId);
  if (!def) return { ok: false, nextSave: save, message: '유효하지 않은 사건입니다.' };
  const opt = choice === 'A' ? def.optionA : def.optionB;
  const cost = opt.costGold ?? 0;
  if (save.gold < cost) {
    return { ok: false, nextSave: save, message: `은화가 부족합니다. (${cost} 필요)` };
  }
  let next: GameSaveState = {
    ...save,
    gold: save.gold - cost,
    citadelPublicOrder: Math.max(
      0,
      Math.min(100, (save.citadelPublicOrder ?? 75) + (opt.orderDelta ?? 0))
    ),
    citadelPopularSupport: Math.max(
      0,
      Math.min(100, (save.citadelPopularSupport ?? 75) + (opt.supportDelta ?? 0))
    ),
    pendingImperialEventId: null,
    imperialEventsResolved: (save.imperialEventsResolved ?? 0) + 1,
  };
  next = applyProgressionReward(next, opt.reward);
  return {
    ok: true,
    nextSave: next,
    message: `[${def.title}] 결단 완료! (${opt.summary})`,
  };
}

export function computeCitadelMilestoneProgress(
  buildings: Record<BuildingId, number>,
  govMetrics: {
    assignedCount: number;
    wallDefense: number;
    activeAdjacencies: { id: string }[];
  }
): Record<string, number> {
  const totalLv = getCitadelTotalLevel(buildings);
  const synCount = govMetrics.activeAdjacencies.length;
  return {
    cm_lv10: totalLv,
    cm_officers4: govMetrics.assignedCount,
    cm_adj3: synCount,
    cm_lv25: totalLv,
    cm_wall2500: govMetrics.wallDefense,
    cm_lv45: totalLv,
  };
}

const PRIORITY_CITADEL_ASSIGN_ORDER: BuildingId[] = [
  'grand_citadel',
  'imperial_forge',
  'war_academy',
  'book_hall',
  'war_shrine',
  'granary_mill',
  'iron_mine',
  'stone_quarry',
  'royal_stable',
  'apothecary_hall',
  'shadow_pavilion',
  'merchant_guild',
  'cathedral',
  'windmill',
];

export function autoAssignBestCitadelOfficers(save: GameSaveState): {
  nextAssignments: Partial<Record<BuildingId, string>>;
  assignedCount: number;
  summaryLabel: string;
} {
  const heroes = Object.values(save.roster);
  if (heroes.length === 0) {
    return {
      nextAssignments: {},
      assignedCount: 0,
      summaryLabel: '배속할 수 있는 휘하 장수가 없습니다.',
    };
  }

  const nextAssignments: Partial<Record<BuildingId, string>> = {};
  const usedHeroes = new Set<string>();
  const summaryParts: string[] = [];

  for (const bid of PRIORITY_CITADEL_ASSIGN_ORDER) {
    if (!CASTLE_BUILDINGS[bid]) continue;
    let bestHero: HeroInstance | null = null;
    let bestEff = -1;
    for (const hero of heroes) {
      if (usedHeroes.has(hero.id)) continue;
      const eff = getBuildingOfficerSynergy(bid, hero).efficiencyPct;
      if (eff > bestEff) {
        bestEff = eff;
        bestHero = hero;
      }
    }
    if (bestHero) {
      usedHeroes.add(bestHero.id);
      nextAssignments[bid] = bestHero.id;
      if (summaryParts.length < 3) {
        summaryParts.push(`${CASTLE_BUILDINGS[bid].name.split(' · ')[0]}(+${bestEff}%)`);
      }
    }
  }

  return {
    nextAssignments,
    assignedCount: Object.keys(nextAssignments).length,
    summaryLabel: `최적 관원 ${Object.keys(nextAssignments).length}명 일괄 배속 완료 (${summaryParts.join(' · ')})`,
  };
}

export function executeCitadelCivicAction(
  save: GameSaveState,
  actionId: CitadelCivicActionId
): { ok: boolean; nextSave: GameSaveState; message: string } {
  const totalLv = getCitadelTotalLevel(save.buildings);
  if (actionId === 'TAX_LEVY') {
    if (save.citadelTaxLevyUsedToday) {
      return { ok: false, nextSave: save, message: '금일 긴급 군자금 징수는 이미 집행되었습니다.' };
    }
    const goldGain = 320 + totalLv * 12;
    const nextOrder = Math.max(0, Math.min(100, (save.citadelPublicOrder ?? 75) - 8));
    const nextSupport = Math.max(0, Math.min(100, (save.citadelPopularSupport ?? 75) - 10));
    return {
      ok: true,
      nextSave: {
        ...save,
        gold: save.gold + goldGain,
        citadelPublicOrder: nextOrder,
        citadelPopularSupport: nextSupport,
        citadelTaxLevyUsedToday: true,
      },
      message: `긴급 군자금 징수 완료! 은화 +${goldGain} 확보 (치안 -8 · 민심 -10)`,
    };
  }

  if (save.citadelReliefUsedToday) {
    return { ok: false, nextSave: save, message: '금일 개창 민심 진휼은 이미 집행되었습니다.' };
  }
  if (save.wood < 35 || save.gold < 120) {
    return { ok: false, nextSave: save, message: '목재 35 및 은화 120이 필요합니다.' };
  }
  const nextOrder = Math.max(0, Math.min(100, (save.citadelPublicOrder ?? 75) + 6));
  const nextSupport = Math.max(0, Math.min(100, (save.citadelPopularSupport ?? 75) + 12));
  return {
    ok: true,
    nextSave: {
      ...save,
      wood: save.wood - 35,
      gold: save.gold - 120,
      fame: save.fame + 25,
      citadelPublicOrder: nextOrder,
      citadelPopularSupport: nextSupport,
      citadelReliefUsedToday: true,
    },
    message: '개창 민심 진휼 완료! 민심 +12 · 치안 +6 · 위명 +25 상승',
  };
}

export function validateImportedSaveJson(
  rawText: string
): { ok: true; data: Partial<GameSaveState> } | { ok: false; error: string } {
  try {
    const trimmed = rawText.trim();
    if (!trimmed) return { ok: false, error: '세이브 데이터가 비어 있습니다.' };
    const parsed = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: '올바른 JSON 객체 형식이 아닙니다.' };
    }
    if (
      typeof parsed.day !== 'number' ||
      !parsed.roster ||
      typeof parsed.roster !== 'object' ||
      !parsed.bonds ||
      typeof parsed.bonds !== 'object'
    ) {
      return { ok: false, error: '군웅전 세이브 필수 필드(day, roster, bonds)가 누락되었습니다.' };
    }
    const sanitized = { ...(parsed as Partial<GameSaveState>) };
    const isPlainObj = (v: unknown) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
    if (sanitized.chisoIndustry !== undefined && !isPlainObj(sanitized.chisoIndustry)) {
      delete sanitized.chisoIndustry;
    }
    if (sanitized.caravanGuild !== undefined && !isPlainObj(sanitized.caravanGuild)) {
      delete sanitized.caravanGuild;
    }
    if (sanitized.stableFeedStorage !== undefined && !isPlainObj(sanitized.stableFeedStorage)) {
      delete sanitized.stableFeedStorage;
    }
    if (sanitized.gukgiBenefitLevels !== undefined && !isPlainObj(sanitized.gukgiBenefitLevels)) {
      delete sanitized.gukgiBenefitLevels;
    }
    return { ok: true, data: sanitized };
  } catch {
    return { ok: false, error: 'JSON 파싱에 실패했습니다. 세이브 텍스트가 손상되지 않았는지 확인하세요.' };
  }
}

// ---------------------------------------------------------------------------
// Pillar 4: Citadel Hero Dispatch Missions (성채 장수 파견)
// ---------------------------------------------------------------------------
export interface CitadelDispatchDef {
  id: CitadelDispatchMissionId;
  name: string;
  hanja: string;
  focusStat: 'str' | 'int' | 'ldr';
  focusLabel: string;
  summary: string;
  bookExpReward: number;
}

export const CITADEL_DISPATCH_DEFS: CitadelDispatchDef[] = [
  {
    id: 'RECLAIM_LAND',
    name: '둔전 황무지 개간',
    hanja: '屯田',
    focusStat: 'ldr',
    focusLabel: '통솔 보정',
    summary: '목재·석재 대량 채집 및 군량 확충',
    bookExpReward: 2000,
  },
  {
    id: 'ESCORT_CARAVAN',
    name: '관도 상단 호위',
    hanja: '護衛',
    focusStat: 'ldr',
    focusLabel: '통솔 보정',
    summary: '은화 및 제련석 수송 보수 확보',
    bookExpReward: 2000,
  },
  {
    id: 'BANDIT_PURGE',
    name: '산적 잔당 토벌',
    hanja: '討伐',
    focusStat: 'str',
    focusLabel: '무력 보정',
    summary: '위명·철광·제련석 전리품 노획',
    bookExpReward: 2200,
  },
  {
    id: 'SCROLL_SEARCH',
    name: '고대 병서 탐색',
    hanja: '搜書',
    focusStat: 'int',
    focusLabel: '지력 보정',
    summary: '하급 병서·지식 및 은화 발굴',
    bookExpReward: 2400,
  },
];

export function getCitadelDispatchRewards(
  missionId: CitadelDispatchMissionId,
  hero: HeroInstance | undefined
): {
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  stones: number;
  fame: number;
  lowBooks: number;
  bookExp: number;
} {
  const def = CITADEL_DISPATCH_DEFS.find((d) => d.id === missionId) ?? CITADEL_DISPATCH_DEFS[0];
  const tpl = HERO_TEMPLATES[hero?.id ?? ''];
  const statVal = hero
    ? Math.max(
        18,
        (tpl?.baseStats?.[def.focusStat] ?? 18) +
          (tpl?.growthPerLevel?.[def.focusStat] ?? 2) * Math.max(0, (hero.level ?? 1) - 1) +
          (hero.allocatedStats?.[def.focusStat] ?? 0) +
          (hero.bookBonusStats?.[def.focusStat] ?? 0)
      )
    : 15;
  const scale = hero ? Math.max(1.0, Math.min(2.0, 0.85 + statVal / 50)) : 1.0;

  switch (missionId) {
    case 'RECLAIM_LAND':
      return {
        gold: Math.round(90 * scale),
        wood: Math.round(32 * scale),
        iron: Math.round(10 * scale),
        stone: Math.round(28 * scale),
        stones: 0,
        fame: Math.round(12 * scale),
        lowBooks: 0,
        bookExp: def.bookExpReward,
      };
    case 'ESCORT_CARAVAN':
      return {
        gold: Math.round(240 * scale),
        wood: 0,
        iron: Math.round(8 * scale),
        stone: 0,
        stones: Math.max(1, Math.round(2 * scale)),
        fame: Math.round(18 * scale),
        lowBooks: 0,
        bookExp: def.bookExpReward,
      };
    case 'BANDIT_PURGE':
      return {
        gold: Math.round(145 * scale),
        wood: 0,
        iron: Math.round(26 * scale),
        stone: Math.round(12 * scale),
        stones: Math.max(1, Math.round(3 * scale)),
        fame: Math.round(34 * scale),
        lowBooks: 0,
        bookExp: def.bookExpReward,
      };
    case 'SCROLL_SEARCH':
      return {
        gold: Math.round(110 * scale),
        wood: 0,
        iron: 0,
        stone: 0,
        stones: 1,
        fame: Math.round(22 * scale),
        lowBooks: statVal >= 42 ? 2 : 1,
        bookExp: def.bookExpReward,
      };
  }
}

export function resolveCitadelDispatchesOnAdvanceDay(save: GameSaveState): {
  nextSave: GameSaveState;
  summaryLines: string[];
} {
  const dispatches: CitadelDispatchSlot[] = Array.isArray(save.citadelDispatches)
    ? save.citadelDispatches
    : [];
  if (dispatches.length === 0) {
    return { nextSave: save, summaryLines: [] };
  }

  let addGold = 0;
  let addWood = 0;
  let addIron = 0;
  let addStone = 0;
  let addStones = 0;
  let addFame = 0;
  let addLowBooks = 0;
  const nextRoster = { ...save.roster };
  const summaryLines: string[] = [];

  for (const slot of dispatches) {
    const hero = nextRoster[slot.heroId];
    if (!hero) continue;
    const def = CITADEL_DISPATCH_DEFS.find((d) => d.id === slot.missionId) ?? CITADEL_DISPATCH_DEFS[0];
    const r = getCitadelDispatchRewards(slot.missionId, hero);
    addGold += r.gold;
    addWood += r.wood;
    addIron += r.iron;
    addStone += r.stone;
    addStones += r.stones;
    addFame += r.fame;
    addLowBooks += r.lowBooks;

    const activeClass = getHeroActiveTroopClass(hero, save.inventory);
    const { nextHero, gains } = applyBookExpGain(hero, r.bookExp, activeClass);
    nextRoster[slot.heroId] = nextHero;
    const tplName = HERO_TEMPLATES[slot.heroId]?.name ?? slot.heroId;
    const gainText = gains.length > 0 ? ` · 병서 수련 ${gains.map((g) => `${g.stat.toUpperCase()}+${g.amount}`).join('/')}` : '';
    summaryLines.push(
      `[파견 회군] ${tplName}(${def.name}): 은화 +${r.gold}${r.wood > 0 ? ` · 목 +${r.wood}` : ''}${r.iron > 0 ? ` · 철 +${r.iron}` : ''}${r.stone > 0 ? ` · 석 +${r.stone}` : ''}${r.stones > 0 ? ` · 제련석 +${r.stones}` : ''}${r.lowBooks > 0 ? ` · 하급병서 +${r.lowBooks}` : ''} · 병서EXP +${r.bookExp}${gainText}`
    );
  }

  const prevBooks = save.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 };
  return {
    nextSave: {
      ...save,
      gold: save.gold + addGold,
      wood: save.wood + addWood,
      iron: save.iron + addIron,
      stone: save.stone + addStone,
      refinementStones: save.refinementStones + addStones,
      fame: save.fame + addFame,
      droppedMilitaryBooks: {
        ...prevBooks,
        LOW: (prevBooks.LOW ?? 0) + addLowBooks,
      },
      roster: nextRoster,
      citadelDispatches: [],
    },
    summaryLines,
  };
}

// ---------------------------------------------------------------------------
// Pillar 5: Tactical Sparring Arena (전술 연무장 모의 대련 & 진단)
// ---------------------------------------------------------------------------
const SPARRING_PLAIN_GRID: TerrainType[][] = Array.from({ length: 5 }, () =>
  Array.from({ length: 8 }, () => 'PLAIN' as TerrainType)
);

const SPARRING_FOREST_GRID: TerrainType[][] = [
  ['PLAIN', 'PLAIN', 'FOREST', 'PLAIN', 'PLAIN', 'FOREST', 'PLAIN', 'PLAIN'],
  ['PLAIN', 'FOREST', 'PLAIN', 'PLAIN', 'FOREST', 'PLAIN', 'FOREST', 'PLAIN'],
  ['PLAIN', 'PLAIN', 'PLAIN', 'FORTRESS', 'PLAIN', 'PLAIN', 'PLAIN', 'PLAIN'],
  ['PLAIN', 'FOREST', 'PLAIN', 'PLAIN', 'FOREST', 'PLAIN', 'FOREST', 'PLAIN'],
  ['PLAIN', 'PLAIN', 'FOREST', 'PLAIN', 'PLAIN', 'FOREST', 'PLAIN', 'PLAIN'],
];

function makeSparringScenario(opts: {
  id: string;
  title: string;
  difficulty: MissionDifficulty;
  recommendedLevel: number;
  enemyFormationId: FormationId;
  weather: MissionDef['weather'];
  terrainFocus: TerrainType;
  tiles: TerrainType[][];
  bossTplId: string;
  bossName: string;
  bossTroop: MissionDef['enemies'][number]['troopClass'];
  escorts: { tplId: string; name: string; troop: MissionDef['enemies'][number]['troopClass']; x: number; y: number }[];
  desc: string;
}): MissionDef {
  return {
    id: opts.id,
    title: opts.title,
    region: '연무장 모의전',
    category: 'STANDARD',
    type: 'SKIRMISH',
    difficulty: opts.difficulty,
    recommendedLevel: opts.recommendedLevel,
    weather: opts.weather,
    terrainFocus: opts.terrainFocus,
    enemyFormationId: opts.enemyFormationId,
    tacticalDoctrine: '전술 검증 시험전',
    description: opts.desc,
    rewardsPreview: {
      gold: 160 + opts.difficulty * 45,
      fame: 35 + opts.difficulty * 10,
      stones: 2 + Math.floor(opts.difficulty / 2),
      wood: 0,
      iron: 0,
      stoneMat: 0,
      exp: 0,
      lootTier: 'RARE',
    },
    enemies: [
      {
        enemyTemplateId: opts.bossTplId,
        name: opts.bossName,
        troopClass: opts.bossTroop,
        element: ENEMY_TEMPLATES[opts.bossTplId]?.element ?? 'FIRE',
        level: opts.recommendedLevel,
        isBoss: true,
        x: 6,
        y: 2,
      },
      ...opts.escorts.map((esc) => ({
        enemyTemplateId: esc.tplId,
        name: esc.name,
        troopClass: esc.troop,
        element: ENEMY_TEMPLATES[esc.tplId]?.element ?? 'EARTH',
        level: Math.max(1, opts.recommendedLevel - 1),
        isBoss: false,
        x: esc.x,
        y: esc.y,
      })),
    ],
    tiles: opts.tiles,
  };
}

export const SPARRING_SCENARIOS: MissionDef[] = [
  makeSparringScenario({
    id: 'spar_yellow_turban',
    title: '제1연무 · 황건 평야 교전',
    difficulty: 1,
    recommendedLevel: 3,
    enemyFormationId: 'CRANE',
    weather: 'CLEAR',
    terrainFocus: 'PLAIN',
    tiles: SPARRING_PLAIN_GRID,
    bossTplId: 'en_zhangjiao',
    bossName: '모의 장각',
    bossTroop: 'strategist',
    escorts: [
      { tplId: 'en_gaoshun', name: '황건 선봉대', troop: 'blade_infantry', x: 5, y: 1 },
      { tplId: 'en_huangzhong', name: '황건 궁수대', troop: 'archer', x: 6, y: 3 },
    ],
    desc: '기초 부대 배치와 병종 상성·힐러 유지력을 검증하는 초급 연무.',
  }),
  makeSparringScenario({
    id: 'spar_sishui_vanguard',
    title: '제2연무 · 화웅 기병 돌파전',
    difficulty: 3,
    recommendedLevel: 7,
    enemyFormationId: 'ARROW',
    weather: 'CLEAR',
    terrainFocus: 'PLAIN',
    tiles: SPARRING_PLAIN_GRID,
    bossTplId: 'en_huaxiong',
    bossName: '모의 화웅',
    bossTroop: 'heavy_cavalry',
    escorts: [
      { tplId: 'en_gaoshun', name: '서량 철기', troop: 'light_cavalry', x: 5, y: 1 },
      { tplId: 'en_yanliang', name: '서량 창병', troop: 'spearman', x: 5, y: 3 },
      { tplId: 'en_huangzhong', name: '서량 노병', troop: 'crossbowman', x: 7, y: 1 },
    ],
    desc: '화살형 진형의 중기병 돌격을 창병·방패병으로 저지하는 중급 연무.',
  }),
  makeSparringScenario({
    id: 'spar_wei_ironwall',
    title: '제3연무 · 하후돈 수비진 공략',
    difficulty: 5,
    recommendedLevel: 12,
    enemyFormationId: 'SQUARE',
    weather: 'WIND',
    terrainFocus: 'FOREST',
    tiles: SPARRING_FOREST_GRID,
    bossTplId: 'en_xiahoudun',
    bossName: '모의 하후돈',
    bossTroop: 'shield_infantry',
    escorts: [
      { tplId: 'en_xuchu', name: '호위 중갑병', troop: 'halberdier', x: 5, y: 2 },
      { tplId: 'en_guojia', name: '모사 책사대', troop: 'strategist', x: 7, y: 0 },
      { tplId: 'en_caoren', name: '방패 수비대', troop: 'shield_infantry', x: 5, y: 4 },
    ],
    desc: '견고한 방진과 수풀 지형을 화공·책략·돌파력으로 뚫는 상급 연무.',
  }),
  makeSparringScenario({
    id: 'spar_wind_stratagem',
    title: '제4연무 · 방통 화계 진지 시험',
    difficulty: 7,
    recommendedLevel: 18,
    enemyFormationId: 'CRESCENT',
    weather: 'WIND',
    terrainFocus: 'FOREST',
    tiles: SPARRING_FOREST_GRID,
    bossTplId: 'en_pangtong',
    bossName: '모의 방통',
    bossTroop: 'strategist',
    escorts: [
      { tplId: 'en_ganning', name: '금범 유격대', troop: 'light_cavalry', x: 5, y: 0 },
      { tplId: 'en_taishici', name: '강동 신궁', troop: 'archer', x: 7, y: 2 },
      { tplId: 'en_weiyan' in ENEMY_TEMPLATES ? 'en_weiyan' : 'en_dianwei', name: '돌격 친위대', troop: 'halberdier', x: 5, y: 3 },
    ],
    desc: '강풍 속 궁병·책사 연계 화력을 버티고 적 후열을 제압하는 고난도 연무.',
  }),
  makeSparringScenario({
    id: 'spar_hanxin_legend',
    title: '제5연무 · 명장 한신 배수진',
    difficulty: 9,
    recommendedLevel: 25,
    enemyFormationId: 'ANHANG',
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    tiles: SPARRING_FOREST_GRID,
    bossTplId: 'en_hanxin',
    bossName: '모의 한신',
    bossTroop: 'halberdier',
    escorts: [
      { tplId: 'en_baiqi', name: '진국 중기병', troop: 'heavy_cavalry', x: 5, y: 1 },
      { tplId: 'en_sunwu', name: '손자 병법대', troop: 'strategist', x: 7, y: 2 },
      { tplId: 'en_limu', name: '조나라 장창대', troop: 'spearman', x: 5, y: 3 },
      { tplId: 'en_huoqubing', name: '표기 기병대', troop: 'light_cavalry', x: 6, y: 4 },
    ],
    desc: '최상위 전술 완성도와 장비·진형·시너지를 총점검하는 종극 연무.',
  }),
];

export function buildSparringPartyFromSave(save: GameSaveState): SimPartyPreset {
  const slots =
    save.formationSlots && save.formationSlots.length > 0
      ? save.formationSlots.slice(0, 20)
      : (save.deployedIds ?? []).slice(0, 20).map((heroId, idx) => ({
          heroId,
          row: (idx < 10 ? 'FRONT' : 'BACK') as 'FRONT' | 'BACK',
          lane: idx % 10,
        }));
  const bondValues = Object.values(save.bonds ?? {});
  const avgBondLv =
    bondValues.length > 0
      ? Math.round(bondValues.reduce((acc, b) => acc + b.level, 0) / bondValues.length)
      : 0;
  return {
    name: '아군 출정 편제',
    roster: save.roster,
    slots,
    inventory: save.inventory ?? [],
    buildings: save.buildings,
    formationId: save.formationId ?? 'CRANE',
    formationLevel: save.formationLevels?.[save.formationId ?? 'CRANE'] ?? 1,
    edicts: save.activeCitadelEdicts ?? [],
    specialRegiments: normalizeSpecialRegiments(save.specialRegiments),
    strategicFlags: normalizeStrategicFlags(save.strategicFlags),
    warArts: normalizeWarArts(save.warArts),
    commandSeals: normalizeCommandSeals(save.commandSeals),
    readinessStanceId: save.citadelReadinessStance ?? 'NORMAL_GARRISON',
    activeStratagemOpId: save.activeCitadelStratagemOp ?? null,
    horses: save.horses ?? [],
    masterTreasures: save.masterTreasures ?? [],
    equippedMasterTreasures: save.equippedMasterTreasures ?? {},
    rpgTraitLevels: save.rpgTraitLevels,
    heroStatShopLevels: save.heroStatShopLevels,
    familyUnionBonuses: evaluateFamilyUnion(save).bonuses,
    unifiedCollectionBonuses: computeUnifiedCollectionBonuses(
      normalizeUnifiedCollectionState(save.collectionState, save.roster, save.bonds)
    ),
    activeTrainingSupplyId: save.activeTrainingSupplyId,
    bondLevel: Math.max(0, Math.min(3, avgBondLv)) as 0 | 1 | 2 | 3,
  };
}

export function runSparringAnalysis(
  save: GameSaveState,
  scenarioId: string,
  seed = 1
): {
  scenario: MissionDef;
  result: SimResult;
  readinessWarnings: string[];
  matchupLabel: string;
} {
  const scenario = SPARRING_SCENARIOS.find((s) => s.id === scenarioId) ?? SPARRING_SCENARIOS[0];
  const preset = buildSparringPartyFromSave(save);
  const result = simulateBattle(preset, scenario, seed);

  const deployedHeroes = preset.slots.map((s) => save.roster[s.heroId]).filter(Boolean);
  const families = new Set(
    deployedHeroes.map((h) => TROOP_CLASSES[getHeroActiveTroopClass(h, save.inventory)]?.family)
  );
  const hasHealer = deployedHeroes.some((h) =>
    [HERO_TEMPLATES[h.id]?.signatureSkillId ?? '', ...(h.equippedSkillIds ?? [])].some(
      (sid) => sid === 'tac_calm' || sid === 'tac_first_aid' || sid === 'bk_qingnang_heal' || sid.includes('heal')
    )
  );
  const frontCount = preset.slots.filter((s) => s.row === 'FRONT').length;

  const warnings: string[] = [];
  if (deployedHeroes.length < 4) {
    warnings.push(`현재 출정 편성이 ${deployedHeroes.length}인입니다. 최소 4~8인 진형 편성을 권장합니다.`);
  }
  if (frontCount === 0 && deployedHeroes.length > 0) {
    warnings.push('전열(FRONT) 방어 무장이 없어 적 돌격에 후열이 즉시 노출됩니다.');
  }
  if (!hasHealer) {
    warnings.push('회복(치료) 스킬 보유 장수가 없어 장기전 지구력이 떨어집니다.');
  }
  if (!families.has('SPEAR') && scenario.enemies.some((e) => TROOP_CLASSES[e.troopClass]?.family === 'CAVALRY')) {
    warnings.push('적 기병 견제용 창병·극병 부대가 부족합니다.');
  }
  if (families.size <= 2 && deployedHeroes.length >= 4) {
    warnings.push('병종 편성이 단조로워(2종 이하) 상성 역전 시 취약할 수 있습니다.');
  }
  const matchup = getFormationMatchup(preset.formationId, scenario.enemyFormationId ?? 'SQUARE');
  if (matchup.relation === 'DISADVANTAGE') {
    warnings.push(`진형 상성 열세: ${FORMATIONS[preset.formationId]?.name ?? preset.formationId} → ${FORMATIONS[scenario.enemyFormationId ?? 'SQUARE']?.name ?? ''}`);
  }

  return {
    scenario,
    result,
    readinessWarnings: warnings,
    matchupLabel: matchup.label,
  };
}

// ---------------------------------------------------------------------------
// Grand War Chronicle Helpers (천하 전쟁 연대기)
// ---------------------------------------------------------------------------
export const MAX_WAR_CHRONICLE_ENTRIES = 80;

export function createWarChronicleEntry(params: {
  day: number;
  category: WarChronicleCategory;
  title: string;
  detail: string;
  eraBadge?: string;
  milestoneKey?: string;
}): WarChronicleEntry {
  const safeKey = params.milestoneKey
    ? `wc_${params.milestoneKey}`
    : `wc_${params.day}_${params.category}_${Math.random().toString(36).slice(2, 7)}`;
  return {
    id: safeKey,
    day: Math.max(1, Math.round(params.day)),
    category: params.category,
    title: params.title,
    detail: params.detail,
    eraBadge: params.eraBadge,
    milestoneKey: params.milestoneKey,
  };
}

export function appendWarChronicleEntry(
  entries: WarChronicleEntry[] | undefined,
  nextEntry: WarChronicleEntry
): WarChronicleEntry[] {
  const list = Array.isArray(entries) ? [...entries] : [];
  if (nextEntry.milestoneKey) {
    if (list.some((e) => e.milestoneKey === nextEntry.milestoneKey || e.id === nextEntry.id)) {
      return list;
    }
  } else if (list.some((e) => e.id === nextEntry.id)) {
    return list;
  }
  return [nextEntry, ...list].slice(0, MAX_WAR_CHRONICLE_ENTRIES);
}

export function syncWarChronicleMilestones(save: GameSaveState): WarChronicleEntry[] {
  let list = Array.isArray(save.warChronicle) ? [...save.warChronicle] : [];
  const day = save.day ?? 1;

  if (save.started) {
    list = appendWarChronicleEntry(
      list,
      createWarChronicleEntry({
        day: 1,
        category: 'MILESTONE',
        title: '군웅 거병 · 난세의 서막',
        detail: '성채의 군기를 높이 올리고 천하 평정의 대업을 시작했습니다.',
        eraBadge: '거병 원년',
        milestoneKey: 'ms_campaign_start',
      })
    );
  }

  const heroCount = Object.keys(save.roster ?? {}).length;
  for (const milestone of [10, 25, 40, 50]) {
    if (heroCount >= milestone) {
      list = appendWarChronicleEntry(
        list,
        createWarChronicleEntry({
          day,
          category: 'RECRUIT',
          title: `휘하 장수 ${milestone}인 집결`,
          detail: `각지의 영웅호걸 ${milestone}명 이상이 막하에 모여 대군의 기틀을 다졌습니다.`,
          eraBadge: `군세 ${milestone}인`,
          milestoneKey: `ms_roster_${milestone}`,
        })
      );
    }
  }

  const samgongEval = evaluateThreeExcellencies(save.threeExcellencies, save.roster);
  if (samgongEval.appointedCount >= 3) {
    list = appendWarChronicleEntry(
      list,
      createWarChronicleEntry({
        day,
        category: 'GOVERNANCE',
        title: '삼공 체제(태위·사도·사공) 확립',
        detail: '군사·민정·토목을 총괄하는 조정 삼공 내각을 모두 임명하여 국가 체제를 완비했습니다.',
        eraBadge: '조정 개창',
        milestoneKey: 'ms_samgong_full',
      })
    );
  }

  const provCount = (save.conqueredProvinceIds ?? []).length;
  for (const milestone of [3, 6, 12]) {
    if (provCount >= milestone) {
      list = appendWarChronicleEntry(
        list,
        createWarChronicleEntry({
          day,
          category: 'CONQUEST',
          title: milestone === 12 ? '중원 12주 완전 통일' : `중원 ${milestone}주 평정`,
          detail:
            milestone === 12
              ? '천하 12주를 모두 평정하고 만인의 추대를 받아 패업을 완성했습니다.'
              : `천하통일 영지 ${milestone}주를 점령하여 강성한 세력으로 도약했습니다.`,
          eraBadge: milestone === 12 ? '천하일통' : `${milestone}주 제패`,
          milestoneKey: `ms_prov_${milestone}`,
        })
      );
    }
  }

  const maxTower = save.highestTowerFloor ?? 0;
  for (const floor of [5, 10, 15, 20, 25, 30]) {
    if (maxTower >= floor) {
      list = appendWarChronicleEntry(
        list,
        createWarChronicleEntry({
          day,
          category: 'TOWER',
          title: `천하비무탑 ${floor}층 돌파`,
          detail: `무인들의 성지 천하비무탑 제${floor}층 수호군을 격파하고 위명을 떨쳤습니다.`,
          eraBadge: `비무 ${floor}층`,
          milestoneKey: `ms_tower_${floor}`,
        })
      );
    }
  }

  return list;
}


