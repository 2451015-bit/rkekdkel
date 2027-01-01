import type { InventoryItem, ItemTemplate, Rarity } from '../types/game';

export type SkinGachaRarity = 'SKIN' | 'RARE' | 'COMMON';

export interface HeroSkinDef {
  id: string;
  heroId: string;
  heroLabel: string;
  matchedInputName?: string;
  name: string;
  themeLabel: string;
  description: string;
  portraitUrl: string;
  seasonTag: 'WINTER_LIMITED';
  accentColor: string;
  badgeColor: string;
  dropRatePct: number;
}

export interface HeroSkinState {
  ownedSkinIds: string[];
  equippedByHero: Record<string, string>;
  pullCount: number;
  pityCount: number;
  winterTickets: number;
  lastDailyTicketDay: number;
}

export interface WinterSkinGachaPullItem {
  kind: 'SKIN' | 'DUPLICATE_SKIN' | 'SUPPLIES';
  rarity: SkinGachaRarity;
  skinId?: string;
  label: string;
  detail: string;
  goldBonus: number;
  refinementStonesBonus: number;
  ticketRefund: number;
  usedPity: boolean;
}

export interface WinterSkinGachaResult {
  nextState: HeroSkinState;
  goldSpent: number;
  ticketsSpent: number;
  goldBonusTotal: number;
  refinementStonesBonusTotal: number;
  ticketRefundTotal: number;
  pulls: WinterSkinGachaPullItem[];
  newlyUnlockedSkinIds: string[];
  setJustCompleted: boolean;
}

export interface NewYearBoxDrop {
  template: ItemTemplate;
  rarity: 'COMMON' | 'RARE' | 'EPIC';
  inventoryItem: InventoryItem;
}

/** 겨울 패딩 스킨 2종 모두 보유 시 세트 효과 */
export const WINTER_SKIN_SET_HP_PCT = 12;
export const WINTER_SKIN_SET_LDR_CAP_BONUS = 1;

/** 스킨 뽑기 비용 & 천장 */
export const WINTER_SKIN_PULL_GOLD_SINGLE = 600;
export const WINTER_SKIN_PULL_GOLD_FIVE = 2800;
export const WINTER_SKIN_PITY_LIMIT = 12;
export const WINTER_SKIN_DUPLICATE_GOLD = 250;
export const WINTER_SKIN_DUPLICATE_STONES = 2;

export const HERO_SKINS: readonly HeroSkinDef[] = [
  {
    id: 'skin_sunshangxiang_winter',
    heroId: 'sunshangxiang',
    heroLabel: '손상향',
    name: '설야의 붉은 패딩',
    themeLabel: '겨울 한정 스킨',
    description:
      '따뜻한 진홍·크림 퀼팅 패딩과 흰 털 후드, 포근한 목도리를 두른 채 눈 내리는 성안에서 환하게 웃는 손상향의 겨울 한정 스킨입니다.',
    portraitUrl: '/src/assets/images/skin_sunshangxiang_winter_1798761462417.jpg',
    seasonTag: 'WINTER_LIMITED',
    accentColor: '#F87171',
    badgeColor: '#991B1B',
    dropRatePct: 10,
  },
  {
    id: 'skin_lyujun_winter',
    heroId: 'lyujun',
    heroLabel: '여준 (백봉)',
    matchedInputName: '여운',
    name: '설야의 남색 패딩',
    themeLabel: '겨울 한정 스킨',
    description:
      '짙은 남색·금빛 퀼팅 패딩과 크림색 퍼 카라, 자주색 목도리를 두르고 평온한 미소를 짓는 여준(여운 매칭)의 겨울 한정 스킨입니다.',
    portraitUrl: '/src/assets/images/skin_lyujun_winter_1798761461562.jpg',
    seasonTag: 'WINTER_LIMITED',
    accentColor: '#60A5FA',
    badgeColor: '#1E3A8A',
    dropRatePct: 10,
  },
] as const;

export const WINTER_SKIN_IDS: readonly string[] = HERO_SKINS.map((s) => s.id);

export const HERO_SKIN_BY_ID: Record<string, HeroSkinDef> = Object.fromEntries(
  HERO_SKINS.map((s) => [s.id, s])
);

export function createInitialHeroSkinState(): HeroSkinState {
  return {
    ownedSkinIds: [],
    equippedByHero: {},
    pullCount: 0,
    pityCount: 0,
    winterTickets: 2,
    lastDailyTicketDay: 0,
  };
}

export function normalizeHeroSkinState(raw?: Partial<HeroSkinState> | null): HeroSkinState {
  const base = createInitialHeroSkinState();
  if (!raw || typeof raw !== 'object') return base;
  const owned = Array.isArray(raw.ownedSkinIds)
    ? Array.from(new Set(raw.ownedSkinIds.filter((id): id is string => typeof id === 'string' && id in HERO_SKIN_BY_ID)))
    : [];
  const ownedSet = new Set(owned);
  const equippedByHero: Record<string, string> = {};
  if (raw.equippedByHero && typeof raw.equippedByHero === 'object') {
    for (const [heroId, skinId] of Object.entries(raw.equippedByHero)) {
      if (typeof skinId === 'string' && ownedSet.has(skinId) && HERO_SKIN_BY_ID[skinId]?.heroId === heroId) {
        equippedByHero[heroId] = skinId;
      }
    }
  }
  return {
    ownedSkinIds: owned,
    equippedByHero,
    pullCount: Math.max(0, Math.floor(Number(raw.pullCount) || 0)),
    pityCount: Math.max(0, Math.floor(Number(raw.pityCount) || 0)),
    winterTickets: Math.max(0, Math.floor(Number(raw.winterTickets) || 0)),
    lastDailyTicketDay: Math.max(0, Math.floor(Number(raw.lastDailyTicketDay) || 0)),
  };
}

export function isWinterSkinSetComplete(state?: Partial<HeroSkinState> | null): boolean {
  if (!state || !Array.isArray(state.ownedSkinIds)) return false;
  const owned = new Set(state.ownedSkinIds);
  return WINTER_SKIN_IDS.every((id) => owned.has(id));
}

export function getHeroEquippedSkinUrl(
  heroId: string | undefined,
  state?: Partial<HeroSkinState> | null
): string | undefined {
  if (!heroId || !state?.equippedByHero) return undefined;
  const skinId = state.equippedByHero[heroId];
  if (!skinId) return undefined;
  return HERO_SKIN_BY_ID[skinId]?.portraitUrl;
}

// ============================================================
// 런타임 동기화 캐시 (모든 화면 초상화 · 통솔 상한 +1 · 전장 HP +12%)
// ============================================================
let activeEquippedSkinUrls: Record<string, string> = {};
let activeWinterSkinSetComplete = false;

export function syncActiveSkinRuntimeState(state?: Partial<HeroSkinState> | null): void {
  const norm = normalizeHeroSkinState(state);
  const nextUrls: Record<string, string> = {};
  for (const [heroId, skinId] of Object.entries(norm.equippedByHero)) {
    const def = HERO_SKIN_BY_ID[skinId];
    if (def) nextUrls[heroId] = def.portraitUrl;
  }
  activeEquippedSkinUrls = nextUrls;
  activeWinterSkinSetComplete = isWinterSkinSetComplete(norm);
}

export function getActiveEquippedSkinUrl(heroId: string | undefined): string | undefined {
  if (!heroId) return undefined;
  return activeEquippedSkinUrls[heroId];
}

export function isWinterSkinSetCompleteRuntime(): boolean {
  return activeWinterSkinSetComplete;
}

/** 겨울 패딩 스킨 뽑기 실행 (천장 12회, 중복 시 금화 250 + 제련석 2 환급) */
export function rollWinterSkinGacha(
  currentState: Partial<HeroSkinState> | null | undefined,
  count: 1 | 5,
  useTickets: boolean,
  currentGold: number,
  rng: () => number = Math.random
): WinterSkinGachaResult | { error: string } {
  const state = normalizeHeroSkinState(currentState);
  const goldCost = count === 5 ? WINTER_SKIN_PULL_GOLD_FIVE : WINTER_SKIN_PULL_GOLD_SINGLE;
  const ticketCost = count;

  if (useTickets && state.winterTickets < ticketCost) {
    return { error: `눈꽃 스킨 티켓이 부족합니다. (필요 ${ticketCost}장)` };
  }
  if (!useTickets && currentGold < goldCost) {
    return { error: `금화가 부족합니다. (필요 ${goldCost.toLocaleString()})` };
  }

  const ownedSet = new Set(state.ownedSkinIds);
  const wasComplete = isWinterSkinSetComplete(state);
  const equippedByHero = { ...state.equippedByHero };
  let pullCount = state.pullCount;
  let pityCount = state.pityCount;
  let goldBonusTotal = 0;
  let refinementStonesBonusTotal = 0;
  let ticketRefundTotal = 0;
  const newlyUnlockedSkinIds: string[] = [];
  const pulls: WinterSkinGachaPullItem[] = [];

  for (let i = 0; i < count; i += 1) {
    pullCount += 1;
    pityCount += 1;
    const hitPity = pityCount >= WINTER_SKIN_PITY_LIMIT;
    const roll = rng();
    const isSkinHit = hitPity || roll < 0.2;

    if (isSkinHit) {
      pityCount = 0;
      const missingSkins = HERO_SKINS.filter((s) => !ownedSet.has(s.id));
      const picked =
        missingSkins.length > 0
          ? missingSkins[Math.floor(rng() * missingSkins.length)]
          : HERO_SKINS[Math.floor(rng() * HERO_SKINS.length)];

      if (!ownedSet.has(picked.id)) {
        ownedSet.add(picked.id);
        newlyUnlockedSkinIds.push(picked.id);
        if (!equippedByHero[picked.heroId]) {
          equippedByHero[picked.heroId] = picked.id;
        }
        pulls.push({
          kind: 'SKIN',
          rarity: 'SKIN',
          skinId: picked.id,
          label: `${picked.heroLabel} · ${picked.name}`,
          detail: hitPity ? '천장 확정 획득! 즉시 착용 가능합니다.' : '신규 겨울 한정 스킨 획득!',
          goldBonus: 0,
          refinementStonesBonus: 0,
          ticketRefund: 0,
          usedPity: hitPity,
        });
      } else {
        goldBonusTotal += WINTER_SKIN_DUPLICATE_GOLD;
        refinementStonesBonusTotal += WINTER_SKIN_DUPLICATE_STONES;
        pulls.push({
          kind: 'DUPLICATE_SKIN',
          rarity: 'RARE',
          skinId: picked.id,
          label: `[중복] ${picked.heroLabel} · ${picked.name}`,
          detail: `금화 +${WINTER_SKIN_DUPLICATE_GOLD} · 제련석 +${WINTER_SKIN_DUPLICATE_STONES} 환급`,
          goldBonus: WINTER_SKIN_DUPLICATE_GOLD,
          refinementStonesBonus: WINTER_SKIN_DUPLICATE_STONES,
          ticketRefund: 0,
          usedPity: hitPity,
        });
      }
    } else if (roll < 0.5) {
      goldBonusTotal += 160;
      refinementStonesBonusTotal += 1;
      pulls.push({
        kind: 'SUPPLIES',
        rarity: 'RARE',
        label: '눈꽃 제련 보급함',
        detail: '금화 +160 · 제련석 +1',
        goldBonus: 160,
        refinementStonesBonus: 1,
        ticketRefund: 0,
        usedPity: false,
      });
    } else {
      goldBonusTotal += 120;
      pulls.push({
        kind: 'SUPPLIES',
        rarity: 'COMMON',
        label: '따뜻한 군량 주머니',
        detail: '금화 +120',
        goldBonus: 120,
        refinementStonesBonus: 0,
        ticketRefund: 0,
        usedPity: false,
      });
    }
  }

  const nextState: HeroSkinState = {
    ownedSkinIds: Array.from(ownedSet),
    equippedByHero,
    pullCount,
    pityCount,
    winterTickets: state.winterTickets - (useTickets ? ticketCost : 0) + ticketRefundTotal,
    lastDailyTicketDay: state.lastDailyTicketDay,
  };

  return {
    nextState,
    goldSpent: useTickets ? 0 : goldCost,
    ticketsSpent: useTickets ? ticketCost : 0,
    goldBonusTotal,
    refinementStonesBonusTotal,
    ticketRefundTotal,
    pulls,
    newlyUnlockedSkinIds,
    setJustCompleted: !wasComplete && isWinterSkinSetComplete(nextState),
  };
}

// ============================================================
// 신년 이벤트 아이템 상자 (전장 클리어 확정 드랍 · 최대 영웅 등급 제한)
// ============================================================
export const NEW_YEAR_BOX_RATES = {
  COMMON: 0,
  RARE: 0.75,
  EPIC: 0.25,
} as const;

const NEW_YEAR_BOX_SLOTS = new Set(['WEAPON', 'HELMET', 'ARMOR']);

export function getNewYearBoxPool(
  itemTemplates: Record<string, ItemTemplate>,
  rarity: 'COMMON' | 'RARE' | 'EPIC'
): ItemTemplate[] {
  return Object.values(itemTemplates).filter(
    (tpl) =>
      NEW_YEAR_BOX_SLOTS.has(tpl.slot) &&
      tpl.rarity === rarity &&
      !tpl.exclusiveHeroId
  );
}

/**
 * 신년 아이템 상자 개봉: 일반 38% / 희귀 42% / 영웅 20%
 * 밸런스 보호를 위해 전설(LEGENDARY)·신화(MYTHIC) 및 전용 사기 아이템은 절대 드랍하지 않습니다.
 */
export function rollNewYearItemBox(
  itemTemplates: Record<string, ItemTemplate>,
  rng: () => number = Math.random,
  acquiredDay = 1
): NewYearBoxDrop | null {
  const r = rng();
  let targetRarity: 'COMMON' | 'RARE' | 'EPIC' =
    r < NEW_YEAR_BOX_RATES.COMMON
      ? 'COMMON'
      : r < NEW_YEAR_BOX_RATES.COMMON + NEW_YEAR_BOX_RATES.RARE
      ? 'RARE'
      : 'EPIC';

  let pool = getNewYearBoxPool(itemTemplates, targetRarity);
  if (pool.length === 0) {
    // Fallback strictly within COMMON..EPIC only
    const fallbackOrder: ('COMMON' | 'RARE' | 'EPIC')[] = ['RARE', 'EPIC', 'COMMON'];
    for (const fb of fallbackOrder) {
      pool = getNewYearBoxPool(itemTemplates, fb);
      if (pool.length > 0) {
        targetRarity = fb;
        break;
      }
    }
  }
  if (pool.length === 0) return null;

  const picked = pool[Math.floor(rng() * pool.length)];
  const instanceId = `nybox_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const safeRarity: Rarity =
    picked.rarity === 'LEGENDARY' || picked.rarity === 'MYTHIC' ? 'EPIC' : picked.rarity;

  const inventoryItem: InventoryItem = {
    instanceId,
    templateId: picked.id,
    upgradeLevel: 0,
    origin: {
      acquisitionPath: 'QUEST_REWARD',
      sourceLabel: '신년 이벤트 아이템 상자',
      acquiredDay,
    },
  };

  return {
    template: picked,
    rarity: safeRarity as 'COMMON' | 'RARE' | 'EPIC',
    inventoryItem,
  };
}
