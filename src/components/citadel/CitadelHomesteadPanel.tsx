import React, { useMemo, useState } from 'react';
import {
  Baby,
  Beef,
  Droplets,
  Flame,
  Heart,
  Package,
  ScrollText,
  Sparkles,
  Thermometer,
  Trash2,
  UtensilsCrossed,
  Wheat,
  Wrench,
  Zap,
} from 'lucide-react';
import type {
  GameSaveState,
  HomesteadFacilityId,
  HomesteadFeedKind,
  LivestockSpeciesId,
} from '../../types/game';
import { getThreeKingdomsSeason } from '../../utils/rpgPolish2026';
import {
  GROWTH_STAGE_META,
  HOMESTEAD_DISHES,
  HOMESTEAD_DISH_ORDER,
  HOMESTEAD_FACILITIES,
  HOMESTEAD_FACILITY_ORDER,
  HOMESTEAD_FEEDS,
  HOMESTEAD_FEED_ORDER,
  HOMESTEAD_INGREDIENTS,
  LIVESTOCK_SPECIES,
  LIVESTOCK_SPECIES_ORDER,
  countAnimalsByFacility,
  getBarnCapacity,
  getCoopCapacity,
  getHomesteadFacilityCost,
  normalizeHomesteadState,
} from '../../systems/domestic/homesteadSurvivalSystem';

type HomesteadSubTab = 'RANCH' | 'FEED' | 'KITCHEN' | 'PANTRY' | 'FACILITIES';

export interface CitadelHomesteadPanelProps {
  save: GameSaveState;
  onAdoptAnimal: (speciesId: LivestockSpeciesId) => string;
  onFeedAnimal: (animalId: string, preferredFeed?: HomesteadFeedKind) => string;
  onWaterAnimal: (animalId: string) => string;
  onPetAnimal: (animalId: string) => string;
  onTreatAnimal: (animalId: string) => string;
  onHarvestAnimal: (animalId: string) => string;
  onBreedAnimals: (speciesId: LivestockSpeciesId) => string;
  onFeedAll: () => string;
  onHarvestAll: () => string;
  onCleanPen: () => string;
  onGatherWater: () => string;
  onStokeHearth: () => string;
  onCraftFeed: (feedKind: HomesteadFeedKind) => string;
  onCookDish: (dishId: string) => string;
  onConsumeDish: (batchId: string, mode: 'EAT' | 'RATION' | 'HERO_BUFF' | 'SELL') => string;
  onUpgradeFacility: (facilityId: HomesteadFacilityId) => string;
}

function MeterBar({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: number;
  color: string;
  icon: React.ReactNode;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const low = pct < 30;
  return (
    <div className="px-2.5 py-1.5 rounded-lg bg-[#120D08] border border-[#453425] space-y-1">
      <div className="flex items-center justify-between text-[10.5px]">
        <span className="inline-flex items-center gap-1 text-[#CBB89C]">
          {icon}
          <span>{label}</span>
        </span>
        <strong className={`font-mono-num ${low ? 'text-[#FCA5A5]' : 'text-[#FFE9BE]'}`}>
          {pct}%
        </strong>
      </div>
      <div className="h-1.5 rounded-full bg-[#241B12] overflow-hidden">
        <div
          className="h-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: low ? '#EF4444' : color }}
        />
      </div>
    </div>
  );
}

export const CitadelHomesteadPanel: React.FC<CitadelHomesteadPanelProps> = React.memo(({
  save,
  onAdoptAnimal,
  onFeedAnimal,
  onWaterAnimal,
  onPetAnimal,
  onTreatAnimal,
  onHarvestAnimal,
  onBreedAnimals,
  onFeedAll,
  onHarvestAll,
  onCleanPen,
  onGatherWater,
  onStokeHearth,
  onCraftFeed,
  onCookDish,
  onConsumeDish,
  onUpgradeFacility,
}) => {
  const [subTab, setSubTab] = useState<HomesteadSubTab>('RANCH');
  const [feedback, setFeedback] = useState<{ text: string; tone: 'GOOD' | 'WARN' } | null>(null);

  const hs = useMemo(
    () => normalizeHomesteadState(save.homestead, save.day),
    [save.homestead, save.day]
  );
  const season = useMemo(() => getThreeKingdomsSeason(save.day), [save.day]);
  const counts = useMemo(() => countAnimalsByFacility(hs), [hs]);
  const coopCap = getCoopCapacity(hs);
  const barnCap = getBarnCapacity(hs);
  const readyCount = useMemo(
    () => hs.animals.filter((a) => a.readyProduce > 0).length,
    [hs.animals]
  );
  const dishCount = useMemo(
    () => hs.dishes.reduce((sum, b) => sum + b.qty, 0),
    [hs.dishes]
  );
  const sickCount = useMemo(() => hs.animals.filter((a) => a.sick).length, [hs.animals]);
  const totalMilk = (hs.ingredients.ing_cow_milk ?? 0) + (hs.ingredients.ing_goat_milk ?? 0);

  const showMsg = (text: string, isWarn?: boolean) => {
    const warn =
      isWarn ?? (text.includes('부족') || text.includes('없습니다') || text.includes('가득'));
    setFeedback({ text, tone: warn ? 'WARN' : 'GOOD' });
  };

  return (
    <div data-testid="citadel-homestead-panel" className="space-y-3 text-[#F4E6CE]">
      {/* Header + Survival Status Strip */}
      <div className="rounded-xl bg-gradient-to-r from-[#241A12] via-[#312316] to-[#1A130D] border-2 border-[#8D6C3E] p-3.5 space-y-3 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Beef className="w-5 h-5 text-[#F5CF6E]" />
              <h2 className="text-base sm:text-lg font-extrabold text-[#FFE9BE] font-display">
                치소 생활목장 · 생존 요리처
              </h2>
              <span className="px-2 py-0.5 rounded bg-[#182C21] border border-[#5ED098]/70 text-[10.5px] font-bold text-[#B7F7D6]">
                {season.label} ({season.hanja})
              </span>
              {hs.activeMealBuff && (
                <span className="px-2 py-0.5 rounded bg-[#3A2714] border border-[#F5CF6E]/80 text-[10.5px] font-bold text-[#FFE5A8]">
                  식사 버프: {hs.activeMealBuff.dishName} (공+{hs.activeMealBuff.atkPct}% 방+{hs.activeMealBuff.defPct}%)
                </span>
              )}
            </div>
            <p className="text-xs text-[#CBB89C] mt-0.5">
              새끼 가축을 먹이·물·이유식으로 키워 수확·번식하고, 얻은 식재료로 신선한 생존 요리를 조리해 섭취·군량 전환·전군 버프에 활용하세요.
              {season.id === 'SUMMER' && ' (여름: 식재료 부패 빠름 · 갈증 증가)'}
              {season.id === 'WINTER' && ' (겨울: 체온 저하 · 화덕 장작 관리 필수)'}
              {season.id === 'AUTUMN' && ' (가을: 친밀 가축 수확량 보너스)'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="homestead-gather-water"
              onClick={() => showMsg(onGatherWater())}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#182B3A] hover:bg-[#223C52] border border-[#6BB5F5] text-[11px] font-bold text-[#CBE6FF] cursor-pointer whitespace-nowrap"
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>우물 긷기 ({hs.waterWell})</span>
            </button>
            <button
              type="button"
              data-testid="homestead-stoke-hearth"
              onClick={() => showMsg(onStokeHearth())}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#3A2014] hover:bg-[#4F2B1A] border border-[#F59E0B] text-[11px] font-bold text-[#FFE0B5] cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>장작 지피기 (목4)</span>
            </button>
            <button
              type="button"
              data-testid="homestead-clean-pen"
              onClick={() => showMsg(onCleanPen())}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1E3325] hover:bg-[#284733] border border-[#5ED098] text-[11px] font-bold text-[#C8FCE0] cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>축사 청소 ({hs.penCleanliness}%)</span>
            </button>
            <button
              type="button"
              data-testid="homestead-feed-all"
              onClick={() => showMsg(onFeedAll())}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#4A3418] hover:bg-[#5E421F] border border-[#E7B963] text-[11px] font-bold text-[#FFF0CE] cursor-pointer whitespace-nowrap"
            >
              <Wheat className="w-3.5 h-3.5" />
              <span>전 축사 먹이·물</span>
            </button>
            <button
              type="button"
              data-testid="homestead-harvest-all"
              disabled={readyCount === 0}
              onClick={() => showMsg(onHarvestAll())}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2B3D1A] hover:bg-[#3A5223] disabled:opacity-45 border border-[#86EFAC] text-[11px] font-bold text-[#E6FFE0] cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>일괄 수확 ({readyCount})</span>
            </button>
          </div>
        </div>

        {/* 6 Survival Meters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <MeterBar label="포만도" value={hs.playerSatiety} color="#F59E0B" icon={<UtensilsCrossed className="w-3 h-3 text-[#F59E0B]" />} />
          <MeterBar label="수분" value={hs.playerHydration} color="#38BDF8" icon={<Droplets className="w-3 h-3 text-[#38BDF8]" />} />
          <MeterBar label="기력" value={hs.playerStamina} color="#4ADE80" icon={<Zap className="w-3 h-3 text-[#4ADE80]" />} />
          <MeterBar label="체온" value={hs.playerWarmth} color="#FB7185" icon={<Thermometer className="w-3 h-3 text-[#FB7185]" />} />
          <MeterBar label="화덕 화력" value={hs.hearthFire} color="#F97316" icon={<Flame className="w-3 h-3 text-[#F97316]" />} />
          <MeterBar label="축사 청결" value={hs.penCleanliness} color="#34D399" icon={<Sparkles className="w-3 h-3 text-[#34D399]" />} />
        </div>

        {/* Compact Resource Summary */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono-num text-[#DFCAA2] pt-1 border-t border-[#D4A853]/20">
          <span>닭장·벌터 <strong className="text-[#FFE08A]">{counts.coop}/{coopCap}</strong></span>
          <span>대축사 <strong className="text-[#FFE08A]">{counts.barn}/{barnCap}</strong></span>
          <span>사료: 풀 <strong className="text-[#86EFAC]">{hs.feedStock.forage}</strong> · 곡물 <strong className="text-[#FDE68A]">{hs.feedStock.grain}</strong> · 이유식 <strong className="text-[#93C5FD]">{hs.feedStock.milkFormula}</strong> · 약 <strong className="text-[#F9A8D4]">{hs.feedStock.medicine}</strong></span>
          <span>치소: 은 {save.gold.toLocaleString()} · 량 {(save.food ?? 0).toLocaleString()} · 목 {save.wood} · 석 {save.stone} · 약초 {save.herbs ?? 0}</span>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2 ${
            feedback.tone === 'WARN'
              ? 'bg-[#361B17] border-[#E06C58] text-[#FFD8D0]'
              : 'bg-[#1D2B22] border-[#5ED098] text-[#C8FCE0]'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] opacity-80 hover:opacity-100 cursor-pointer shrink-0"
          >
            닫기
          </button>
        </div>
      )}

      {/* 5 Sub-tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#16100B] border border-[#5D462B]">
        {(
          [
            {
              id: 'RANCH',
              label: `축사 · 새끼육성 (${hs.animals.length}${sickCount > 0 ? ` · 아픔${sickCount}` : ''})`,
              icon: <Baby className="w-3.5 h-3.5" />,
            },
            { id: 'FEED', label: '사료 · 약재 제조', icon: <Wheat className="w-3.5 h-3.5" /> },
            { id: 'KITCHEN', label: '요리 · 부엌 (12종)', icon: <UtensilsCrossed className="w-3.5 h-3.5" /> },
            { id: 'PANTRY', label: `식량창고 · 섭취 (${dishCount})`, icon: <Package className="w-3.5 h-3.5" /> },
            { id: 'FACILITIES', label: '생존 시설 · 일지', icon: <Wrench className="w-3.5 h-3.5" /> },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-testid={`homestead-tab-${tab.id.toLowerCase()}`}
            onClick={() => setSubTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 transition-all ${
              subTab === tab.id
                ? 'bg-gradient-to-b from-[#593F22] to-[#342312] border border-[#E7BC66] text-[#FFF3D4]'
                : 'text-[#CBB89C] hover:text-[#FFF0CE] border border-transparent'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: 축사 · 새끼부터 육성 · 번식 · 분양 */}
      {subTab === 'RANCH' && (
        <div className="space-y-3">
          {/* Active Animals */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {hs.animals.map((a) => {
              const sp = LIVESTOCK_SPECIES[a.speciesId];
              const st = GROWTH_STAGE_META[a.stage];
              const pct = Math.min(100, Math.round((a.growthExp / Math.max(1, sp.growthPerStageExp)) * 100));
              const canHarvest = a.readyProduce > 0;
              return (
                <div
                  key={a.id}
                  data-testid={`homestead-animal-${a.id}`}
                  className={`rounded-xl border p-3 space-y-2.5 ${
                    a.sick
                      ? 'bg-[#2C1614] border-[#E05A47]'
                      : canHarvest
                      ? 'bg-[#1B261C] border-[#5ED098]'
                      : 'bg-[#1A130D] border-[#6E5332]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                        {sp.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-extrabold text-[#FFE9BE] truncate">{a.name}</span>
                          <span
                            className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-black/40 border"
                            style={{ color: st.color, borderColor: st.color }}
                          >
                            {st.label}
                          </span>
                          {a.sick && (
                            <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-[#4E1414] text-[#FFD0C8] border border-[#FF6B5B]">
                              질병
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#B7A07D] font-mono-num">
                          {sp.name} · 생후 {a.ageDays}일 · 선호: {HOMESTEAD_FEEDS[sp.preferredFeed].name}
                        </div>
                      </div>
                    </div>
                    {canHarvest && (
                      <span className="text-[10px] font-bold text-[#9CF2C1] shrink-0">
                        수확 가능 ×{a.readyProduce}
                      </span>
                    )}
                  </div>

                  {/* Growth Progress */}
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between text-[10px] font-mono-num text-[#DFCAA2]">
                      <span>성장 단계 {st.next ? `(${st.label} → ${GROWTH_STAGE_META[st.next].label})` : '(최고 명품)'}</span>
                      <span>{st.next ? `${pct}%` : 'MAX'}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#120D08] overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#D4A853] to-[#86EFAC]" style={{ width: `${st.next ? pct : 100}%` }} />
                    </div>
                  </div>

                  {/* 4 Care Bars */}
                  <div className="grid grid-cols-4 gap-1.5 text-[9.5px] font-mono-num text-center">
                    <div className="p-1 rounded bg-[#120D08] border border-[#3E2E20]">
                      <div className="text-[#B7A07D]">포만</div>
                      <div className={a.hunger < 30 ? 'text-[#FCA5A5] font-bold' : 'text-[#FDE68A]'}>{a.hunger}</div>
                    </div>
                    <div className="p-1 rounded bg-[#120D08] border border-[#3E2E20]">
                      <div className="text-[#B7A07D]">수분</div>
                      <div className={a.thirst < 30 ? 'text-[#FCA5A5] font-bold' : 'text-[#7DD3FC]'}>{a.thirst}</div>
                    </div>
                    <div className="p-1 rounded bg-[#120D08] border border-[#3E2E20]">
                      <div className="text-[#B7A07D]">건강</div>
                      <div className={a.health < 45 ? 'text-[#FCA5A5] font-bold' : 'text-[#86EFAC]'}>{a.health}</div>
                    </div>
                    <div className="p-1 rounded bg-[#120D08] border border-[#3E2E20]">
                      <div className="text-[#B7A07D]">친밀</div>
                      <div className="text-[#F9A8D4]">{a.affection}</div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => showMsg(onFeedAnimal(a.id))}
                      className="flex-1 px-2 py-1 rounded bg-[#3A2815] hover:bg-[#4F361D] border border-[#D4A853] text-[10.5px] font-bold text-[#FFE9BE] cursor-pointer whitespace-nowrap"
                    >
                      {a.stage === 'BABY' ? '이유식/먹이' : '먹이'}
                    </button>
                    <button
                      type="button"
                      onClick={() => showMsg(onWaterAnimal(a.id))}
                      className="flex-1 px-2 py-1 rounded bg-[#182B3A] hover:bg-[#223C52] border border-[#6BB5F5] text-[10.5px] font-bold text-[#CBE6FF] cursor-pointer whitespace-nowrap"
                    >
                      물
                    </button>
                    <button
                      type="button"
                      disabled={a.pettedToday}
                      onClick={() => showMsg(onPetAnimal(a.id))}
                      className="flex-1 px-2 py-1 rounded bg-[#341E2B] hover:bg-[#47293B] disabled:opacity-45 border border-[#F472B6]/80 text-[10.5px] font-bold text-[#FCE7F3] cursor-pointer whitespace-nowrap"
                    >
                      <Heart className="w-2.5 h-2.5 inline mr-0.5" />
                      {a.pettedToday ? '완료' : '돌봄'}
                    </button>
                    {(a.sick || a.health < 75) && (
                      <button
                        type="button"
                        onClick={() => showMsg(onTreatAnimal(a.id))}
                        className="px-2 py-1 rounded bg-[#4A1B1A] hover:bg-[#612321] border border-[#FF7664] text-[10.5px] font-bold text-[#FFD5CE] cursor-pointer whitespace-nowrap"
                      >
                        치료
                      </button>
                    )}
                    {canHarvest && (
                      <button
                        type="button"
                        data-testid={`homestead-harvest-${a.id}`}
                        onClick={() => showMsg(onHarvestAnimal(a.id))}
                        className="px-2.5 py-1 rounded bg-[#1F4A35] hover:bg-[#286145] border border-[#5ED098] text-[10.5px] font-extrabold text-[#E2FFF0] cursor-pointer whitespace-nowrap"
                      >
                        수확
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Baby Adoption & Breeding Section */}
          <div className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#FFE5A8]">
                새끼 가축 분양소 · 성체 번식/부화 (8종)
              </div>
              <span className="text-[10.5px] text-[#CBB89C]">
                성체 이상 · 친밀 55+ 개체 2마리가 있으면 무료로 새끼를 번식할 수 있습니다.
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {LIVESTOCK_SPECIES_ORDER.map((sId) => {
                const sp = LIVESTOCK_SPECIES[sId];
                const adultCount = hs.animals.filter(
                  (a) =>
                    a.speciesId === sId &&
                    (a.stage === 'ADULT' || a.stage === 'PRIME') &&
                    !a.sick &&
                    a.breedCooldownDays <= 0 &&
                    a.affection >= 55
                ).length;
                return (
                  <div
                    key={sId}
                    data-testid={`homestead-adopt-${sId}`}
                    className="rounded-lg bg-[#120D08] border border-[#453425] p-2.5 flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg">{sp.icon}</span>
                        <span className="text-xs font-extrabold text-[#FFE9BE]">{sp.babyName}</span>
                      </div>
                      <div className="text-[10px] text-[#B7A07D]">{sp.description}</div>
                      <div className="text-[10px] font-mono-num text-[#DFCAA2]">
                        분양: 은 {sp.adoptGold} · 군량 {sp.adoptFood}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => showMsg(onAdoptAnimal(sId))}
                        className="flex-1 py-1 rounded bg-[#2E2115] hover:bg-[#3F2E1E] border border-[#8D6C3E] text-[10.5px] font-bold text-[#FFE5A8] cursor-pointer"
                      >
                        새끼 입양
                      </button>
                      <button
                        type="button"
                        disabled={adultCount < 2}
                        onClick={() => showMsg(onBreedAnimals(sId))}
                        className="px-2 py-1 rounded bg-[#1E3B28] hover:bg-[#285036] disabled:opacity-40 border border-[#5ED098] text-[10.5px] font-bold text-[#C8FCE0] cursor-pointer whitespace-nowrap"
                      >
                        번식 ({adultCount}/2)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 사료 · 아기 이유식 · 동물치료제 제조 */}
      {subTab === 'FEED' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {HOMESTEAD_FEED_ORDER.map((fk) => {
            const def = HOMESTEAD_FEEDS[fk];
            const owned = hs.feedStock[fk];
            const canCraft =
              save.gold >= def.craftGold &&
              (save.food ?? 0) >= def.craftFood &&
              (save.herbs ?? 0) >= def.craftHerbs &&
              totalMilk >= def.milkCost;
            return (
              <div
                key={fk}
                data-testid={`homestead-feed-${fk}`}
                className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#FFE9BE]">
                      {def.icon} {def.name}
                    </span>
                    <span className="font-mono-num text-xs font-bold text-[#9CF2C1]">
                      보유 {owned}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#C8B290]">{def.note}</p>
                  <div className="text-[10.5px] font-mono-num text-[#DFCAA2] p-2 rounded bg-[#120D08] border border-[#3E2E20]">
                    포만 +{def.hungerGain} · 성장EXP +{def.growthGain} · 친밀 +{def.affectionGain}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="text-[10.5px] font-mono-num text-[#FFE08A]">
                    재료: 은 {def.craftGold}
                    {def.craftFood > 0 ? ` · 군량 ${def.craftFood}` : ''}
                    {def.craftHerbs > 0 ? ` · 약초 ${def.craftHerbs}` : ''}
                    {def.milkCost > 0 ? ` · 우유/산양유 ${def.milkCost}` : ''}
                    {' '}→ +{def.yieldQty}개
                  </div>
                  <button
                    type="button"
                    disabled={!canCraft}
                    onClick={() => showMsg(onCraftFeed(fk), !canCraft)}
                    className="w-full py-1.5 rounded-lg bg-gradient-to-b from-[#6B4A22] to-[#422D12] hover:brightness-110 disabled:opacity-45 border border-[#D4A853] text-xs font-extrabold text-[#FFF0CE] cursor-pointer"
                  >
                    제조 (+{def.yieldQty}개)
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: 생존 요리 · 부엌 (12종) */}
      {subTab === 'KITCHEN' && (
        <div className="space-y-2.5">
          <div className="px-3 py-2 rounded-lg bg-[#1A130D] border border-[#5D462B] text-xs text-[#DFCAA2] flex flex-wrap items-center justify-between gap-2">
            <span>
              수라간 주방 <strong className="text-[#FFE08A]">Lv.{hs.facilities.kitchen}</strong> · 빙고 저장고 <strong className="text-[#93C5FD]">Lv.{hs.facilities.cellar}</strong> (보관 일수 +{hs.facilities.cellar - 1}일 연장)
            </span>
            <span className="font-mono-num">누적 조리: {hs.totalDishesCooked}회</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {HOMESTEAD_DISH_ORDER.map((dId) => {
              const def = HOMESTEAD_DISHES[dId];
              const unlocked = hs.facilities.kitchen >= def.requiredKitchenLv;
              const ingEntries = Object.entries(def.ingredients);
              const hasIngs = ingEntries.every(([k, need]) => (hs.ingredients[k] ?? 0) >= need);
              const stNeed = Math.max(2, def.staminaCost - (hs.facilities.kitchen - 1));
              const canCook =
                unlocked &&
                hasIngs &&
                (save.food ?? 0) >= def.foodCost &&
                (save.herbs ?? 0) >= def.herbCost &&
                hs.playerStamina >= stNeed &&
                hs.hearthFire >= def.hearthCost;
              return (
                <div
                  key={dId}
                  data-testid={`homestead-recipe-${dId}`}
                  className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${
                    unlocked ? 'bg-[#1A130D] border-[#6E5332]' : 'bg-[#141417] border-[#33363E] opacity-75'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#FFE9BE]">
                        {def.icon} {def.name}
                      </span>
                      <span className="text-[10px] font-mono-num text-[#93C5FD]">
                        신선 {def.maxFreshDays + (hs.facilities.cellar - 1)}일
                      </span>
                    </div>
                    <p className="text-[10.5px] text-[#C8B290]">{def.description}</p>
                    <div className="text-[10px] font-mono-num text-[#9CF2C1]">
                      포만+{def.satietyGain} 수분+{def.hydrationGain} 기력+{def.staminaGain} 체온+{def.warmthGain} · 군량+{def.rationValue}
                    </div>
                    {def.buff && (
                      <div className="text-[10px] text-[#FDE68A]">
                        전군 버프: 공+{def.buff.atkPct}% 방+{def.buff.defPct}% 사기+{def.buff.moraleBonus} ({def.buff.durationDays}일)
                      </div>
                    )}
                    <div className="text-[10px] font-mono-num text-[#DFCAA2] pt-1 border-t border-[#3E2E20]">
                      {ingEntries.map(([k, need]) => {
                        const iDef = HOMESTEAD_INGREDIENTS[k];
                        const have = hs.ingredients[k] ?? 0;
                        return (
                          <span key={k} className={`mr-2 ${have < need ? 'text-[#FCA5A5]' : 'text-[#DFCAA2]'}`}>
                            {iDef?.name ?? k} {have}/{need}
                          </span>
                        );
                      })}
                      <span>군량 {def.foodCost}</span>
                      {def.herbCost > 0 && <span className="ml-2">약초 {def.herbCost}</span>}
                      <span className="ml-2 text-[#FDBA74]">화력 {def.hearthCost} · 기력 {stNeed}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canCook}
                    onClick={() => showMsg(onCookDish(dId), !canCook)}
                    className="w-full py-1.5 rounded-lg bg-gradient-to-b from-[#6B4A22] to-[#422D12] hover:brightness-110 disabled:opacity-45 border border-[#E7B963] text-xs font-extrabold text-[#FFF0CE] cursor-pointer"
                  >
                    {!unlocked ? `수라간 주방 Lv.${def.requiredKitchenLv} 필요` : '요리 조리하기'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: 식량창고 · 신선도 · 섭취/활용 */}
      {subTab === 'PANTRY' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Cooked Dishes with Freshness */}
          <div className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#FFE5A8]">
                조리된 요리 (신선도 관리 · 섭취/전군버프/군량/판매)
              </span>
              <span className="font-mono-num text-[11px] text-[#9CF2C1]">총 {dishCount}개</span>
            </div>
            {hs.dishes.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#B7A07D] border border-dashed border-[#453425] rounded-lg">
                보관 중인 요리가 없습니다. [요리 · 부엌] 탭에서 직접 조리하세요.
              </div>
            ) : (
              <div className="space-y-2">
                {hs.dishes.map((b) => {
                  const def = HOMESTEAD_DISHES[b.dishId];
                  if (!def) return null;
                  const urgent = b.freshDaysLeft <= 1;
                  return (
                    <div
                      key={b.batchId}
                      data-testid={`homestead-dish-batch-${b.batchId}`}
                      className={`p-2.5 rounded-lg border space-y-2 ${
                        urgent ? 'bg-[#2C1814] border-[#E05A47]' : 'bg-[#120D08] border-[#453425]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-extrabold text-[#FFE9BE]">
                          {def.icon} {def.name} ×{b.qty}
                        </span>
                        <span className={`font-mono-num text-[10.5px] font-bold ${urgent ? 'text-[#FCA5A5]' : 'text-[#93C5FD]'}`}>
                          {urgent ? `상하기 직전! (${b.freshDaysLeft}일)` : `신선 ${b.freshDaysLeft}/${b.maxFreshDays}일`}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        <button
                          type="button"
                          onClick={() => showMsg(onConsumeDish(b.batchId, 'EAT'))}
                          className="py-1 rounded bg-[#1E3B28] hover:bg-[#285036] border border-[#5ED098] text-[10.5px] font-bold text-[#C8FCE0] cursor-pointer"
                        >
                          직접 섭취
                        </button>
                        <button
                          type="button"
                          onClick={() => showMsg(onConsumeDish(b.batchId, 'HERO_BUFF'))}
                          className="py-1 rounded bg-[#3A2714] hover:bg-[#4F351B] border border-[#E7B963] text-[10.5px] font-bold text-[#FFE9BE] cursor-pointer"
                        >
                          전군 버프
                        </button>
                        <button
                          type="button"
                          onClick={() => showMsg(onConsumeDish(b.batchId, 'RATION'))}
                          className="py-1 rounded bg-[#182B3A] hover:bg-[#223C52] border border-[#6BB5F5] text-[10.5px] font-bold text-[#CBE6FF] cursor-pointer"
                        >
                          군량 +{def.rationValue}
                        </button>
                        <button
                          type="button"
                          onClick={() => showMsg(onConsumeDish(b.batchId, 'SELL'))}
                          className="py-1 rounded bg-[#2B2014] hover:bg-[#3C2D1C] border border-[#9E7B48] text-[10.5px] font-bold text-[#FFE5A8] cursor-pointer"
                        >
                          판매 +{def.sellGold}은
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Raw Ingredients */}
          <div className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3.5 space-y-2.5">
            <div className="text-xs font-extrabold text-[#FFE5A8]">
              수확 축산 식재료 보관함 (치소 생산창고 자동 연동)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.values(HOMESTEAD_INGREDIENTS).map((ing) => {
                const qty = hs.ingredients[ing.id] ?? 0;
                return (
                  <div
                    key={ing.id}
                    className={`p-2 rounded-lg border text-[11px] flex items-center justify-between gap-2 ${
                      qty > 0 ? 'bg-[#120D08] border-[#5D462B]' : 'bg-[#120D08]/50 border-[#2D231A] opacity-60'
                    }`}
                  >
                    <span className="truncate">
                      {ing.icon} {ing.name}
                    </span>
                    <strong className="font-mono-num text-[#FFE08A] shrink-0">
                      {qty}{ing.unit}
                    </strong>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: 생존 시설 6종 · 일지 */}
      {subTab === 'FACILITIES' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {HOMESTEAD_FACILITY_ORDER.map((fId) => {
              const def = HOMESTEAD_FACILITIES[fId];
              const lv = hs.facilities[fId] ?? 1;
              const maxed = lv >= def.maxLv;
              const cost = getHomesteadFacilityCost(fId, lv);
              const canAfford =
                !maxed && save.gold >= cost.gold && save.wood >= cost.wood && save.stone >= cost.stone;
              return (
                <div
                  key={fId}
                  data-testid={`homestead-facility-${fId}`}
                  className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#FFE9BE]">
                        {def.name} <span className="font-serif text-[#B7A07D]">({def.hanja})</span>
                      </span>
                      <span className="font-mono-num text-xs font-bold text-[#9CF2C1]">
                        Lv.{lv}/{def.maxLv}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#C8B290]">{def.effectText}</p>
                  </div>
                  <div className="space-y-1.5 pt-2 border-t border-[#3E2E20]">
                    {!maxed && (
                      <div className="text-[10.5px] font-mono-num text-[#DFCAA2]">
                        은 {cost.gold} · 목 {cost.wood} · 석 {cost.stone}
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => showMsg(onUpgradeFacility(fId), !canAfford)}
                      className="w-full py-1.5 rounded-lg bg-gradient-to-b from-[#6B4A22] to-[#422D12] hover:brightness-110 disabled:opacity-45 border border-[#D4A853] text-xs font-extrabold text-[#FFF0CE] cursor-pointer"
                    >
                      {maxed ? '최대 증축 완료' : `Lv.${lv + 1} 증축`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Survival Log */}
          <div className="rounded-xl bg-[#1A130D] border border-[#5D462B] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#FFE5A8]">
              <span className="inline-flex items-center gap-1.5">
                <ScrollText className="w-4 h-4" />
                <span>목장 · 생존 일지</span>
              </span>
              <span className="font-mono-num text-[10.5px] text-[#CBB89C]">
                생존 {hs.daysSurvived}일 · 수확 {hs.totalHarvests} · 번식 {hs.totalBabiesBorn} · 조리 {hs.totalDishesCooked}
              </span>
            </div>
            <div className="space-y-1 max-h-44 overflow-y-auto text-[11px]">
              {hs.survivalLog.map((entry, idx) => (
                <div
                  key={`${entry.day}-${idx}`}
                  className={`px-2.5 py-1 rounded border ${
                    entry.tone === 'WARN'
                      ? 'bg-[#2C1814] border-[#7A3F36] text-[#FFD5CE]'
                      : entry.tone === 'GOOD'
                      ? 'bg-[#142219] border-[#3F6B4E] text-[#C8FCE0]'
                      : 'bg-[#120D08] border-[#3E2E20] text-[#DFCAA2]'
                  }`}
                >
                  <span className="font-mono-num text-[#B7A07D] mr-1.5">[제{entry.day}일]</span>
                  <span>{entry.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
CitadelHomesteadPanel.displayName = 'CitadelHomesteadPanel';
