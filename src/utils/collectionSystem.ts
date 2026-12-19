import type {
  BondState,
  HeroInstance,
  UnifiedBonusPayload,
  UnifiedBonusSummary,
  UnifiedCollectionState,
} from '../types/game';
import {
  HERO_COMBO_COLLECTIONS,
  HISTORICAL_BOND_DEFS,
  MODERN_UNION_GROUPS,
  getHeroCollectionEntry,
  type HistoricalBondDef,
} from '../data/historicalBondsAndCollection';
import { HERO_TEMPLATES } from '../data/gameData';

/**
 * 구버전 세이브 및 신규 세이브를 안전하게 정규화·마이그레이션한다.
 * - 보유 중인 장수(roster)는 모두 최초 획득 기록(acquiredHeroIds)에 편입된다.
 * - 구버전 bonds에서 인연 Lv.2 이상 또는 친밀도 150 이상이었던 역사 쌍은
 *   최초 1회 마이그레이션 시 해당 슬롯에 선반영하여 기존 플레이어의 노력을 보존한다.
 */
export function normalizeUnifiedCollectionState(
  raw: UnifiedCollectionState | undefined,
  roster: Record<string, HeroInstance>,
  legacyBonds?: Record<string, BondState>
): UnifiedCollectionState {
  const acquiredSet = new Set<string>(
    (raw?.acquiredHeroIds ?? []).filter((id) => Boolean(HERO_TEMPLATES[id]))
  );
  for (const id of Object.keys(roster)) {
    if (HERO_TEMPLATES[id]) acquiredSet.add(id);
  }

  const registeredBondSlots: Record<string, string[]> = {};
  const rawSlots = raw?.registeredBondSlots ?? {};
  for (const bond of HISTORICAL_BOND_DEFS) {
    const existing = Array.isArray(rawSlots[bond.id])
      ? rawSlots[bond.id].filter((hid) => bond.members.includes(hid))
      : [];
    registeredBondSlots[bond.id] = Array.from(new Set(existing));
  }

  const completedSet = new Set<string>(raw?.completedBondIds ?? []);
  let migratedLegacyBonds = Boolean(raw?.migratedLegacyBonds);

  if (!migratedLegacyBonds && legacyBonds) {
    for (const bond of HISTORICAL_BOND_DEFS) {
      if (!bond.pairKeys || bond.pairKeys.length === 0) continue;
      for (const pk of bond.pairKeys) {
        const b = legacyBonds[pk];
        if (!b) continue;
        if (b.level >= 2 || b.affinity >= 150) {
          const [a, c] = pk.split('::');
          const slots = new Set(registeredBondSlots[bond.id] ?? []);
          if (a && bond.members.includes(a)) slots.add(a);
          if (c && bond.members.includes(c)) slots.add(c);
          registeredBondSlots[bond.id] = Array.from(slots);
        }
      }
    }
    migratedLegacyBonds = true;
  }

  for (const bond of HISTORICAL_BOND_DEFS) {
    const filled = registeredBondSlots[bond.id] ?? [];
    if (bond.members.every((m) => filled.includes(m))) {
      completedSet.add(bond.id);
    }
  }

  const validColIds = new Set(HERO_COMBO_COLLECTIONS.map((c) => c.id));
  const validUnionIds = new Set(MODERN_UNION_GROUPS.map((u) => u.id));

  return {
    acquiredHeroIds: Array.from(acquiredSet),
    registeredBondSlots,
    completedBondIds: Array.from(completedSet).filter((id) =>
      HISTORICAL_BOND_DEFS.some((b) => b.id === id)
    ),
    claimedCollectionIds: Array.from(
      new Set((raw?.claimedCollectionIds ?? []).filter((id) => validColIds.has(id)))
    ),
    claimedUnionIds: Array.from(
      new Set((raw?.claimedUnionIds ?? []).filter((id) => validUnionIds.has(id)))
    ),
    migratedLegacyBonds,
  };
}

/**
 * 장수 최초 획득 기록을 안전하게 추가한다 (중복 호출 idempotent).
 */
export function recordHeroFirstAcquisition(
  state: UnifiedCollectionState,
  heroId: string
): UnifiedCollectionState {
  if (!HERO_TEMPLATES[heroId] || state.acquiredHeroIds.includes(heroId)) {
    return state;
  }
  return {
    ...state,
    acquiredHeroIds: [...state.acquiredHeroIds, heroId],
  };
}

/**
 * 역사적 인연 슬롯에 중복 장수 조각(heroMaterials[heroId]) 1개를 소비하여 등록한다.
 * - 보유 장수 본체(roster)와 최초 획득 기록(acquiredHeroIds)은 절대 삭제하지 않는다.
 * - 중복 조각이 0개면 등록 불가.
 */
export function registerHeroToBondSlot(
  state: UnifiedCollectionState,
  heroMaterials: Record<string, number>,
  bondId: string,
  heroId: string
): {
  ok: boolean;
  message: string;
  nextState: UnifiedCollectionState;
  nextMaterials: Record<string, number>;
  completedBond?: HistoricalBondDef;
} {
  const bond = HISTORICAL_BOND_DEFS.find((b) => b.id === bondId);
  if (!bond) {
    return { ok: false, message: '존재하지 않는 역사적 인연입니다.', nextState: state, nextMaterials: heroMaterials };
  }
  if (!bond.members.includes(heroId)) {
    return { ok: false, message: '해당 인연에 필요한 장수가 아닙니다.', nextState: state, nextMaterials: heroMaterials };
  }
  const currentFilled = state.registeredBondSlots[bondId] ?? [];
  if (currentFilled.includes(heroId)) {
    return { ok: false, message: '이미 등록 완료된 장수 슬롯입니다.', nextState: state, nextMaterials: heroMaterials };
  }
  const matCount = heroMaterials[heroId] ?? 0;
  if (matCount < 1) {
    const heroName = HERO_TEMPLATES[heroId]?.name ?? heroId;
    return {
      ok: false,
      message: `${heroName} 중복 장수(조각)가 1개 필요합니다. (현재 ${matCount}개)`,
      nextState: state,
      nextMaterials: heroMaterials,
    };
  }

  const nextFilled = [...currentFilled, heroId];
  const isNowComplete = bond.members.every((m) => nextFilled.includes(m));
  const nextCompleted =
    isNowComplete && !state.completedBondIds.includes(bondId)
      ? [...state.completedBondIds, bondId]
      : state.completedBondIds;

  const nextMaterials = {
    ...heroMaterials,
    [heroId]: Math.max(0, matCount - 1),
  };
  const nextState: UnifiedCollectionState = {
    ...state,
    registeredBondSlots: {
      ...state.registeredBondSlots,
      [bondId]: nextFilled,
    },
    completedBondIds: nextCompleted,
  };

  const heroName = HERO_TEMPLATES[heroId]?.name ?? heroId;
  return {
    ok: true,
    message: isNowComplete
      ? `[${bond.title}] 인연 완성! 영구 보너스와 완성 보상이 지급되었습니다.`
      : `${heroName} 중복 조각 1개를 [${bond.title}] 인연에 등록했습니다. (${nextFilled.length}/${bond.members.length})`,
    nextState,
    nextMaterials,
    completedBond: isNowComplete ? bond : undefined,
  };
}

export function isComboCollectionUnlocked(
  state: UnifiedCollectionState,
  collectionId: string
): boolean {
  const def = HERO_COMBO_COLLECTIONS.find((c) => c.id === collectionId);
  if (!def) return false;
  const acquired = new Set(state.acquiredHeroIds);
  return def.members.every((id) => acquired.has(id));
}

export function claimCollectionReward(
  state: UnifiedCollectionState,
  collectionId: string
): {
  ok: boolean;
  message: string;
  nextState: UnifiedCollectionState;
  rewardGold: number;
  rewardWine: number;
} {
  const def = HERO_COMBO_COLLECTIONS.find((c) => c.id === collectionId);
  if (!def) {
    return { ok: false, message: '존재하지 않는 조합 컬렉션입니다.', nextState: state, rewardGold: 0, rewardWine: 0 };
  }
  if (!isComboCollectionUnlocked(state, collectionId)) {
    return { ok: false, message: '아직 모든 장수를 최초 획득하지 못했습니다.', nextState: state, rewardGold: 0, rewardWine: 0 };
  }
  if (state.claimedCollectionIds.includes(collectionId)) {
    return { ok: false, message: '이미 수령 완료한 컬렉션 보상입니다.', nextState: state, rewardGold: 0, rewardWine: 0 };
  }
  return {
    ok: true,
    message: `[${def.title}] 조합 컬렉션 보상 수령 완료!`,
    nextState: {
      ...state,
      claimedCollectionIds: [...state.claimedCollectionIds, collectionId],
    },
    rewardGold: def.rewardGold,
    rewardWine: def.rewardWine ?? 0,
  };
}

export function isUnionGroupUnlocked(
  state: UnifiedCollectionState,
  unionId: string
): { unlocked: boolean; ownedCount: number; minRequired: number } {
  const def = MODERN_UNION_GROUPS.find((u) => u.id === unionId);
  if (!def) return { unlocked: false, ownedCount: 0, minRequired: 99 };
  const acquired = new Set(state.acquiredHeroIds);
  const ownedCount = def.members.filter((id) => acquired.has(id)).length;
  return {
    unlocked: ownedCount >= def.minRequired,
    ownedCount,
    minRequired: def.minRequired,
  };
}

export function claimUnionReward(
  state: UnifiedCollectionState,
  unionId: string
): {
  ok: boolean;
  message: string;
  nextState: UnifiedCollectionState;
  rewardGold: number;
  rewardSeals: number;
} {
  const def = MODERN_UNION_GROUPS.find((u) => u.id === unionId);
  if (!def) {
    return { ok: false, message: '존재하지 않는 유니온 그룹입니다.', nextState: state, rewardGold: 0, rewardSeals: 0 };
  }
  const status = isUnionGroupUnlocked(state, unionId);
  if (!status.unlocked) {
    return {
      ok: false,
      message: `최초 획득 장수 ${status.minRequired}인 이상이 필요합니다. (${status.ownedCount}/${status.minRequired})`,
      nextState: state,
      rewardGold: 0,
      rewardSeals: 0,
    };
  }
  if (state.claimedUnionIds.includes(unionId)) {
    return { ok: false, message: '이미 수령 완료한 유니온 보상입니다.', nextState: state, rewardGold: 0, rewardSeals: 0 };
  }
  return {
    ok: true,
    message: `[${def.title}] 유니온 달성 보상 수령 완료!`,
    nextState: {
      ...state,
      claimedUnionIds: [...state.claimedUnionIds, unionId],
    },
    rewardGold: def.rewardGold,
    rewardSeals: def.rewardSeals ?? 0,
  };
}

function addPayload(target: UnifiedBonusSummary, p: UnifiedBonusPayload): void {
  target.coreStr += p.coreStr ?? 0;
  target.coreInt += p.coreInt ?? 0;
  target.coreLdr += p.coreLdr ?? 0;
  target.coreAgi += p.coreAgi ?? 0;
  target.atkPct += p.atkPct ?? 0;
  target.magPct += p.magPct ?? 0;
  target.defPct += p.defPct ?? 0;
  target.hpPct += p.hpPct ?? 0;
  target.critBonus += p.critBonus ?? 0;
  target.critDmgPct += p.critDmgPct ?? 0;
  target.evadeBonus += p.evadeBonus ?? 0;
  target.magDef += p.magDef ?? 0;
  target.spPerTurn += p.spPerTurn ?? 0;
  target.armorPiercePct += p.armorPiercePct ?? 0;
  target.dmgReductionPct += p.dmgReductionPct ?? 0;
}

/**
 * 4대 축(장수 최초 획득 컬렉션 / 조합 컬렉션 / 역사적 인연 / 현대화 유니온)을
 * 단 한 곳에서 중복 없이 합산하고 안전 상한(cap)을 적용한다.
 */
export function computeUnifiedCollectionBonuses(
  state: UnifiedCollectionState | undefined
): UnifiedBonusSummary {
  const out: UnifiedBonusSummary = {
    coreStr: 0,
    coreInt: 0,
    coreLdr: 0,
    coreAgi: 0,
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critDmgPct: 0,
    evadeBonus: 0,
    magDef: 0,
    spPerTurn: 0,
    armorPiercePct: 0,
    dmgReductionPct: 0,
    completedBondPairs: [],
    sourceCounts: {
      heroCollection: 0,
      comboCollection: 0,
      historicalBonds: 0,
      unionGroups: 0,
    },
  };
  if (!state) return out;

  const acquired = new Set(state.acquiredHeroIds);

  // 1. 장수 최초 획득 컬렉션 (중복 조각 소비와 무관하게 영구 유지)
  for (const heroId of acquired) {
    if (!HERO_TEMPLATES[heroId]) continue;
    const entry = getHeroCollectionEntry(heroId);
    addPayload(out, entry.bonuses);
    out.sourceCounts.heroCollection += 1;
  }

  // 2. 장수 조합 컬렉션 (최초 획득 자동 달성, 중복 소비 없음)
  for (const col of HERO_COMBO_COLLECTIONS) {
    if (col.members.every((id) => acquired.has(id))) {
      addPayload(out, col.bonuses);
      out.sourceCounts.comboCollection += 1;
    }
  }

  // 3. 통합 역사적 인연 (중복 장수 조각 등록 완료 시 영구 활성)
  const completedPairSet = new Set<string>();
  const completedIds = new Set(state.completedBondIds);
  for (const bond of HISTORICAL_BOND_DEFS) {
    if (completedIds.has(bond.id)) {
      addPayload(out, bond.bonuses);
      out.sourceCounts.historicalBonds += 1;
      for (const pk of bond.pairKeys ?? []) {
        completedPairSet.add(pk);
      }
    }
  }
  out.completedBondPairs = Array.from(completedPairSet);

  // 4. 현대화 유니온 그룹 (최초 획득 수 기준 달성)
  for (const union of MODERN_UNION_GROUPS) {
    const ownedCount = union.members.filter((id) => acquired.has(id)).length;
    if (ownedCount >= union.minRequired) {
      addPayload(out, union.bonuses);
      out.sourceCounts.unionGroups += 1;
    }
  }

  // 밸런스 안전 상한 (과도한 스탯 폭주 및 고난도 무력화 방지)
  out.coreStr = Math.min(24, out.coreStr);
  out.coreInt = Math.min(24, out.coreInt);
  out.coreLdr = Math.min(24, out.coreLdr);
  out.coreAgi = Math.min(24, out.coreAgi);
  out.atkPct = Math.min(38, out.atkPct);
  out.magPct = Math.min(38, out.magPct);
  out.defPct = Math.min(36, out.defPct);
  out.hpPct = Math.min(38, out.hpPct);
  out.critBonus = Math.min(14, out.critBonus);
  out.critDmgPct = Math.min(30, out.critDmgPct);
  out.evadeBonus = Math.min(14, out.evadeBonus);
  out.magDef = Math.min(56, out.magDef);
  out.spPerTurn = Math.min(8, out.spPerTurn);
  out.armorPiercePct = Math.min(22, out.armorPiercePct);
  out.dmgReductionPct = Math.min(14, out.dmgReductionPct);

  return out;
}
