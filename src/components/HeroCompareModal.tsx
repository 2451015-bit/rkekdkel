import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, HeartHandshake, Shield, Sparkles, Swords, X } from 'lucide-react';
import {
  COMBO_SKILLS,
  ELEMENT_INFO,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  TROOP_CLASSES,
  makePairKey,
} from '../data/gameData';
import {
  BondState,
  BuildingId,
  CommandSealState,
  FamilyUnionBonuses,
  FormationId,
  FormationSlot,
  HeroInstance,
  HeroStatShopKey,
  HorseInstance,
  InventoryItem,
  MasterEmblemState,
  MasterTreasureInstance,
  MasterTreasureSlotId,
  RpgTraitId,
  SpecialRegimentState,
  SpecialTalismanState,
  StrategicFlagState,
  WarArtState,
} from '../types/game';
import {
  CitadelGovernanceOptions,
  calculateHeroCoreAndDerived,
  evaluateCollections,
  getElementMultiplier,
  getHeroActiveTroopClass,
  getPromotionLabel,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import { scoreUnitPower } from '../utils/progressionLogic';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait } from './HeroPortrait';

interface HeroCompareModalProps {
  heroes: HeroInstance[];
  initialLeftId: string;
  roster: Record<string, HeroInstance>;
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  bonds: Record<string, BondState>;
  formationId: FormationId;
  formationLevels: Record<FormationId, number>;
  formationSlots: FormationSlot[];
  specialRegiments?: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  commandSeals?: Record<string, CommandSealState>;
  masterEmblems?: Record<string, MasterEmblemState>;
  specialTalismans?: Record<string, SpecialTalismanState>;
  masterTreasures?: MasterTreasureInstance[];
  equippedMasterTreasures?: Partial<Record<MasterTreasureSlotId, string>>;
  horses?: HorseInstance[];
  citadelGovernance?: CitadelGovernanceOptions;
  rpgTraitLevels?: Partial<Record<RpgTraitId, number>>;
  heroStatShopLevels?: Partial<Record<HeroStatShopKey, number>>;
  familyUnionBonuses?: FamilyUnionBonuses;
  onSelectHeroInRoster: (heroId: string) => void;
  onClose: () => void;
}

export const HeroCompareModal: React.FC<HeroCompareModalProps> = ({
  heroes,
  initialLeftId,
  roster,
  inventory,
  buildings,
  bonds,
  formationId,
  formationLevels,
  formationSlots,
  specialRegiments,
  strategicFlags,
  warArts,
  commandSeals,
  masterEmblems,
  specialTalismans,
  masterTreasures,
  equippedMasterTreasures,
  horses,
  citadelGovernance,
  rpgTraitLevels,
  heroStatShopLevels,
  familyUnionBonuses,
  onSelectHeroInRoster,
  onClose,
}) => {
  const { inspectHero, inspectComboSkill } = useDetailInspect();
  const defaultRightId =
    heroes.find((h) => h.id !== initialLeftId)?.id ?? initialLeftId;
  const [leftId, setLeftId] = useState<string>(initialLeftId);
  const [rightId, setRightId] = useState<string>(defaultRightId);

  const deployedIds = useMemo(
    () => formationSlots.map((s) => s.heroId),
    [formationSlots]
  );
  const colEval = useMemo(
    () => evaluateCollections(roster, inventory),
    [roster, inventory]
  );

  const evalHero = (hid: string) => {
    const hero = roster[hid] ?? heroes[0];
    if (!hero) return null;
    const tpl = HERO_TEMPLATES[hero.id];
    const activeTroop = getHeroActiveTroopClass(hero, inventory);
    const cls = TROOP_CLASSES[activeTroop] ?? TROOP_CLASSES.spearman;
    const slot = formationSlots.find((s) => s.heroId === hero.id);
    const heroFormId = hero.formationId ?? formationId;
    const docLv = formationLevels[heroFormId] ?? 1;

    const { core, derived } = calculateHeroCoreAndDerived(hero, inventory, buildings, {
      formationId: heroFormId,
      formationLevel: docLv,
      row: slot?.row ?? cls.recommendedRow,
      collectionBonuses: colEval.bonuses,
      roster,
      bonds,
      deployedIds,
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
      masterEmblems,
      specialTalismans,
      masterTreasures,
      equippedMasterTreasures,
      horses,
      citadelGovernance,
      rpgTraitLevels,
      heroStatShopLevels,
      familyUnionBonuses,
    });

    return {
      hero,
      tpl,
      cls,
      core,
      derived,
      power: scoreUnitPower(derived),
    };
  };

  const leftData = useMemo(
    () => evalHero(leftId),
    [
      leftId,
      roster,
      heroes,
      inventory,
      buildings,
      colEval,
      bonds,
      deployedIds,
      formationId,
      formationLevels,
      formationSlots,
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
      masterEmblems,
      specialTalismans,
      masterTreasures,
      equippedMasterTreasures,
      horses,
      citadelGovernance,
      rpgTraitLevels,
      heroStatShopLevels,
      familyUnionBonuses,
    ]
  );

  const rightData = useMemo(
    () => evalHero(rightId),
    [
      rightId,
      roster,
      heroes,
      inventory,
      buildings,
      colEval,
      bonds,
      deployedIds,
      formationId,
      formationLevels,
      formationSlots,
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
      masterEmblems,
      specialTalismans,
      masterTreasures,
      equippedMasterTreasures,
      horses,
      citadelGovernance,
      rpgTraitLevels,
      heroStatShopLevels,
      familyUnionBonuses,
    ]
  );

  if (!leftData || !rightData) return null;

  const pairKey = makePairKey(leftData.hero.id, rightData.hero.id);
  const histBond = HISTORICAL_BONDS[pairKey];
  const activeBond = bonds[pairKey];
  const comboSkill = COMBO_SKILLS.find(
    (c) =>
      (c.heroPair[0] === leftData.hero.id && c.heroPair[1] === rightData.hero.id) ||
      (c.heroPair[1] === leftData.hero.id && c.heroPair[0] === rightData.hero.id)
  );
  const isPrimaryRival =
    HERO_PRIMARY_RIVAL[leftData.hero.id]?.rivalId === rightData.hero.id ||
    HERO_PRIMARY_RIVAL[rightData.hero.id]?.rivalId === leftData.hero.id;
  const elemCheck = getElementMultiplier(
    leftData.tpl.element,
    rightData.tpl.element,
    'CLEAR',
    'PLAIN'
  );

  const statRows: {
    label: string;
    leftVal: number;
    rightVal: number;
    suffix?: string;
  }[] = [
    { label: '종합 전투력', leftVal: leftData.power, rightVal: rightData.power },
    { label: '최대 병력', leftVal: leftData.derived.maxHp, rightVal: rightData.derived.maxHp },
    { label: '물리 공격', leftVal: leftData.derived.atk, rightVal: rightData.derived.atk },
    { label: '책략 위력', leftVal: leftData.derived.mag, rightVal: rightData.derived.mag },
    { label: '물리 방어', leftVal: leftData.derived.def, rightVal: rightData.derived.def },
    { label: '책략 방어', leftVal: leftData.derived.magDef ?? 0, rightVal: rightData.derived.magDef ?? 0 },
    { label: '기동 속도', leftVal: leftData.derived.spd, rightVal: rightData.derived.spd },
    {
      label: '치명타율',
      leftVal: Number(leftData.derived.critRate.toFixed(1)),
      rightVal: Number(rightData.derived.critRate.toFixed(1)),
      suffix: '%',
    },
    {
      label: '치명 피해',
      leftVal: Math.round(leftData.derived.critDmgPct ?? 150),
      rightVal: Math.round(rightData.derived.critDmgPct ?? 150),
      suffix: '%',
    },
    {
      label: '회피율',
      leftVal: Number(leftData.derived.evadeRate.toFixed(1)),
      rightVal: Number(rightData.derived.evadeRate.toFixed(1)),
      suffix: '%',
    },
    {
      label: '방어 관통',
      leftVal: Math.round(leftData.derived.defPiercePct ?? 0),
      rightVal: Math.round(rightData.derived.defPiercePct ?? 0),
      suffix: '%',
    },
  ];

  const handleSwap = () => {
    setLeftId(rightId);
    setRightId(leftId);
  };

  return (
    <div
      data-testid="hero-compare-modal"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92%] flex flex-col rounded-xl bg-[#18130E] border-2 border-[#8F7043] shadow-2xl overflow-hidden text-xs text-[#EDE1CB]"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-4 py-2.5 border-b border-[#4D3B28] bg-gradient-to-r from-[#241A12] via-[#342619] to-[#241A12]">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-[#F2C15A]" />
            <h3 className="text-sm sm:text-base font-bold text-[#F6E8CC]">
              장수 2인 전력 비교 · 상성 분석실
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[#D4A853] hover:text-white cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-4 space-y-3.5">
          {/* Selector Bar */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <select
              aria-label="좌측 장수 선택"
              data-testid="compare-select-left"
              value={leftData.hero.id}
              onChange={(e) => setLeftId(e.target.value)}
              className="w-full rounded-lg border border-[#6E5333] bg-[#211912] px-2.5 py-2 text-xs font-bold text-[#FAF0DC]"
            >
              {heroes.map((h) => {
                const t = HERO_TEMPLATES[h.id];
                return (
                  <option key={h.id} value={h.id}>
                    {t?.name ?? h.id} (Lv.{h.level} · {getPromotionLabel(h.promotionTier ?? 0)})
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              onClick={handleSwap}
              className="p-2 rounded-lg border border-[#6E5333] bg-[#251C14] hover:bg-[#33261B] text-[#F2C15A] cursor-pointer"
              title="좌우 교체"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <select
              aria-label="우측 장수 선택"
              data-testid="compare-select-right"
              value={rightData.hero.id}
              onChange={(e) => setRightId(e.target.value)}
              className="w-full rounded-lg border border-[#6E5333] bg-[#211912] px-2.5 py-2 text-xs font-bold text-[#FAF0DC]"
            >
              {heroes.map((h) => {
                const t = HERO_TEMPLATES[h.id];
                return (
                  <option key={h.id} value={h.id}>
                    {t?.name ?? h.id} (Lv.{h.level} · {getPromotionLabel(h.promotionTier ?? 0)})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Side-by-Side Hero Header Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { data: leftData, side: 'LEFT' as const },
              { data: rightData, side: 'RIGHT' as const },
            ].map(({ data, side }) => {
              const elem = ELEMENT_INFO[data.tpl.element];
              return (
                <div
                  key={`${side}-${data.hero.id}`}
                  className="rounded-lg border border-[#4A3828] bg-[#14100C] p-2.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <HeroPortrait
                      src={resolveHeroPortraitUrl(data.hero, {
                        inventory,
                        specialRegiments,
                        fallbackUrl: data.tpl.portraitUrl,
                      })}
                      name={data.tpl.name}
                      element={data.tpl.element}
                      promotionTier={data.hero.promotionTier ?? 0}
                      size="xs"
                      onClick={() => inspectHero(data.hero.id)}
                      title={`${data.tpl.name} 상세정보 보기`}
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-[#FAF0DC] truncate">
                        {data.tpl.name} · Lv.{data.hero.level}
                      </div>
                      <div className="text-[11px] text-[#B7A68E] truncate">
                        {data.cls.name} · <span style={{ color: elem.color }}>{elem.name}</span>
                      </div>
                      <div className="text-[10.5px] font-mono-num text-[#DFC48C]">
                        무 {data.core.str} · 지 {data.core.int} · 통 {data.core.ldr} · 민 {data.core.agi}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectHeroInRoster(data.hero.id);
                      onClose();
                    }}
                    className="shrink-0 px-2 py-1 rounded border border-[#6E5333] bg-[#251C14] hover:bg-[#34281D] text-[10.5px] font-bold text-[#F3D792] cursor-pointer"
                  >
                    상세
                  </button>
                </div>
              );
            })}
          </div>

          {/* Element & Bond/Rival Relationship Analysis */}
          <div className="rounded-lg border border-[#4A3828] bg-[#130F0B] p-3 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-[#F2C15A] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                상성 · 인연 · 합동기 분석
              </span>
              <span
                className={`font-bold ${
                  elemCheck.relation === 'ADVANTAGE'
                    ? 'text-[#5ED098]'
                    : elemCheck.relation === 'DISADVANTAGE'
                    ? 'text-[#F06A59]'
                    : 'text-[#CBB897]'
                }`}
              >
                {leftData.tpl.name} → {rightData.tpl.name}:{' '}
                {elemCheck.relation === 'ADVANTAGE'
                  ? '오행 상극 우위 (1.30x)'
                  : elemCheck.relation === 'DISADVANTAGE'
                  ? '오행 상극 열세 (0.80x)'
                  : '오행 대등 (1.00x)'}
              </span>
            </div>

            {leftData.hero.id === rightData.hero.id ? (
              <div className="text-[11px] text-[#9E8E78]">
                동일 장수를 선택했습니다. 다른 장수를 선택하면 두 장수의 능력치 차이와 인연을 비교할 수 있습니다.
              </div>
            ) : (
              <div className="space-y-1 text-[11px] text-[#DFD1BC]">
                {histBond ? (
                  <div className="flex items-center gap-1.5 text-[#7BE3B0]">
                    <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      역사 인연 <strong>{histBond.title}</strong> ({histBond.bonusLabel})
                      {activeBond ? ` · 현재 인연 Lv.${activeBond.level}` : ''}
                    </span>
                  </div>
                ) : (
                  <div className="text-[#9E8E78]">
                    특수 역사 인연 없음 · 동시 출진 시 기본 전우 유대 누적
                  </div>
                )}
                {comboSkill && (
                  <div
                    onClick={() => inspectComboSkill(comboSkill.id)}
                    title={`${comboSkill.name} 상세정보 보기`}
                    className="flex items-center gap-1.5 text-[#F5D689] hover:underline cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      전용 합동기 해금 대상: <strong>{comboSkill.name}</strong> (필요 인연 Lv.{comboSkill.requiredBondLevel})
                    </span>
                  </div>
                )}
                {isPrimaryRival && (
                  <div className="text-[#F09A6A]">
                    숙적 관계 활성화: 서로 다른 진영·호적수 자극으로 상시 숙적 시너지가 작동합니다.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Stat Delta Matrix */}
          <div className="rounded-lg border border-[#4A3828] bg-[#130F0B] divide-y divide-[#2B2117]">
            <div className="grid grid-cols-12 px-3 py-2 text-[10.5px] font-bold text-[#B7A68E] bg-[#1B140E]">
              <div className="col-span-4 text-left">{leftData.tpl.name}</div>
              <div className="col-span-4 text-center">능력치 / 격차</div>
              <div className="col-span-4 text-right">{rightData.tpl.name}</div>
            </div>
            {statRows.map((row) => {
              const diff = Number((row.leftVal - row.rightVal).toFixed(1));
              const maxV = Math.max(1, row.leftVal, row.rightVal);
              const leftPct = Math.round((row.leftVal / maxV) * 100);
              const rightPct = Math.round((row.rightVal / maxV) * 100);
              const sfx = row.suffix ?? '';

              return (
                <div key={row.label} className="px-3 py-2 space-y-1">
                  <div className="grid grid-cols-12 items-center text-xs font-mono-num">
                    <div
                      className={`col-span-4 font-bold ${
                        diff > 0 ? 'text-[#5ED098]' : diff < 0 ? 'text-[#B7A68E]' : 'text-[#EDE1CB]'
                      }`}
                    >
                      {row.leftVal.toLocaleString()}
                      {sfx}
                    </div>
                    <div className="col-span-4 text-center">
                      <span className="text-[11px] font-sans text-[#E6CE9E]">{row.label}</span>
                      {diff !== 0 && (
                        <span
                          className={`ml-1.5 text-[10.5px] font-bold ${
                            diff > 0 ? 'text-[#5ED098]' : 'text-[#F06A59]'
                          }`}
                        >
                          ({diff > 0 ? `+${diff.toLocaleString()}` : diff.toLocaleString()}
                          {sfx})
                        </span>
                      )}
                    </div>
                    <div
                      className={`col-span-4 text-right font-bold ${
                        diff < 0 ? 'text-[#5ED098]' : diff > 0 ? 'text-[#B7A68E]' : 'text-[#EDE1CB]'
                      }`}
                    >
                      {row.rightVal.toLocaleString()}
                      {sfx}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 h-1.5">
                    <div className="bg-[#231A12] rounded overflow-hidden flex justify-end">
                      <div
                        className={`h-full ${diff >= 0 ? 'bg-[#5ED098]' : 'bg-[#7A6A58]'}`}
                        style={{ width: `${leftPct}%` }}
                      />
                    </div>
                    <div className="bg-[#231A12] rounded overflow-hidden">
                      <div
                        className={`h-full ${diff <= 0 ? 'bg-[#5ED098]' : 'bg-[#7A6A58]'}`}
                        style={{ width: `${rightPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
