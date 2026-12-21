import {
  GameSaveState,
  HorseInstance,
  StableFeedPriority,
  StableFeedStorageState,
  StableFeedType,
} from '../../types/game';
import { feedHorse, normalizeHorseItems } from '../../utils/combatMath';
import { evaluateGukgiBenefits } from './gukgiBenefitSystem';

export interface HorseFeedDef {
  id: StableFeedType;
  name: string;
  hanja: string;
  goldCostPerUnit: number;
  foodCostPerUnit: number;
  staminaGain: number;
  moodGain: number;
  expGain: number;
  affinityGain: number;
  color: string;
  summary: string;
}

export const HORSE_FEED_DEFS: Record<StableFeedType, HorseFeedDef> = {
  HAY: {
    id: 'HAY',
    name: '건초 묶음',
    hanja: '乾草',
    goldCostPerUnit: 18,
    foodCostPerUnit: 15,
    staminaGain: 28,
    moodGain: 8,
    expGain: 35,
    affinityGain: 1,
    color: '#86EFAC',
    summary: '마구간 기본 먹이입니다. 체력과 컨디션을 안정적으로 유지합니다.',
  },
  OAT: {
    id: 'OAT',
    name: '귀리·콩 사료',
    hanja: '燕麥豆',
    goldCostPerUnit: 40,
    foodCostPerUnit: 32,
    staminaGain: 48,
    moodGain: 15,
    expGain: 75,
    affinityGain: 3,
    color: '#FBBF24',
    summary: '영양가가 높은 중급 사료입니다. 경험치와 호감도가 함께 상승합니다.',
  },
  PREMIUM: {
    id: 'PREMIUM',
    name: '특제 명마 사료',
    hanja: '名馬靈飼',
    goldCostPerUnit: 82,
    foodCostPerUnit: 60,
    staminaGain: 78,
    moodGain: 26,
    expGain: 140,
    affinityGain: 7,
    color: '#C084FC',
    summary: '명마·천마를 위한 최고급 약초 혼합 사료입니다. 성장 효율이 뛰어납니다.',
  },
};

export const HORSE_FEED_ORDER: StableFeedType[] = ['HAY', 'OAT', 'PREMIUM'];

export function createDefaultStableFeedStorage(day = 1): StableFeedStorageState {
  return {
    hayStock: 6,
    oatStock: 2,
    premiumFodderStock: 0,
    autoFeedEnabled: true,
    autoFeedIntervalDays: 1,
    feedPriority: 'HAY_FIRST',
    lastAutoFeedDay: day,
    totalFeedsSupplied: 0,
    shortageAlert: false,
    lastFeedLog: '마구간 저장소 초기 비축 완료 (건초 6 · 귀리 2)',
  };
}

export function normalizeStableFeedStorage(
  raw: Partial<StableFeedStorageState> | undefined,
  currentDay = 1
): StableFeedStorageState {
  const base = createDefaultStableFeedStorage(currentDay);
  if (!raw) return base;
  const interval =
    raw.autoFeedIntervalDays === 2 || raw.autoFeedIntervalDays === 3 ? raw.autoFeedIntervalDays : 1;
  const priority: StableFeedPriority =
    raw.feedPriority === 'OAT_FIRST' || raw.feedPriority === 'PREMIUM_FIRST'
      ? raw.feedPriority
      : 'HAY_FIRST';
  return {
    hayStock: Math.max(0, Math.floor(Number(raw.hayStock) || 0)),
    oatStock: Math.max(0, Math.floor(Number(raw.oatStock) || 0)),
    premiumFodderStock: Math.max(0, Math.floor(Number(raw.premiumFodderStock) || 0)),
    autoFeedEnabled: raw.autoFeedEnabled !== false,
    autoFeedIntervalDays: interval,
    feedPriority: priority,
    lastAutoFeedDay: Math.max(1, Math.floor(Number(raw.lastAutoFeedDay) || currentDay)),
    totalFeedsSupplied: Math.max(0, Math.floor(Number(raw.totalFeedsSupplied) || 0)),
    shortageAlert: Boolean(raw.shortageAlert),
    lastFeedLog: typeof raw.lastFeedLog === 'string' ? raw.lastFeedLog : base.lastFeedLog,
  };
}

function getStockKey(feedType: StableFeedType): 'hayStock' | 'oatStock' | 'premiumFodderStock' {
  if (feedType === 'OAT') return 'oatStock';
  if (feedType === 'PREMIUM') return 'premiumFodderStock';
  return 'hayStock';
}

function pickFeedOrder(priority: StableFeedPriority): StableFeedType[] {
  if (priority === 'PREMIUM_FIRST') return ['PREMIUM', 'OAT', 'HAY'];
  if (priority === 'OAT_FIRST') return ['OAT', 'HAY', 'PREMIUM'];
  return ['HAY', 'OAT', 'PREMIUM'];
}

function applyFeedToSingleHorse(
  horse: HorseInstance,
  feedType: StableFeedType,
  nutritionPct: number,
  isAuto: boolean,
  autoAffinityBonus: number,
  autoExpBonus: number
): HorseInstance {
  const def = HORSE_FEED_DEFS[feedType];
  const mult = 1 + nutritionPct / 100;
  const expGain = Math.round(def.expGain * mult) + (isAuto ? autoExpBonus : 0);
  const staminaGain = Math.round(def.staminaGain * mult);
  const moodGain = Math.round(def.moodGain * mult);
  const affinityGain = def.affinityGain + (isAuto ? autoAffinityBonus : 0);

  const grown = feedHorse(horse, expGain);
  return {
    ...grown,
    stamina: Math.min(100, (grown.stamina ?? 80) + staminaGain),
    mood: Math.min(100, (grown.mood ?? 75) + moodGain),
    affinity: Math.min(300, (grown.affinity ?? 0) + affinityGain),
  };
}

/**
 * 저장소에 사료를 보충 (금전 구매 / 군량 가공 / 기존 건초 입고)
 */
export function depositFeedToStorageOnSave(
  save: GameSaveState,
  feedType: StableFeedType,
  qty: number,
  source: 'GOLD' | 'FOOD' | 'BAG_HAY'
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const def = HORSE_FEED_DEFS[feedType];
  const cleanQty = Math.max(1, Math.floor(qty));
  const storage = normalizeStableFeedStorage(save.stableFeedStorage, save.day);
  const key = getStockKey(feedType);

  if (source === 'BAG_HAY') {
    if (feedType !== 'HAY') {
      return { ok: false, message: '보유 건초는 건초 묶음 슬롯으로만 입고할 수 있습니다.', nextSave: save };
    }
    const bag = normalizeHorseItems(save.horseItems);
    if (bag.feed < cleanQty) {
      return { ok: false, message: `보유 건초(${bag.feed}개)가 부족합니다.`, nextSave: save };
    }
    const nextStorage = {
      ...storage,
      hayStock: storage.hayStock + cleanQty,
      shortageAlert: false,
      lastFeedLog: `가방 건초 ${cleanQty}개를 마구간 저장소로 입고`,
    };
    return {
      ok: true,
      message: `보유 건초 +${cleanQty}개를 마구간 저장소에 입고했습니다!`,
      nextSave: {
        ...save,
        horseItems: { ...bag, feed: bag.feed - cleanQty },
        stableFeedStorage: nextStorage,
      },
    };
  }

  if (source === 'FOOD') {
    const foodCost = def.foodCostPerUnit * cleanQty;
    if ((save.food ?? 0) < foodCost) {
      return { ok: false, message: `군량 ${foodCost.toLocaleString()}이 필요합니다.`, nextSave: save };
    }
    const nextStorage = {
      ...storage,
      [key]: storage[key] + cleanQty,
      shortageAlert: false,
      lastFeedLog: `군량 ${foodCost} 가공 → ${def.name} +${cleanQty} 저장소 비축`,
    };
    return {
      ok: true,
      message: `군량 ${foodCost} 가공 완료! 마구간 저장소에 [${def.name}] +${cleanQty}개 비축`,
      nextSave: {
        ...save,
        food: (save.food ?? 0) - foodCost,
        stableFeedStorage: nextStorage,
      },
    };
  }

  // GOLD purchase
  const goldCost = def.goldCostPerUnit * cleanQty;
  if (save.gold < goldCost) {
    return { ok: false, message: `은화 ${goldCost.toLocaleString()}이 필요합니다.`, nextSave: save };
  }
  const nextStorage = {
    ...storage,
    [key]: storage[key] + cleanQty,
    shortageAlert: false,
    lastFeedLog: `은화 ${goldCost} 구매 → ${def.name} +${cleanQty} 저장소 비축`,
  };
  return {
    ok: true,
    message: `마구간 저장소에 [${def.name}] +${cleanQty}개 구매 비축! (은화 -${goldCost})`,
    nextSave: {
      ...save,
      gold: save.gold - goldCost,
      stableFeedStorage: nextStorage,
    },
  };
}

/**
 * 마구간 저장소에서 선택 말 또는 전군 말에게 즉시 먹이 급여
 */
export function feedHorsesFromStorageOnSave(
  save: GameSaveState,
  targetHorseId?: string,
  preferredFeedType?: StableFeedType
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const horses = save.horses ?? [];
  if (horses.length === 0) {
    return { ok: false, message: '마구간에 보유한 군마가 없습니다.', nextSave: save };
  }
  const storage = normalizeStableFeedStorage(save.stableFeedStorage, save.day);
  const gukgi = evaluateGukgiBenefits(save);

  const targets = targetHorseId ? horses.filter((h) => h.id === targetHorseId) : horses;
  if (targets.length === 0) {
    return { ok: false, message: '급여 대상 군마를 찾을 수 없습니다.', nextSave: save };
  }

  const stocks: Record<StableFeedType, number> = {
    HAY: storage.hayStock,
    OAT: storage.oatStock,
    PREMIUM: storage.premiumFodderStock,
  };
  const order = preferredFeedType
    ? [preferredFeedType, ...pickFeedOrder(storage.feedPriority).filter((t) => t !== preferredFeedType)]
    : pickFeedOrder(storage.feedPriority);

  const updatedMap = new Map<string, HorseInstance>();
  let fedCount = 0;
  let usedSummary: Partial<Record<StableFeedType, number>> = {};

  for (const h of targets) {
    const chosen = order.find((t) => stocks[t] > 0);
    if (!chosen) break;
    stocks[chosen] -= 1;
    usedSummary[chosen] = (usedSummary[chosen] ?? 0) + 1;
    fedCount += 1;
    updatedMap.set(
      h.id,
      applyFeedToSingleHorse(
        h,
        chosen,
        gukgi.horseNutritionPct,
        false,
        gukgi.horseAutoAffinityBonus,
        gukgi.horseAutoExpBonus
      )
    );
  }

  if (fedCount === 0) {
    return {
      ok: false,
      message: '마구간 저장소에 말 먹이가 없습니다. 먼저 사료를 보충하세요!',
      nextSave: {
        ...save,
        stableFeedStorage: { ...storage, shortageAlert: true },
      },
    };
  }

  const usedText = Object.entries(usedSummary)
    .map(([t, c]) => `${HORSE_FEED_DEFS[t as StableFeedType].name} ${c}개`)
    .join(' · ');

  const totalRemaining = stocks.HAY + stocks.OAT + stocks.PREMIUM;
  const msg = `저장소 급여 완료 (${fedCount}필): ${usedText}${
    gukgi.horseNutritionPct > 0 ? ` · 국기 효율 +${gukgi.horseNutritionPct}%` : ''
  }`;

  return {
    ok: true,
    message: msg,
    nextSave: {
      ...save,
      horses: horses.map((h) => updatedMap.get(h.id) ?? h),
      stableFeedStorage: {
        ...storage,
        hayStock: stocks.HAY,
        oatStock: stocks.OAT,
        premiumFodderStock: stocks.PREMIUM,
        totalFeedsSupplied: storage.totalFeedsSupplied + fedCount,
        shortageAlert: totalRemaining < horses.length,
        lastFeedLog: msg,
      },
    },
  };
}

export function updateStableFeedSettingsOnSave(
  save: GameSaveState,
  patch: Partial<
    Pick<StableFeedStorageState, 'autoFeedEnabled' | 'autoFeedIntervalDays' | 'feedPriority'>
  >
): GameSaveState {
  const storage = normalizeStableFeedStorage(save.stableFeedStorage, save.day);
  return {
    ...save,
    stableFeedStorage: {
      ...storage,
      ...(patch.autoFeedEnabled !== undefined ? { autoFeedEnabled: patch.autoFeedEnabled } : {}),
      ...(patch.autoFeedIntervalDays ? { autoFeedIntervalDays: patch.autoFeedIntervalDays } : {}),
      ...(patch.feedPriority ? { feedPriority: patch.feedPriority } : {}),
    },
  };
}

/**
 * 일일 턴 진행 시 주기적으로 마구간 저장소에서 말 먹이를 자동 공급
 */
export function advanceStableFeedStorageOnDay(
  save: GameSaveState,
  nextDay: number
): { nextSave: GameSaveState; notice?: string } {
  const horses = save.horses ?? [];
  const storage = normalizeStableFeedStorage(save.stableFeedStorage, save.day);
  if (horses.length === 0 || !storage.autoFeedEnabled) {
    return { nextSave: { ...save, stableFeedStorage: storage } };
  }

  if (nextDay - storage.lastAutoFeedDay < storage.autoFeedIntervalDays) {
    return { nextSave: { ...save, stableFeedStorage: storage } };
  }

  const gukgi = evaluateGukgiBenefits(save);
  const stocks: Record<StableFeedType, number> = {
    HAY: storage.hayStock,
    OAT: storage.oatStock,
    PREMIUM: storage.premiumFodderStock,
  };
  const order = pickFeedOrder(storage.feedPriority);

  // 국기 마초 절감 옵션: 일정 확률/비율로 사료 1단위를 절약하여 저장소 수명 연장
  const rawNeed = horses.length;
  const reducedNeed = Math.max(
    1,
    Math.round(rawNeed * (1 - gukgi.horseFeedReducePct / 100))
  );

  let consumedUnits = 0;
  let fedCount = 0;
  let lastUsedFeedType: StableFeedType = 'HAY';
  const nextHorses: HorseInstance[] = [];

  for (const h of horses) {
    if (consumedUnits < reducedNeed) {
      const chosen = order.find((t) => stocks[t] > 0);
      if (chosen) {
        stocks[chosen] -= 1;
        consumedUnits += 1;
        fedCount += 1;
        lastUsedFeedType = chosen;
        nextHorses.push(
          applyFeedToSingleHorse(
            h,
            chosen,
            gukgi.horseNutritionPct,
            true,
            gukgi.horseAutoAffinityBonus,
            gukgi.horseAutoExpBonus
          )
        );
        continue;
      }
    } else if (fedCount > 0) {
      // 국기 마초 절감 효과로 추가 소모 없이 전군 급여 혜택 유지 (실제 사용된 사료 기준)
      fedCount += 1;
      nextHorses.push(
        applyFeedToSingleHorse(
          h,
          lastUsedFeedType,
          Math.max(0, Math.round(gukgi.horseNutritionPct * 0.7)),
          true,
          gukgi.horseAutoAffinityBonus,
          gukgi.horseAutoExpBonus
        )
      );
      continue;
    }

    // 사료 부족 시 체력·컨디션 소폭 하락
    nextHorses.push({
      ...h,
      stamina: Math.max(15, (h.stamina ?? 80) - 8),
      mood: Math.max(20, (h.mood ?? 75) - 6),
    });
  }

  const totalRemaining = stocks.HAY + stocks.OAT + stocks.PREMIUM;
  const starvedCount = horses.length - fedCount;
  const shortageAlert = starvedCount > 0 || totalRemaining < reducedNeed;

  const log =
    starvedCount > 0
      ? `저장소 사료 부족! ${fedCount}/${horses.length}필만 급여됨 (${starvedCount}필 허기)`
      : `저장소 자동 급여 완료: ${horses.length}필 (실제 소모 ${consumedUnits}단위${
          rawNeed > consumedUnits ? `, 국기 절약 -${rawNeed - consumedUnits}` : ''
        })`;

  return {
    nextSave: {
      ...save,
      horses: nextHorses,
      stableFeedStorage: {
        ...storage,
        hayStock: stocks.HAY,
        oatStock: stocks.OAT,
        premiumFodderStock: stocks.PREMIUM,
        lastAutoFeedDay: nextDay,
        totalFeedsSupplied: storage.totalFeedsSupplied + consumedUnits,
        shortageAlert,
        lastFeedLog: log,
      },
    },
    notice: log,
  };
}

export function getStableFeedStorageTotalUnits(storage: StableFeedStorageState): number {
  return storage.hayStock + storage.oatStock + storage.premiumFodderStock;
}
