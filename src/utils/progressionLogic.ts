import {
  CASTLE_BUILDINGS,
  FORMATIONS,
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
  STRATEGY_TECH_DEFS,
  WORLD_BOSS_DEFS,
} from '../data/strategyExpansionData';
import {
  BuildingId,
  CitadelCivicActionId,
  CitadelEdictId,
  DailyQuestId,
  DailyQuestState,
  DerivedStats,
  FormationId,
  FormationSlot,
  GameSaveState,
  HeroInstance,
  ImperialRankDef,
  MilitaryBookGrade,
  MissionDef,
  ProgressionRewardBundle,
  StrategyTechDef,
  TroopFamily,
  WorldBossDef,
} from '../types/game';
import {
  MILITARY_BOOK_GRADE_BY_DIFFICULTY,
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  evaluateCollections,
  getBuildingOfficerSynergy,
  getCitadelTotalLevel,
  getFormationMatchup,
  getSquadSynergySummary,
  normalizeHorseItems,
} from './combatMath';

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

  return {
    ach_win_1: totalWins,
    ach_win_10: totalWins,
    ach_win_30: totalWins,
    ach_kills_50: totalKills,
    ach_kills_200: totalKills,
    ach_diff_5: maxDiff,
    ach_diff_8: maxDiff,
    ach_tower_5: maxTower,
    ach_tower_15: maxTower,
    ach_tower_30: maxTower,
    ach_hero_6: heroCount,
    ach_hero_15: heroCount,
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
    horses: save.horses,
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
      horses: save.horses,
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
  };
}

export function getMaxDailySweeps(save: GameSaveState): number {
  const peaceLv = save.strategyTechLevels?.tech_gov_peace ?? 0;
  return MAX_DAILY_SWEEPS + (peaceLv >= 2 ? 2 : peaceLv >= 1 ? 1 : 0);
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

export function getTotalDailyTribute(conqueredProvinceIds: string[] = []): {
  gold: number;
  wood: number;
  iron: number;
  stoneMat: number;
  fame: number;
  seals: number;
  masterBooks: number;
} {
  const conqueredSet = new Set(conqueredProvinceIds);
  const rank = getImperialRank(conqueredProvinceIds).current;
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
    totals.gold += p.dailyTribute.gold ?? 0;
    totals.wood += p.dailyTribute.wood ?? 0;
    totals.iron += p.dailyTribute.iron ?? 0;
    totals.stoneMat += p.dailyTribute.stoneMat ?? 0;
    totals.fame += p.dailyTribute.fame ?? 0;
    totals.seals += p.dailyTribute.seals ?? 0;
    totals.masterBooks += p.dailyTribute.masterBooks ?? 0;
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

export function getTechUpgradeCost(def: StrategyTechDef, currentLevel: number): {
  fameCost: number;
  goldCost: number;
} {
  const mult = currentLevel + 1;
  return {
    fameCost: Math.round(def.fameCostBase * mult),
    goldCost: Math.round(def.goldCostBase * mult),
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
  const { fameCost, goldCost } = getTechUpgradeCost(def, cur);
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
  'lumber_mill',
  'iron_mine',
  'stone_quarry',
  'granary_mill',
  'butcher_hall',
  'cathedral',
  'factory',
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
    return { ok: true, data: parsed as Partial<GameSaveState> };
  } catch {
    return { ok: false, error: 'JSON 파싱에 실패했습니다. 세이브 텍스트가 손상되지 않았는지 확인하세요.' };
  }
}
