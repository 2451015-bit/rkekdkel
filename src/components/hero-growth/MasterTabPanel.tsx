import React from 'react';
import {
  Award,
  BookOpen,
  Feather,
  Gem,
  Hammer,
  RotateCcw,
  Scroll,
  Search,
  Shield,
  Swords,
} from 'lucide-react';
import {
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MASTER_TREASURE_MATERIALS,
  MASTER_TREASURE_PREVIEWS,
  MASTER_TREASURE_SLOT_DEFS,
  getMasterBaseTrait,
  getMasterRanksForHero,
  getMasterSkillLevelDef,
  getMasterSkillMeta,
} from '../../data/gameData';
import {
  MAX_RANK_ONLY_MASTER_LEVEL,
  RANK_ONLY_MASTER_RANKS,
  getHeroMasterCategory,
  getNextRankOnlyMasterRankDef,
  getRankOnlyMasterBonuses,
  getRankOnlyMasterLevel,
} from '../../data/heroGrowthData';
import {
  MAX_MASTER_EMBLEMS_PER_HERO,
  getHeroMasterEmblemsSummary,
} from '../../data/masterEmblems';
import { useDetailInspect } from '../../context/DetailInspectContext';
import {
  CoreStats,
  HeroInstance,
  HeroPromotionTier,
  InventoryItem,
  ItemSlot,
  ItemTemplate,
  MasterEmblemState,
  MasterTreasureInstance,
  MasterTreasureMaterialId,
  MasterTreasureSlotId,
} from '../../types/game';
import {
  GONGSUNZAN_MAX_RANK,
  GONGSUNZAN_MAX_SKILL_LEVEL,
  MAX_ITEM_UPGRADE_LEVEL,
  evaluateMasterTreasureLoadout,
  getGongsunFastUpgradePlan,
  getGongsunMasterDerivedBonuses,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getGongsunSkillCap,
  getGongsunSkillUpgradeCost,
  getItemStatsWithUpgrade,
  getItemUpgradeCost,
  getMasterTreasureEffectiveStats,
  getNextGongsunMasterRankDef,
} from '../../utils/combatMath';
import { HeroPortrait } from '../HeroPortrait';
import { ItemArt } from '../ItemArt';

const RARITY_COLORS: Record<string, string> = {
  COMMON: '#B8B0A2',
  RARE: '#66A6E3',
  EPIC: '#BA85E8',
  LEGENDARY: '#E5BC66',
  MYTHIC: '#FF6B4A',
};

const TREASURE_STAT_LABEL_KO: Record<string, string> = {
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

export type MasterSubView = 'SKILL' | 'RANK' | 'TREASURE' | 'WEAPON';

interface MasterTabPanelProps {
  hero: HeroInstance;
  heroPortraitSrc: string;
  activeTroopClass: HeroInstance['troopClass'];
  trainedWithOrbs: CoreStats;
  inventory: InventoryItem[];
  inventoryById: Map<string, InventoryItem>;
  gold: number;
  iron: number;
  stones: number;
  mats: number;
  masterBooks: number;
  warlordFactionTokens: number;
  citadelMasterForgeInvestment: number;
  masterTreasureMaterials: Partial<Record<MasterTreasureMaterialId, number>>;
  masterTreasures: MasterTreasureInstance[];
  equippedMasterTreasures: Partial<Record<MasterTreasureSlotId, string>>;
  masterEmblems?: Record<string, MasterEmblemState>;
  guojiaRejuv: { active: boolean; hasRegiment: boolean; hasEquippedRelic: boolean };
  subView: MasterSubView;
  onChangeSubView: (v: MasterSubView) => void;
  masterFeedback: string | null;
  onSetMasterFeedback: (msg: string | null) => void;
  onUpgradeGongsunSkill?: (mode: 'ONE' | 'FAST', heroId?: string) => string;
  onPromoteGongsunRank?: (heroId?: string) => string;
  onResetGongsunMaster?: (heroId?: string) => string;
  onPromoteRankOnlyMaster?: (heroId: string) => string;
  onResetRankOnlyMaster?: (heroId: string) => string;
  onEquipMasterTreasure?: (slotId: MasterTreasureSlotId, treasureId: string | undefined) => string;
  onAutoEquipMasterTreasures?: () => string;
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onUpgradeItem?: (instanceId: string) => { ok: boolean; message: string };
  onOpenCitadelCraft?: () => void;
  onOpenSpecialTroopHall?: () => void;
  onOpenSkillPreview: (page: number) => void;
  onOpenRankPreview: () => void;
  onOpenRankOnlyPreview: () => void;
  onOpenTreasureDetail: (tpl: ItemTemplate) => void;
  onOpenTreasureSkill: (tpl: ItemTemplate, skillId: string) => void;
}

export const MasterTabPanel: React.FC<MasterTabPanelProps> = React.memo(
  ({
    hero,
    heroPortraitSrc,
    activeTroopClass,
    trainedWithOrbs,
    inventory,
    inventoryById,
    gold,
    iron,
    stones,
    mats,
    masterBooks,
    warlordFactionTokens,
    citadelMasterForgeInvestment,
    masterTreasureMaterials,
    masterTreasures,
    equippedMasterTreasures,
    masterEmblems,
    guojiaRejuv,
    subView,
    onChangeSubView,
    masterFeedback,
    onSetMasterFeedback,
    onUpgradeGongsunSkill,
    onPromoteGongsunRank,
    onResetGongsunMaster,
    onPromoteRankOnlyMaster,
    onResetRankOnlyMaster,
    onEquipMasterTreasure,
    onAutoEquipMasterTreasures,
    onEquipItem,
    onUpgradeItem,
    onOpenCitadelCraft,
    onOpenSpecialTroopHall,
    onOpenSkillPreview,
    onOpenRankPreview,
    onOpenRankOnlyPreview,
    onOpenTreasureDetail,
    onOpenTreasureSkill,
  }) => {
    const { inspectHero, inspectEmblem, inspectMasterTreasure, inspectGeneric } = useDetailInspect();
    const tpl = HERO_TEMPLATES[hero.id];
    const promoTier: HeroPromotionTier = hero.promotionTier ?? 0;
    const category = getHeroMasterCategory(hero.id);

    // =========================================================================
    // CASE A: RANK_ONLY (일반 명장 - e.g. 장각 IMG_8785 -> ONLY [등급] tab!)
    // =========================================================================
    if (category === 'RANK_ONLY') {
      const rankLv = getRankOnlyMasterLevel(hero);
      const nextRankDef = getNextRankOnlyMasterRankDef(rankLv);
      const rankBonuses = getRankOnlyMasterBonuses(hero);
      const canPromote =
        nextRankDef !== null &&
        gold >= nextRankDef.goldCost &&
        (nextRankDef.costType === 'SHARD'
          ? mats >= nextRankDef.costCount
          : warlordFactionTokens >= nextRankDef.costCount);

      return (
        <div data-testid="master-ui-panel" className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
          {/* Top Bar: ONLY [등급] tab + [↻ 초기화] (Matches IMG_8785) */}
          <div className="shrink-0 flex items-center justify-between gap-2 pb-1.5 border-b border-[#5C4532]">
            <div className="flex items-center gap-1 p-0.5 rounded bg-[#18120D] border border-[#4B392A]">
              <button
                type="button"
                data-testid="master-subtab-RANK"
                className="px-4 py-1 rounded text-xs font-extrabold border border-[#D4A853] bg-gradient-to-b from-[#6B502C] to-[#49351C] text-[#FAF0DC] whitespace-nowrap"
              >
                등급
              </button>
            </div>

            <button
              type="button"
              disabled={rankLv === 0 || !onResetRankOnlyMaster}
              onClick={() => {
                if (!onResetRankOnlyMaster) return;
                onSetMasterFeedback(onResetRankOnlyMaster(hero.id));
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                rankLv > 0 && onResetRankOnlyMaster
                  ? 'border-[#8F7043] bg-[#2D2218] hover:bg-[#3F2F20] text-[#F3DFB1] cursor-pointer'
                  : 'border-[#3A2D21] bg-[#19120D] text-[#6E5C4A] cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>초기화</span>
            </button>
          </div>

          {masterFeedback && (
            <div className="shrink-0 px-3 py-1.5 rounded border border-[#C185E6]/65 bg-[#261930] text-xs font-semibold text-[#F4DFFF]">
              {masterFeedback}
            </div>
          )}

          <div
            data-testid="rank-only-master-panel"
            className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-y-auto pr-1"
          >
            <div className="space-y-3">
              {/* 승급 미리보기 */}
              <section className="space-y-2">
                <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#E8CF9C]">승급 미리보기</span>
                  <span className="text-[11px] font-mono-num text-[#DFB8FF]">
                    명장 등급 {rankLv}/{MAX_RANK_ONLY_MASTER_LEVEL}
                  </span>
                </div>

                {nextRankDef ? (
                  <div className="p-3 rounded border border-[#5B4532] bg-[#18120D] flex items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <Scroll className="w-4 h-4 text-[#C9A66B] shrink-0 mt-0.5" />
                      <div className="text-xs leading-relaxed text-[#EDE1CB]">
                        <span className="font-bold text-[#F5D689]">새로운 특성: </span>
                        {nextRankDef.previewText}
                      </div>
                    </div>

                    <div className="shrink-0 px-2.5 py-1.5 rounded border border-[#7C5F3B] bg-[#221912] text-center space-y-0.5 font-mono-num">
                      <div className="text-[10px] font-bold text-[#E6CE9E]">
                        {nextRankDef.costType === 'SHARD' ? `${tpl.name} 조각` : '군웅 인장'}
                      </div>
                      <div
                        className={`text-xs font-extrabold ${
                          (nextRankDef.costType === 'SHARD' ? mats : warlordFactionTokens) >=
                          nextRankDef.costCount
                            ? 'text-[#5BE07A]'
                            : 'text-[#FF8577]'
                        }`}
                      >
                        {nextRankDef.costType === 'SHARD' ? mats : warlordFactionTokens} /{' '}
                        {nextRankDef.costCount}
                      </div>
                      <div
                        className={`text-[10px] ${
                          gold >= nextRankDef.goldCost ? 'text-[#F5D689]' : 'text-[#FF8577]'
                        }`}
                      >
                        {nextRankDef.goldCost}은
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded border border-[#C185E6]/70 bg-[#241630] text-center text-xs font-bold text-[#F2DBFF]">
                    {tpl.name} 최고 등급 ({MAX_RANK_ONLY_MASTER_LEVEL}/{MAX_RANK_ONLY_MASTER_LEVEL})에 도달했습니다.
                  </div>
                )}
              </section>

              {/* 명장 특성 */}
              <section className="space-y-2">
                <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431]">
                  <span className="text-xs font-extrabold text-[#E8CF9C]">명장 특성</span>
                </div>

                <div className="p-3 rounded border border-[#4E3C2B] bg-[#18120D] flex items-start gap-2.5 text-xs text-[#EDE1CB] leading-relaxed">
                  <Scroll className="w-4 h-4 text-[#C9A66B] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div>
                      추가 속성 <span className="font-mono-num font-bold text-[#5BE07A]">3</span> 포인트당
                      보유 병력 상한이{' '}
                      <span className="font-mono-num font-bold text-[#5BE07A]">
                        {RANK_ONLY_MASTER_RANKS[Math.max(0, rankLv - 1)]?.troopPer3ExtraStat ?? 100}
                      </span>{' '}
                      증가합니다.
                    </div>
                    {rankLv > 0 && (
                      <div className="text-[11px] font-mono-num text-[#DFB8FF]">
                        현재 적용 중: 근공+{rankBonuses.meleeAtkBonus} · 활공+{rankBonuses.bowAtkBonus} ·
                        방어+{rankBonuses.defBonus} · 활방+{rankBonuses.bowDefBonus} · 치명+{rankBonuses.critBonus}%
                        · 병력상한+{rankBonuses.hpCapBonus.toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>

            {/* Bottom Buttons: [🔍 미리보기] and [승급] */}
            <div className="shrink-0 pt-2 border-t border-[#4B392A] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onOpenRankOnlyPreview}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#EDE0C8] cursor-pointer whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 text-[#D4A853]" />
                <span>미리보기</span>
              </button>

              {nextRankDef ? (
                <button
                  type="button"
                  disabled={!canPromote || !onPromoteRankOnlyMaster}
                  onClick={() => {
                    if (!onPromoteRankOnlyMaster) return;
                    onSetMasterFeedback(onPromoteRankOnlyMaster(hero.id));
                  }}
                  className={`px-8 py-1.5 rounded border text-xs font-extrabold whitespace-nowrap transition-colors ${
                    canPromote && onPromoteRankOnlyMaster
                      ? 'border-[#E2B75B] bg-gradient-to-b from-[#9E6E28] to-[#6E4815] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                      : 'border-[#3E3024] bg-[#211912] text-[#6E5C4A] cursor-not-allowed'
                  }`}
                >
                  승급
                </button>
              ) : (
                <span className="px-3 py-1 rounded border border-[#C185E6] bg-[#2B1B38] text-xs font-bold text-[#F2DBFF]">
                  최고 등급 완료
                </span>
              )}
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // CASE B: SKILL_AND_RANK (특수 명장 - 공손찬, 장량, 곽가, 소연화)
    // =========================================================================
    const masterMeta = getMasterSkillMeta(hero.id);
    const masterBaseTrait = getMasterBaseTrait(hero.id);
    const masterRanks = getMasterRanksForHero(hero.id);
    const gongsunRank = getGongsunMasterRank(hero);
    const gongsunSkillLv = getGongsunMasterSkillLevel(hero);
    const gongsunSkillCap = getGongsunSkillCap(gongsunRank);
    const gongsunSkillDef = getMasterSkillLevelDef(hero.id, gongsunSkillLv);
    const gongsunNextRankDef = getNextGongsunMasterRankDef(gongsunRank, hero.id);
    const gongsunBonuses = getGongsunMasterDerivedBonuses(hero, activeTroopClass, trainedWithOrbs);
    const gongsunNextBookCost =
      gongsunSkillLv < gongsunSkillCap ? getGongsunSkillUpgradeCost(gongsunSkillLv + 1, hero.id) : 0;
    const gongsunFastPlan = getGongsunFastUpgradePlan(hero, masterBooks);
    const masterLoadout = evaluateMasterTreasureLoadout(masterTreasures, equippedMasterTreasures);
    const heroEmblemSummary = getHeroMasterEmblemsSummary(hero.id, masterEmblems);

    return (
      <div data-testid="master-ui-panel" className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
        {/* Top Sub-tabs ('명장 스킬' | '등급' | '보물' | '전용무기') + 초기화 */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#5C4532]">
          <div className="flex items-center gap-1 p-0.5 rounded bg-[#18120D] border border-[#4B392A] flex-wrap">
            {(
              [
                { id: 'SKILL', label: '명장 스킬' },
                { id: 'RANK', label: '등급' },
                { id: 'TREASURE', label: `보물 (${masterLoadout.equippedCount}/3)` },
                { id: 'WEAPON', label: '전용무기' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                data-testid={`master-subtab-${m.id}`}
                onClick={() => onChangeSubView(m.id)}
                className={`px-3 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  subView === m.id
                    ? 'bg-gradient-to-b from-[#6B502C] to-[#49351C] border border-[#D4A853] text-[#FAF0DC]'
                    : 'text-[#C8B8A0] hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={gongsunRank === 0 && gongsunSkillLv === 1}
            onClick={() => {
              if (!onResetGongsunMaster) return;
              onSetMasterFeedback(onResetGongsunMaster(hero.id));
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
              gongsunRank > 0 || gongsunSkillLv > 1
                ? 'border-[#8F7043] bg-[#2D2218] hover:bg-[#3F2F20] text-[#F3DFB1] cursor-pointer'
                : 'border-[#3A2D21] bg-[#19120D] text-[#6E5C4A] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3 h-3" />
            <span>초기화</span>
          </button>
        </div>

        {/* Compact Master Overview Strip */}
        <div className="shrink-0 px-2.5 py-1.5 rounded border border-[#4D3B28] bg-[#16100B] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[#F5D689] font-bold">명장 등급 {gongsunRank}/8</span>
            <span className="text-[#8E7C68]">·</span>
            <span className="text-[#88F0B4] font-bold">
              {masterMeta.name} Lv.{gongsunSkillLv}/{gongsunSkillCap}
            </span>
            <span className="text-[#8E7C68]">·</span>
            <span className="text-[#E5BC66] font-bold">
              전용 보물 {masterLoadout.equippedCount}/3
            </span>
            <span className="text-[#8E7C68]">·</span>
            <span className="text-[#F5C451] font-bold">
              증표 {heroEmblemSummary?.equippedDefs.length ?? 0}/{MAX_MASTER_EMBLEMS_PER_HERO}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {onOpenSpecialTroopHall && (
              <button
                type="button"
                onClick={onOpenSpecialTroopHall}
                className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#FFE28F] hover:underline cursor-pointer"
              >
                <Award className="w-3 h-3" />
                <span>증표 →</span>
              </button>
            )}
            {onOpenCitadelCraft && (
              <button
                type="button"
                onClick={onOpenCitadelCraft}
                className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#F5D689] hover:underline cursor-pointer"
              >
                <Hammer className="w-3 h-3" />
                <span>치소 공방 (Lv.{citadelMasterForgeInvestment}) →</span>
              </button>
            )}
          </div>
        </div>

        {heroEmblemSummary && heroEmblemSummary.equippedDefs.length > 0 && (
          <div className="shrink-0 px-2.5 py-1 rounded border border-[#73572C] bg-[#1F160D] flex flex-wrap items-center gap-1.5 text-[10.5px]">
            <span className="font-bold text-[#F5C451]">장착 증표:</span>
            {heroEmblemSummary.equippedDefs.map(({ def, level }) => (
              <button
                key={def.id}
                type="button"
                onClick={() => inspectEmblem(def.id)}
                className="px-1.5 py-0.5 rounded border border-[#8E6D3B] hover:border-[#F5D689] bg-[#2B1E10] text-[#FFF1C7] font-mono-num cursor-pointer"
              >
                {def.name} Lv.{level}
              </button>
            ))}
          </div>
        )}

        {masterFeedback && (
          <div className="shrink-0 px-3 py-1.5 rounded border border-[#D4A853]/65 bg-[#241B12] text-xs font-semibold text-[#F6E4BA]">
            {masterFeedback}
          </div>
        )}

        {/* SubView 1: 명장 스킬 */}
        {subView === 'SKILL' && (
          <div
            data-testid="gongsun-master-skill-panel"
            className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-y-auto pr-1"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-3 py-1">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#9A7A49] to-[#D4A853]" />
                <div className="flex items-center gap-2 text-sm font-bold text-[#F5D689] tracking-wide">
                  <span className="text-[#D4A853] text-[10px]">◆</span>
                  <span>
                    {masterMeta.name} Lv.{gongsunSkillLv}
                  </span>
                  <span className="text-xs font-mono-num text-[#B7A68F]">/ {gongsunSkillCap}</span>
                  <span className="text-[#D4A853] text-[10px]">◆</span>
                </div>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#9A7A49] to-[#D4A853]" />
              </div>

              <div className="p-3.5 rounded-lg border border-[#5B4532] bg-[#18120D]/90 space-y-2 text-center">
                <div className="text-xs font-semibold text-[#A89680]">
                  (분노치 소모: {masterMeta.spCost})
                </div>
                <p className="text-xs @2xl:text-[13px] text-[#EDE1CB] leading-relaxed">
                  {hero.id === 'zhangliang' ? (
                    <>
                      3칸 내 타깃 주변 2칸 내 적군에게 태평 도술을 내려치고 아군에게 [황건적의 난] 부상 병력 환원 버프를 발동합니다(비적응 지형{' '}
                      <span className="font-mono-num font-bold text-[#4BE07A]">
                        {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                      </span>
                      /적응 지형{' '}
                      <span className="font-mono-num font-bold text-[#4BE07A]">
                        {gongsunSkillDef.adaptivePct.toFixed(1)}%
                      </span>
                      ).
                    </>
                  ) : hero.id === 'guojia' ? (
                    <>
                      조건 충족 시 3칸 내 타깃 주변 2칸에 수계 피해를 가하고 방어 버프 해제·사기 저하·둔화·제한적 혼란을 부여합니다(비적응 지형{' '}
                      <span className="font-mono-num font-bold text-[#4BE07A]">
                        {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                      </span>
                      /적응 지형{' '}
                      <span className="font-mono-num font-bold text-[#4BE07A]">
                        {gongsunSkillDef.adaptivePct.toFixed(1)}%
                      </span>
                      ).
                    </>
                  ) : hero.id === 'suyeonhwa' ? (
                    <>
                      2칸 사거리 내 적진 반경 2칸을 화염 연화 창무로 휩쓸어 광역 물리 피해와 2턴 [화상]·[사기 저하]를 부여합니다(비적응 지형{' '}
                      <span className="font-mono-num font-bold text-[#4BE07A]">
                        {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                      </span>
                      /적응 지형{' '}
                      <span className="font-mono-num font-bold text-[#4BE07A]">
                        {gongsunSkillDef.adaptivePct.toFixed(1)}%
                      </span>
                      ).
                    </>
                  ) : (
                    <>
                      3칸 내 타깃에 시전하며 타깃 주변 2칸 내 적군에게 근접 공격(비적응 지형{' '}
                      <span className="font-mono-num font-bold text-[#4BE07A]">
                        {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                      </span>
                      /적응 지형{' '}
                      <span className="font-mono-num font-bold text-[#4BE07A]">
                        {gongsunSkillDef.adaptivePct.toFixed(1)}%
                      </span>
                      )을 발동합니다.
                    </>
                  )}
                </p>
                {gongsunSkillLv >= gongsunSkillCap && gongsunRank < GONGSUNZAN_MAX_RANK && (
                  <p className="text-[11px] font-semibold text-[#F5B041]">
                    현재 등급 레벨 상한(LV.{gongsunSkillCap}) 도달 — [등급] 승급 시 상한 확장
                  </p>
                )}
                {hero.id === 'guojia' && (
                  <div
                    className={`mt-2 p-2 rounded border text-[11px] text-left ${
                      guojiaRejuv.active
                        ? 'border-[#38BDF8] bg-[#0E263A] text-[#BAE6FD]'
                        : 'border-[#35526B] bg-[#0D1722] text-[#B7CCE0]'
                    }`}
                  >
                    <div className="font-extrabold flex items-center justify-between gap-2">
                      <span>회춘 비전 · 봉효 천기군 + 회춘천기비록</span>
                      <span className={guojiaRejuv.active ? 'text-[#7DD3FC]' : 'text-[#94A3B8]'}>
                        {guojiaRejuv.active ? '각성 발동 중' : '미각성'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-3 py-1">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#7E633B] to-[#C8A15A]" />
                <div className="flex items-center gap-2 text-xs font-bold text-[#E6CE9E]">
                  <span className="text-[#D4A853] text-[10px]">◆</span>
                  <span>패시브 효과</span>
                  <span className="text-[#D4A853] text-[10px]">◆</span>
                </div>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#7E633B] to-[#C8A15A]" />
              </div>

              <div className="p-3 rounded-lg border border-[#4E3C2B] bg-[#16100B] text-center space-y-1.5">
                {gongsunSkillLv < 10 ? (
                  <div className="text-xs font-semibold text-[#9E8B74]">
                    미해금 (LV.10 달성 시 분노치 상한 +10 해금 · 10레벨 단위 누적 최대 +90)
                  </div>
                ) : (
                  <>
                    <div className="text-xs font-bold text-[#4BE07A]">
                      분노치 상한 +{gongsunBonuses?.maxSpBonus ?? 0} 적용 중
                    </div>
                    <div className="text-[11px] text-[#C8B8A0]">
                      10레벨 단위 해금 ({Math.floor(gongsunSkillLv / 10)}/9단계 달성)
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="shrink-0 pt-2 border-t border-[#4B392A] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenSkillPreview(Math.min(9, Math.max(1, Math.ceil(gongsunSkillLv / 10))))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#EDE0C8] cursor-pointer whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 text-[#D4A853]" />
                <span>미리보기</span>
              </button>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  disabled={
                    !onUpgradeGongsunSkill ||
                    gongsunSkillLv >= gongsunSkillCap ||
                    masterBooks < gongsunNextBookCost
                  }
                  onClick={() => {
                    if (!onUpgradeGongsunSkill) return;
                    onSetMasterFeedback(onUpgradeGongsunSkill('ONE', hero.id));
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                    gongsunSkillLv < gongsunSkillCap && masterBooks >= gongsunNextBookCost
                      ? 'border-[#D4A853] bg-gradient-to-b from-[#7E5D30] to-[#563D1C] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                      : 'border-[#3E3024] bg-[#211912] text-[#6E5C4A] cursor-not-allowed'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#7CB7F2]" />
                  <span>
                    {gongsunSkillLv >= GONGSUNZAN_MAX_SKILL_LEVEL
                      ? '최대 레벨'
                      : gongsunSkillLv >= gongsunSkillCap
                      ? `상한 LV.${gongsunSkillCap}`
                      : `${gongsunNextBookCost} 1회 업그레이드`}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!onUpgradeGongsunSkill || gongsunFastPlan.levelsGained <= 0}
                  onClick={() => {
                    if (!onUpgradeGongsunSkill) return;
                    onSetMasterFeedback(onUpgradeGongsunSkill('FAST', hero.id));
                  }}
                  className={`px-3.5 py-1.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                    gongsunFastPlan.levelsGained > 0
                      ? 'border-[#C89C4A] bg-gradient-to-b from-[#986B29] to-[#6E4917] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                      : 'border-[#3E3024] bg-[#211912] text-[#6E5C4A] cursor-not-allowed'
                  }`}
                >
                  {gongsunFastPlan.levelsGained > 0
                    ? `빠른 업그레이드 (+${gongsunFastPlan.levelsGained}LV)`
                    : '빠른 업그레이드'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SubView 2: 등급 */}
        {subView === 'RANK' && (
          <div
            data-testid="gongsun-master-rank-panel"
            className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-y-auto pr-1"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-center gap-3 py-0.5">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#9A7A49] to-[#D4A853]" />
                <div className="flex items-center gap-2 text-xs font-bold text-[#F5D689]">
                  <span className="text-[#D4A853] text-[10px]">◆</span>
                  <span>{gongsunNextRankDef ? '승급 미리보기' : '최고 명장 등급 달성'}</span>
                  <span className="text-[#D4A853] text-[10px]">◆</span>
                </div>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#9A7A49] to-[#D4A853]" />
              </div>

              {gongsunNextRankDef ? (
                <div className="p-3 rounded-lg border border-[#5B4532] bg-[#18120D] flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0 space-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-[#2B2015] border border-[#7A5E39] text-[10px] font-bold text-[#E6CE9E] shrink-0">
                        명장 {gongsunNextRankDef.rank}/8
                      </span>
                      <span className="font-bold text-[#F5D689] truncate">
                        {gongsunNextRankDef.displayName}
                      </span>
                    </div>
                    <div className="text-[#EDE1CB]">
                      <span className="text-[#E6CE9E] font-semibold">명장 스킬: </span>
                      레벨 상한{' '}
                      <span className="font-mono-num">LV.{gongsunNextRankDef.prevSkillCap}</span> →{' '}
                      <span className="font-mono-num font-bold text-[#4BE07A]">
                        LV.{gongsunNextRankDef.nextSkillCap}
                      </span>
                    </div>
                    <div className="text-[#DFD1BC] leading-relaxed">
                      <span className="text-[#E6CE9E] font-semibold">새로운 특성: </span>
                      {gongsunNextRankDef.traitDescription}
                    </div>
                  </div>

                  <div className="shrink-0 w-20 p-1.5 rounded border border-[#8F7043] bg-[#221912] flex flex-col items-center gap-1 text-center">
                    {gongsunNextRankDef.costType === 'SHARD' ? (
                      <>
                        <HeroPortrait
                          src={heroPortraitSrc}
                          name={tpl.name}
                          element={tpl.element}
                          promotionTier={promoTier}
                          gongsunMasterRank={gongsunRank}
                          size="xs"
                          onClick={() => inspectHero(hero.id)}
                        />
                        <div className="text-[10px] font-bold text-[#F3DFB1]">{tpl.name}</div>
                        <div
                          className={`text-[10.5px] font-mono-num font-bold ${
                            mats >= gongsunNextRankDef.costCount ? 'text-[#4BE07A]' : 'text-[#E06A5A]'
                          }`}
                        >
                          {mats} / {gongsunNextRankDef.costCount}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-9 h-9 rounded border border-[#D4A853] bg-gradient-to-b from-[#4B391E] to-[#241A0D] flex items-center justify-center text-[#F5D689]">
                          <Shield className="w-5 h-5" />
                        </div>
                        <div className="text-[10px] font-bold text-[#F3DFB1]">동일 진영</div>
                        <div
                          className={`text-[10.5px] font-mono-num font-bold ${
                            warlordFactionTokens >= gongsunNextRankDef.costCount
                              ? 'text-[#4BE07A]'
                              : 'text-[#E06A5A]'
                          }`}
                        >
                          {warlordFactionTokens} / {gongsunNextRankDef.costCount}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-lg border border-[#D4A853]/70 bg-[#251C12] text-center text-xs font-bold text-[#F5D689]">
                  {tpl.name} 적 2성 (8/8단계 · 스킬 상한 LV.90) 최고 등급에 도달했습니다.
                </div>
              )}

              <div className="flex items-center justify-center gap-3 py-0.5">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#7E633B] to-[#C8A15A]" />
                <div className="flex items-center gap-2 text-xs font-bold text-[#E6CE9E]">
                  <span className="text-[#D4A853] text-[10px]">◆</span>
                  <span>명장 특성</span>
                  <span className="text-[#D4A853] text-[10px]">◆</span>
                </div>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#7E633B] to-[#C8A15A]" />
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="p-2.5 rounded border border-[#D4A853]/65 bg-[#211811] text-[#F5ECD9] flex items-center justify-between gap-2">
                  <span>{masterBaseTrait.description}</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#1A2F20] text-[#4BE07A] text-[10px] font-bold shrink-0">
                    기본 활성
                  </span>
                </div>

                {masterRanks.map((rk) => {
                  const unlocked = gongsunRank >= rk.rank;
                  return (
                    <div
                      key={rk.rank}
                      className={`p-2 rounded border flex items-start justify-between gap-2 text-[11px] ${
                        unlocked
                          ? 'bg-[#251D13] border-[#C89C4A]/70 text-[#F3E9D4]'
                          : 'bg-[#15100B] border-[#382A1F] text-[#8E7C68]'
                      }`}
                    >
                      <div className="min-w-0 leading-relaxed">
                        <span className={`font-bold mr-1.5 ${unlocked ? 'text-[#F5D689]' : 'text-[#7C6B59]'}`}>
                          [{rk.displayName}]
                        </span>
                        <span>{rk.traitDescription}</span>
                      </div>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          unlocked ? 'bg-[#1A2F20] text-[#4BE07A]' : 'bg-[#1F1711] text-[#7D6C58]'
                        }`}
                      >
                        {unlocked ? '해금됨' : '미해금'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 pt-2 border-t border-[#4B392A] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onOpenRankPreview}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#EDE0C8] cursor-pointer whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 text-[#D4A853]" />
                <span>미리보기</span>
              </button>

              {gongsunNextRankDef ? (
                (() => {
                  const canPromoteRank =
                    gongsunNextRankDef.costType === 'SHARD'
                      ? mats >= gongsunNextRankDef.costCount
                      : warlordFactionTokens >= gongsunNextRankDef.costCount;
                  return (
                    <button
                      type="button"
                      disabled={!onPromoteGongsunRank || !canPromoteRank}
                      onClick={() => {
                        if (!onPromoteGongsunRank) return;
                        onSetMasterFeedback(onPromoteGongsunRank(hero.id));
                      }}
                      className={`px-5 py-1.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                        canPromoteRank
                          ? 'border-[#E2B75B] bg-gradient-to-b from-[#9E6E28] to-[#6E4815] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                          : 'border-[#3E3024] bg-[#211912] text-[#6E5C4A] cursor-not-allowed'
                      }`}
                    >
                      승급
                    </button>
                  );
                })()
              ) : (
                <span className="px-3 py-1 rounded border border-[#D4A853] bg-[#362717] text-xs font-bold text-[#F5D689]">
                  최고 등급 완료
                </span>
              )}
            </div>
          </div>
        )}

        {/* SubView 3: 보물 */}
        {subView === 'TREASURE' && (
          <div data-testid="gongsun-master-treasure-panel" className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
            <div className="shrink-0 p-2.5 rounded border border-[#7D5E38] bg-[#211810] flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1.5">
                  <Gem className="w-3.5 h-3.5 text-[#D4A853] shrink-0" />
                  <span>
                    명장 전용 보물 ({masterLoadout.equippedCount}/3 장착 · {masterLoadout.resonanceLabel})
                  </span>
                </div>
                <div className="text-[11px] font-mono-num text-[#9ADCB6] mt-0.5">
                  합산: 공 +{masterLoadout.totals.atk} · 책 +{masterLoadout.totals.mag} · 방 +
                  {masterLoadout.totals.def} · 병력 +{masterLoadout.totals.hp} · 치명 +
                  {masterLoadout.totals.crit + masterLoadout.resonanceBonuses.critBonus}%
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                {onAutoEquipMasterTreasures && (
                  <button
                    type="button"
                    data-testid="master-auto-equip-btn"
                    disabled={masterTreasures.length === 0}
                    onClick={() => onSetMasterFeedback(onAutoEquipMasterTreasures())}
                    className={`px-2.5 py-1 rounded border text-[11px] font-bold whitespace-nowrap ${
                      masterTreasures.length > 0
                        ? 'border-[#6AD19E] bg-[#153121] hover:brightness-110 text-[#9CF2C1] cursor-pointer'
                        : 'border-[#3E3024] bg-[#1A140F] text-[#6E5C4A] cursor-not-allowed'
                    }`}
                  >
                    최적 보물 일괄 장착
                  </button>
                )}
                {onOpenCitadelCraft && (
                  <button
                    type="button"
                    data-testid="master-goto-citadel-craft-btn"
                    onClick={onOpenCitadelCraft}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#D4A853] bg-[#302312] hover:brightness-110 text-[11px] font-bold text-[#FFF2D4] whitespace-nowrap cursor-pointer"
                  >
                    <Hammer className="w-3 h-3" />
                    <span>치소 보물 공방 이동</span>
                  </button>
                )}
              </div>
            </div>

            <div className="shrink-0 px-2.5 py-1.5 rounded border border-[#443526] bg-[#140F0B] flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono-num">
              <span className="text-[#C8B8A0] font-semibold">재료 보유:</span>
              <div className="flex flex-wrap items-center gap-2.5">
                {Object.values(MASTER_TREASURE_MATERIALS).map((mat) => {
                  const matColor =
                    mat.rarity === 'MYTHIC'
                      ? '#F472B6'
                      : mat.rarity === 'LEGENDARY'
                      ? '#F5B041'
                      : mat.rarity === 'EPIC'
                      ? '#BA85E8'
                      : '#60A5FA';
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() =>
                        inspectGeneric({
                          title: mat.name,
                          badge: '명장 전용 보물 재료',
                          accentColor: matColor,
                          summary: mat.description,
                          details: [`보유 수량: ${masterTreasureMaterials[mat.id] ?? 0}개`],
                          sourceText: mat.sourceDesc,
                        })
                      }
                      className="cursor-pointer hover:underline"
                      style={{ color: matColor }}
                    >
                      {mat.name} <strong>{masterTreasureMaterials[mat.id] ?? 0}</strong>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 sm:grid-cols-3 gap-2.5 pr-0.5 content-start">
              {Object.values(MASTER_TREASURE_SLOT_DEFS).map((slotDef) => {
                const previewInfo = MASTER_TREASURE_PREVIEWS.find((p) => p.id === slotDef.slotId);
                const iconNode =
                  slotDef.slotId === 'myeonggeom' ? (
                    <Swords className="w-6 h-6 text-[#F5A87E]" />
                  ) : slotDef.slotId === 'gitteol' ? (
                    <Feather className="w-6 h-6 text-[#7CC4FA]" />
                  ) : (
                    <Gem className="w-6 h-6 text-[#C49BFF]" />
                  );
                const equippedItem = masterLoadout.equippedBySlot[slotDef.slotId];
                const equippedStats = equippedItem ? getMasterTreasureEffectiveStats(equippedItem) : null;
                const ownedCandidates = masterTreasures.filter((t) => t.slotId === slotDef.slotId);
                return (
                  <div
                    key={slotDef.slotId}
                    data-testid={`master-treasure-slot-${slotDef.slotId}`}
                    className="rounded border border-[#6E5333] bg-[#1A130D] p-3 flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <button
                            type="button"
                            onClick={() => inspectMasterTreasure(equippedItem, slotDef.slotId)}
                            className="w-10 h-10 rounded border border-[#8E734E] bg-[#140F0A] flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            {iconNode}
                          </button>
                          <div className="min-w-0">
                            <div className="text-[10px] text-[#A89378]">{previewInfo?.categoryLabel ?? '명장 전용 보물'}</div>
                            <div className="text-sm font-black text-[#F5E6C8] truncate">{slotDef.name}</div>
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-[#CFC1A9] leading-relaxed">
                        {previewInfo?.description ?? slotDef.roleSummary}
                      </p>
                      {equippedItem && equippedStats ? (
                        <div className="p-2 rounded border border-[#5D8C6A]/65 bg-[#122017] text-[10.5px] font-mono-num text-[#8CF0B8]">
                          <div className="font-bold text-[#FAF0DC]">장착: {equippedItem.name}</div>
                          <div>
                            공+{equippedStats.atk} 책+{equippedStats.mag} 방+{equippedStats.def} 병력+{equippedStats.hp}
                          </div>
                        </div>
                      ) : null}
                    </div>
                    <div className="space-y-1">
                      {ownedCandidates.length > 0 ? (
                        ownedCandidates.map((cand) => {
                          const isEq = equippedItem?.instanceId === cand.instanceId;
                          return (
                            <button
                              key={cand.instanceId}
                              type="button"
                              disabled={!onEquipMasterTreasure}
                              onClick={() =>
                                onSetMasterFeedback(
                                  onEquipMasterTreasure?.(slotDef.slotId, isEq ? undefined : cand.instanceId) ?? null
                                )
                              }
                              className={`w-full px-2 py-1 rounded border text-left text-[10.5px] flex items-center justify-between gap-1.5 cursor-pointer ${
                                isEq
                                  ? 'border-[#D4A853] bg-[#2D2111] text-[#FFF2D4]'
                                  : 'border-[#4B392A] bg-[#17110C] text-[#D8CAB3]'
                              }`}
                            >
                              <span className="truncate font-bold">[{cand.qualityLabel}]</span>
                              <span>{isEq ? '해제' : '장착'}</span>
                            </button>
                          );
                        })
                      ) : (
                        <button
                          type="button"
                          disabled={!onOpenCitadelCraft}
                          onClick={() => onOpenCitadelCraft?.()}
                          className="w-full py-1.5 px-2 rounded border border-[#7E633B] bg-[#241B14] text-[11px] font-bold text-[#F5D689] cursor-pointer"
                        >
                          치소 공방에서 {slotDef.name} 제작 →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SubView 4: 전용무기 */}
        {subView === 'WEAPON' &&
          (() => {
            const exclusiveWeaponTpl = Object.values(ITEM_TEMPLATES).find(
              (it) => it.slot === 'WEAPON' && it.masterUiOnly && it.exclusiveHeroId === hero.id
            );
            const ownedExclusiveWeapons = exclusiveWeaponTpl
              ? inventory.filter((i) => i.templateId === exclusiveWeaponTpl.id)
              : [];
            const curEquippedWeaponId = hero.equippedItems.WEAPON;
            const curEquippedWeaponInst = curEquippedWeaponId
              ? inventoryById.get(curEquippedWeaponId)
              : undefined;
            const isExclusiveEquipped = Boolean(
              exclusiveWeaponTpl &&
                curEquippedWeaponInst &&
                curEquippedWeaponInst.templateId === exclusiveWeaponTpl.id
            );

            if (!exclusiveWeaponTpl) {
              return (
                <div data-testid="master-weapon-empty-panel" className="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-3">
                  <div className="p-4 rounded-lg border border-[#5D492E] bg-[#16100B] space-y-2">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#F5D689]">
                      <Swords className="w-4 h-4 text-[#E5BC66]" />
                      <span>{tpl.name} 명장 전용 무구 안내</span>
                    </div>
                    <p className="text-xs text-[#CBBAA0] leading-relaxed">
                      제작 전용 명장 무구는 공손찬·소연화에게 배정되어 있습니다. {tpl.name} 장수는 [보물] 탭의 명장 삼보 공명과 전용 책략을 중심으로 운용합니다.
                    </p>
                    <button
                      type="button"
                      onClick={() => onChangeSubView('TREASURE')}
                      className="px-3 py-1.5 rounded border border-[#D4A853] bg-[#2D2111] text-xs font-bold text-[#F5D689] cursor-pointer"
                    >
                      명장 보물 탭으로 이동
                    </button>
                  </div>
                </div>
              );
            }

            const baseStats = getItemStatsWithUpgrade(exclusiveWeaponTpl.id, 0);
            return (
              <div data-testid="master-weapon-panel" className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3">
                <div className="p-3 rounded-lg border-2 border-[#E5BC66]/80 bg-gradient-to-br from-[#23180F] via-[#17110B] to-[#110D08] space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onOpenTreasureDetail(exclusiveWeaponTpl)}
                        className="shrink-0 cursor-pointer"
                      >
                        <ItemArt
                          src={exclusiveWeaponTpl.imageUrl}
                          slot="WEAPON"
                          weaponType={exclusiveWeaponTpl.weaponType}
                          name={exclusiveWeaponTpl.name}
                          rarity={exclusiveWeaponTpl.rarity}
                          size="md"
                        />
                      </button>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-black" style={{ color: RARITY_COLORS[exclusiveWeaponTpl.rarity] }}>
                            {exclusiveWeaponTpl.name}
                          </span>
                          {isExclusiveEquipped && (
                            <span className="px-1.5 py-0.5 rounded bg-[#183322] border border-[#4FA872] text-[10px] font-bold text-[#8CF0B8]">
                              장착 중
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#CBBAA0]">{exclusiveWeaponTpl.description}</p>
                        <div className="flex flex-wrap gap-1 text-[10px] font-mono-num text-[#EFE2C6]">
                          {Object.entries(baseStats).map(([k, v]) => (
                            <span key={k} className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10">
                              {TREASURE_STAT_LABEL_KO[k] ?? k.toUpperCase()}+{v}
                              {k === 'crit' ? '%' : ''}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  {exclusiveWeaponTpl.treasureSkills && exclusiveWeaponTpl.treasureSkills.length > 0 && (
                    <div className="pt-1 border-t border-[#4B392A] flex flex-wrap items-center gap-1.5">
                      <span className="text-[10.5px] font-bold text-[#D4A853]">전용 무구 스킬:</span>
                      {exclusiveWeaponTpl.treasureSkills.map((sk) => (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() => onOpenTreasureSkill(exclusiveWeaponTpl, sk.id)}
                          className="px-2 py-0.5 rounded border border-[#4FA872] bg-gradient-to-b from-[#277346] to-[#194F30] text-[10.5px] font-extrabold text-[#F5FFF7] cursor-pointer"
                        >
                          {sk.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-lg border border-[#4D3B28] bg-[#15100B] space-y-2">
                  <div className="text-xs font-bold text-[#E6CE9E]">
                    보유 {exclusiveWeaponTpl.name} ({ownedExclusiveWeapons.length}자루)
                  </div>
                  {ownedExclusiveWeapons.length === 0 ? (
                    <div className="py-4 px-3 rounded border border-dashed border-[#5A442E] bg-[#110D09] text-center space-y-2">
                      <p className="text-xs text-[#BDA98B]">
                        치소 공방에서 제작 후 이곳에서 장착하세요.
                      </p>
                      {onOpenCitadelCraft && (
                        <button
                          type="button"
                          onClick={onOpenCitadelCraft}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#D4A853] bg-[#302312] text-xs font-extrabold text-[#FFF5DC] cursor-pointer"
                        >
                          <Hammer className="w-3.5 h-3.5" />
                          치소 공방에서 제작하기
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {ownedExclusiveWeapons.map((inst) => {
                        const upLv = inst.upgradeLevel ?? 0;
                        const upCost = getItemUpgradeCost(exclusiveWeaponTpl.rarity, upLv);
                        const isEqHere = curEquippedWeaponId === inst.instanceId;
                        return (
                          <div
                            key={inst.instanceId}
                            data-testid={`master-weapon-inst-${inst.instanceId}`}
                            className={`p-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2 ${
                              isEqHere ? 'border-[#D4A853] bg-[#281D11]' : 'border-[#4B392A] bg-[#19130D]'
                            }`}
                          >
                            <div className="text-xs font-extrabold text-[#FAF0DC]">
                              {exclusiveWeaponTpl.name} {upLv > 0 ? `+${upLv}` : ''}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                data-testid={`master-weapon-equip-${inst.instanceId}`}
                                onClick={() => {
                                  onEquipItem(hero.id, 'WEAPON', isEqHere ? undefined : inst.instanceId);
                                  onSetMasterFeedback(
                                    isEqHere
                                      ? `${exclusiveWeaponTpl.name} 장착을 해제했습니다.`
                                      : `${tpl.name}에게 ${exclusiveWeaponTpl.name}을(를) 장착했습니다!`
                                  );
                                }}
                                className={`px-3 py-1 rounded border text-[11px] font-extrabold cursor-pointer ${
                                  isEqHere
                                    ? 'border-[#8D4B46] bg-[#361C1B] text-[#F5ACA3]'
                                    : 'border-[#58916C] bg-[#173021] text-[#9CF2C1]'
                                }`}
                              >
                                {isEqHere ? '해제' : '명장 장착'}
                              </button>
                              {onUpgradeItem && upCost ? (
                                <button
                                  type="button"
                                  disabled={gold < upCost.gold || stones < upCost.stones || iron < upCost.iron}
                                  onClick={() => onSetMasterFeedback(onUpgradeItem(inst.instanceId).message)}
                                  className="px-2.5 py-1 rounded border border-[#D4A853] bg-[#302312] disabled:opacity-45 text-[10.5px] font-bold text-[#F5D689] cursor-pointer"
                                >
                                  제련 +{upLv + 1}
                                </button>
                              ) : upLv >= MAX_ITEM_UPGRADE_LEVEL ? (
                                <span className="text-[10px] font-bold text-[#F5B041]">+10 극강</span>
                              ) : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
      </div>
    );
  }
);
