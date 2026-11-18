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
} from 'lucide-react';
import {
  CASTLE_BUILDINGS,
  HERO_TEMPLATES,
  SKILLS,
  TROOP_CLASSES,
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
  MissionDef,
  TroopClassId,
} from './types/game';
import {
  MAX_VARIANT_LEVEL,
  getBuildingUpgradeCost,
  getCastleGlobalBuffs,
  getNextPromotionCost,
  getRequiredExpForNextLevel,
  getVariantTrainCost,
  gradeToTier,
} from './utils/combatMath';
import { playSfx, setSoundMuted } from './utils/sound';
import { CitadelView } from './components/CitadelView';
import { ExpeditionView } from './components/ExpeditionView';
import { HeroRosterView } from './components/HeroRosterView';
import { InteractionView } from './components/InteractionView';
import { ArmoryShopView } from './components/ArmoryShopView';
import { CodexView } from './components/CodexView';
import { BattleView } from './components/BattleView';
import { GachaPullResult, RecruitModal, StarterCampModal } from './components/RecruitModal';

type NavTab = 'CITADEL' | 'EXPEDITION' | 'ROSTER' | 'INTERACTION' | 'ARMORY';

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

function createHeroInstance(heroId: string): HeroInstance {
  const tpl = HERO_TEMPLATES[heroId];
  return {
    id: heroId,
    level: 1,
    exp: 0,
    unspentPoints: 2,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: gradeToTier(tpl.baseGrade),
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    classVariantLevels: { [tpl.defaultClass]: 1 },
    equippedItems: {},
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
    gold: 750,
    fame: 60,
    wood: 85,
    iron: 65,
    stone: 75,
    refinementStones: 5,
    classManuals: 2,
    giftWine: 3,
    recruitTickets: 5,
    lastSupplyCheckDate: today,
    lastSupplyClaimDate: null,
    accumulatedSupplyDays: 1,
    heroMaterials: {},
    buildings: { ...DEFAULT_BUILDINGS },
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

    const rawRoster = parsed.roster ?? {};
    const hydratedRoster: Record<string, HeroInstance> = {};
    for (const [hid, h] of Object.entries(rawRoster)) {
      const tpl = HERO_TEMPLATES[hid];
      if (!tpl || !h) continue;
      hydratedRoster[hid] = {
        ...h,
        promotionTier: h.promotionTier ?? gradeToTier(tpl.baseGrade),
        classVariantLevels: h.classVariantLevels ?? { [h.troopClass]: 1 },
      };
    }

    const formationSlots =
      Array.isArray(parsed.formationSlots) && parsed.formationSlots.length > 0
        ? parsed.formationSlots.filter((s) => Boolean(hydratedRoster[s.heroId]))
        : buildAutoFormationSlots(hydratedRoster, parsed.deployedIds);

    const merged: GameSaveState = {
      ...base,
      ...parsed,
      wood: typeof parsed.wood === 'number' ? parsed.wood : base.wood,
      iron: typeof parsed.iron === 'number' ? parsed.iron : base.iron,
      stone: typeof parsed.stone === 'number' ? parsed.stone : base.stone,
      recruitTickets: typeof parsed.recruitTickets === 'number' ? parsed.recruitTickets : base.recruitTickets,
      lastSupplyCheckDate: parsed.lastSupplyCheckDate ?? base.lastSupplyCheckDate,
      lastSupplyClaimDate: parsed.lastSupplyClaimDate ?? null,
      accumulatedSupplyDays:
        typeof parsed.accumulatedSupplyDays === 'number' ? parsed.accumulatedSupplyDays : base.accumulatedSupplyDays,
      heroMaterials: { ...(parsed.heroMaterials ?? {}) },
      buildings: { ...DEFAULT_BUILDINGS, ...(parsed.buildings ?? {}) },
      roster: hydratedRoster,
      bonds: { ...createInitialBonds(), ...parsed.bonds },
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
  const [showCodex, setShowCodex] = useState(false);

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

  // Choose initial 3-hero starter camp
  const handleSelectStarter = (heroIds: string[]) => {
    playSfx('levelup');
    const roster: Record<string, HeroInstance> = {};
    heroIds.forEach((id) => {
      roster[id] = createHeroInstance(id);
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
      inventory: [...prev.inventory, extraStarter],
    }));
  };

  const handleRecruit = (heroId: string, useInstantGold = false) => {
    const tpl = HERO_TEMPLATES[heroId];
    if (!tpl || save.roster[heroId]) return;
    const costGold = useInstantGold ? Math.round(tpl.recruitCostGold * 1.5) : tpl.recruitCostGold;
    if (save.gold < costGold) return;
    if (!useInstantGold && save.fame < tpl.recruitRequiredFame) return;

    playSfx('levelup');
    const newHero = createHeroInstance(heroId);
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
        formationSlots: nextSlots,
        deployedIds: nextSlots.map((s) => s.heroId),
      };
    });
  };

  // Gacha Pull Handler (1x or 10x with Gold or Tickets)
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
        nextRoster[picked.id] = createHeroInstance(picked.id);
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
      roster: nextRoster,
      heroMaterials: nextMaterials,
      formationSlots: nextSlots,
      deployedIds: nextSlots.map((s) => s.heroId),
    }));

    return results;
  };

  // Promote hero grade: B -> A -> S -> S★ -> S★★
  const handlePromoteHeroGrade = (heroId: string) => {
    setSave((prev) => {
      const h = prev.roster[heroId];
      const tpl = HERO_TEMPLATES[heroId];
      if (!h || !tpl) return prev;
      const currentTier = h.promotionTier ?? gradeToTier(tpl.baseGrade);
      const cost = getNextPromotionCost(currentTier);
      if (!cost) return prev;
      const mats = prev.heroMaterials[heroId] ?? 0;
      if (mats < cost.materialCost || prev.gold < cost.goldCost) return prev;

      playSfx('combo');
      return {
        ...prev,
        gold: prev.gold - cost.goldCost,
        heroMaterials: {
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
    setSave((prev) => ({ ...prev, formationId: id }));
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
    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h || h.unspentPoints <= 0) return prev;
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
      return {
        ...prev,
        gold: already ? prev.gold : prev.gold - cls.goldCost,
        classManuals: already ? prev.classManuals : prev.classManuals - cls.manualCost,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            troopClass: classId,
            unlockedClasses: already ? h.unlockedClasses : [...h.unlockedClasses, classId],
            classVariantLevels: {
              ...h.classVariantLevels,
              [classId]: curVarLv,
            },
          },
        },
      };
    });
  };

  const handleTrainVariantClass = (heroId: string, classId: TroopClassId) => {
    const cls = TROOP_CLASSES[classId];
    if (!cls) return;
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h || !h.unlockedClasses.includes(classId)) return prev;
      const curLv = h.classVariantLevels?.[classId] ?? 1;
      if (curLv >= MAX_VARIANT_LEVEL) return prev;
      const cost = getVariantTrainCost(curLv);
      if (!cost || prev.gold < cost.gold || prev.classManuals < cost.manual) return prev;

      playSfx('levelup');
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        classManuals: prev.classManuals - cost.manual,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            classVariantLevels: {
              ...h.classVariantLevels,
              [classId]: curLv + 1,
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
            nextRoster[hid] = { ...h, equippedItems: copy };
          }
        }
      }
      const target = nextRoster[heroId];
      if (!target) return prev;
      const nextEq = { ...target.equippedItems };
      if (instanceId) nextEq[slot] = instanceId;
      else delete nextEq[slot];
      nextRoster[heroId] = { ...target, equippedItems: nextEq };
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
      const isSig = HERO_TEMPLATES[heroId].signatureSkillId === skillId;
      const cost = lv * (isSig ? 180 : 140);
      if (lv >= 5 || prev.gold < cost) return prev;
      playSfx('levelup');
      return {
        ...prev,
        gold: prev.gold - cost,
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
        return {
          ...prev,
          gold: prev.gold - 120,
          roster: {
            ...prev.roster,
            [heroA]: grantExpToHero(prev.roster[heroA], 45),
            [heroB]: grantExpToHero(prev.roster[heroB], 45),
          },
          bonds: { ...prev.bonds, [key]: { ...b, affinity: nextAff, level: nextLv } },
        };
      });
      return `${nameA}와(과) ${nameB}이(가) 연무장에서 땀을 흘리며 비무 대련을 펼쳤습니다! (두 장수 EXP +45, 인연도 +20)`;
    }

    if (action === 'DEBATE') {
      if (save.gold < 120) return '은화가 부족합니다.';
      playSfx('skill');
      setSave((prev) => {
        const b = prev.bonds[key];
        const nextAff = Math.min(300, b.affinity + 20);
        const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
        return {
          ...prev,
          gold: prev.gold - 120,
          roster: {
            ...prev.roster,
            [heroA]: grantExpToHero(prev.roster[heroA], 45),
            [heroB]: grantExpToHero(prev.roster[heroB], 45),
          },
          bonds: { ...prev.bonds, [key]: { ...b, affinity: nextAff, level: nextLv } },
        };
      });
      return `${nameA}와(과) ${nameB}이(가) 촛불 아래 병법과 오행의 이치를 토론했습니다! (두 장수 EXP +45, 인연도 +20)`;
    }

    if (action === 'BANQUET') {
      if (save.giftWine < 1) return '두강주가 부족합니다.';
      playSfx('heal');
      setSave((prev) => {
        const b = prev.bonds[key];
        const nextAff = Math.min(300, b.affinity + 45);
        const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
        return {
          ...prev,
          giftWine: prev.giftWine - 1,
          bonds: { ...prev.bonds, [key]: { ...b, affinity: nextAff, level: nextLv } },
        };
      });
      return `${nameA}와(과) ${nameB}이(가) 두강주를 나누며 난세의 회포를 풀었습니다! (인연도 +45)`;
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
          [heroA]: { ...hA, unspentPoints: hA.unspentPoints + 3 },
          [heroB]: { ...hB, unspentPoints: hB.unspentPoints + 3 },
        },
        bonds: {
          ...prev.bonds,
          [key]: { ...b, affinity: 300, level: 3, title: '천하 결의' },
        },
      };
    });
    return `${nameA}와(과) ${nameB}이(가) 생사를 함께하는 결의를 맺었습니다! (인연 Lv.3 달성 · 두 장수 육성 포인트 +3)`;
  };

  const handleUpgradeItem = (instanceId: string) => {
    setSave((prev) => {
      const idx = prev.inventory.findIndex((i) => i.instanceId === instanceId);
      if (idx === -1) return prev;
      const item = prev.inventory[idx];
      const goldCost = (item.upgradeLevel + 1) * 110;
      const stoneCost = item.upgradeLevel + 1;
      if (item.upgradeLevel >= 5 || prev.gold < goldCost || prev.refinementStones < stoneCost) return prev;
      playSfx('levelup');
      const nextInv = [...prev.inventory];
      nextInv[idx] = { ...item, upgradeLevel: item.upgradeLevel + 1 };
      return {
        ...prev,
        gold: prev.gold - goldCost,
        refinementStones: prev.refinementStones - stoneCost,
        inventory: nextInv,
      };
    });
  };

  const handleSalvageItem = (instanceId: string) => {
    playSfx('select');
    setSave((prev) => {
      const item = prev.inventory.find((i) => i.instanceId === instanceId);
      if (!item) return prev;
      return {
        ...prev,
        gold: prev.gold + 80 + item.upgradeLevel * 60,
        refinementStones: prev.refinementStones + 1 + item.upgradeLevel,
        inventory: prev.inventory.filter((i) => i.instanceId !== instanceId),
      };
    });
  };

  const handleBuyItem = (templateId: string) => {
    import('./data/gameData').then(({ ITEM_TEMPLATES }) => {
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
      return {
        ...prev,
        gold: prev.gold - 260,
        roster: {
          ...prev.roster,
          [targetHeroId]: {
            ...h,
            learnedSkillIds: [...h.learnedSkillIds, skillId],
            skillLevels: { ...h.skillLevels, [skillId]: 1 },
          },
        },
      };
    });
  };

  const handleFinishBattle = (result: BattleResultSummary) => {
    setSave((prev) => {
      const nextRoster = { ...prev.roster };
      result.heroExpGains.forEach((g) => {
        const h = nextRoster[g.heroId];
        if (h) {
          nextRoster[g.heroId] = grantExpToHero(
            h,
            g.expGained,
            g.kills,
            result.victory ? 1 : 0
          );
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

      return {
        ...prev,
        day: prev.day + 1,
        gold: prev.gold + result.goldEarned,
        fame: prev.fame + result.fameEarned,
        wood: prev.wood + result.woodEarned,
        iron: prev.iron + result.ironEarned,
        stone: prev.stone + result.stoneMatEarned,
        refinementStones: prev.refinementStones + result.stonesEarned,
        recruitTickets: prev.recruitTickets + (result.ticketsEarned ?? 0),
        roster: nextRoster,
        bonds: nextBonds,
        inventory: [...prev.inventory, ...result.droppedItems],
        missionsSeed: prev.missionsSeed + 1,
      };
    });
    setActiveBattle(null);
  };

  const handleResetGame = () => {
    const fresh = createEmptySave();
    setSave(fresh);
    setActiveBattle(null);
    setActiveTab('EXPEDITION');
  };

  const NAV_ITEMS: { id: NavTab; label: string }[] = [
    { id: 'CITADEL', label: '성채 경영' },
    { id: 'EXPEDITION', label: '출정 작전' },
    { id: 'ROSTER', label: '장수 육성' },
    { id: 'INTERACTION', label: '인연 교류' },
    { id: 'ARMORY', label: '장비 · 무기고' },
  ];

  return (
    <div className="min-h-screen bg-[#0E1014] text-[#EAE6DF] flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="border-b border-[#232833] bg-[#12151B]/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => {
              if (!activeBattle) setActiveTab('CITADEL');
            }}
            className="text-xl font-bold tracking-tight text-[#F3EFE8] font-display whitespace-nowrap shrink-0 cursor-pointer"
          >
            군웅전
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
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
                  {item.label}
                  {item.id === 'CITADEL' && save.accumulatedSupplyDays > 0 && (
                    <span className="ml-1.5 text-[11px] font-mono-num text-[#4CA97E]">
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
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeBattle
                  ? 'bg-[#252A33] text-[#5C6473] cursor-not-allowed'
                  : 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              명장 등용
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        {!activeBattle && (
          <div className="md:hidden border-t border-[#20252E] px-4 py-2 flex items-center gap-2 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`text-xs font-medium px-3 py-1 rounded whitespace-nowrap shrink-0 ${
                  activeTab === item.id ? 'bg-[#232833] text-[#D4A853]' : 'text-[#9EA4B0]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Clean Economy & Utility Sub-bar */}
      <div className="border-b border-[#1D222B] bg-[#13161C]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono-num text-[#9EA4B0]">
            <span>
              제 <strong className="text-[#F3EFE8]">{save.day}</strong>일차
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-[#D4A853]" />
              은화 <strong className="text-[#D4A853]">{save.gold.toLocaleString()}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="w-3.5 h-3.5 text-[#4F94D4]" />
              등용패 <strong className="text-[#4F94D4]">{save.recruitTickets}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#4CA97E]" />
              위명 <strong className="text-[#4CA97E]">{save.fame.toLocaleString()}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Trees className="w-3.5 h-3.5 text-[#58B385]" />
              목재 <strong className="text-[#EAE6DF]">{save.wood.toLocaleString()}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Pickaxe className="w-3.5 h-3.5 text-[#8DA2FB]" />
              철광 <strong className="text-[#EAE6DF]">{save.iron.toLocaleString()}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mountain className="w-3.5 h-3.5 text-[#C6A278]" />
              석재 <strong className="text-[#EAE6DF]">{save.stone.toLocaleString()}</strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowCodex(true)}
              className="inline-flex items-center gap-1.5 text-xs text-[#C6CBD4] hover:text-[#D4A853] transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>컬렉션 · 도감</span>
            </button>

            <button
              onClick={() => setSave((p) => ({ ...p, soundMuted: !p.soundMuted }))}
              className="inline-flex items-center gap-1 text-xs text-[#9EA4B0] hover:text-[#EAE6DF] cursor-pointer"
            >
              {save.soundMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{save.soundMuted ? '음소거' : '효과음'}</span>
            </button>

            {!activeBattle && (
              <button
                onClick={handleResetGame}
                className="inline-flex items-center gap-1 text-xs text-[#8E96A4] hover:text-[#E05A47] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>새로 시작</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-7">
        {!save.started ? (
          <StarterCampModal onSelectStarter={handleSelectStarter} />
        ) : activeBattle ? (
          <BattleView
            mission={activeBattle}
            formationId={save.formationId}
            formationSlots={save.formationSlots}
            deployedIds={save.deployedIds}
            roster={save.roster}
            inventory={save.inventory}
            buildings={save.buildings}
            bonds={save.bonds}
            onFinishBattle={handleFinishBattle}
            onRetreat={() => setActiveBattle(null)}
          />
        ) : (
          <>
            {activeTab === 'CITADEL' && (
              <CitadelView
                day={save.day}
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
                onExchangeMaterial={handleExchangeMaterial}
              />
            )}

            {activeTab === 'EXPEDITION' && (
              <ExpeditionView
                missions={missions}
                roster={save.roster}
                formationId={save.formationId}
                formationSlots={save.formationSlots}
                inventory={save.inventory}
                buildings={save.buildings}
                bonds={save.bonds}
                onChangeFormation={handleChangeFormation}
                onAssignSlot={handleAssignSlot}
                onRemoveFromFormation={handleRemoveFromFormation}
                onAutoFillFormation={handleAutoFillFormation}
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
                gold={save.gold}
                classManuals={save.classManuals}
                heroMaterials={save.heroMaterials}
                onAllocateStat={handleAllocateStat}
                onChangeOrPromoteClass={handleChangeOrPromoteClass}
                onTrainVariantClass={handleTrainVariantClass}
                onPromoteHero={handlePromoteHeroGrade}
                onEquipItem={handleEquipItem}
                onToggleSkill={handleToggleSkill}
                onUpgradeSkill={handleUpgradeSkill}
                onAwakenTrait={handleAwakenTrait}
              />
            )}

            {activeTab === 'INTERACTION' && (
              <InteractionView
                roster={save.roster}
                bonds={save.bonds}
                gold={save.gold}
                giftWine={save.giftWine}
                onPerformInteraction={handlePerformInteraction}
                onOpenRecruit={() => setShowRecruit(true)}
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
              />
            )}
          </>
        )}
      </main>

      {showRecruit && (
        <RecruitModal
          roster={save.roster}
          gold={save.gold}
          fame={save.fame}
          recruitTickets={save.recruitTickets}
          heroMaterials={save.heroMaterials}
          onRecruit={handleRecruit}
          onGachaPull={handleGachaPull}
          onPromoteHero={handlePromoteHeroGrade}
          onClose={() => setShowRecruit(false)}
        />
      )}

      {showCodex && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-6xl max-h-[88vh] flex flex-col rounded-xl bg-[#13161C] border border-[#2C333F] shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#232833]">
              <div>
                <h2 className="text-xl font-bold text-[#F3EFE8]">컬렉션 · 진형 · 병종 · 오행 도감</h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  컬렉션 전집 달성 현황, 여포 광역딜 해금 조건, 치명타 상한 규칙 및 상성을 확인하세요.
                </p>
              </div>
              <button
                onClick={() => setShowCodex(false)}
                className="p-2 rounded-lg text-[#9EA4B0] hover:text-white hover:bg-[#222731] transition-colors cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <CodexView roster={save.roster} inventory={save.inventory} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
