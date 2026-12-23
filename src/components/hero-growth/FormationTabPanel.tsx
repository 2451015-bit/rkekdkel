import React, { useState } from 'react';
import {
  BookOpen,
  Crown,
  Flag,
  Plus,
  RefreshCw,
  RotateCcw,
  Scroll,
  Search,
  ShoppingBag,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  BACKDROP_BARRACKS_ARMORY,
  CITADEL_SPECIAL_FORMATIONS,
  FORMATIONS,
  FORMATION_CRAFT_FRAGMENT_COST,
  GEUK_GRADE_UNLOCK_FRAGMENTS,
  GEUK_GRADE_UNLOCK_GOLD,
  ITEM_TEMPLATES,
} from '../../data/gameData';
import {
  DOCTRINE_EXP_PER_BOOK,
  FORMATION_DOCTRINE_DEFS,
  FORMATION_GRID_LABEL,
  FORMATION_GRID_ORDER,
  MAX_FORMATION_DOCTRINE_LEVEL,
  getFormationDoctrineComputed,
  getHeroFormationSlotsDisplay,
} from '../../data/heroGrowthData';
import { SPECIAL_REGIMENTS } from '../../data/specialRegiments';
import { STRATEGIC_FLAGS } from '../../data/strategicFlags';
import { useDetailInspect } from '../../context/DetailInspectContext';
import {
  FormationDoctrineProgress,
  FormationGradeTier,
  FormationId,
  HeroInstance,
  InventoryItem,
  ItemSlot,
  ItemTemplate,
  SkillGradeTier,
} from '../../types/game';
import {
  HORSE_GRADE_META,
  HORSE_TIER_META,
  evaluateEquipmentSetResonance,
  evaluateLegionResonance,
  getHeroActiveTroopClass,
  getHeroAssignedCommandSeal,
  getHeroAssignedHorse,
  getHeroAssignedSpecialRegiment,
  getHeroAssignedStrategicFlag,
  getHeroAssignedWarArt,
  getHeroHorseBonuses,
  getItemStatsWithUpgrade,
  getSpecialRegimentState,
  getStrategicFlagState,
  resolveHorseTier,
  getFormationUpgradeCost,
  MAX_FORMATION_LEVEL,
  getFormationGradeDef,
} from '../../utils/combatMath';
import { ItemArt } from '../ItemArt';
import { SmartImg } from '../SmartImg';
import { TROOP_ART_BY_CLASS } from '../TroopArt';

export type FormationSubTab = 'FORMATION' | 'DOCTRINE' | 'APPEARANCE';

const RARITY_COLORS: Record<string, string> = {
  COMMON: '#B8B0A2',
  RARE: '#66A6E3',
  EPIC: '#BA85E8',
  LEGENDARY: '#E5BC66',
  MYTHIC: '#FF6B4A',
};

const RARITY_KO: Record<string, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
  MYTHIC: '신화',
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

interface TreasureSlotMeta {
  slot: ItemSlot;
  label: string;
}

const EQUIPMENT_SLOTS: TreasureSlotMeta[] = [
  { slot: 'HELMET', label: '투구' },
  { slot: 'WEAPON', label: '무기' },
  { slot: 'GAUNTLET', label: '장갑' },
  { slot: 'ARMOR', label: '방어구' },
];
const ACCESSORY_SLOTS: TreasureSlotMeta[] = [
  { slot: 'RING', label: '반지' },
  { slot: 'BOOK', label: '서적' },
];
const MOUNT_SLOTS: TreasureSlotMeta[] = [
  { slot: 'HORSE', label: '전마' },
  { slot: 'SHIP', label: '전선' },
];
const ALL_SLOTS = [...EQUIPMENT_SLOTS, ...ACCESSORY_SLOTS, ...MOUNT_SLOTS];

interface FormationTabPanelProps {
  hero: HeroInstance;
  subTab: FormationSubTab;
  onChangeSubTab: (t: FormationSubTab) => void;
  heroFormId: FormationId;
  unlockedFormations: FormationId[];
  formationLevels: Record<FormationId, number>;
  formationGrades: Partial<Record<FormationId, FormationGradeTier>>;
  formationDoctrineBooks: number;
  formationDoctrineStates: Partial<Record<FormationId, FormationDoctrineProgress>>;
  inventory: InventoryItem[];
  inventoryById: Map<string, InventoryItem>;
  inventoryBySlot: Map<ItemSlot, InventoryItem[]>;
  specialRegiments?: Record<string, any>;
  strategicFlags?: Record<string, any>;
  warArts?: Record<string, any>;
  commandSeals?: Record<string, any>;
  horses?: any[];
  compact: boolean;
  compactLandscape?: boolean;
  lockedTreasureMode?: boolean;
  feedback: string | null;
  onSetFeedback: (msg: string | null) => void;
  onChangeHeroFormation: (heroId: string, fId: FormationId) => void;
  gradeSlotItems?: Partial<Record<SkillGradeTier, number>>;
  onUnlockFormationSlot?: (
    heroId: string,
    slotIdx: 0 | 1 | 2
  ) => { ok: boolean; message: string };
  onSetFormationAcquisitionSlot?: (
    heroId: string,
    slotIdx: 0 | 1 | 2,
    fId: FormationId
  ) => { ok: boolean; message: string };
  onTrainFormationDoctrine?: (formationId: FormationId, booksCount: 1 | 5) => string;
  onCycleFormationDoctrineVariant?: (formationId: FormationId) => string;
  gold?: number;
  wood?: number;
  stone?: number;
  trainingTokens?: number;
  formationFragments?: number;
  geukUnlockedFormations?: FormationId[];
  onUnlockFormation?: (fid: FormationId) => { ok: boolean; message: string };
  onCraftFormationWithFragments?: (fid: FormationId) => { ok: boolean; message: string };
  onUpgradeFormationDoctrine?: (fid: FormationId) => void;
  onSetFormationGradeTier?: (fid: FormationId, grade: FormationGradeTier) => { ok: boolean; message: string };
  onOpenSquadModal: () => void;
  onOpenEquipSlot: (slot: ItemSlot) => void;
  onAutoEquipHeroGear?: (heroId: string) => string;
  onUnequipAllHeroGear?: (heroId: string) => void;
  onOpenTreasureShop?: () => void;
  onOpenTroopHall?: () => void;
  onOpenMasterTreasure?: () => void;
  onOpenTroopManage: () => void;
  onOpenFlagManage: () => void;
  onOpenWarArtManage: () => void;
  onOpenCommandSealManage: () => void;
  onOpenTreasureSkill: (tpl: ItemTemplate, skillId: string) => void;
}

export const FormationTabPanel: React.FC<FormationTabPanelProps> = React.memo(
  ({
    hero,
    subTab,
    onChangeSubTab,
    heroFormId,
    unlockedFormations,
    formationLevels,
    formationGrades,
    formationDoctrineBooks,
    formationDoctrineStates,
    inventory,
    inventoryById,
    inventoryBySlot,
    specialRegiments,
    strategicFlags,
    warArts,
    commandSeals,
    horses = [],
    gold = 0,
    wood = 0,
    stone = 0,
    trainingTokens = 0,
    formationFragments = 0,
    geukUnlockedFormations = [],
    compact,
    compactLandscape = false,
    lockedTreasureMode = false,
    feedback,
    onSetFeedback,
    onChangeHeroFormation,
    gradeSlotItems = {},
    onUnlockFormationSlot,
    onSetFormationAcquisitionSlot,
    onTrainFormationDoctrine,
    onCycleFormationDoctrineVariant,
    onUnlockFormation,
    onCraftFormationWithFragments,
    onUpgradeFormationDoctrine,
    onSetFormationGradeTier,
    onOpenSquadModal,
    onOpenEquipSlot,
    onAutoEquipHeroGear,
    onUnequipAllHeroGear,
    onOpenTreasureShop,
    onOpenTroopHall,
    onOpenMasterTreasure,
    onOpenTroopManage,
    onOpenFlagManage,
    onOpenWarArtManage,
    onOpenCommandSealManage,
    onOpenTreasureSkill,
  }) => {
    const { inspectGeneric, inspectHorse } = useDetailInspect();
    const [pickingSlotIdx, setPickingSlotIdx] = useState<0 | 1 | 2 | null>(null);
    const [inspectedFormationId, setInspectedFormationId] = useState<FormationId>(heroFormId);
    const [doctrineTargetFid, setDoctrineTargetFid] = useState<FormationId>(heroFormId);
    const [showDoctrineMaxModal, setShowDoctrineMaxModal] = useState(false);

    const activeDoctrineFid =
      FORMATION_GRID_ORDER.includes(doctrineTargetFid) ? doctrineTargetFid : heroFormId;
    const docData = getFormationDoctrineComputed(
      activeDoctrineFid,
      formationDoctrineStates,
      formationLevels
    );
    const docNextExp = docData.nextExp;
    const docExpPct = Math.min(100, Math.round((docData.exp / Math.max(1, docNextExp)) * 100));

    const slots3 = getHeroFormationSlotsDisplay(hero);

    // Equipment / appearance evaluations
    const activeTroopClass = getHeroActiveTroopClass(hero, inventory);
    const assignedSpecialReg = getHeroAssignedSpecialRegiment(hero.id, specialRegiments);
    const assignedStrategicFlag = getHeroAssignedStrategicFlag(hero.id, strategicFlags);
    const assignedWarArt = getHeroAssignedWarArt(hero.id, warArts);
    const assignedCommandSeal = getHeroAssignedCommandSeal(hero.id, commandSeals);
    const legionResonance = evaluateLegionResonance({
      heroId: hero.id,
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
    });
    const equipSetEval = evaluateEquipmentSetResonance(hero, inventory);
    const assignedHorse = getHeroAssignedHorse(hero.id, horses);
    const assignedHorseBonuses = getHeroHorseBonuses(assignedHorse, 0, hero.id);

    const equippedSummaryEntries = ALL_SLOTS.map((meta) => {
      const instId = hero.equippedItems[meta.slot];
      const invItem = instId ? inventoryById.get(instId) : undefined;
      const itemTpl = invItem ? ITEM_TEMPLATES[invItem.templateId] : undefined;
      return { meta, invItem, itemTpl };
    });
    const equippedCount = equippedSummaryEntries.filter((e) => Boolean(e.itemTpl)).length;
    const totalBonusMap: Record<string, number> = {};
    const activeTreasureSkillButtons: { key: string; template: ItemTemplate; skillId: string; name: string }[] = [];
    for (const entry of equippedSummaryEntries) {
      if (!entry.itemTpl) continue;
      const st = getItemStatsWithUpgrade(entry.itemTpl.id, entry.invItem?.upgradeLevel ?? 0);
      for (const [k, v] of Object.entries(st)) {
        if (typeof v === 'number' && v !== 0) totalBonusMap[k] = (totalBonusMap[k] ?? 0) + v;
      }
      for (const sk of entry.itemTpl.treasureSkills ?? []) {
        activeTreasureSkillButtons.push({
          key: `${entry.itemTpl.id}_${sk.id}`,
          template: entry.itemTpl,
          skillId: sk.id,
          name: sk.name,
        });
      }
    }
    const bonusChips = ['atk', 'mag', 'def', 'hp', 'str', 'int', 'ldr', 'agi', 'crit', 'move']
      .filter((k) => (totalBonusMap[k] ?? 0) > 0)
      .map((k) => ({
        key: k,
        label: TREASURE_STAT_LABEL_KO[k] ?? k.toUpperCase(),
        value: `${totalBonusMap[k]}${k === 'crit' ? '%' : ''}`,
      }));

    const renderSlotTile = (meta: TreasureSlotMeta) => {
      const instId = hero.equippedItems[meta.slot];
      const eqInst = instId ? inventoryById.get(instId) : undefined;
      const eqTpl = eqInst ? ITEM_TEMPLATES[eqInst.templateId] : undefined;
      const ownedCount = inventoryBySlot.get(meta.slot)?.length ?? 0;

      return (
        <button
          key={meta.slot}
          type="button"
          data-testid={`hero-${meta.slot.toLowerCase()}-equip-section`}
          onClick={() => onOpenEquipSlot(meta.slot)}
          className="group flex flex-col items-center gap-1 cursor-pointer"
        >
          <div
            className={`relative ${
              compactLandscape
                ? 'w-[46px] h-[46px]'
                : compact
                ? 'w-[54px] h-[54px]'
                : 'w-[62px] h-[62px]'
            } rounded-sm flex items-center justify-center overflow-hidden ${
              eqTpl
                ? 'bg-[#1F150E]'
                : 'bg-[#1D1510]/90 border border-[#68523D] group-hover:border-[#D4A853]'
            }`}
            style={
              eqTpl
                ? {
                    border: `2px solid ${RARITY_COLORS[eqTpl.rarity] ?? '#D4A853'}`,
                  }
                : undefined
            }
          >
            {eqTpl ? (
              <>
                <ItemArt
                  src={eqTpl.imageUrl}
                  slot={meta.slot}
                  weaponType={eqTpl.weaponType}
                  isFlag={meta.slot === 'FLAG'}
                  name={eqTpl.name}
                  rarity={eqTpl.rarity}
                  size="lg"
                  className="!w-full !h-full !rounded-none !border-0"
                />
                <span
                  className="absolute top-0.5 left-0.5 px-1 rounded-xs text-[9px] font-black bg-black/75"
                  style={{ color: RARITY_COLORS[eqTpl.rarity] }}
                >
                  {RARITY_KO[eqTpl.rarity]?.slice(0, 1)}
                </span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 text-[#EFE0BE]" />
                {ownedCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 px-1 rounded-xs bg-[#2B2014] border border-[#C89F54]/70 text-[9px] font-mono-num font-bold text-[#F5D689]">
                    {ownedCount}
                  </span>
                )}
              </>
            )}
          </div>
          <span
            className="text-[10.5px] font-bold truncate max-w-[70px]"
            style={{ color: eqTpl ? RARITY_COLORS[eqTpl.rarity] : '#E3D3B8' }}
          >
            {eqTpl ? eqTpl.name : meta.label}
          </span>
        </button>
      );
    };

    return (
      <div data-testid={lockedTreasureMode ? 'hero-treasure-tab' : 'hero-formation-tab'} className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Top Sub-tabs: [진형] [진법] [외관] ... [↻ 초기화] (Hidden when opened via direct 보물 rail tab) */}
        {!lockedTreasureMode && (
          <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-[#5C4532]/85">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'FORMATION', label: '진형', icon: Flag },
                  { id: 'DOCTRINE', label: '진법', icon: Scroll },
                  { id: 'APPEARANCE', label: '외관', icon: Sparkles },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = subTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeSubTab(t.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-sm text-xs font-extrabold whitespace-nowrap cursor-pointer border ${
                      active
                        ? 'border-[#E6BE68] bg-gradient-to-b from-[#96733A] via-[#7A5B2A] to-[#573E1A] text-[#FFF4DA]'
                        : 'border-[#5B4533] bg-[#2D2118] text-[#CAB79B] hover:text-[#FFF0CF]'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onChangeHeroFormation(hero.id, 'PURSUIT')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#685037] bg-[#271D15] hover:bg-[#37291E] text-[11px] font-bold text-[#DFCCA9] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>초기화</span>
            </button>
          </div>
        )}

        {feedback && (
          <div className="mt-2 shrink-0 px-3 py-1.5 rounded border border-[#D4A853]/65 bg-[#241B12] text-xs font-semibold text-[#F6E4BA]">
            {feedback}
          </div>
        )}

        {/* SubTab 1: [진형] (Matches IMG_8792) */}
        {subTab === 'FORMATION' && (
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pt-2.5 pr-1 space-y-3">
            {/* 보유 진형 */}
            <section className="space-y-1.5">
              {(() => {
                const visibleFormations = FORMATION_GRID_ORDER.filter(
                  (fid) => !CITADEL_SPECIAL_FORMATIONS.includes(fid) || unlockedFormations.includes(fid)
                );
                const visibleUnlockedCount = visibleFormations.filter(
                  (fid) => fid === 'PURSUIT' || unlockedFormations.includes(fid)
                ).length;
                return (
                  <>
                    <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#E8CF9C]">
                          보유 · 해금 진형 ({visibleUnlockedCount}/{visibleFormations.length})
                        </span>
                        <span className="text-[10.5px] font-mono-num text-[#C8B294]">
                          조각 {formationFragments} · 연무증표 {trainingTokens}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenSquadModal}
                        className="px-2 py-0.5 rounded-sm border border-[#7E613B] bg-[#2D2117] hover:bg-[#3E2E20] text-[10.5px] font-bold text-[#F0D395] cursor-pointer"
                      >
                        출정 배치판
                      </button>
                    </div>

                    <div className="grid grid-cols-4 @sm:grid-cols-6 gap-1.5 px-1">
                      {visibleFormations.map((fid) => {
                        const f = FORMATIONS[fid];
                        const meta = FORMATION_GRID_LABEL[fid];
                        const isUnlocked = fid === 'PURSUIT' || unlockedFormations.includes(fid);
                        const isActive = heroFormId === fid;
                        const isInspected = inspectedFormationId === fid;

                        return (
                          <button
                            key={fid}
                            type="button"
                            data-testid={`growth-formation-btn-${fid}`}
                            onClick={() => {
                              setInspectedFormationId(fid);
                              if (isUnlocked) {
                                onChangeHeroFormation(hero.id, fid);
                                setDoctrineTargetFid(fid);
                              }
                            }}
                            title={`${f.name} · ${f.roleTag}${isUnlocked ? '' : ' (클릭하여 해금·제작)'}`}
                            className={`px-1.5 py-1.5 rounded-sm border flex items-center justify-center gap-1 text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                              isActive
                                ? 'bg-gradient-to-b from-[#697B23] to-[#4A5815] border-[#C9E35E] text-[#FFF7D1] shadow-[0_0_8px_rgba(180,215,65,0.35)]'
                                : isUnlocked
                                ? 'bg-gradient-to-b from-[#1778B8] to-[#0E4F7D] border-[#5BB8F5] text-white hover:brightness-110'
                                : isInspected
                                ? 'bg-gradient-to-b from-[#40301E] to-[#291E12] border-[#F5C469] text-[#F5D689]'
                                : 'bg-gradient-to-b from-[#233240] to-[#17212A] border-[#384B5E] text-[#9EB2C5] hover:border-[#D4A853]/70'
                            }`}
                          >
                            <span className="text-[10px]">{meta.glyph}</span>
                            <span>{meta.short}</span>
                            {!isUnlocked && <span className="text-[9px] text-[#F5C469]">🔒</span>}
                          </button>
                        );
                      })}
                    </div>
                  </>
                );
              })()}

              {(() => {
                const targetFid = FORMATION_GRID_ORDER.includes(inspectedFormationId) ? inspectedFormationId : heroFormId;
                const fDef = FORMATIONS[targetFid];
                const isTargetUnlocked = targetFid === 'PURSUIT' || unlockedFormations.includes(targetFid);
                const curLv = formationLevels[targetFid] ?? 1;
                const curGrade: FormationGradeTier = formationGrades?.[targetFid] ?? 'JIN';
                const gradeDef = getFormationGradeDef(curLv);
                const hasGeuk = geukUnlockedFormations.includes(targetFid);
                const upgCost = getFormationUpgradeCost(curLv);
                const isCitadelSpecial = CITADEL_SPECIAL_FORMATIONS.includes(targetFid);
                const isArcane = targetFid === 'BAISHUI';
                const fragCost = isArcane
                  ? FORMATION_CRAFT_FRAGMENT_COST + 10
                  : FORMATION_CRAFT_FRAGMENT_COST;
                const goldUnlockCost = fDef.unlockCostGold ?? 2400;
                const tokenUnlockCost = fDef.unlockCostTokens ?? 120;

                if (!isTargetUnlocked && isCitadelSpecial) {
                  return (
                    <div
                      data-testid={`growth-formation-unlock-card-${targetFid}`}
                      className="mx-1 p-2.5 rounded border border-[#D4A853]/75 bg-[#221911] space-y-1.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-extrabold text-[#FFE6A3]">
                          특수 진형: {fDef.name} ({fDef.subtitle}) · {fDef.roleTag}
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#2D1F12] border border-[#D4A853] text-[10.5px] font-bold text-[#F5D689]">
                          치소 전당 해금 전용
                        </span>
                      </div>
                      <div className="text-[11px] text-[#D7C4A3]">
                        전열 {fDef.frontBonusLabel} · 후열 {fDef.backBonusLabel}
                      </div>
                      <div className="text-[11px] text-[#FCA5A5]">
                        육화·팔괘·철통·화룡·삼재·태극진은 연무장 조각·증표로 해금할 수 없으며, [치소 경영 &gt; 공방 &gt; 치소 특수 진형 전당]에서 치소 조건 달성 후 해금합니다.
                      </div>
                    </div>
                  );
                }

                if (!isTargetUnlocked) {
                  const canCraftFrag = Boolean(onCraftFormationWithFragments) && formationFragments >= fragCost;
                  const canUnlockToken =
                    Boolean(onUnlockFormation) && gold >= goldUnlockCost && trainingTokens >= tokenUnlockCost;
                  return (
                    <div
                      data-testid={`growth-formation-unlock-card-${targetFid}`}
                      className="mx-1 p-2.5 rounded border border-[#D4A853]/75 bg-[#221911] space-y-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-[#FFE6A3]">
                            미해금 진형: {fDef.name} ({fDef.subtitle}) · {fDef.roleTag}
                          </div>
                          <div className="text-[11px] text-[#D7C4A3]">
                            전열 {fDef.frontBonusLabel} · 후열 {fDef.backBonusLabel}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#15100B] border border-[#6E5333] text-[10.5px] font-bold text-[#F5D689]">
                          조각 제작 또는 연무 증표 해금
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {onCraftFormationWithFragments && (
                          <button
                            type="button"
                            disabled={!canCraftFrag}
                            onClick={() => onSetFeedback(onCraftFormationWithFragments(targetFid).message)}
                            className={`px-3 py-1.5 rounded text-xs font-extrabold whitespace-nowrap border ${
                              canCraftFrag
                                ? 'bg-gradient-to-b from-[#2B6E48] to-[#1A4A2F] border-[#6EE7B7] text-[#E9FFF3] cursor-pointer hover:brightness-110'
                                : 'bg-[#1A140E] border-[#3C3024] text-[#7D6C58] cursor-not-allowed'
                            }`}
                          >
                            조각 제작 (조각 {fragCost}개 · 보유 {formationFragments})
                          </button>
                        )}
                        {onUnlockFormation && (
                          <button
                            type="button"
                            disabled={!canUnlockToken}
                            onClick={() => onSetFeedback(onUnlockFormation(targetFid).message)}
                            className={`px-3 py-1.5 rounded text-xs font-extrabold whitespace-nowrap border ${
                              canUnlockToken
                                ? 'bg-gradient-to-b from-[#A87A30] to-[#74511B] border-[#F5D27D] text-[#FFF5DC] cursor-pointer hover:brightness-110'
                                : 'bg-[#1A140E] border-[#3C3024] text-[#7D6C58] cursor-not-allowed'
                            }`}
                          >
                            증표 해금 ({goldUnlockCost.toLocaleString()}은 · 증표 {tokenUnlockCost})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }

                const canLevelUp =
                  Boolean(onUpgradeFormationDoctrine) &&
                  upgCost !== null &&
                  curLv < MAX_FORMATION_LEVEL &&
                  gold >= upgCost.gold &&
                  wood >= upgCost.wood &&
                  stone >= upgCost.stone;
                const canUnlockGeuk =
                  !hasGeuk &&
                  Boolean(onSetFormationGradeTier) &&
                  gold >= GEUK_GRADE_UNLOCK_GOLD &&
                  formationFragments >= GEUK_GRADE_UNLOCK_FRAGMENTS;

                return (
                  <div className="mx-1 px-2.5 py-2 rounded border border-[#4E3C29] bg-[#18120C] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-[#FFE6A3]">
                        {fDef.name} Lv.{curLv}/{MAX_FORMATION_LEVEL}
                      </span>
                      <span
                        className="px-1.5 py-0.5 rounded font-bold border text-[10px]"
                        style={{
                          color: gradeDef.color,
                          borderColor: `${gradeDef.color}88`,
                          backgroundColor: '#120D09',
                        }}
                      >
                        {gradeDef.label} · {curGrade === 'GEUK' ? '극(極)' : '진(眞)'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {onUpgradeFormationDoctrine && upgCost && curLv < MAX_FORMATION_LEVEL && (
                        <button
                          type="button"
                          disabled={!canLevelUp}
                          onClick={() => {
                            onUpgradeFormationDoctrine(targetFid);
                            onSetFeedback(`${fDef.name} 진형 연마를 진행했습니다.`);
                          }}
                          className={`px-2.5 py-1 rounded text-[10.5px] font-bold border whitespace-nowrap ${
                            canLevelUp
                              ? 'bg-[#1D422E] border-[#5ED098] text-[#D4FFE8] cursor-pointer hover:brightness-110'
                              : 'bg-[#1B1510] border-[#3C3024] text-[#7A6B5A] cursor-not-allowed'
                          }`}
                        >
                          연마 +1 ({upgCost.gold}은 · 목{upgCost.wood} · 석{upgCost.stone})
                        </button>
                      )}
                      {onSetFormationGradeTier && !hasGeuk && (
                        <button
                          type="button"
                          disabled={!canUnlockGeuk}
                          onClick={() => onSetFeedback(onSetFormationGradeTier(targetFid, 'GEUK').message)}
                          className={`px-2.5 py-1 rounded text-[10.5px] font-bold border whitespace-nowrap ${
                            canUnlockGeuk
                              ? 'bg-[#451E2E] border-[#F472B6] text-[#FCE7F3] cursor-pointer hover:brightness-110'
                              : 'bg-[#1B1510] border-[#3C3024] text-[#7A6B5A] cursor-not-allowed'
                          }`}
                        >
                          극(極) 개방 ({GEUK_GRADE_UNLOCK_GOLD}은 · 조각 {GEUK_GRADE_UNLOCK_FRAGMENTS})
                        </button>
                      )}
                      {onSetFormationGradeTier && hasGeuk && (
                        <button
                          type="button"
                          onClick={() =>
                            onSetFeedback(
                              onSetFormationGradeTier(targetFid, curGrade === 'GEUK' ? 'JIN' : 'GEUK').message
                            )
                          }
                          className="px-2.5 py-1 rounded text-[10.5px] font-bold border border-[#D4A853] bg-[#2B2014] text-[#F5D689] cursor-pointer whitespace-nowrap"
                        >
                          {curGrade === 'GEUK' ? '진(眞) 전환' : '극(極) 전환'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </section>

            {/* 진형 습득 (슬롯1 / 슬롯2 / 슬롯3 — 초기 빈칸, 스킬 확장권과 동일한 재료로 개방 시 랜덤 진형 습득) */}
            <section className="space-y-2">
              <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#E8CF9C]">진형 습득</span>
                <span className="text-[10px] text-[#C8B294]">스킬 확장권으로 슬롯 개방 시 진형 랜덤 습득</span>
              </div>

              <div className="grid grid-cols-3 gap-3 px-2 @sm:px-4 py-2">
                {([0, 1, 2] as const).map((slotIdx) => {
                  const fid = slots3[slotIdx];
                  const tierMap: SkillGradeTier[] = ['COMMON', 'ADVANCED', 'RARE'];
                  const tier = tierMap[slotIdx];
                  const tierLabel = slotIdx === 0 ? '일반 확장권' : slotIdx === 1 ? '고급 확장권' : '희귀 확장권';
                  const ticketCount = gradeSlotItems?.[tier] ?? 0;
                  const label = fid ? FORMATION_GRID_LABEL[fid] : null;
                  const isPicking = pickingSlotIdx === slotIdx;
                  const isEquipped = Boolean(fid && heroFormId === fid);

                  return (
                    <div key={slotIdx} className="flex flex-col items-center gap-1.5">
                      <span className="px-3 py-0.5 rounded-full border border-[#6E5333] bg-[#221912] text-[10.5px] font-bold text-[#E6CE9E]">
                        슬롯{slotIdx + 1}
                      </span>
                      {fid && label ? (
                        <div className="w-full max-w-[104px] flex flex-col items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onChangeHeroFormation(hero.id, fid)}
                            className={`w-full py-1.5 rounded-sm border text-xs font-extrabold cursor-pointer transition-all ${
                              isEquipped
                                ? 'bg-gradient-to-b from-[#697B23] to-[#4A5815] border-[#C9E35E] text-[#FFF7D1]'
                                : 'bg-gradient-to-b from-[#207246] to-[#134D2E] border-[#4AC97F] text-[#E9FFF1] hover:brightness-115'
                            }`}
                          >
                            {label.glyph} {label.short}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPickingSlotIdx(isPicking ? null : slotIdx)}
                            className="text-[10px] text-[#CAB595] hover:text-[#F5D689] cursor-pointer underline decoration-dotted"
                          >
                            교체
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-testid={`unlock-formation-slot-${slotIdx + 1}`}
                          disabled={!onUnlockFormationSlot || ticketCount <= 0}
                          onClick={() => {
                            if (!onUnlockFormationSlot) return;
                            const res = onUnlockFormationSlot(hero.id, slotIdx);
                            onSetFeedback(res.message);
                          }}
                          className={`w-full max-w-[104px] py-1.5 px-1.5 rounded-sm border text-[11px] font-bold transition-all flex flex-col items-center leading-tight ${
                            onUnlockFormationSlot && ticketCount > 0
                              ? 'border-[#E6BE68] bg-[#362616] hover:bg-[#49341D] text-[#FFE8B3] cursor-pointer'
                              : 'border-dashed border-[#5B4532] bg-[#16100C] text-[#857461] cursor-not-allowed'
                          }`}
                          title={`${tierLabel} 1개로 슬롯${slotIdx + 1} 개방 및 랜덤 진형 습득`}
                        >
                          <span>빈칸</span>
                          <span className="text-[9.5px] font-mono-num opacity-90">
                            {tierLabel.slice(0, 2)}권 {ticketCount}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {pickingSlotIdx !== null && (
                <div className="p-2.5 rounded border border-[#7E613B] bg-[#1B130E] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#F5D689]">
                    <span>슬롯 {pickingSlotIdx + 1} 진형 교체 (해금된 진형)</span>
                    <button
                      type="button"
                      onClick={() => setPickingSlotIdx(null)}
                      className="text-[11px] text-[#C8B18B] hover:text-white cursor-pointer"
                    >
                      닫기
                    </button>
                  </div>
                  <div className="grid grid-cols-4 @sm:grid-cols-6 gap-1.5">
                    {FORMATION_GRID_ORDER.filter(
                      (fid) => fid === 'PURSUIT' || unlockedFormations.includes(fid)
                    ).map((fid) => (
                      <button
                        key={fid}
                        type="button"
                        onClick={() => {
                          if (onSetFormationAcquisitionSlot) {
                            const res = onSetFormationAcquisitionSlot(hero.id, pickingSlotIdx, fid);
                            onSetFeedback(res.message);
                          } else {
                            onChangeHeroFormation(hero.id, fid);
                          }
                          setPickingSlotIdx(null);
                        }}
                        className="px-2 py-1 rounded border border-[#5B4532] bg-[#241B14] hover:border-[#D4A853] text-[11px] font-bold text-[#F5E8CE] cursor-pointer"
                      >
                        {FORMATION_GRID_LABEL[fid].short}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected formation summary */}
              <div className="p-2.5 rounded border border-[#4D3B28] bg-[#1A130D] text-xs space-y-1">
                <div className="font-bold text-[#F5D689]">
                  활성 진형: {FORMATIONS[heroFormId].name} · {FORMATIONS[heroFormId].roleTag}
                </div>
                <div className="text-[11px] font-mono-num text-[#75D488]">
                  전열: {FORMATIONS[heroFormId].frontBonusLabel}
                </div>
                <div className="text-[11px] font-mono-num text-[#7CC4FA]">
                  후열: {FORMATIONS[heroFormId].backBonusLabel}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* SubTab 2: [진법] (Matches IMG_8793 & IMG_8794 - unique per-formation doctrine!) */}
        {subTab === 'DOCTRINE' && (
          <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-hidden pt-2">
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 space-y-2.5">
              {/* Formation Doctrine Selector Strip (switch any unlocked formation to inspect/train!) */}
              <div className="flex flex-wrap gap-1 px-0.5">
                {FORMATION_GRID_ORDER.filter(
                  (fid) => !CITADEL_SPECIAL_FORMATIONS.includes(fid) || unlockedFormations.includes(fid)
                ).map((fid) => {
                  const label = FORMATION_GRID_LABEL[fid];
                  const isUnlocked = fid === 'PURSUIT' || unlockedFormations.includes(fid);
                  const isTarget = activeDoctrineFid === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => setDoctrineTargetFid(fid)}
                      className={`px-2 py-0.5 rounded-sm border text-[10.5px] font-bold whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isTarget
                          ? 'border-[#E6BE68] bg-[#6E5225] text-[#FFF4DA]'
                          : 'border-[#4D3B28] bg-[#1F1711] text-[#C8B294] hover:border-[#8F7043]'
                      }`}
                    >
                      {label.glyph} {label.short}
                    </button>
                  );
                })}
              </div>

              {/* Doctrine Effect Card with Refresh Variant Toggle (Matches IMG_8793/8794) */}
              <div className="relative p-3 rounded border border-[#5B4532] bg-[#1D150F] min-h-[82px] flex flex-col justify-between gap-2">
                <p className="text-xs @sm:text-[13px] leading-relaxed text-[#E3D6BE] pr-8">
                  <span className="font-extrabold text-[#F5D689]">{docData.def.name}</span>{' '}
                  {(() => {
                    const text = docData.effectText;
                    const p1 = `${docData.effectPct.toFixed(1)}%`;
                    const p2 = `${docData.lv3EffectPct.toFixed(1)}%`;
                    const escapeReg = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    // Highlight percentage figures in vibrant green
                    return text.split(new RegExp(`(${escapeReg(p1)}|${escapeReg(p2)})`)).map((seg, i) =>
                      seg === p1 || seg === p2 ? (
                        <span key={i} className="font-mono-num font-extrabold text-[#5BE07A]">
                          {seg}
                        </span>
                      ) : (
                        <React.Fragment key={i}>{seg}</React.Fragment>
                      )
                    );
                  })()}
                </p>

                <button
                  type="button"
                  disabled={!onCycleFormationDoctrineVariant}
                  onClick={() => {
                    if (!onCycleFormationDoctrineVariant) return;
                    onSetFeedback(onCycleFormationDoctrineVariant(activeDoctrineFid));
                  }}
                  title="진법 전술 변형 전환"
                  className="absolute right-2.5 bottom-2.5 w-7 h-7 rounded-full border border-[#7E633B] bg-[#2D2117] hover:bg-[#3E2E20] text-[#E6C578] flex items-center justify-center cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 3 Stat Boxes Row (Matches IMG_8793/8794) */}
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2 rounded border border-[#5B4532] bg-[#18120D] text-center space-y-0.5 text-[11px]">
                  <div className="text-[#DED0B8]">
                    공격 보너스 <strong className="font-mono-num text-[#5BE07A]">+{docData.atkBonus}</strong>
                  </div>
                  <div className="text-[#DED0B8]">
                    활 공격 보너스 <strong className="font-mono-num text-[#5BE07A]">+{docData.bowAtkBonus}</strong>
                  </div>
                </div>

                <div className="p-2 rounded border border-[#5B4532] bg-[#18120D] text-center space-y-0.5 text-[11px]">
                  <div className="text-[#DED0B8]">
                    방어 보너스 <strong className="font-mono-num text-[#5BE07A]">+{docData.defBonus}</strong>
                  </div>
                  <div className="text-[#DED0B8]">
                    활 방어 보너스 <strong className="font-mono-num text-[#5BE07A]">+{docData.bowDefBonus}</strong>
                  </div>
                </div>

                <div className="p-2 rounded border border-[#5B4532] bg-[#18120D] flex items-center justify-center text-center text-[11px]">
                  <div>
                    <span className="font-bold text-[#F5D689]">{docData.def.name} </span>
                    <span className="text-[#DED0B8]">{docData.def.defenseTypeLabel} </span>
                    <strong className="font-mono-num text-[#5BE07A]">+{docData.defenseTier}급 적용</strong>
                  </div>
                </div>
              </div>

              {/* 학습 레벨 & Green EXP Bar */}
              <div className="space-y-1.5 pt-1 text-center">
                <div className="text-xs font-bold text-[#EDE0C8]">
                  학습 레벨:{' '}
                  <span className="font-mono-num text-[#F5D689]">
                    {docData.level}레벨
                  </span>
                </div>
                <div className="relative h-3.5 w-full rounded-sm bg-[#120D09] border border-[#5B4632] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#3FA84A] to-[#68DA72] transition-all duration-300"
                    style={{
                      width: `${
                        docData.level >= MAX_FORMATION_DOCTRINE_LEVEL ? 100 : docExpPct
                      }%`,
                    }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono-num font-bold text-[#FFF6DE] drop-shadow">
                    {docData.level >= MAX_FORMATION_DOCTRINE_LEVEL
                      ? 'MAX'
                      : `${docData.exp}/${docNextExp}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Action Bar: [🔍만] [1 1회 학습] [5 5회 학습] */}
            <div className="shrink-0 pt-2 border-t border-[#4B392A] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowDoctrineMaxModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#EDE0C8] cursor-pointer whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 text-[#D4A853]" />
                <span>만</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={
                    !onTrainFormationDoctrine ||
                    formationDoctrineBooks < 1 ||
                    docData.level >= MAX_FORMATION_DOCTRINE_LEVEL
                  }
                  onClick={() => {
                    if (!onTrainFormationDoctrine) return;
                    onSetFeedback(onTrainFormationDoctrine(activeDoctrineFid, 1));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-[#B08A47] bg-gradient-to-b from-[#7E5D30] to-[#563D1C] hover:brightness-110 disabled:opacity-45 text-xs font-extrabold text-[#FFF5DC] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#F5D689]" />
                  <span>1 1회 학습</span>
                </button>

                <button
                  type="button"
                  disabled={
                    !onTrainFormationDoctrine ||
                    formationDoctrineBooks < 5 ||
                    docData.level >= MAX_FORMATION_DOCTRINE_LEVEL
                  }
                  onClick={() => {
                    if (!onTrainFormationDoctrine) return;
                    onSetFeedback(onTrainFormationDoctrine(activeDoctrineFid, 5));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-[#C89C4A] bg-gradient-to-b from-[#986B29] to-[#6E4917] hover:brightness-110 disabled:opacity-45 text-xs font-extrabold text-[#FFF5DC] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#F5D689]" />
                  <span>5 5회 학습</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SubTab 3: [외관] / [보물] -> 보물 · 신기 장착 보드 (Preserving hero-treasure-board & testids) */}
        {subTab === 'APPEARANCE' && (
          <div
            data-testid="hero-treasure-board"
            className={`flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto overscroll-contain pr-0.5 ${
              lockedTreasureMode ? 'pt-0.5' : 'pt-2'
            }`}
          >
            <div className="relative overflow-hidden shrink-0 px-2.5 py-1.5 rounded-md bg-[#1B130C] border border-[#7E5D36] flex flex-wrap items-center justify-between gap-1.5">
              <SmartImg
                src={BACKDROP_BARRACKS_ARMORY}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30"
              />
              <div className="relative z-10 flex items-center gap-2">
                <Swords className="w-3.5 h-3.5 text-[#D4A853]" />
                <span className="text-xs font-extrabold text-[#FFF0CE]">
                  보물 · 신기 무기고 ({equippedCount}/{ALL_SLOTS.length})
                </span>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-1.5">
                {onOpenMasterTreasure && (
                  <button
                    type="button"
                    data-testid="jump-to-master-treasure-btn"
                    onClick={onOpenMasterTreasure}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#E5BC66]/80 bg-[#3B2610] text-[10.5px] font-bold text-[#FFE8B3] cursor-pointer whitespace-nowrap"
                  >
                    <Crown className="w-3 h-3 text-[#F5D689]" />
                    <span>명장 보물</span>
                  </button>
                )}
                {onAutoEquipHeroGear && (
                  <button
                    type="button"
                    data-testid="hero-auto-equip-btn"
                    onClick={() => onSetFeedback(onAutoEquipHeroGear(hero.id))}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#5ED098]/70 bg-[#1B422E] text-[10.5px] font-bold text-[#C8FFE2] cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>최적 장착</span>
                  </button>
                )}
                {onUnequipAllHeroGear && (
                  <button
                    type="button"
                    onClick={() => onUnequipAllHeroGear(hero.id)}
                    className="px-2 py-1 rounded border border-[#7C6345] bg-[#281E16] text-[10.5px] font-bold text-[#E6CE9E] cursor-pointer whitespace-nowrap"
                  >
                    일괄 해제
                  </button>
                )}
                {onOpenTreasureShop && (
                  <button
                    type="button"
                    onClick={onOpenTreasureShop}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#7C6345] bg-[#281E16] text-[10.5px] font-bold text-[#F0D9AC] cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="w-3 h-3 text-[#E5BC66]" />
                    <span>상점</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
              <div data-testid="treasure-cat-equipment" className="rounded-lg border border-[#574230] bg-[#1C140F] p-2 space-y-2">
                <div className="text-[11px] font-extrabold text-[#F5D689] border-b border-[#3D2E21] pb-1">
                  장비 (투구 · 무기 · 장갑 · 방어구)
                </div>
                <div className="grid grid-cols-4 gap-1.5 place-items-center">
                  {EQUIPMENT_SLOTS.map(renderSlotTile)}
                </div>
              </div>

              <div data-testid="treasure-cat-accessory" className="rounded-lg border border-[#574230] bg-[#1C140F] p-2 space-y-2">
                <div className="text-[11px] font-extrabold text-[#D8B4FE] border-b border-[#3D2E21] pb-1">
                  악세사리 (반지 · 서적)
                </div>
                <div className="grid grid-cols-2 gap-2 place-items-center">
                  {ACCESSORY_SLOTS.map(renderSlotTile)}
                </div>
              </div>

              <div data-testid="treasure-cat-mount" className="rounded-lg border border-[#574230] bg-[#1C140F] p-2 space-y-2">
                <div className="text-[11px] font-extrabold text-[#7DD3FC] border-b border-[#3D2E21] pb-1">
                  탈것 (전마 · 전선)
                </div>
                <div className="grid grid-cols-2 gap-2 place-items-center">
                  {MOUNT_SLOTS.map(renderSlotTile)}
                </div>
                {assignedHorse && (
                  <button
                    type="button"
                    onClick={() => inspectHorse(assignedHorse)}
                    className="w-full rounded bg-[#140E0A] border border-[#3C2D20] px-2 py-1 text-[10px] flex items-center justify-between gap-1.5 cursor-pointer"
                  >
                    <span className="font-bold text-[#F5D37E] truncate">
                      [{HORSE_TIER_META[resolveHorseTier(assignedHorse)].label}·{HORSE_GRADE_META[assignedHorse.grade].label}] {assignedHorse.name} Lv.{assignedHorse.level}
                    </span>
                    <span className="text-[#86EFAC] shrink-0">
                      공+{assignedHorseBonuses.atkPct}% 방+{assignedHorseBonuses.defPct}%
                    </span>
                  </button>
                )}
              </div>

              <div data-testid="treasure-cat-relic" className="rounded-lg border border-[#588F68]/70 bg-[#131C16] p-2 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-[#86EFAC] border-b border-[#2C4534] pb-1">
                  <span>신기 (병종 · 깃발 · 서책 · 도작)</span>
                  {onOpenTroopHall && (
                    <button type="button" onClick={onOpenTroopHall} className="text-[10px] text-[#F5D689] cursor-pointer">
                      Hall →
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1 place-items-center">
                  <button type="button" data-testid="hero-troop-equip-section" onClick={onOpenTroopManage} className="flex flex-col items-center gap-0.5 cursor-pointer w-full">
                    <div className="w-12 h-12 rounded-sm overflow-hidden border border-[#8F7043] bg-[#1F150E]">
                      <SmartImg
                        src={assignedSpecialReg ? assignedSpecialReg.def.imageUrl : TROOP_ART_BY_CLASS[activeTroopClass]}
                        alt="병종"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <span className="text-[9.5px] font-bold text-[#9CF2C1] truncate w-full text-center">
                      {assignedSpecialReg ? assignedSpecialReg.def.name : `병종(${SPECIAL_REGIMENTS.filter((r) => getSpecialRegimentState(r.id, specialRegiments).unlocked).length})`}
                    </span>
                  </button>

                  <button type="button" data-testid="hero-flag-equip-section" onClick={onOpenFlagManage} className="flex flex-col items-center gap-0.5 cursor-pointer w-full">
                    <div className="w-12 h-12 rounded-sm overflow-hidden border border-[#68523D] bg-[#1B140F] flex items-center justify-center">
                      {assignedStrategicFlag ? (
                        <SmartImg src={assignedStrategicFlag.def.imageUrl} alt="깃발" className="w-full h-full object-cover" />
                      ) : (
                        <Flag className="w-5 h-5 text-[#A8967E]" />
                      )}
                    </div>
                    <span className="text-[9.5px] font-bold text-[#F5D689] truncate w-full text-center">
                      {assignedStrategicFlag ? assignedStrategicFlag.def.name : `깃발(${STRATEGIC_FLAGS.filter((f) => getStrategicFlagState(f.id, strategicFlags).unlocked).length})`}
                    </span>
                  </button>

                  <button type="button" data-testid="hero-war-art-slot-btn" onClick={onOpenWarArtManage} className="flex flex-col items-center gap-0.5 cursor-pointer w-full">
                    <div className="w-12 h-12 rounded-sm overflow-hidden border border-[#4B392A] bg-[#14201A] flex items-center justify-center">
                      {assignedWarArt ? (
                        <SmartImg src={assignedWarArt.def.imageUrl} alt="서책" className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="w-5 h-5 text-[#8C7B65]" />
                      )}
                    </div>
                    <span className="text-[9.5px] font-bold text-[#9CF2C1] truncate w-full text-center">
                      {assignedWarArt ? assignedWarArt.def.name : '서책'}
                    </span>
                  </button>

                  <button type="button" data-testid="hero-command-seal-slot-btn" onClick={onOpenCommandSealManage} className="flex flex-col items-center gap-0.5 cursor-pointer w-full">
                    <div className="w-12 h-12 rounded-sm overflow-hidden border border-[#4B392A] bg-[#221A10] flex items-center justify-center">
                      {assignedCommandSeal ? (
                        <SmartImg src={assignedCommandSeal.def.imageUrl} alt="도작" className="w-full h-full object-cover" />
                      ) : (
                        <Crown className="w-5 h-5 text-[#8C7B65]" />
                      )}
                    </div>
                    <span className="text-[9.5px] font-bold text-[#F7DC94] truncate w-full text-center">
                      {assignedCommandSeal ? assignedCommandSeal.def.name : '도작'}
                    </span>
                  </button>
                </div>
                <div className="rounded bg-[#0F1712] border border-[#2C4534] px-2 py-1 text-[10px] font-mono-num text-[#9CF2C1]">
                  사대신기 {legionResonance.equippedCount}/4 · {legionResonance.tierLabel}
                </div>
              </div>
            </div>

            <div data-testid="hero-equipment-set-resonance" className="shrink-0 rounded-md border border-[#5B452C] bg-[#16110B] px-2.5 py-1.5 space-y-1">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="font-extrabold text-[#F5D689]">장비 세트 공명 ({equipSetEval.activeSets.length}종 발동)</span>
                {bonusChips.length > 0 && (
                  <span className="font-mono-num text-[#75D488]">
                    {bonusChips.slice(0, 3).map((b) => `${b.label}+${b.value}`).join(' · ')}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {equipSetEval.entries.map((entry) => (
                  <button
                    key={entry.def.id}
                    type="button"
                    onClick={() =>
                      inspectGeneric({
                        title: `[${entry.def.hanja}] ${entry.def.name}`,
                        badge: `${entry.equippedCount}점 장착`,
                        accentColor: entry.def.accentColor,
                        summary: entry.def.subtitle,
                        details: entry.def.tiers.map((t) => `${t.piecesRequired}점: ${t.label}`),
                      })
                    }
                    className="text-left rounded border border-[#3E2E20] bg-[#1F1710] px-2 py-1 text-[10px] cursor-pointer truncate"
                  >
                    <span className="font-bold" style={{ color: entry.def.accentColor }}>
                      {entry.def.name} ({entry.equippedCount})
                    </span>
                  </button>
                ))}
              </div>
              {activeTreasureSkillButtons.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {activeTreasureSkillButtons.map((skBtn) => (
                    <button
                      key={skBtn.key}
                      type="button"
                      onClick={() => onOpenTreasureSkill(skBtn.template, skBtn.skillId)}
                      className="px-2 py-0.5 rounded border border-[#4FA872] bg-[#1B4229] text-[10px] font-bold text-[#E6FFF0] cursor-pointer"
                    >
                      {skBtn.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Doctrine Max Preview Modal ('🔍만') */}
        {showDoctrineMaxModal && (
          <div
            className="fixed inset-0 z-[110] bg-black/75 flex items-center justify-center p-3"
            onClick={() => setShowDoctrineMaxModal(false)}
          >
            <div
              className="w-full max-w-md rounded-lg border-2 border-[#8F7043] bg-[#241B14] p-4 space-y-2.5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#5B4532] pb-2">
                <span className="text-sm font-extrabold text-[#F5D689]">
                  {docData.def.name} 진법 최고 레벨(Lv.{MAX_FORMATION_DOCTRINE_LEVEL}) 미리보기
                </span>
                <button
                  type="button"
                  onClick={() => setShowDoctrineMaxModal(false)}
                  className="text-xs font-bold text-[#C8B18B] hover:text-white cursor-pointer"
                >
                  닫기
                </button>
              </div>
              {(() => {
                const maxed = getFormationDoctrineComputed(
                  activeDoctrineFid,
                  { [activeDoctrineFid]: { level: MAX_FORMATION_DOCTRINE_LEVEL, exp: 0, variant: docData.variant } },
                  formationLevels
                );
                return (
                  <div className="space-y-2 text-xs text-[#E3D6BE]">
                    <p className="leading-relaxed">{maxed.effectText}</p>
                    <div className="grid grid-cols-2 gap-2 p-2 rounded bg-[#18120D] border border-[#4D3B28] font-mono-num">
                      <div>공격 보너스: <strong className="text-[#5BE07A]">+{maxed.atkBonus}</strong></div>
                      <div>활 공격 보너스: <strong className="text-[#5BE07A]">+{maxed.bowAtkBonus}</strong></div>
                      <div>방어 보너스: <strong className="text-[#5BE07A]">+{maxed.defBonus}</strong></div>
                      <div>활 방어 보너스: <strong className="text-[#5BE07A]">+{maxed.bowDefBonus}</strong></div>
                    </div>
                    <div className="text-[11px] text-[#C8B18B]">
                      {maxed.def.defenseTypeLabel} +{maxed.defenseTier}급 · 1책당 +{DOCTRINE_EXP_PER_BOOK} EXP
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    );
  }
);
