import React, { useEffect, useMemo, useState } from 'react';
import {
  Swords,
  BookOpen,
  Wine,
  Handshake,
  Sparkles,
  Library,
  UserPlus,
  MessageCircle,
  Gift,
  Users,
  Lock,
  CheckCircle2,
  X,
  Globe,
  ShieldCheck,
  AlertTriangle,
  Coins,
  Search,
  Bookmark,
  BookmarkCheck,
  ArrowLeftRight,
  RotateCw,
  Crown,
  Layers,
  ShoppingBag,
  Wand2,
} from 'lucide-react';
import {
  BACKDROP_BANQUET_HALL,
  BACKDROP_IMPERIAL_SCROLL,
  DIPLOMACY_FACTIONS,
  DIPLOMACY_NEGOTIATION_ACTIONS,
  DIPLOMACY_TREATY_DEFS,
  ELEMENT_INFO,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  SUPPLY_ART,
  TAEHAK_CURRICULA,
  TROOP_CLASSES,
  makePairKey,
} from '../data/gameData';
import {
  CHILD_STAGE_NAMES,
  FAMILY_LINEAGES,
  UNION_ARTIFACT_STAT_DEFS,
  UNION_COIN_SHOP_ITEMS,
  UNION_GRID_COLS,
  UNION_GRID_ROWS,
  UNION_RAIDER_GRADE_COLORS,
  UNION_ZONE_META,
  canPlaceUnionBlock,
  checkLineageFirstGenRequirements,
  computeChildInheritedStats,
  evaluateFamilyUnion,
  getArtifactCrystalUpgradeCost,
  getChampionBadgeUpgradeCost,
  getGridZoneAtCell,
  getPlacementAbsoluteCells,
  getUnionMemberBlockInfo,
  isGridZoneUnlocked,
  normalizeFamilyChronicle,
  rotateBlockCells,
} from '../data/familyUnionData';
import {
  BondState,
  DiplomacyActionId,
  DiplomacyFactionId,
  DiplomacyState,
  FamilyChronicleState,
  GameSaveState,
  HeroInstance,
  TreatyType,
  UnifiedCollectionState,
  UnionGridZoneId,
  UnionSectorId,
} from '../types/game';
import {
  createInitialDiplomacyState,
  getAffectionLevel,
  getDiplomacyActiveBonuses,
  getHeroAffectionCap,
  getPromotionLabel,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { SmartImg } from './SmartImg';
import { HistoricalBondUnionHub } from './HistoricalBondUnionHub';
import { useDetailInspect } from '../context/DetailInspectContext';
import {
  canAffordFinanceCost,
  getHeroTroopResources,
  getJointTrainingFinanceCost,
} from '../systems/domestic/lordFinanceSystem';

interface InteractionViewProps {
  roster: Record<string, HeroInstance>;
  bonds: Record<string, BondState>;
  gold: number;
  food?: number;
  fame?: number;
  giftWine: number;
  day?: number;
  diplomacy?: DiplomacyState;
  lastJointTrainingDay?: number;
  claimedAffectionRewardKeys?: string[];
  saveSnapshot?: GameSaveState;
  familyChronicle?: FamilyChronicleState;
  heroMaterials?: Record<string, number>;
  collectionState?: UnifiedCollectionState;
  compact?: boolean;
  onPerformInteraction: (
    heroA: string,
    heroB: string,
    action: 'SPAR' | 'DEBATE' | 'BANQUET' | 'OATH'
  ) => string;
  onTalkOrGiftHero: (heroId: string, kind: 'TALK' | 'GIFT') => string;
  onClaimAffectionReward?: (heroId: string, milestone: 30 | 60 | 90) => string;
  onJointTraining?: (heroA: string, heroB: string) => string;
  onUnlockFamilyChild?: (lineageId: string) => { ok: boolean; message: string };
  onTrainFamilyChild?: (lineageId: string) => { ok: boolean; message: string };
  onAssignUnionMember?: (memberId: string, sectorId: UnionSectorId | null) => { ok: boolean; message: string };
  onClaimUnionRaidCoins?: () => { ok: boolean; message: string };
  onBuyUnionShopItem?: (shopItemId: string) => { ok: boolean; message: string };
  onAutoFillUnionGrid?: () => { ok: boolean; message: string };
  onPlaceUnionMemberOnGrid?: (
    memberId: string,
    row: number,
    col: number,
    rotation: 0 | 1 | 2 | 3
  ) => { ok: boolean; message: string };
  onRemoveUnionGridMember?: (memberId: string) => { ok: boolean; message: string };
  onSwapUnionInnerSectors?: (idxA: number, idxB: number) => { ok: boolean; message: string };
  onSwitchUnionPreset?: (presetId: string) => { ok: boolean; message: string };
  onPromoteUnionRank?: () => { ok: boolean; message: string };
  onUpgradeUnionArtifactCrystal?: (crystalId: string) => { ok: boolean; message: string };
  onAssignUnionChampion?: (slotIndex: number, heroId: string | null) => { ok: boolean; message: string };
  onUpgradeUnionChampionBadge?: (slotIndex: number) => { ok: boolean; message: string };
  onDiplomacyNegotiate?: (
    factionId: DiplomacyFactionId,
    actionId: DiplomacyActionId
  ) => { ok: boolean; message: string };
  onDiplomacySignTreaty?: (
    factionId: DiplomacyFactionId,
    treatyType: Exclude<TreatyType, 'NONE'>
  ) => { ok: boolean; message: string };
  onDiplomacyBreakTreaty?: (factionId: DiplomacyFactionId) => { ok: boolean; message: string };
  onRegisterBondSlot?: (bondId: string, heroId: string) => { ok: boolean; message: string };
  onClaimCollectionReward?: (collectionId: string) => { ok: boolean; message: string };
  onClaimUnionReward?: (unionId: string) => { ok: boolean; message: string };
  onOpenRecruit: () => void;
  onOpenMoonlightEvent?: () => void;
  moonlightBadgeCount?: number;
}

const BOND_LEVEL_NAMES: Record<number, { label: string; color: string }> = {
  0: { label: '서먹한 동료 (Lv.0)', color: '#9CA3AF' },
  1: { label: '신뢰의 전우 (Lv.1)', color: '#60A5FA' },
  2: { label: '생사지교 · 지음 (Lv.2)', color: '#4CA97E' },
  3: { label: '천하의 결의 (Lv.3)', color: '#F5B041' },
};

const CODEX_SQUAD_SYNERGIES = [
  {
    name: '도원삼결의',
    members: ['liubei', 'guanyu', 'zhangfei'],
    effect: '전 아군 최대병력 +8% · 물리 공격 +8% · 개전 기력 +6',
  },
  {
    name: '오호대장군의 기개',
    members: ['guanyu', 'zhangfei', 'zhaoyun', 'machao', 'huangzhong'],
    effect: '관우·장비·조운·마초·황충 중 2인 이상 출정 시 전 아군 공격 +8% · 치명타 +5%',
  },
  {
    name: '조위 호위 무위대',
    members: ['caocao', 'xuchu'],
    effect: '조조·허저 동시 출정 — 전 아군 공격 +7% · 방어 +9% · 최대병력 +6% · 개전 기력 +4',
  },
  {
    name: '강동 청련화진',
    members: ['suyeonhwa', 'sunshangxiang', 'daqiao', 'xiaoqiao', 'sunquan', 'xuesolan'],
    effect: '소연화와 손상향·대교·소교·손권·설소란 중 1인 이상 출정 — 전 아군 공 +7% · 책 +5% · 치명 +5% · 개전 기력 +6',
  },
  {
    name: '위나라 패업군',
    members: ['caocao', 'simayi'],
    effect: '전 아군 책략 +10% · 방어 +8% · 개전 기력 +6',
  },
  {
    name: '강동 적벽 화공단',
    members: ['zhouyu', 'sunshangxiang'],
    effect: '전 아군 책략 +8% · 치명타 +6% · 개전 기력 +5',
  },
  {
    name: '봉의정 연환지계',
    members: ['lubu', 'diaochan', 'wangyun'],
    effect: '여포·초선과 왕윤/동탁 동시 출정 — 전 아군 공격 +8% · 치명 +5% · 기력 +8',
  },
  {
    name: '여포 가문의 평화',
    members: ['lubu', 'diaochan', 'lyujun', 'lyulin'],
    effect: '여포·초선·여준·여린 중 2인 이상 출정 — 전 아군 병력 +9% · 공/책 +8% · 방 +6% · 기력 +8',
  },
  {
    name: '와룡·강동의 사제지교',
    members: ['lyujun', 'zhugeliang', 'lyulin', 'sunquan'],
    effect: '여준·제갈량 또는 여린·손권 출정 — 전 아군 책략 +10% · 공 +6% · 방 +6% · 기력 +8',
  },
  {
    name: '유주 백마의종단',
    members: ['gongsunzan', 'zhaoyun'],
    effect: '공손찬·조운 동시 출정 — 전 아군 물리공격 +7% · 치명타 +7% · 개전 기력 +6',
  },
  {
    name: '명장의 혈통 · 부녀 동반출정',
    members: ['guanyu', 'guanyinping', 'zhangfei', 'zhangxingcai'],
    effect: '관우·관은병 또는 장비·장성채 동시 출정 — 전 아군 공 +6% · 방 +6% · 치명 +4%',
  },
  {
    name: '동오 제왕의 수호',
    members: ['sunquan', 'zhouyu', 'sunshangxiang'],
    effect: '손권과 주유/손상향 동시 출정 — 전 아군 공 +5% · 책 +8% · 기력 +6 · 치명 +4%',
  },
  {
    name: '위 오자양장 철기창진',
    members: ['zhangliao', 'zhanghe'],
    effect: '장료·장합 동시 출정 — 전 아군 물리공격 +8% · 방어 +6% · 치명 +6%',
  },
  {
    name: '삼국 정립의 패자들',
    members: ['liubei', 'caocao', 'sunquan'],
    effect: '유비·조조·손권 동시 출정 — 전 아군 병력 +10% · 공/책/방 +7% · 기력 +10',
  },
  {
    name: '강동 이교 연대',
    members: ['daqiao', 'xiaoqiao'],
    effect: '대교·소교 동시 출정 — 전 아군 책략 +8% · 병력 +6% · 기력 +6 · 치명 +4%',
  },
  {
    name: '와룡·월영 금슬기관',
    members: ['zhugeliang', 'huangyueying'],
    effect: '제갈량·황월영 부부 출정 — 전 아군 책략 +10% · 방어 +6% · 개전 기력 +8',
  },
  {
    name: '위진 쌍규의 혜안',
    members: ['zhenji', 'wangyuanji'],
    effect: '견희·왕원희 동시 출정 — 전 아군 책략 +8% · 공 +5% · 치명 +5%',
  },
  {
    name: '비장 가문의 천하무쌍',
    members: ['lvlingqi', 'lubu', 'diaochan', 'lyujun'],
    effect: '여령기와 여포/초선/여준 동시 출정 — 전 아군 공 +8% · 치명 +6% · 기력 +6',
  },
  {
    name: '잠적의 모녀 명궁',
    members: ['sunshangxiang', 'liuxue'],
    effect: '손상향·유설 동시 출정 — 전 아군 물리공격 +8% · 치명타 +7% · 개전 기력 +8',
  },
  {
    name: '비사의 일등공신 · 숨겨진 연분',
    members: ['liuxue', 'lyujun', 'liubei'],
    effect: '유설과 여준/유비 중 2인 이상 동시 출정 — 전 아군 병력 +8% · 공 +8% · 방 +6% · 기력 +8',
  },
  {
    name: '촉한 사상의 명맥',
    members: ['zhugeliang', 'jiangwan', 'feiyi'],
    effect: '제갈량·장완·비의 중 2인 이상 출정 — 전 아군 책략 +9% · 방어 +6% · 병력 +6% · 기력 +8',
  },
  {
    name: '청룡의 후예 · 관씨 호위대',
    members: ['guanyu', 'guanping', 'zhoucang'],
    effect: '관우와 관평/주창 동시 출정 — 전 아군 공격 +8% · 방어 +6% · 병력 +6% · 치명 +5%',
  },
  {
    name: '조위 오자양장 진군',
    members: ['zhangliao', 'xuhuang', 'zhanghe', 'yuejin', 'yujin'],
    effect: '장료·서황·장합·악진·우금 중 3인 이상 출정 — 전 아군 공격 +9% · 방어 +8% · 병력 +6% · 치명 +6%',
  },
  {
    name: '강동 노장 백전군단',
    members: ['zhouyu', 'chengpu', 'dingfeng', 'xusheng', 'huanggai', 'lingtong'],
    effect: '주유·정보·정봉·서성·황개·능통 중 2인 이상 출정 — 전 아군 공/책 +7% · 방어 +5% · 치명 +5%',
  },
  {
    name: '합비 소요진 · 조위 삼걸',
    members: ['zhangliao', 'lidian', 'yuejin'],
    effect: '장료·이전·악진 중 2인 이상 출정 — 전 아군 공격 +8% · 방어 +7% · 기력 +7 · 치명 +5%',
  },
  {
    name: '한중 수성과 무당비군',
    members: ['wangping', 'zhugeliang', 'jiangwei', 'machao'],
    effect: '왕평과 제갈량·강유·마초 동시 출정 — 전 아군 방어 +8% · 병력 +7% · 공격 +6% · 기력 +6',
  },
  {
    name: '백문루 · 함진영 돌격대',
    members: ['gaoshun', 'lubu', 'chengong'],
    effect: '고순과 여포/진궁 동시 출정 — 전 아군 공격 +9% · 방어 +6% · 치명 +6% · 기력 +7',
  },
];

const ALL_HERO_TEMPLATES_LIST = Object.values(HERO_TEMPLATES);
const TOTAL_HERO_TEMPLATE_COUNT = ALL_HERO_TEMPLATES_LIST.length;
const TOTAL_HISTORICAL_BOND_COUNT = Object.keys(HISTORICAL_BONDS).length;
const HISTORICAL_BOND_ENTRIES = Object.entries(HISTORICAL_BONDS).map(([pairKey, meta]) => {
  const [idA, idB] = pairKey.split('::');
  return { pairKey, idA, idB, meta };
});
const RIVAL_HERO_PAIRS = ALL_HERO_TEMPLATES_LIST.flatMap((h) => {
  const pr = HERO_PRIMARY_RIVAL[h.id];
  const rivalTpl = pr ? HERO_TEMPLATES[pr.rivalId] : undefined;
  return pr && rivalTpl ? [{ h, pr, rivalTpl }] : [];
});

const BOOKMARK_STORAGE_KEY = 'gunwoong_interaction_bookmarks_v1';

interface InteractionBookmarks {
  heroes: string[];
  pairs: string[];
}

function loadInteractionBookmarks(): InteractionBookmarks {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { heroes: [], pairs: [] };
    }
    const raw = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
    if (!raw) return { heroes: [], pairs: [] };
    const parsed = JSON.parse(raw) as Partial<InteractionBookmarks>;
    return {
      heroes: Array.isArray(parsed.heroes)
        ? parsed.heroes.filter((x): x is string => typeof x === 'string')
        : [],
      pairs: Array.isArray(parsed.pairs)
        ? parsed.pairs.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return { heroes: [], pairs: [] };
  }
}

export const InteractionView: React.FC<InteractionViewProps> = ({
  roster,
  bonds,
  gold,
  food = 0,
  fame = 0,
  giftWine,
  day = 1,
  diplomacy,
  lastJointTrainingDay = 0,
  claimedAffectionRewardKeys = [],
  saveSnapshot,
  familyChronicle,
  heroMaterials,
  collectionState,
  compact = false,
  onPerformInteraction,
  onTalkOrGiftHero,
  onClaimAffectionReward,
  onJointTraining,
  onUnlockFamilyChild,
  onTrainFamilyChild,
  onClaimUnionRaidCoins,
  onBuyUnionShopItem,
  onAutoFillUnionGrid,
  onPlaceUnionMemberOnGrid,
  onRemoveUnionGridMember,
  onSwapUnionInnerSectors,
  onSwitchUnionPreset,
  onPromoteUnionRank,
  onUpgradeUnionArtifactCrystal,
  onAssignUnionChampion,
  onUpgradeUnionChampionBadge,
  onDiplomacyNegotiate,
  onDiplomacySignTreaty,
  onDiplomacyBreakTreaty,
  onRegisterBondSlot,
  onClaimCollectionReward,
  onClaimUnionReward,
  onOpenRecruit,
  onOpenMoonlightEvent,
  moonlightBadgeCount = 0,
}) => {
  const { inspectHero, inspectGeneric } = useDetailInspect();
  const recruitedIds = useMemo(() => Object.keys(roster), [roster]);
  const [subTab, setSubTab] = useState<'HUB' | 'CAMP' | 'CODEX' | 'FAMILY' | 'DIPLOMACY'>('HUB');
  const [bookmarks, setBookmarks] = useState<InteractionBookmarks>(() => loadInteractionBookmarks());
  const [campSearch, setCampSearch] = useState('');
  const [campFilter, setCampFilter] = useState<'ALL' | 'BOOKMARKED' | 'BOND_LINKED' | 'AFF_OPEN'>('ALL');
  const [codexSearch, setCodexSearch] = useState('');
  const [codexSection, setCodexSection] = useState<'BONDS' | 'SQUAD' | 'RIVAL' | 'ALL'>('BONDS');
  const [codexOwnedOnly, setCodexOwnedOnly] = useState<'ALL' | 'OWNED_BOTH' | 'BOOKMARKED'>('ALL');
  const [codexHeroFilter, setCodexHeroFilter] = useState<string>('ALL');
  const [codexCatFilter, setCodexCatFilter] = useState<'ALL' | 'OATH_TRUST' | 'RIVAL'>('ALL');
  const [rivalFilter, setRivalFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [familyMemberSearch, setFamilyMemberSearch] = useState('');
  const [unionSubTab, setUnionSubTab] = useState<'BOARD' | 'ARTIFACT' | 'CHAMPION' | 'SHOP' | 'LINEAGE'>('BOARD');
  const [selectedUnionMemberId, setSelectedUnionMemberId] = useState<string | null>(null);
  const [unionBlockRotation, setUnionBlockRotation] = useState<0 | 1 | 2 | 3>(0);
  const [hoveredGridCell, setHoveredGridCell] = useState<[number, number] | null>(null);
  const [swapQuadrantIdx, setSwapQuadrantIdx] = useState<number | null>(null);
  const [familyFeedback, setFamilyFeedback] = useState<string | null>(null);
  const [diplomacyFeedback, setDiplomacyFeedback] = useState<string | null>(null);

  const [heroA, setHeroA] = useState<string>(recruitedIds[0] ?? '');
  const [heroB, setHeroB] = useState<string>(recruitedIds[1] ?? recruitedIds[0] ?? '');
  const [lastDialogue, setLastDialogue] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmarks));
      }
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks]);

  const bookmarkedHeroSet = useMemo(() => new Set(bookmarks.heroes), [bookmarks.heroes]);
  const bookmarkedPairSet = useMemo(() => new Set(bookmarks.pairs), [bookmarks.pairs]);

  const toggleBookmarkHero = (heroId: string) => {
    setBookmarks((prev) => {
      const exists = prev.heroes.includes(heroId);
      return {
        ...prev,
        heroes: exists ? prev.heroes.filter((id) => id !== heroId) : [heroId, ...prev.heroes],
      };
    });
  };

  const toggleBookmarkPair = (pairKey: string) => {
    setBookmarks((prev) => {
      const exists = prev.pairs.includes(pairKey);
      return {
        ...prev,
        pairs: exists ? prev.pairs.filter((k) => k !== pairKey) : [pairKey, ...prev.pairs],
      };
    });
  };

  const liveChronicle = useMemo(
    () => normalizeFamilyChronicle(familyChronicle ?? saveSnapshot?.familyChronicle),
    [familyChronicle, saveSnapshot?.familyChronicle]
  );
  const unionEval = useMemo(
    () => evaluateFamilyUnion({ roster, familyChronicle: liveChronicle }),
    [roster, liveChronicle]
  );
  const liveDiplomacy = useMemo(
    () => diplomacy ?? saveSnapshot?.diplomacy ?? createInitialDiplomacyState(day),
    [diplomacy, saveSnapshot?.diplomacy, day]
  );
  const diplomacyBonuses = useMemo(
    () => getDiplomacyActiveBonuses(liveDiplomacy),
    [liveDiplomacy]
  );

  const validA = roster[heroA] ? heroA : recruitedIds[0];
  const validB =
    roster[heroB] && heroB !== validA
      ? heroB
      : recruitedIds.find((id) => id !== validA) ?? validA;

  const tplA = validA ? HERO_TEMPLATES[validA] : null;
  const tplB = validB ? HERO_TEMPLATES[validB] : null;

  const bond = validA && validB && validA !== validB ? bonds[makePairKey(validA, validB)] : undefined;
  const currentPairKey = validA && validB && validA !== validB ? makePairKey(validA, validB) : '';

  const normalizedCampSearch = campSearch.trim().toLowerCase();

  const filteredHeroAList = useMemo(() => {
    const list = recruitedIds.filter((id) => {
      const tpl = HERO_TEMPLATES[id];
      if (!tpl) return false;
      if (normalizedCampSearch) {
        const troopName = TROOP_CLASSES[roster[id].troopClass]?.name ?? '';
        const match =
          tpl.name.toLowerCase().includes(normalizedCampSearch) ||
          troopName.toLowerCase().includes(normalizedCampSearch) ||
          tpl.title.toLowerCase().includes(normalizedCampSearch);
        if (!match) return false;
      }
      if (campFilter === 'BOOKMARKED' && !bookmarkedHeroSet.has(id)) return false;
      if (campFilter === 'AFF_OPEN') {
        const cap = getHeroAffectionCap(id);
        if ((roster[id].affection ?? 0) >= cap) return false;
      }
      if (campFilter === 'BOND_LINKED') {
        const hasAnyHistorical = HISTORICAL_BOND_ENTRIES.some(
          (e) => (e.idA === id && Boolean(roster[e.idB])) || (e.idB === id && Boolean(roster[e.idA]))
        );
        if (!hasAnyHistorical) return false;
      }
      return true;
    });
    return list.sort((a, b) => {
      const bmA = bookmarkedHeroSet.has(a) ? 1 : 0;
      const bmB = bookmarkedHeroSet.has(b) ? 1 : 0;
      if (bmA !== bmB) return bmB - bmA;
      return (roster[b].level ?? 1) - (roster[a].level ?? 1);
    });
  }, [recruitedIds, roster, normalizedCampSearch, campFilter, bookmarkedHeroSet]);

  const filteredHeroBList = useMemo(() => {
    const list = recruitedIds
      .filter((id) => id !== validA)
      .filter((id) => {
        const tpl = HERO_TEMPLATES[id];
        if (!tpl) return false;
        if (normalizedCampSearch) {
          const troopName = TROOP_CLASSES[roster[id].troopClass]?.name ?? '';
          const match =
            tpl.name.toLowerCase().includes(normalizedCampSearch) ||
            troopName.toLowerCase().includes(normalizedCampSearch) ||
            tpl.title.toLowerCase().includes(normalizedCampSearch);
          if (!match) return false;
        }
        if (campFilter === 'BOOKMARKED') {
          const pk = validA ? makePairKey(validA, id) : '';
          if (!bookmarkedHeroSet.has(id) && !(pk && bookmarkedPairSet.has(pk))) return false;
        }
        if (campFilter === 'AFF_OPEN') {
          const cap = getHeroAffectionCap(id);
          if ((roster[id].affection ?? 0) >= cap) return false;
        }
        if (campFilter === 'BOND_LINKED' && validA) {
          const pk = makePairKey(validA, id);
          if (!HISTORICAL_BONDS[pk]) return false;
        }
        return true;
      });
    return list.sort((a, b) => {
      const pkA = validA ? makePairKey(validA, a) : '';
      const pkB = validA ? makePairKey(validA, b) : '';
      const pairBmA = pkA && bookmarkedPairSet.has(pkA) ? 1 : 0;
      const pairBmB = pkB && bookmarkedPairSet.has(pkB) ? 1 : 0;
      if (pairBmA !== pairBmB) return pairBmB - pairBmA;
      const bmA = bookmarkedHeroSet.has(a) ? 1 : 0;
      const bmB = bookmarkedHeroSet.has(b) ? 1 : 0;
      if (bmA !== bmB) return bmB - bmA;
      const histA = pkA && HISTORICAL_BONDS[pkA] ? 1 : 0;
      const histB = pkB && HISTORICAL_BONDS[pkB] ? 1 : 0;
      if (histA !== histB) return histB - histA;
      return (bonds[pkB]?.affinity ?? 0) - (bonds[pkA]?.affinity ?? 0);
    });
  }, [recruitedIds, validA, roster, normalizedCampSearch, campFilter, bookmarkedHeroSet, bookmarkedPairSet, bonds]);

  const normalizedCodexSearch = codexSearch.trim().toLowerCase();

  const codexEntries = useMemo(() => {
    if (subTab !== 'CODEX') return [];
    return HISTORICAL_BOND_ENTRIES
      .map(({ pairKey, idA, idB, meta }) => {
        const live = bonds[pairKey];
        const recruitedA = Boolean(roster[idA]);
        const recruitedB = Boolean(roster[idB]);
        return {
          pairKey,
          idA,
          idB,
          meta,
          live,
          recruitedBoth: recruitedA && recruitedB,
          recruitedA,
          recruitedB,
          bookmarked: bookmarkedPairSet.has(pairKey),
        };
      })
      .filter((entry) => {
        if (codexHeroFilter !== 'ALL' && entry.idA !== codexHeroFilter && entry.idB !== codexHeroFilter) {
          return false;
        }
        if (codexCatFilter === 'RIVAL' && !entry.meta.isRival) return false;
        if (codexCatFilter === 'OATH_TRUST' && entry.meta.category !== 'OATH' && entry.meta.category !== 'TRUST') {
          return false;
        }
        if (codexOwnedOnly === 'OWNED_BOTH' && !entry.recruitedBoth) return false;
        if (codexOwnedOnly === 'BOOKMARKED' && !entry.bookmarked) return false;
        if (normalizedCodexSearch) {
          const nameA = HERO_TEMPLATES[entry.idA]?.name ?? '';
          const nameB = HERO_TEMPLATES[entry.idB]?.name ?? '';
          const hit =
            nameA.toLowerCase().includes(normalizedCodexSearch) ||
            nameB.toLowerCase().includes(normalizedCodexSearch) ||
            entry.meta.title.toLowerCase().includes(normalizedCodexSearch) ||
            entry.meta.bonusLabel.toLowerCase().includes(normalizedCodexSearch);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.bookmarked !== b.bookmarked) return a.bookmarked ? -1 : 1;
        if (a.recruitedBoth !== b.recruitedBoth) return a.recruitedBoth ? -1 : 1;
        return (b.live?.affinity ?? 0) - (a.live?.affinity ?? 0);
      });
  }, [subTab, bonds, roster, codexHeroFilter, codexCatFilter, codexOwnedOnly, normalizedCodexSearch, bookmarkedPairSet]);

  const filteredSquadSynergies = useMemo(() => {
    if (subTab !== 'CODEX') return [];
    return CODEX_SQUAD_SYNERGIES.filter((syn) => {
      if (codexOwnedOnly === 'OWNED_BOTH' && !syn.members.every((id) => Boolean(roster[id]))) {
        return false;
      }
      if (
        codexOwnedOnly === 'BOOKMARKED' &&
        !syn.members.some((id) => bookmarkedHeroSet.has(id))
      ) {
        return false;
      }
      if (codexHeroFilter !== 'ALL' && !syn.members.includes(codexHeroFilter)) {
        return false;
      }
      if (normalizedCodexSearch) {
        const hit =
          syn.name.toLowerCase().includes(normalizedCodexSearch) ||
          syn.effect.toLowerCase().includes(normalizedCodexSearch) ||
          syn.members.some((id) => (HERO_TEMPLATES[id]?.name ?? '').toLowerCase().includes(normalizedCodexSearch));
        if (!hit) return false;
      }
      return true;
    });
  }, [subTab, codexOwnedOnly, codexHeroFilter, normalizedCodexSearch, roster, bookmarkedHeroSet]);

  const filteredRivalPairs = useMemo(() => {
    if (subTab !== 'CODEX') return [];
    return RIVAL_HERO_PAIRS
      .map(({ h, pr, rivalTpl }) => ({
        h,
        pr,
        rivalTpl,
        active: Boolean(roster[h.id] && roster[rivalTpl.id]),
        pairKey: makePairKey(h.id, rivalTpl.id),
      }))
      .filter((x) => {
        if (rivalFilter === 'ACTIVE' && !x.active) return false;
        if (rivalFilter === 'INACTIVE' && x.active) return false;
        if (codexOwnedOnly === 'OWNED_BOTH' && !x.active) return false;
        if (
          codexOwnedOnly === 'BOOKMARKED' &&
          !bookmarkedHeroSet.has(x.h.id) &&
          !bookmarkedHeroSet.has(x.rivalTpl.id) &&
          !bookmarkedPairSet.has(x.pairKey)
        ) {
          return false;
        }
        if (codexHeroFilter !== 'ALL' && x.h.id !== codexHeroFilter && x.rivalTpl.id !== codexHeroFilter) {
          return false;
        }
        if (normalizedCodexSearch) {
          const hit =
            x.h.name.toLowerCase().includes(normalizedCodexSearch) ||
            x.rivalTpl.name.toLowerCase().includes(normalizedCodexSearch) ||
            x.pr.title.toLowerCase().includes(normalizedCodexSearch);
          if (!hit) return false;
        }
        return true;
      });
  }, [subTab, roster, rivalFilter, codexOwnedOnly, codexHeroFilter, normalizedCodexSearch, bookmarkedHeroSet, bookmarkedPairSet]);

  const discoveredCount = useMemo(
    () =>
      HISTORICAL_BOND_ENTRIES.reduce(
        (acc, entry) => (roster[entry.idA] && roster[entry.idB] ? acc + 1 : acc),
        0
      ),
    [roster]
  );

  const handleAction = (action: 'SPAR' | 'DEBATE' | 'BANQUET' | 'OATH') => {
    if (!validA || !validB || validA === validB) return;
    const msg = onPerformInteraction(validA, validB, action);
    setLastDialogue(msg);
  };

  const bondTier = bond ? BOND_LEVEL_NAMES[bond.level] : BOND_LEVEL_NAMES[0];
  const affinityPct = bond ? Math.min(100, Math.round((bond.affinity / 300) * 100)) : 0;

  return (
    <div className={`flex-1 min-h-0 h-full flex flex-col overflow-hidden ${compact ? 'gap-2' : 'gap-2.5'}`}>
      {/* War-Camp Brass & Mahogany Header */}
      <div
        className={`shrink-0 relative overflow-hidden flex flex-wrap @3xl:flex-nowrap items-center justify-between gap-2 rounded-xl bg-[#1A120B] border-2 border-[#7E613B] ${
          compact ? 'p-1.5' : 'p-2.5 @2xl:p-3'
        } shadow-lg`}
      >
        <SmartImg
          src={BACKDROP_BANQUET_HALL}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A120B]/92 via-[#1F160F]/80 to-[#1A120B]/92" />
        <div className="relative z-10 flex items-center gap-1.5 p-1 bg-[#140F0B]/90 border border-[#5B4532] rounded-lg min-w-0 max-w-full overflow-x-auto no-scrollbar">
          <button
            data-testid="interaction-tab-hub"
            onClick={() => setSubTab('HUB')}
            className={`inline-flex items-center gap-1.5 ${
              compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
            } rounded font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'HUB'
                ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] shadow'
                : 'text-[#CBBAA0] hover:text-[#FFF3D6]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            인연 · 컬렉션 · 유니온
          </button>
          <button
            onClick={() => setSubTab('CAMP')}
            className={`inline-flex items-center gap-1.5 ${
              compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
            } rounded font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'CAMP'
                ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] shadow'
                : 'text-[#CBBAA0] hover:text-[#FFF3D6]'
            }`}
          >
            <Handshake className="w-3.5 h-3.5" />
            연무 · 주연 교류전
          </button>
          <button
            onClick={() => setSubTab('CODEX')}
            className={`inline-flex items-center gap-1.5 ${
              compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
            } rounded font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'CODEX'
                ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] shadow'
                : 'text-[#CBBAA0] hover:text-[#FFF3D6]'
            }`}
          >
            <Library className="w-3.5 h-3.5" />
            인연·관계 도감 ({discoveredCount}/{TOTAL_HISTORICAL_BOND_COUNT})
          </button>
          <button
            data-testid="interaction-tab-family"
            onClick={() => setSubTab('FAMILY')}
            className={`inline-flex items-center gap-1.5 ${
              compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
            } rounded font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'FAMILY'
                ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] shadow'
                : 'text-[#CBBAA0] hover:text-[#FFF3D6]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            가족 연대기 · 배치판 (Lv.{unionEval.totalUnionLevel})
          </button>
          <button
            data-testid="interaction-tab-diplomacy"
            onClick={() => setSubTab('DIPLOMACY')}
            className={`inline-flex items-center gap-1.5 ${
              compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
            } rounded font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'DIPLOMACY'
                ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] shadow'
                : 'text-[#CBBAA0] hover:text-[#FFF3D6]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            주변 세력 · 외교 조약 ({diplomacyBonuses.activeTreatiesCount}/6)
          </button>
        </div>

        <div className={`relative z-10 flex flex-nowrap items-center shrink-0 ${compact ? 'gap-1.5 text-[10.5px]' : 'gap-3 text-xs'} font-mono-num text-[#DFD1BC]`}>
          <span className="px-2 py-0.5 rounded bg-[#140E0A]/90 border border-[#6E5333] shadow-inner whitespace-nowrap">
            두강주 <strong className="text-[#F5D689]">{giftWine}병</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-[#140E0A]/90 border border-[#6E5333] shadow-inner whitespace-nowrap">
            영웅{' '}
            <strong className="text-[#65D16E]">
              {recruitedIds.length}/{TOTAL_HERO_TEMPLATE_COUNT}명
            </strong>
          </span>
        </div>
      </div>

      {onOpenMoonlightEvent && (
        <button
          type="button"
          data-testid="open-moonlight-bond-event"
          onClick={onOpenMoonlightEvent}
          className="shrink-0 w-full flex items-center justify-between gap-3 rounded-xl border border-[#C49652]/85 bg-gradient-to-r from-[#2D1812] via-[#261923] to-[#1A162B] px-3 py-2 text-left hover:border-[#FFE099] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center -space-x-1.5 shrink-0">
              <div className="w-7 h-7 rounded-full overflow-hidden border border-[#FB923C]">
                <SmartImg
                  src="/src/assets/images/sunshangxiang_patch_hd_1798127996965.webp"
                  alt="손상향"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="w-7 h-7 rounded-full overflow-hidden border border-[#A78BFA]">
                <SmartImg
                  src="/src/assets/images/hero_lyujun_1796747145905.webp"
                  alt="여준"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-[#FFF1D2] truncate">
                특별 인연 이벤트 · 홍염과 백봉 「손상향 × 여준 월하 인연전」
              </div>
              <div className="text-[10.5px] text-[#DECBB4] truncate">
                5막 분기 스토리 · 3종 멀티 엔딩 · 후일담 서신 · 완주 대포상
              </div>
            </div>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-b from-[#E5B85C] to-[#A97A27] text-[#1A1108] text-[11px] font-black">
            <span>감상하기</span>
            {moonlightBadgeCount > 0 && (
              <span className="min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-white font-mono-num text-[10px] leading-4 text-center font-black">
                {moonlightBadgeCount}
              </span>
            )}
          </span>
        </button>
      )}

      {subTab === 'HUB' && (
        <HistoricalBondUnionHub
          roster={roster}
          heroMaterials={heroMaterials ?? saveSnapshot?.heroMaterials ?? {}}
          collectionState={collectionState ?? saveSnapshot?.collectionState}
          saveSnapshot={saveSnapshot}
          compact={compact}
          onRegisterBondSlot={onRegisterBondSlot}
          onClaimCollectionReward={onClaimCollectionReward}
          onClaimUnionReward={onClaimUnionReward}
          onOpenRecruit={onOpenRecruit}
          onOpenFamilyChronicle={() => setSubTab('FAMILY')}
        />
      )}

      {/* Pinned Registration (등록/비등록) Quick-Jump Strip */}
      {(subTab === 'CAMP' || subTab === 'CODEX') && (
        <div
          data-testid="interaction-bookmarks-bar"
          className="shrink-0 rounded-xl bg-[#18120C] border border-[#6E5333] px-2.5 py-2 flex flex-wrap items-center gap-1.5"
        >
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#F5D689] whitespace-nowrap shrink-0 mr-1">
            <BookmarkCheck className="w-3.5 h-3.5 text-[#F5D689]" />
            <span>등록 즐겨찾기 ({bookmarks.heroes.length + bookmarks.pairs.length})</span>
          </span>

          {bookmarks.heroes.length === 0 && bookmarks.pairs.length === 0 ? (
            <span className="text-[11px] text-[#A8967B]">
              장수 카드나 인연 도감에서 [등록]을 누르면 이곳에 고정되어 원클릭으로 교류 대상을 전환할 수 있습니다.
            </span>
          ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full flex-1">
              {bookmarks.pairs.map((pk) => {
                const [id1, id2] = pk.split('::');
                const t1 = HERO_TEMPLATES[id1];
                const t2 = HERO_TEMPLATES[id2];
                if (!t1 || !t2) return null;
                const bothOwned = Boolean(roster[id1] && roster[id2]);
                const activePair =
                  (validA === id1 && validB === id2) || (validA === id2 && validB === id1);
                return (
                  <div
                    key={pk}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] whitespace-nowrap shrink-0 ${
                      activePair
                        ? 'bg-[#2E2213] border-[#F5D689] text-[#FFF3D6]'
                        : 'bg-[#1D160F] border-[#5B4532] text-[#DFD1BC]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (bothOwned) {
                          setHeroA(id1);
                          setHeroB(id2);
                          setSubTab('CAMP');
                          setLastDialogue(null);
                        } else {
                          setCodexSearch(t1.name);
                          setSubTab('CODEX');
                        }
                      }}
                      className="font-bold hover:text-[#FFE39A] cursor-pointer whitespace-nowrap"
                      title={bothOwned ? '이 인연 조합으로 바로 교류' : '도감에서 확인'}
                    >
                      {t1.name}·{t2.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkPair(pk)}
                      className="text-[#B8A488] hover:text-[#FCA5A5] cursor-pointer ml-0.5"
                      title="비등록"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
              {bookmarks.heroes.map((hid) => {
                const tpl = HERO_TEMPLATES[hid];
                if (!tpl) return null;
                const owned = Boolean(roster[hid]);
                const isMain = validA === hid;
                const isSub = validB === hid;
                return (
                  <div
                    key={hid}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] whitespace-nowrap shrink-0 ${
                      isMain
                        ? 'bg-[#3A2B15] border-[#F2CE74] text-[#FFF3D6]'
                        : isSub
                        ? 'bg-[#193022] border-[#65D16E] text-[#E7FFF0]'
                        : 'bg-[#16110C] border-[#4A3826] text-[#D7C4A5]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (!owned) {
                          setCodexHeroFilter(hid);
                          setSubTab('CODEX');
                          return;
                        }
                        if (hid === validB && validA) {
                          setHeroB(validA);
                        }
                        setHeroA(hid);
                        setSubTab('CAMP');
                        setLastDialogue(null);
                      }}
                      className="font-bold hover:text-[#FFE39A] cursor-pointer whitespace-nowrap"
                      title={owned ? `${tpl.name} 주(主) 장수로 선택` : `${tpl.name} 도감에서 보기`}
                    >
                      {tpl.name}
                      {isMain ? '(主)' : isSub ? '(客)' : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkHero(hid)}
                      className="text-[#B8A488] hover:text-[#FCA5A5] cursor-pointer ml-0.5"
                      title="비등록"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5 flex flex-col">
      {subTab === 'CAMP' && (
        <>
          {recruitedIds.length < 2 || !tplA || !tplB ? (
            <div className="rounded-xl bg-[#221912] border-2 border-[#6E5333] p-8 text-center">
              <p className="text-sm text-[#DFD1BC]">장수 간 교류를 진행하려면 최소 2명의 영웅이 필요합니다.</p>
            </div>
          ) : (
            <div className="flex-1 min-h-0 grid grid-cols-1 @xl:grid-cols-12 gap-3 @2xl:gap-4 items-stretch">
              {/* Left: Searchable Dual-Commander Roster Selector */}
              <div
                className={`@xl:col-span-5 @xl:min-h-0 @xl:overflow-y-auto overscroll-contain rounded-xl bg-gradient-to-b from-[#251C14] to-[#1A130D] border-2 border-[#7A5E39] ${
                  compact ? 'p-2.5 space-y-2.5' : 'p-3 @2xl:p-3.5 space-y-2.5'
                } shadow-lg`}
              >
                <div className="border-b border-[#4E3B29] pb-2 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm @2xl:text-base font-bold text-[#F7E6C4] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#E5BC66]" />
                      장수 빠른 검색 · 편성
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        if (!validA || !validB || validA === validB) return;
                        setHeroA(validB);
                        setHeroB(validA);
                        setLastDialogue(null);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#2D2114] hover:bg-[#3D2D1B] border border-[#9E7C48] text-[10.5px] font-bold text-[#F5D689] whitespace-nowrap cursor-pointer"
                      title="주(主) 장수와 객(客) 장수 맞바꾸기"
                    >
                      <ArrowLeftRight className="w-3 h-3" />
                      주↔객 교체
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#A8947A] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={campSearch}
                      onChange={(e) => setCampSearch(e.target.value)}
                      placeholder="장수명 · 병종 검색 (예: 관우, 여포, 궁기병)"
                      className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-[#140F0B] border border-[#5B4532] focus:border-[#D4A853] outline-none text-xs text-[#FFF3D6] placeholder:text-[#7D6C58]"
                    />
                    {campSearch && (
                      <button
                        type="button"
                        onClick={() => setCampSearch('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A8947A] hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                    {(
                      [
                        { id: 'ALL', label: `전체 (${recruitedIds.length})` },
                        { id: 'BOOKMARKED', label: `등록됨 (${bookmarks.heroes.length})` },
                        { id: 'BOND_LINKED', label: '인연 페어' },
                        { id: 'AFF_OPEN', label: '호감 미완료' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setCampFilter(f.id)}
                        className={`px-2 py-1 rounded text-[10.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                          campFilter === f.id
                            ? 'bg-[#D4A853] text-[#17110A]'
                            : 'bg-[#140F0B] border border-[#443325] text-[#CBBAA0] hover:text-[#FFF3D6]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#F5D689] mb-1.5 tracking-wide">
                    <span>주(主) 장수 선택 ({filteredHeroAList.length})</span>
                    {validA && (
                      <button
                        type="button"
                        onClick={() => toggleBookmarkHero(validA)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer whitespace-nowrap ${
                          bookmarkedHeroSet.has(validA)
                            ? 'bg-[#3A2B15] border-[#F2CE74] text-[#FFF3D6]'
                            : 'bg-[#140F0B] border-[#5B4532] text-[#DFCAA2] hover:border-[#F2CE74]'
                        }`}
                      >
                        {bookmarkedHeroSet.has(validA) ? (
                          <BookmarkCheck className="w-3 h-3 text-[#F2CE74]" />
                        ) : (
                          <Bookmark className="w-3 h-3" />
                        )}
                        {tplA.name} {bookmarkedHeroSet.has(validA) ? '비등록' : '등록'}
                      </button>
                    )}
                  </div>
                  <div className={`grid grid-cols-2 gap-1.5 ${compact ? 'max-h-[160px]' : 'max-h-[205px]'} overflow-y-auto pr-1`}>
                    {filteredHeroAList.length === 0 ? (
                      <div className="col-span-2 py-4 text-center text-[11px] text-[#8E7D67]">
                        조건에 맞는 보유 장수가 없습니다.
                      </div>
                    ) : (
                      filteredHeroAList.map((id) => {
                        const t = HERO_TEMPLATES[id];
                        const cap = getHeroAffectionCap(id);
                        const aff = Math.min(cap, roster[id].affection ?? 0);
                        const selected = id === validA;
                        const registered = bookmarkedHeroSet.has(id);
                        return (
                          <div
                            key={id}
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              setHeroA(id);
                              if (id === validB) {
                                const alt = recruitedIds.find((x) => x !== id);
                                if (alt) setHeroB(alt);
                              }
                              setLastDialogue(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setHeroA(id);
                              }
                            }}
                            className={`flex items-center gap-1.5 ${compact ? 'p-1.5' : 'p-2'} rounded border text-left transition-all cursor-pointer ${
                              selected
                                ? 'bg-gradient-to-r from-[#3D2D1B] to-[#2B1F14] border-[#F2CE74] ring-1 ring-[#F2CE74]/40'
                                : registered
                                ? 'bg-[#211910] border-[#9E7C48] hover:border-[#F2CE74]'
                                : 'bg-[#17110C] border-[#443325] hover:border-[#8F7043]'
                            }`}
                          >
                            <HeroPortrait
                              src={resolveHeroPortraitUrl(roster[id] ?? id, {
                                inventory: saveSnapshot?.inventory,
                                specialRegiments: saveSnapshot?.specialRegiments,
                                fallbackUrl: t.portraitUrl,
                              })}
                              name={t.name}
                              element={t.element}
                              promotionTier={roster[id]?.promotionTier ?? 0}
                              gongsunMasterRank={roster[id]?.gongsunMasterRank}
                              size="xs"
                              title={`${t.name} 상세 보기`}
                              onClick={(e) => {
                                e.stopPropagation();
                                inspectHero(id);
                              }}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-[#FFF3D6] truncate">{t.name}</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleBookmarkHero(id);
                                  }}
                                  className={`px-1 py-0.5 rounded text-[9.5px] font-bold shrink-0 whitespace-nowrap cursor-pointer ${
                                    registered
                                      ? 'bg-[#3D2D1B] text-[#F5D689] border border-[#D4A853]/70'
                                      : 'bg-[#140F0B] text-[#8E7D67] border border-[#3B2E21] hover:text-[#DFD1BC]'
                                  }`}
                                  title={registered ? '등록 해제 (비등록)' : '즐겨찾기 등록'}
                                >
                                  {registered ? '비등록' : '등록'}
                                </button>
                              </div>
                              <div className="text-[10px] font-mono-num text-[#C5B49C] truncate">
                                Lv.{roster[id].level} · 호감 {aff}/{cap}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="border-t border-[#4E3B29] pt-2.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#75D488] mb-1.5 tracking-wide">
                    <span>객(客) 상대 장수 ({filteredHeroBList.length} · 인연 우선순)</span>
                    {currentPairKey && (
                      <button
                        type="button"
                        onClick={() => toggleBookmarkPair(currentPairKey)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer whitespace-nowrap ${
                          bookmarkedPairSet.has(currentPairKey)
                            ? 'bg-[#1F3526] border-[#65D16E] text-[#E7FFF0]'
                            : 'bg-[#140F0B] border-[#5B4532] text-[#DFCAA2] hover:border-[#65D16E]'
                        }`}
                      >
                        {bookmarkedPairSet.has(currentPairKey) ? (
                          <BookmarkCheck className="w-3 h-3 text-[#65D16E]" />
                        ) : (
                          <Bookmark className="w-3 h-3" />
                        )}
                        조합 {bookmarkedPairSet.has(currentPairKey) ? '비등록' : '등록'}
                      </button>
                    )}
                  </div>
                  <div className={`grid grid-cols-2 gap-1.5 ${compact ? 'max-h-[160px]' : 'max-h-[205px]'} overflow-y-auto pr-1`}>
                    {filteredHeroBList.length === 0 ? (
                      <div className="col-span-2 py-4 text-center text-[11px] text-[#8E7D67]">
                        조건에 맞는 상대 장수가 없습니다.
                      </div>
                    ) : (
                      filteredHeroBList.map((id) => {
                        const t = HERO_TEMPLATES[id];
                        const selected = id === validB;
                        const pk = makePairKey(validA, id);
                        const b = bonds[pk];
                        const hist = HISTORICAL_BONDS[pk];
                        const cap = getHeroAffectionCap(id);
                        const aff = Math.min(cap, roster[id].affection ?? 0);
                        const registered = bookmarkedHeroSet.has(id);
                        return (
                          <div
                            key={id}
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              setHeroB(id);
                              setLastDialogue(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setHeroB(id);
                              }
                            }}
                            className={`flex items-center gap-1.5 ${compact ? 'p-1.5' : 'p-2'} rounded border text-left transition-all cursor-pointer ${
                              selected
                                ? 'bg-gradient-to-r from-[#1D3226] to-[#16221B] border-[#65D16E] ring-1 ring-[#65D16E]/40'
                                : hist
                                ? 'bg-[#1F1810] border-[#8E6F42] hover:border-[#65D16E]/70'
                                : 'bg-[#17110C] border-[#443325] hover:border-[#65D16E]/60'
                            }`}
                          >
                            <HeroPortrait
                              src={resolveHeroPortraitUrl(roster[id] ?? id, {
                                inventory: saveSnapshot?.inventory,
                                specialRegiments: saveSnapshot?.specialRegiments,
                                fallbackUrl: t.portraitUrl,
                              })}
                              name={t.name}
                              element={t.element}
                              promotionTier={roster[id]?.promotionTier ?? 0}
                              gongsunMasterRank={roster[id]?.gongsunMasterRank}
                              size="xs"
                              title={`${t.name} 상세 보기`}
                              onClick={(e) => {
                                e.stopPropagation();
                                inspectHero(id);
                              }}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-[#FFF3D6] truncate">
                                  {t.name}
                                  {hist ? ' ★' : ''}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleBookmarkHero(id);
                                  }}
                                  className={`px-1 py-0.5 rounded text-[9.5px] font-bold shrink-0 whitespace-nowrap cursor-pointer ${
                                    registered
                                      ? 'bg-[#3D2D1B] text-[#F5D689] border border-[#D4A853]/70'
                                      : 'bg-[#140F0B] text-[#8E7D67] border border-[#3B2E21] hover:text-[#DFD1BC]'
                                  }`}
                                  title={registered ? '등록 해제 (비등록)' : '즐겨찾기 등록'}
                                >
                                  {registered ? '비등록' : '등록'}
                                </button>
                              </div>
                              <div className="text-[10px] font-mono-num text-[#C5B49C] truncate">
                                인연 Lv.{b?.level ?? 0} · 호감 {aff}/{cap}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Game-Styled Three Kingdoms Encounter Arena & Banquet Stage */}
              <div
                className={`@xl:col-span-7 @xl:min-h-0 @xl:overflow-y-auto overscroll-contain rounded-xl bg-gradient-to-b from-[#2A1F16] via-[#201710] to-[#17110B] border-2 border-[#8F7043] ${
                  compact ? 'p-2.5 space-y-2.5' : 'p-3 @2xl:p-4 space-y-3'
                } shadow-2xl`}
              >
                {/* Opposing Hero Duel / Banquet Banner + Central Bond Seal */}
                <div
                  className={`relative overflow-hidden rounded-lg border-2 border-[#A6844E]/80 bg-[#18110B] ${
                    compact ? 'p-2.5 gap-2.5' : 'p-3 @2xl:p-4 gap-3'
                  } flex flex-wrap @sm:flex-nowrap items-center justify-between shadow-lg`}
                >
                  <SmartImg
                    src={BACKDROP_BANQUET_HALL}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#23170F]/88 via-[#140F0A]/75 to-[#14221B]/88" />

                  <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                    <div className="p-0.5 rounded-lg border-2 border-[#D4A853] bg-[#16100B] shadow-md shrink-0">
                      <HeroPortrait
                        src={resolveHeroPortraitUrl(roster[validA] ?? validA, {
                          inventory: saveSnapshot?.inventory,
                          specialRegiments: saveSnapshot?.specialRegiments,
                          fallbackUrl: tplA.portraitUrl,
                        })}
                        name={tplA.name}
                        element={tplA.element}
                        promotionTier={roster[validA].promotionTier ?? 0}
                        gongsunMasterRank={roster[validA]?.gongsunMasterRank}
                        size={compact ? 'sm' : 'md'}
                        title={`${tplA.name} 상세 보기`}
                        onClick={() => inspectHero(validA)}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-[#E5BC66] tracking-wider">주(主) 무장</div>
                      <div className={`${compact ? 'text-sm' : 'text-base @2xl:text-lg'} font-black text-[#FFF3D6] truncate drop-shadow`}>
                        {tplA.name}
                      </div>
                      <div className="text-[11px] @xl:text-xs text-[#DFD1BC] truncate">
                        {TROOP_CLASSES[roster[validA].troopClass].name} ·{' '}
                        <span style={{ color: ELEMENT_INFO[tplA.element].color }}>
                          {ELEMENT_INFO[tplA.element].name}({ELEMENT_INFO[tplA.element].hanja})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Central Oath Medallion Seal */}
                  <div className={`relative z-10 ${compact ? 'px-3 py-1.5' : 'px-4 py-2'} rounded-lg border-2 border-[#D4A853]/80 bg-[#140F0A]/92 text-center shrink-0 shadow-lg`}>
                    <div className="w-7 h-7 mx-auto mb-1 rounded-full bg-gradient-to-b from-[#6B4A23] to-[#2B1D0F] border border-[#E5BC66] flex items-center justify-center font-display text-xs font-black text-[#FFF1CF]">
                      宴
                    </div>
                    <div className="text-[11px] font-bold tracking-wider" style={{ color: bondTier.color }}>
                      {bond?.title ?? '진영 동료'}
                    </div>
                    <div className={`${compact ? 'text-xs' : 'text-xs @2xl:text-sm'} font-black text-[#FFF3D6] mt-0.5`}>
                      {bondTier.label}
                    </div>
                    <div className="text-[10px] font-mono-num text-[#D4A853] mt-0.5">
                      결속 {bond?.affinity ?? 0} / 300
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                    <div className="text-right min-w-0">
                      <div className="text-[10px] font-bold text-[#75D488] tracking-wider">객(客) 무장</div>
                      <div className={`${compact ? 'text-sm' : 'text-base @2xl:text-lg'} font-black text-[#FFF3D6] truncate drop-shadow`}>
                        {tplB.name}
                      </div>
                      <div className="text-[11px] @xl:text-xs text-[#DFD1BC] truncate">
                        {TROOP_CLASSES[roster[validB].troopClass].name} ·{' '}
                        <span style={{ color: ELEMENT_INFO[tplB.element].color }}>
                          {ELEMENT_INFO[tplB.element].name}({ELEMENT_INFO[tplB.element].hanja})
                        </span>
                      </div>
                    </div>
                    <div className="p-0.5 rounded-lg border-2 border-[#65D16E] bg-[#16100B] shadow-md shrink-0">
                      <HeroPortrait
                        src={resolveHeroPortraitUrl(roster[validB] ?? validB, {
                          inventory: saveSnapshot?.inventory,
                          specialRegiments: saveSnapshot?.specialRegiments,
                          fallbackUrl: tplB.portraitUrl,
                        })}
                        name={tplB.name}
                        element={tplB.element}
                        promotionTier={roster[validB].promotionTier ?? 0}
                        gongsunMasterRank={roster[validB]?.gongsunMasterRank}
                        size={compact ? 'sm' : 'md'}
                        title={`${tplB.name} 상세 보기`}
                        onClick={() => inspectHero(validB)}
                      />
                    </div>
                  </div>
                </div>

                {/* Individual Affection Gauge & Talk/Wine Strip */}
                {(() => {
                  const hA = roster[validA];
                  const capA = getHeroAffectionCap(validA);
                  const affA = Math.min(capA, hA.affection ?? 0);
                  const affMeta = getAffectionLevel(affA, validA);
                  const pctA = Math.min(100, Math.round((affA / Math.max(1, capA)) * 100));

                  return (
                    <div className="p-3.5 rounded-lg border border-[#7A5E39] bg-[#18120D] space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#E5BC66]" />
                          <span className="text-sm font-bold text-[#FFF3D6]">
                            {tplA.name} 친화 교감 (전투 능력치·교류 보너스 연동)
                          </span>
                          <span className="text-xs font-mono-num text-[#E5BC66]">
                            Lv.{affMeta.level} ({affMeta.label})
                          </span>
                        </div>
                        <span className="text-xs font-mono-num font-bold text-[#F5D689]">
                          {affA} / {capA}
                        </span>
                      </div>

                      <div className="h-2 w-full rounded-full bg-[#0F0B08] border border-[#4E3B29] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#C99C4A] via-[#E5BC66] to-[#65D16E] transition-all duration-300"
                          style={{ width: `${pctA}%` }}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            disabled={gold < 100 || affA >= capA}
                            onClick={() => setLastDialogue(onTalkOrGiftHero(validA, 'TALK'))}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                              gold >= 100 && affA < capA
                                ? 'bg-gradient-to-b from-[#332619] to-[#231910] border-[#9E7C48] hover:border-[#F5D689] text-[#FFF3D6] cursor-pointer'
                                : 'bg-[#15100C] border-[#382B1E] text-[#6E5D4A] cursor-not-allowed'
                            }`}
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-[#66A6E3]" />
                            장수 담소 (은화 100 · +18)
                          </button>

                          <button
                            disabled={giftWine < 1 || affA >= capA}
                            onClick={() => setLastDialogue(onTalkOrGiftHero(validA, 'GIFT'))}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                              giftWine >= 1 && affA < capA
                                ? 'bg-gradient-to-b from-[#203628] to-[#15241B] border-[#54B974] hover:brightness-110 text-[#E7FFF0] cursor-pointer'
                                : 'bg-[#15100C] border-[#382B1E] text-[#6E5D4A] cursor-not-allowed'
                            }`}
                          >
                            <Gift className="w-3.5 h-3.5 text-[#65D16E]" />
                            두강주 헌주 (1병 · +35)
                          </button>
                        </div>
                        {capA < 100 && (
                          <span className="text-[10.5px] text-[#E87664] font-semibold">
                            * 성정상 최대 친화 {capA} 한계
                          </span>
                        )}
                      </div>

                      {/* Affection 30/60/90 Milestone Rewards */}
                      <div className="pt-2 border-t border-[#3E2F20] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#DFCAA2]">충의 답례 서신:</span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {([30, 60, 90] as const).map((milestone) => {
                            const key = `${validA}::${milestone}`;
                            const claimed = claimedAffectionRewardKeys.includes(key);
                            const ready = !claimed && affA >= milestone && Boolean(onClaimAffectionReward);
                            return (
                              <button
                                key={milestone}
                                type="button"
                                disabled={!ready}
                                onClick={() => {
                                  if (!onClaimAffectionReward) return;
                                  setLastDialogue(onClaimAffectionReward(validA, milestone));
                                }}
                                className={`px-2 py-1 rounded border text-[10.5px] font-bold transition-all ${
                                  claimed
                                    ? 'bg-[#17281F] border-[#4CA97E]/60 text-[#65D16E] cursor-default'
                                    : ready
                                    ? 'bg-[#3D2C14] hover:bg-[#523A18] border-[#F5D689] text-[#FFF3D6] cursor-pointer shadow'
                                    : 'bg-[#140F0B] border-[#382B1E] text-[#7D6C58] cursor-not-allowed'
                                }`}
                              >
                                친화 {milestone} {claimed ? '수령됨' : ready ? '보상 수령' : '잠김'}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Bond Progress + Combo Ultimate Card */}
                {bond && (
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-xs font-mono-num">
                      <span className="text-[#CBBAA0]">두 장수 인연 결속 게이지</span>
                      <span className="text-[#F5D689] font-bold">{bond.affinity} / 300</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#0F0B08] border border-[#4E3B29] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#4CA97E] to-[#E5BC66] transition-all duration-300"
                        style={{ width: `${affinityPct}%` }}
                      />
                    </div>

                    <div className="p-3.5 rounded-lg bg-[#18120D] border border-[#5B4532] space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#FFF3D6]">전장 인연 상호작용</span>
                        <span className="text-[#65D16E] font-mono-num font-bold">
                          {bond.level >= 1 ? '인연 결속 활성화' : 'Lv.1 달성 시 결속 해금'}
                        </span>
                      </div>
                      <p className="text-[#DFD1BC] leading-relaxed">{bond.bonusLabel}</p>
                      {bond.isHistoricalRival && (
                        <p className="text-[#E87664]">
                          숙적 상시 시너지: 둘 다 보유만 해도 미출정 시 능력치(핵심 +2~4 · 공/책 +8% · 방 +5% · 치명 +4%)가 상시 적용됩니다.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Game Command Plinths */}
                <div className="border-t border-[#4E3B29] pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#FFF3D6]">진영 교류 거행</h3>
                    <span className="text-xs font-mono-num text-[#DFD1BC]">
                      은화 {gold.toLocaleString()} · 두강주 {giftWine}병
                    </span>
                  </div>

                  <div className={`grid grid-cols-1 @sm:grid-cols-2 ${compact ? 'gap-2' : 'gap-2.5'}`}>
                    <button
                      disabled={gold < 120}
                      onClick={() => handleAction('SPAR')}
                      className={`flex items-start gap-2.5 ${compact ? 'p-2.5' : 'p-3'} rounded-lg border-2 text-left transition-all ${
                        gold >= 120
                          ? 'bg-gradient-to-b from-[#33221A] to-[#1F1510] border-[#8E5341] hover:border-[#E87664] cursor-pointer shadow'
                          : 'bg-[#16100C] border-[#382B1E] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <ItemArt
                        src={SUPPLY_ART.jadeSeal}
                        name="비무 대련"
                        rarity="RARE"
                        size="xs"
                        title="비무 대련 상세 보기"
                        onClick={(e) => {
                          e.stopPropagation();
                          inspectGeneric({
                            title: '비무 대련',
                            hanja: '武',
                            subtitle: '진영 교류 · 은화 120',
                            badge: '인연 +20',
                            accentColor: '#E87664',
                            imageUrl: SUPPLY_ART.jadeSeal,
                            summary: '두 장수가 연무장에서 실전 비무를 겨루며 인연도와 무력·민첩 전투 호흡을 높입니다.',
                            sourceText: '인연 교류 · 막사 연회',
                          });
                        }}
                      />
                      <div>
                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#FFF3D6] flex items-center gap-1.5`}>
                          <Swords className="w-3.5 h-3.5 text-[#E87664] shrink-0" />
                          <span>비무 대련 (은화 120)</span>
                        </div>
                        <div className="text-[11px] @xl:text-xs text-[#CBBAA0] mt-0.5">
                          두 장수 인연도 +20 · 무력/민첩 실전 호흡 향상
                        </div>
                      </div>
                    </button>

                    <button
                      disabled={gold < 120}
                      onClick={() => handleAction('DEBATE')}
                      className={`flex items-start gap-2.5 ${compact ? 'p-2.5' : 'p-3'} rounded-lg border-2 text-left transition-all ${
                        gold >= 120
                          ? 'bg-gradient-to-b from-[#1D2A38] to-[#131B24] border-[#4A759E] hover:border-[#7CC4FA] cursor-pointer shadow'
                          : 'bg-[#16100C] border-[#382B1E] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <ItemArt
                        src={SUPPLY_ART.book}
                        name="병법 토론"
                        rarity="RARE"
                        size="xs"
                        title="병법 토론 상세 보기"
                        onClick={(e) => {
                          e.stopPropagation();
                          inspectGeneric({
                            title: '병법 토론',
                            hanja: '策',
                            subtitle: '진영 교류 · 은화 120',
                            badge: '인연 +20',
                            accentColor: '#7CC4FA',
                            imageUrl: SUPPLY_ART.book,
                            summary: '두 장수가 병법과 오행 계략을 논하며 인연도와 지력·통솔 전술 통찰을 높입니다.',
                            sourceText: '인연 교류 · 막사 연회',
                          });
                        }}
                      />
                      <div>
                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#FFF3D6] flex items-center gap-1.5`}>
                          <BookOpen className="w-3.5 h-3.5 text-[#7CC4FA] shrink-0" />
                          <span>병법 토론 (은화 120)</span>
                        </div>
                        <div className="text-[11px] @xl:text-xs text-[#CBBAA0] mt-0.5">
                          두 장수 인연도 +20 · 지력/통솔 오행 통찰 공유
                        </div>
                      </div>
                    </button>

                    <button
                      disabled={giftWine < 1}
                      onClick={() => handleAction('BANQUET')}
                      className={`flex items-start gap-2.5 ${compact ? 'p-2.5' : 'p-3'} rounded-lg border-2 text-left transition-all ${
                        giftWine >= 1
                          ? 'bg-gradient-to-b from-[#2F2516] to-[#1E170E] border-[#9E7C48] hover:border-[#F5D689] cursor-pointer shadow'
                          : 'bg-[#16100C] border-[#382B1E] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <ItemArt
                        src={SUPPLY_ART.supply}
                        name="두강주"
                        rarity="EPIC"
                        size="xs"
                        title="두강주 주연 상세 보기"
                        onClick={(e) => {
                          e.stopPropagation();
                          inspectGeneric({
                            title: '두강주 헌주 주연',
                            hanja: '酒',
                            subtitle: `보유 두강주 ${giftWine}병`,
                            badge: '인연 +45',
                            accentColor: '#F5D689',
                            imageUrl: SUPPLY_ART.supply,
                            summary: '천하 명주 두강주를 나누며 인연도를 +45 대폭 상승시키고 친화도와 인접 인연 보정을 강화합니다.',
                            sourceText: '상점 보급 · 일일 임무 · 치소 시장',
                          });
                        }}
                      />
                      <div>
                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#FFF3D6] flex items-center gap-1.5`}>
                          <Wine className="w-3.5 h-3.5 text-[#F5D689]" />
                          주연 및 헌주 (두강주 1병)
                        </div>
                        <div className="text-[11px] @xl:text-xs text-[#CBBAA0] mt-0.5">
                          인연도 +45 대폭 상승 · 두 장수 친화력과 인접 인연 보정 극대화
                        </div>
                      </div>
                    </button>

                    <button
                      disabled={!bond || bond.affinity < 220 || bond.level >= 3}
                      onClick={() => handleAction('OATH')}
                      className={`flex items-start gap-2.5 ${compact ? 'p-2.5' : 'p-3'} rounded-lg border-2 text-left transition-all ${
                        bond && bond.affinity >= 220 && bond.level < 3
                          ? 'bg-gradient-to-b from-[#1E3526] to-[#142219] border-[#54B974] hover:brightness-110 cursor-pointer shadow'
                          : 'bg-[#16100C] border-[#382B1E] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <ItemArt
                        src={SUPPLY_ART.scroll}
                        name="천하 결의"
                        rarity="LEGENDARY"
                        size="xs"
                        title="천하 결의 상세 보기"
                        onClick={(e) => {
                          e.stopPropagation();
                          inspectGeneric({
                            title: '의형제 · 지음 결의',
                            hanja: '盟',
                            subtitle: '친밀도 220 이상 성사',
                            badge: '영구 +3 · Lv.3',
                            accentColor: '#65D16E',
                            imageUrl: SUPPLY_ART.scroll,
                            summary: '결속 친밀도가 220에 도달한 두 장수가 천하 결의를 맺어 영구 능력치 +3과 인연 Lv.3(최대 인연 결속 보너스)을 달성합니다.',
                            sourceText: '인연 교류 · 막사 연회',
                          });
                        }}
                      />
                      <div>
                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#FFF3D6] flex items-center gap-1.5`}>
                          <Handshake className="w-3.5 h-3.5 text-[#65D16E] shrink-0" />
                          <span>{bond && bond.level >= 3 ? '천하 결의 성사됨' : '의형제 · 지음 결의'}</span>
                        </div>
                        <div className="text-[11px] @xl:text-xs text-[#CBBAA0] mt-0.5">
                          친밀도 220 이상 시 결의 성사 · 두 장수 영구 능력치 +3 및 인연 Lv.3 달성
                        </div>
                      </div>
                    </button>

                    {(() => {
                      const effSave = (saveSnapshot ?? { gold, food, fame, roster }) as GameSaveState;
                      const jtCost = getJointTrainingFinanceCost(
                        roster[validA]?.level ?? 1,
                        roster[validB]?.level ?? 1,
                        effSave
                      );
                      const finRes = getHeroTroopResources(effSave);
                      const afford = canAffordFinanceCost(effSave, {
                        gold: jtCost.gold,
                        munitions: jtCost.munitions,
                      });
                      const canJt = lastJointTrainingDay < day && afford.ok && Boolean(onJointTraining);
                      return (
                        <button
                          type="button"
                          data-testid="camp-joint-training-btn"
                          disabled={!canJt}
                          onClick={() => {
                            if (!onJointTraining || !validA || !validB || validA === validB) return;
                            setLastDialogue(onJointTraining(validA, validB));
                          }}
                          className={`@sm:col-span-2 flex items-start gap-2.5 ${compact ? 'p-2.5' : 'p-3'} rounded-lg border-2 text-left transition-all ${
                            canJt
                              ? 'bg-gradient-to-b from-[#242116] to-[#17150E] border-[#C99C4A] hover:border-[#F5D689] cursor-pointer shadow'
                              : 'bg-[#16100C] border-[#382B1E] opacity-65 cursor-not-allowed'
                          }`}
                        >
                          <ItemArt
                            src={SUPPLY_ART.scroll}
                            name="합동 특훈"
                            rarity="EPIC"
                            size="xs"
                            title="합동 특훈 상세 보기"
                            onClick={(e) => {
                              e.stopPropagation();
                              inspectGeneric({
                                title: '일일 합동 특훈',
                                hanja: '訓',
                                subtitle: `1일 1회 · 은전 ${jtCost.gold} · 군수품 ${jtCost.munitions}`,
                                badge: 'EXP +1,500',
                                accentColor: '#F5D689',
                                imageUrl: SUPPLY_ART.scroll,
                                summary: '두 장수가 하루 한 번 합동 특훈을 진행해 양측 모두 병서 EXP +1,500, 인연도 +20, 친화 +8을 동시에 얻습니다.',
                                sourceText: '인연 교류 · 막사 연회',
                              });
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#FFF3D6] flex flex-wrap items-center gap-1.5`}>
                              <Sparkles className="w-3.5 h-3.5 text-[#F5D689] shrink-0" />
                              <span>
                                {lastJointTrainingDay >= day
                                  ? '금일 합동 특훈 완료 (내일 가능)'
                                  : `합동 특훈 (1일 1회 · 은전 ${jtCost.gold} · 군수품 ${jtCost.munitions})`}
                              </span>
                              {jtCost.warArtDiscountPct > 0 && lastJointTrainingDay < day && (
                                <span className="text-[10px] font-mono-num text-[#7AE0AC]">
                                  병법 -{jtCost.warArtDiscountPct}%
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] @xl:text-xs text-[#CBBAA0] mt-0.5">
                              두 장수 모두 병서 EXP +1,500 · 인연도 +20 · 친화 +8 동시 수련
                            </div>
                            <div className="text-[10px] font-mono-num mt-0.5 flex flex-wrap gap-2">
                              <span className="text-[#C8B28E]">
                                보유: 은전 {finRes.gold.toLocaleString()} · 군수품 {finRes.munitions.toLocaleString()}
                              </span>
                              {lastJointTrainingDay < day && !afford.ok && (
                                <span className="text-[#F09A8E] font-bold">
                                  부족: {afford.missing.join(' · ')}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })()}
                  </div>

                  {lastDialogue && (
                    <div className="mt-3 p-3 rounded-lg bg-[#140F0A] border-2 border-[#D4A853]/70 text-xs text-[#FFF3D6] leading-relaxed shadow-inner">
                      <span className="font-bold text-[#F5D689] mr-1.5">[연무·막사 기록]</span>
                      {lastDialogue}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {subTab === 'CODEX' && (
        <div className={compact ? 'space-y-3' : 'space-y-4'}>
          {/* Unified Codex Search & Section Switcher */}
          <div className="rounded-xl bg-[#1A130D] border-2 border-[#7E613B] p-3 space-y-2.5 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#140F0B] border border-[#4E3B29] rounded-lg overflow-x-auto no-scrollbar max-w-full">
                {(
                  [
                    { id: 'BONDS', label: `역사 인연 (${codexEntries.length})` },
                    { id: 'SQUAD', label: `세력 시너지 (${filteredSquadSynergies.length})` },
                    { id: 'RIVAL', label: `숙적 시너지 (${filteredRivalPairs.length})` },
                    { id: 'ALL', label: '모두 보기' },
                  ] as const
                ).map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setCodexSection(sec.id)}
                    className={`px-2.5 py-1 rounded text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      codexSection === sec.id
                        ? 'bg-[#D4A853] text-[#17110A]'
                        : 'text-[#C2B097] hover:text-[#FFF3D6]'
                    }`}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'ALL', label: '전체' },
                    { id: 'OWNED_BOTH', label: '교류 가능(보유)' },
                    { id: 'BOOKMARKED', label: `등록됨 (${bookmarks.pairs.length + bookmarks.heroes.length})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCodexOwnedOnly(f.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                      codexOwnedOnly === f.id
                        ? 'bg-[#2C2014] border-[#F5D689] text-[#FFE4A0]'
                        : 'bg-[#140F0B] border-[#443325] text-[#C2B097] hover:text-[#FFF3D6]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-[#A8947A] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={codexSearch}
                  onChange={(e) => setCodexSearch(e.target.value)}
                  placeholder="도감 검색: 장수명 · 인연명 · 효과 검색..."
                  className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-[#140F0B] border border-[#5B4532] focus:border-[#D4A853] outline-none text-xs text-[#FFF3D6] placeholder:text-[#7D6C58]"
                />
                {codexSearch && (
                  <button
                    type="button"
                    onClick={() => setCodexSearch('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A8947A] hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={codexHeroFilter}
                onChange={(e) => setCodexHeroFilter(e.target.value)}
                className="bg-[#140F0B] border border-[#5B4532] rounded-lg px-2.5 py-1.5 text-xs text-[#F7E6C4]"
              >
                <option value="ALL">전체 영웅 ({TOTAL_HERO_TEMPLATE_COUNT}명)</option>
                {ALL_HERO_TEMPLATES_LIST.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({roster[h.id] ? '보유' : '미등용'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Squad / Faction Synergies in Codex */}
          {(codexSection === 'SQUAD' || codexSection === 'ALL') && (
          <div className={`rounded-xl bg-[#1F1711] border border-[#6E5333] ${compact ? 'p-2.5 space-y-2.5' : 'p-3.5 @2xl:p-5 space-y-3 @2xl:space-y-4'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4E3B29] pb-2.5">
              <div className="flex-1 min-w-[200px]">
                <h2 className="text-sm @2xl:text-lg font-bold text-[#F7E6C4]">팔진 세력 · 진영 시너지 도감</h2>
                <p className="text-[11px] @xl:text-xs text-[#C5B49C] mt-0.5">
                  8인 진형에 아래 조합을 함께 편성하면 전 아군에게 강력한 군단 버프가 적용됩니다.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5 @2xl:gap-3.5">
              {filteredSquadSynergies.map((syn) => {
                const allOwned = syn.members.every((id) => Boolean(roster[id]));
                return (
                  <div
                    key={syn.name}
                    className={`${compact ? 'p-3' : 'p-4'} rounded-lg border ${
                      allOwned ? 'bg-[#1D2B21] border-[#54B974]/70' : 'bg-[#16110C] border-[#443326]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs @xl:text-sm font-bold text-[#FFF3D6]">{syn.name}</span>
                      <span className={`text-[11px] @xl:text-xs font-medium shrink-0 ${allOwned ? 'text-[#65D16E]' : 'text-[#A2937E]'}`}>
                        {allOwned ? '전체 등용 완료' : '미달성 (모집 필요)'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      {syn.members.map((id) => {
                        const h = HERO_TEMPLATES[id];
                        if (!h) return null;
                        const owned = Boolean(roster[id]);
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => inspectHero(id)}
                            title={`${h.name} 무장 상세 보기`}
                            className={`flex items-center gap-1.5 pr-2 rounded-md border cursor-pointer hover:border-[#E5BC66] transition-colors ${
                              owned ? 'border-[#8F7043] bg-[#251C14]' : 'border-[#382B1E] bg-[#140F0B] opacity-70'
                            }`}
                          >
                            <HeroPortrait
                              src={resolveHeroPortraitUrl(roster[id] ?? id, {
                                inventory: saveSnapshot?.inventory,
                                specialRegiments: saveSnapshot?.specialRegiments,
                                fallbackUrl: h.portraitUrl,
                              })}
                              name={h.name}
                              element={h.element}
                              size="xs"
                            />
                            <span className="text-xs text-[#F5E8CE]">{h.name}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[11px] @xl:text-xs text-[#E5BC66]">{syn.effect}</p>
                  </div>
                );
              })}
            </div>
          </div>
          )}

          {/* Designated Primary Rivals (Simplified Quick-Scan Synergy Panel) */}
          {(codexSection === 'RIVAL' || codexSection === 'ALL') && (
          <div className={`rounded-xl bg-[#1F1711] border border-[#6E5333] ${compact ? 'p-2.5 space-y-2' : 'p-3.5 @2xl:p-5 space-y-3'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4E3B29] pb-2">
              <div>
                <h2 className="text-sm @2xl:text-base font-bold text-[#F7E6C4]">
                  무장별 숙적 상시 시너지
                </h2>
                <p className="text-[11px] text-[#C5B49C] mt-0.5">
                  숙적 쌍을 함께 보유하면 미출정 시에도 자동 적용 (+2~4 스탯 · 공/책 +8% · 방 +5% · 치명 +4%)
                </p>
              </div>
              <div className="flex items-center gap-1 p-0.5 bg-[#140F0B] rounded-lg border border-[#4E3B29]">
                {(
                  [
                    { id: 'ALL', label: '전체' },
                    { id: 'ACTIVE', label: '발동중' },
                    { id: 'INACTIVE', label: '미발동' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRivalFilter(tab.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      rivalFilter === tab.id
                        ? 'bg-[#D4A853] text-[#17110A]'
                        : 'text-[#C2B097] hover:text-[#FFF3D6]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 gap-2">
              {filteredRivalPairs.map(({ h, pr, rivalTpl, active, pairKey }) => {
                const pairBookmarked = bookmarkedPairSet.has(pairKey);
                return (
                  <div
                    key={h.id}
                    className={`px-2.5 py-2 rounded-lg border flex items-center justify-between gap-2 ${
                      active ? 'bg-[#261815] border-[#E05A47]/75' : 'bg-[#16100C] border-[#443325]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex items-center -space-x-1.5 shrink-0">
                        <div className={roster[h.id] ? '' : 'opacity-55 grayscale-[40%]'}>
                          <HeroPortrait
                            src={resolveHeroPortraitUrl(roster[h.id] ?? h.id, {
                              inventory: saveSnapshot?.inventory,
                              specialRegiments: saveSnapshot?.specialRegiments,
                              fallbackUrl: h.portraitUrl,
                            })}
                            name={h.name}
                            element={h.element}
                            size="xs"
                            title={`${h.name} 상세 보기`}
                            onClick={() => inspectHero(h.id)}
                          />
                        </div>
                        <div className={roster[rivalTpl.id] ? '' : 'opacity-55 grayscale-[40%]'}>
                          <HeroPortrait
                            src={resolveHeroPortraitUrl(roster[rivalTpl.id] ?? rivalTpl.id, {
                              inventory: saveSnapshot?.inventory,
                              specialRegiments: saveSnapshot?.specialRegiments,
                              fallbackUrl: rivalTpl.portraitUrl,
                            })}
                            name={rivalTpl.name}
                            element={rivalTpl.element}
                            size="xs"
                            title={`${rivalTpl.name} 상세 보기`}
                            onClick={() => inspectHero(rivalTpl.id)}
                          />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#FFF3D6] truncate">
                          {h.name} ↔ {rivalTpl.name}
                        </div>
                        <div className="text-[10.5px] text-[#D4A853] truncate">{pr.title}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleBookmarkPair(pairKey)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap cursor-pointer ${
                          pairBookmarked
                            ? 'bg-[#3D2D1B] border border-[#F5D689] text-[#F5D689]'
                            : 'bg-[#140F0B] border border-[#443325] text-[#9D8B72] hover:text-[#FFF3D6]'
                        }`}
                      >
                        {pairBookmarked ? '비등록' : '등록'}
                      </button>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap ${
                          active
                            ? 'bg-[#1B3A29] text-[#6EE7B7] border border-[#4CA97E]/50'
                            : 'bg-[#1D150E] text-[#A2937E] border border-[#4B392A]'
                        }`}
                      >
                        {active ? '상시 발동' : roster[h.id] ? `${rivalTpl.name} 필요` : '미등용'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          )}

          {/* Historical Pair Bonds & Combo Ultimates Encyclopedia */}
          {(codexSection === 'BONDS' || codexSection === 'ALL') && (
          <div className="rounded-xl bg-[#1F1711] border border-[#6E5333] overflow-hidden">
            <div className={`relative overflow-hidden flex flex-wrap items-center justify-between gap-2.5 border-b border-[#4E3B29] ${compact ? 'p-2.5' : 'p-3.5 @2xl:p-5'}`}>
              <SmartImg
                src={BACKDROP_IMPERIAL_SCROLL}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1F1711]/92 via-[#241A12]/80 to-[#1F1711]/92" />
              <div className="relative z-10 flex items-center gap-2.5 flex-1 min-w-[200px]">
                <div className="w-9 h-9 rounded-lg bg-[#140F0A]/90 border border-[#D4A853]/70 flex items-center justify-center font-display text-sm font-black text-[#F5D689] shrink-0">
                  緣
                </div>
                <div>
                  <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">영웅 역사 인연 도감</h2>
                  <p className="text-xs text-[#C5B49C] mt-0.5">
                    등용된 명장 {recruitedIds.length}명 · 활성 인연 페어 {discoveredCount}쌍 / 총{' '}
                    {TOTAL_HISTORICAL_BOND_COUNT}쌍 (검색결과 {codexEntries.length}건)
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center gap-1 p-1 bg-[#140F0B] border border-[#4E3B29] rounded-lg overflow-x-auto no-scrollbar max-w-full">
                {(
                  [
                    { id: 'ALL', label: '전체' },
                    { id: 'OATH_TRUST', label: '결의·신뢰' },
                    { id: 'RIVAL', label: '숙적' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCodexCatFilter(cat.id)}
                    className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      codexCatFilter === cat.id
                        ? 'bg-[#D4A853] text-[#17110A] font-bold'
                        : 'text-[#C2B097] hover:text-[#FFF3D6]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={`grid grid-cols-1 @md:grid-cols-2 gap-2.5 @2xl:gap-4 ${compact ? 'p-2.5' : 'p-3.5 @2xl:p-5'}`}>
              {codexEntries.length === 0 ? (
                <div className="col-span-2 py-8 text-center text-xs text-[#9D8B72]">
                  검색 및 필터 조건에 맞는 인연 페어가 없습니다.
                </div>
              ) : (
              codexEntries.map(({ pairKey, idA, idB, meta, live, recruitedBoth, recruitedA, recruitedB, bookmarked }) => {
                const hA = HERO_TEMPLATES[idA];
                const hB = HERO_TEMPLATES[idB];
                const currentLv = live?.level ?? 0;

                return (
                  <div
                    key={pairKey}
                    className={`${compact ? 'p-3 space-y-2' : 'p-4 space-y-3'} rounded-lg border ${
                      bookmarked
                        ? 'bg-[#231B11] border-[#F5D689]'
                        : recruitedBoth
                        ? 'bg-[#1D150E] border-[#7E613B]'
                        : 'bg-[#16100C] border-[#3E3022] opacity-85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className={recruitedA ? '' : 'opacity-55 grayscale-[40%]'}>
                          <HeroPortrait
                            src={resolveHeroPortraitUrl(roster[idA] ?? idA, {
                              inventory: saveSnapshot?.inventory,
                              specialRegiments: saveSnapshot?.specialRegiments,
                              fallbackUrl: hA.portraitUrl,
                            })}
                            name={hA.name}
                            element={hA.element}
                            size="xs"
                            title={`${hA.name} 상세 보기`}
                            onClick={() => inspectHero(idA)}
                          />
                        </div>
                        <div className="text-xs font-bold text-[#FFF3D6]">
                          {hA.name} · {hB.name}
                        </div>
                        <div className={recruitedB ? '' : 'opacity-55 grayscale-[40%]'}>
                          <HeroPortrait
                            src={resolveHeroPortraitUrl(roster[idB] ?? idB, {
                              inventory: saveSnapshot?.inventory,
                              specialRegiments: saveSnapshot?.specialRegiments,
                              fallbackUrl: hB.portraitUrl,
                            })}
                            name={hB.name}
                            element={hB.element}
                            size="xs"
                            title={`${hB.name} 상세 보기`}
                            onClick={() => inspectHero(idB)}
                          />
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className={`text-xs font-bold ${meta.isRival ? 'text-[#E05A47]' : 'text-[#D4A853]'}`}>
                          {meta.title}
                        </div>
                        <div className="text-[11px] font-mono-num text-[#C2B097]">
                          {recruitedBoth ? `인연 Lv.${currentLv} (${live?.affinity ?? 0}/300)` : '영웅 미등용'}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#DFD1BC] leading-relaxed">{meta.bonusLabel}</p>

                    <div className="pt-2 border-t border-[#3E3022] flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => toggleBookmarkPair(pairKey)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                          bookmarked
                            ? 'bg-[#3D2D1B] border-[#F5D689] text-[#F5D689]'
                            : 'bg-[#140F0B] border-[#4B392A] text-[#C2B097] hover:text-[#FFF3D6]'
                        }`}
                      >
                        {bookmarked ? (
                          <BookmarkCheck className="w-3 h-3" />
                        ) : (
                          <Bookmark className="w-3 h-3" />
                        )}
                        {bookmarked ? '비등록' : '등록'}
                      </button>

                      {recruitedBoth ? (
                        <button
                          onClick={() => {
                            setHeroA(idA);
                            setHeroB(idB);
                            setSubTab('CAMP');
                          }}
                          className="text-xs font-semibold text-[#65D16E] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          막사 교류로 바로 이동 →
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-[#A2937E]">
                            미보유: {!recruitedA && hA.name}
                            {!recruitedA && !recruitedB && ', '}
                            {!recruitedB && hB.name}
                          </span>
                          <button
                            onClick={onOpenRecruit}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                          >
                            <UserPlus className="w-3 h-3" />
                            명장 등용소
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
              )}
            </div>
          </div>
          )}
        </div>
      )}

      {subTab === 'FAMILY' && (() => {
        const activePreset = unionEval.activePreset;
        const unlockedChildrenList = Object.values(liveChronicle.children ?? {}).filter(
          (c) => c.unlocked
        );
        const stones = saveSnapshot?.refinementStones ?? 0;
        const fameAmt = saveSnapshot?.fame ?? fame ?? 0;

        const allMemberIds: string[] = [
          ...unlockedChildrenList.map((ch) => `child_${ch.lineageId}`),
          ...recruitedIds,
        ];
        const allMemberInfos = allMemberIds
          .map((id) => getUnionMemberBlockInfo(id, roster, liveChronicle.children))
          .filter((v): v is NonNullable<typeof v> => Boolean(v));

        const placedMemberMap = new Map(activePreset.placements.map((p) => [p.memberId, p]));
        const cellOccupantMap = new Map<string, { memberId: string; name: string; color: string }>();
        for (const placement of activePreset.placements) {
          const info = getUnionMemberBlockInfo(placement.memberId, roster, liveChronicle.children);
          if (!info) continue;
          const color = UNION_RAIDER_GRADE_COLORS[info.grade];
          for (const [r, c] of getPlacementAbsoluteCells(placement, roster, liveChronicle.children)) {
            cellOccupantMap.set(`${r},${c}`, { memberId: placement.memberId, name: info.name, color });
          }
        }

        const previewCheck =
          selectedUnionMemberId && hoveredGridCell
            ? canPlaceUnionBlock(
                {
                  memberId: selectedUnionMemberId,
                  row: hoveredGridCell[0],
                  col: hoveredGridCell[1],
                  rotation: unionBlockRotation,
                },
                activePreset.placements,
                roster,
                liveChronicle.children,
                activePreset.innerOrder,
                unionEval.currentRank.unlockedOuterTier
              )
            : null;
        const previewCellSet = new Set(
          (previewCheck?.cells ?? []).map(([r, c]) => `${r},${c}`)
        );

        const selectedMemberInfo = selectedUnionMemberId
          ? getUnionMemberBlockInfo(selectedUnionMemberId, roster, liveChronicle.children)
          : null;

        const ALL_ZONE_IDS: UnionGridZoneId[] = [
          'ATK',
          'MAG',
          'DEF',
          'HP',
          'CRIT_RATE',
          'CRIT_DMG',
          'DEF_PIERCE',
          'BOSS_DMG',
          'EVADE',
          'MAG_DEF',
          'DMG_RED',
          'EXP_GOLD',
        ];

        const filteredMembers = allMemberInfos.filter((info) => {
          const q = familyMemberSearch.trim().toLowerCase();
          if (!q) return true;
          return (
            info.name.toLowerCase().includes(q) ||
            info.cardEffectLabel.toLowerCase().includes(q) ||
            info.grade.toLowerCase() === q
          );
        });

        const pendingRaid = liveChronicle.pendingRaidCoins ?? 0;
        const unionCoins = liveChronicle.unionCoins ?? 0;
        const presetIds = ['preset_1', 'preset_2', 'preset_3'] as const;

        return (
          <div data-testid="family-chronicle-panel" className={compact ? 'space-y-3' : 'space-y-4'}>
            {familyFeedback && (
              <div className="px-3.5 py-2 rounded-lg border border-[#E5BC66]/70 bg-[#241B12] text-xs font-semibold text-[#F7E5BC] flex items-center justify-between gap-2">
                <span>{familyFeedback}</span>
                <button
                  type="button"
                  onClick={() => setFamilyFeedback(null)}
                  className="text-[#B7A68E] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* 2026 Maple Union Header Banner */}
            <div className="rounded-xl bg-gradient-to-b from-[#241B13] to-[#17110C] border-2 border-[#7E613B] p-3.5 @2xl:p-4 space-y-3">
              <div className="relative overflow-hidden rounded-lg border border-[#5B4532] p-3 flex flex-wrap items-center justify-between gap-3 bg-[#16100B]">
                <SmartImg
                  src={BACKDROP_BANQUET_HALL}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#16100B]/92 via-[#1E150E]/82 to-[#16100B]/92" />
                <div className="relative z-10 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#140F0A]/90 border border-[#D4A853]/70 flex items-center justify-center font-display text-sm font-black text-[#F5D689] shrink-0">
                    家
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-sm @2xl:text-base font-black"
                        style={{ color: unionEval.currentRank.color }}
                      >
                        {unionEval.currentRank.title}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#140F0A] border border-[#5B4532] text-[11px] font-mono-num font-bold text-[#F5D689]">
                        총 유니온 Lv.{unionEval.totalUnionLevel}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#140F0A] border border-[#5B4532] text-[11px] font-mono-num font-bold text-[#93C5FD]">
                        공격대 전투력 {unionEval.raiderPower.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#C5B49C] mt-0.5">
                      1세대 합산 Lv.{unionEval.heroUnionLevel} + 2세 후계 합산 Lv.{unionEval.childUnionLevel}
                      {' · '}일일 레이드 코인 +{unionEval.dailyRaidCoins}
                      {' · '}챔피언 슬롯 {unionEval.currentRank.championSlots}/6
                    </p>
                  </div>
                </div>

                <div className="relative z-10 flex flex-wrap items-center gap-2 text-xs font-mono-num">
                  <div className="px-2.5 py-1 rounded bg-[#140F0A]/90 border border-[#5B4532] text-[#DFD1BC]">
                    배치{' '}
                    <strong className="text-[#65D16E]">
                      {unionEval.totalAssignedCount}/{unionEval.maxBoardSlots}
                    </strong>
                  </div>
                  <div className="px-2.5 py-1 rounded bg-[#140F0A]/90 border border-[#5B4532] text-[#F5D689]">
                    유니온 코인 <strong>{unionCoins.toLocaleString()}</strong>
                  </div>
                  <button
                    type="button"
                    disabled={!onClaimUnionRaidCoins || pendingRaid <= 0}
                    onClick={() => {
                      if (!onClaimUnionRaidCoins) return;
                      setFamilyFeedback(onClaimUnionRaidCoins().message);
                    }}
                    className={`px-2.5 py-1 rounded border text-[11px] font-bold transition-colors ${
                      pendingRaid > 0 && onClaimUnionRaidCoins
                        ? 'bg-[#213B27] border-[#54B974] text-[#86EFAC] hover:bg-[#294B31] cursor-pointer'
                        : 'bg-[#17120D] border-[#3B2E21] text-[#7D6C58] cursor-not-allowed'
                    }`}
                  >
                    코인 정산 (+{pendingRaid})
                  </button>
                  {unionEval.nextRank && (
                    <button
                      type="button"
                      disabled={!onPromoteUnionRank || unionCoins < unionEval.nextRank.promoteCoinCost}
                      onClick={() => {
                        if (!onPromoteUnionRank) return;
                        setFamilyFeedback(onPromoteUnionRank().message);
                      }}
                      className={`px-2.5 py-1 rounded border text-[11px] font-bold transition-colors ${
                        unionCoins >= unionEval.nextRank.promoteCoinCost && onPromoteUnionRank
                          ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] border-[#F5D689] text-[#17110A] cursor-pointer shadow'
                          : 'bg-[#1A140F] border-[#4B392A] text-[#A2937E] cursor-not-allowed'
                      }`}
                    >
                      승급 ({unionEval.nextRank.title} · {unionEval.nextRank.promoteCoinCost}코인)
                    </button>
                  )}
                </div>
              </div>

              {/* Aggregated Union Bonuses Bar */}
              <div className="grid grid-cols-2 @sm:grid-cols-4 @2xl:grid-cols-6 gap-1.5 text-[11px] font-mono-num">
                <div className="px-2.5 py-1.5 rounded bg-[#130E0A] border border-[#3E2F21]">
                  공·책·방·병력{' '}
                  <strong className="text-[#F5D689]">
                    +{unionEval.bonuses.atkPct}%/{unionEval.bonuses.magPct}%/{unionEval.bonuses.defPct}%/{unionEval.bonuses.hpPct}%
                  </strong>
                </div>
                <div className="px-2.5 py-1.5 rounded bg-[#130E0A] border border-[#3E2F21]">
                  치명·치피{' '}
                  <strong className="text-[#FB7185]">
                    +{unionEval.bonuses.critRatePct}% / +{unionEval.bonuses.critDmgPct}%
                  </strong>
                </div>
                <div className="px-2.5 py-1.5 rounded bg-[#130E0A] border border-[#3E2F21]">
                  방무·보공{' '}
                  <strong className="text-[#FB923C]">
                    +{unionEval.bonuses.defPiercePct ?? 0}% / +{unionEval.bonuses.bossDmgPct ?? 0}%
                  </strong>
                </div>
                <div className="px-2.5 py-1.5 rounded bg-[#130E0A] border border-[#3E2F21]">
                  회피·마방{' '}
                  <strong className="text-[#38BDF8]">
                    +{unionEval.bonuses.evadePct}% / +{unionEval.bonuses.magDef}
                  </strong>
                </div>
                <div className="px-2.5 py-1.5 rounded bg-[#130E0A] border border-[#3E2F21]">
                  피해감소 <strong className="text-[#34D399]">+{unionEval.bonuses.dmgReductionPct}%</strong>
                </div>
                <div className="px-2.5 py-1.5 rounded bg-[#130E0A] border border-[#3E2F21]">
                  은화·경험치{' '}
                  <strong className="text-[#FACC15]">
                    +{unionEval.bonuses.goldBonusPct}% / +{unionEval.bonuses.expBonusPct ?? 0}%
                  </strong>
                </div>
              </div>

              {/* Union Sub-Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 border-b border-[#4B392A] pb-2">
                {[
                  { id: 'BOARD', label: '점령전 보드 (10×12)', icon: Layers },
                  { id: 'ARTIFACT', label: `아티팩트 Lv.${unionEval.artifactEval.level}`, icon: Sparkles },
                  { id: 'CHAMPION', label: `유니온 챔피언 (${unionEval.currentRank.championSlots}/6)`, icon: Crown },
                  { id: 'SHOP', label: '유니온 코인 상점', icon: ShoppingBag },
                  { id: 'LINEAGE', label: '가문 · 2세 육성', icon: Users },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = unionSubTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setUnionSubTab(tab.id as typeof unionSubTab)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#3A2B18] border-[#F5D689] text-[#FFF3D6]'
                          : 'bg-[#140F0B] border-[#3F3122] text-[#B8A68B] hover:text-[#FFF3D6]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* SUB-TAB 1: 10x12 CONQUEST GRID BOARD */}
              {unionSubTab === 'BOARD' && (
                <div className="space-y-3">
                  {/* Preset + Auto-Fill + Inner Quadrant Swap + Rotation Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#130E0A] border border-[#3E2F21]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {presetIds.map((pid, idx) => {
                        const preset = liveChronicle.presets?.[pid];
                        const active = (liveChronicle.activePresetId ?? 'preset_1') === pid;
                        return (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => {
                              if (!onSwitchUnionPreset) return;
                              setFamilyFeedback(onSwitchUnionPreset(pid).message);
                            }}
                            className={`px-2.5 py-1 rounded border text-[11px] font-bold cursor-pointer ${
                              active
                                ? 'bg-[#382917] border-[#F5D689] text-[#F5D689]'
                                : 'bg-[#1B150E] border-[#3F3122] text-[#B8A68B] hover:text-white'
                            }`}
                          >
                            프리셋 {idx + 1} ({preset?.placements.length ?? 0})
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        disabled={!onAutoFillUnionGrid}
                        onClick={() => {
                          if (!onAutoFillUnionGrid) return;
                          setFamilyFeedback(onAutoFillUnionGrid().message);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#213B27] border border-[#54B974] text-[11px] font-bold text-[#86EFAC] hover:bg-[#294B31] cursor-pointer"
                      >
                        <Wand2 className="w-3 h-3" />
                        원클릭 자동 배치
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-[#C5B49C]">내부 구역 교체:</span>
                      {activePreset.innerOrder.map((statId, qIdx) => {
                        const meta = UNION_ZONE_META[statId];
                        const isSwapPick = swapQuadrantIdx === qIdx;
                        return (
                          <button
                            key={`${qIdx}-${statId}`}
                            type="button"
                            onClick={() => {
                              if (swapQuadrantIdx === null) {
                                setSwapQuadrantIdx(qIdx);
                                return;
                              }
                              if (swapQuadrantIdx === qIdx) {
                                setSwapQuadrantIdx(null);
                                return;
                              }
                              if (onSwapUnionInnerSectors) {
                                setFamilyFeedback(onSwapUnionInnerSectors(swapQuadrantIdx, qIdx).message);
                              }
                              setSwapQuadrantIdx(null);
                            }}
                            className={`px-2 py-0.5 rounded border text-[10.5px] font-bold cursor-pointer ${
                              isSwapPick
                                ? 'bg-[#3D2D1B] border-[#F5D689] text-[#F5D689]'
                                : 'bg-[#1B150E] border-[#4B392A] text-[#DFCAA2]'
                            }`}
                            title="클릭 후 다른 내부 구역을 클릭하면 위치가 교체됩니다"
                          >
                            {meta.shortLabel}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => setUnionBlockRotation((prev) => ((prev + 1) % 4) as 0 | 1 | 2 | 3)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1E293B] border border-[#60A5FA]/60 text-[10.5px] font-bold text-[#BAE0FF] cursor-pointer"
                      >
                        <RotateCw className="w-3 h-3" />
                        회전 {unionBlockRotation * 90}°
                      </button>
                    </div>
                  </div>

                  {/* Interactive 10x12 Grid + Raider Roster */}
                  <div className="grid grid-cols-1 @xl:grid-cols-12 gap-3">
                    <div className="@xl:col-span-7 space-y-2">
                      {selectedMemberInfo && (
                        <div className="px-2.5 py-1.5 rounded bg-[#1E2430] border border-[#60A5FA]/60 text-[11px] text-[#DCEBFF] flex items-center justify-between gap-2">
                          <span>
                            선택됨: <strong>[{selectedMemberInfo.grade}] {selectedMemberInfo.name}</strong> ({selectedMemberInfo.shape.length}칸 · 보드 빈 칸 클릭 시 배치)
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedUnionMemberId(null)}
                            className="text-[10.5px] px-1.5 py-0.5 rounded bg-[#131822] border border-[#475569] cursor-pointer"
                          >
                            선택 해제
                          </button>
                        </div>
                      )}

                      <div
                        className="p-2 rounded-lg bg-[#0F0B08] border border-[#4B392A]"
                        onMouseLeave={() => setHoveredGridCell(null)}
                      >
                        <div className="grid grid-cols-12 gap-0.5">
                          {Array.from({ length: UNION_GRID_ROWS }).map((_, r) =>
                            Array.from({ length: UNION_GRID_COLS }).map((__, c) => {
                              const zone = getGridZoneAtCell(r, c, activePreset.innerOrder);
                              const meta = UNION_ZONE_META[zone];
                              const unlocked = isGridZoneUnlocked(
                                zone,
                                unionEval.currentRank.unlockedOuterTier
                              );
                              const occupant = cellOccupantMap.get(`${r},${c}`);
                              const isPreview = previewCellSet.has(`${r},${c}`);
                              const isInner = r >= 2 && r <= 7 && c >= 3 && c <= 8;

                              return (
                                <button
                                  key={`${r}-${c}`}
                                  type="button"
                                  onMouseEnter={() => setHoveredGridCell([r, c])}
                                  onClick={() => {
                                    if (selectedUnionMemberId && onPlaceUnionMemberOnGrid) {
                                      const res = onPlaceUnionMemberOnGrid(
                                        selectedUnionMemberId,
                                        r,
                                        c,
                                        unionBlockRotation
                                      );
                                      setFamilyFeedback(res.message);
                                      if (res.ok) setSelectedUnionMemberId(null);
                                      return;
                                    }
                                    if (occupant && onRemoveUnionGridMember) {
                                      setFamilyFeedback(onRemoveUnionGridMember(occupant.memberId).message);
                                    }
                                  }}
                                  title={`${meta.name} (${meta.perCellLabel})${occupant ? ` · 배치됨: ${occupant.name} (클릭 시 해제)` : unlocked ? '' : ' · 미개방'}`}
                                  className={`aspect-square rounded-[2px] border text-[8.5px] font-bold flex items-center justify-center transition-all cursor-pointer select-none ${
                                    isInner ? 'ring-1 ring-inset ring-white/10' : ''
                                  } ${
                                    !unlocked
                                      ? 'opacity-35 bg-[#120E0B] border-[#2A2017]'
                                      : occupant
                                      ? 'text-[#0E0A07] border-white/50 shadow-sm'
                                      : isPreview
                                      ? previewCheck?.ok
                                        ? 'bg-[#22C55E]/60 border-[#86EFAC]'
                                        : 'bg-[#EF4444]/60 border-[#FCA5A5]'
                                      : 'hover:brightness-125 border-[#3A2D21]'
                                  }`}
                                  style={
                                    occupant
                                      ? { backgroundColor: occupant.color }
                                      : unlocked && !isPreview
                                      ? { backgroundColor: `${meta.accentColor}1E` }
                                      : undefined
                                  }
                                >
                                  {occupant ? occupant.name.slice(0, 1) : !unlocked ? '·' : ''}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* Zone Occupancy Chips */}
                      <div className="grid grid-cols-3 @sm:grid-cols-4 gap-1.5">
                        {ALL_ZONE_IDS.map((zid) => {
                          const meta = UNION_ZONE_META[zid];
                          const count = unionEval.zoneCellCounts[zid] ?? 0;
                          const unlocked = isGridZoneUnlocked(zid, unionEval.currentRank.unlockedOuterTier);
                          return (
                            <div
                              key={zid}
                              className={`px-2 py-1 rounded border text-[10px] flex items-center justify-between gap-1 ${
                                unlocked
                                  ? 'bg-[#140F0B] border-[#3F3122]'
                                  : 'bg-[#100C09] border-[#292018] opacity-55'
                              }`}
                            >
                              <span className="font-bold truncate" style={{ color: meta.accentColor }}>
                                {meta.shortLabel}
                              </span>
                              <span className="font-mono-num text-[#DFCAA2]">
                                {unlocked ? `${count}칸` : '잠금'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Raider Roster & Card Passives */}
                    <div className="@xl:col-span-5 rounded-lg bg-[#130E0A] border border-[#4B392A] p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-extrabold text-[#F5D689]">공격대원 · 블록 & 카드 효과</div>
                          <div className="text-[10.5px] text-[#B8A68B]">
                            대원 선택 후 10×12 보드에 직접 배치하거나 자동 배치를 사용하세요.
                          </div>
                        </div>
                        <span className="text-[10.5px] font-mono-num text-[#F5D689] shrink-0">
                          {unionEval.totalAssignedCount}/{unionEval.maxBoardSlots}
                        </span>
                      </div>

                      <div className="relative">
                        <Search className="w-3 h-3 text-[#A8947A] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={familyMemberSearch}
                          onChange={(e) => setFamilyMemberSearch(e.target.value)}
                          placeholder="장수·2세·등급(SSS)·효과 검색..."
                          className="w-full pl-6 pr-6 py-1 rounded bg-[#18120C] border border-[#443325] text-[11px] text-[#FFF3D6] placeholder:text-[#7D6C58] outline-none focus:border-[#D4A853]"
                        />
                        {familyMemberSearch && (
                          <button
                            type="button"
                            onClick={() => setFamilyMemberSearch('')}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#A8947A] hover:text-white cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      <div className="max-h-[320px] overflow-y-auto space-y-1.5 pr-1">
                        {filteredMembers.map((info) => {
                          const isPlaced = placedMemberMap.has(info.memberId);
                          const isSelected = selectedUnionMemberId === info.memberId;
                          const gradeColor = UNION_RAIDER_GRADE_COLORS[info.grade];
                          const rotShape = rotateBlockCells(info.shape, isSelected ? unionBlockRotation : 0);
                          const maxR = Math.max(...rotShape.map(([r]) => r), 0);
                          const maxC = Math.max(...rotShape.map(([, c]) => c), 0);
                          const cellSet = new Set(rotShape.map(([r, c]) => `${r},${c}`));

                          return (
                            <div
                              key={info.memberId}
                              className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded border text-xs transition-colors ${
                                isSelected
                                  ? 'bg-[#2B2014] border-[#F5D689]'
                                  : isPlaced
                                  ? 'bg-[#19231B] border-[#4CA97E]/60'
                                  : 'bg-[#17120D] border-[#3B2E21]'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {/* Mini Tetromino Preview */}
                                <div className="w-7 h-7 rounded bg-[#0E0A07] border border-[#3E3022] flex items-center justify-center shrink-0">
                                  <div
                                    className="grid gap-[1px]"
                                    style={{ gridTemplateColumns: `repeat(${maxC + 1}, 5px)` }}
                                  >
                                    {Array.from({ length: maxR + 1 }).map((_, r) =>
                                      Array.from({ length: maxC + 1 }).map((__, c) => (
                                        <span
                                          key={`${r}-${c}`}
                                          className="w-[5px] h-[5px] rounded-[1px]"
                                          style={{
                                            backgroundColor: cellSet.has(`${r},${c}`)
                                              ? gradeColor
                                              : 'transparent',
                                          }}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>

                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className="px-1 rounded text-[9.5px] font-black text-[#0F0B08]"
                                      style={{ backgroundColor: gradeColor }}
                                    >
                                      {info.grade}
                                    </span>
                                    <span className="font-bold text-[#F3E7D2] truncate">
                                      {info.isChild ? `[2세] ${info.name}` : info.name}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-[#B8A68B] truncate">{info.cardEffectLabel}</div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedUnionMemberId((prev) =>
                                      prev === info.memberId ? null : info.memberId
                                    )
                                  }
                                  className={`px-2 py-0.5 rounded border text-[10.5px] font-bold cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#D4A853] border-[#F5D689] text-[#140E08]'
                                      : 'bg-[#243242] border-[#60A5FA]/60 text-[#BAE0FF]'
                                  }`}
                                >
                                  {isSelected ? '배치중' : isPlaced ? '이동' : '배치'}
                                </button>
                                {isPlaced && (
                                  <button
                                    type="button"
                                    disabled={!onRemoveUnionGridMember}
                                    onClick={() => {
                                      if (!onRemoveUnionGridMember) return;
                                      setFamilyFeedback(onRemoveUnionGridMember(info.memberId).message);
                                    }}
                                    className="px-1.5 py-0.5 rounded bg-[#3A1E1B] border border-[#E05A47]/60 text-[10.5px] font-bold text-[#FFB4A8] cursor-pointer"
                                  >
                                    해제
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: UNION ARTIFACT */}
              {unionSubTab === 'ARTIFACT' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-[#130E0A] border border-[#4B392A] flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-black text-[#F5D689]">
                        유니온 아티팩트 Lv.{unionEval.artifactEval.level}
                      </div>
                      <div className="text-[11px] text-[#C5B49C]">
                        사방신 수정 4종을 유니온 코인으로 성장시켜 공/책·치피·방무·보공 등 핵심 전력을 누적 획득합니다.
                      </div>
                    </div>
                    <div className="text-xs font-mono-num text-[#93C5FD]">
                      아티팩트 EXP {unionEval.artifactEval.exp} / {unionEval.artifactEval.nextLevelExp}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                    {unionEval.artifactEval.crystals.map((crys) => {
                      const cost = getArtifactCrystalUpgradeCost(crys.level);
                      return (
                        <div
                          key={crys.id}
                          className="p-3 rounded-xl bg-[#140F0B] border border-[#5B4532] space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-[#F7E6C4]">{crys.name}</span>
                            <span className="px-2 py-0.5 rounded bg-[#1E293B] border border-[#60A5FA]/60 text-[11px] font-mono-num font-bold text-[#93C5FD]">
                              Lv.{crys.level} / 5
                            </span>
                          </div>
                          <div className="space-y-1">
                            {crys.stats.map((st) => {
                              const def = UNION_ARTIFACT_STAT_DEFS[st];
                              return (
                                <div
                                  key={st}
                                  className="px-2 py-1 rounded bg-[#1B150E] border border-[#3E2F21] text-[11px] flex items-center justify-between"
                                >
                                  <span className="text-[#DFCAA2]">{def.label}</span>
                                  <span className="font-mono-num text-[#86EFAC]">{def.perPointLabel}</span>
                                </div>
                              );
                            })}
                          </div>
                          <button
                            type="button"
                            disabled={!onUpgradeUnionArtifactCrystal || cost === null || unionCoins < cost}
                            onClick={() => {
                              if (!onUpgradeUnionArtifactCrystal) return;
                              setFamilyFeedback(onUpgradeUnionArtifactCrystal(crys.id).message);
                            }}
                            className={`w-full py-1.5 rounded text-xs font-bold ${
                              cost === null
                                ? 'bg-[#193324] border border-[#4CA97E] text-[#86EFAC] cursor-default'
                                : unionCoins >= cost && onUpgradeUnionArtifactCrystal
                                ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer shadow'
                                : 'bg-[#17120D] border border-[#3B2E21] text-[#7D6C58] cursor-not-allowed'
                            }`}
                          >
                            {cost === null ? '수정 최고 단계 (Lv.5)' : `수정 강화 (유니온 코인 ${cost})`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: UNION CHAMPIONS */}
              {unionSubTab === 'CHAMPION' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-[#130E0A] border border-[#4B392A] flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-black text-[#F5D689]">
                        유니온 챔피언 & 휘장 (개방 {unionEval.currentRank.championSlots}/6 슬롯)
                      </div>
                      <div className="text-[11px] text-[#C5B49C]">
                        정예 장수를 챔피언으로 임명하고 챔피언 휘장을 강화하면 전군 보공·방무·치피가 대폭 상승합니다.
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 @md:grid-cols-2 @xl:grid-cols-3 gap-3">
                    {unionEval.championEval.slots.map((slot) => {
                      const badgeCost = getChampionBadgeUpgradeCost(slot.badgeLevel);
                      const gradeColor = slot.grade ? UNION_RAIDER_GRADE_COLORS[slot.grade] : '#64748B';
                      return (
                        <div
                          key={slot.slotIndex}
                          className={`p-3 rounded-xl border space-y-2.5 ${
                            slot.unlocked
                              ? 'bg-[#15110C] border-[#6E5333]'
                              : 'bg-[#100D0A] border-[#2E241A] opacity-65'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-[#F5D689]">
                              챔피언 슬롯 #{slot.slotIndex + 1}
                            </span>
                            {slot.grade ? (
                              <span
                                className="px-2 py-0.5 rounded text-[10.5px] font-black text-[#0F0B08]"
                                style={{ backgroundColor: gradeColor }}
                              >
                                {slot.grade} · 휘장 Lv.{slot.badgeLevel}
                              </span>
                            ) : (
                              <span className="text-[10.5px] text-[#9D8B72]">
                                {slot.unlocked ? '미지정' : '잠금'}
                              </span>
                            )}
                          </div>

                          {slot.unlocked ? (
                            <>
                              <select
                                value={slot.heroId ?? ''}
                                disabled={!onAssignUnionChampion}
                                onChange={(e) => {
                                  if (!onAssignUnionChampion) return;
                                  setFamilyFeedback(
                                    onAssignUnionChampion(slot.slotIndex, e.target.value || null).message
                                  );
                                }}
                                className="w-full px-2 py-1.5 rounded bg-[#1B150E] border border-[#4B392A] text-xs text-[#FFF3D6] outline-none focus:border-[#D4A853]"
                              >
                                <option value="">-- 챔피언 장수 선택 --</option>
                                {recruitedIds.map((hid) => {
                                  const tpl = HERO_TEMPLATES[hid];
                                  const h = roster[hid];
                                  if (!tpl || !h) return null;
                                  return (
                                    <option key={hid} value={hid}>
                                      {tpl.name} (Lv.{h.level})
                                    </option>
                                  );
                                })}
                              </select>
                              <div className="text-[11px] text-[#DFCAA2]">{slot.insigniaLabel}</div>
                              <button
                                type="button"
                                disabled={
                                  !onUpgradeUnionChampionBadge ||
                                  !slot.heroId ||
                                  badgeCost === null ||
                                  unionCoins < badgeCost
                                }
                                onClick={() => {
                                  if (!onUpgradeUnionChampionBadge) return;
                                  setFamilyFeedback(onUpgradeUnionChampionBadge(slot.slotIndex).message);
                                }}
                                className={`w-full py-1.5 rounded text-xs font-bold ${
                                  badgeCost === null
                                    ? 'bg-[#193324] border border-[#4CA97E] text-[#86EFAC] cursor-default'
                                    : slot.heroId && unionCoins >= badgeCost && onUpgradeUnionChampionBadge
                                    ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer shadow'
                                    : 'bg-[#17120D] border border-[#3B2E21] text-[#7D6C58] cursor-not-allowed'
                                }`}
                              >
                                {badgeCost === null
                                  ? '최고 휘장 단계 (Lv.5)'
                                  : `휘장 강화 Lv.${slot.badgeLevel}→${slot.badgeLevel + 1} (${badgeCost}코인)`}
                              </button>
                            </>
                          ) : (
                            <div className="text-[11px] text-[#9D8B72] py-3">
                              유니온 등급 승급 시 개방됩니다.
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SUB-TAB 4: UNION COIN SHOP */}
              {unionSubTab === 'SHOP' && (
                <div className="grid grid-cols-1 @md:grid-cols-2 @xl:grid-cols-3 gap-3">
                  {UNION_COIN_SHOP_ITEMS.map((item) => {
                    const boughtCount = liveChronicle.unionShopPurchases?.[item.id] ?? 0;
                    const canBuy = unionCoins >= item.coinCost && Boolean(onBuyUnionShopItem);
                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-[#140F0B] border border-[#5B4532] flex flex-col justify-between gap-2.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-[#F7E6C4]">{item.name}</span>
                            <span className="text-[10.5px] font-mono-num text-[#B8A68B]">
                              누적 {boughtCount}회
                            </span>
                          </div>
                          <p className="text-[11px] text-[#DFCAA2] mt-1">{item.subtitle}</p>
                        </div>
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => {
                            if (!onBuyUnionShopItem) return;
                            setFamilyFeedback(onBuyUnionShopItem(item.id).message);
                          }}
                          className={`w-full py-1.5 rounded text-xs font-bold ${
                            canBuy
                              ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer shadow'
                              : 'bg-[#17120D] border border-[#3B2E21] text-[#7D6C58] cursor-not-allowed'
                          }`}
                        >
                          교환하기 ({item.coinCost} 유니온 코인)
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SUB-TAB 5: 1ST-GEN LINEAGE & 2ND-GEN CHILD RAISING */}
              {unionSubTab === 'LINEAGE' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4E3B29] pb-2">
                    <div>
                      <h2 className="text-sm @2xl:text-base font-bold text-[#F7E6C4]">
                        가문 연대기 · 2세 아이 육성 (1세대 필수 육성 조건)
                      </h2>
                      <p className="text-[11px] text-[#C5B49C] mt-0.5">
                        각 가문의 1세대 부모 장수를 지정 레벨·등급·친화도까지 성장시켜야만 2세 후계를 해금하고 유니온 전력을 키울 수 있습니다.
                      </p>
                    </div>
                    <span className="text-[11px] font-mono-num text-[#DFCAA2]">
                      은화 {gold.toLocaleString()} · 수련석 {stones} · 위명 {fameAmt}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 @lg:grid-cols-2 gap-3">
                    {FAMILY_LINEAGES.map((lin) => {
                      const req = checkLineageFirstGenRequirements(lin, { roster });
                      const child = liveChronicle.children?.[lin.id];
                      const portraitTpl = HERO_TEMPLATES[lin.portraitHeroId];
                      const inherited = computeChildInheritedStats(
                        lin,
                        { roster },
                        child?.level ?? 1,
                        child?.stage ?? 0
                      );
                      const trainGoldCost = 250 + (child?.level ?? 1) * 60;
                      const trainStoneCost = 2 + Math.floor((child?.level ?? 1) / 4);

                      return (
                        <div
                          key={lin.id}
                          className={`p-3 rounded-xl border space-y-2.5 ${
                            child?.unlocked
                              ? 'bg-[#1D241C] border-[#54B974]/60'
                              : req.metAll
                              ? 'bg-[#261D13] border-[#E5BC66]'
                              : 'bg-[#15110C] border-[#3F3122]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              {portraitTpl && (
                                <HeroPortrait
                                  src={resolveHeroPortraitUrl(roster[portraitTpl.id] ?? portraitTpl.id, {
                                    inventory: saveSnapshot?.inventory,
                                    specialRegiments: saveSnapshot?.specialRegiments,
                                    fallbackUrl: portraitTpl.portraitUrl,
                                  })}
                                  name={lin.childDefaultName}
                                  element={portraitTpl.element}
                                  size="sm"
                                  title={`${portraitTpl.name} 상세 보기`}
                                  onClick={() => inspectHero(portraitTpl.id)}
                                />
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-black text-[#F7E6C4] truncate">
                                  [{lin.hanja}] {lin.houseName}
                                </div>
                                <div className="text-xs font-bold text-[#E5BC66] mt-0.5">
                                  후계: {child?.name ?? lin.childDefaultName} · {lin.specialtyLabel}
                                </div>
                                <div className="text-[10.5px] text-[#B8A68B] mt-0.5">{lin.unionBonusNote}</div>
                              </div>
                            </div>

                            {child?.unlocked ? (
                              <div className="flex flex-col items-end gap-1 shrink-0">
                                <span className="px-2 py-0.5 rounded bg-[#183524] border border-[#4CA97E] text-[10.5px] font-mono-num font-bold text-[#86EFAC] whitespace-nowrap">
                                  Lv.{child.level} · {CHILD_STAGE_NAMES[child.stage]}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-[#152033] border border-[#4F94D4]/60 text-[10.5px] font-bold text-[#93C5FD] whitespace-nowrap">
                                  태학 {TAEHAK_CURRICULA[child.curriculumId ?? 'MARTIAL_DRILL']?.name ?? '무예 실전반'} · {child.scholarRank ?? 0}품
                                </span>
                              </div>
                            ) : req.metAll ? (
                              <span className="px-2 py-0.5 rounded bg-[#3A2B14] border border-[#E5BC66] text-[10.5px] font-bold text-[#F5D689] whitespace-nowrap shrink-0">
                                해금 가능
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1F1914] border border-[#4D3D2D] text-[10.5px] font-bold text-[#A6957E] whitespace-nowrap shrink-0">
                                <Lock className="w-3 h-3" />
                                1세대 조건 필요
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5">
                            {req.checks.map((chk) => (
                              <button
                                key={chk.heroId}
                                type="button"
                                onClick={() => inspectHero(chk.heroId)}
                                className={`px-2 py-1.5 rounded border text-[10.5px] flex items-center justify-between gap-1 text-left cursor-pointer hover:border-[#D4A853] transition-colors ${
                                  chk.passed
                                    ? 'bg-[#15251B] border-[#3F8E62] text-[#86EFAC]'
                                    : 'bg-[#14100B] border-[#3A2D20] text-[#CBB89A]'
                                }`}
                              >
                                <span className="font-bold truncate flex items-center gap-1">
                                  {chk.passed && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                                  {chk.heroName}
                                </span>
                                <span className="font-mono-num shrink-0">
                                  {!chk.owned
                                    ? '미등용'
                                    : `Lv.${chk.level}/${lin.requiredParentLevel} · ${getPromotionLabel(
                                        chk.tier
                                      )} · 호감 ${chk.affection}/${lin.requiredAffection}`}
                                </span>
                              </button>
                            ))}
                          </div>

                          {child?.unlocked ? (
                            <div className="pt-2 border-t border-[#3E3022] flex flex-wrap items-center justify-between gap-2">
                              <div className="text-[11px] font-mono-num text-[#DFCAA2]">
                                계승 스탯: 무 {inherited.str} · 지 {inherited.int} · 통 {inherited.ldr} · 민{' '}
                                {inherited.agi}
                              </div>
                              <button
                                type="button"
                                disabled={
                                  !onTrainFamilyChild ||
                                  child.level >= 30 ||
                                  gold < trainGoldCost ||
                                  stones < trainStoneCost
                                }
                                onClick={() => {
                                  if (!onTrainFamilyChild) return;
                                  setFamilyFeedback(onTrainFamilyChild(lin.id).message);
                                }}
                                className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap shrink-0 ${
                                  child.level >= 30
                                    ? 'bg-[#193324] border border-[#4CA97E] text-[#86EFAC] cursor-default'
                                    : gold >= trainGoldCost && stones >= trainStoneCost && onTrainFamilyChild
                                    ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer shadow'
                                    : 'bg-[#17120D] border border-[#3B2E21] text-[#7D6C58] cursor-not-allowed'
                                }`}
                              >
                                {child.level >= 30
                                  ? '성인 전승 완성 (Lv.30)'
                                  : `아이 훈육 +1Lv (은화 ${trainGoldCost} · 수련석 ${trainStoneCost})`}
                              </button>
                            </div>
                          ) : (
                            <div className="pt-2 border-t border-[#3E3022] flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10.5px] text-[#9E8E78]">
                                필수: Lv.{lin.requiredParentLevel} · {getPromotionLabel(lin.requiredParentTier)} 이상 · 친화{' '}
                                {lin.requiredAffection}
                              </span>
                              <button
                                type="button"
                                disabled={!req.metAll || !onUnlockFamilyChild || gold < 500}
                                onClick={() => {
                                  if (!onUnlockFamilyChild) return;
                                  setFamilyFeedback(onUnlockFamilyChild(lin.id).message);
                                }}
                                className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap shrink-0 ${
                                  req.metAll && gold >= 500 && onUnlockFamilyChild
                                    ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer shadow'
                                    : 'bg-[#17120D] border border-[#3B2E21] text-[#7D6C58] cursor-not-allowed'
                                }`}
                              >
                                2세 해금 (은화 500)
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {subTab === 'DIPLOMACY' && (() => {
        const remainingNegotiations = Math.max(
          0,
          liveDiplomacy.maxDailyActions - liveDiplomacy.dailyActionsUsed
        );
        return (
          <div data-testid="interaction-diplomacy-panel" className="space-y-4">
            {/* Active Diplomacy & Treaty Overview */}
            <div className="rounded-xl bg-[#1C140E] border-2 border-[#7E613B] p-4 shadow-lg space-y-3">
              <div className="relative overflow-hidden rounded-lg border border-[#5B4532] bg-[#16100B] p-3 flex flex-wrap items-center justify-between gap-2">
                <SmartImg
                  src={BACKDROP_IMPERIAL_SCROLL}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#16100B]/92 via-[#1E150E]/82 to-[#16100B]/92" />
                <div className="relative z-10 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#140F0A]/90 border border-[#D4A853]/70 flex items-center justify-center font-display text-sm font-black text-[#F5D689] shrink-0">
                    盟
                  </div>
                  <div>
                    <h2 className="text-sm @2xl:text-base font-extrabold text-[#F7E6C4] flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#E5BC66]" />
                      <span>주변 세력 일일 외교 협상 · 동맹 조약</span>
                    </h2>
                    <p className="text-[11px] text-[#C8B598] mt-0.5">
                      매일 주변 세력과 외교 협상을 진행해 우호도를 쌓고, 불가침 · 교역 협정 · 군사 동맹 조약을 체결하세요.
                    </p>
                  </div>
                </div>
                <div className="relative z-10 flex flex-wrap items-center gap-2 text-xs font-mono-num">
                  <span className="px-2.5 py-1 rounded bg-[#140F0B]/90 border border-[#6E5333] text-[#F5D689]">
                    남은 일일 협상 <strong>{remainingNegotiations}/{liveDiplomacy.maxDailyActions}회</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded bg-[#140F0B]/90 border border-[#5B4532] text-[#E6CE9E]">
                    은화 <strong>{gold.toLocaleString()}</strong> · 군량 <strong>{food.toLocaleString()}</strong> · 위명 <strong>{fame.toLocaleString()}</strong>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-[#140F0B] border border-[#4D3B28] p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[#DFC8AA] font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#75D488]" />
                    <span>체결 조약 전투 가호 ({diplomacyBonuses.activeTreatiesCount}개)</span>
                  </div>
                  <div className="font-mono-num text-[#86EFAC] flex flex-wrap gap-2.5">
                    <span>공격 +{diplomacyBonuses.atkPct}%</span>
                    <span>방어 +{diplomacyBonuses.defPct}%</span>
                    <span>책략 +{diplomacyBonuses.magPct}%</span>
                    <span>개전 SP +{diplomacyBonuses.startSp}</span>
                  </div>
                </div>
                <div className="rounded-lg bg-[#140F0B] border border-[#4D3B28] p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[#DFC8AA] font-bold flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-[#F5C469]" />
                    <span>일일 교역·조공 정산 (다음 날 수령)</span>
                  </div>
                  <div className="font-mono-num text-[#F5D689] flex flex-wrap gap-2.5">
                    <span>은화 +{diplomacyBonuses.dailyGold}</span>
                    <span>군량 +{diplomacyBonuses.dailyFood}</span>
                    <span>목재 +{diplomacyBonuses.dailyWood}</span>
                  </div>
                </div>
              </div>

              {diplomacyFeedback && (
                <div
                  data-testid="diplomacy-feedback"
                  className="rounded-lg bg-[#241D12] border border-[#D4A853]/70 px-3 py-2 text-xs text-[#F7E6C4]"
                >
                  {diplomacyFeedback}
                </div>
              )}
            </div>

            {/* 6 Surrounding Faction Cards */}
            <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3.5">
              {DIPLOMACY_FACTIONS.map((fDef) => {
                const fState = liveDiplomacy.factions[fDef.id];
                const activeTreatyDef =
                  fState && fState.treaty !== 'NONE'
                    ? DIPLOMACY_TREATY_DEFS.find((t) => t.id === fState.treaty)
                    : null;
                const rel = fState?.relation ?? 42;
                const relColor =
                  rel >= 80 ? '#4ADE80' : rel >= 60 ? '#60A5FA' : rel >= 40 ? '#F5C469' : '#F87171';
                const factionInitial = fDef.name.slice(0, 1);

                return (
                  <div
                    key={fDef.id}
                    data-testid={`diplomacy-faction-${fDef.id}`}
                    className="rounded-xl bg-gradient-to-b from-[#231A13] to-[#17110C] border-2 border-[#6B5133] overflow-hidden shadow-md flex flex-col"
                  >
                    <div
                      className="px-3.5 py-2.5 border-b border-black/45 flex items-center justify-between gap-2"
                      style={{
                        background: `linear-gradient(135deg, ${relColor}24 0%, #1B130D 100%)`,
                      }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-8 h-8 rounded-lg bg-[#140F0A] border flex items-center justify-center font-display text-sm font-black shrink-0"
                          style={{ borderColor: relColor, color: relColor }}
                        >
                          {factionInitial}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-extrabold text-[#FFF3D6] truncate">{fDef.name}</span>
                            <span className="text-[11px] font-bold text-[#E5BC66]">
                              {fDef.leaderName} · {fDef.regionLabel}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] text-[#DFC8AA]">우호도</div>
                        <div
                          className="text-sm font-black font-mono-num"
                          style={{ color: relColor }}
                        >
                          {rel}/100
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 space-y-3">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#CBB89A]">{fDef.description}</p>
                        <div className="text-[10.5px] text-[#9BE8BA] mt-1">
                          조공: {fDef.dailyTributeLabel} · 전투: {fDef.combatBonusLabel}
                        </div>
                      </div>

                    {/* Relation Meter */}
                    <div className="space-y-1">
                      <div className="h-2 rounded-full bg-[#120D09] border border-[#453424] overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{ width: `${rel}%`, backgroundColor: relColor }}
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="text-[#D4C3AA]">
                          현재 조약:{' '}
                          <strong className={activeTreatyDef ? 'text-[#6FE3A8]' : 'text-[#A0907A]'}>
                            {activeTreatyDef
                              ? `${activeTreatyDef.name} (${fState.treatyRemainingDays}일 남음)`
                              : '미체결'}
                          </strong>
                        </span>
                        <span
                          className={`font-bold ${
                            fState?.negotiatedToday ? 'text-[#9E8E78]' : 'text-[#F5C469]'
                          }`}
                        >
                          {fState?.negotiatedToday ? '금일 협상 완료' : '금일 협상 가능'}
                        </span>
                      </div>
                    </div>

                    {/* Daily Negotiation Actions */}
                    <div className="space-y-1.5 pt-2 border-t border-[#3E2F21]">
                      <div className="text-[11px] font-bold text-[#F5D689]">일일 외교 협상</div>
                      <div className="grid grid-cols-1 @sm:grid-cols-3 gap-1.5">
                        {DIPLOMACY_NEGOTIATION_ACTIONS.map((act) => {
                          const canAfford = gold >= act.goldCost && food >= act.foodCost;
                          const canAct =
                            Boolean(onDiplomacyNegotiate) &&
                            remainingNegotiations > 0 &&
                            !fState?.negotiatedToday &&
                            canAfford;
                          return (
                            <button
                              key={act.id}
                              type="button"
                              data-testid={`diplomacy-neg-${fDef.id}-${act.id}`}
                              disabled={!canAct}
                              onClick={() => {
                                if (!onDiplomacyNegotiate) return;
                                const res = onDiplomacyNegotiate(fDef.id, act.id);
                                setDiplomacyFeedback(res.message);
                              }}
                              title={act.description}
                              className={`min-h-[42px] px-2 py-1.5 rounded-lg border text-left transition-all flex flex-col justify-between ${
                                canAct
                                  ? 'bg-[#2C2117] hover:bg-[#3B2C1E] border-[#8F7043] text-[#FAF0DC] cursor-pointer'
                                  : 'bg-[#15100C] border-[#33271B] text-[#7D6C58] cursor-not-allowed'
                              }`}
                            >
                              <div className="text-[11px] font-bold flex items-center justify-between gap-1">
                                <span className="truncate">{act.name}</span>
                                <span className="text-[#86EFAC] font-mono-num shrink-0">+{act.relationGain}</span>
                              </div>
                              <div className="text-[10px] font-mono-num text-[#DFC48C]">
                                {act.goldCost > 0 ? `${act.goldCost}은` : '무료'}
                                {act.foodCost > 0 ? ` · 량${act.foodCost}` : ''}
                                {` · 위명+${act.fameGain}`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Treaty Signing / Breaking */}
                    <div className="space-y-1.5 pt-2 border-t border-[#3E2F21]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#93C5FD]">조약 체결 · 갱신</span>
                        {activeTreatyDef && onDiplomacyBreakTreaty && (
                          <button
                            type="button"
                            data-testid={`diplomacy-break-${fDef.id}`}
                            onClick={() => {
                              const res = onDiplomacyBreakTreaty(fDef.id);
                              setDiplomacyFeedback(res.message);
                            }}
                            className="px-2 py-0.5 rounded bg-[#3A1B18] hover:bg-[#522420] border border-[#B91C1C]/70 text-[10.5px] font-bold text-[#FCA5A5] cursor-pointer inline-flex items-center gap-1"
                          >
                            <AlertTriangle className="w-3 h-3" />
                            조약 파기
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 @sm:grid-cols-3 gap-1.5">
                        {DIPLOMACY_TREATY_DEFS.map((tDef) => {
                          const isSameTreaty = fState?.treaty === tDef.id;
                          const meetsRel = rel >= tDef.minRelation;
                          const canAfford = gold >= tDef.goldCost && fame >= tDef.fameCost;
                          const canSign = Boolean(onDiplomacySignTreaty) && meetsRel && canAfford;
                          return (
                            <button
                              key={tDef.id}
                              type="button"
                              data-testid={`diplomacy-treaty-${fDef.id}-${tDef.id}`}
                              disabled={!canSign}
                              onClick={() => {
                                if (!onDiplomacySignTreaty) return;
                                const res = onDiplomacySignTreaty(fDef.id, tDef.id);
                                setDiplomacyFeedback(res.message);
                              }}
                              title={tDef.summary}
                              className={`min-h-[44px] px-2 py-1.5 rounded-lg border text-left transition-all flex flex-col justify-between ${
                                isSameTreaty
                                  ? 'bg-[#183324] border-[#4ADE80] text-[#E7FFF0] cursor-pointer'
                                  : canSign
                                  ? 'bg-[#1D2534] hover:bg-[#273348] border-[#4F94D4]/70 text-[#E6F1FF] cursor-pointer'
                                  : 'bg-[#141118] border-[#332A3A] text-[#7D6E8A] cursor-not-allowed'
                              }`}
                            >
                              <div className="text-[11px] font-bold flex items-center justify-between gap-1">
                                <span className="truncate">{tDef.name}</span>
                                <span className="text-[10px] font-mono-num shrink-0">
                                  {tDef.durationDays}일
                                </span>
                              </div>
                              <div className="text-[10px] font-mono-num opacity-90">
                                우호{tDef.minRelation}+ · {tDef.goldCost}은
                                {tDef.fameCost > 0 ? ` · 위명${tDef.fameCost}` : ''}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Diplomacy Chronicle Logs */}
            {liveDiplomacy.logs.length > 0 && (
              <div className="rounded-xl bg-[#18120D] border border-[#5B4532] p-3.5 space-y-2">
                <div className="text-xs font-bold text-[#F5D689]">최근 외교 서신 · 조약 기록</div>
                <div className="space-y-1 max-h-44 overflow-y-auto pr-1 text-[11px]">
                  {liveDiplomacy.logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-baseline gap-2 px-2.5 py-1.5 rounded bg-[#120D09] border border-[#322619]"
                    >
                      <span className="font-mono-num font-bold text-[#D4A853] shrink-0">
                        제{log.day}일
                      </span>
                      <span
                        className={
                          log.tone === 'GOOD'
                            ? 'text-[#86EFAC]'
                            : log.tone === 'WARN'
                            ? 'text-[#FCA5A5]'
                            : 'text-[#DFD1BC]'
                        }
                      >
                        {log.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })()}
      </div>
    </div>
  );
};
