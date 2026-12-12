import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Flame,
  Hammer,
  HelpCircle,
  Package,
  Shield,
  Sparkles,
  Swords,
  Ticket,
  Users,
  Wheat,
  Wine,
  X,
} from 'lucide-react';
import { SmartImg } from './SmartImg';
import {
  CASTLE_BUILDINGS,
  CITADEL_AFFAIRS,
  CITADEL_POLICIES,
  CITADEL_RPG_INCIDENTS,
  CITADEL_WORKSHOP_MATERIALS,
  EXPEDITION_RATION_MODES,
  FORMATION_WEAPON_DEFS,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MASTER_TREASURE_MATERIALS,
  MASTER_TREASURE_SLOT_DEFS,
  MERCHANT_TRADE_OFFERS,
  MILITARY_BOOK_DROPS,
  ORB_CITADEL_CRAFT_COST,
  ORB_DEFS,
  ORB_GRADES,
  SKILLS,
  SUPPLY_ART,
  TAEHAK_CURRICULA,
  WEAPON_CRAFT_MATERIAL_IDS,
  WEAPON_CRAFT_MATERIALS,
} from '../data/gameData';
import { FAMILY_LINEAGES } from '../data/familyUnionData';
import {
  CITADEL_READINESS_STANCES,
  CITADEL_STRATAGEM_OPS,
  STRATEGY_TECH_DEFS,
} from '../data/strategyExpansionData';
import {
  BuildingId,
  CitadelAffairId,
  CitadelCivicActionId,
  CitadelDispatchMissionId,
  CitadelDispatchSlot,
  CitadelPolicyId,
  CitadelReadinessStanceId,
  CitadelStratagemOpId,
  CitadelWorkshopMaterialId,
  CommandSealState,
  ExpeditionRationMode,
  FamilyChronicleState,
  FormationWeaponId,
  HeroInstance,
  HorseInstance,
  HorseItemBag,
  HorseItemType,
  InventoryItem,
  ItemSlot,
  MasterTreasureInstance,
  MasterTreasureMaterialId,
  MasterTreasureSlotId,
  MilitaryBookGrade,
  MissionDef,
  OrbBag,
  OrbGrade,
  Rarity,
  SkillBookGrade,
  SpecialRegimentState,
  StrategicFlagState,
  TaehakCurriculumId,
  WarArtState,
  WeaponCraftMaterialId,
} from '../types/game';
import {
  CITADEL_DISPATCH_DEFS,
  getCitadelDispatchRewards,
  getTechUpgradeCost,
} from '../utils/progressionLogic';
import {
  HORSE_GRADE_META,
  HORSE_ITEM_DEFS,
  MAX_CITADEL_MASTER_FORGE_INVESTMENT,
  SKILL_FRAGMENTS_PER_RANDOM_BOOK,
  SKILL_FRAGMENT_NAME,
  evaluateCitadelMasterForge,
  getBuildingUpgradeCost,
  getCitadelAffairYields,
  getCitadelTotalLevel,
  getFormationWeaponUpgradeCost,
  getMasterTreasureCraftCost,
  getMasterTreasureEffectiveStats,
  getMasterTreasureEnhanceCost,
  getMaxStableCapacity,
  getSkillBookGradeLabel,
  normalizeOrbBag,
  parseSkillBookKey,
} from '../utils/combatMath';
import { ItemArt } from './ItemArt';
import { OrbArt } from './OrbArt';
import { getPortraitImgStyle } from './HeroPortrait';
import { useDetailInspect } from '../context/DetailInspectContext';

const MARKET_LIMIT_STORAGE_KEY = 'chiso_market_purchase_limits_v1';

interface MarketLimitRecord {
  day: number;
  counts: Record<string, number>;
}

function readMarketLimits(currentDay: number): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(MARKET_LIMIT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as MarketLimitRecord;
    if (!parsed || parsed.day !== currentDay) return {};
    return parsed.counts ?? {};
  } catch {
    return {};
  }
}

function saveMarketLimits(currentDay: number, counts: Record<string, number>) {
  try {
    window.localStorage.setItem(
      MARKET_LIMIT_STORAGE_KEY,
      JSON.stringify({ day: currentDay, counts })
    );
  } catch {
    // ignore storage failures
  }
}

const RARITY_BADGE: Record<Rarity, { label: string; color: string; bg: string; border: string; glow: string }> = {
  COMMON: { label: '일반', color: '#CBD5E1', bg: '#2A303C', border: '#7A8392', glow: '0 4px 12px rgba(0,0,0,0.35)' },
  RARE: { label: '희귀', color: '#93C5FD', bg: '#1E3A8A', border: '#3B82F6', glow: '0 4px 14px rgba(59,130,246,0.32)' },
  EPIC: { label: '영웅', color: '#E9D5FF', bg: '#581C87', border: '#A855F7', glow: '0 4px 16px rgba(168,85,247,0.36)' },
  LEGENDARY: { label: '전설', color: '#FEF08A', bg: '#92400E', border: '#F59E0B', glow: '0 4px 18px rgba(245,158,11,0.42)' },
  MYTHIC: { label: '신화', color: '#FECACA', bg: '#7F1D1D', border: '#EF4444', glow: '0 4px 20px rgba(239,68,68,0.48)' },
};

/* ============================================================================
 * 1. 군사 시장 모달 (IMG_8742 레퍼런스 기반)
 * ========================================================================== */
interface ChisoMarketModalProps {
  day: number;
  gold: number;
  fame: number;
  refinementStones: number;
  classManuals: number;
  giftWine: number;
  horseItems: HorseItemBag;
  buildings: Record<BuildingId, number>;
  onBuyItem?: (templateId: string) => void;
  onBuySupply?: (type: 'MANUAL' | 'WINE' | 'STONES') => void;
  onBuyHorseItem?: (type: HorseItemType) => void;
  onBuyHonorBundle?: (bundleId: string) => { ok: boolean; message: string };
  onExecuteMerchantTrade?: (offerId: string) => string;
  onOpenArmory?: () => void;
  onClose: () => void;
}

const HONOR_STORE_CARDS = [
  {
    id: 'honor_seals',
    name: '승급 인장 팩',
    qtyLabel: '3',
    cap: 10,
    capLabel: '주간 한정',
    cost: 120,
    img: SUPPLY_ART.jadeSeal,
    desc: '장수 승급 인장 ×3 즉시 지급',
  },
  {
    id: 'honor_master',
    name: '명장 비결함',
    qtyLabel: '120',
    cap: 8,
    capLabel: '월간 한정',
    cost: 150,
    img: SUPPLY_ART.book,
    desc: '명장 비결 +120 즉시 획득',
  },
  {
    id: 'honor_manuals',
    name: '병법 교본함',
    qtyLabel: '2',
    cap: 20,
    capLabel: '주간 한정',
    cost: 110,
    img: SUPPLY_ART.scroll,
    desc: '병종 교본 ×2 즉시 지급',
  },
  {
    id: 'honor_wine',
    name: '궁중 두강주',
    qtyLabel: '2',
    cap: 20,
    capLabel: '주간 한정',
    cost: 100,
    img: SUPPLY_ART.supply,
    desc: '장수 친밀도 두강주 ×2 지급',
  },
  {
    id: 'honor_stones',
    name: '제련 철강 팩',
    qtyLabel: '12',
    cap: 15,
    capLabel: '주간 한정',
    cost: 140,
    img: SUPPLY_ART.jadeSeal,
    desc: '제련석 ×12 · 철광 +45 획득',
  },
  {
    id: 'honor_high_books',
    name: '상급 병서함',
    qtyLabel: '2',
    cap: 8,
    capLabel: '월간 한정',
    cost: 180,
    img: SUPPLY_ART.book,
    desc: '상급 병서 ×2 서고 보관',
  },
];

export const ChisoMarketModal: React.FC<ChisoMarketModalProps> = ({
  day,
  gold,
  fame,
  refinementStones,
  classManuals,
  giftWine,
  horseItems,
  buildings,
  onBuyItem,
  onBuySupply,
  onBuyHorseItem,
  onBuyHonorBundle,
  onExecuteMerchantTrade,
  onOpenArmory,
  onClose,
}) => {
  const { inspectItem, inspectGeneric } = useDetailInspect();
  const [marketTab, setMarketTab] = useState<'LIMITED' | 'GENERAL' | 'HONOR'>('LIMITED');
  const [showHelp, setShowHelp] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [limits, setLimits] = useState<Record<string, number>>(() => readMarketLimits(day));

  const incrementLimit = (id: string) => {
    setLimits((prev) => {
      const next = { ...prev, [id]: (prev[id] ?? 0) + 1 };
      saveMarketLimits(day, next);
      return next;
    });
  };

  const generalItems = useMemo(
    () =>
      Object.values(ITEM_TEMPLATES)
        .filter((t) => !t.craftOnly && !t.rouletteOnly && t.rarity !== 'MYTHIC')
        .sort((a, b) => a.price - b.price)
        .slice(0, 15),
    []
  );

  const limitedPacks = [
    {
      id: 'sup_manual',
      name: '병종 교본',
      qty: 1,
      cap: 5,
      period: '일간 한정',
      price: 220,
      currency: 'GOLD' as const,
      img: SUPPLY_ART.scroll,
      owned: classManuals,
      canBuy: gold >= 220 && Boolean(onBuySupply),
      action: () => {
        onBuySupply?.('MANUAL');
        incrementLimit('sup_manual');
        setFeedback('병종 교본 1개를 구매했습니다.');
      },
    },
    {
      id: 'sup_wine',
      name: '궁중 두강주',
      qty: 1,
      cap: 5,
      period: '일간 한정',
      price: 180,
      currency: 'GOLD' as const,
      img: SUPPLY_ART.supply,
      owned: giftWine,
      canBuy: gold >= 180 && Boolean(onBuySupply),
      action: () => {
        onBuySupply?.('WINE');
        incrementLimit('sup_wine');
        setFeedback('궁중 두강주 1병을 구매했습니다.');
      },
    },
    {
      id: 'sup_stones',
      name: '제련석 묶음',
      qty: 3,
      cap: 10,
      period: '주간 한정',
      price: 240,
      currency: 'GOLD' as const,
      img: SUPPLY_ART.jadeSeal,
      owned: refinementStones,
      canBuy: gold >= 240 && Boolean(onBuySupply),
      action: () => {
        onBuySupply?.('STONES');
        incrementLimit('sup_stones');
        setFeedback('제련석 3개를 구매했습니다.');
      },
    },
    {
      id: 'horse_feed',
      name: HORSE_ITEM_DEFS.HORSE_FEED.name.split(' · ')[0],
      qty: 1,
      cap: 15,
      period: '주간 한정',
      price: HORSE_ITEM_DEFS.HORSE_FEED.price,
      currency: 'GOLD' as const,
      img: SUPPLY_ART.supply,
      owned: horseItems.feed,
      canBuy: gold >= HORSE_ITEM_DEFS.HORSE_FEED.price && Boolean(onBuyHorseItem),
      action: () => {
        onBuyHorseItem?.('HORSE_FEED');
        incrementLimit('horse_feed');
        setFeedback('특제 건초 1개를 마구간에 입고했습니다.');
      },
    },
    {
      id: 'horse_hoof',
      name: '편자 제련재',
      qty: 1,
      cap: 10,
      period: '주간 한정',
      price: HORSE_ITEM_DEFS.HORSE_HOOF.price,
      currency: 'GOLD' as const,
      img: SUPPLY_ART.jadeSeal,
      owned: horseItems.hoof,
      canBuy: gold >= HORSE_ITEM_DEFS.HORSE_HOOF.price && Boolean(onBuyHorseItem),
      action: () => {
        onBuyHorseItem?.('HORSE_HOOF');
        incrementLimit('horse_hoof');
        setFeedback('군마 편자 제련재 1개를 구매했습니다.');
      },
    },
    {
      id: 'horse_summon',
      name: '군마 마패',
      qty: 1,
      cap: 5,
      period: '월간 한정',
      price: HORSE_ITEM_DEFS.HORSE_SUMMON.price,
      currency: 'GOLD' as const,
      img: SUPPLY_ART.scroll,
      owned: horseItems.summonTicket,
      canBuy: gold >= HORSE_ITEM_DEFS.HORSE_SUMMON.price && Boolean(onBuyHorseItem),
      action: () => {
        onBuyHorseItem?.('HORSE_SUMMON');
        incrementLimit('horse_summon');
        setFeedback('군마 소환 마패 1장을 구매했습니다.');
      },
    },
    {
      id: 'horse_retrain',
      name: '명마 각인석',
      qty: 1,
      cap: 8,
      period: '주간 한정',
      price: HORSE_ITEM_DEFS.HORSE_RETRAIN.price,
      currency: 'GOLD' as const,
      img: SUPPLY_ART.book,
      owned: horseItems.retrainScroll,
      canBuy: gold >= HORSE_ITEM_DEFS.HORSE_RETRAIN.price && Boolean(onBuyHorseItem),
      action: () => {
        onBuyHorseItem?.('HORSE_RETRAIN');
        incrementLimit('horse_retrain');
        setFeedback('명마 스킬 각인석 1개를 구매했습니다.');
      },
    },
  ];

  const merchantGuildLv = buildings.merchant_guild ?? 0;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-1.5 sm:p-3 backdrop-blur-[2px]"
    >
      <div
        data-testid="chiso-market-modal"
        onClick={(e) => e.stopPropagation()}
        className="@container w-full max-w-4xl max-h-[94dvh] flex flex-col rounded-xl bg-gradient-to-b from-[#2E2218] via-[#261C14] to-[#1D150F] border-2 border-[#8D6E45] shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden text-[#F4E6CE]"
      >
        {/* Header Bar */}
        <div className="shrink-0 relative flex items-center justify-between px-3 py-2 sm:px-4 sm:py-2.5 bg-gradient-to-r from-[#2A1E15] via-[#3A2B1E] to-[#2A1E15] border-b border-[#7B5D38]">
          <div className="w-7" />
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-lg font-extrabold tracking-wide text-[#FFE9BE] font-display whitespace-nowrap">
              군사 시장
            </h2>
            <button
              type="button"
              onClick={() => setShowHelp((v) => !v)}
              aria-label="군사 시장 안내"
              className="w-5 h-5 rounded-full border border-[#A58152] bg-[#36281B] text-[#E6C386] hover:text-white flex items-center justify-center cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#D1B890] hover:text-white hover:bg-[#423123] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {showHelp && (
          <div className="shrink-0 px-3 sm:px-4 py-2 bg-[#1A130D] border-b border-[#5D462B] text-xs text-[#E2CDA6]">
            군사 시장에서는 매일 갱신되는 한정 군수품, 장수 장비, 그리고 전장과 치소에서 쌓은 위명으로 명장 보급품을 교환할 수 있습니다.
          </div>
        )}

        {/* Tabs + Currency Strip */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5 border-b border-[#554028] bg-[#211811]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                { id: 'LIMITED', label: '한정 상품' },
                { id: 'GENERAL', label: '일반 상품' },
                { id: 'HONOR', label: '위명·황옥 상점' },
              ] as const
            ).map((tab) => {
              const active = marketTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`chiso-market-tab-${tab.id.toLowerCase()}`}
                  onClick={() => setMarketTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-gradient-to-b from-[#6B502F] to-[#4A361E] border border-[#DFB468] text-[#FFF0CA] shadow'
                      : 'bg-[#2C2118] border border-[#5D472E] text-[#BEA581] hover:text-[#FFE9C2]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs font-mono-num tabular-nums">
            <span className="inline-flex items-center gap-1 text-[#F5D689]">
              <Coins className="w-3.5 h-3.5 text-[#E8B84B]" />
              <strong>{gold.toLocaleString()}</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-[#7BE3B0]">
              <Award className="w-3.5 h-3.5 text-[#5ED098]" />
              <strong>{fame.toLocaleString()}</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-[#99D6FF]">
              <Sparkles className="w-3.5 h-3.5 text-[#66B8F2]" />
              <strong>{refinementStones.toLocaleString()}</strong>
            </span>
          </div>
        </div>

        {feedback && (
          <div className="shrink-0 px-4 py-2 bg-[#2B2014] border-b border-[#8C6A3C] text-xs font-semibold text-[#FFE7AC] flex items-center justify-between gap-2">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-[#C8B28E] hover:text-white cursor-pointer text-[11px]"
            >
              확인
            </button>
          </div>
        )}

        {/* Grid Body (5-column card tiles modeled after IMG_8742) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 @xl:p-4 space-y-4">
          {marketTab === 'LIMITED' && (
            <>
              <div className="grid grid-cols-2 @md:grid-cols-3 @2xl:grid-cols-5 gap-2.5">
                {limitedPacks.map((pack) => {
                  const used = limits[pack.id] ?? 0;
                  const maxed = used >= pack.cap;
                  const disabled = maxed || !pack.canBuy;
                  return (
                    <div
                      key={pack.id}
                      className="rounded-lg bg-[#382B1E] border border-[#6E5436] p-2.5 flex flex-col items-center justify-between gap-2 shadow-inner"
                    >
                      <div className="text-xs font-bold text-[#F9E7C4] text-center truncate w-full">
                        {pack.name}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          inspectGeneric({
                            title: pack.name,
                            subtitle: `${pack.period} (${used}/${pack.cap}) · 보유 ${pack.owned}개`,
                            badge: `은화 ${pack.price.toLocaleString()}`,
                            accentColor: '#DFB468',
                            imageUrl: pack.img,
                            summary: `군사 시장 한정 보급품입니다. 1회 구매 시 ${pack.qty}개 지급됩니다.`,
                            sourceText: '치소 군사 시장 (한정 상품)',
                          })
                        }
                        title={`${pack.name} 상세 보기`}
                        className="relative w-16 h-16 rounded-md border-2 border-[#B38849] hover:border-[#FFE08A] bg-[#1C140E] overflow-hidden shrink-0 cursor-pointer"
                      >
                        <SmartImg
                          src={pack.img}
                          alt={pack.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-0.5 left-0.5 px-1 rounded bg-[#B72C24] text-[9px] font-bold text-white">
                          보유 {pack.owned}
                        </span>
                        <span className="absolute bottom-0.5 right-1 text-xs font-black font-mono-num text-[#FFF7E2] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                          {pack.qty}
                        </span>
                      </button>
                      <div className="text-[10.5px] font-mono-num text-[#D6C19F]">
                        {pack.period} {used}/{pack.cap}
                      </div>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={pack.action}
                        className={`w-full py-1.5 px-2 rounded border text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                          !disabled
                            ? 'bg-gradient-to-b from-[#664D31] to-[#4A3721] hover:brightness-115 border-[#C79B56] text-[#FFF1CF] cursor-pointer'
                            : 'bg-[#282018] border-[#4B3B2B] text-[#7D6C56] cursor-not-allowed'
                        }`}
                      >
                        <Coins className="w-3 h-3 text-[#F2C15A]" />
                        <span>{maxed ? '매진' : pack.price.toLocaleString()}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* 상단 특약 교역 (천하 상단 연계) */}
              {onExecuteMerchantTrade && (
                <div className="rounded-lg bg-[#231A12] border border-[#5D462B] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#F5D689]">
                      치소 상단 특약 교역 ({merchantGuildLv > 0 ? `상단 Lv.${merchantGuildLv}` : '상단 미건설'})
                    </span>
                    <span className="text-[11px] text-[#BFA885]">자원 물물교환 · 즉시 결산</span>
                  </div>
                  <div className="grid grid-cols-1 @md:grid-cols-3 gap-2">
                    {MERCHANT_TRADE_OFFERS.map((offer) => (
                      <div
                        key={offer.id}
                        className="rounded border border-[#4E3A25] bg-[#1A130D] p-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#F8E7C2] truncate">{offer.title}</div>
                          <div className="text-[10.5px] text-[#C8B290] truncate">
                            {offer.giveLabel} → <span className="text-[#7BE3B0]">{offer.getLabel}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={merchantGuildLv <= 0}
                          onClick={() => setFeedback(onExecuteMerchantTrade(offer.id))}
                          className={`px-2.5 py-1 rounded text-xs font-bold whitespace-nowrap shrink-0 ${
                            merchantGuildLv > 0
                              ? 'bg-[#8E6631] hover:bg-[#AA7B3B] text-[#FFF3D6] cursor-pointer'
                              : 'bg-[#261E16] text-[#6D5D48] cursor-not-allowed'
                          }`}
                        >
                          교역
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {marketTab === 'GENERAL' && (
            <div className="grid grid-cols-2 @md:grid-cols-3 @2xl:grid-cols-5 gap-2.5">
              {generalItems.map((tpl) => {
                const rarityInfo = RARITY_BADGE[tpl.rarity];
                const canAfford = gold >= tpl.price && Boolean(onBuyItem);
                return (
                  <div
                    key={tpl.id}
                    className="rounded-lg bg-[#2E2318] border-2 p-2.5 flex flex-col items-center justify-between gap-2"
                    style={{ borderColor: rarityInfo.border, boxShadow: rarityInfo.glow }}
                  >
                    <div className="w-full text-center">
                      <div className="text-xs font-bold text-[#F9E7C4] truncate">{tpl.name}</div>
                      <span
                        className="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-extrabold border"
                        style={{ color: rarityInfo.color, backgroundColor: rarityInfo.bg, borderColor: rarityInfo.border }}
                      >
                        {rarityInfo.label} · {tpl.slot}
                      </span>
                    </div>
                    <ItemArt
                      src={tpl.imageUrl}
                      name={tpl.name}
                      rarity={tpl.rarity}
                      slot={tpl.slot}
                      weaponType={tpl.weaponType}
                      size="md"
                      title={`${tpl.name} 상세 보기`}
                      onClick={() => inspectItem(tpl.id)}
                    />
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        onBuyItem?.(tpl.id);
                        setFeedback(`[${tpl.name}] 장비를 구매해 창고에 보관했습니다.`);
                      }}
                      className={`w-full py-1.5 px-2 rounded border text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                        canAfford
                          ? 'bg-gradient-to-b from-[#664D31] to-[#4A3721] hover:brightness-115 border-[#C79B56] text-[#FFF1CF] cursor-pointer'
                          : 'bg-[#282018] border-[#4B3B2B] text-[#7D6C56] cursor-not-allowed'
                      }`}
                    >
                      <Coins className="w-3 h-3 text-[#F2C15A]" />
                      <span>{tpl.price.toLocaleString()}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {marketTab === 'HONOR' && (
            <div className="grid grid-cols-2 @md:grid-cols-3 @2xl:grid-cols-5 gap-2.5">
              {HONOR_STORE_CARDS.map((card) => {
                const used = limits[card.id] ?? 0;
                const maxed = used >= card.cap;
                const canAfford = !maxed && fame >= card.cost && Boolean(onBuyHonorBundle);
                return (
                  <div
                    key={card.id}
                    className="rounded-lg bg-[#382B1E] border border-[#6E5436] p-2.5 flex flex-col items-center justify-between gap-2"
                  >
                    <div className="text-xs font-bold text-[#F9E7C4] text-center truncate w-full">
                      {card.name}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        inspectGeneric({
                          title: card.name,
                          subtitle: `${card.capLabel} (${used}/${card.cap}) · 위명 ${card.cost}`,
                          badge: card.qtyLabel,
                          accentColor: '#7BE3B0',
                          imageUrl: card.img,
                          summary: card.desc,
                          sourceText: '치소 군사 시장 · 위명 상점',
                        })
                      }
                      title={`${card.name} 상세 보기`}
                      className="relative w-16 h-16 rounded-md border-2 border-[#B38849] hover:border-[#7BE3B0] bg-[#1C140E] overflow-hidden shrink-0 cursor-pointer"
                    >
                      <SmartImg
                        src={card.img}
                        alt={card.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0.5 right-1 text-xs font-black font-mono-num text-[#FFF7E2] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                        {card.qtyLabel}
                      </span>
                    </button>
                    <div className="text-[10.5px] font-mono-num text-[#D6C19F]">
                      {card.capLabel} {used}/{card.cap}
                    </div>
                    <div className="text-[10px] text-[#B8A27E] text-center line-clamp-1">{card.desc}</div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        if (!onBuyHonorBundle) return;
                        const res = onBuyHonorBundle(card.id);
                        if (res.ok) incrementLimit(card.id);
                        setFeedback(res.message);
                      }}
                      className={`w-full py-1.5 px-2 rounded border text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                        canAfford
                          ? 'bg-gradient-to-b from-[#3A5A46] to-[#263F30] hover:brightness-115 border-[#63C290] text-[#E6FFF0] cursor-pointer'
                          : 'bg-[#282018] border-[#4B3B2B] text-[#7D6C56] cursor-not-allowed'
                      }`}
                    >
                      <Award className="w-3 h-3 text-[#7BE3B0]" />
                      <span>{maxed ? '한도 완료' : `위명 ${card.cost}`}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Notice Bar (IMG_8742 amber footer strip) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#1D150F] border-t border-[#554028] text-xs">
          <span className="text-[#C9B390]">
            상급 보물 뽑기와 룰렛·성혼보주 상점은{' '}
            <strong className="text-[#F5B041]">상점 · 보물 상점</strong>에서 이용할 수 있습니다.
          </span>
          {onOpenArmory && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenArmory();
              }}
              className="px-3 py-1 rounded bg-[#6E5028] hover:bg-[#896434] border border-[#D4A853]/70 text-[#FFF0CE] font-bold whitespace-nowrap cursor-pointer"
            >
              전체 상점 열기 →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. 국기 (國器) 모달 (IMG_8743 레퍼런스 기반)
 * ========================================================================== */
interface ChisoNationalRelicModalProps {
  gold: number;
  fame: number;
  wood: number;
  iron: number;
  stone: number;
  buildings: Record<BuildingId, number>;
  strategyTechLevels: Record<string, number>;
  specialRegiments?: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  commandSeals?: Record<string, CommandSealState>;
  masterTreasures?: MasterTreasureInstance[];
  onResearchTech?: (techId: string) => string;
  onUpgradeBuilding: (id: BuildingId) => void;
  onOpenTechModal?: () => void;
  onOpenTroopHall?: () => void;
  onClose: () => void;
}

const RELIC_TREE_BUILDING_IDS: BuildingId[] = [
  'grand_citadel',
  'granary_mill',
  'imperial_forge',
  'merchant_guild',
];

export const ChisoNationalRelicModal: React.FC<ChisoNationalRelicModalProps> = ({
  gold,
  fame,
  wood,
  iron,
  stone,
  buildings,
  strategyTechLevels,
  specialRegiments,
  strategicFlags,
  warArts,
  commandSeals,
  masterTreasures = [],
  onResearchTech,
  onUpgradeBuilding,
  onOpenTechModal,
  onOpenTroopHall,
  onClose,
}) => {
  const { inspectBuilding, inspectGeneric } = useDetailInspect();
  const [relicTab, setRelicTab] = useState<'GUKGI1' | 'GUKGI2' | 'GUKGI3' | 'SINGI'>('GUKGI1');
  const [selectedTechId, setSelectedTechId] = useState<string>('tech_gov_farming');
  const [selectedBuildingId, setSelectedBuildingId] = useState<BuildingId | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const gukgi1Techs = useMemo(
    () => STRATEGY_TECH_DEFS.filter((t) => t.gukgiGroup === 'GUKGI1').sort((a, b) => a.tier - b.tier),
    []
  );
  const gukgi2Techs = useMemo(
    () => STRATEGY_TECH_DEFS.filter((t) => t.gukgiGroup === 'GUKGI2').sort((a, b) => a.tier - b.tier),
    []
  );
  const gukgi3Techs = useMemo(
    () => STRATEGY_TECH_DEFS.filter((t) => t.gukgiGroup === 'GUKGI3').sort((a, b) => a.tier - b.tier),
    []
  );

  const activeGroupTechs =
    relicTab === 'GUKGI1' ? gukgi1Techs : relicTab === 'GUKGI2' ? gukgi2Techs : gukgi3Techs;

  const groupInvested = useMemo(() => {
    const sumFor = (list: typeof STRATEGY_TECH_DEFS) => ({
      cur: list.reduce((s, t) => s + (strategyTechLevels[t.id] ?? 0), 0),
      max: list.reduce((s, t) => s + t.maxLevel, 0),
    });
    return {
      GUKGI1: sumFor(gukgi1Techs),
      GUKGI2: sumFor(gukgi2Techs),
      GUKGI3: sumFor(gukgi3Techs),
    };
  }, [strategyTechLevels, gukgi1Techs, gukgi2Techs, gukgi3Techs]);

  const selectedTech = useMemo(
    () => STRATEGY_TECH_DEFS.find((t) => t.id === selectedTechId) ?? STRATEGY_TECH_DEFS[0],
    [selectedTechId]
  );

  const activeTechLv = strategyTechLevels[selectedTech.id] ?? 0;
  const techCost = getTechUpgradeCost(selectedTech, activeTechLv);
  const techPreMet =
    !selectedTech.prerequisiteId || (strategyTechLevels[selectedTech.prerequisiteId] ?? 0) >= 1;
  const canResearchSelected =
    activeTechLv < selectedTech.maxLevel &&
    techPreMet &&
    fame >= techCost.fameCost &&
    gold >= techCost.goldCost &&
    Boolean(onResearchTech);

  const selectedBuilding = selectedBuildingId ? CASTLE_BUILDINGS[selectedBuildingId] : null;
  const selectedBuildingLv = selectedBuilding ? buildings[selectedBuilding.id] ?? 0 : 0;
  const selectedBuildingCost = selectedBuilding
    ? getBuildingUpgradeCost(selectedBuilding.id, selectedBuildingLv, { buildings })
    : null;
  const canUpgradeSelectedBuilding =
    Boolean(selectedBuilding && selectedBuildingCost) &&
    selectedBuildingLv < selectedBuilding!.maxLevel &&
    gold >= selectedBuildingCost!.gold &&
    wood >= selectedBuildingCost!.wood &&
    iron >= selectedBuildingCost!.iron &&
    stone >= selectedBuildingCost!.stone;

  const unlockedRegiments = Object.values(specialRegiments ?? {}).filter((s) => s.unlocked).length;
  const unlockedFlags = Object.values(strategicFlags ?? {}).filter((s) => s.unlocked).length;
  const unlockedArts = Object.values(warArts ?? {}).filter((s) => s.unlocked).length;
  const unlockedSeals = Object.values(commandSeals ?? {}).filter((s) => s.unlocked).length;

  const renderRpgStatBoard = (
    techList: typeof STRATEGY_TECH_DEFS,
    accent: string,
    pipColor: string
  ) => (
    <div className="grid grid-cols-1 @lg:grid-cols-2 gap-2.5">
      {techList.map((def) => {
        const curLv = strategyTechLevels[def.id] ?? 0;
        const isMax = curLv >= def.maxLevel;
        const unlocked = !def.prerequisiteId || (strategyTechLevels[def.prerequisiteId] ?? 0) >= 1;
        const cost = getTechUpgradeCost(def, curLv);
        const canInvest =
          !isMax &&
          unlocked &&
          fame >= cost.fameCost &&
          gold >= cost.goldCost &&
          Boolean(onResearchTech);
        const isSelected = !selectedBuildingId && selectedTechId === def.id;
        const preTitle = def.prerequisiteId
          ? STRATEGY_TECH_DEFS.find((t) => t.id === def.prerequisiteId)?.title
          : null;

        return (
          <div
            key={def.id}
            onClick={() => {
              setSelectedBuildingId(null);
              setSelectedTechId(def.id);
            }}
            className={`rounded-xl border-2 p-2.5 flex items-center gap-2.5 transition-all cursor-pointer ${
              isSelected
                ? 'bg-gradient-to-r from-[#3A2918] to-[#261C12] border-[#F6D36B] shadow-[0_0_16px_rgba(245,205,98,0.22)]'
                : isMax
                ? 'bg-[#17281F]/90 border-[#4A8B68]'
                : unlocked
                ? 'bg-[#261C14]/90 border-[#735636] hover:border-[#D9AE5E]'
                : 'bg-[#19130E]/85 border-[#413224] opacity-75'
            }`}
          >
            {/* RPG 관련 초상화 프레임 */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                inspectGeneric({
                  title: def.title,
                  hanja: def.hanja,
                  subtitle: `${def.statAttribute ?? '핵심 국기'} · Lv.${curLv}/${def.maxLevel}`,
                  badge: def.effectPerLevelLabel,
                  accentColor: accent,
                  imageUrl: def.portraitUrl,
                  summary: def.description,
                  details: [
                    `레벨당 효과: ${def.effectPerLevelLabel}`,
                    preTitle ? `선행 조건: ${preTitle} Lv.1 이상` : '선행 조건 없음',
                  ],
                  sourceText: '치소 국기(國器) 패도 연구',
                });
              }}
              title={`${def.title} 상세 보기`}
              className="relative w-14 h-14 rounded-lg overflow-hidden border-2 border-[#C89B4B] hover:border-[#FFF0CA] bg-[#130E0A] shrink-0 shadow-inner cursor-pointer"
            >
              {def.portraitUrl ? (
                <SmartImg
                  src={def.portraitUrl}
                  alt={def.title}
                  className="w-full h-full object-cover"
                  style={getPortraitImgStyle(def.portraitUrl, 'square')}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Compass className="w-6 h-6" style={{ color: accent }} />
                </div>
              )}
              <span
                className={`absolute bottom-0 right-0 px-1.5 py-0.2 rounded-tl text-[10px] font-mono-num font-black leading-tight ${
                  isMax
                    ? 'bg-[#1D4B34]/95 text-[#85F0BC]'
                    : curLv > 0
                    ? 'bg-[#4C3414]/95 text-[#FFE49A]'
                    : 'bg-[#1B1510]/95 text-[#B7A68F]'
                }`}
              >
                {curLv}/{def.maxLevel}
              </span>
            </button>

            {/* 중앙 RPG 스탯 정보 & 게이지 */}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-xs font-extrabold text-[#FFF1D0] truncate">
                  {def.title}
                </span>
                <span className="text-[10px] text-[#BFA988] shrink-0">({def.hanja})</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                <span
                  className="px-1.5 py-0.5 rounded font-bold border border-white/10 bg-black/30"
                  style={{ color: accent }}
                >
                  {def.statAttribute ?? '핵심 능력'}
                </span>
                {!unlocked && preTitle && (
                  <span className="text-[#E08A7B] truncate">선행: {preTitle} Lv.1</span>
                )}
              </div>
              <div className="text-[10.5px] text-[#D7C3A1] truncate">{def.effectPerLevelLabel}</div>

              {/* RPG 랭크 스탯 바 */}
              <div className="flex items-center gap-0.5 pt-0.5">
                {Array.from({ length: def.maxLevel }).map((_, i) => (
                  <span
                    key={i}
                    className="h-1.5 flex-1 rounded-sm transition-colors"
                    style={{
                      backgroundColor: i < curLv ? pipColor : '#34281D',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* 직관적 RPG 스탯 +1 찍기 버튼 */}
            <div className="shrink-0 flex flex-col items-end gap-1">
              {isMax ? (
                <span className="px-2 py-1 rounded bg-[#1E4430] border border-[#478A66] text-[10px] font-black text-[#84EDB9]">
                  MAX
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!canInvest}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedBuildingId(null);
                    setSelectedTechId(def.id);
                    if (!onResearchTech) return;
                    setFeedback(onResearchTech(def.id));
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black whitespace-nowrap transition-all ${
                    canInvest
                      ? 'bg-gradient-to-b from-[#E3B75E] to-[#AE7E2B] hover:brightness-110 text-[#181108] cursor-pointer shadow'
                      : 'bg-[#281F16] border border-[#493929] text-[#7D6C56] cursor-not-allowed'
                  }`}
                >
                  +1 찍기
                </button>
              )}
              {!isMax && (
                <span className="text-[9.5px] font-mono-num text-[#BFA988]">
                  위{cost.fameCost}·은{cost.goldCost}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-1.5 sm:p-3 backdrop-blur-[2px]"
    >
      <div
        data-testid="chiso-gukgi-modal"
        onClick={(e) => e.stopPropagation()}
        className="@container w-full max-w-5xl max-h-[94dvh] flex flex-col rounded-xl bg-gradient-to-b from-[#2E2218] via-[#261C14] to-[#1D150F] border-2 border-[#8D6E45] shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden text-[#F4E6CE]"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-3 py-2 sm:px-4 sm:py-2.5 bg-gradient-to-r from-[#2A1E15] via-[#3A2B1E] to-[#2A1E15] border-b border-[#7B5D38]">
          <div className="flex items-center gap-2 text-[11px] font-mono-num text-[#DFCAA2]">
            <span>총 투자:</span>
            <strong className="text-[#FFE49E]">
              {groupInvested.GUKGI1.cur + groupInvested.GUKGI2.cur + groupInvested.GUKGI3.cur} /{' '}
              {groupInvested.GUKGI1.max + groupInvested.GUKGI2.max + groupInvested.GUKGI3.max}
            </strong>
          </div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-lg font-extrabold tracking-wide text-[#FFE9BE] font-display whitespace-nowrap">
              국기 (國器) · RPG 능력 전수
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#D1B890] hover:text-white hover:bg-[#423123] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Tabs & Currency */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5 border-b border-[#554028] bg-[#211811]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                {
                  id: 'GUKGI1',
                  label: `국기(1) 내정·치세 (${groupInvested.GUKGI1.cur}/${groupInvested.GUKGI1.max})`,
                },
                {
                  id: 'GUKGI2',
                  label: `국기(2) 병법·계략 (${groupInvested.GUKGI2.cur}/${groupInvested.GUKGI2.max})`,
                },
                {
                  id: 'GUKGI3',
                  label: `국기(3) 디버프 해결 (${groupInvested.GUKGI3.cur}/${groupInvested.GUKGI3.max})`,
                },
                { id: 'SINGI', label: '신기·대군 전승' },
              ] as const
            ).map((tab) => {
              const active = relicTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`chiso-gukgi-tab-${tab.id.toLowerCase()}`}
                  onClick={() => {
                    setRelicTab(tab.id);
                    setSelectedBuildingId(null);
                    if (tab.id === 'GUKGI1') setSelectedTechId('tech_gov_farming');
                    if (tab.id === 'GUKGI2') setSelectedTechId('tech_mil_hp');
                    if (tab.id === 'GUKGI3') setSelectedTechId('tech_debuff_burn_ward');
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-gradient-to-b from-[#6B502F] to-[#4A361E] border border-[#DFB468] text-[#FFF0CA] shadow'
                      : 'bg-[#2C2118] border border-[#5D472E] text-[#BEA581] hover:text-[#FFE9C2]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs font-mono-num tabular-nums">
            <span className="inline-flex items-center gap-1 text-[#7BE3B0]">
              <Award className="w-3.5 h-3.5" />
              <strong>위명 {fame.toLocaleString()}</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-[#F5D689]">
              <Coins className="w-3.5 h-3.5" />
              <strong>은화 {gold.toLocaleString()}</strong>
            </span>
          </div>
        </div>

        {feedback && (
          <div className="shrink-0 px-4 py-2 bg-[#2B2014] border-b border-[#8C6A3C] text-xs font-semibold text-[#FFE7AC]">
            {feedback}
          </div>
        )}

        {/* RPG Board Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 @xl:p-4 space-y-3">
          {relicTab === 'GUKGI1' && (
            <div className="space-y-3">
              <div className="rounded-lg border border-[#3E6A52] bg-[#16231C]/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#7BE3B0]">
                  국기 1 · 치세와 내정 ({gukgi1Techs.length}대 항목 · 스탯 직접 투자)
                </span>
                <span className="text-[11px] text-[#BEEAD1]">
                  자재·세수·위명·약초·전마·경세 능력치를 단계별로 올려 전군 기반을 다지세요.
                </span>
              </div>

              {renderRpgStatBoard(gukgi1Techs, '#5ED098', '#5ED098')}

              {/* 치소 핵심 중추 시설 빠른 증축 */}
              <div className="rounded-lg bg-[#241A12]/80 border border-[#5D452B] p-2.5 space-y-2">
                <div className="text-[11px] font-extrabold text-[#F5D689]">
                  치소 핵심 중추 시설 빠른 증축
                </div>
                <div className="grid grid-cols-2 @xl:grid-cols-4 gap-2">
                  {RELIC_TREE_BUILDING_IDS.map((bid) => {
                    const b = CASTLE_BUILDINGS[bid];
                    const lv = buildings[bid] ?? 0;
                    const isSelected = selectedBuildingId === bid;
                    return (
                      <button
                        key={bid}
                        type="button"
                        onClick={() => setSelectedBuildingId(bid)}
                        className={`p-2 rounded-lg border flex items-center gap-2 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#3C2B19] border-[#F6D36B]'
                            : 'bg-[#291F16] border-[#6E5333] hover:border-[#E2BA68]'
                        }`}
                      >
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            inspectBuilding(bid);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              inspectBuilding(bid);
                            }
                          }}
                          title={`${b.name} 건물 상세 보기`}
                          className="p-1 rounded bg-[#18120C] border border-[#6E5333] hover:border-[#FFE08A] shrink-0 cursor-pointer"
                        >
                          <Crown className="w-4 h-4 text-[#F2C15A]" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-[#FFF0CE] truncate">
                            {b.name} ({lv}/{b.maxLevel})
                          </div>
                          <div className="text-[10px] text-[#C8B290] truncate">
                            {b.effectPerLevel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {relicTab === 'GUKGI2' && (
            <div className="space-y-3">
              <div className="rounded-lg border border-[#7A5430] bg-[#241A12]/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#F5B041]">
                  국기 2 · 양병과 병법 계략 ({gukgi2Techs.length}대 항목 · 스탯 직접 투자)
                </span>
                <span className="text-[11px] text-[#DFCAA2]">
                  병력·공격·방어·파갑·기동·스킬 위력·상태적중을 집중 육성합니다.
                </span>
              </div>

              {renderRpgStatBoard(gukgi2Techs, '#F5B041', '#F5B041')}
            </div>
          )}

          {relicTab === 'GUKGI3' && (
            <div className="space-y-3">
              <div className="rounded-lg border border-[#8A5A2B] bg-gradient-to-r from-[#2A1B12] via-[#221912] to-[#1E1A28] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#F7C66E]">
                  국기 3 · 전체 시나리오 디버프 해결 요소 ({gukgi3Techs.length}대 항목)
                </span>
                <span className="text-[11px] text-[#DEC9A6]">
                  화상·기절·혼란·궤주·둔화·사기저하·악천후·험지·보스 패턴·자동 정화를 전군에 영구 적용합니다.
                </span>
              </div>

              {renderRpgStatBoard(gukgi3Techs, '#F7C66E', '#E8A84C')}
            </div>
          )}

          {relicTab === 'SINGI' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 @xl:grid-cols-4 gap-2.5">
                {[
                  { label: '특수 군단', val: unlockedRegiments, desc: '심공유파 · 백마의종 · 함진영 등', color: '#F5B041' },
                  { label: '전장 군기', val: unlockedFlags, desc: '전군 가호 군기 전승', color: '#7BE3B0' },
                  { label: '전술 병법', val: unlockedArts, desc: '손자·오자 등 비전 병법', color: '#6BB5F5' },
                  { label: '명장 보물·병부', val: unlockedSeals + masterTreasures.length, desc: '명검·깃발·보무 & 병부', color: '#D8B4FE' },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-lg bg-[#241A12] border border-[#6E5436] p-3 space-y-1 text-center"
                  >
                    <div className="text-xs font-bold text-[#F5E3C3]">{card.label}</div>
                    <div className="text-xl font-black font-mono-num" style={{ color: card.color }}>
                      {card.val}
                    </div>
                    <div className="text-[10.5px] text-[#BEA581]">{card.desc}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-lg bg-[#221810] border border-[#5B4329] p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-[#E2CDA6]">
                  특수 군단, 전장 군기, 명장 증표 및 탈리스만 해금/강화는 <strong className="text-[#FFE4A0]">병종·신기</strong>에서 통합 관리합니다.
                </div>
                {onOpenTroopHall && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenTroopHall();
                    }}
                    className="px-3.5 py-1.5 rounded bg-[#7C5A2D] hover:bg-[#997039] border border-[#DFB468] text-xs font-bold text-[#FFF2D4] cursor-pointer whitespace-nowrap"
                  >
                    병종·신기 전당 열기 →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Inspector & Research Action Footer */}
          {relicTab !== 'SINGI' && (
            <div className="rounded-lg bg-[#1D150E] border border-[#725634] p-3 flex flex-col @xl:flex-row @xl:items-center justify-between gap-3">
              {selectedBuilding && selectedBuildingCost ? (
                <>
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-extrabold text-[#FFE6B0]">
                      [{selectedBuilding.name}] Lv.{selectedBuildingLv}/{selectedBuilding.maxLevel}
                    </div>
                    <div className="text-[11px] text-[#D7C2A0]">{selectedBuilding.summary}</div>
                    <div className="text-[11px] font-mono-num text-[#7BE3B0]">
                      효과: {selectedBuilding.effectPerLevel}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {selectedBuildingLv >= selectedBuilding.maxLevel ? (
                      <span className="px-3 py-1.5 rounded bg-[#1F3A2B] text-xs font-bold text-[#7BE3B0]">
                        최고 단계
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canUpgradeSelectedBuilding}
                        onClick={() => {
                          onUpgradeBuilding(selectedBuilding.id);
                          setFeedback(`${selectedBuilding.name} 증축에 착수했습니다!`);
                        }}
                        className={`px-3.5 py-2 rounded text-xs font-bold whitespace-nowrap ${
                          canUpgradeSelectedBuilding
                            ? 'bg-gradient-to-b from-[#DFB45C] to-[#B0802F] hover:brightness-110 text-[#17110A] cursor-pointer'
                            : 'bg-[#2C2218] text-[#7D6C56] cursor-not-allowed'
                        }`}
                      >
                        증축 (은{selectedBuildingCost.gold} · 목{selectedBuildingCost.wood} · 철{selectedBuildingCost.iron} · 석{selectedBuildingCost.stone})
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 min-w-0">
                    {selectedTech.portraitUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          inspectGeneric({
                            title: selectedTech.title,
                            hanja: selectedTech.hanja,
                            subtitle: `${selectedTech.statAttribute ?? '핵심 국기'} · Lv.${activeTechLv}/${selectedTech.maxLevel}`,
                            badge: selectedTech.effectPerLevelLabel,
                            accentColor: '#F2C15A',
                            imageUrl: selectedTech.portraitUrl,
                            summary: selectedTech.description,
                            details: [
                              `레벨당 효과: ${selectedTech.effectPerLevelLabel}`,
                              !techPreMet ? '선행 조건: 선행 국기 Lv.1 이상 필요' : '연구 조건 충족',
                            ],
                            sourceText: '치소 국기(國器) 패도 연구',
                          })
                        }
                        title={`${selectedTech.title} 상세 보기`}
                        className="w-12 h-12 rounded-lg overflow-hidden border border-[#C89B4B] hover:border-[#FFF0CA] shrink-0 cursor-pointer transition-colors"
                      >
                        <SmartImg
                          src={selectedTech.portraitUrl}
                          alt={selectedTech.title}
                          style={getPortraitImgStyle(selectedTech.portraitUrl, 'square')}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )}
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-extrabold text-[#FFE6B0]">
                        [{selectedTech.title} · {selectedTech.hanja}] Lv.{activeTechLv}/{selectedTech.maxLevel}{' '}
                        {selectedTech.statAttribute ? `· ${selectedTech.statAttribute}` : ''}
                      </div>
                      <div className="text-[11px] text-[#D7C2A0]">{selectedTech.description}</div>
                      <div className="text-[11px] font-mono-num text-[#7BE3B0]">
                        레벨당: {selectedTech.effectPerLevelLabel}
                        {activeGroupTechs.some((t) => t.id === selectedTech.id) ? '' : ' (타 국기 탭 항목)'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {activeTechLv >= selectedTech.maxLevel ? (
                      <span className="px-3 py-1.5 rounded bg-[#1F3A2B] text-xs font-bold text-[#7BE3B0]">
                        연구 완료
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canResearchSelected}
                        onClick={() => {
                          if (!onResearchTech) return;
                          setFeedback(onResearchTech(selectedTech.id));
                        }}
                        className={`px-3.5 py-2 rounded text-xs font-bold whitespace-nowrap ${
                          canResearchSelected
                            ? 'bg-gradient-to-b from-[#DFB45C] to-[#B0802F] hover:brightness-110 text-[#17110A] cursor-pointer'
                            : 'bg-[#2C2218] text-[#7D6C56] cursor-not-allowed'
                        }`}
                      >
                        {!techPreMet
                          ? '선행 국기 Lv.1 필요'
                          : `스탯 +1 투자 (위명 ${techCost.fameCost} · 은화 ${techCost.goldCost})`}
                      </button>
                    )}
                    {onOpenTechModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenTechModal();
                        }}
                        className="px-3 py-2 rounded border border-[#7C5F3B] bg-[#2D2117] hover:bg-[#3B2B1E] text-xs font-bold text-[#F5D689] whitespace-nowrap cursor-pointer"
                      >
                        전체 패도 연구
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. 창고 모달 (IMG_8741 레퍼런스 기반: 치소 / 비치소 / 병서고 + 우측 세로 필터)
 * ========================================================================== */
interface ChisoWarehouseModalProps {
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  food: number;
  herbs: number;
  refinementStones: number;
  promotionSeals: number;
  classManuals: number;
  giftWine: number;
  recruitTickets: number;
  masterBooks: number;
  warlordFactionTokens: number;
  trainingTokens: number;
  inventory: InventoryItem[];
  roster: Record<string, HeroInstance>;
  heroMaterials: Record<string, number>;
  citadelWorkshopMaterials: Partial<Record<CitadelWorkshopMaterialId, number>>;
  weaponCraftMaterials: Partial<Record<WeaponCraftMaterialId, number>>;
  masterTreasureMaterials: Partial<Record<MasterTreasureMaterialId, number>>;
  orbBag: OrbBag;
  horseItems: HorseItemBag;
  droppedMilitaryBooks: Record<MilitaryBookGrade, number>;
  storedSkillBooks: Record<string, number>;
  dismantledSkillFragments: number;
  onEquipItem?: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onConsumeMilitaryBook?: (heroId: string, grade: MilitaryBookGrade) => string;
  onUseStoredSkillBook?: (skillId: string, grade: SkillBookGrade, targetHeroId: string) => string;
  onDismantleSkillBook?: (skillId: string, grade: SkillBookGrade, count?: number) => string;
  onConvertSkillFragments?: () => { ok: boolean; message: string };
  onOpenWarehouse?: (subTab?: 'EQUIPMENT' | 'SKILL_BOOKS') => void;
  onClose: () => void;
}

type WarehouseCategoryFilter = 'ALL' | 'CHEST' | 'OPS' | 'GROWTH' | 'FRAGMENT';

interface WarehouseTileItem {
  id: string;
  name: string;
  qty: number;
  category: Exclude<WarehouseCategoryFilter, 'ALL'>;
  img?: string;
  templateId?: string;
  inventoryItem?: InventoryItem;
  orbGrade?: OrbGrade;
  milBookGrade?: MilitaryBookGrade;
  skillBook?: { skillId: string; grade: SkillBookGrade; count: number };
  isFragmentConverter?: boolean;
  desc: string;
}

export const ChisoWarehouseModal: React.FC<ChisoWarehouseModalProps> = ({
  gold,
  wood,
  iron,
  stone,
  food,
  herbs,
  refinementStones,
  promotionSeals,
  classManuals,
  giftWine,
  recruitTickets,
  masterBooks,
  warlordFactionTokens,
  trainingTokens,
  inventory,
  roster,
  heroMaterials,
  citadelWorkshopMaterials,
  weaponCraftMaterials,
  masterTreasureMaterials,
  orbBag,
  horseItems,
  droppedMilitaryBooks,
  storedSkillBooks,
  dismantledSkillFragments,
  onEquipItem,
  onConsumeMilitaryBook,
  onUseStoredSkillBook,
  onDismantleSkillBook,
  onConvertSkillFragments,
  onOpenWarehouse,
  onClose,
}) => {
  const { inspectItem, inspectOrb, inspectSkill, inspectHero, inspectGeneric } = useDetailInspect();
  const [topTab, setTopTab] = useState<'CHISO' | 'NON_CHISO' | 'BOOK_HALL'>('CHISO');
  const [rightFilter, setRightFilter] = useState<WarehouseCategoryFilter>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [targetHeroId, setTargetHeroId] = useState<string>(() => heroList[0]?.id ?? '');
  const [feedback, setFeedback] = useState<string | null>(null);

  const normOrbs = useMemo(() => normalizeOrbBag(orbBag), [orbBag]);

  const tiles = useMemo<WarehouseTileItem[]>(() => {
    const list: WarehouseTileItem[] = [];
    if (topTab === 'CHISO') {
      list.push(
        { id: 'res_food', name: '둔전 기장쌀', qty: food, category: 'OPS', img: SUPPLY_ART.supply, desc: '출정 군량 및 마구간 급여에 사용되는 치소 군량입니다.' },
        { id: 'res_wood', name: '삼나무', qty: wood, category: 'OPS', img: SUPPLY_ART.scroll, desc: '치소 시설 축성 및 진형 병기 제작 자재입니다.' },
        { id: 'res_iron', name: '정제 철광', qty: iron, category: 'OPS', img: SUPPLY_ART.jadeSeal, desc: '갑옷·무기 단조 및 병기감 증축 자재입니다.' },
        { id: 'res_stone', name: '화강 석재', qty: stone, category: 'OPS', img: SUPPLY_ART.jadeSeal, desc: '치소 성벽 방비 및 대시설 건축 석재입니다.' },
        { id: 'res_herb', name: '치소 약초', qty: herbs, category: 'OPS', img: SUPPLY_ART.supply, desc: '회복 군수품 조제 및 장수 부상 회복에 쓰입니다.' },
        { id: 'horse_feed', name: '특제 말 건초', qty: horseItems.feed, category: 'GROWTH', img: SUPPLY_ART.supply, desc: '군마 경험치를 높이는 말 먹이입니다.' },
        { id: 'horse_hoof', name: '일반 편자', qty: horseItems.hoof, category: 'GROWTH', img: SUPPLY_ART.jadeSeal, desc: '군마 발굽 단련 재료입니다.' },
        { id: 'horse_ticket', name: '군마 소환패', qty: horseItems.summonTicket, category: 'CHEST', img: SUPPLY_ART.scroll, desc: '치소 마구간에서 새 군마를 들이는 마패입니다.' }
      );
      for (const mid of WEAPON_CRAFT_MATERIAL_IDS) {
        const def = WEAPON_CRAFT_MATERIALS[mid];
        const q = weaponCraftMaterials[mid] ?? 0;
        if (q > 0) {
          list.push({
            id: `wmat_${mid}`,
            name: def.name,
            qty: q,
            category: 'FRAGMENT',
            img: SUPPLY_ART.jadeSeal,
            desc: def.description,
          });
        }
      }
      for (const [mid, q] of Object.entries(citadelWorkshopMaterials)) {
        const def = CITADEL_WORKSHOP_MATERIALS.find((m) => m.id === mid);
        if (def && (q ?? 0) > 0) {
          list.push({
            id: `cmat_${mid}`,
            name: def.name,
            qty: q ?? 0,
            category: 'FRAGMENT',
            img: SUPPLY_ART.jadeSeal,
            desc: def.description,
          });
        }
      }
      for (const [mid, q] of Object.entries(masterTreasureMaterials)) {
        const def = MASTER_TREASURE_MATERIALS[mid as MasterTreasureMaterialId];
        if (def && (q ?? 0) > 0) {
          list.push({
            id: `mmat_${mid}`,
            name: def.name,
            qty: q ?? 0,
            category: 'FRAGMENT',
            img: SUPPLY_ART.jadeSeal,
            desc: def.description,
          });
        }
      }
      for (const item of inventory) {
        const tpl = ITEM_TEMPLATES[item.templateId];
        if (!tpl) continue;
        list.push({
          id: item.instanceId,
          name: item.upgradeLevel > 0 ? `${tpl.name} +${item.upgradeLevel}` : tpl.name,
          qty: 1,
          category: 'CHEST',
          templateId: tpl.id,
          inventoryItem: item,
          desc: `${tpl.slot} 장비 (${RARITY_BADGE[tpl.rarity].label}) — 선택한 장수에게 바로 장착할 수 있습니다.`,
        });
      }
    } else if (topTab === 'NON_CHISO') {
      list.push(
        { id: 'nc_gold', name: '오수전·은화', qty: gold, category: 'OPS', img: SUPPLY_ART.jadeSeal, desc: '치소와 천하 상점에서 통용되는 은화입니다.' },
        { id: 'nc_stones', name: '제련석', qty: refinementStones, category: 'GROWTH', img: SUPPLY_ART.jadeSeal, desc: '장비 강화 및 신화 병기 제작에 쓰입니다.' },
        { id: 'nc_seals', name: '승급 인장', qty: promotionSeals, category: 'GROWTH', img: SUPPLY_ART.jadeSeal, desc: '장수 등급 승급에 필요한 무훈 인장입니다.' },
        { id: 'nc_manuals', name: '병종 교본', qty: classManuals, category: 'GROWTH', img: SUPPLY_ART.scroll, desc: '상위 병종 전직 및 신기 해금 교본입니다.' },
        { id: 'nc_wine', name: '궁중 두강주', qty: giftWine, category: 'GROWTH', img: SUPPLY_ART.supply, desc: '장수와의 친화도를 높이는 명주입니다.' },
        { id: 'nc_tickets', name: '명장 등용패', qty: recruitTickets, category: 'CHEST', img: SUPPLY_ART.scroll, desc: '모집에서 새 무장을 등용하는 인장패입니다.' },
        { id: 'nc_masterbooks', name: '명장 비결', qty: masterBooks, category: 'GROWTH', img: SUPPLY_ART.book, desc: '명장 각성 및 전용 육성에 쓰입니다.' },
        { id: 'nc_tokens', name: '패왕 징표', qty: warlordFactionTokens, category: 'OPS', img: SUPPLY_ART.jadeSeal, desc: '군웅·패왕 상점 교환 증표입니다.' },
        { id: 'nc_training', name: '연무 증표', qty: trainingTokens, category: 'OPS', img: SUPPLY_ART.jadeSeal, desc: '연무장 특성 강화 및 보급품 증표입니다.' },
        {
          id: 'nc_fragments',
          name: SKILL_FRAGMENT_NAME,
          qty: dismantledSkillFragments,
          category: 'FRAGMENT',
          img: SUPPLY_ART.scroll,
          isFragmentConverter: true,
          desc: `${SKILL_FRAGMENTS_PER_RANDOM_BOOK}개를 모으면 랜덤 비전 스킬 비서 1권으로 변환됩니다.`,
        }
      );
      for (const g of ORB_GRADES) {
        if (normOrbs[g] > 0) {
          list.push({
            id: `orb_${g}`,
            name: ORB_DEFS[g].name,
            qty: normOrbs[g],
            category: 'GROWTH',
            orbGrade: g,
            desc: ORB_DEFS[g].description,
          });
        }
      }
      for (const [hid, q] of Object.entries(heroMaterials)) {
        if (q > 0) {
          const hName = HERO_TEMPLATES[hid]?.name ?? hid;
          list.push({
            id: `hmat_${hid}`,
            name: `${hName} 무혼 조각`,
            qty: q,
            category: 'FRAGMENT',
            img: HERO_TEMPLATES[hid]?.portraitUrl,
            desc: `${hName} 무장의 승급·전용 인연에 쓰이는 장혼 조각입니다.`,
          });
        }
      }
    } else {
      for (const grade of ['LOW', 'MID', 'HIGH', 'LEGEND'] as MilitaryBookGrade[]) {
        const q = droppedMilitaryBooks[grade] ?? 0;
        const def = MILITARY_BOOK_DROPS[grade];
        list.push({
          id: `milbook_${grade}`,
          name: def.name.split(' (')[0],
          qty: q,
          category: 'GROWTH',
          img: SUPPLY_ART.book,
          milBookGrade: grade,
          desc: `${def.description} (보유 ${q}권)`,
        });
      }
      for (const [key, count] of Object.entries(storedSkillBooks)) {
        if (!count || count <= 0) continue;
        const parsed = parseSkillBookKey(key);
        if (!parsed) continue;
        const sk = SKILLS[parsed.skillId];
        if (!sk) continue;
        list.push({
          id: `skbook_${key}`,
          name: `${sk.name} (${getSkillBookGradeLabel(parsed.grade)})`,
          qty: count,
          category: 'CHEST',
          img: SUPPLY_ART.scroll,
          skillBook: { skillId: parsed.skillId, grade: parsed.grade, count },
          desc: sk.description,
        });
      }
    }
    return rightFilter === 'ALL' ? list : list.filter((i) => i.category === rightFilter);
  }, [
    topTab,
    rightFilter,
    food,
    wood,
    iron,
    stone,
    herbs,
    horseItems,
    weaponCraftMaterials,
    citadelWorkshopMaterials,
    masterTreasureMaterials,
    inventory,
    gold,
    refinementStones,
    promotionSeals,
    classManuals,
    giftWine,
    recruitTickets,
    masterBooks,
    warlordFactionTokens,
    trainingTokens,
    dismantledSkillFragments,
    normOrbs,
    heroMaterials,
    droppedMilitaryBooks,
    storedSkillBooks,
  ]);

  const selectedTile = useMemo(
    () => tiles.find((t) => t.id === selectedId) ?? tiles[0] ?? null,
    [tiles, selectedId]
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-1.5 sm:p-3 backdrop-blur-[2px]"
    >
      <div
        data-testid="chiso-warehouse-modal"
        onClick={(e) => e.stopPropagation()}
        className="@container w-full max-w-4xl max-h-[94dvh] flex flex-col rounded-xl bg-gradient-to-b from-[#2E2218] via-[#261C14] to-[#1D150F] border-2 border-[#8D6E45] shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden text-[#F4E6CE]"
      >
        {/* Title Bar */}
        <div className="shrink-0 flex items-center justify-between px-3 py-2 sm:px-4 sm:py-2.5 bg-gradient-to-r from-[#2A1E15] via-[#3A2B1E] to-[#2A1E15] border-b border-[#7B5D38]">
          <div className="w-7" />
          <h2 className="text-sm sm:text-lg font-extrabold tracking-wide text-[#FFE9BE] font-display whitespace-nowrap">
            창고
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#D1B890] hover:text-white hover:bg-[#423123] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Category Tabs (치소 / 비치소 / 병서고) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5 border-b border-[#554028] bg-[#211811]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                { id: 'CHISO', label: '치소' },
                { id: 'NON_CHISO', label: '비치소' },
                { id: 'BOOK_HALL', label: '병서고' },
              ] as const
            ).map((tab) => {
              const active = topTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`chiso-wh-tab-${tab.id.toLowerCase()}`}
                  onClick={() => {
                    setTopTab(tab.id);
                    setSelectedId(null);
                  }}
                  className={`px-4 py-1.5 rounded text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-gradient-to-b from-[#6B502F] to-[#4A361E] border border-[#DFB468] text-[#FFF0CA] shadow'
                      : 'bg-[#2C2118] border border-[#5D472E] text-[#BEA581] hover:text-[#FFE9C2]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {onOpenWarehouse && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWarehouse(topTab === 'BOOK_HALL' ? 'SKILL_BOOKS' : 'EQUIPMENT');
              }}
              className="px-3 py-1 rounded bg-[#3B2B1C] hover:bg-[#523B26] border border-[#9E7843] text-xs font-bold text-[#F5D689] whitespace-nowrap cursor-pointer"
            >
              상세 창고·연마 이동 →
            </button>
          )}
        </div>

        {feedback && (
          <div className="shrink-0 px-4 py-1.5 bg-[#2B2014] border-b border-[#8C6A3C] text-xs font-semibold text-[#FFE7AC]">
            {feedback}
          </div>
        )}

        {/* Main Split: Left 5-col Item Grid + Right Vertical Filter Column (IMG_8741) */}
        <div className="flex-1 min-h-0 flex gap-2.5 p-3.5 overflow-hidden">
          <div className="flex-1 min-h-0 overflow-y-auto pr-1">
            {tiles.length === 0 ? (
              <div className="h-48 rounded-lg bg-[#221911] border border-[#4D3B28] flex items-center justify-center text-xs text-[#A89272]">
                선택한 분류에 해당하는 보관 물품이 없습니다.
              </div>
            ) : (
              <div className="grid grid-cols-2 @sm:grid-cols-3 @xl:grid-cols-5 gap-2">
                {tiles.map((tile) => {
                  const isSel = selectedTile?.id === tile.id;
                  const tpl = tile.templateId ? ITEM_TEMPLATES[tile.templateId] : null;
                  const openTileDetail = () => {
                    if (tile.inventoryItem) {
                      inspectItem(tile.inventoryItem.templateId, tile.inventoryItem);
                    } else if (tpl) {
                      inspectItem(tpl.id);
                    } else if (tile.orbGrade) {
                      inspectOrb(tile.orbGrade);
                    } else if (tile.skillBook) {
                      inspectSkill(tile.skillBook.skillId);
                    } else if (tile.id.startsWith('hmat_')) {
                      inspectHero(tile.id.slice(5));
                    } else {
                      inspectGeneric({
                        title: tile.name,
                        subtitle: `보유 ${tile.qty.toLocaleString()}개`,
                        accentColor: '#E5BC66',
                        imageUrl: tile.img ?? SUPPLY_ART.jadeSeal,
                        summary: tile.desc,
                        sourceText: '치소 창고 보관함',
                      });
                    }
                  };
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => setSelectedId(tile.id)}
                      className={`rounded-lg p-2 flex flex-col items-center gap-1.5 border transition-all cursor-pointer ${
                        isSel
                          ? 'bg-[#463421] border-[#F5CF6E] ring-1 ring-[#DFB468]/60'
                          : 'bg-[#36291D] border-[#664D32] hover:border-[#A47D4A]'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-[#F8E7C5] truncate w-full text-center">
                        {tile.name}
                      </div>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(tile.id);
                          openTileDetail();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            openTileDetail();
                          }
                        }}
                        title={`${tile.name} 상세 보기`}
                        className="relative w-14 h-14 rounded border border-[#A88046] hover:border-[#FFE08A] bg-[#1B130C] flex items-center justify-center overflow-hidden cursor-pointer"
                      >
                        {tpl ? (
                          <ItemArt
                            src={tpl.imageUrl}
                            name={tpl.name}
                            rarity={tpl.rarity}
                            slot={tpl.slot}
                            weaponType={tpl.weaponType}
                            size="sm"
                          />
                        ) : tile.orbGrade ? (
                          <OrbArt grade={tile.orbGrade} size="sm" />
                        ) : (
                          <SmartImg
                            src={tile.img ?? SUPPLY_ART.jadeSeal}
                            alt={tile.name}
                            className="w-full h-full object-cover"
                            style={tile.id.startsWith('hmat_') && tile.img ? getPortraitImgStyle(tile.img, 'square') : undefined}
                          />
                        )}
                        <span className="absolute bottom-0.5 right-1 text-[11px] font-black font-mono-num text-[#FFF8E6] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                          {tile.qty.toLocaleString()}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Vertical Filter Buttons (전부 / 보물상자 / 작전 / 육성 / 조각) */}
          <div className="shrink-0 w-20 @xl:w-24 flex flex-col gap-1.5">
            {(
              [
                { id: 'ALL', label: '전부' },
                { id: 'CHEST', label: '보물상자' },
                { id: 'OPS', label: '작전' },
                { id: 'GROWTH', label: '육성' },
                { id: 'FRAGMENT', label: '조각' },
              ] as const
            ).map((f) => {
              const active = rightFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRightFilter(f.id)}
                  className={`py-2 px-2 rounded border text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                    active
                      ? 'bg-gradient-to-b from-[#6F5330] to-[#4A361E] border-[#E0B566] text-[#FFF1CF] shadow'
                      : 'bg-[#2C2118] border-[#59442C] text-[#BEA683] hover:text-[#FFE9C2]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Item Inspector & Action Bar */}
        {selectedTile && (
          <div className="shrink-0 px-4 py-2.5 bg-[#1B130C] border-t border-[#59442C] flex flex-col @xl:flex-row @xl:items-center justify-between gap-2.5">
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-extrabold text-[#FFE5A8]">
                {selectedTile.name}{' '}
                <span className="font-mono-num text-[#BFA885]">(보유 {selectedTile.qty.toLocaleString()})</span>
              </div>
              <p className="text-[11px] text-[#CEB896] truncate">{selectedTile.desc}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {(selectedTile.inventoryItem ||
                selectedTile.milBookGrade ||
                selectedTile.skillBook) &&
                heroList.length > 0 && (
                  <select
                    aria-label="적용 장수 선택"
                    value={targetHeroId}
                    onChange={(e) => setTargetHeroId(e.target.value)}
                    className="px-2 py-1.5 rounded bg-[#2A1F16] border border-[#725737] text-xs text-[#F9E7C4] cursor-pointer"
                  >
                    {heroList.map((h) => (
                      <option key={h.id} value={h.id}>
                        {HERO_TEMPLATES[h.id]?.name ?? h.id} (Lv.{h.level})
                      </option>
                    ))}
                  </select>
                )}

              {selectedTile.inventoryItem && onEquipItem && targetHeroId && (
                <button
                  type="button"
                  onClick={() => {
                    const tpl = ITEM_TEMPLATES[selectedTile.inventoryItem!.templateId];
                    if (!tpl) return;
                    onEquipItem(targetHeroId, tpl.slot, selectedTile.inventoryItem!.instanceId);
                    setFeedback(
                      `${HERO_TEMPLATES[targetHeroId]?.name ?? targetHeroId}에게 [${selectedTile.name}] 장착 완료!`
                    );
                  }}
                  className="px-3 py-1.5 rounded bg-[#8C652D] hover:bg-[#A67936] border border-[#DFB468] text-xs font-bold text-[#FFF3D6] cursor-pointer whitespace-nowrap"
                >
                  선택 장수 장착
                </button>
              )}

              {selectedTile.milBookGrade && onConsumeMilitaryBook && targetHeroId && (
                <button
                  type="button"
                  disabled={selectedTile.qty <= 0}
                  onClick={() =>
                    setFeedback(onConsumeMilitaryBook(targetHeroId, selectedTile.milBookGrade!))
                  }
                  className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                    selectedTile.qty > 0
                      ? 'bg-[#2E7D5B] hover:bg-[#38966E] text-white cursor-pointer'
                      : 'bg-[#282018] text-[#7D6C56] cursor-not-allowed'
                  }`}
                >
                  병서 수련 사용
                </button>
              )}

              {selectedTile.skillBook && onUseStoredSkillBook && targetHeroId && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setFeedback(
                        onUseStoredSkillBook(
                          selectedTile.skillBook!.skillId,
                          selectedTile.skillBook!.grade,
                          targetHeroId
                        )
                      )
                    }
                    className="px-3 py-1.5 rounded bg-[#2E7D5B] hover:bg-[#38966E] text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                  >
                    장수 전수
                  </button>
                  {onDismantleSkillBook && (
                    <button
                      type="button"
                      onClick={() =>
                        setFeedback(
                          onDismantleSkillBook(
                            selectedTile.skillBook!.skillId,
                            selectedTile.skillBook!.grade,
                            1
                          )
                        )
                      }
                      className="px-3 py-1.5 rounded bg-[#5F2924] hover:bg-[#7A342E] text-xs font-bold text-[#FFDAD4] cursor-pointer whitespace-nowrap"
                    >
                      1권 분해
                    </button>
                  )}
                </>
              )}

              {selectedTile.isFragmentConverter && onConvertSkillFragments && (
                <button
                  type="button"
                  disabled={dismantledSkillFragments < SKILL_FRAGMENTS_PER_RANDOM_BOOK}
                  onClick={() => setFeedback(onConvertSkillFragments().message)}
                  className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                    dismantledSkillFragments >= SKILL_FRAGMENTS_PER_RANDOM_BOOK
                      ? 'bg-[#8C652D] hover:bg-[#A67936] text-[#FFF3D6] cursor-pointer'
                      : 'bg-[#282018] text-[#7D6C56] cursor-not-allowed'
                  }`}
                >
                  비서 변환 ({SKILL_FRAGMENTS_PER_RANDOM_BOOK}조각)
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. 기진각 (보물창고 · 군기공방 · 치소 정청 집무) 중첩 메뉴 모달
 * ========================================================================== */
interface ChisoGijingakModalProps {
  initialSection: 'TREASURE' | 'WORKSHOP' | 'COUNCIL';
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  refinementStones: number;
  buildings: Record<BuildingId, number>;
  roster: Record<string, HeroInstance>;
  citadelMasterForgeInvestment: number;
  masterTreasureMaterials: Partial<Record<MasterTreasureMaterialId, number>>;
  masterTreasures: MasterTreasureInstance[];
  equippedMasterTreasures: Partial<Record<MasterTreasureSlotId, string>>;
  weaponCraftMaterials: Partial<Record<WeaponCraftMaterialId, number>>;
  formationWeaponLevels: Partial<Record<FormationWeaponId, number>>;
  orbBag: OrbBag;
  citadelAffairsUsed: Partial<Record<CitadelAffairId, boolean>>;
  citadelTaxLevyUsedToday: boolean;
  citadelReliefUsedToday: boolean;
  citadelDefenseDoneToday: boolean;
  citadelActiveIncidentId: string | null;
  citadelIncidentResolvedToday: boolean;
  citadelDefenseMission: MissionDef;
  citadelPublicOrder: number;
  citadelPopularSupport: number;
  onInvestMasterForge?: () => string;
  onCraftMasterTreasure?: (slotId: MasterTreasureSlotId) => string;
  onEnhanceMasterTreasure?: (treasureId: string) => string;
  onEquipMasterTreasure?: (slotId: MasterTreasureSlotId, treasureId: string | undefined) => string;
  onProduceOrbs?: (count: 1 | 5) => { ok: boolean; rolledGrades: OrbGrade[]; reason?: string };
  onCraftWeaponMaterial?: (materialId: WeaponCraftMaterialId, qty?: number) => string;
  onUpgradeFormationWeapon?: (weaponId: FormationWeaponId) => string;
  onPerformCitadelAffair?: (affairId: CitadelAffairId) => string;
  onPerformCitadelCivicAction?: (actionId: CitadelCivicActionId) => string;
  onResolveCitadelIncident?: (choice: 'A' | 'B') => string;
  onStartCitadelDefense?: (mission: MissionDef) => void;
  onJumpToCitadelTab: (tab: 'COUNCIL' | 'CRAFT') => void;
  onClose: () => void;
}

export const ChisoGijingakModal: React.FC<ChisoGijingakModalProps> = ({
  initialSection,
  gold,
  wood,
  iron,
  stone,
  refinementStones,
  buildings,
  citadelMasterForgeInvestment,
  masterTreasureMaterials,
  masterTreasures,
  equippedMasterTreasures,
  weaponCraftMaterials,
  formationWeaponLevels,
  orbBag,
  citadelAffairsUsed,
  citadelTaxLevyUsedToday,
  citadelReliefUsedToday,
  citadelDefenseDoneToday,
  citadelActiveIncidentId,
  citadelIncidentResolvedToday,
  citadelDefenseMission,
  citadelPublicOrder,
  citadelPopularSupport,
  onInvestMasterForge,
  onCraftMasterTreasure,
  onEnhanceMasterTreasure,
  onEquipMasterTreasure,
  onProduceOrbs,
  onCraftWeaponMaterial,
  onUpgradeFormationWeapon,
  onPerformCitadelAffair,
  onPerformCitadelCivicAction,
  onResolveCitadelIncident,
  onStartCitadelDefense,
  onJumpToCitadelTab,
  onClose,
}) => {
  const { inspectMasterTreasure, inspectOrb, inspectFormationWeapon, inspectGeneric } = useDetailInspect();
  const [section, setSection] = useState<'TREASURE' | 'WORKSHOP' | 'COUNCIL'>(initialSection);
  const [feedback, setFeedback] = useState<string | null>(null);

  const forgeEval = useMemo(
    () => evaluateCitadelMasterForge(buildings, citadelMasterForgeInvestment),
    [buildings, citadelMasterForgeInvestment]
  );
  const normOrbs = useMemo(() => normalizeOrbBag(orbBag), [orbBag]);
  const totalLv = useMemo(() => getCitadelTotalLevel(buildings), [buildings]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-1.5 sm:p-3 backdrop-blur-[2px]"
    >
      <div
        data-testid="chiso-gijingak-modal"
        onClick={(e) => e.stopPropagation()}
        className="@container w-full max-w-4xl max-h-[94dvh] flex flex-col rounded-xl bg-gradient-to-b from-[#2E2218] via-[#261C14] to-[#1D150F] border-2 border-[#8D6E45] shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden text-[#F4E6CE]"
      >
        <div className="shrink-0 flex items-center justify-between px-3 py-2 sm:px-4 sm:py-2.5 bg-gradient-to-r from-[#2A1E15] via-[#3A2B1E] to-[#2A1E15] border-b border-[#7B5D38]">
          <div className="flex items-center gap-2 min-w-0">
            <Hammer className="w-4 h-4 text-[#F2C15A] shrink-0" />
            <h2 className="text-sm sm:text-lg font-extrabold text-[#FFE9BE] font-display truncate">
              기진각 · 보물창고 · 치소 정청
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#D1B890] hover:text-white hover:bg-[#423123] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nested sub-menu tabs */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5 border-b border-[#554028] bg-[#211811]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                { id: 'TREASURE', label: '보물창고 · 명장보물' },
                { id: 'WORKSHOP', label: '군기공방 · 보옥·병기' },
                { id: 'COUNCIL', label: '치소 정청 · 집무·방어전' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSection(t.id)}
                className={`px-3.5 py-1.5 rounded text-xs font-bold whitespace-nowrap cursor-pointer ${
                  section === t.id
                    ? 'bg-gradient-to-b from-[#6B502F] to-[#4A361E] border border-[#DFB468] text-[#FFF0CA]'
                    : 'bg-[#2C2118] border border-[#5D472E] text-[#BEA581] hover:text-[#FFE9C2]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpToCitadelTab(section === 'COUNCIL' ? 'COUNCIL' : 'CRAFT');
            }}
            className="px-3 py-1 rounded bg-[#3B2B1C] hover:bg-[#523B26] border border-[#9E7843] text-xs font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
          >
            정청 상세 탭에서 보기 →
          </button>
        </div>

        {feedback && (
          <div className="shrink-0 px-4 py-2 bg-[#2B2014] border-b border-[#8C6A3C] text-xs font-semibold text-[#FFE7AC]">
            {feedback}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 @xl:p-4 space-y-3">
          <div className="rounded-lg bg-gradient-to-r from-[#3D1614] via-[#2A1414] to-[#1E1312] border border-[#EF4444]/65 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#FFE4DC]">
              <strong className="text-[#FF8566]">신화(MYTHIC) 보물 제작 전용 안내:</strong> 신화 등급 장비는 치소 공방 탭에서 치소 전용 재료로 직접 단조합니다.
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpToCitadelTab('CRAFT');
              }}
              className="px-2.5 py-1 rounded bg-[#991B1B] hover:bg-[#B91C1C] border border-[#FCA5A5]/70 text-[11px] font-extrabold text-[#FFF1EE] cursor-pointer whitespace-nowrap"
            >
              치소 신화 공방 열기 →
            </button>
          </div>
          {section === 'TREASURE' && (
            <div className="space-y-3">
              <div className="rounded-lg bg-[#231A12] border border-[#6E5436] p-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-[#FFE5A8]">
                    치소 명장 공방 수준: [{forgeEval.qualityLabel}] (투자 {citadelMasterForgeInvestment}/{MAX_CITADEL_MASTER_FORGE_INVESTMENT})
                  </div>
                  <div className="text-[11px] text-[#C8B290]">
                    보유 보물 재료: 천외운철 {masterTreasureMaterials.celestial_meteor_iron ?? 0} · 적운비단{' '}
                    {masterTreasureMaterials.crimson_cloud_silk ?? 0} · 태극내단{' '}
                    {masterTreasureMaterials.taiji_spirit_core ?? 0} · 명장선옥{' '}
                    {masterTreasureMaterials.master_forge_jade ?? 0}
                  </div>
                </div>
                {onInvestMasterForge && (
                  <button
                    type="button"
                    onClick={() => setFeedback(onInvestMasterForge())}
                    className="px-3 py-1.5 rounded bg-[#8C652D] hover:bg-[#A67936] border border-[#DFB468] text-xs font-bold text-[#FFF3D6] cursor-pointer whitespace-nowrap"
                  >
                    공방 투자 강화
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
                {(['myeonggeom', 'gitteol', 'bomu'] as MasterTreasureSlotId[]).map((slotId) => {
                  const def = MASTER_TREASURE_SLOT_DEFS[slotId];
                  const craftCost = getMasterTreasureCraftCost(
                    slotId,
                    buildings,
                    citadelMasterForgeInvestment
                  );
                  const ownedSlot = masterTreasures.filter((mt) => mt.slotId === slotId);
                  const equippedId = equippedMasterTreasures[slotId];
                  return (
                    <div
                      key={slotId}
                      className="rounded-lg bg-[#2A1F16] border border-[#664E33] p-3 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => inspectMasterTreasure(undefined, slotId)}
                          className="w-full flex items-center justify-between cursor-pointer hover:opacity-90"
                        >
                          <span className="text-xs font-extrabold underline decoration-dotted" style={{ color: def.accentColor }}>
                            {def.name} ({def.hanja})
                          </span>
                          <span className="text-[10.5px] font-mono-num text-[#DFCAA2]">
                            보유 {ownedSlot.length}점
                          </span>
                        </button>
                        <p className="text-[11px] text-[#BFA885] mt-1">{def.roleSummary}</p>
                        {ownedSlot.slice(0, 2).map((mt) => {
                          const isEq = equippedId === mt.instanceId;
                          const st = getMasterTreasureEffectiveStats(mt);
                          const enhCost = getMasterTreasureEnhanceCost(mt);
                          return (
                            <div
                              key={mt.instanceId}
                              className="mt-2 p-2 rounded bg-[#1B130C] border border-[#4D3B28] space-y-1"
                            >
                              <button
                                type="button"
                                onClick={() => inspectMasterTreasure(mt, slotId)}
                                className="w-full flex items-center justify-between text-[11px] text-left cursor-pointer hover:underline"
                              >
                                <span className="font-bold text-[#FFF0CE] truncate">
                                  {mt.name} +{mt.enhancementLevel}
                                </span>
                                <span className="text-[#7BE3B0] font-mono-num">
                                  {isEq ? '장착 중' : '보관'}
                                </span>
                              </button>
                              <div className="text-[10px] text-[#C8B290]">
                                공+{st.atk} · 방+{st.def} · 병력+{st.hp}
                              </div>
                              <div className="flex items-center gap-1.5 pt-1">
                                {onEquipMasterTreasure && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setFeedback(
                                        onEquipMasterTreasure(slotId, isEq ? undefined : mt.instanceId)
                                      )
                                    }
                                    className="px-2 py-0.5 rounded bg-[#3A2B1D] hover:bg-[#523B26] border border-[#9E7843] text-[10.5px] font-bold text-[#F5D689] cursor-pointer"
                                  >
                                    {isEq ? '해제' : '장착'}
                                  </button>
                                )}
                                {onEnhanceMasterTreasure && enhCost && (
                                  <button
                                    type="button"
                                    onClick={() => setFeedback(onEnhanceMasterTreasure(mt.instanceId))}
                                    className="px-2 py-0.5 rounded bg-[#274A36] hover:bg-[#326146] text-[10.5px] font-bold text-[#D9FFE8] cursor-pointer"
                                  >
                                    연마 (은{enhCost.gold})
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {onCraftMasterTreasure && (
                        <button
                          type="button"
                          onClick={() => setFeedback(onCraftMasterTreasure(slotId))}
                          className="w-full py-1.5 px-2 rounded bg-[#7C5A2D] hover:bg-[#997039] border border-[#DFB468] text-xs font-bold text-[#FFF2D4] cursor-pointer"
                        >
                          {def.name} 단조 (은화 {craftCost.gold})
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {section === 'WORKSHOP' && (
            <div className="space-y-3">
              {/* 성혼보주 생산 */}
              <div className="rounded-lg bg-[#231A12] border border-[#6E5436] p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-1">
                    <div className="text-xs font-extrabold text-[#D8B4FE]">
                      치소 성혼보주 연성 (보유 총 {ORB_GRADES.reduce((s, g) => s + normOrbs[g], 0)}개)
                    </div>
                    <div className="text-[11px] font-mono-num text-[#C8B290]">
                      1회 비용: 은화 {ORB_CITADEL_CRAFT_COST.gold} · 목{ORB_CITADEL_CRAFT_COST.wood} · 철
                      {ORB_CITADEL_CRAFT_COST.iron} · 석{ORB_CITADEL_CRAFT_COST.stone}
                    </div>
                  </div>
                  {onProduceOrbs && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const res = onProduceOrbs(1);
                          setFeedback(
                            res.ok
                              ? `성혼보주 [${ORB_DEFS[res.rolledGrades[0]]?.name}] 1개 연성 완료!`
                              : res.reason ?? '자원이 부족합니다.'
                          );
                        }}
                        className="px-3 py-1.5 rounded bg-[#4A2E66] hover:bg-[#613C87] border border-[#A875D9] text-xs font-bold text-[#F3E2FF] cursor-pointer"
                      >
                        1회 연성
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = onProduceOrbs(5);
                          setFeedback(
                            res.ok
                              ? `성혼보주 ${res.rolledGrades.length}개 일괄 연성 완료!`
                              : res.reason ?? '자원이 부족합니다.'
                          );
                        }}
                        className="px-3 py-1.5 rounded bg-[#6E4499] hover:bg-[#8554B8] border border-[#C596F5] text-xs font-bold text-white cursor-pointer"
                      >
                        5회 연성
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#4B3A29]">
                  {ORB_GRADES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => inspectOrb(g)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#18111E] border border-[#4E3566] hover:border-[#C084FC] text-[10.5px] font-bold text-[#E9D5FF] cursor-pointer"
                    >
                      <OrbArt grade={g} size="xs" />
                      <span>{normOrbs[g]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 진형 무기 제작 */}
              <div className="grid grid-cols-2 @md:grid-cols-4 gap-2">
                {WEAPON_CRAFT_MATERIAL_IDS.map((mid) => {
                  const def = WEAPON_CRAFT_MATERIALS[mid];
                  const qty = weaponCraftMaterials[mid] ?? 0;
                  return (
                    <div
                      key={mid}
                      className="rounded-lg bg-[#2A1F16] border border-[#5D452B] p-2.5 flex flex-col justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          inspectGeneric({
                            title: def.name,
                            hanja: def.hanja,
                            subtitle: `단조 자재 · 보유 ${qty}개`,
                            accentColor: '#FFE5A8',
                            imageUrl: SUPPLY_ART.jadeSeal,
                            summary: def.description,
                            sourceText: '치소 병기감 제작 · 전역 드롭',
                          })
                        }
                        className="text-left cursor-pointer hover:opacity-90"
                      >
                        <div className="text-xs font-bold text-[#FFE5A8] flex items-center justify-between">
                          <span className="hover:underline">{def.name}</span>
                          <span className="font-mono-num text-[#7BE3B0]">x{qty}</span>
                        </div>
                        <div className="text-[10.5px] text-[#BEA581] mt-0.5">{def.hanja}</div>
                      </button>
                      {onCraftWeaponMaterial && (
                        <button
                          type="button"
                          onClick={() => setFeedback(onCraftWeaponMaterial(mid, 1))}
                          className="w-full py-1 rounded bg-[#3B2B1C] hover:bg-[#523B26] border border-[#9E7843] text-[11px] font-bold text-[#F5D689] cursor-pointer"
                        >
                          1개 제작
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                {FORMATION_WEAPON_DEFS.slice(0, 6).map((fw) => {
                  const curLv = formationWeaponLevels[fw.id] ?? 0;
                  const cost = getFormationWeaponUpgradeCost(fw.id, curLv);
                  return (
                    <div
                      key={fw.id}
                      className="rounded-lg bg-[#231A12] border border-[#5D452B] p-2.5 flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => inspectFormationWeapon(fw.id)}
                        className="min-w-0 text-left cursor-pointer hover:opacity-90"
                      >
                        <div className="text-xs font-bold text-[#F8E7C2] truncate hover:underline">
                          {fw.name} <span className="font-mono-num text-[#F2C15A]">Lv.{curLv}/{fw.maxLevel}</span>
                        </div>
                        <div className="text-[10.5px] text-[#7BE3B0] truncate">{fw.categoryLabel}</div>
                      </button>
                      {onUpgradeFormationWeapon && curLv < fw.maxLevel && (
                        <button
                          type="button"
                          onClick={() => setFeedback(onUpgradeFormationWeapon(fw.id))}
                          className="px-2.5 py-1 rounded bg-[#7C5A2D] hover:bg-[#997039] text-[11px] font-bold text-[#FFF2D4] whitespace-nowrap cursor-pointer shrink-0"
                        >
                          강화 (은{cost.gold})
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {section === 'COUNCIL' && (
            <div className="space-y-3">
              {/* 일일 내정 집무 */}
              <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
                {CITADEL_AFFAIRS.map((aff) => {
                  const done = Boolean(citadelAffairsUsed[aff.id]);
                  const y = getCitadelAffairYields(buildings, aff.id, {});
                  return (
                    <div
                      key={aff.id}
                      className="rounded-lg bg-[#2A1F16] border border-[#664E33] p-3 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-extrabold text-[#FFE5A8]">{aff.name}</div>
                        <p className="text-[11px] text-[#C8B290] mt-0.5">{aff.description}</p>
                        <div className="text-[10.5px] font-mono-num text-[#7BE3B0] mt-1">
                          총 치소 Lv.{totalLv} 기준 산출 · 비용 은화 {y.goldCost}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={done || gold < y.goldCost || !onPerformCitadelAffair}
                        onClick={() =>
                          onPerformCitadelAffair && setFeedback(onPerformCitadelAffair(aff.id))
                        }
                        className={`w-full py-1.5 rounded text-xs font-bold ${
                          done
                            ? 'bg-[#221A13] text-[#7D6C56] cursor-not-allowed'
                            : gold >= y.goldCost && onPerformCitadelAffair
                            ? 'bg-[#8C652D] hover:bg-[#A67936] text-[#FFF3D6] cursor-pointer'
                            : 'bg-[#282018] text-[#7D6C56] cursor-not-allowed'
                        }`}
                      >
                        {done ? '금일 집무 완료' : '집무 실행'}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* 비상 정무 + 방어전 */}
              <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
                <div className="rounded-lg bg-[#231A12] border border-[#664E33] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#FFE5A8]">
                    <span>민생 비상 정무</span>
                    <span className="font-mono-num text-[#7BE3B0]">
                      치안 {citadelPublicOrder} · 민심 {citadelPopularSupport}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {onPerformCitadelCivicAction && (
                      <>
                        <button
                          type="button"
                          disabled={citadelTaxLevyUsedToday}
                          onClick={() => setFeedback(onPerformCitadelCivicAction('TAX_LEVY'))}
                          className={`flex-1 py-1.5 rounded text-xs font-bold ${
                            citadelTaxLevyUsedToday
                              ? 'bg-[#221A13] text-[#7D6C56]'
                              : 'bg-[#7A3528] hover:bg-[#944233] text-[#FFE8DF] cursor-pointer'
                          }`}
                        >
                          {citadelTaxLevyUsedToday ? '징수 완료' : '군자금 징수'}
                        </button>
                        <button
                          type="button"
                          disabled={citadelReliefUsedToday || wood < 35 || gold < 120}
                          onClick={() => setFeedback(onPerformCitadelCivicAction('GRAIN_RELIEF'))}
                          className={`flex-1 py-1.5 rounded text-xs font-bold ${
                            citadelReliefUsedToday || wood < 35 || gold < 120
                              ? 'bg-[#221A13] text-[#7D6C56]'
                              : 'bg-[#2E7D5B] hover:bg-[#38966E] text-white cursor-pointer'
                          }`}
                        >
                          {citadelReliefUsedToday ? '진휼 완료' : '개창 민심 진휼'}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="rounded-lg bg-[#2B1815] border border-[#7D3A30] p-3 flex flex-col justify-between gap-2">
                  <div className="text-xs font-extrabold text-[#FFE3DB]">
                    {citadelDefenseMission.title}
                  </div>
                  {onStartCitadelDefense && (
                    <button
                      type="button"
                      disabled={citadelDefenseDoneToday}
                      onClick={() => {
                        onClose();
                        onStartCitadelDefense(citadelDefenseMission);
                      }}
                      className={`w-full py-1.5 rounded text-xs font-bold ${
                        citadelDefenseDoneToday
                          ? 'bg-[#221A13] text-[#7D6C56]'
                          : 'bg-gradient-to-r from-[#B83B28] to-[#8C2418] hover:brightness-110 text-white cursor-pointer'
                      }`}
                    >
                      {citadelDefenseDoneToday ? '금일 치소 방어전 완료' : '치소 성벽 방어전 출격'}
                    </button>
                  )}
                </div>
              </div>

              {citadelActiveIncidentId && !citadelIncidentResolvedToday && onResolveCitadelIncident && (
                (() => {
                  const inc =
                    CITADEL_RPG_INCIDENTS.find((i) => i.id === citadelActiveIncidentId) ??
                    CITADEL_RPG_INCIDENTS[0];
                  return (
                    <div className="rounded-lg bg-[#241A12] border border-[#D4A853]/70 p-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-[#FFE5A8]">
                          [금일 돌발 사건] {inc.title}
                        </div>
                        <div className="text-[11px] text-[#C8B290]">{inc.description}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setFeedback(onResolveCitadelIncident('A'))}
                          className="px-2.5 py-1 rounded bg-[#7C5A2D] hover:bg-[#997039] text-xs font-bold text-[#FFF2D4] cursor-pointer"
                        >
                          {inc.optionA.label}
                        </button>
                        <button
                          type="button"
                          onClick={() => setFeedback(onResolveCitadelIncident('B'))}
                          className="px-2.5 py-1 rounded bg-[#27405A] hover:bg-[#325478] text-xs font-bold text-[#D9ECFF] cursor-pointer"
                        >
                          {inc.optionB.label}
                        </button>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. 선오 (선오 · 태학 · 군현 파견 · 지휘 군령 · 마구) 중첩 메뉴 모달
 * ========================================================================== */
interface ChisoSeonoModalProps {
  initialSection: 'TAEHAK' | 'DISPATCH' | 'COMMAND' | 'STABLE';
  gold: number;
  food: number;
  buildings: Record<BuildingId, number>;
  roster: Record<string, HeroInstance>;
  horses: HorseInstance[];
  horseItems: HorseItemBag;
  familyChronicle?: FamilyChronicleState;
  citadelDispatches: CitadelDispatchSlot[];
  expeditionRationMode: ExpeditionRationMode;
  citadelPolicy: CitadelPolicyId;
  citadelReadinessStance: CitadelReadinessStanceId;
  activeCitadelStratagemOp: CitadelStratagemOpId | null;
  onEducateChildAtTaehak?: (lineageId: string, curriculumId?: TaehakCurriculumId) => string;
  onAssignCitadelDispatch?: (missionId: CitadelDispatchMissionId, heroId: string) => string;
  onCancelCitadelDispatch?: (heroId: string) => string;
  onChangeRationMode?: (mode: ExpeditionRationMode) => void;
  onChangeCitadelPolicy?: (policyId: CitadelPolicyId) => void;
  onChangeCitadelReadinessStance?: (stanceId: CitadelReadinessStanceId) => string;
  onLaunchCitadelStratagemOp?: (opId: CitadelStratagemOpId) => string;
  onSummonHorse?: () => void;
  onFeedHorse?: (horseId: string) => void;
  onFeedHorseWithFood?: (horseId: string) => string;
  onOpenInteraction?: () => void;
  onJumpToCitadelTab: (tab: 'MAP' | 'COUNCIL' | 'STRATEGY' | 'STABLE') => void;
  onClose: () => void;
}

export const ChisoSeonoModal: React.FC<ChisoSeonoModalProps> = ({
  initialSection,
  gold,
  food,
  buildings,
  roster,
  horses,
  horseItems,
  familyChronicle,
  citadelDispatches,
  expeditionRationMode,
  citadelPolicy,
  citadelReadinessStance,
  activeCitadelStratagemOp,
  onEducateChildAtTaehak,
  onAssignCitadelDispatch,
  onCancelCitadelDispatch,
  onChangeRationMode,
  onChangeCitadelPolicy,
  onChangeCitadelReadinessStance,
  onLaunchCitadelStratagemOp,
  onSummonHorse,
  onFeedHorse,
  onFeedHorseWithFood,
  onOpenInteraction,
  onJumpToCitadelTab,
  onClose,
}) => {
  const { inspectHorse } = useDetailInspect();
  const [section, setSection] = useState<'TAEHAK' | 'DISPATCH' | 'COMMAND' | 'STABLE'>(
    initialSection
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selectedCurriculum, setSelectedCurriculum] = useState<TaehakCurriculumId>(
    Object.values(TAEHAK_CURRICULA)[0]?.id ?? 'MARTIAL_DRILL'
  );
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [dispatchHeroId, setDispatchHeroId] = useState<string>(() => heroList[0]?.id ?? '');

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-1.5 sm:p-3 backdrop-blur-[2px]"
    >
      <div
        data-testid="chiso-seono-modal"
        onClick={(e) => e.stopPropagation()}
        className="@container w-full max-w-4xl max-h-[94dvh] flex flex-col rounded-xl bg-gradient-to-b from-[#2E2218] via-[#261C14] to-[#1D150F] border-2 border-[#8D6E45] shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden text-[#F4E6CE]"
      >
        <div className="shrink-0 flex items-center justify-between px-3 py-2 sm:px-4 sm:py-2.5 bg-gradient-to-r from-[#2A1E15] via-[#3A2B1E] to-[#2A1E15] border-b border-[#7B5D38]">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-[#F2C15A] shrink-0" />
            <h2 className="text-sm sm:text-lg font-extrabold text-[#FFE9BE] font-display truncate">
              선오 · 가문 태학 · 지휘 군령 · 마구간
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#D1B890] hover:text-white hover:bg-[#423123] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5 border-b border-[#554028] bg-[#211811]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                { id: 'TAEHAK', label: '선오 · 가문 태학' },
                { id: 'DISPATCH', label: '군현 파견 · 군량 배급' },
                { id: 'COMMAND', label: '지휘 스킬 · 군령·정책' },
                { id: 'STABLE', label: `마구 · 군마 (${horses.length}필)` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSection(t.id)}
                className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap cursor-pointer ${
                  section === t.id
                    ? 'bg-gradient-to-b from-[#6B502F] to-[#4A361E] border border-[#DFB468] text-[#FFF0CA]'
                    : 'bg-[#2C2118] border border-[#5D472E] text-[#BEA581] hover:text-[#FFE9C2]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpToCitadelTab(
                section === 'COMMAND'
                  ? 'STRATEGY'
                  : section === 'STABLE'
                  ? 'STABLE'
                  : section === 'DISPATCH'
                  ? 'COUNCIL'
                  : 'MAP'
              );
            }}
            className="px-3 py-1 rounded bg-[#3B2B1C] hover:bg-[#523B26] border border-[#9E7843] text-xs font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
          >
            상세 탭으로 이동 →
          </button>
        </div>

        {feedback && (
          <div className="shrink-0 px-4 py-2 bg-[#2B2014] border-b border-[#8C6A3C] text-xs font-semibold text-[#FFE7AC]">
            {feedback}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 @xl:p-4 space-y-3">
          {section === 'TAEHAK' && (
            <div className="space-y-3">
              <div className="rounded-lg bg-[#231A12] border border-[#6E5436] p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-[#FFE5A8]">
                    치소 태학 교육 과정 선택 (태학 Lv.{buildings.war_academy ?? 0})
                  </div>
                  <div className="text-[11px] text-[#C8B290]">
                    해금된 가문 후계자에게 경전·병법을 수학시켜 가문 유니온 위력을 끌어올립니다.
                  </div>
                </div>
                {onOpenInteraction && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenInteraction();
                    }}
                    className="px-3 py-1.5 rounded bg-[#4A3721] hover:bg-[#62492C] border border-[#C79B56] text-xs font-bold text-[#FFF0CE] cursor-pointer"
                  >
                    인연·가문 전당 열기 →
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {Object.values(TAEHAK_CURRICULA).map((curr) => (
                  <button
                    key={curr.id}
                    type="button"
                    onClick={() => setSelectedCurriculum(curr.id)}
                    className={`px-2.5 py-1 rounded text-xs font-bold border cursor-pointer ${
                      selectedCurriculum === curr.id
                        ? 'bg-[#6B502F] border-[#DFB468] text-[#FFF0CA]'
                        : 'bg-[#2A1F16] border-[#59442C] text-[#BEA581]'
                    }`}
                  >
                    {curr.name} (은{curr.goldCost})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
                {FAMILY_LINEAGES.slice(0, 6).map((lin) => {
                  const childState = familyChronicle?.children?.[lin.id];
                  const unlocked = Boolean(childState?.unlocked);
                  return (
                    <div
                      key={lin.id}
                      className="rounded-lg bg-[#2A1F16] border border-[#664E33] p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#FFE5A8] truncate">
                          {lin.houseName}
                        </div>
                        <div className="text-[11px] text-[#C8B290]">
                          {unlocked
                            ? `${lin.childDefaultName} Lv.${childState?.level ?? 1} · ${lin.specialtyLabel}`
                            : `${lin.childDefaultName} (인연 교류에서 해금 필요)`}
                        </div>
                      </div>
                      {onEducateChildAtTaehak && (
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() =>
                            setFeedback(onEducateChildAtTaehak(lin.id, selectedCurriculum))
                          }
                          className={`px-3 py-1.5 rounded text-xs font-bold shrink-0 ${
                            unlocked
                              ? 'bg-[#2E7D5B] hover:bg-[#38966E] text-white cursor-pointer'
                              : 'bg-[#221A13] text-[#7D6C56] cursor-not-allowed'
                          }`}
                        >
                          {unlocked ? '태학 수학' : '미해금'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {section === 'DISPATCH' && (
            <div className="space-y-3">
              {/* 출정 군량 배급 모드 */}
              <div className="rounded-lg bg-[#231A12] border border-[#6E5436] p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#FFE5A8]">
                  <span>출정 군량 배급 태세</span>
                  <span className="font-mono-num text-[#7BE3B0]">보유 군량 {food.toLocaleString()}</span>
                </div>
                <div className="grid grid-cols-1 @md:grid-cols-3 gap-2">
                  {(Object.keys(EXPEDITION_RATION_MODES) as ExpeditionRationMode[]).map((mode) => {
                    const def = EXPEDITION_RATION_MODES[mode];
                    const active = expeditionRationMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          onChangeRationMode?.(mode);
                          setFeedback(`군량 배급을 [${def.name}]으로 전환했습니다.`);
                        }}
                        className={`p-2 rounded border text-left cursor-pointer ${
                          active
                            ? 'bg-[#463421] border-[#DFB468] text-[#FFF0CA]'
                            : 'bg-[#1D150E] border-[#4E3A25] text-[#BEA581]'
                        }`}
                      >
                        <div className="text-xs font-bold">{def.name}</div>
                        <div className="text-[10.5px] text-[#7BE3B0]">{def.effectLabel}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 군현 파견 */}
              <div className="rounded-lg bg-[#231A12] border border-[#6E5436] p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#FFE5A8]">
                    군현 장수 파견 ({citadelDispatches.length}/2 진행 중)
                  </span>
                  <select
                    value={dispatchHeroId}
                    onChange={(e) => setDispatchHeroId(e.target.value)}
                    className="px-2 py-1 rounded bg-[#1A130D] border border-[#664E33] text-xs text-[#F9E7C4]"
                  >
                    {heroList.map((h) => (
                      <option key={h.id} value={h.id}>
                        {HERO_TEMPLATES[h.id]?.name ?? h.id} (Lv.{h.level})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                  {CITADEL_DISPATCH_DEFS.map((def) => {
                    const active = citadelDispatches.find((d) => d.missionId === def.id);
                    const reward = getCitadelDispatchRewards(def.id, roster[dispatchHeroId]);
                    return (
                      <div
                        key={def.id}
                        className="p-2.5 rounded bg-[#1B130C] border border-[#554028] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#FFE5A8]">
                            [{def.hanja}] {def.name}
                          </div>
                          <div className="text-[10.5px] text-[#7BE3B0]">
                            은+{reward.gold} · 병서EXP+{reward.bookExp}
                          </div>
                        </div>
                        {active ? (
                          <button
                            type="button"
                            onClick={() =>
                              onCancelCitadelDispatch &&
                              setFeedback(onCancelCitadelDispatch(active.heroId))
                            }
                            className="px-2.5 py-1 rounded bg-[#6E2D24] text-xs font-bold text-white cursor-pointer shrink-0"
                          >
                            소환
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={citadelDispatches.length >= 2 || !dispatchHeroId}
                            onClick={() =>
                              onAssignCitadelDispatch &&
                              dispatchHeroId &&
                              setFeedback(onAssignCitadelDispatch(def.id, dispatchHeroId))
                            }
                            className={`px-2.5 py-1 rounded text-xs font-bold shrink-0 ${
                              citadelDispatches.length < 2 && dispatchHeroId
                                ? 'bg-[#8C652D] hover:bg-[#A67936] text-[#FFF3D6] cursor-pointer'
                                : 'bg-[#282018] text-[#7D6C56] cursor-not-allowed'
                            }`}
                          >
                            파견
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {section === 'COMMAND' && (
            <div className="space-y-3">
              {/* 지휘 정책 + 군령 */}
              <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
                <div className="rounded-lg bg-[#231A12] border border-[#6E5436] p-3 space-y-2">
                  <div className="text-xs font-extrabold text-[#FFE5A8]">치소 운영 방침 (정책)</div>
                  <div className="space-y-1.5">
                    {CITADEL_POLICIES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onChangeCitadelPolicy?.(p.id);
                          setFeedback(`치소 방침을 [${p.name}]으로 전환했습니다.`);
                        }}
                        className={`w-full p-2 rounded border text-left cursor-pointer ${
                          citadelPolicy === p.id
                            ? 'bg-[#463421] border-[#DFB468] text-[#FFF0CA]'
                            : 'bg-[#1B130C] border-[#4E3A25] text-[#C8B290]'
                        }`}
                      >
                        <div className="text-xs font-bold">{p.name} ({p.hanja})</div>
                        <div className="text-[10.5px] text-[#7BE3B0]">{p.effectLabel}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg bg-[#231A12] border border-[#6E5436] p-3 space-y-2">
                  <div className="text-xs font-extrabold text-[#FFE5A8]">지휘 스킬 · 군령 태세</div>
                  <div className="space-y-1.5">
                    {CITADEL_READINESS_STANCES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() =>
                          onChangeCitadelReadinessStance &&
                          setFeedback(onChangeCitadelReadinessStance(st.id))
                        }
                        className={`w-full p-2 rounded border text-left cursor-pointer ${
                          citadelReadinessStance === st.id
                            ? 'bg-[#463421] border-[#DFB468] text-[#FFF0CA]'
                            : 'bg-[#1B130C] border-[#4E3A25] text-[#C8B290]'
                        }`}
                      >
                        <div className="text-xs font-bold">{st.name} ({st.hanja})</div>
                        <div className="text-[10.5px] text-[#7BE3B0]">{st.effectLabel}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 선제 모략 */}
              <div className="rounded-lg bg-[#231A12] border border-[#6E5436] p-3 space-y-2">
                <div className="text-xs font-extrabold text-[#FFE5A8]">군사 모략 공작 (차회 출정 발동)</div>
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                  {CITADEL_STRATAGEM_OPS.map((op) => {
                    const armed = activeCitadelStratagemOp === op.id;
                    return (
                      <div
                        key={op.id}
                        className="p-2.5 rounded bg-[#1B130C] border border-[#554028] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#FFE5A8]">{op.name}</div>
                          <div className="text-[10.5px] text-[#C8B290] truncate">{op.effectDesc}</div>
                        </div>
                        <button
                          type="button"
                          disabled={armed || gold < op.goldCost || !onLaunchCitadelStratagemOp}
                          onClick={() =>
                            onLaunchCitadelStratagemOp &&
                            setFeedback(onLaunchCitadelStratagemOp(op.id))
                          }
                          className={`px-2.5 py-1 rounded text-xs font-bold shrink-0 ${
                            armed
                              ? 'bg-[#264E38] text-[#7BE3B0]'
                              : gold >= op.goldCost
                              ? 'bg-[#8E3524] hover:bg-[#AA412D] text-white cursor-pointer'
                              : 'bg-[#282018] text-[#7D6C56]'
                          }`}
                        >
                          {armed ? '대기 중' : `공작 (은${op.goldCost})`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {section === 'STABLE' && (
            <div className="space-y-3">
              <div className="rounded-lg bg-[#231A12] border border-[#6E5436] p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#FFE5A8]">
                  치소 마구간 수용: {horses.length}/{getMaxStableCapacity(buildings)}필 · 건초 {horseItems.feed} · 마패{' '}
                  {horseItems.summonTicket}
                </div>
                {onSummonHorse && (
                  <button
                    type="button"
                    disabled={horses.length >= getMaxStableCapacity(buildings)}
                    onClick={() => {
                      onSummonHorse();
                      setFeedback('마구간에 새 군마를 소환했습니다.');
                    }}
                    className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer ${
                      horses.length < getMaxStableCapacity(buildings)
                        ? 'bg-[#8C652D] hover:bg-[#A67936] text-[#FFF3D6]'
                        : 'bg-[#282018] text-[#7D6C56] cursor-not-allowed'
                    }`}
                  >
                    군마 소환 ({horseItems.summonTicket > 0 ? '마패 1' : '은화 320'})
                  </button>
                )}
              </div>

              {horses.length === 0 ? (
                <div className="rounded-lg bg-[#1E160F] border border-[#4D3B28] p-5 text-center text-xs text-[#BEA581]">
                  보유한 군마가 없습니다. 상단 버튼으로 첫 군마를 소환하세요.
                </div>
              ) : (
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
                  {horses.map((h) => {
                    const gm = HORSE_GRADE_META[h.grade];
                    const riderName = h.assignedHeroId ? HERO_TEMPLATES[h.assignedHeroId]?.name : null;
                    return (
                      <div
                        key={h.id}
                        className="rounded-lg bg-[#2A1F16] border border-[#664E33] p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => inspectHorse(h)}
                            className="text-left cursor-pointer hover:opacity-90"
                          >
                            <div className="text-xs font-extrabold hover:underline" style={{ color: gm.color }}>
                              {h.name} ({gm.label} Lv.{h.level})
                            </div>
                            <div className="text-[11px] text-[#C8B290]">
                              {riderName ? `탑승 장수: ${riderName}` : '미배치 군마'}
                            </div>
                          </button>
                          <div className="flex items-center gap-1.5">
                            {onFeedHorse && (
                              <button
                                type="button"
                                disabled={horseItems.feed <= 0}
                                onClick={() => {
                                  onFeedHorse(h.id);
                                  setFeedback(`${h.name}에게 특제 건초를 급여했습니다.`);
                                }}
                                className={`px-2 py-1 rounded text-[11px] font-bold ${
                                  horseItems.feed > 0
                                    ? 'bg-[#2E7D5B] hover:bg-[#38966E] text-white cursor-pointer'
                                    : 'bg-[#221A13] text-[#7D6C56]'
                                }`}
                              >
                                건초 급여
                              </button>
                            )}
                            {onFeedHorseWithFood && (
                              <button
                                type="button"
                                disabled={food < 25}
                                onClick={() => setFeedback(onFeedHorseWithFood(h.id))}
                                className={`px-2 py-1 rounded text-[11px] font-bold ${
                                  food >= 25
                                    ? 'bg-[#7C5A2D] hover:bg-[#997039] text-[#FFF2D4] cursor-pointer'
                                    : 'bg-[#221A13] text-[#7D6C56]'
                                }`}
                              >
                                식량 25
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
