import React, { useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  UserPlus,
  BookOpen,
  X,
  Coins,
  Award,
  Trees,
  Pickaxe,
  Mountain,
  Ticket,
  Medal,
  SunMedium,
  Zap,
  ShieldAlert,
} from 'lucide-react';
import {
  CASTLE_BUILDINGS,
  FORMATIONS,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  ITEM_TEMPLATES,
  MASTER_FEATURES,
  MILITARY_BOOK_DROPS,
  MILITARY_BOOKS,
  SKILLS,
  SPECIAL_TROOPS,
  TROOP_CLASSES,
  TROOP_ITEM_BY_CLASS,
  createInitialBonds,
  generateSandboxMissions,
  makePairKey,
} from './data/gameData';
import {
  BattleResultSummary,
  BuildingId,
  CoreStats,
  FormationId,
  FormationSlot,
  GameSaveState,
  HeroInstance,
  InventoryItem,
  ItemSlot,
  MilitaryBookGrade,
  MissionDef,
  SkillGachaPullResult,
  TroopClassId,
} from './types/game';
import {
  MAX_ELEMENT_LEVEL,
  MAX_FORMATION_LEVEL,
  MAX_SKILL_LEVEL,
  MAX_VARIANT_LEVEL,
  STARTING_PROMOTION_TIER,
  applyBookExpGain,
  canUnlockMasterFeature,
  getBuildingUpgradeCost,
  getCastleGlobalBuffs,
  getElementTrainCost,
  getFormationUpgradeCost,
  getHeroActiveTroopClass,
  getHeroAffectionCap,
  getHeroBaseTrainedStats,
  getHeroMasterFeatureCap,
  getHeroMasterGrade,
  getHeroMasterTierDef,
  getMilitaryBookCost,
  getNextHeroMasterTier,
  getNextPromotionCost,
  getRequiredExpForNextLevel,
  getSkillPromoteCost,
  getSpecialTroopCost,
  getVariantTrainCost,
  rollSkillGachaPulls,
} from './utils/combatMath';
import { playSfx, setSoundMuted } from './utils/sound';
import { CitadelView } from './components/CitadelView';
import { ExpeditionView } from './components/ExpeditionView';
import { HeroRosterView } from './components/HeroRosterView';
import { InteractionView } from './components/InteractionView';
import { TroopHallView } from './components/TroopHallView';
import { ArmoryShopView } from './components/ArmoryShopView';
import { CodexSectionTab, CodexView } from './components/CodexView';
import { BattleView } from './components/BattleView';
import { GachaPullResult, RecruitModal, StarterCampModal } from './components/RecruitModal';

type NavTab = 'CITADEL' | 'EXPEDITION' | 'ROSTER' | 'INTERACTION' | 'TROOP_HALL' | 'ARMORY';

const STORAGE_KEY = 'gunwoongjeon_save_v1';

const DEFAULT_BUILDINGS: Record<BuildingId, number> = {
  lumber_mill: 1,
  iron_mine: 1,
  stone_quarry: 1,
  imperial_forge: 0,
  war_academy: 0,
  grand_citadel: 0,
};

function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateKeyMs(dateKey: string): number {
  const parts = dateKey.split('-').map((n) => Number(n));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return Date.now();
  return new Date(parts[0], parts[1] - 1, parts[2]).getTime();
}

function diffCalendarDays(fromKey: string, toKey: string): number {
  const diffMs = parseDateKeyMs(toKey) - parseDateKeyMs(fromKey);
  return Math.max(0, Math.round(diffMs / 86400000));
}

function syncDailySupplyState(state: GameSaveState): GameSaveState {
  const today = getTodayDateKey();
  const lastCheck = state.lastSupplyCheckDate || today;
  if (lastCheck === today) return state;
  const elapsedDays = diffCalendarDays(lastCheck, today);
  if (elapsedDays <= 0) {
    return { ...state, lastSupplyCheckDate: today };
  }
  return {
    ...state,
    lastSupplyCheckDate: today,
    accumulatedSupplyDays: Math.min(30, (state.accumulatedSupplyDays ?? 0) + elapsedDays),
  };
}

const DEFAULT_FORMATION_LEVELS: Record<FormationId, number> = {
  CRANE: 1,
  FISH: 1,
  SQUARE: 1,
  CRESCENT: 1,
  ARROW: 1,
  SNAKE: 1,
  ANHANG: 1,
  PURSUIT: 1,
};

function createHeroInstance(heroId: string, troopItemInstanceId?: string): HeroInstance {
  const tpl = HERO_TEMPLATES[heroId];
  return {
    id: heroId,
    level: 1,
    exp: 0,
    unspentPoints: 2,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: STARTING_PROMOTION_TIER,
    masterGrade: 0,
    zhaoyunMasterGrade: heroId === 'zhaoyun' ? 0 : undefined,
    unlockedMasterFeatureIds: [],
    elementLevel: 1,
    affection: 0,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    classVariantLevels: { [tpl.defaultClass]: 1 },
    equippedSpecialTroopId: undefined,
    specialTroopLevels: {},
    equippedBookIds: [],
    bookLevels: {},
    equippedItems: troopItemInstanceId ? { TROOP: troopItemInstanceId } : {},
    equippedSkillIds: [...tpl.startingSkills],
    learnedSkillIds: [...tpl.startingSkills],
    skillLevels: {
      [tpl.signatureSkillId]: 1,
      ...Object.fromEntries(tpl.startingSkills.map((s) => [s, 1])),
    },
    activeTraits: [...tpl.innateTraits],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
    formationId: 'CRANE',
  };
}

function createTroopItemForClass(troopClass: TroopClassId, upgradeLevel = 0, tag = 'init'): InventoryItem {
  const templateId = TROOP_ITEM_BY_CLASS[troopClass] ?? 'trp_guardian';
  return {
    instanceId: `trp_${tag}_${troopClass}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    templateId,
    upgradeLevel: Math.max(0, Math.min(9, upgradeLevel)),
  };
}

function buildAutoFormationSlots(roster: Record<string, HeroInstance>, priorityIds?: string[]): FormationSlot[] {
  const allIds = priorityIds
    ? [...new Set([...priorityIds, ...Object.keys(roster)])].filter((id) => Boolean(roster[id]))
    : Object.keys(roster);

  const slots: FormationSlot[] = [];
  const frontTaken = [false, false, false, false];
  const backTaken = [false, false, false, false];

  for (const hid of allIds.slice(0, 8)) {
    const hero = roster[hid];
    if (!hero) continue;
    const pref = TROOP_CLASSES[hero.troopClass].recommendedRow;
    let placed = false;

    if (pref === 'FRONT') {
      const idx = frontTaken.findIndex((t) => !t);
      if (idx !== -1) {
        frontTaken[idx] = true;
        slots.push({ heroId: hid, row: 'FRONT', lane: idx });
        placed = true;
      }
    } else {
      const idx = backTaken.findIndex((t) => !t);
      if (idx !== -1) {
        backTaken[idx] = true;
        slots.push({ heroId: hid, row: 'BACK', lane: idx });
        placed = true;
      }
    }

    if (!placed) {
      const fIdx = frontTaken.findIndex((t) => !t);
      if (fIdx !== -1) {
        frontTaken[fIdx] = true;
        slots.push({ heroId: hid, row: 'FRONT', lane: fIdx });
      } else {
        const bIdx = backTaken.findIndex((t) => !t);
        if (bIdx !== -1) {
          backTaken[bIdx] = true;
          slots.push({ heroId: hid, row: 'BACK', lane: bIdx });
        }
      }
    }
  }
  return slots;
}

function createEmptySave(): GameSaveState {
  const today = getTodayDateKey();
  return {
    started: false,
    day: 1,
    canAdvanceDay: false,
    gold: 750,
    fame: 60,
    wood: 85,
    iron: 65,
    stone: 75,
    refinementStones: 6,
    classManuals: 2,
    giftWine: 3,
    recruitTickets: 5,
    promotionSeals: 4,
    lastSupplyCheckDate: today,
    lastSupplyClaimDate: null,
    accumulatedSupplyDays: 1,
    heroMaterials: {},
    buildings: { ...DEFAULT_BUILDINGS },
    formationLevels: { ...DEFAULT_FORMATION_LEVELS },
    roster: {},
    deployedIds: [],
    formationId: 'CRANE',
    formationSlots: [],
    inventory: [
      { instanceId: 'start_wpn_1', templateId: 'wpn_iron_halberd', upgradeLevel: 0 },
      { instanceId: 'start_arm_1', templateId: 'arm_leather_lamellar', upgradeLevel: 0 },
      { instanceId: 'start_mnt_1', templateId: 'mnt_warhorse', upgradeLevel: 0 },
      { instanceId: 'start_rel_1', templateId: 'rel_bronze_compass', upgradeLevel: 0 },
    ],
    bonds: createInitialBonds(),
    unlockedSkillBooks: [],
    droppedMilitaryBooks: { LOW: 1, MID: 0, HIGH: 0, LEGEND: 0 },
    soundMuted: false,
    missionsSeed: 1,
  };
}

function loadSave(): GameSaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptySave();
    const parsed = JSON.parse(raw) as Partial<GameSaveState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.bonds) return createEmptySave();
    const base = createEmptySave();

    const nextInventory = Array.isArray(parsed.inventory) ? [...parsed.inventory] : [...base.inventory];
    const rawRoster = parsed.roster ?? {};
    const hydratedRoster: Record<string, HeroInstance> = {};
    for (const [hid, h] of Object.entries(rawRoster)) {
      const tpl = HERO_TEMPLATES[hid];
      if (!tpl || !h) continue;
      const eq = { ...(h.equippedItems ?? {}) };
      if (!eq.TROOP) {
        const curCls = h.troopClass || tpl.defaultClass;
        const upg = Math.max(0, Math.min(9, (h.classVariantLevels?.[curCls] ?? 1) - 1));
        const troopItem = createTroopItemForClass(curCls, upg, hid);
        nextInventory.push(troopItem);
        eq.TROOP = troopItem.instanceId;
      }
      const rawTier = typeof h.promotionTier === 'number' ? h.promotionTier : 0;
      const safeTier = Math.max(0, Math.min(5, rawTier)) as HeroInstance['promotionTier'];
      const masterGrade = getHeroMasterGrade({
        id: hid,
        masterGrade: h.masterGrade,
        zhaoyunMasterGrade: h.zhaoyunMasterGrade,
        legendAwakened: h.legendAwakened,
      });
      const zyGrade = hid === 'zhaoyun' ? masterGrade : undefined;
      const unlockedMasterFeatureIds = Array.isArray(h.unlockedMasterFeatureIds)
        ? h.unlockedMasterFeatureIds
        : [];
      const nextLearned =
        hid === 'gongsunzan' && !h.learnedSkillIds.includes('tac_barrage')
          ? [...h.learnedSkillIds, 'tac_barrage']
          : h.learnedSkillIds;
      const nextEquipped =
        hid === 'gongsunzan' &&
        !h.equippedSkillIds.includes('tac_barrage') &&
        h.equippedSkillIds.length < 4
          ? [...h.equippedSkillIds, 'tac_barrage']
          : h.equippedSkillIds;
      hydratedRoster[hid] = {
        ...h,
        learnedSkillIds: nextLearned,
        equippedSkillIds: nextEquipped,
        promotionTier: safeTier,
        masterGrade,
        zhaoyunMasterGrade: zyGrade,
        unlockedMasterFeatureIds,
        elementLevel: typeof h.elementLevel === 'number' ? Math.max(1, Math.min(5, h.elementLevel)) : 1,
        affection:
          typeof h.affection === 'number'
            ? Math.max(0, Math.min(getHeroAffectionCap(hid), h.affection))
            : 0,
        bookExp: typeof h.bookExp === 'number' ? Math.max(0, h.bookExp) : 0,
        bookBonusStats: {
          str: h.bookBonusStats?.str ?? 0,
          int: h.bookBonusStats?.int ?? 0,
          ldr: h.bookBonusStats?.ldr ?? 0,
          agi: h.bookBonusStats?.agi ?? 0,
        },
        legendAwakened: hid === 'zhaoyun' ? masterGrade >= 5 || Boolean(h.legendAwakened) : false,
        equippedSpecialTroopId: h.equippedSpecialTroopId,
        specialTroopLevels: h.specialTroopLevels ?? {},
        equippedBookIds: Array.isArray(h.equippedBookIds) ? h.equippedBookIds : [],
        bookLevels: h.bookLevels ?? {},
        equippedItems: eq,
        classVariantLevels: h.classVariantLevels ?? { [h.troopClass]: 1 },
        formationId: h.formationId ?? parsed.formationId ?? 'CRANE',
      };
    }

    const formationSlots =
      Array.isArray(parsed.formationSlots) && parsed.formationSlots.length > 0
        ? parsed.formationSlots.filter((s) => Boolean(hydratedRoster[s.heroId]))
        : buildAutoFormationSlots(hydratedRoster, parsed.deployedIds);

    const mergedBonds = { ...createInitialBonds(), ...parsed.bonds };
    for (const [pk, canonical] of Object.entries(HISTORICAL_BONDS)) {
      const existing = mergedBonds[pk];
      if (existing) {
        mergedBonds[pk] = {
          ...existing,
          category: canonical.category,
          title: canonical.title,
          bonusLabel: canonical.bonusLabel,
          isHistoricalRival: canonical.isRival,
        };
      }
    }

    const merged: GameSaveState = {
      ...base,
      ...parsed,
      canAdvanceDay: Boolean(parsed.canAdvanceDay),
      wood: typeof parsed.wood === 'number' ? parsed.wood : base.wood,
      iron: typeof parsed.iron === 'number' ? parsed.iron : base.iron,
      stone: typeof parsed.stone === 'number' ? parsed.stone : base.stone,
      recruitTickets: typeof parsed.recruitTickets === 'number' ? parsed.recruitTickets : base.recruitTickets,
      promotionSeals: typeof parsed.promotionSeals === 'number' ? parsed.promotionSeals : base.promotionSeals,
      lastSupplyCheckDate: parsed.lastSupplyCheckDate ?? base.lastSupplyCheckDate,
      lastSupplyClaimDate: parsed.lastSupplyClaimDate ?? null,
      accumulatedSupplyDays:
        typeof parsed.accumulatedSupplyDays === 'number' ? parsed.accumulatedSupplyDays : base.accumulatedSupplyDays,
      heroMaterials: { ...(parsed.heroMaterials ?? {}) },
      buildings: { ...DEFAULT_BUILDINGS, ...(parsed.buildings ?? {}) },
      formationLevels: { ...DEFAULT_FORMATION_LEVELS, ...(parsed.formationLevels ?? {}) },
      droppedMilitaryBooks: {
        LOW: 0,
        MID: 0,
        HIGH: 0,
        LEGEND: 0,
        ...(parsed.droppedMilitaryBooks ?? {}),
      },
      inventory: nextInventory,
      roster: hydratedRoster,
      bonds: mergedBonds,
      formationId: parsed.formationId ?? 'CRANE',
      formationSlots,
      deployedIds: formationSlots.map((s) => s.heroId),
    };

    return syncDailySupplyState(merged);
  } catch {
    return createEmptySave();
  }
}

export default function App() {
  const [save, setSave] = useState<GameSaveState>(loadSave);
  const [activeTab, setActiveTab] = useState<NavTab>('EXPEDITION');
  const [activeBattle, setActiveBattle] = useState<MissionDef | null>(null);
  const [showRecruit, setShowRecruit] = useState(false);
  const [codexTab, setCodexTab] = useState<CodexSectionTab | null>(null);
  const [viewportSize, setViewportSize] = useState(() => ({
    w: typeof window !== 'undefined' ? Math.round(window.visualViewport?.width ?? window.innerWidth) : 1280,
    h: typeof window !== 'undefined' ? Math.round(window.visualViewport?.height ?? window.innerHeight) : 720,
  }));

  useEffect(() => {
    const updateSize = () => {
      const nextW = Math.round(window.visualViewport?.width ?? window.innerWidth);
      const nextH = Math.round(window.visualViewport?.height ?? window.innerHeight);
      setViewportSize((prev) => (prev.w === nextW && prev.h === nextH ? prev : { w: nextW, h: nextH }));
    };
    window.addEventListener('resize', updateSize);
    window.addEventListener('orientationchange', updateSize);
    window.visualViewport?.addEventListener('resize', updateSize);
    window.visualViewport?.addEventListener('scroll', updateSize);
    return () => {
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('orientationchange', updateSize);
      window.visualViewport?.removeEventListener('resize', updateSize);
      window.visualViewport?.removeEventListener('scroll', updateSize);
    };
  }, []);

  const isPortraitMobile = viewportSize.h > viewportSize.w && viewportSize.w < 900;
  const effectiveWidth = isPortraitMobile ? viewportSize.h : viewportSize.w;
  const effectiveHeight = isPortraitMobile ? viewportSize.w : viewportSize.h;
  const isPhoneViewport = effectiveWidth < 960 || effectiveHeight < 520;
  const isCompactLandscape = effectiveHeight < 520;

  useEffect(() => {
    setSoundMuted(save.soundMuted);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // ignore storage quota errors
    }
  }, [save]);

  // Periodically check calendar day rollover for Citadel daily supply accumulation
  useEffect(() => {
    const interval = window.setInterval(() => {
      setSave((prev) => syncDailySupplyState(prev));
    }, 30000);
    return () => window.clearInterval(interval);
  }, []);

  const avgPartyLevel = useMemo(() => {
    const list = Object.values(save.roster);
    if (list.length === 0) return 1;
    return list.reduce((acc, h) => acc + h.level, 0) / list.length;
  }, [save.roster]);

  const missions = useMemo(
    () => generateSandboxMissions(avgPartyLevel, save.missionsSeed),
    [avgPartyLevel, save.missionsSeed]
  );

  // Choose initial 3-hero starter camp (All allies start at C등급 + default TROOP item equipped)
  const handleSelectStarter = (heroIds: string[]) => {
    playSfx('levelup');
    const roster: Record<string, HeroInstance> = {};
    const troopItems: InventoryItem[] = [];
    heroIds.forEach((id) => {
      const tpl = HERO_TEMPLATES[id];
      const trpItem = createTroopItemForClass(tpl.defaultClass, 0, id);
      troopItems.push(trpItem);
      roster[id] = createHeroInstance(id, trpItem.instanceId);
    });
    const extraStarter: InventoryItem = heroIds.includes('zhouyu')
      ? { instanceId: 'starter_fan', templateId: 'wpn_feather_fan', upgradeLevel: 1 }
      : { instanceId: 'starter_sword', templateId: 'wpn_twin_swords', upgradeLevel: 0 };

    const slots = buildAutoFormationSlots(roster, heroIds);

    setSave((prev) => ({
      ...prev,
      started: true,
      roster,
      formationSlots: slots,
      deployedIds: slots.map((s) => s.heroId),
      inventory: [...prev.inventory, ...troopItems, extraStarter],
    }));
  };

  const handleRecruit = (heroId: string, useInstantGold = false) => {
    const tpl = HERO_TEMPLATES[heroId];
    if (!tpl || save.roster[heroId]) return;
    const costGold = useInstantGold ? Math.round(tpl.recruitCostGold * 1.5) : tpl.recruitCostGold;
    if (save.gold < costGold) return;
    if (!useInstantGold && save.fame < tpl.recruitRequiredFame) return;

    playSfx('levelup');
    const trpItem = createTroopItemForClass(tpl.defaultClass, 0, heroId);
    const newHero = createHeroInstance(heroId, trpItem.instanceId);
    setSave((prev) => {
      const nextRoster = { ...prev.roster, [heroId]: newHero };
      let nextSlots = [...prev.formationSlots];
      if (nextSlots.length < 8) {
        nextSlots = buildAutoFormationSlots(nextRoster, [...nextSlots.map((s) => s.heroId), heroId]);
      }
      return {
        ...prev,
        gold: prev.gold - costGold,
        roster: nextRoster,
        inventory: [...prev.inventory, trpItem],
        formationSlots: nextSlots,
        deployedIds: nextSlots.map((s) => s.heroId),
      };
    });
  };

  // Gacha Pull Handler (1x or 10x with Gold or Tickets — every newly pulled ally starts at C등급)
  const handleGachaPull = (count: 1 | 10, currency: 'GOLD' | 'TICKET'): GachaPullResult[] => {
    const ticketCost = count === 10 ? 10 : 1;
    const goldCost = count === 10 ? 2250 : 250;

    if (currency === 'TICKET' && save.recruitTickets < ticketCost) return [];
    if (currency === 'GOLD' && save.gold < goldCost) return [];

    const allHeroes = Object.values(HERO_TEMPLATES);
    const poolS = allHeroes.filter((h) => h.baseGrade === 'S');
    const poolA = allHeroes.filter((h) => h.baseGrade === 'A');
    const poolB = allHeroes.filter((h) => h.baseGrade === 'B');

    const results: GachaPullResult[] = [];
    const nextRoster = { ...save.roster };
    const nextMaterials = { ...save.heroMaterials };
    const addedTroopItems: InventoryItem[] = [];
    let bonusSeals = 0;
    let nextSlots = [...save.formationSlots];

    let hadHighInTen = false;

    for (let i = 0; i < count; i++) {
      const roll = Math.random() * 100;
      let grade: 'S' | 'A' | 'B' = roll < 18 ? 'S' : roll < 60 ? 'A' : 'B';
      if (count === 10 && i === 9 && !hadHighInTen && grade === 'B') {
        grade = Math.random() < 0.35 ? 'S' : 'A';
      }
      if (grade === 'S' || grade === 'A') hadHighInTen = true;

      const candidatePool =
        grade === 'S'
          ? poolS
          : grade === 'A'
          ? poolA
          : poolB.length > 0
          ? poolB
          : poolA;
      const picked = candidatePool[Math.floor(Math.random() * candidatePool.length)];
      const alreadyOwned = Boolean(nextRoster[picked.id]);

      if (!alreadyOwned) {
        const trpItem = createTroopItemForClass(picked.defaultClass, 0, `${picked.id}_${i}`);
        addedTroopItems.push(trpItem);
        nextRoster[picked.id] = createHeroInstance(picked.id, trpItem.instanceId);
        const sealGift = picked.baseGrade === 'S' ? 2 : picked.baseGrade === 'A' ? 1 : 0;
        bonusSeals += sealGift;
        if (nextSlots.length < 8) {
          nextSlots = buildAutoFormationSlots(nextRoster, [...nextSlots.map((s) => s.heroId), picked.id]);
        }
        results.push({
          heroId: picked.id,
          isNew: true,
          materialGain: 0,
          baseGrade: picked.baseGrade,
        });
      } else {
        nextMaterials[picked.id] = (nextMaterials[picked.id] ?? 0) + 1;
        bonusSeals += 1;
        results.push({
          heroId: picked.id,
          isNew: false,
          materialGain: 1,
          baseGrade: picked.baseGrade,
        });
      }
    }

    playSfx(results.some((r) => r.baseGrade === 'S' || r.isNew) ? 'levelup' : 'skill');

    setSave((prev) => ({
      ...prev,
      gold: currency === 'GOLD' ? prev.gold - goldCost : prev.gold,
      recruitTickets: currency === 'TICKET' ? prev.recruitTickets - ticketCost : prev.recruitTickets,
      promotionSeals: prev.promotionSeals + bonusSeals,
      roster: nextRoster,
      heroMaterials: nextMaterials,
      inventory: [...prev.inventory, ...addedTroopItems],
      formationSlots: nextSlots,
      deployedIds: nextSlots.map((s) => s.heroId),
    }));

    return results;
  };

  // Promote hero grade: C -> B -> A -> S -> S★ -> S★★ (using Hero Material OR Promotion Seals)
  const handlePromoteHeroGrade = (heroId: string, useSeals = false) => {
    setSave((prev) => {
      const h = prev.roster[heroId];
      const tpl = HERO_TEMPLATES[heroId];
      if (!h || !tpl) return prev;
      const currentTier = h.promotionTier ?? 0;
      const cost = getNextPromotionCost(currentTier);
      if (!cost || prev.gold < cost.goldCost) return prev;

      const mats = prev.heroMaterials[heroId] ?? 0;
      const canUseMat = mats >= cost.materialCost;
      const canUseSeal = prev.promotionSeals >= cost.sealCost;

      if (useSeals && !canUseSeal) return prev;
      if (!useSeals && !canUseMat && !canUseSeal) return prev;

      const payWithSeals = useSeals || !canUseMat;

      playSfx('combo');
      return {
        ...prev,
        gold: prev.gold - cost.goldCost,
        promotionSeals: payWithSeals ? prev.promotionSeals - cost.sealCost : prev.promotionSeals,
        heroMaterials: payWithSeals
          ? prev.heroMaterials
          : {
              ...prev.heroMaterials,
              [heroId]: mats - cost.materialCost,
            },
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            promotionTier: cost.nextTier,
          },
        },
      };
    });
  };

  const handleUpgradeBuilding = (id: BuildingId) => {
    setSave((prev) => {
      const lv = prev.buildings[id] ?? 0;
      const def = CASTLE_BUILDINGS[id];
      if (lv >= def.maxLevel) return prev;
      const cost = getBuildingUpgradeCost(id, lv);
      if (
        prev.gold < cost.gold ||
        prev.wood < cost.wood ||
        prev.iron < cost.iron ||
        prev.stone < cost.stone
      ) {
        return prev;
      }
      playSfx('levelup');
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        wood: prev.wood - cost.wood,
        iron: prev.iron - cost.iron,
        stone: prev.stone - cost.stone,
        buildings: { ...prev.buildings, [id]: lv + 1 },
      };
    });
  };

  // Daily supply claimable 1x/real calendar day; accumulates unclaimed days automatically
  const handleCollectDailySupply = () => {
    setSave((prev) => {
      const synced = syncDailySupplyState(prev);
      const daysToClaim = synced.accumulatedSupplyDays;
      if (daysToClaim <= 0) return synced;
      playSfx('heal');
      const buffs = getCastleGlobalBuffs(synced.buildings);
      const today = getTodayDateKey();
      return {
        ...synced,
        wood: synced.wood + buffs.dailyWood * daysToClaim,
        iron: synced.iron + buffs.dailyIron * daysToClaim,
        stone: synced.stone + buffs.dailyStone * daysToClaim,
        gold: synced.gold + buffs.dailyGold * daysToClaim,
        recruitTickets: synced.recruitTickets + daysToClaim,
        lastSupplyClaimDate: today,
        lastSupplyCheckDate: today,
        accumulatedSupplyDays: 0,
      };
    });
  };

  const handleExchangeMaterial = (kind: 'CRAFT_STONE' | 'CRAFT_MANUAL' | 'SELL_BUNDLE') => {
    setSave((prev) => {
      if (kind === 'CRAFT_STONE' && prev.iron >= 25 && prev.stone >= 20) {
        playSfx('select');
        return {
          ...prev,
          iron: prev.iron - 25,
          stone: prev.stone - 20,
          refinementStones: prev.refinementStones + 2,
        };
      }
      if (kind === 'CRAFT_MANUAL' && prev.wood >= 35 && prev.gold >= 80) {
        playSfx('select');
        return {
          ...prev,
          wood: prev.wood - 35,
          gold: prev.gold - 80,
          classManuals: prev.classManuals + 1,
        };
      }
      if (kind === 'SELL_BUNDLE' && prev.wood >= 20 && prev.iron >= 15 && prev.stone >= 15) {
        playSfx('select');
        return {
          ...prev,
          wood: prev.wood - 20,
          iron: prev.iron - 15,
          stone: prev.stone - 15,
          gold: prev.gold + 180,
        };
      }
      return prev;
    });
  };

  const handleChangeFormation = (id: FormationId) => {
    playSfx('select');
    setSave((prev) => {
      const nextRoster: Record<string, HeroInstance> = {};
      for (const [hid, h] of Object.entries(prev.roster)) {
        nextRoster[hid] = { ...h, formationId: id };
      }
      return { ...prev, formationId: id, roster: nextRoster };
    });
  };

  const handleChangeHeroFormation = (heroId: string, id: FormationId) => {
    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: { ...h, formationId: id },
        },
      };
    });
  };

  const handleUpgradeFormationDoctrine = (formationId: FormationId) => {
    setSave((prev) => {
      const curLv = prev.formationLevels?.[formationId] ?? 1;
      if (curLv >= MAX_FORMATION_LEVEL) return prev;
      const cost = getFormationUpgradeCost(curLv);
      if (!cost || prev.gold < cost.gold || prev.wood < cost.wood || prev.stone < cost.stone) return prev;
      playSfx('levelup');
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        wood: prev.wood - cost.wood,
        stone: prev.stone - cost.stone,
        formationLevels: {
          ...prev.formationLevels,
          [formationId]: curLv + 1,
        },
      };
    });
  };

  const handleTrainElement = (heroId: string) => {
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const curLv = h.elementLevel ?? 1;
      if (curLv >= MAX_ELEMENT_LEVEL) return prev;
      const cost = getElementTrainCost(curLv);
      if (!cost || prev.gold < cost.gold || prev.refinementStones < cost.stones) return prev;
      playSfx('levelup');
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        refinementStones: prev.refinementStones - cost.stones,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            elementLevel: curLv + 1,
          },
        },
      };
    });
  };

  const handleAssignSlot = (heroId: string, row: 'FRONT' | 'BACK', lane: number) => {
    playSfx('select');
    setSave((prev) => {
      const existingOfHero = prev.formationSlots.find((s) => s.heroId === heroId);
      const occupantAtTarget = prev.formationSlots.find((s) => s.row === row && s.lane === lane);

      const filtered = prev.formationSlots.filter(
        (s) => s.heroId !== heroId && !(s.row === row && s.lane === lane)
      );

      const nextSlots: FormationSlot[] = [...filtered, { heroId, row, lane }];

      if (occupantAtTarget && occupantAtTarget.heroId !== heroId && existingOfHero) {
        nextSlots.push({
          heroId: occupantAtTarget.heroId,
          row: existingOfHero.row,
          lane: existingOfHero.lane,
        });
      }

      const capped = nextSlots.slice(0, 8);
      return {
        ...prev,
        formationSlots: capped,
        deployedIds: capped.map((s) => s.heroId),
      };
    });
  };

  const handleRemoveFromFormation = (heroId: string) => {
    playSfx('select');
    setSave((prev) => {
      if (prev.formationSlots.length <= 1) return prev;
      const nextSlots = prev.formationSlots.filter((s) => s.heroId !== heroId);
      return {
        ...prev,
        formationSlots: nextSlots,
        deployedIds: nextSlots.map((s) => s.heroId),
      };
    });
  };

  const handleAutoFillFormation = () => {
    playSfx('select');
    setSave((prev) => {
      const nextSlots = buildAutoFormationSlots(prev.roster);
      return {
        ...prev,
        formationSlots: nextSlots,
        deployedIds: nextSlots.map((s) => s.heroId),
      };
    });
  };

  const handleAllocateStat = (heroId: string, stat: keyof CoreStats) => {
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h || h.unspentPoints <= 0) return prev;
      const activeCls = getHeroActiveTroopClass(h, prev.inventory);
      const trained = getHeroBaseTrainedStats(h, activeCls);
      if (trained.cappedFlags[stat]) return prev;
      playSfx('select');
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            unspentPoints: h.unspentPoints - 1,
            allocatedStats: { ...h.allocatedStats, [stat]: h.allocatedStats[stat] + 1 },
          },
        },
      };
    });
  };

  const handleResetHeroStats = (heroId: string) => {
    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const spent =
        h.allocatedStats.str +
        h.allocatedStats.int +
        h.allocatedStats.ldr +
        h.allocatedStats.agi;
      if (spent <= 0) return prev;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            unspentPoints: h.unspentPoints + spent,
            allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
          },
        },
      };
    });
  };

  const handleChangeOrPromoteClass = (heroId: string, classId: TroopClassId) => {
    const cls = TROOP_CLASSES[classId];
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const already = h.unlockedClasses.includes(classId);
      if (!already) {
        if (h.level < cls.requiredLevel || prev.gold < cls.goldCost || prev.classManuals < cls.manualCost) {
          return prev;
        }
      }
      playSfx('levelup');
      const curVarLv = h.classVariantLevels?.[classId] ?? 1;
      const trpTemplateId = TROOP_ITEM_BY_CLASS[classId];
      let nextInv = [...prev.inventory];
      let targetInst = nextInv.find((it) => it.templateId === trpTemplateId);
      if (!targetInst) {
        targetInst = createTroopItemForClass(classId, curVarLv - 1, heroId);
        nextInv = [...nextInv, targetInst];
      }
      const nextRoster = { ...prev.roster };
      // Unequip if someone else holds targetInst
      for (const [ohid, oh] of Object.entries(nextRoster)) {
        if (oh.equippedItems?.TROOP === targetInst.instanceId && ohid !== heroId) {
          const copyEq = { ...oh.equippedItems };
          delete copyEq.TROOP;
          nextRoster[ohid] = {
            ...oh,
            equippedItems: copyEq,
            troopClass: HERO_TEMPLATES[ohid].defaultClass,
          };
        }
      }
      nextRoster[heroId] = {
        ...h,
        troopClass: classId,
        equippedItems: { ...h.equippedItems, TROOP: targetInst.instanceId },
        unlockedClasses: already ? h.unlockedClasses : [...h.unlockedClasses, classId],
        classVariantLevels: {
          ...h.classVariantLevels,
          [classId]: curVarLv,
        },
      };
      return {
        ...prev,
        gold: already ? prev.gold : prev.gold - cls.goldCost,
        classManuals: already ? prev.classManuals : prev.classManuals - cls.manualCost,
        inventory: nextInv,
        roster: nextRoster,
      };
    });
  };

  const handleTrainVariantClass = (heroId: string, classId: TroopClassId) => {
    const cls = TROOP_CLASSES[classId];
    if (!cls) return;
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const curLv = h.classVariantLevels?.[classId] ?? 1;
      if (curLv >= MAX_VARIANT_LEVEL) return prev;
      const cost = getVariantTrainCost(curLv);
      if (!cost || prev.gold < cost.gold || prev.classManuals < cost.manual) return prev;

      playSfx('levelup');
      const nextLv = curLv + 1;
      const nextInv = prev.inventory.map((it) =>
        it.instanceId === h.equippedItems?.TROOP
          ? { ...it, upgradeLevel: Math.max(it.upgradeLevel, nextLv - 1) }
          : it
      );
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        classManuals: prev.classManuals - cost.manual,
        inventory: nextInv,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            classVariantLevels: {
              ...h.classVariantLevels,
              [classId]: nextLv,
            },
          },
        },
      };
    });
  };

  const handleEquipItem = (heroId: string, slot: ItemSlot, instanceId: string | undefined) => {
    playSfx('select');
    setSave((prev) => {
      const nextRoster = { ...prev.roster };
      if (instanceId) {
        for (const [hid, h] of Object.entries(nextRoster)) {
          if (h.equippedItems[slot] === instanceId) {
            const copy = { ...h.equippedItems };
            delete copy[slot];
            nextRoster[hid] = {
              ...h,
              equippedItems: copy,
              troopClass: slot === 'TROOP' ? HERO_TEMPLATES[hid].defaultClass : h.troopClass,
            };
          }
        }
      }
      const target = nextRoster[heroId];
      if (!target) return prev;
      const nextEq = { ...target.equippedItems };
      let nextTroopClass = target.troopClass;
      let nextUnlocked = target.unlockedClasses;
      let nextVarLevels = target.classVariantLevels;

      if (instanceId) {
        nextEq[slot] = instanceId;
        if (slot === 'TROOP') {
          const item = prev.inventory.find((i) => i.instanceId === instanceId);
          const tpl = item ? ITEM_TEMPLATES[item.templateId] : undefined;
          if (tpl?.grantsTroopClass) {
            nextTroopClass = tpl.grantsTroopClass;
            if (!nextUnlocked.includes(nextTroopClass)) {
              nextUnlocked = [...nextUnlocked, nextTroopClass];
            }
            nextVarLevels = {
              ...nextVarLevels,
              [nextTroopClass]: Math.min(MAX_VARIANT_LEVEL, (item?.upgradeLevel ?? 0) + 1),
            };
          }
        }
      } else {
        delete nextEq[slot];
        if (slot === 'TROOP') {
          nextTroopClass = HERO_TEMPLATES[heroId].defaultClass;
        }
      }

      nextRoster[heroId] = {
        ...target,
        equippedItems: nextEq,
        troopClass: nextTroopClass,
        unlockedClasses: nextUnlocked,
        classVariantLevels: nextVarLevels,
      };
      return { ...prev, roster: nextRoster };
    });
  };

  const handleToggleSkill = (heroId: string, skillId: string) => {
    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const equipped = h.equippedSkillIds.includes(skillId);
      let nextIds: string[];
      if (equipped) {
        nextIds = h.equippedSkillIds.filter((id) => id !== skillId);
      } else {
        if (h.equippedSkillIds.length >= 2) {
          nextIds = [h.equippedSkillIds[1], skillId];
        } else {
          nextIds = [...h.equippedSkillIds, skillId];
        }
      }
      return {
        ...prev,
        roster: { ...prev.roster, [heroId]: { ...h, equippedSkillIds: nextIds } },
      };
    });
  };

  const handleUpgradeSkill = (heroId: string, skillId: string) => {
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const lv = h.skillLevels[skillId] ?? 1;
      const cost = getSkillPromoteCost(lv);
      if (lv >= MAX_SKILL_LEVEL || !cost || prev.gold < cost.gold || prev.refinementStones < cost.books) return prev;
      playSfx('levelup');
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        refinementStones: prev.refinementStones - cost.books,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            skillLevels: { ...h.skillLevels, [skillId]: lv + 1 },
          },
        },
      };
    });
  };

  const handleAwakenTrait = (heroId: string, traitId: string) => {
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h || h.level < 4 || h.awakenedTraitUnlocked) return prev;
      playSfx('levelup');
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            activeTraits: [...h.activeTraits, traitId],
            awakenedTraitUnlocked: true,
          },
        },
      };
    });
  };

  const grantExpToHero = (h: HeroInstance, expAdd: number, killsAdd = 0, winAdd = 0): HeroInstance => {
    let lv = h.level;
    let exp = h.exp + expAdd;
    let pts = h.unspentPoints;
    while (exp >= getRequiredExpForNextLevel(lv) && lv < 50) {
      exp -= getRequiredExpForNextLevel(lv);
      lv += 1;
      pts += 2;
    }
    return {
      ...h,
      level: lv,
      exp,
      unspentPoints: pts,
      kills: h.kills + killsAdd,
      battlesWon: h.battlesWon + winAdd,
    };
  };

  const handleUnlockOrUpgradeSpecialTroop = (heroId: string, specialTroopId: string) => {
    const def = SPECIAL_TROOPS[specialTroopId];
    if (!def) return;
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const curLv = h.specialTroopLevels?.[specialTroopId] ?? 0;
      const cost = getSpecialTroopCost(specialTroopId, curLv);
      if (!cost || prev.gold < cost.gold || prev.classManuals < cost.manuals) return prev;
      playSfx('levelup');
      const nextLv = curLv + 1;
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        classManuals: prev.classManuals - cost.manuals,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            equippedSpecialTroopId:
              curLv === 0 || !h.equippedSpecialTroopId ? specialTroopId : h.equippedSpecialTroopId,
            specialTroopLevels: {
              ...(h.specialTroopLevels ?? {}),
              [specialTroopId]: nextLv,
            },
          },
        },
      };
    });
  };

  const handleEquipSpecialTroop = (heroId: string, specialTroopId: string | undefined) => {
    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      if (specialTroopId && (h.specialTroopLevels?.[specialTroopId] ?? 0) <= 0) return prev;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            equippedSpecialTroopId: specialTroopId,
          },
        },
      };
    });
  };

  const handleUnlockOrUpgradeBook = (heroId: string, bookId: string) => {
    const def = MILITARY_BOOKS[bookId];
    if (!def) return;
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const curLv = h.bookLevels?.[bookId] ?? 0;
      const cost = getMilitaryBookCost(bookId, curLv);
      if (!cost || prev.gold < cost.gold || prev.refinementStones < cost.stones) return prev;
      playSfx('levelup');
      const nextLv = curLv + 1;
      const prevEquipped = h.equippedBookIds ?? [];
      const nextEquipped =
        curLv === 0 && prevEquipped.length < 2 && !prevEquipped.includes(bookId)
          ? [...prevEquipped, bookId]
          : prevEquipped;
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        refinementStones: prev.refinementStones - cost.stones,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            equippedBookIds: nextEquipped,
            bookLevels: {
              ...(h.bookLevels ?? {}),
              [bookId]: nextLv,
            },
          },
        },
      };
    });
  };

  const handleToggleBook = (heroId: string, bookId: string) => {
    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h || (h.bookLevels?.[bookId] ?? 0) <= 0) return prev;
      const cur = h.equippedBookIds ?? [];
      let next: string[];
      if (cur.includes(bookId)) {
        next = cur.filter((id) => id !== bookId);
      } else if (cur.length >= 2) {
        next = [cur[1], bookId];
      } else {
        next = [...cur, bookId];
      }
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            equippedBookIds: next,
          },
        },
      };
    });
  };

  const handleTalkOrGiftHero = (heroId: string, kind: 'TALK' | 'GIFT'): string => {
    const h = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    if (!h || !tpl) return '장수를 찾을 수 없습니다.';
    const cap = getHeroAffectionCap(heroId);

    if (kind === 'TALK') {
      if (save.gold < 100) return '은화가 부족합니다. (은화 100 필요)';
      playSfx('select');
      setSave((prev) => {
        const target = prev.roster[heroId];
        if (!target) return prev;
        const gained = grantExpToHero(target, 30);
        return {
          ...prev,
          gold: prev.gold - 100,
          roster: {
            ...prev.roster,
            [heroId]: {
              ...gained,
              affection: Math.min(cap, (target.affection ?? 0) + 18),
            },
          },
        };
      });
      return `${tpl.name}와(과) 천하 대세와 군략을 논하며 깊은 신뢰를 쌓았습니다. (친화 +18 · 최대 ${cap} · EXP +30)`;
    }

    if (save.giftWine < 1) return '두강주(선물)가 부족합니다.';
    playSfx('heal');
    setSave((prev) => {
      const target = prev.roster[heroId];
      if (!target) return prev;
      const gained = grantExpToHero(target, 40);
      return {
        ...prev,
        giftWine: prev.giftWine - 1,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...gained,
            affection: Math.min(cap, (target.affection ?? 0) + 35),
          },
        },
      };
    });
    return `${tpl.name}에게 귀한 두강주를 올렸습니다! 진심 어린 충의를 다짐합니다. (친화 +35 · 최대 ${cap} · EXP +40)`;
  };

  const handleConsumeMilitaryBook = (heroId: string, grade: MilitaryBookGrade): string => {
    const h = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const def = MILITARY_BOOK_DROPS[grade];
    if (!h || !tpl || !def) return '대상을 찾을 수 없습니다.';
    const owned = save.droppedMilitaryBooks?.[grade] ?? 0;
    if (owned <= 0) return `${def.name}가 부족합니다. 전장 승리를 통해 획득하세요.`;

    const activeCls = getHeroActiveTroopClass(h, save.inventory);
    const outcome = applyBookExpGain(h, def.expGain, activeCls);
    const STAT_KO: Record<keyof CoreStats, string> = {
      str: '무력',
      int: '지력',
      ldr: '통솔',
      agi: '민첩',
    };

    playSfx(outcome.gains.length > 0 ? 'levelup' : 'select');
    setSave((prev) => {
      const curCount = prev.droppedMilitaryBooks?.[grade] ?? 0;
      const target = prev.roster[heroId];
      if (curCount <= 0 || !target) return prev;
      return {
        ...prev,
        droppedMilitaryBooks: {
          LOW: prev.droppedMilitaryBooks?.LOW ?? 0,
          MID: prev.droppedMilitaryBooks?.MID ?? 0,
          HIGH: prev.droppedMilitaryBooks?.HIGH ?? 0,
          LEGEND: prev.droppedMilitaryBooks?.LEGEND ?? 0,
          [grade]: curCount - 1,
        },
        roster: {
          ...prev.roster,
          [heroId]: outcome.nextHero,
        },
      };
    });

    if (outcome.gains.length > 0) {
      const gainText = outcome.gains.map((g) => `${STAT_KO[g.stat]} +${g.amount}`).join(', ');
      return `${tpl.name}에게 [${def.name}] 수련 적용! (+${def.expGain.toLocaleString()} EXP) → 10,000 EXP 돌파로 [${gainText}] 상승!`;
    }
    if (outcome.allCapped) {
      return `${tpl.name}의 현재 병종·등급 속성 상한에 모두 도달했습니다. 장수 승급이나 상위 병종으로 상한을 열어주세요!`;
    }
    return `${tpl.name}에게 [${def.name}] 수련 적용! (병서 EXP +${def.expGain.toLocaleString()} · 현재 ${(outcome.nextHero.bookExp ?? 0).toLocaleString()}/10,000)`;
  };

  const handlePromoteHeroMaster = (heroId: string): string => {
    const h = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    if (!h || !tpl) return '장수를 아직 등용하지 않았습니다.';

    const currentGrade = getHeroMasterGrade(h);
    const nextTier = getNextHeroMasterTier(heroId, currentGrade);
    if (!nextTier) return `${tpl.name} 명장 Ⅴ등급(풀만랩)을 이미 달성했습니다.`;
    if (h.level < nextTier.requiredLevel) {
      return `${nextTier.title} 승격에는 무장 Lv.${nextTier.requiredLevel} 이상이 필요합니다.`;
    }
    if (save.gold < nextTier.goldCost || save.promotionSeals < nextTier.sealCost) {
      return `은화 ${nextTier.goldCost} · 공훈 인장 ${nextTier.sealCost}개가 필요합니다.`;
    }

    playSfx('combo');
    setSave((prev) => {
      const target = prev.roster[heroId];
      if (!target) return prev;
      const curG = getHeroMasterGrade(target);
      const next = getNextHeroMasterTier(heroId, curG);
      if (
        !next ||
        target.level < next.requiredLevel ||
        prev.gold < next.goldCost ||
        prev.promotionSeals < next.sealCost
      ) {
        return prev;
      }
      const reachedMax = next.grade >= 5;
      const isZy = heroId === 'zhaoyun';
      return {
        ...prev,
        gold: prev.gold - next.goldCost,
        promotionSeals: prev.promotionSeals - next.sealCost,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...target,
            masterGrade: next.grade,
            zhaoyunMasterGrade: isZy ? next.grade : target.zhaoyunMasterGrade,
            legendAwakened: isZy ? reachedMax : target.legendAwakened,
            unspentPoints: target.unspentPoints + (reachedMax ? 2 : 1),
            skillLevels:
              isZy && reachedMax && tpl.awakenedSkillId
                ? { ...target.skillLevels, [tpl.awakenedSkillId]: 5 }
                : target.skillLevels,
          },
        },
      };
    });

    const tierInfo = getHeroMasterTierDef(heroId, nextTier.grade);
    const nextCap = getHeroMasterFeatureCap(h.promotionTier ?? 0, nextTier.grade);
    return `${tpl.name} [${tierInfo.title}] 달성! (${tierInfo.summary} · 명장 기능 한도 ${nextCap}개)`;
  };

  const handleUnlockMasterFeature = (heroId: string, featureId: string): string => {
    const h = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const feat = MASTER_FEATURES.find((f) => f.id === featureId);
    if (!h || !tpl || !feat) return '명장 기능 정보를 찾을 수 없습니다.';

    const check = canUnlockMasterFeature(h, feat);
    if (!check.ok) return check.reason ?? '개방 조건을 충족하지 못했습니다.';
    if (save.gold < feat.goldCost || save.promotionSeals < feat.sealCost) {
      return `은화 ${feat.goldCost} · 공훈 인장 ${feat.sealCost}개가 필요합니다.`;
    }

    playSfx('levelup');
    const curUnlocked = h.unlockedMasterFeatureIds ?? [];
    const cap = getHeroMasterFeatureCap(h.promotionTier ?? 0, getHeroMasterGrade(h));

    setSave((prev) => {
      const target = prev.roster[heroId];
      if (!target) return prev;
      const recheck = canUnlockMasterFeature(target, feat);
      if (!recheck.ok || prev.gold < feat.goldCost || prev.promotionSeals < feat.sealCost) {
        return prev;
      }
      const prevUnlocked = target.unlockedMasterFeatureIds ?? [];
      return {
        ...prev,
        gold: prev.gold - feat.goldCost,
        promotionSeals: prev.promotionSeals - feat.sealCost,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...target,
            unlockedMasterFeatureIds: [...prevUnlocked, feat.id],
          },
        },
      };
    });

    return `${tpl.name} 명장 기능 [${feat.name}] 개방 완료! (${curUnlocked.length + 1}/${cap} · ${feat.summary})`;
  };

  const handlePerformInteraction = (
    heroA: string,
    heroB: string,
    action: 'SPAR' | 'DEBATE' | 'BANQUET' | 'OATH'
  ): string => {
    const key = makePairKey(heroA, heroB);
    const nameA = HERO_TEMPLATES[heroA].name;
    const nameB = HERO_TEMPLATES[heroB].name;

    if (action === 'SPAR') {
      if (save.gold < 120) return '은화가 부족합니다.';
      playSfx('hit');
      setSave((prev) => {
        const b = prev.bonds[key];
        const nextAff = Math.min(300, b.affinity + 20);
        const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
        const hA = grantExpToHero(prev.roster[heroA], 45);
        const hB = grantExpToHero(prev.roster[heroB], 45);
        return {
          ...prev,
          gold: prev.gold - 120,
          roster: {
            ...prev.roster,
            [heroA]: { ...hA, affection: Math.min(getHeroAffectionCap(heroA), (hA.affection ?? 0) + 15) },
            [heroB]: { ...hB, affection: Math.min(getHeroAffectionCap(heroB), (hB.affection ?? 0) + 15) },
          },
          bonds: { ...prev.bonds, [key]: { ...b, affinity: nextAff, level: nextLv } },
        };
      });
      return `${nameA}와(과) ${nameB}이(가) 연무장에서 비무 대련을 펼쳤습니다! (두 장수 EXP +45 · 인연 +20 · 친화 +15)`;
    }

    if (action === 'DEBATE') {
      if (save.gold < 120) return '은화가 부족합니다.';
      playSfx('skill');
      setSave((prev) => {
        const b = prev.bonds[key];
        const nextAff = Math.min(300, b.affinity + 20);
        const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
        const hA = grantExpToHero(prev.roster[heroA], 45);
        const hB = grantExpToHero(prev.roster[heroB], 45);
        return {
          ...prev,
          gold: prev.gold - 120,
          roster: {
            ...prev.roster,
            [heroA]: { ...hA, affection: Math.min(getHeroAffectionCap(heroA), (hA.affection ?? 0) + 15) },
            [heroB]: { ...hB, affection: Math.min(getHeroAffectionCap(heroB), (hB.affection ?? 0) + 15) },
          },
          bonds: { ...prev.bonds, [key]: { ...b, affinity: nextAff, level: nextLv } },
        };
      });
      return `${nameA}와(과) ${nameB}이(가) 병법과 오행의 이치를 토론했습니다! (두 장수 EXP +45 · 인연 +20 · 친화 +15)`;
    }

    if (action === 'BANQUET') {
      if (save.giftWine < 1) return '두강주가 부족합니다.';
      playSfx('heal');
      setSave((prev) => {
        const b = prev.bonds[key];
        const nextAff = Math.min(300, b.affinity + 45);
        const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
        const hA = prev.roster[heroA];
        const hB = prev.roster[heroB];
        return {
          ...prev,
          giftWine: prev.giftWine - 1,
          roster: {
            ...prev.roster,
            [heroA]: { ...hA, affection: Math.min(getHeroAffectionCap(heroA), (hA.affection ?? 0) + 28) },
            [heroB]: { ...hB, affection: Math.min(getHeroAffectionCap(heroB), (hB.affection ?? 0) + 28) },
          },
          bonds: { ...prev.bonds, [key]: { ...b, affinity: nextAff, level: nextLv } },
        };
      });
      return `${nameA}와(과) ${nameB}이(가) 두강주를 나누며 난세의 회포를 풀었습니다! (인연 +45 · 친화 +28)`;
    }

    playSfx('combo');
    setSave((prev) => {
      const b = prev.bonds[key];
      const hA = prev.roster[heroA];
      const hB = prev.roster[heroB];
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroA]: { ...hA, unspentPoints: hA.unspentPoints + 3, affection: getHeroAffectionCap(heroA) },
          [heroB]: { ...hB, unspentPoints: hB.unspentPoints + 3, affection: getHeroAffectionCap(heroB) },
        },
        bonds: {
          ...prev.bonds,
          [key]: { ...b, affinity: 300, level: 3, title: '천하 결의' },
        },
      };
    });
    return `${nameA}와(과) ${nameB}이(가) 생사를 함께하는 결의를 맺었습니다! (인연 Lv.3 · 친화 MAX 달성!)`;
  };

  const handleUpgradeItem = (instanceId: string) => {
    setSave((prev) => {
      const idx = prev.inventory.findIndex((i) => i.instanceId === instanceId);
      if (idx === -1) return prev;
      const item = prev.inventory[idx];
      const tpl = ITEM_TEMPLATES[item.templateId];
      const maxUp = tpl?.slot === 'TROOP' ? 9 : 5;
      const goldCost = (item.upgradeLevel + 1) * 105;
      const stoneCost = Math.min(4, item.upgradeLevel + 1);
      if (item.upgradeLevel >= maxUp || prev.gold < goldCost || prev.refinementStones < stoneCost) return prev;
      playSfx('levelup');
      const nextUp = item.upgradeLevel + 1;
      const nextInv = [...prev.inventory];
      nextInv[idx] = { ...item, upgradeLevel: nextUp };

      // Sync variant level for any hero equipping this TROOP item
      let nextRoster = prev.roster;
      if (tpl?.slot === 'TROOP' && tpl.grantsTroopClass) {
        const clsId = tpl.grantsTroopClass;
        nextRoster = { ...prev.roster };
        for (const [hid, h] of Object.entries(nextRoster)) {
          if (h.equippedItems?.TROOP === instanceId) {
            nextRoster[hid] = {
              ...h,
              classVariantLevels: {
                ...h.classVariantLevels,
                [clsId]: nextUp + 1,
              },
            };
          }
        }
      }

      return {
        ...prev,
        gold: prev.gold - goldCost,
        refinementStones: prev.refinementStones - stoneCost,
        inventory: nextInv,
        roster: nextRoster,
      };
    });
  };

  const handleSalvageItem = (instanceId: string) => {
    playSfx('select');
    setSave((prev) => {
      const item = prev.inventory.find((i) => i.instanceId === instanceId);
      if (!item) return prev;
      const nextRoster = { ...prev.roster };
      for (const [hid, h] of Object.entries(nextRoster)) {
        const eq = { ...h.equippedItems };
        let changed = false;
        (Object.keys(eq) as ItemSlot[]).forEach((sl) => {
          if (eq[sl] === instanceId) {
            delete eq[sl];
            changed = true;
          }
        });
        if (changed) {
          nextRoster[hid] = {
            ...h,
            equippedItems: eq,
            troopClass: eq.TROOP ? h.troopClass : HERO_TEMPLATES[hid].defaultClass,
          };
        }
      }
      return {
        ...prev,
        gold: prev.gold + 80 + item.upgradeLevel * 60,
        refinementStones: prev.refinementStones + 1 + item.upgradeLevel,
        inventory: prev.inventory.filter((i) => i.instanceId !== instanceId),
        roster: nextRoster,
      };
    });
  };

  const handleBuyItem = (templateId: string) => {
    const tpl = ITEM_TEMPLATES[templateId];
    if (!tpl) return;
    setSave((prev) => {
      if (prev.gold < tpl.price) return prev;
      playSfx('select');
      const newItem: InventoryItem = {
        instanceId: `shop_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        templateId,
        upgradeLevel: 0,
      };
      return {
        ...prev,
        gold: prev.gold - tpl.price,
        inventory: [...prev.inventory, newItem],
      };
    });
  };

  const handleBuySupply = (type: 'MANUAL' | 'WINE' | 'STONES') => {
    setSave((prev) => {
      if (type === 'MANUAL' && prev.gold >= 220) {
        playSfx('select');
        return { ...prev, gold: prev.gold - 220, classManuals: prev.classManuals + 1 };
      }
      if (type === 'WINE' && prev.gold >= 180) {
        playSfx('select');
        return { ...prev, gold: prev.gold - 180, giftWine: prev.giftWine + 1 };
      }
      if (type === 'STONES' && prev.gold >= 240) {
        playSfx('select');
        return { ...prev, gold: prev.gold - 240, refinementStones: prev.refinementStones + 3 };
      }
      return prev;
    });
  };

  const handleBuySkillBook = (skillId: string, targetHeroId: string) => {
    const sk = SKILLS[skillId];
    if (!sk) return;
    setSave((prev) => {
      const h = prev.roster[targetHeroId];
      if (!h || prev.gold < 260 || h.learnedSkillIds.includes(skillId)) return prev;
      playSfx('levelup');
      const shouldAutoEquip = h.equippedSkillIds.length < 2 && !sk.isAwakenedUltimate;
      return {
        ...prev,
        gold: prev.gold - 260,
        roster: {
          ...prev.roster,
          [targetHeroId]: {
            ...h,
            learnedSkillIds: [...h.learnedSkillIds, skillId],
            equippedSkillIds: shouldAutoEquip ? [...h.equippedSkillIds, skillId] : h.equippedSkillIds,
            skillLevels: { ...h.skillLevels, [skillId]: sk.isPassive ? 3 : 1 },
          },
        },
      };
    });
  };

  const handlePullSkillGacha = (count: 1 | 10, targetHeroId: string): SkillGachaPullResult[] => {
    const goldCost = count === 10 ? 1600 : 180;
    const targetHero = save.roster[targetHeroId];
    if (!targetHero || save.gold < goldCost) return [];

    const outcome = rollSkillGachaPulls({ count, hero: targetHero });
    playSfx(
      outcome.results.some((r) => r.baseGrade === 'S' || r.outcome === 'NEW') ? 'levelup' : 'skill'
    );

    setSave((prev) => ({
      ...prev,
      gold: prev.gold - goldCost + outcome.totalBonusGold,
      refinementStones: prev.refinementStones + outcome.totalBonusStones,
      roster: {
        ...prev.roster,
        [targetHeroId]: outcome.nextHero,
      },
    }));

    return outcome.results;
  };

  const applyAdvanceDayState = (prev: GameSaveState): GameSaveState => {
    const buffs = getCastleGlobalBuffs(prev.buildings);
    const nextRoster: Record<string, HeroInstance> = {};
    for (const [hid, h] of Object.entries(prev.roster)) {
      nextRoster[hid] = grantExpToHero(h, 20, 0, 0);
    }
    return {
      ...prev,
      day: prev.day + 1,
      canAdvanceDay: false,
      gold: prev.gold + buffs.dailyGold,
      wood: prev.wood + buffs.dailyWood,
      iron: prev.iron + buffs.dailyIron,
      stone: prev.stone + buffs.dailyStone,
      recruitTickets: prev.recruitTickets + 1,
      promotionSeals: prev.promotionSeals + 2,
      roster: nextRoster,
      missionsSeed: prev.missionsSeed + 1,
    };
  };

  const handleAdvanceDay = () => {
    playSfx('heal');
    setSave((prev) => {
      if (!prev.canAdvanceDay) return prev;
      return applyAdvanceDayState(prev);
    });
  };

  const handleFinishBattle = (result: BattleResultSummary, advanceDayNow = false) => {
    setSave((prev) => {
      const nextRoster = { ...prev.roster };
      result.heroExpGains.forEach((g) => {
        const h = nextRoster[g.heroId];
        if (h) {
          const gained = grantExpToHero(
            h,
            g.expGained,
            g.kills,
            result.victory ? 1 : 0
          );
          nextRoster[g.heroId] = {
            ...gained,
            affection: Math.min(
              getHeroAffectionCap(g.heroId),
              (h.affection ?? 0) + (result.victory ? 8 : 3)
            ),
          };
        }
      });

      const nextBonds = { ...prev.bonds };
      result.bondGains.forEach((bg) => {
        const b = nextBonds[bg.pairKey];
        if (b) {
          const nextAff = Math.min(300, b.affinity + bg.delta);
          const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
          nextBonds[bg.pairKey] = { ...b, affinity: nextAff, level: nextLv };
        }
      });

      const nextDroppedBooks = {
        LOW: prev.droppedMilitaryBooks?.LOW ?? 0,
        MID: prev.droppedMilitaryBooks?.MID ?? 0,
        HIGH: prev.droppedMilitaryBooks?.HIGH ?? 0,
        LEGEND: prev.droppedMilitaryBooks?.LEGEND ?? 0,
      };
      if (result.droppedBookGrade && (result.droppedBookCount ?? 0) > 0) {
        nextDroppedBooks[result.droppedBookGrade] =
          (nextDroppedBooks[result.droppedBookGrade] ?? 0) + (result.droppedBookCount ?? 0);
      }

      const afterBattle: GameSaveState = {
        ...prev,
        canAdvanceDay: true,
        gold: prev.gold + result.goldEarned,
        fame: prev.fame + result.fameEarned,
        wood: prev.wood + result.woodEarned,
        iron: prev.iron + result.ironEarned,
        stone: prev.stone + result.stoneMatEarned,
        refinementStones: prev.refinementStones + result.stonesEarned,
        recruitTickets: prev.recruitTickets + (result.ticketsEarned ?? 0),
        promotionSeals: prev.promotionSeals + (result.sealsEarned ?? 0),
        droppedMilitaryBooks: nextDroppedBooks,
        roster: nextRoster,
        bonds: nextBonds,
        inventory: [...prev.inventory, ...result.droppedItems],
        missionsSeed: prev.missionsSeed + 1,
      };

      return advanceDayNow ? applyAdvanceDayState(afterBattle) : afterBattle;
    });
    setActiveBattle(null);
  };

  const handleResetGame = () => {
    const fresh = createEmptySave();
    setSave(fresh);
    setActiveBattle(null);
    setActiveTab('EXPEDITION');
  };

  const NAV_ITEMS: { id: NavTab; label: string; compactLabel: string }[] = [
    { id: 'CITADEL', label: '성채 경영', compactLabel: '성채 경영' },
    { id: 'EXPEDITION', label: '출정 작전', compactLabel: '출정 작전' },
    { id: 'ROSTER', label: '장수 육성', compactLabel: '장수 육성' },
    { id: 'INTERACTION', label: '인연 교류', compactLabel: '인연 교류' },
    { id: 'TROOP_HALL', label: '병종', compactLabel: '병종' },
    { id: 'ARMORY', label: '장비 · 무기고', compactLabel: '장비·무기고' },
  ];

  const rotatedStageStyle: React.CSSProperties = isPortraitMobile
    ? {
        position: 'fixed',
        top: 0,
        left: 0,
        width: `${viewportSize.h}px`,
        height: `${viewportSize.w}px`,
        transform: 'rotate(90deg) translateY(-100%)',
        transformOrigin: 'top left',
      }
    : {
        width: '100%',
        height: `${viewportSize.h}px`,
      };

  const formationSummaryLabel = (() => {
    const usedForms = new Set(
      save.formationSlots
        .map((s) => save.roster[s.heroId]?.formationId ?? save.formationId)
        .filter(Boolean)
    );
    const rawName =
      usedForms.size === 1
        ? FORMATIONS[Array.from(usedForms)[0]].name
        : usedForms.size > 1
        ? `개별진형(${usedForms.size}종)`
        : FORMATIONS[save.formationId].name;
    return isPhoneViewport ? rawName.replace(/\s*\(.*?\)/, '') : rawName;
  })();

  const isFixedViewportContent = Boolean(
    activeBattle || (save.started && (activeTab === 'ROSTER' || activeTab === 'EXPEDITION'))
  );

  return (
    <div
      style={rotatedStageStyle}
      className="@container overflow-hidden bg-[#0E1014] text-[#EAE6DF] flex flex-col"
    >
      {/* Single-Row Landscape Top Bar (Always 3-Zone Horizontal) */}
      <header className="border-b border-[#232833] bg-[#12151B]/95 backdrop-blur shrink-0 z-30">
        <div
          className={`max-w-[1360px] mx-auto flex items-center justify-between ${
            isPhoneViewport ? 'px-2.5 py-1 gap-2' : 'px-6 py-2.5 gap-6'
          }`}
        >
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => {
              if (!activeBattle) setActiveTab('CITADEL');
            }}
            className={`${
              isPhoneViewport ? 'text-sm' : 'text-xl'
            } font-bold tracking-tight text-[#F3EFE8] font-display whitespace-nowrap shrink-0 cursor-pointer`}
          >
            군웅전
          </button>

          {/* Zone 2: Horizontal Scroll-Safe Single-Line Nav Links */}
          <nav
            className={`flex items-center font-medium overflow-x-auto no-scrollbar min-w-0 py-0.5 ${
              isPhoneViewport ? 'gap-2.5 text-[11px]' : 'gap-6 text-sm'
            }`}
          >
            {NAV_ITEMS.map((item) => {
              const active = !activeBattle && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  disabled={Boolean(activeBattle)}
                  onClick={() => setActiveTab(item.id)}
                  className={`pb-0.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#D4A853] text-[#F3EFE8]'
                      : activeBattle
                      ? 'border-transparent text-[#525A68] cursor-not-allowed'
                      : 'border-transparent text-[#9EA4B0] hover:text-[#EAE6DF] cursor-pointer'
                  }`}
                >
                  {isPhoneViewport ? item.compactLabel : item.label}
                  {item.id === 'CITADEL' && save.accumulatedSupplyDays > 0 && (
                    <span className="ml-0.5 text-[10px] font-mono-num text-[#4CA97E]">
                      ({save.accumulatedSupplyDays})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              disabled={Boolean(activeBattle)}
              onClick={() => setShowRecruit(true)}
              className={`inline-flex items-center rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isPhoneViewport ? 'gap-1 px-2 py-1 text-[11px]' : 'gap-1.5 px-4 py-1.5 text-xs'
              } ${
                activeBattle
                  ? 'bg-[#252A33] text-[#5C6473] cursor-not-allowed'
                  : 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
              }`}
            >
              <UserPlus className={isPhoneViewport ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
              명장 등용
            </button>
          </div>
        </div>
      </header>

      {/* Clean Economy & Utility Sub-bar (Hidden during active battle to preserve full-screen battlefield) */}
      {!activeBattle && (
        <div className="border-b border-[#1D222B] bg-[#13161C] shrink-0">
          <div
            className={`max-w-[1360px] mx-auto flex items-center justify-between overflow-x-auto no-scrollbar ${
              isPhoneViewport
                ? 'px-2.5 py-0.5 gap-2 text-[10.5px]'
                : isCompactLandscape
                ? 'px-4 py-1 gap-3 text-[11px]'
                : 'px-6 py-1.5 gap-3 text-xs'
            }`}
          >
            <div
              className={`flex items-center font-mono-num text-[#9EA4B0] whitespace-nowrap shrink-0 ${
                isPhoneViewport ? 'gap-x-2' : 'gap-x-3.5'
              }`}
            >
              <span>
                {isPhoneViewport ? '' : '제 '}
                <strong className="text-[#F3EFE8]">{save.day}</strong>일차 ·{' '}
                <span className="text-[#D4A853]">{formationSummaryLabel}</span>
              </span>
              <span className="inline-flex items-center gap-0.5">
                <Coins className={isPhoneViewport ? 'w-3 h-3 text-[#D4A853]' : 'w-3.5 h-3.5 text-[#D4A853]'} />
                <strong className="text-[#D4A853]">{save.gold.toLocaleString()}</strong>
              </span>
              <span className="inline-flex items-center gap-0.5">
                <Ticket className={isPhoneViewport ? 'w-3 h-3 text-[#4F94D4]' : 'w-3.5 h-3.5 text-[#4F94D4]'} />
                <strong className="text-[#4F94D4]">{save.recruitTickets}</strong>
              </span>
              <span className="inline-flex items-center gap-0.5">
                <Medal className={isPhoneViewport ? 'w-3 h-3 text-[#F5B041]' : 'w-3.5 h-3.5 text-[#F5B041]'} />
                <strong className="text-[#F5B041]">{save.promotionSeals}</strong>
              </span>
              <span className="inline-flex items-center gap-0.5">
                <Award className={isPhoneViewport ? 'w-3 h-3 text-[#4CA97E]' : 'w-3.5 h-3.5 text-[#4CA97E]'} />
                <strong className="text-[#4CA97E]">{save.fame.toLocaleString()}</strong>
              </span>
              <span className="inline-flex items-center gap-0.5">
                <Trees className={isPhoneViewport ? 'w-3 h-3 text-[#58B385]' : 'w-3.5 h-3.5 text-[#58B385]'} />
                <strong className="text-[#EAE6DF]">{save.wood.toLocaleString()}</strong>
              </span>
              <span className="inline-flex items-center gap-0.5">
                <Pickaxe className={isPhoneViewport ? 'w-3 h-3 text-[#8DA2FB]' : 'w-3.5 h-3.5 text-[#8DA2FB]'} />
                <strong className="text-[#EAE6DF]">{save.iron.toLocaleString()}</strong>
              </span>
              <span className="inline-flex items-center gap-0.5">
                <Mountain className={isPhoneViewport ? 'w-3 h-3 text-[#C6A278]' : 'w-3.5 h-3.5 text-[#C6A278]'} />
                <strong className="text-[#EAE6DF]">{save.stone.toLocaleString()}</strong>
              </span>
            </div>

            <div className={`flex items-center shrink-0 ${isPhoneViewport ? 'gap-2' : 'gap-3'}`}>
              {save.canAdvanceDay && (
                <button
                  onClick={handleAdvanceDay}
                  className={`inline-flex items-center gap-1 rounded-md bg-[#4CA97E]/20 border border-[#4CA97E] text-[#7BE3B0] hover:bg-[#4CA97E]/30 font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    isPhoneViewport ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
                  }`}
                >
                  <SunMedium className="w-3 h-3" />
                  <span>{isPhoneViewport ? '하루' : '하루 보내기'}</span>
                </button>
              )}

              <button
                onClick={() => setCodexTab('WEAKNESS')}
                className="inline-flex items-center gap-1 text-[#7BE3B0] hover:text-[#B9F6D6] transition-colors whitespace-nowrap shrink-0 cursor-pointer font-semibold"
              >
                <ShieldAlert className={isPhoneViewport ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                <span>{isPhoneViewport ? '설명' : '약점·전술 설명'}</span>
              </button>

              <button
                onClick={() => setCodexTab('SKILLS')}
                className="inline-flex items-center gap-1 text-[#F5B041] hover:text-[#FFE094] transition-colors whitespace-nowrap shrink-0 cursor-pointer font-semibold"
              >
                <Zap className={isPhoneViewport ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                <span>{isPhoneViewport ? '스킬' : '스킬 도감'}</span>
              </button>

              <button
                onClick={() => setCodexTab('COLLECTION')}
                className="inline-flex items-center gap-1 text-[#C6CBD4] hover:text-[#D4A853] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className={isPhoneViewport ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                <span>{isPhoneViewport ? '도감' : '컬렉션·도감'}</span>
              </button>

              <button
                onClick={() => setSave((p) => ({ ...p, soundMuted: !p.soundMuted }))}
                className="inline-flex items-center gap-1 text-[#9EA4B0] hover:text-[#EAE6DF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {save.soundMuted ? (
                  <VolumeX className={isPhoneViewport ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                ) : (
                  <Volume2 className={isPhoneViewport ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                )}
                <span>{save.soundMuted ? '음소거' : '효과음'}</span>
              </button>

              <button
                onClick={handleResetGame}
                className="inline-flex items-center gap-1 text-[#8E96A4] hover:text-[#E05A47] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className={isPhoneViewport ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                <span>{isPhoneViewport ? '새로시작' : '새로 시작'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content: Fixed full-bleed for Battle/Roster, internally scrollable for other tabs */}
      <main
        className={`flex-1 min-h-0 w-full ${
          isFixedViewportContent
            ? 'flex flex-col overflow-hidden'
            : 'overflow-y-auto overflow-x-hidden overscroll-contain'
        }`}
      >
        <div
          className={
            activeBattle
              ? `flex-1 min-h-0 w-full flex flex-col ${isPhoneViewport ? 'px-1.5 py-1' : 'px-2 py-1.5'}`
              : save.started && (activeTab === 'ROSTER' || activeTab === 'EXPEDITION')
              ? `flex-1 min-h-0 w-full max-w-[1360px] mx-auto flex flex-col ${
                  isPhoneViewport ? 'px-1.5 py-1' : 'px-4 @3xl:px-6 py-3 @3xl:py-4'
                }`
              : `w-full max-w-[1360px] mx-auto ${
                  isPhoneViewport ? 'px-2.5 py-2' : 'px-4 @3xl:px-6 py-4 @3xl:py-5'
                }`
          }
        >
          {!save.started ? (
            <StarterCampModal onSelectStarter={handleSelectStarter} compact={isPhoneViewport} />
          ) : activeBattle ? (
            <BattleView
              mission={activeBattle}
              formationId={save.formationId}
              formationLevel={save.formationLevels?.[save.formationId] ?? 1}
              formationLevels={save.formationLevels}
              formationSlots={save.formationSlots}
              deployedIds={save.deployedIds}
              roster={save.roster}
              inventory={save.inventory}
              buildings={save.buildings}
              bonds={save.bonds}
              compact={isPhoneViewport}
              onFinishBattle={handleFinishBattle}
              onRetreat={() => setActiveBattle(null)}
            />
          ) : (
            <>
              {activeTab === 'CITADEL' && (
                <CitadelView
                  day={save.day}
                  canAdvanceDay={save.canAdvanceDay}
                  gold={save.gold}
                  wood={save.wood}
                  iron={save.iron}
                  stone={save.stone}
                  buildings={save.buildings}
                  heroCount={Object.keys(save.roster).length}
                  accumulatedSupplyDays={save.accumulatedSupplyDays}
                  lastSupplyClaimDate={save.lastSupplyClaimDate}
                  onUpgradeBuilding={handleUpgradeBuilding}
                  onCollectDailySupply={handleCollectDailySupply}
                  onAdvanceDay={handleAdvanceDay}
                  onExchangeMaterial={handleExchangeMaterial}
                />
              )}

              {activeTab === 'EXPEDITION' && (
                <ExpeditionView
                  missions={missions}
                  formationSlots={save.formationSlots}
                  compact={isPhoneViewport}
                  onRefreshMissions={() => {
                    playSfx('select');
                    setSave((p) => ({ ...p, missionsSeed: p.missionsSeed + 1 }));
                  }}
                  onStartBattle={(m) => {
                    playSfx('skill');
                    setActiveBattle(m);
                  }}
                />
              )}

              {activeTab === 'ROSTER' && (
                <HeroRosterView
                  roster={save.roster}
                  inventory={save.inventory}
                  buildings={save.buildings}
                  bonds={save.bonds}
                  formationId={save.formationId}
                  formationSlots={save.formationSlots}
                  formationLevels={save.formationLevels}
                  gold={save.gold}
                  wood={save.wood}
                  stone={save.stone}
                  stones={save.refinementStones}
                  classManuals={save.classManuals}
                  promotionSeals={save.promotionSeals}
                  heroMaterials={save.heroMaterials}
                  droppedMilitaryBooks={save.droppedMilitaryBooks}
                  compact={isPhoneViewport}
                  onAllocateStat={handleAllocateStat}
                  onResetStats={handleResetHeroStats}
                  onChangeOrPromoteClass={handleChangeOrPromoteClass}
                  onTrainVariantClass={handleTrainVariantClass}
                  onPromoteHero={handlePromoteHeroGrade}
                  onEquipItem={handleEquipItem}
                  onUpgradeItem={handleUpgradeItem}
                  onTrainElement={handleTrainElement}
                  onToggleSkill={handleToggleSkill}
                  onUpgradeSkill={handleUpgradeSkill}
                  onAwakenTrait={handleAwakenTrait}
                  onChangeFormation={handleChangeFormation}
                  onChangeHeroFormation={handleChangeHeroFormation}
                  onAssignSlot={handleAssignSlot}
                  onRemoveFromFormation={handleRemoveFromFormation}
                  onAutoFillFormation={handleAutoFillFormation}
                  onUpgradeFormationDoctrine={handleUpgradeFormationDoctrine}
                  onUnlockOrUpgradeSpecialTroop={handleUnlockOrUpgradeSpecialTroop}
                  onEquipSpecialTroop={handleEquipSpecialTroop}
                  onUnlockOrUpgradeBook={handleUnlockOrUpgradeBook}
                  onToggleBook={handleToggleBook}
                  onPromoteHeroMaster={handlePromoteHeroMaster}
                  onPromoteZhaoyunMaster={handlePromoteHeroMaster}
                  onUnlockMasterFeature={handleUnlockMasterFeature}
                  onConsumeMilitaryBook={handleConsumeMilitaryBook}
                  onOpenSkillCodex={() => setCodexTab('SKILLS')}
                />
              )}

              {activeTab === 'INTERACTION' && (
                <InteractionView
                  roster={save.roster}
                  bonds={save.bonds}
                  gold={save.gold}
                  giftWine={save.giftWine}
                  onPerformInteraction={handlePerformInteraction}
                  onTalkOrGiftHero={handleTalkOrGiftHero}
                  onOpenRecruit={() => setShowRecruit(true)}
                />
              )}

              {activeTab === 'TROOP_HALL' && (
                <TroopHallView
                  inventory={save.inventory}
                  roster={save.roster}
                  gold={save.gold}
                  stones={save.refinementStones}
                  classManuals={save.classManuals}
                  onEquipItem={handleEquipItem}
                  onUpgradeItem={handleUpgradeItem}
                  onSalvageItem={handleSalvageItem}
                  onBuyItem={handleBuyItem}
                />
              )}

              {activeTab === 'ARMORY' && (
                <ArmoryShopView
                  inventory={save.inventory}
                  roster={save.roster}
                  gold={save.gold}
                  stones={save.refinementStones}
                  unlockedSkillBooks={save.unlockedSkillBooks}
                  onEquipItem={handleEquipItem}
                  onUpgradeItem={handleUpgradeItem}
                  onSalvageItem={handleSalvageItem}
                  onBuyItem={handleBuyItem}
                  onBuySupply={handleBuySupply}
                  onBuySkillBook={handleBuySkillBook}
                  onPullSkillGacha={handlePullSkillGacha}
                />
              )}
            </>
          )}
        </div>
      </main>

      {showRecruit && (
        <RecruitModal
          roster={save.roster}
          gold={save.gold}
          fame={save.fame}
          recruitTickets={save.recruitTickets}
          promotionSeals={save.promotionSeals}
          heroMaterials={save.heroMaterials}
          onRecruit={handleRecruit}
          onGachaPull={handleGachaPull}
          onPromoteHero={handlePromoteHeroGrade}
          onClose={() => setShowRecruit(false)}
        />
      )}

      {codexTab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 @xl:p-4">
          <div className="w-full max-w-6xl max-h-[92%] flex flex-col rounded-xl bg-[#13161C] border border-[#2C333F] shadow-2xl">
            <div className="flex items-center justify-between px-4 @xl:px-5 py-2.5 @xl:py-3 border-b border-[#232833] shrink-0">
              <div className="min-w-0">
                <h2 className="text-base @xl:text-xl font-bold text-[#F3EFE8] truncate">
                  컬렉션 · 전체 스킬 · 진형 · 병종 · 오행 도감
                </h2>
                {!isPhoneViewport && (
                  <p className="text-xs text-[#9EA4B0] mt-0.5">
                    전체 스킬(신규 난사·협동·심공 포함), 컬렉션 전집 달성 현황, 치명타 상한 규칙 및 상성을 확인하세요.
                  </p>
                )}
              </div>
              <button
                onClick={() => setCodexTab(null)}
                className="p-1.5 @xl:p-2 rounded-lg text-[#9EA4B0] hover:text-white hover:bg-[#222731] transition-colors cursor-pointer shrink-0"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 @xl:p-6 overflow-y-auto overscroll-contain">
              <CodexView key={codexTab} roster={save.roster} inventory={save.inventory} initialTab={codexTab} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
