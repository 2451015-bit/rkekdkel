import React, { useMemo, useState } from 'react';
import {
  Armchair,
  Axe,
  Coins,
  Crown,
  Fish,
  Gem,
  Hammer,
  Package,
  Pickaxe,
  Plus,
  ScrollText,
  Sparkles,
  Trash2,
  UserCheck,
  UtensilsCrossed,
  Wheat,
} from 'lucide-react';
import {
  ChisoMaterialRarity,
  ChisoPrimaryFieldId,
  ChisoWorkshopId,
  GameSaveState,
} from '../../types/game';
import {
  CHISO_INDUSTRY_RECIPES,
  CHISO_MATERIALS,
  CHISO_MATERIAL_MAP,
  CHISO_PRIMARY_FIELDS,
  CHISO_PRIMARY_FIELD_ORDER,
  CHISO_WORKSHOP_META,
  evaluatePlacedFurnitureBonuses,
  getChisoNextLevelExp,
  normalizeChisoIndustryState,
} from '../../systems/domestic/chisoIndustrySystem';
import { evaluateGukgiBenefits } from '../../systems/domestic/gukgiBenefitSystem';
import { HERO_TEMPLATES } from '../../data/gameData';

type IndustrySubTab = 'GATHER' | 'COOKING' | 'JEWELRY' | 'FURNITURE' | 'WAREHOUSE';

export type ChisoMaterialActionType =
  | 'TO_RATION'
  | 'TO_FEED'
  | 'SELL_GOLD'
  | 'TRIBUTE_FAME'
  | 'PLACE_FURNISHING';

interface ChisoIndustryPanelProps {
  save?: GameSaveState;
  onGather?: (fieldId: ChisoPrimaryFieldId) => string;
  onCraft?: (recipeId: string, qty?: number) => string;
  onMaterialAction?: (materialId: string, action: ChisoMaterialActionType, qty?: number) => string;
  onAssignOfficer?: (fieldId: ChisoPrimaryFieldId, heroId: string | null) => void;
  onRemovePlacedFurniture?: (materialId: string) => void;
}

const RARITY_BADGE: Record<ChisoMaterialRarity, { label: string; className: string }> = {
  COMMON: {
    label: '일반',
    className: 'bg-[#26211B] border-[#5E5243] text-[#D8CBB8]',
  },
  FINE: {
    label: '고급',
    className: 'bg-[#172838] border-[#4A89B8] text-[#93C5FD]',
  },
  RARE: {
    label: '희귀',
    className: 'bg-[#2B1C38] border-[#A855F7] text-[#E9D5FF]',
  },
};

const FIELD_ICONS: Record<ChisoPrimaryFieldId, React.ReactNode> = {
  AGRICULTURE: <Wheat className="w-4 h-4" />,
  LIVESTOCK: <Sparkles className="w-4 h-4" />,
  FISHING: <Fish className="w-4 h-4" />,
  MINING: <Pickaxe className="w-4 h-4" />,
  FORESTRY: <Axe className="w-4 h-4" />,
};

const SOURCE_LABELS: Record<ChisoPrimaryFieldId | ChisoWorkshopId, string> = {
  AGRICULTURE: '농업 (農耕)',
  LIVESTOCK: '축산 (牧畜)',
  FISHING: '어류 (漁撈)',
  MINING: '광산 (採礦)',
  FORESTRY: '나무작업 (伐木)',
  COOKING: '요리 결과물 (炊事)',
  JEWELRY: '보석세공품 (細工)',
  FURNITURE: '제작 가구 (木工)',
};

const SOURCE_ORDER: Array<ChisoPrimaryFieldId | ChisoWorkshopId> = [
  'AGRICULTURE',
  'LIVESTOCK',
  'FISHING',
  'MINING',
  'FORESTRY',
  'COOKING',
  'JEWELRY',
  'FURNITURE',
];

const CORE_RESOURCE_LABELS: Record<'food' | 'wood' | 'iron' | 'stone' | 'herbs', string> = {
  food: '군량',
  wood: '목재',
  iron: '철광',
  stone: '석재',
  herbs: '약초',
};

export const ChisoIndustryPanel: React.FC<ChisoIndustryPanelProps> = ({
  save,
  onGather,
  onCraft,
  onMaterialAction,
  onAssignOfficer,
  onRemovePlacedFurniture,
}) => {
  const [subTab, setSubTab] = useState<IndustrySubTab>('GATHER');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [warehouseFilter, setWarehouseFilter] = useState<'ALL' | ChisoPrimaryFieldId | ChisoWorkshopId>('ALL');
  const [ownedOnly, setOwnedOnly] = useState<boolean>(false);

  const ind = useMemo(
    () => (save ? normalizeChisoIndustryState(save.chisoIndustry, save.day) : null),
    [save]
  );

  const furnBuff = useMemo(
    () =>
      save
        ? evaluatePlacedFurnitureBonuses(save)
        : {
            dailyGold: 0,
            dailyFood: 0,
            dailyOrder: 0,
            dailySupport: 0,
            moraleBonus: 0,
            totalPlacedCount: 0,
          },
    [save]
  );

  const gukgi = useMemo(
    () => (save ? evaluateGukgiBenefits(save) : null),
    [save]
  );

  const rosterHeroes = useMemo(() => {
    if (!save) return [];
    return Object.keys(save.roster).map((hid) => ({
      id: hid,
      name: HERO_TEMPLATES[hid]?.name ?? hid,
      jobId: save.roster[hid]?.domesticProfile?.jobId,
    }));
  }, [save]);

  const totalOwnedMaterialUnits = useMemo(() => {
    if (!ind) return 0;
    return Object.values(ind.materials).reduce((acc, v) => acc + (v || 0), 0);
  }, [ind]);

  const warehouseItems = useMemo(() => {
    if (!ind) return [];
    return CHISO_MATERIALS.filter((m) => {
      const matchesSrc = warehouseFilter === 'ALL' ? true : m.source === warehouseFilter;
      const matchesOwned = ownedOnly ? (ind.materials[m.id] ?? 0) > 0 : true;
      return matchesSrc && matchesOwned;
    });
  }, [ind, warehouseFilter, ownedOnly]);

  const recipesByWorkshop = useMemo(
    () => ({
      COOKING: CHISO_INDUSTRY_RECIPES.filter((r) => r.workshop === 'COOKING'),
      JEWELRY: CHISO_INDUSTRY_RECIPES.filter((r) => r.workshop === 'JEWELRY'),
      FURNITURE: CHISO_INDUSTRY_RECIPES.filter((r) => r.workshop === 'FURNITURE'),
    }),
    []
  );

  const ownedOutputsByWorkshop = useMemo(() => {
    if (!ind) return { COOKING: [], JEWELRY: [], FURNITURE: [] };
    return {
      COOKING: CHISO_MATERIALS.filter((m) => m.source === 'COOKING' && (ind.materials[m.id] ?? 0) > 0),
      JEWELRY: CHISO_MATERIALS.filter((m) => m.source === 'JEWELRY' && (ind.materials[m.id] ?? 0) > 0),
      FURNITURE: CHISO_MATERIALS.filter((m) => m.source === 'FURNITURE' && (ind.materials[m.id] ?? 0) > 0),
    };
  }, [ind]);

  const legacyFurnCount = save?.itemEconomy?.residenceFurnishingIds?.length ?? 0;

  if (!save || !ind) {
    return (
      <div className="rounded-xl bg-[#1A130D] border border-[#6B5030] p-4 text-xs text-[#CBB594]">
        치소 생산 데이터를 불러오는 중입니다.
      </div>
    );
  }

  const runGather = (fieldId: ChisoPrimaryFieldId) => {
    if (!onGather) return;
    setFeedback(onGather(fieldId));
  };

  const runCraft = (recipeId: string, qty = 1) => {
    if (!onCraft) return;
    setFeedback(onCraft(recipeId, qty));
  };

  const runMatAction = (materialId: string, action: ChisoMaterialActionType, qty = 1) => {
    if (!onMaterialAction) return;
    setFeedback(onMaterialAction(materialId, action, qty));
  };

  const renderWorkshopSection = (workshopId: ChisoWorkshopId) => {
    const meta = CHISO_WORKSHOP_META[workshopId];
    const wsLv = ind.workshopLevels[workshopId] ?? 1;
    const wsExp = ind.workshopExp[workshopId] ?? 0;
    const nextExp = getChisoNextLevelExp(wsLv);
    const expPct = wsLv >= 10 ? 100 : Math.min(100, Math.round((wsExp / nextExp) * 100));
    const recipes = recipesByWorkshop[workshopId];
    const ownedOutputs = ownedOutputsByWorkshop[workshopId];

    return (
      <div className="p-3.5 space-y-3">
        {/* Workshop Level Banner */}
        <div className="rounded-lg border border-[#6B5030] bg-[#1C140E] p-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="text-sm font-extrabold"
                style={{ color: meta.color }}
              >
                {meta.name}
              </span>
              <span className="text-[10.5px] font-serif text-[#B89D77]">{meta.hanja}</span>
              <span className="px-1.5 py-0.5 rounded bg-[#2B2014] border border-[#8E6F42] text-[10.5px] font-mono-num font-bold text-[#FFE5A0]">
                Lv.{wsLv}
              </span>
              {wsLv >= 3 && (
                <span className="px-1.5 py-0.5 rounded bg-[#183022] border border-[#4CA97E] text-[10px] font-bold text-[#86EFAC]">
                  대성공 +20%
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#CBB594] mt-0.5">{meta.desc}</p>
          </div>
          <div className="min-w-[160px] flex-1 max-w-[240px]">
            <div className="flex justify-between text-[10px] font-mono-num text-[#DFCCA9] mb-1">
              <span>공방 숙련도</span>
              <span>{wsLv >= 10 ? 'MAX' : `${wsExp} / ${nextExp}`}</span>
            </div>
            <div className="h-2 rounded-full bg-[#0F0B08] border border-[#4A3826] overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${expPct}%`,
                  background: `linear-gradient(90deg, #8A652D, ${meta.color})`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Special Furniture Placement Showcase */}
        {workshopId === 'FURNITURE' && (
          <div className="rounded-lg border border-[#4A6B8F]/80 bg-gradient-to-b from-[#131C26] to-[#0E141B] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Armchair className="w-4 h-4 text-[#7DD3FC]" />
                <h4 className="text-xs font-extrabold text-[#E0F2FE]">
                  치소 관저 배치 현황 ({ind.placedFurnitureIds.length}/12점
                  {legacyFurnCount > 0 ? ` · 기존 장식 ${legacyFurnCount}점 연동` : ''})
                </h4>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono-num">
                <span className="text-[#FDE68A]">일일 은화 +{furnBuff.dailyGold}</span>
                <span className="text-[#86EFAC]">일일 군량 +{furnBuff.dailyFood}</span>
                <span className="text-[#93C5FD]">치안 +{furnBuff.dailyOrder}</span>
                <span className="text-[#F9A8D4]">민심 +{furnBuff.dailySupport}</span>
                <span className="text-[#C4B5FD]">사기 보너스 +{furnBuff.moraleBonus}</span>
              </div>
            </div>
            {ind.placedFurnitureIds.length === 0 ? (
              <p className="text-[11px] text-[#9EB2C5]">
                배치된 신규 가구·보석 장식이 없습니다. 아래에서 제작 후 [관저 배치]를 누르면 매일 버프가 누적 지급됩니다.
              </p>
            ) : (
              <div className="grid grid-cols-1 @sm:grid-cols-2 @xl:grid-cols-3 gap-2">
                {ind.placedFurnitureIds.map((fid) => {
                  const def = CHISO_MATERIAL_MAP[fid];
                  if (!def) return null;
                  return (
                    <div
                      key={fid}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#1A2531] border border-[#3B5570]"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold text-[#F0F9FF] truncate">
                          {def.name}
                        </div>
                        <div className="text-[10px] text-[#93C5FD]">
                          {def.furnishingBuff?.label}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onRemovePlacedFurniture?.(fid);
                          setFeedback(`[${def.name}] 관저에서 회수해 창고로 옮겼습니다.`);
                        }}
                        className="px-2 py-1 rounded bg-[#2A1D1B] hover:bg-[#3B2622] border border-[#8C5048] text-[10px] font-bold text-[#FECACA] cursor-pointer shrink-0 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        회수
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Recipes Grid */}
        <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
          {recipes.map((rec) => {
            const outDef = CHISO_MATERIAL_MAP[rec.outputId];
            const rarity = outDef ? RARITY_BADGE[outDef.rarity] : RARITY_BADGE.COMMON;
            const ownedOut = ind.materials[rec.outputId] ?? 0;
            const isPlaced = ind.placedFurnitureIds.includes(rec.outputId);
            const meetsLv = wsLv >= rec.requiredWorkshopLv;
            const meetsGold = save.gold >= rec.goldCost;
            const matEntries = Object.entries(rec.materials);
            const meetsAllMats = matEntries.every(([mid, need]) => (ind.materials[mid] ?? 0) >= need);
            const canCraft = meetsLv && meetsGold && meetsAllMats && Boolean(onCraft);

            return (
              <div
                key={rec.id}
                className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${
                  canCraft
                    ? 'bg-gradient-to-b from-[#231A12] to-[#140F0A] border-[#A88243]/85'
                    : 'bg-[#17120D] border-[#4A3A28]/80'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className={`px-1.5 py-[1px] rounded border text-[9.5px] font-bold ${rarity.className}`}>
                          {rarity.label}
                        </span>
                        <span className="px-1.5 py-[1px] rounded bg-[#2B2014] border border-[#6E5434] text-[9.5px] text-[#E6CFA8]">
                          {rec.tag}
                        </span>
                        {!meetsLv && (
                          <span className="px-1.5 py-[1px] rounded bg-[#3B1E1A] border border-[#A64F43] text-[9.5px] font-bold text-[#FCA5A5]">
                            Lv.{rec.requiredWorkshopLv} 필요
                          </span>
                        )}
                      </div>
                      <h5 className="text-xs font-extrabold text-[#FFF2CF] mt-1">{rec.name}</h5>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono-num text-[10.5px] px-1.5 py-0.5 rounded bg-[#100C09] border border-[#4D3B26] text-[#DFCCA9]">
                        보유 {ownedOut}
                      </span>
                      {isPlaced && (
                        <div className="text-[9.5px] font-bold text-[#7DD3FC] mt-0.5">관저 배치중</div>
                      )}
                    </div>
                  </div>
                  <p className="text-[10.5px] text-[#A9E6B8] font-medium">{rec.summary}</p>
                  {outDef && <p className="text-[10px] text-[#A89275]">{outDef.desc}</p>}

                  {/* Materials Checklist */}
                  <div className="pt-1.5 border-t border-[#3F3122] space-y-1">
                    <div className="text-[9.5px] font-bold text-[#B89D77]">필요 재료</div>
                    <div className="flex flex-wrap gap-1">
                      {matEntries.map(([mid, need]) => {
                        const have = ind.materials[mid] ?? 0;
                        const ok = have >= need;
                        const mDef = CHISO_MATERIAL_MAP[mid];
                        return (
                          <span
                            key={mid}
                            className={`px-1.5 py-0.5 rounded border text-[10px] font-mono-num ${
                              ok
                                ? 'bg-[#17281D] border-[#427A56] text-[#A7F3D0]'
                                : 'bg-[#2B1917] border-[#824139] text-[#FCA5A5]'
                            }`}
                          >
                            {mDef?.name ?? mid} {have}/{need}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Craft Buttons (x1 / x5 batch) */}
                {(() => {
                  const canCraft5 =
                    meetsLv &&
                    save.gold >= rec.goldCost * 5 &&
                    matEntries.every(([mid, need]) => (ind.materials[mid] ?? 0) >= need * 5) &&
                    Boolean(onCraft);
                  return (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={!canCraft}
                        onClick={() => runCraft(rec.id, 1)}
                        className={`flex-1 py-2 rounded-lg text-[11px] font-extrabold border inline-flex items-center justify-center gap-1 transition-all ${
                          canCraft
                            ? 'bg-gradient-to-b from-[#6B4A23] to-[#422C13] border-[#E7BC66] text-[#FFF3D4] hover:brightness-110 cursor-pointer'
                            : 'bg-[#211B16] border-[#3B3027] text-[#6E6053] cursor-not-allowed'
                        }`}
                      >
                        <Hammer className="w-3.5 h-3.5" />
                        <span>제작 (은화 {rec.goldCost})</span>
                      </button>
                      <button
                        type="button"
                        disabled={!canCraft5}
                        onClick={() => runCraft(rec.id, 5)}
                        title={`5회 일괄 제작 (은화 ${rec.goldCost * 5})`}
                        className={`px-2.5 py-2 rounded-lg text-[10.5px] font-extrabold border transition-all ${
                          canCraft5
                            ? 'bg-[#2A2014] border-[#C99C4A] text-[#FFE5A0] hover:brightness-110 cursor-pointer'
                            : 'bg-[#1D1712] border-[#342A22] text-[#5C5045] cursor-not-allowed'
                        }`}
                      >
                        ×5
                      </button>
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </div>

        {/* Owned Workshop Outputs Quick Actions */}
        {ownedOutputs.length > 0 && (
          <div className="rounded-lg border border-[#5C452B] bg-[#16110C] p-3 space-y-2">
            <div className="text-[11px] font-extrabold text-[#FFE4A0]">
              보유 중인 {meta.name} 완성품 ({ownedOutputs.length}종) — 즉시 활용
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
              {ownedOutputs.map((mat) => {
                const qty = ind.materials[mat.id] ?? 0;
                const isPlaced = ind.placedFurnitureIds.includes(mat.id);
                return (
                  <div
                    key={mat.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-[#1F1710] border border-[#473624]"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold text-[#FFF2CF]">
                        {mat.name}{' '}
                        <span className="font-mono-num text-[#F5D689]">×{qty}</span>
                      </div>
                      <div className="text-[10px] text-[#A89275]">{mat.usageTag}</div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {mat.rationValue && (
                        <button
                          type="button"
                          onClick={() => runMatAction(mat.id, 'TO_RATION', 1)}
                          className="px-2 py-1 rounded bg-[#1E3A26] border border-[#58A672] text-[10px] font-bold text-[#BBF7D0] cursor-pointer hover:brightness-110"
                        >
                          군량 편입
                        </button>
                      )}
                      {mat.furnishingBuff && !isPlaced && (
                        <button
                          type="button"
                          onClick={() => runMatAction(mat.id, 'PLACE_FURNISHING', 1)}
                          className="px-2 py-1 rounded bg-[#1B2F47] border border-[#60A5FA] text-[10px] font-bold text-[#DBEAFE] cursor-pointer hover:brightness-110"
                        >
                          관저 배치
                        </button>
                      )}
                      {mat.tributeFame && (
                        <button
                          type="button"
                          onClick={() => runMatAction(mat.id, 'TRIBUTE_FAME', 1)}
                          className="px-2 py-1 rounded bg-[#2D1F3E] border border-[#C084FC] text-[10px] font-bold text-[#F3E8FF] cursor-pointer hover:brightness-110"
                        >
                          헌상 +{mat.tributeFame}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => runMatAction(mat.id, 'SELL_GOLD', 1)}
                        className="px-2 py-1 rounded bg-[#362614] border border-[#C99C4A] text-[10px] font-bold text-[#FFE5A0] cursor-pointer hover:brightness-110"
                      >
                        매각 +{mat.sellGold}냥
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      data-testid="citadel-industry-section"
      className="rounded-xl bg-gradient-to-b from-[#231A12] to-[#140F0A] border-2 border-[#A88243]/80 overflow-hidden shadow-lg"
    >
      {/* Header */}
      <div className="p-3.5 border-b border-[#6B5030] bg-gradient-to-r from-[#2D2115] via-[#21170E] to-[#17110B] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-lg border-2 border-[#D4A853] bg-[#362614] flex items-center justify-center text-[#F5D689]">
            <Hammer className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-extrabold text-[#FFF2CF]">
                치소 5대 생산 · 3대 공방 체계화 작업장
              </h3>
              <span className="px-1.5 py-0.5 rounded bg-[#14100C] border border-[#6E5434] text-[10px] font-mono-num text-[#DFCCA9]">
                재료 보유 총 {totalOwnedMaterialUnits}개
              </span>
              {furnBuff.totalPlacedCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-[#162736] border border-[#4D89BF] text-[10px] font-mono-num font-bold text-[#93C5FD]">
                  관저 배치 {furnBuff.totalPlacedCount}점 (은+{furnBuff.dailyGold}/식+{furnBuff.dailyFood})
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#CBB594]">
              농업·축산·어류·광산·나무작업 재료를 체계적으로 모아 요리·보석세공·가구제작으로 연결합니다.
            </p>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono-num">
          <span className="px-2 py-1 rounded bg-[#16100B] border border-[#5A4329] text-[#FDE68A]">
            보유 은화 {save.gold.toLocaleString()}
          </span>
          <span className="px-2 py-1 rounded bg-[#16100B] border border-[#4A6B53] text-[#86EFAC]">
            군량 {(save.food ?? 0).toLocaleString()}
          </span>
          <span className="px-2 py-1 rounded bg-[#16100B] border border-[#5A4329] text-[#DFCCA9]">
            누적 작업 {ind.totalGatherCount}회 · 제작 {ind.totalCraftCount}회
          </span>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-[#523E29] bg-[#18120D]">
        {(
          [
            { id: 'GATHER', label: '5대 생산·채집', icon: <Wheat className="w-3.5 h-3.5" /> },
            { id: 'COOKING', label: `요리 작업 (Lv.${ind.workshopLevels.COOKING})`, icon: <UtensilsCrossed className="w-3.5 h-3.5" /> },
            { id: 'JEWELRY', label: `보석 세공 (Lv.${ind.workshopLevels.JEWELRY})`, icon: <Gem className="w-3.5 h-3.5" /> },
            { id: 'FURNITURE', label: `가구 제작·배치 (Lv.${ind.workshopLevels.FURNITURE})`, icon: <Armchair className="w-3.5 h-3.5" /> },
            { id: 'WAREHOUSE', label: `재료 창고 (${totalOwnedMaterialUnits})`, icon: <Package className="w-3.5 h-3.5" /> },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-testid={`chiso-industry-subtab-${tab.id}`}
            onClick={() => setSubTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer transition-all ${
              subTab === tab.id
                ? 'bg-gradient-to-b from-[#5B4021] to-[#342312] border border-[#E7BC66] text-[#FFF3D4] shadow'
                : 'border border-transparent text-[#CBB89C] hover:text-[#FFF0CE] hover:bg-[#2A2016]'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className="mx-3.5 mt-3 px-3 py-2 rounded-lg bg-[#2A2014] border border-[#C99C4A] flex items-center justify-between gap-2 text-[11px] font-semibold text-[#FFE9B0]">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[10px] text-[#DFCCA9] hover:text-white cursor-pointer"
          >
            닫기
          </button>
        </div>
      )}

      {/* TAB 1: 5 PRIMARY FIELDS */}
      {subTab === 'GATHER' && (
        <div className="p-3.5 space-y-3">
          {gukgi && (gukgi.culinaryRationYieldPct > 0 || gukgi.culinaryReserveBonusPct > 0) && (
            <div className="px-3 py-2 rounded-lg bg-[#16231B] border border-[#3F6D4D] text-[10.5px] text-[#BBF7D0]">
              국기 혜택 연동 중: 요리 군량 환산 +{gukgi.culinaryRationYieldPct + gukgi.culinaryReserveBonusPct}% · 추가 사기 +{gukgi.culinaryMoraleBonus}
            </div>
          )}

          <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-3">
            {CHISO_PRIMARY_FIELD_ORDER.map((fieldId) => {
              const def = CHISO_PRIMARY_FIELDS[fieldId];
              const used = ind.dailyGatherUsed[fieldId] ?? 0;
              const remaining = Math.max(0, def.dailyLimit - used);
              const lv = ind.fieldLevels[fieldId] ?? 1;
              const exp = ind.fieldExp[fieldId] ?? 0;
              const nextExp = getChisoNextLevelExp(lv);
              const expPct = lv >= 10 ? 100 : Math.min(100, Math.round((exp / nextExp) * 100));
              const buildingLv = save.buildings[def.buildingId] ?? 0;
              const assignedId = ind.assignedOfficers[fieldId] ?? '';
              const assignedHero = assignedId ? save.roster[assignedId] : undefined;
              const isJobMatch = Boolean(
                assignedHero?.domesticProfile?.jobId &&
                  def.recommendedJobs.includes(assignedHero.domesticProfile.jobId)
              );
              const canGather = remaining > 0 && save.gold >= def.goldCost && Boolean(onGather);

              return (
                <div
                  key={fieldId}
                  data-testid={`chiso-field-card-${fieldId}`}
                  className="rounded-xl border p-3 flex flex-col justify-between gap-2.5 shadow"
                  style={{
                    backgroundColor: def.bgHex,
                    borderColor: def.borderHex,
                  }}
                >
                  <div className="space-y-2">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center bg-black/35 border"
                          style={{ borderColor: def.borderHex, color: def.color }}
                        >
                          {FIELD_ICONS[fieldId]}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs font-extrabold" style={{ color: def.color }}>
                              {def.name}
                            </h4>
                            <span className="text-[10px] font-serif text-white/60">{def.hanja}</span>
                          </div>
                          <div className="text-[10px] font-mono-num text-white/75">
                            숙련 Lv.{lv} · 시설 보너스 Lv.{buildingLv} (+{buildingLv * 8}%)
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-mono-num font-bold ${
                          remaining > 0
                            ? 'bg-black/35 border-white/25 text-[#FFF2CF]'
                            : 'bg-[#3D1D1A] border-[#B8544A] text-[#FCA5A5]'
                        }`}
                      >
                        남음 {remaining}/{def.dailyLimit}
                      </span>
                    </div>

                    <p className="text-[10.5px] text-white/80 leading-snug">{def.desc}</p>

                    {/* EXP Progress */}
                    <div>
                      <div className="flex justify-between text-[9.5px] font-mono-num text-white/70 mb-0.5">
                        <span>분야 숙련도</span>
                        <span>{lv >= 10 ? 'MAX' : `${exp}/${nextExp}`}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-black/45 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${expPct}%`, backgroundColor: def.color }}
                        />
                      </div>
                    </div>

                    {/* Assigned Officer */}
                    <div className="flex items-center gap-1.5 bg-black/30 border border-white/10 rounded-lg px-2 py-1.5">
                      <UserCheck className="w-3.5 h-3.5 shrink-0 text-[#FDE68A]" />
                      <select
                        value={assignedId}
                        onChange={(e) => {
                          const val = e.target.value || null;
                          onAssignOfficer?.(fieldId, val);
                          setFeedback(
                            val
                              ? `[${def.name}] 담당관에 ${HERO_TEMPLATES[val]?.name ?? val} 배치 (일일 자동 채집 활성)`
                              : `[${def.name}] 담당관 배치를 해제했습니다.`
                          );
                        }}
                        className="w-full bg-transparent text-[10.5px] text-[#FFF2CF] outline-none cursor-pointer"
                      >
                        <option value="" className="bg-[#1A130D] text-[#CBB594]">
                          담당 장수 미배치 (배치 시 자동 채집)
                        </option>
                        {rosterHeroes.map((h) => {
                          const match = Boolean(h.jobId && def.recommendedJobs.includes(h.jobId));
                          return (
                            <option
                              key={h.id}
                              value={h.id}
                              className="bg-[#1A130D] text-[#FFF2CF]"
                            >
                              {h.name}
                              {match ? ' ★적합' : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    {isJobMatch && (
                      <div className="text-[10px] font-bold text-[#86EFAC]">
                        ★ 적합 직무 장수 배치 중 — 산출량 +20% · 희귀 확률 +8%
                      </div>
                    )}

                    {/* Drop Table */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9.5px] text-white/65">
                        <span>주요 산출 재료 (보유량)</span>
                        <span>
                          기본 +{def.coreResourceBonus.amount}{' '}
                          {CORE_RESOURCE_LABELS[def.coreResourceBonus.key]}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {def.drops.map((d) => {
                          const mDef = CHISO_MATERIAL_MAP[d.materialId];
                          const rBadge = mDef ? RARITY_BADGE[mDef.rarity] : RARITY_BADGE.COMMON;
                          const owned = ind.materials[d.materialId] ?? 0;
                          return (
                            <span
                              key={d.materialId}
                              className={`px-1.5 py-0.5 rounded border text-[9.5px] font-mono-num ${rBadge.className}`}
                              title={mDef?.usageTag}
                            >
                              {mDef?.name ?? d.materialId} ({owned})
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Gather Button */}
                  <button
                    type="button"
                    disabled={!canGather}
                    onClick={() => runGather(fieldId)}
                    className={`w-full py-2 rounded-lg text-[11px] font-extrabold border inline-flex items-center justify-center gap-1.5 transition-all ${
                      canGather
                        ? 'bg-gradient-to-b from-[#6B4A23] to-[#422C13] border-[#E7BC66] text-[#FFF3D4] hover:brightness-110 cursor-pointer'
                        : 'bg-black/35 border-white/15 text-white/40 cursor-not-allowed'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {remaining <= 0 ? '오늘 작업 완료' : `작업 실행 (은화 ${def.goldCost})`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2~4: WORKSHOPS */}
      {subTab === 'COOKING' && renderWorkshopSection('COOKING')}
      {subTab === 'JEWELRY' && renderWorkshopSection('JEWELRY')}
      {subTab === 'FURNITURE' && renderWorkshopSection('FURNITURE')}

      {/* TAB 5: SYSTEMATIC MATERIAL WAREHOUSE */}
      {subTab === 'WAREHOUSE' && (
        <div className="p-3.5 space-y-3">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setWarehouseFilter('ALL')}
              className={`px-2 py-1 rounded text-[10.5px] font-bold border cursor-pointer ${
                warehouseFilter === 'ALL'
                  ? 'bg-[#4E361B] border-[#E7BC66] text-[#FFF3D4]'
                  : 'bg-[#18120D] border-[#4D3B26] text-[#CBB594]'
              }`}
            >
              전체 ({CHISO_MATERIALS.length})
            </button>
            {SOURCE_ORDER.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setWarehouseFilter(src)}
                className={`px-2 py-1 rounded text-[10.5px] font-bold border cursor-pointer ${
                  warehouseFilter === src
                    ? 'bg-[#4E361B] border-[#E7BC66] text-[#FFF3D4]'
                    : 'bg-[#18120D] border-[#4D3B26] text-[#CBB594]'
                }`}
              >
                {SOURCE_LABELS[src].split(' ')[0]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOwnedOnly((v) => !v)}
              className={`ml-auto px-2.5 py-1 rounded text-[10.5px] font-bold border cursor-pointer ${
                ownedOnly
                  ? 'bg-[#1D3E29] border-[#58A672] text-[#BBF7D0]'
                  : 'bg-[#18120D] border-[#4D3B26] text-[#CBB594]'
              }`}
            >
              {ownedOnly ? '보유 품목만 ON' : '보유 품목만'}
            </button>
          </div>

          <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2">
            {warehouseItems.map((mat) => {
              const owned = ind.materials[mat.id] ?? 0;
              const rBadge = RARITY_BADGE[mat.rarity];
              const isPlaced = ind.placedFurnitureIds.includes(mat.id);
              return (
                <div
                  key={mat.id}
                  className={`rounded-lg border p-2.5 flex flex-col justify-between gap-2 ${
                    owned > 0
                      ? 'bg-[#1C150F] border-[#6E5333]'
                      : 'bg-[#140F0B] border-[#382C20] opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1">
                          <span className={`px-1.5 py-[1px] rounded border text-[9px] font-bold ${rBadge.className}`}>
                            {rBadge.label}
                          </span>
                          <span className="text-[9.5px] text-[#A89275]">
                            {SOURCE_LABELS[mat.source].split(' ')[0]}
                          </span>
                        </div>
                        <div className="text-[11.5px] font-extrabold text-[#FFF2CF] mt-0.5">
                          {mat.name}
                        </div>
                      </div>
                      <span
                        className={`font-mono-num text-[11px] px-1.5 py-0.5 rounded border shrink-0 ${
                          owned > 0
                            ? 'bg-[#2A1F14] border-[#C99C4A] text-[#FFE5A0] font-bold'
                            : 'bg-[#100C09] border-[#382C20] text-[#7D6C58]'
                        }`}
                      >
                        {owned} {mat.unitLabel}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#93C5FD] mt-1">{mat.usageTag}</div>
                  </div>

                  {owned > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1.5 border-t border-[#362A1E]">
                      {mat.rationValue && (
                        <button
                          type="button"
                          onClick={() => runMatAction(mat.id, 'TO_RATION', 1)}
                          className="px-2 py-0.5 rounded bg-[#1E3A26] border border-[#58A672] text-[10px] font-bold text-[#BBF7D0] cursor-pointer hover:brightness-110"
                        >
                          군량 +{mat.rationValue}
                        </button>
                      )}
                      {mat.feedType && (
                        <button
                          type="button"
                          onClick={() => runMatAction(mat.id, 'TO_FEED', 1)}
                          className="px-2 py-0.5 rounded bg-[#1F2E3F] border border-[#60A5FA] text-[10px] font-bold text-[#DBEAFE] cursor-pointer hover:brightness-110"
                        >
                          사료 입고
                        </button>
                      )}
                      {mat.furnishingBuff && !isPlaced && (
                        <button
                          type="button"
                          onClick={() => runMatAction(mat.id, 'PLACE_FURNISHING', 1)}
                          className="px-2 py-0.5 rounded bg-[#1B2F47] border border-[#7DD3FC] text-[10px] font-bold text-[#E0F2FE] cursor-pointer hover:brightness-110"
                        >
                          관저 배치
                        </button>
                      )}
                      {mat.tributeFame && (
                        <button
                          type="button"
                          onClick={() => runMatAction(mat.id, 'TRIBUTE_FAME', 1)}
                          className="px-2 py-0.5 rounded bg-[#2D1F3E] border border-[#C084FC] text-[10px] font-bold text-[#F3E8FF] cursor-pointer hover:brightness-110 inline-flex items-center gap-0.5"
                        >
                          <Crown className="w-2.5 h-2.5" />
                          헌상
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => runMatAction(mat.id, 'SELL_GOLD', 1)}
                        className="px-2 py-0.5 rounded bg-[#362614] border border-[#C99C4A] text-[10px] font-bold text-[#FFE5A0] cursor-pointer hover:brightness-110 inline-flex items-center gap-0.5"
                      >
                        <Coins className="w-2.5 h-2.5" />
                        +{mat.sellGold}냥
                      </button>
                      {owned >= 2 && (
                        <button
                          type="button"
                          onClick={() => runMatAction(mat.id, 'SELL_GOLD', owned)}
                          className="px-2 py-0.5 rounded bg-[#2B1F12] border border-[#8E6F42] text-[10px] font-bold text-[#E6CF9B] cursor-pointer hover:brightness-110"
                        >
                          전량 매각
                        </button>
                      )}
                      {owned >= 2 && mat.rationValue && (
                        <button
                          type="button"
                          onClick={() => runMatAction(mat.id, 'TO_RATION', owned)}
                          className="px-2 py-0.5 rounded bg-[#162C1E] border border-[#427A56] text-[10px] font-bold text-[#A7F3D0] cursor-pointer hover:brightness-110"
                        >
                          전량 군량
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Logs */}
      {ind.recentLogs.length > 0 && (
        <div className="px-3.5 pb-3 pt-2 border-t border-[#423222] bg-[#130E0A]">
          <div className="text-[10.5px] font-bold text-[#D9BE87] mb-1 inline-flex items-center gap-1">
            <ScrollText className="w-3 h-3" />
            최근 치소 생산·제작 기록
          </div>
          <div className="space-y-0.5 max-h-[82px] overflow-y-auto text-[10.5px] text-[#CBB594]">
            {ind.recentLogs.slice(0, 5).map((log, i) => (
              <div key={`${i}-${log.slice(0, 12)}`} className="truncate">
                • {log}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
