import React, { useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  Sparkles,
  ArrowRight,
  Package,
  Dices,
  Coins,
  Swords,
} from 'lucide-react';
import { ITEM_TEMPLATES, SKILLS, SUPPLY_ART } from '../data/gameData';
import {
  HorseItemBag,
  HorseItemType,
  InventoryItem,
  ItemSlot,
  Rarity,
  SkillGachaPullResult,
  WeaponType,
} from '../types/game';
import {
  HORSE_ITEM_DEFS,
  getSkillBookGradeColor,
  getSkillBookGradeLabel,
  getSkillGradeColor,
} from '../utils/combatMath';
import { ItemArt } from './ItemArt';

interface ArmoryShopViewProps {
  gold: number;
  stones: number;
  inventory?: InventoryItem[];
  storedSkillBooks?: Record<string, number>;
  horseItems?: HorseItemBag;
  openSkillGachaNonce?: number;
  onBuyItem?: (templateId: string) => void;
  onBuySupply: (type: 'MANUAL' | 'WINE' | 'STONES') => void;
  onBuyHorseItem?: (type: HorseItemType) => void;
  onPullSkillGacha: (count: 1 | 10) => SkillGachaPullResult[];
  onOpenWarehouseSkillBooks?: () => void;
}

type ShopPortalId = 'WEAPONS' | 'SUPPLIES' | 'STABLE_SUPPLIES' | 'SKILL_GACHA';

const RARITY_COLORS: Record<Rarity, string> = {
  COMMON: '#9EA4B0',
  RARE: '#4F94D4',
  EPIC: '#B277E0',
  LEGENDARY: '#D4A853',
};

const RARITY_RIBBON_BG: Record<Rarity, string> = {
  COMMON: 'linear-gradient(135deg, #525B69 0%, #313740 100%)',
  RARE: 'linear-gradient(135deg, #2B6CB0 0%, #1A4373 100%)',
  EPIC: 'linear-gradient(135deg, #8B3EC9 0%, #562185 100%)',
  LEGENDARY: 'linear-gradient(135deg, #D9821E 0%, #9E3019 100%)',
};

const RARITY_KO: Record<Rarity, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
};

export const ArmoryShopView: React.FC<ArmoryShopViewProps> = ({
  gold,
  stones,
  inventory = [],
  storedSkillBooks = {},
  horseItems = { feed: 0, hoof: 0, summonTicket: 0, retrainScroll: 0 },
  openSkillGachaNonce = 0,
  onBuyItem,
  onBuySupply,
  onBuyHorseItem,
  onPullSkillGacha,
  onOpenWarehouseSkillBooks,
}) => {
  const [shopPortal, setShopPortal] = useState<ShopPortalId>(() =>
    openSkillGachaNonce > 0 ? 'SKILL_GACHA' : 'WEAPONS'
  );
  const [gachaResults, setGachaResults] = useState<SkillGachaPullResult[]>([]);

  useEffect(() => {
    if (openSkillGachaNonce > 0) {
      setShopPortal('SKILL_GACHA');
    }
  }, [openSkillGachaNonce]);

  const totalStoredSkillBooks = useMemo(
    () => Object.values(storedSkillBooks).reduce((acc, n) => acc + (n || 0), 0),
    [storedSkillBooks]
  );

  const weaponTemplates = useMemo(
    () => Object.values(ITEM_TEMPLATES).filter((tpl) => tpl.slot === 'WEAPON'),
    []
  );

  const weaponOwnedCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of inventory) {
      map[item.templateId] = (map[item.templateId] ?? 0) + 1;
    }
    return map;
  }, [inventory]);

  const basicSkills = useMemo(
    () =>
      Object.values(SKILLS)
        .filter((s) => s.id.startsWith('tac_'))
        .sort((a, b) => {
          const order: Record<string, number> = { S: 0, A: 1, B: 2, C: 3 };
          return (order[a.baseGrade] ?? 9) - (order[b.baseGrade] ?? 9);
        }),
    []
  );

  const sidebarPortals: {
    id: ShopPortalId;
    label: string;
    sub: string;
  }[] = [
    { id: 'WEAPONS', label: '무기 상점', sub: `명품 병기 ${weaponTemplates.length}종` },
    { id: 'SUPPLIES', label: '보급품 진열대', sub: '교본 · 명주 · 수련석 · 마구간' },
    { id: 'STABLE_SUPPLIES', label: '마구간 상점', sub: '마패 · 말 먹이 · 발굽 · 조교서' },
    { id: 'SKILL_GACHA', label: '비서 뽑기', sub: `기본 스킬 ${basicSkills.length}종` },
  ];

  const renderEventShopCard = (params: {
    key: string;
    title: string;
    rarity: Rarity;
    imageUrl?: string;
    slot?: ItemSlot;
    weaponType?: WeaponType;
    badgeCountText?: string;
    statsChips?: string[];
    description: string;
    featureTitle?: string;
    featureDesc?: string;
    price: number;
    canBuy: boolean;
    onBuy: () => void;
    buyLabel?: string;
  }) => {
    const {
      key,
      title,
      rarity,
      imageUrl,
      slot,
      weaponType,
      badgeCountText,
      statsChips,
      description,
      featureTitle,
      featureDesc,
      price,
      canBuy,
      onBuy,
      buyLabel,
    } = params;

    return (
      <div
        key={key}
        className="rounded-[6px] overflow-hidden border border-[#6B5738] shadow-[0_6px_16px_rgba(0,0,0,0.45)] flex flex-col justify-between"
        style={{
          background: 'linear-gradient(180deg, #EDE4CF 0%, #DFD3B6 100%)',
        }}
      >
        <div
          className="px-3 py-1.5 flex items-center justify-between gap-2 border-b border-[#635235]"
          style={{
            background: 'linear-gradient(180deg, #8A764F 0%, #6D5B3C 100%)',
          }}
        >
          <span className="text-[13px] font-extrabold text-[#FFF7E2] truncate drop-shadow-sm">
            {title}
          </span>
          <span
            className="text-[10px] font-black px-1.5 py-0.5 rounded bg-black/35 border border-white/15 shrink-0"
            style={{ color: rarity === 'COMMON' ? '#EAE6DF' : RARITY_COLORS[rarity] }}
          >
            {RARITY_KO[rarity]}
          </span>
        </div>

        <div className="px-3 pt-3 pb-2 flex flex-col items-center text-center gap-2 flex-1">
          <div className="relative p-1 rounded-lg bg-[#2A1D12] border-2 border-[#B38E4B] shadow-inner">
            <ItemArt
              src={imageUrl}
              name={title}
              rarity={rarity}
              slot={slot}
              weaponType={weaponType}
              size="lg"
            />
            <div
              className="absolute -top-1 -left-1 px-1 py-[1px] rounded-tl rounded-br text-[9px] font-black text-[#FFF5DC] border border-[#F5D27D]/60 shadow"
              style={{ background: RARITY_RIBBON_BG[rarity] }}
            >
              {RARITY_KO[rarity].slice(0, 1)}
            </div>
            {badgeCountText && (
              <span className="absolute bottom-0.5 right-1 px-1 rounded bg-black/75 text-[10px] font-mono-num font-black text-[#FFF1C7] leading-tight">
                {badgeCountText}
              </span>
            )}
          </div>

          {statsChips && statsChips.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1">
              {statsChips.map((chip) => (
                <span
                  key={chip}
                  className="px-1.5 py-0.5 rounded bg-[#D3C4A1] border border-[#A6926A] text-[10.5px] font-mono-num font-bold text-[#2D2114]"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          {featureTitle && featureDesc && (
            <div className="w-full rounded bg-[#2A1B12]/90 border border-[#7E5A35] px-2 py-1.5 text-left space-y-0.5">
              <div className="text-[10.5px] font-extrabold text-[#F6D37A]">{featureTitle}</div>
              <div className="text-[10px] text-[#EDE2CD] leading-snug">{featureDesc}</div>
            </div>
          )}

          <p className="text-[11px] text-[#453524] leading-snug line-clamp-2">{description}</p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            disabled={!canBuy}
            onClick={onBuy}
            className={`w-full px-3 py-2 flex items-center justify-between gap-2 border-t border-[#8D7B57] transition-all ${
              canBuy
                ? 'cursor-pointer hover:brightness-105 active:brightness-95'
                : 'opacity-65 cursor-not-allowed'
            }`}
            style={{
              background: canBuy
                ? 'linear-gradient(180deg, #C9B993 0%, #AD9A72 100%)'
                : 'linear-gradient(180deg, #B9B09E 0%, #99907E 100%)',
            }}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-mono-num font-black text-[#24180B]">
              <Coins className="w-3.5 h-3.5 text-[#9C5C08]" />
              {price.toLocaleString()}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded text-[11px] font-extrabold shadow-sm ${
                canBuy
                  ? 'bg-gradient-to-b from-[#9E2B20] to-[#6E1A12] border border-[#E7BC66] text-[#FFF3D4]'
                  : 'bg-[#5E574B] text-[#DDD6C8]'
              }`}
            >
              {buyLabel ?? '구입'}
            </span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-[#2A1310] via-[#1C191F] to-[#1A1311] border border-[#6E492D] p-3">
        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-bold bg-gradient-to-b from-[#E5B85C] to-[#BC882E] text-[#1C1108] shadow">
            <ShoppingBag className="w-3.5 h-3.5" />
            군웅 상점 · 보급 및 비서 뽑기
          </div>
          <span className="text-[11px] text-[#D7BFA0] hidden @lg:inline">
            전장 보급품과 삼국지 기본 스킬 비서를 획득할 수 있습니다.
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono-num text-[#DFD1BA]">
          <span className="px-2.5 py-1 rounded bg-[#140E0C] border border-[#4E3824]">
            창고 비서 <strong className="text-[#FFF2D6]">{totalStoredSkillBooks}권</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-[#140E0C] border border-[#4E3824]">
            은화 <strong className="text-[#F2C15A]">{gold.toLocaleString()}</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-[#140E0C] border border-[#4E3824]">
            수련석 <strong className="text-[#63B3ED]">{stones}</strong>
          </span>
        </div>
      </div>

      <div
        data-testid="armory-shop-portal-hub"
        className="relative rounded-2xl overflow-hidden border-2 border-[#7A522C] p-3 @2xl:p-5 shadow-[0_18px_48px_rgba(0,0,0,0.75)]"
        style={{
          background:
            'radial-gradient(circle at 20% 10%, rgba(189,75,44,0.28), transparent 45%), radial-gradient(circle at 85% 20%, rgba(229,184,92,0.18), transparent 42%), linear-gradient(180deg, #27131A 0%, #190F14 55%, #120B0D 100%)',
        }}
      >
        <div className="relative mx-auto max-w-[1160px]">
          <div
            className="relative rounded-t-xl border-x-2 border-t-4 border-[#5E4124] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
            style={{
              background: 'linear-gradient(180deg, #3D2618 0%, #26150E 100%)',
              boxShadow: 'inset 0 2px 0 rgba(255,222,155,0.22)',
            }}
          >
            <div className="hidden @xl:flex items-center gap-2 text-[11px] font-semibold text-[#E8CFA1]">
              <Sparkles className="w-3.5 h-3.5 text-[#F5C469]" />
              <span>전장 보급 · 비서 뽑기</span>
            </div>

            <div className="flex items-center gap-1.5 mx-auto @xl:mx-0">
              {['군', '웅', '상', '점'].map((ch) => (
                <div
                  key={ch}
                  className="w-8 h-8 @xl:w-9 @xl:h-9 rounded-full border-2 border-[#F3C86A] flex items-center justify-center shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
                  style={{
                    background: 'radial-gradient(circle at 35% 30%, #D94126, #801912 78%)',
                  }}
                >
                  <span className="font-display text-sm @xl:text-base font-black text-[#FFF2BE]">
                    {ch}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2.5 text-xs font-mono-num">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#160D09] border border-[#805C33] text-[#F5D27B] font-bold">
                <Coins className="w-3.5 h-3.5 text-[#F5B041]" />
                {gold.toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#160D09] border border-[#3B5F88] text-[#93C5FD] font-bold">
                수련석 {stones}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-12 rounded-b-xl overflow-hidden border-2 border-t-0 border-[#5E4124] shadow-2xl">
            <aside
              className="col-span-12 @xl:col-span-3 p-2.5 @xl:p-3 flex @xl:flex-col justify-between gap-2 overflow-x-auto @xl:overflow-visible border-b @xl:border-b-0 @xl:border-r border-[#5C3A22]"
              style={{
                background: 'linear-gradient(180deg, #2B1211 0%, #1C0B0C 100%)',
              }}
            >
              <div className="flex @xl:flex-col gap-1.5 min-w-max @xl:min-w-0">
                {sidebarPortals.map((tab) => {
                  const active = shopPortal === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      data-testid={`shop-portal-${tab.id}`}
                      onClick={() => {
                        setShopPortal(tab.id);
                        setGachaResults([]);
                      }}
                      className={`relative px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer flex items-center justify-between gap-2 whitespace-nowrap ${
                        active
                          ? 'border border-[#F5C469]/80 text-[#FFEEC8] shadow-md'
                          : 'border border-transparent text-[#C6AE94] hover:text-[#FFF0D4] hover:bg-white/5'
                      }`}
                      style={
                        active
                          ? {
                              background:
                                'linear-gradient(90deg, rgba(164,62,38,0.68) 0%, rgba(92,31,20,0.28) 75%, transparent 100%)',
                            }
                          : undefined
                      }
                    >
                      <div>
                        <div className="text-xs @xl:text-[13px] font-extrabold">{tab.label}</div>
                        <div className="text-[10px] text-[#C8B297] mt-0.5 hidden @xl:block">
                          {tab.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="hidden @xl:block mt-4 pt-3 border-t border-[#4B2C20] space-y-1.5 text-[11px] text-[#C8B297]">
                <div className="flex items-center justify-between">
                  <span>창고 비서</span>
                  <strong className="font-mono-num text-[#F5C469]">{totalStoredSkillBooks}권</strong>
                </div>
                {onOpenWarehouseSkillBooks && (
                  <button
                    type="button"
                    onClick={onOpenWarehouseSkillBooks}
                    className="w-full mt-1 py-1.5 rounded bg-[#3A1B14] hover:bg-[#4F251B] border border-[#966D3D] text-[11px] font-bold text-[#F5D999] cursor-pointer"
                  >
                    창고 비서실 열기
                  </button>
                )}
              </div>
            </aside>

            <div
              className="col-span-12 @xl:col-span-9 relative p-3.5 @2xl:p-5"
              style={{
                background:
                  'linear-gradient(180deg, #5A1916 0%, #411110 45%, #2D0B0A 100%)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-3 opacity-85"
                style={{
                  background:
                    'repeating-radial-gradient(circle at 48px -4px, #8F251B 0, #8F251B 36px, #4D120D 38px, transparent 42px)',
                }}
              />

              <div className="relative z-10 @3xl:px-3 pt-1">
                {shopPortal === 'WEAPONS' && (
                  <div data-testid="weapon-shop-panel" className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#7D3A2A]/60">
                      <div>
                        <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                          <Swords className="w-4 h-4 text-[#F5C469]" />
                          명품 무기 상점 (병기 {weaponTemplates.length}종 · 장수 전용 무기 슬롯 장착)
                        </h3>
                        <p className="text-[11px] text-[#E6C7A3]">
                          구입한 무기는 [장수 육성 → 장비] 또는 [창고]에서 장수에게 즉시 장착할 수 있습니다. (활 [연주원사궁] 장착 시 연주·원사 발동)
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-3.5">
                      {weaponTemplates.map((wpn) => {
                        const owned = weaponOwnedCounts[wpn.id] ?? 0;
                        const statLabelMap: Record<string, string> = {
                          str: '무력',
                          int: '지력',
                          ldr: '통솔',
                          agi: '민첩',
                          atk: '공격',
                          mag: '책략',
                          def: '방어',
                          hp: '병력',
                          crit: '치명',
                          move: '이동',
                        };
                        const statChips = Object.entries(wpn.baseStats)
                          .filter(([, v]) => typeof v === 'number' && v !== 0)
                          .map(([k, v]) => `${statLabelMap[k] ?? k.toUpperCase()}+${v}${k === 'crit' ? '%' : ''}`);

                        return renderEventShopCard({
                          key: wpn.id,
                          title: wpn.name,
                          rarity: wpn.rarity,
                          imageUrl: wpn.imageUrl,
                          slot: 'WEAPON',
                          weaponType: wpn.weaponType,
                          badgeCountText: owned > 0 ? `보유 ${owned}` : '병기',
                          statsChips: statChips,
                          featureTitle: wpn.weaponFeatureTitle,
                          featureDesc: wpn.weaponFeatureDesc,
                          description: wpn.description,
                          price: wpn.price,
                          canBuy: Boolean(onBuyItem) && gold >= wpn.price,
                          onBuy: () => onBuyItem?.(wpn.id),
                          buyLabel: '무기 구입',
                        });
                      })}
                    </div>
                  </div>
                )}

                {shopPortal === 'SUPPLIES' && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#7D3A2A]/60">
                      <div>
                        <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4]">
                          전술 보급품 · 군수 상점
                        </h3>
                        <p className="text-[11px] text-[#E6C7A3]">
                          병종 훈련 교본, 두강주 명주, 백련 수련석 및 마구간 군마 물품을 상시 보급합니다.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 @md:grid-cols-3 gap-3.5">
                      {renderEventShopCard({
                        key: 'supply_manual',
                        title: '병종 훈련 교본',
                        rarity: 'RARE',
                        imageUrl: SUPPLY_ART.scroll,
                        badgeCountText: '1권',
                        statsChips: ['병종 해금', '정예 편성'],
                        description: '장수의 상위 병종(극병·중기병·노병·도보병·공성병) 해금에 사용합니다.',
                        price: 220,
                        canBuy: gold >= 220,
                        onBuy: () => onBuySupply('MANUAL'),
                      })}

                      {renderEventShopCard({
                        key: 'supply_wine',
                        title: '두강주 명주',
                        rarity: 'EPIC',
                        imageUrl: SUPPLY_ART.supply,
                        badgeCountText: '1병',
                        statsChips: ['주연 개방', '친밀도 대폭↑'],
                        description: '인연 교류 화면에서 장수 간 주연을 열어 친밀도를 높입니다.',
                        price: 180,
                        canBuy: gold >= 180,
                        onBuy: () => onBuySupply('WINE'),
                      })}

                      {renderEventShopCard({
                        key: 'supply_stones',
                        title: '백련 수련석',
                        rarity: 'LEGENDARY',
                        imageUrl: SUPPLY_ART.jadeSeal,
                        badgeCountText: '3개',
                        statsChips: ['오행 단련', '스킬 승급'],
                        description: '오행 단련과 S/SS 전술 스킬 승급에 사용하는 핵심 수련 재화입니다.',
                        price: 240,
                        canBuy: gold >= 240,
                        onBuy: () => onBuySupply('STONES'),
                      })}
                    </div>

                    {onBuyHorseItem && (
                      <div className="space-y-3 pt-2 border-t border-[#7D3A2A]/60">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-xs @xl:text-sm font-extrabold text-[#FFEBC4]">
                              성채 마구간 물품 · 먹이 · 발굽(편자) · 마패
                            </h4>
                            <p className="text-[11px] text-[#E6C7A3]">
                              구입한 물품은 [성채 경영 → 마구간]에서 군마 소환·레벨업·말굽 단련·스킬 재부여에 사용합니다.
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-3">
                          {(
                            [
                              { type: 'HORSE_SUMMON' as const, rarity: 'EPIC' as Rarity, chips: ['랜덤 4스킬', '마구간 소환'] },
                              { type: 'HORSE_FEED' as const, rarity: 'COMMON' as Rarity, chips: ['EXP +60', 'Lv.1~10 육성'] },
                              { type: 'HORSE_HOOF' as const, rarity: 'RARE' as Rarity, chips: ['편자 +1강', '회피·방어·이동'] },
                              { type: 'HORSE_RETRAIN' as const, rarity: 'LEGENDARY' as Rarity, chips: ['10종 스킬풀', '4스킬 재부여'] },
                            ]
                          ).map(({ type, rarity, chips }) => {
                            const def = HORSE_ITEM_DEFS[type];
                            const owned = horseItems[def.bagKey] ?? 0;
                            return renderEventShopCard({
                              key: `horse_${type}`,
                              title: def.name,
                              rarity,
                              badgeCountText: `보유 ${owned}`,
                              statsChips: chips,
                              description: def.summary,
                              price: def.price,
                              canBuy: gold >= def.price,
                              onBuy: () => onBuyHorseItem(type),
                            });
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {shopPortal === 'STABLE_SUPPLIES' && onBuyHorseItem && (
                  <div data-testid="stable-shop-panel" className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#7D3A2A]/60">
                      <div>
                        <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4]">
                          마구간 명마 보급 상점 (먹이 · 말굽 · 조교서)
                        </h3>
                        <p className="text-[11px] text-[#E6C7A3]">
                          모든 물품은 [성채 경영 → 성채 마구간]에서 즉시 사용할 수 있으며, 기본 군마에는 10종 중 4종의 명마 스킬이 랜덤 부여됩니다.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-3.5">
                      {(
                        [
                          { type: 'HORSE_SUMMON' as const, rarity: 'EPIC' as Rarity, chips: ['랜덤 4스킬', '기본 군마'] },
                          { type: 'HORSE_FEED' as const, rarity: 'COMMON' as Rarity, chips: ['EXP +60', '군마 성장'] },
                          { type: 'HORSE_HOOF' as const, rarity: 'RARE' as Rarity, chips: ['말굽 +1강', '최대 +5강'] },
                          { type: 'HORSE_RETRAIN' as const, rarity: 'LEGENDARY' as Rarity, chips: ['10종 풀', '스킬 재추첨'] },
                        ]
                      ).map(({ type, rarity, chips }) => {
                        const def = HORSE_ITEM_DEFS[type];
                        const owned = horseItems[def.bagKey] ?? 0;
                        return renderEventShopCard({
                          key: `stable_tab_${type}`,
                          title: def.name,
                          rarity,
                          badgeCountText: `보유 ${owned}`,
                          statsChips: chips,
                          description: def.detail,
                          price: def.price,
                          canBuy: gold >= def.price,
                          onBuy: () => onBuyHorseItem(type),
                        });
                      })}
                    </div>
                  </div>
                )}

                {shopPortal === 'SKILL_GACHA' && (
                  <div data-testid="skill-gacha-panel" className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#7D3A2A]/60">
                      <div>
                        <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                          <Dices className="w-4 h-4 text-[#F5C469]" />
                          비서 뽑기 (삼국지 기본 스킬 · 창고 자동 보관)
                        </h3>
                        <p className="text-[11px] text-[#E6C7A3]">
                          뽑은 비서는 창고 [스킬 비서]에 보관되며, 원하는 장수에게 전수하거나 중복 시 등급 승급이 가능합니다.
                        </p>
                      </div>

                      {onOpenWarehouseSkillBooks && (
                        <button
                          type="button"
                          onClick={onOpenWarehouseSkillBooks}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5B85C]/80 bg-[#2B150E] hover:bg-[#3F1E14] text-xs font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                        >
                          <Package className="w-3.5 h-3.5 text-[#F5B041]" />
                          창고 비서실 ({totalStoredSkillBooks}권)
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="rounded-xl bg-[#240D0B]/90 border border-[#7E5233] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-[11px] text-[#D7BFA0]">자동 보관 시스템</div>
                          <div className="text-sm font-bold text-[#FFF2D6]">
                            창고 [스킬 비서] 보관 중:{' '}
                            <span className="text-[#F5C469] font-mono-num">{totalStoredSkillBooks}권</span>
                          </div>
                          <div className="text-[11px] text-[#7CE4AF]">
                            전설 미만(C~S) 비서는 창고에서 [병서 잔편]으로 분해 후 10개로 랜덤 비서 변환 가능
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={gold < 180}
                            onClick={() => setGachaResults(onPullSkillGacha(1))}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                              gold >= 180
                                ? 'bg-[#2A425E] hover:bg-[#355375] border border-[#6BB5F5]/70 text-[#EAF4FF] cursor-pointer'
                                : 'bg-[#2A1D1B] text-[#7E6B64] cursor-not-allowed'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#78C2FF]" />
                            1회 뽑기 (180은)
                          </button>

                          <button
                            type="button"
                            disabled={gold < 1600}
                            onClick={() => setGachaResults(onPullSkillGacha(10))}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-extrabold transition-all whitespace-nowrap ${
                              gold >= 1600
                                ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 text-[#1C1108] cursor-pointer shadow'
                                : 'bg-[#2A1D1B] text-[#7E6B64] cursor-not-allowed'
                            }`}
                          >
                            <Dices className="w-3.5 h-3.5" />
                            10연 뽑기 (1,600은 · A+ 확정)
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[#DFC8AA] pt-2 border-t border-[#54281E]">
                        <span>비서 등급 확률:</span>
                        <span className="text-[#FF7862] font-bold">전설등급 4%</span>
                        <span className="text-[#F5C469] font-bold">S등급 16%</span>
                        <span className="text-[#C794F0] font-bold">A등급 28%</span>
                        <span className="text-[#6EB4F2] font-bold">B등급 28%</span>
                        <span className="text-[#B8BEC9] font-bold">C등급 24%</span>
                      </div>
                    </div>

                    {gachaResults.length > 0 && (
                      <div
                        data-testid="skill-gacha-results"
                        className="rounded-xl border-2 border-[#E5B85C]/80 bg-[#23100E] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#FFE39C]">
                          <span>창고 자동 보관 완료 ({gachaResults.length}권 획득)</span>
                          <div className="flex items-center gap-3">
                            {onOpenWarehouseSkillBooks && (
                              <button
                                type="button"
                                onClick={onOpenWarehouseSkillBooks}
                                className="text-[#7CE4AF] hover:underline cursor-pointer"
                              >
                                창고에서 바로 전수·분해하기 →
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setGachaResults([])}
                              className="text-[#C7B398] hover:text-white cursor-pointer"
                            >
                              결과 닫기
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 @lg:grid-cols-5 gap-2">
                          {gachaResults.map((res, idx) => {
                            const gradeColor = getSkillBookGradeColor(res.pulledGrade);
                            return (
                              <div
                                key={`${res.skillId}_${idx}`}
                                className="p-2.5 rounded-lg bg-[#160B0A] border flex flex-col justify-between gap-1.5"
                                style={{ borderColor: `${gradeColor}99` }}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className="text-[10.5px] font-mono-num font-black"
                                    style={{ color: gradeColor }}
                                  >
                                    {getSkillBookGradeLabel(res.pulledGrade)}
                                  </span>
                                  <span className="text-[10px] font-bold text-[#7CE4AF]">
                                    창고 보관
                                  </span>
                                </div>
                                <div className="text-xs font-bold text-[#FFF3DD] truncate">{res.skillName}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#F5D689]">
                        비서 뽑기 기본 스킬 풀 ({basicSkills.length}종)
                      </div>
                      <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
                        {basicSkills.map((sk) => {
                          const gradeColor = getSkillGradeColor(sk.baseGrade);
                          return (
                            <div
                              key={sk.id}
                              className="p-2.5 rounded-lg bg-[#EBE2CC] border border-[#7A6645] flex items-start gap-2.5 text-[#2D2114]"
                            >
                              <ItemArt
                                src={SUPPLY_ART.scroll}
                                name={sk.name}
                                rarity={sk.baseGrade === 'S' ? 'LEGENDARY' : sk.baseGrade === 'A' ? 'EPIC' : 'RARE'}
                                size="xs"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-extrabold text-[#23170D] truncate">
                                    {sk.name}
                                  </span>
                                  <span
                                    className="text-[10.5px] font-mono-num font-black px-1.5 py-0.5 rounded bg-[#23160E] shrink-0"
                                    style={{ color: gradeColor }}
                                  >
                                    {sk.baseGrade}등급
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#4E3C2A] mt-0.5 line-clamp-2">{sk.description}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
