import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Coins,
  Crown,
  Landmark,
  MapPin,
  Shield,
  Sparkles,
  Swords,
  Users,
  Wheat,
} from 'lucide-react';
import { HERO_TEMPLATES } from '../data/gameData';
import { PROVINCE_DEFS } from '../data/strategyExpansionData';
import {
  BuildingId,
  GameSaveState,
  HeroInstance,
  HeroJobId,
  NationalDailyLedger,
  NationalMilitaryState,
  NationalPolicyId,
  NationalTaxRateTier,
  ProvinceControlState,
} from '../types/game';
import { computeNationalEconomySnapshot } from '../systems/domestic/economySystem';
import { TAX_RATE_DEFS, TAX_RATE_ORDER } from '../systems/domestic/taxationSystem';
import {
  evaluateNationalOfficers,
  resolveEffectiveChancellorId,
  resolveEffectiveMonarchId,
} from '../systems/governance/officerSystem';
import { NATIONAL_POLICIES, getActiveNationalPolicy } from '../systems/governance/policySystem';
import {
  computeTroopDailyUpkeep,
  getNationalMilitaryCombatModifiers,
  normalizeNationalMilitary,
} from '../systems/military/militarySystem';
import { getHeroDomesticStats, getHeroLoyalty } from '../systems/rpg/heroGrowthSystem';
import {
  HERO_JOB_DEFS,
  HERO_JOB_LIST,
  evaluateHeroJobEfficiency,
  getJobRequiredExp,
  normalizeHeroDomesticProfile,
} from '../systems/rpg/heroJobSystem';
import { SPECIALTY_LABELS, normalizeExtendedProvinceStates } from '../systems/territory/territorySystem';
import { getProvinceDomesticConfig } from '../utils/progressionLogic';
import { NationalOverviewSummary } from '../systems/simulation/dailyTurnSystem';
import { LordFinanceOverviewCard } from './LordFinanceOverviewCard';
import type { TreatmentMode } from '../systems/domestic/battleRecoverySystem';

type GovernanceSubView = 'PERSONNEL' | 'ECONOMY' | 'MILITARY' | 'TERRITORY';

export interface CitadelGovernancePanelProps {
  day: number;
  gold: number;
  wood: number;
  food: number;
  buildings: Record<BuildingId, number>;
  roster: Record<string, HeroInstance>;
  strategyTechLevels: Record<string, number>;
  conqueredProvinceIds: string[];
  provinceStates?: Record<string, ProvinceControlState>;
  rebelliousProvinceIds?: string[];
  nationalPolicyId?: NationalPolicyId;
  nationalPolicyCooldownDays?: number;
  taxRateTier?: NationalTaxRateTier;
  monarchHeroId?: string | null;
  chancellorHeroId?: string | null;
  citadelCouncilStrategistId?: string;
  citadelPublicOrder?: number;
  citadelPopularSupport?: number;
  nationalMilitary?: NationalMilitaryState;
  lastDailyLedger?: NationalDailyLedger | null;
  overview: NationalOverviewSummary;
  onAssignHeroDomesticJob?: (heroId: string, jobId: HeroJobId | null) => { ok: boolean; message: string };
  onAppointHighOffice?: (role: 'MONARCH' | 'CHANCELLOR', heroId: string | null) => { ok: boolean; message: string };
  onEnactNationalPolicy?: (policyId: NationalPolicyId) => { ok: boolean; message: string };
  onChangeTaxRateTier?: (tier: NationalTaxRateTier) => { ok: boolean; message: string };
  onConscriptTroops?: (batchSize?: number) => { ok: boolean; message: string };
  onDrillTroops?: () => { ok: boolean; message: string };
  onAppointProvinceGovernor?: (provinceId: string, heroId: string | null) => { ok: boolean; message: string };
  onUpgradeProvinceSector?: (provinceId: string, sector: 'AGRICULTURE' | 'COMMERCE') => { ok: boolean; message: string };
  onPatrolProvince?: (provinceId: string) => string;
  onPacifyProvince?: (provinceId: string) => string;
  onDevelopProvince?: (provinceId: string) => string;
  fullSave?: GameSaveState;
  onReplenishHeroTroops?: (heroId: string, amount?: number) => { ok: boolean; message: string };
  onReplenishAllHeroTroops?: () => { ok: boolean; message: string };
  onCraftMunitions?: (mode: 'IRON_WOOD' | 'GOLD_RATION') => { ok: boolean; message: string };
  onTreatWoundedHero?: (
    heroId: string,
    mode?: TreatmentMode,
    options?: { amount?: number; useHerbs?: boolean }
  ) => { ok: boolean; message: string };
  onReviveFallenHero?: (heroId: string) => { ok: boolean; message: string };
}

export const CitadelGovernancePanel: React.FC<CitadelGovernancePanelProps> = ({
  day,
  gold,
  wood,
  food,
  buildings,
  roster,
  strategyTechLevels,
  conqueredProvinceIds,
  provinceStates,
  rebelliousProvinceIds = [],
  nationalPolicyId = 'ENCOURAGE_FARMING',
  nationalPolicyCooldownDays = 0,
  taxRateTier = 'NORMAL',
  monarchHeroId,
  chancellorHeroId,
  citadelCouncilStrategistId,
  citadelPublicOrder = 75,
  citadelPopularSupport = 75,
  nationalMilitary,
  lastDailyLedger,
  overview,
  onAssignHeroDomesticJob,
  onAppointHighOffice,
  onEnactNationalPolicy,
  onChangeTaxRateTier,
  onConscriptTroops,
  onDrillTroops,
  onAppointProvinceGovernor,
  onUpgradeProvinceSector,
  onPatrolProvince,
  onPacifyProvince,
  onDevelopProvince,
  fullSave,
  onReplenishHeroTroops,
  onReplenishAllHeroTroops,
  onCraftMunitions,
  onTreatWoundedHero,
  onReviveFallenHero,
}) => {
  const [subView, setSubView] = useState<GovernanceSubView>('PERSONNEL');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const syntheticSave = useMemo(
    () =>
      ({
        day,
        gold,
        wood,
        food,
        buildings,
        roster,
        strategyTechLevels,
        conqueredProvinceIds,
        provinceStates,
        rebelliousProvinceIds,
        nationalPolicyId,
        nationalPolicyCooldownDays,
        taxRateTier,
        monarchHeroId,
        chancellorHeroId,
        citadelCouncilStrategistId,
        citadelPublicOrder,
        citadelPopularSupport,
        nationalMilitary,
      }) as GameSaveState,
    [
      day,
      gold,
      wood,
      food,
      buildings,
      roster,
      strategyTechLevels,
      conqueredProvinceIds,
      provinceStates,
      rebelliousProvinceIds,
      nationalPolicyId,
      nationalPolicyCooldownDays,
      taxRateTier,
      monarchHeroId,
      chancellorHeroId,
      citadelCouncilStrategistId,
      citadelPublicOrder,
      citadelPopularSupport,
      nationalMilitary,
    ]
  );

  const officers = useMemo(() => evaluateNationalOfficers(syntheticSave), [syntheticSave]);
  const econ = useMemo(() => computeNationalEconomySnapshot(syntheticSave), [syntheticSave]);
  const mil = useMemo(() => normalizeNationalMilitary(syntheticSave), [syntheticSave]);
  const upkeep = useMemo(() => computeTroopDailyUpkeep(syntheticSave), [syntheticSave]);
  const milCombat = useMemo(() => getNationalMilitaryCombatModifiers(syntheticSave), [syntheticSave]);
  const activePolicy = useMemo(() => getActiveNationalPolicy(nationalPolicyId), [nationalPolicyId]);
  const effMonarchId = resolveEffectiveMonarchId(syntheticSave);
  const effChancellorId = resolveEffectiveChancellorId(syntheticSave, effMonarchId);

  const heroList = useMemo(
    () =>
      Object.values(roster).sort((a, b) => {
        const sa = getHeroDomesticStats(a);
        const sb = getHeroDomesticStats(b);
        return sb.pol + sb.chr - (sa.pol + sa.chr);
      }),
    [roster]
  );

  const extendedProvinces = useMemo(
    () => normalizeExtendedProvinceStates(conqueredProvinceIds, provinceStates, roster),
    [conqueredProvinceIds, provinceStates, roster]
  );

  const handleFeedback = (res: { ok: boolean; message: string } | undefined) => {
    if (!res) return;
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <div data-testid="citadel-governance-panel" className="space-y-3">
      {/* Sub-navigation + Live Feedback */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#6B5030] bg-[#18120C] p-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'PERSONNEL', label: '인사 · 관직 · 직무', icon: <Users className="w-3.5 h-3.5" /> },
              { id: 'ECONOMY', label: '내정 · 정책 · 세율', icon: <Coins className="w-3.5 h-3.5" /> },
              { id: 'MILITARY', label: '군정 · 징병 · 병참', icon: <Swords className="w-3.5 h-3.5" /> },
              { id: 'TERRITORY', label: `영토 · 태수 (${conqueredProvinceIds.length}주)`, icon: <MapPin className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              data-testid={`gov-subtab-${t.id.toLowerCase()}`}
              onClick={() => setSubView(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                subView === t.id
                  ? 'bg-gradient-to-b from-[#694B24] to-[#3B2812] border border-[#E7BC66] text-[#FFF3D4] shadow'
                  : 'border border-[#433222] bg-[#211810] text-[#CBB89C] hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono-num text-[#DFCAA2]">
          순수입: <strong className={overview.netGold >= 0 ? 'text-[#75E29C]' : 'text-[#F87171]'}>{overview.netGold >= 0 ? `+${overview.netGold}` : overview.netGold}은</strong> ·{' '}
          <strong className={overview.netFood >= 0 ? 'text-[#75E29C]' : 'text-[#F87171]'}>{overview.netFood >= 0 ? `+${overview.netFood}` : overview.netFood}식</strong>
        </div>
      </div>

      {feedback && (
        <div
          data-testid="gov-feedback-banner"
          className={`rounded-lg border px-3 py-2 text-xs font-semibold flex items-center gap-2 ${
            feedback.ok
              ? 'border-[#4D8A62] bg-[#132419] text-[#9CF2C1]'
              : 'border-[#A6564A] bg-[#281412] text-[#FCA5A5]'
          }`}
        >
          {!feedback.ok && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 1. 인사 · 관직 · 8대 내정 직무 (삼국지 12/13 + 비전투 RPG 육성)        */}
      {/* ===================================================================== */}
      {subView === 'PERSONNEL' && (
        <div className="space-y-3">
          {/* 군주 & 대승상 임명 */}
          <div className="grid grid-cols-1 @lg:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#7A5B32] bg-[#1C140D] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#FFE08A] flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-[#F3CA67]" />
                  <span>국가 군주 (君主)</span>
                </span>
                <span className="font-mono-num text-[11px] text-[#7AE0AC]">
                  통치 위엄 +{officers.monarchAuthorityPct}% (매력 비례)
                </span>
              </div>
              <select
                data-testid="select-monarch-hero"
                value={effMonarchId ?? ''}
                onChange={(e) => handleFeedback(onAppointHighOffice?.('MONARCH', e.target.value || null))}
                className="w-full px-2.5 py-1.5 rounded bg-[#120D08] border border-[#5D4529] text-xs text-[#FAF0DC]"
              >
                <option value="">-- 공석 --</option>
                {heroList.map((h) => {
                  const st = getHeroDomesticStats(h);
                  return (
                    <option key={h.id} value={h.id}>
                      {HERO_TEMPLATES[h.id]?.name ?? h.id} (매력 {st.chr} · 정치 {st.pol} · Lv.{h.level})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="rounded-xl border border-[#5B7A62] bg-[#141D17] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#9CF2C1] flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-[#6AD19E]" />
                  <span>대승상 (大丞相)</span>
                </span>
                <span className="font-mono-num text-[11px] text-[#FFE08A]">
                  행정·내정 총괄 +{officers.chancellorAdminPct}% (정치·지력)
                </span>
              </div>
              <select
                data-testid="select-chancellor-hero"
                value={effChancellorId ?? ''}
                onChange={(e) => handleFeedback(onAppointHighOffice?.('CHANCELLOR', e.target.value || null))}
                className="w-full px-2.5 py-1.5 rounded bg-[#0E1510] border border-[#496953] text-xs text-[#FAF0DC]"
              >
                <option value="">-- 공석 --</option>
                {heroList.map((h) => {
                  const st = getHeroDomesticStats(h);
                  return (
                    <option key={h.id} value={h.id}>
                      {HERO_TEMPLATES[h.id]?.name ?? h.id} (정치 {st.pol} · 지력 {st.int} · Lv.{h.level})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* 8대 내정 직무 현황 요약 */}
          <div className="rounded-xl border border-[#5A4329] bg-[#18120C] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-[#F5D689]">8대 직무 배치 효율 & 비전투 장수 육성</span>
              <span className="text-[11px] text-[#C8B290]">
                배속 {officers.totalAssignedJobs}명 · 직무 근무로 정치·매력·RPG 레벨 동시 성장
              </span>
            </div>
            <div className="grid grid-cols-2 @md:grid-cols-4 gap-1.5">
              {HERO_JOB_LIST.map((job) => {
                const sum = officers.jobTotals[job.id];
                return (
                  <div
                    key={job.id}
                    className="rounded border border-[#433221] bg-[#120D08] px-2.5 py-1.5 text-[11px]"
                  >
                    <div className="flex items-center justify-between font-bold text-[#FFE08A]">
                      <span>{job.name} ({job.hanja})</span>
                      <span className="font-mono-num text-[#7AE0AC]">
                        {sum.count}명 · x{sum.totalEfficiency.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#B5A38A] truncate mt-0.5">
                      {sum.officerNames.length > 0 ? sum.officerNames.join(', ') : job.summary}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 전 장수 직무 임명 리스트 */}
          <div className="rounded-xl border border-[#5A4329] bg-[#18120C] p-3 space-y-2">
            <div className="text-xs font-extrabold text-[#F5D689]">휘하 장수 내정 직무 임명</div>
            <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1 overscroll-contain">
              {heroList.map((hero) => {
                const tpl = HERO_TEMPLATES[hero.id];
                const dom = getHeroDomesticStats(hero);
                const loyalty = getHeroLoyalty(hero);
                const prof = normalizeHeroDomesticProfile(hero.domesticProfile);
                const activeJob = prof.jobId ? HERO_JOB_DEFS[prof.jobId] : null;
                const eff = activeJob
                  ? evaluateHeroJobEfficiency({
                      hero,
                      jobId: activeJob.id,
                      buildings,
                      nationalPolicyId,
                      strategyTechLevels,
                    })
                  : null;
                const reqExp = getJobRequiredExp(prof.jobLevel);

                return (
                  <div
                    key={hero.id}
                    data-testid={`gov-hero-job-row-${hero.id}`}
                    className="rounded-lg border border-[#483623] bg-[#120D08] p-2.5 space-y-1.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-extrabold text-[#FFF3D4]">{tpl?.name ?? hero.id}</span>
                        <span className="ml-1.5 font-mono-num text-[10.5px] text-[#7AE0AC]">Lv.{hero.level}</span>
                        {hero.id === effMonarchId && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-[#4A3211] text-[10px] font-bold text-[#FFE08A]">
                            군주
                          </span>
                        )}
                        {hero.id === effChancellorId && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-[#183824] text-[10px] font-bold text-[#9CF2C1]">
                            대승상
                          </span>
                        )}
                      </div>
                      <select
                        data-testid={`assign-job-select-${hero.id}`}
                        value={prof.jobId ?? ''}
                        onChange={(e) => {
                          const next = (e.target.value || null) as HeroJobId | null;
                          handleFeedback(onAssignHeroDomesticJob?.(hero.id, next));
                        }}
                        className="px-2 py-1 rounded bg-[#211810] border border-[#6E5331] text-[11px] font-bold text-[#FFE4A6] cursor-pointer"
                      >
                        <option value="">직무 미배치 (휴식)</option>
                        {HERO_JOB_LIST.map((j) => (
                          <option key={j.id} value={j.id}>
                            {j.name} ({j.hanja})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono-num text-[#C8B79E]">
                      <span>정치 {dom.pol} · 매력 {dom.chr} · 지력 {dom.int} · 통솔 {dom.ldr} · 충성 {loyalty}</span>
                      {eff ? (
                        <span className="text-[#7AE0AC] font-bold">
                          효율 x{eff.efficiencyMult.toFixed(2)} · 직무 Lv.{prof.jobLevel} ({prof.jobExp}/{reqExp})
                        </span>
                      ) : (
                        <span className="text-[#8E7C68]">대기 중</span>
                      )}
                    </div>

                    {prof.unlockedDomesticTraits.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {prof.unlockedDomesticTraits.map((tr) => (
                          <span
                            key={tr}
                            className="px-1.5 py-0.5 rounded bg-[#15281C] border border-[#467D58] text-[9.5px] font-bold text-[#9CF2C1]"
                          >
                            {tr}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. 내정 · 국가 정책(10종) · 세율 · 경제 순환                          */}
      {/* ===================================================================== */}
      {subView === 'ECONOMY' && (
        <div className="space-y-3">
          {/* 세율 선택 */}
          <div className="rounded-xl border border-[#6B5030] bg-[#1A130D] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-[#FFE08A]">국가 세율 조정 (조세 · 민심 균형)</span>
              <span className="font-mono-num text-[#9CF2C1]">
                일일 세수 {econ.taxGoldIncome.toLocaleString()}은 · 상업 {econ.commerceGoldProd.toLocaleString()}은
              </span>
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2">
              {TAX_RATE_ORDER.map((tier) => {
                const def = TAX_RATE_DEFS[tier];
                const active = taxRateTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    data-testid={`tax-tier-${tier}`}
                    onClick={() => handleFeedback(onChangeTaxRateTier?.(tier))}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                      active
                        ? 'border-[#E7BC66] bg-[#332413] text-[#FFF4DA] shadow'
                        : 'border-[#453425] bg-[#130E09] text-[#CAB89D] hover:border-[#8C6D43]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>{def.name}</span>
                      <span className="text-[10px] opacity-80">{def.hanja}</span>
                    </div>
                    <div className="text-[10.5px] text-[#9CF2C1] mt-1">
                      민심 {def.dailySupportDelta >= 0 ? `+${def.dailySupportDelta}` : def.dailySupportDelta}/일 · 치안 {def.dailyOrderDelta >= 0 ? `+${def.dailyOrderDelta}` : def.dailyOrderDelta}/일
                    </div>
                    <p className="text-[10px] text-[#B8A68C] mt-0.5 leading-snug">{def.summary}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 국가 10대 정책 */}
          <div className="rounded-xl border border-[#6B5030] bg-[#1A130D] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-[#FFE08A]">
                국가 10대 국정 정책 · 현재 시행: {activePolicy.name} ({activePolicy.hanja})
              </span>
              <span className="font-mono-num text-[#F5D689]">
                {nationalPolicyCooldownDays > 0
                  ? `정책 전환 대기 ${nationalPolicyCooldownDays}일`
                  : '즉시 발령 가능'}
              </span>
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
              {NATIONAL_POLICIES.map((pol) => {
                const isActive = pol.id === nationalPolicyId;
                return (
                  <div
                    key={pol.id}
                    className={`rounded-lg border p-2.5 flex flex-col justify-between gap-2 ${
                      isActive
                        ? 'border-[#E7BC66] bg-[#2D2011]'
                        : 'border-[#453425] bg-[#130E09]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className={isActive ? 'text-[#FFE08A]' : 'text-[#FAF0DC]'}>
                          {pol.name} ({pol.hanja})
                        </span>
                        <span className="font-mono-num text-[10.5px] text-[#C8B290]">
                          은화 {pol.goldCost} · 재사용 {pol.cooldownDays}일
                        </span>
                      </div>
                      <div className="text-[11px] text-[#7AE0AC] mt-1 font-semibold">{pol.prosLabel}</div>
                      <div className="text-[10.5px] text-[#F09A8E] mt-0.5">{pol.consLabel}</div>
                    </div>
                    <button
                      type="button"
                      data-testid={`enact-policy-${pol.id}`}
                      disabled={isActive || nationalPolicyCooldownDays > 0 || gold < pol.goldCost}
                      onClick={() => handleFeedback(onEnactNationalPolicy?.(pol.id))}
                      className={`w-full py-1.5 rounded text-[11px] font-bold ${
                        isActive
                          ? 'bg-[#1D3E2B] border border-[#569A6E] text-[#9CF2C1] cursor-default'
                          : nationalPolicyCooldownDays <= 0 && gold >= pol.goldCost
                          ? 'bg-gradient-to-b from-[#C99C4A] to-[#98722B] text-[#140E07] hover:brightness-110 cursor-pointer'
                          : 'bg-[#221911] text-[#6E5C4A] cursor-not-allowed'
                      }`}
                    >
                      {isActive ? '시행 중' : `국정 발령 (은화 ${pol.goldCost})`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 경제 순환 생산/소비 수지 & 최근 일일 결산 보고 */}
          <div className="grid grid-cols-1 @lg:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-[#4E3A26] bg-[#16100A] p-3 space-y-1.5">
              <div className="font-extrabold text-[#F5D689]">일일 경제 순환 수지 예측</div>
              <div className="grid grid-cols-2 gap-1.5 font-mono-num text-[11px]">
                <div className="px-2 py-1 rounded bg-[#100C08] border border-[#3B2C1D]">
                  농업·영토 식량: <strong className="text-[#7AE0AC]">+{econ.totalFoodProd}</strong>
                </div>
                <div className="px-2 py-1 rounded bg-[#100C08] border border-[#3B2C1D]">
                  병력 식량 유지비: <strong className="text-[#FCA5A5]">-{econ.troopFoodUpkeep}</strong>
                </div>
                <div className="px-2 py-1 rounded bg-[#100C08] border border-[#3B2C1D]">
                  세수·상업·영토 금전: <strong className="text-[#FFE08A]">+{econ.totalGoldIncome}</strong>
                </div>
                <div className="px-2 py-1 rounded bg-[#100C08] border border-[#3B2C1D]">
                  군비 금전 유지비: <strong className="text-[#FCA5A5]">-{econ.troopGoldUpkeep}</strong>
                </div>
              </div>
              <div className="text-[11px] text-[#C8B290]">
                건설관·특산물 산출: 목 +{econ.loggingWoodProd} · 철 +{econ.miningIronProd} · 석 +{econ.quarryStoneProd} · 약 +{econ.herbsProd}
              </div>
            </div>

            <div className="rounded-xl border border-[#4E3A26] bg-[#16100A] p-3 space-y-1.5">
              <div className="font-extrabold text-[#9CF2C1]">
                최근 일일 턴 결산 보고 {lastDailyLedger ? `(제 ${lastDailyLedger.day}일)` : ''}
              </div>
              {lastDailyLedger ? (
                <div className="space-y-1 text-[11px] text-[#DFCAA2]">
                  <div>
                    순수지: 은 {lastDailyLedger.netGold >= 0 ? `+${lastDailyLedger.netGold}` : lastDailyLedger.netGold} (수입 +{lastDailyLedger.goldIncome}/지출 -{lastDailyLedger.goldExpense}) · 군량 {lastDailyLedger.netFood >= 0 ? `+${lastDailyLedger.netFood}` : lastDailyLedger.netFood}
                  </div>
                  <div>
                    자원 산출: 목 +{lastDailyLedger.woodProduced} · 철 +{lastDailyLedger.ironProduced} · 석 +{lastDailyLedger.stoneProduced} · 약 +{lastDailyLedger.herbsProduced} · 총인구 {econ.totalPopulation.toLocaleString()}명
                  </div>
                  {lastDailyLedger.jobGrowthEvents.slice(0, 2).map((ev) => (
                    <div key={ev} className="text-[#9CF2C1]">• {ev}</div>
                  ))}
                  {lastDailyLedger.shortageWarnings.map((w) => (
                    <div key={w} className="text-[#FCA5A5]">• {w}</div>
                  ))}
                </div>
              ) : (
                <div className="text-[11px] text-[#9F8C71]">
                  [하루 보내기] 실행 시 10단계 국가 일일 결산 보고서가 기록됩니다.
                </div>
              )}
            </div>
          </div>

          <LordFinanceOverviewCard
            save={fullSave ?? syntheticSave}
            mode="FULL"
            onReplenishHeroTroops={onReplenishHeroTroops}
            onReplenishAllHeroTroops={onReplenishAllHeroTroops}
            onCraftMunitions={onCraftMunitions}
            onTreatWoundedHero={onTreatWoundedHero}
            onReviveFallenHero={onReviveFallenHero}
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. 군사 · 징병 · 병력 훈련 · 군수 보급                                */}
      {/* ===================================================================== */}
      {subView === 'MILITARY' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 @lg:grid-cols-4 gap-2 text-xs">
            <div className="rounded-xl border border-[#5C452B] bg-[#1B130C] p-3 space-y-1">
              <div className="text-[#B8A489]">상비군 / 최대 수용량</div>
              <div className="text-base font-black font-mono-num text-[#FFE08A]">
                {mil.activeTroops.toLocaleString()} / {mil.maxTroopCapacity.toLocaleString()}
              </div>
              <div className="text-[10.5px] text-[#9CF2C1]">장정 풀 {mil.manpowerPool.toLocaleString()}명</div>
            </div>
            <div className="rounded-xl border border-[#5C452B] bg-[#1B130C] p-3 space-y-1">
              <div className="text-[#B8A489]">병력 숙련도 · 사기</div>
              <div className="text-base font-black font-mono-num text-[#7AE0AC]">
                {mil.troopProficiency}% · {mil.morale}
              </div>
              <div className="text-[10.5px] text-[#DFCAA2]">숙련·사기가 전투력에 직결</div>
            </div>
            <div className="rounded-xl border border-[#5C452B] bg-[#1B130C] p-3 space-y-1">
              <div className="text-[#B8A489]">보급 충실도 · 병참 절감</div>
              <div className="text-base font-black font-mono-num text-[#8AC4FF]">
                {mil.supplyReadinessPct}% (절감 {upkeep.logisticsDiscountPct}%)
              </div>
              <div className="text-[10.5px] text-[#DFCAA2]">
                일일 유지: 은-{upkeep.goldUpkeep} · 식-{upkeep.foodUpkeep}
              </div>
            </div>
            <div className="rounded-xl border border-[#5C452B] bg-[#1B130C] p-3 space-y-1">
              <div className="text-[#B8A489]">전투 장수 적용 보정</div>
              <div className="text-sm font-black font-mono-num text-[#F5D689]">
                공{milCombat.atkPct >= 0 ? `+${milCombat.atkPct}` : milCombat.atkPct}% · 방{milCombat.defPct >= 0 ? `+${milCombat.defPct}` : milCombat.defPct}% · HP{milCombat.hpPct >= 0 ? `+${milCombat.hpPct}` : milCombat.hpPct}%
              </div>
              <div className="text-[10.5px] text-[#9CF2C1]">
                {milCombat.isFoodShortage ? '⚠ 군량 부족 패널티 중' : `개전 SP +${milCombat.startSp}`}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#6B5030] bg-[#1A130D] p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#DFCAA2] space-y-1">
              <div className="font-extrabold text-[#FFE08A] flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#7AE0AC]" />
                <span>군정 명령 실행 (군사관·병참관 효율 반영)</span>
              </div>
              <p className="text-[11px] text-[#C4B297]">
                징병 시 병력이 증가하고, 삼군 합동 훈련으로 숙련도와 사기를 끌어올리면 전 장수의 공격·방어·병력(HP)·개전 SP가 강화됩니다.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="gov-conscript-btn"
                onClick={() => handleFeedback(onConscriptTroops?.(500))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-b from-[#3A845C] to-[#215238] hover:brightness-110 border border-[#7CE2AC] text-xs font-extrabold text-white cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                <span>정예 징병 (+500명)</span>
              </button>
              <button
                type="button"
                data-testid="gov-drill-troops-btn"
                onClick={() => handleFeedback(onDrillTroops?.())}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-b from-[#B37D25] to-[#7B5212] hover:brightness-110 border border-[#F3CA67] text-xs font-extrabold text-[#FFF6DC] cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>삼군 합동 훈련 (은화 140 · 군량 35)</span>
              </button>
            </div>
          </div>

          <LordFinanceOverviewCard
            save={fullSave ?? syntheticSave}
            mode="TROOPS_ONLY"
            onReplenishHeroTroops={onReplenishHeroTroops}
            onReplenishAllHeroTroops={onReplenishAllHeroTroops}
            onTreatWoundedHero={onTreatWoundedHero}
            onReviveFallenHero={onReviveFallenHero}
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* 4. 영토 · 주/군/현 · 지역 태수 · 특산물 개발                          */}
      {/* ===================================================================== */}
      {subView === 'TERRITORY' && (
        <div className="space-y-3">
          {conqueredProvinceIds.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#6B5030] bg-[#18120C] p-6 text-center space-y-1.5">
              <Building2 className="w-6 h-6 text-[#D4A853] mx-auto" />
              <div className="text-sm font-bold text-[#F5D689]">점령한 주(州)가 아직 없습니다</div>
              <p className="text-xs text-[#C4B297]">
                출정 → 천하통일에서 주를 평정하면 지역 태수 임명, 군·현 농업·상업 개발, 특산물 생산이 열립니다.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3">
              {conqueredProvinceIds.map((pid) => {
                const prov = PROVINCE_DEFS.find((p) => p.id === pid);
                const st = extendedProvinces[pid];
                if (!prov || !st) return null;
                const rebRisk = Math.max(
                  0,
                  Math.min(95, Math.round((72 - (st.order * 0.6 + (st.popularSupport ?? 75) * 0.4)) * 1.4))
                );
                const agriLv = st.agricultureLv ?? 1;
                const commLv = st.commerceLv ?? 1;
                const agriGold = 140 + agriLv * 55;
                const agriWood = 12 + agriLv * 4;
                const commGold = 140 + commLv * 55;
                const commWood = 8 + commLv * 3;

                return (
                  <div
                    key={pid}
                    data-testid={`gov-province-card-${pid}`}
                    className="rounded-xl border border-[#6E532F] bg-[#19130D] p-3 space-y-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3E2E20] pb-2">
                      <div>
                        <div className="font-extrabold text-[#FFE08A] text-sm">
                          {prov.name} ({prov.hanja})
                        </div>
                        <div className="text-[10.5px] text-[#9CF2C1]">
                          특산: {SPECIALTY_LABELS[st.specialtyType ?? 'GRAIN']}
                        </div>
                      </div>
                      <div className="text-right font-mono-num text-[11px]">
                        <div className="text-[#FAF0DC]">인구 {(st.population ?? 14000).toLocaleString()}명</div>
                        <div className={rebRisk >= 30 ? 'text-[#FCA5A5]' : 'text-[#7AE0AC]'}>
                          치안 {st.order} · 민심 {st.popularSupport ?? 75} · 반란위험 {rebRisk}%
                        </div>
                      </div>
                    </div>

                    {/* 소속 군·현 표시 */}
                    <div className="flex flex-wrap gap-1.5">
                      {(st.subDistricts ?? []).map((sd) => (
                        <span
                          key={sd.commanderyName}
                          className="px-2 py-0.5 rounded bg-[#120D08] border border-[#453425] text-[10.5px] text-[#DFCAA2]"
                        >
                          {sd.commanderyName}: {sd.countyNames.join(' · ')}
                        </span>
                      ))}
                    </div>

                    {/* 태수 임명 */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#C8B290] font-semibold shrink-0">지역 태수(太守)</span>
                      <select
                        data-testid={`select-governor-${pid}`}
                        value={st.governorHeroId ?? ''}
                        onChange={(e) =>
                          handleFeedback(onAppointProvinceGovernor?.(pid, e.target.value || null))
                        }
                        className="flex-1 px-2 py-1 rounded bg-[#120D08] border border-[#5D4529] text-[11px] text-[#FAF0DC]"
                      >
                        <option value="">-- 태수 미임명 --</option>
                        {heroList.map((h) => {
                          const dom = getHeroDomesticStats(h);
                          return (
                            <option key={h.id} value={h.id}>
                              {HERO_TEMPLATES[h.id]?.name ?? h.id} (정치 {dom.pol} · 매력 {dom.chr})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* 농업 · 상업 개발 */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        disabled={agriLv >= 10 || gold < agriGold || wood < agriWood}
                        onClick={() => handleFeedback(onUpgradeProvinceSector?.(pid, 'AGRICULTURE'))}
                        className="px-2.5 py-1.5 rounded border border-[#4D855E] bg-[#132319] hover:bg-[#1C3626] disabled:opacity-45 text-[11px] font-bold text-[#9CF2C1] cursor-pointer text-left"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1">
                            <Wheat className="w-3 h-3" /> 농업 Lv.{agriLv}/10
                          </span>
                          <Sparkles className="w-3 h-3" />
                        </div>
                        <div className="text-[10px] text-[#DFCAA2] font-mono-num">
                          {agriLv >= 10 ? '최고 단계' : `개발 은${agriGold}·목${agriWood}`}
                        </div>
                      </button>
                      <button
                        type="button"
                        disabled={commLv >= 10 || gold < commGold || wood < commWood}
                        onClick={() => handleFeedback(onUpgradeProvinceSector?.(pid, 'COMMERCE'))}
                        className="px-2.5 py-1.5 rounded border border-[#8E6D3B] bg-[#281C0E] hover:bg-[#3A2915] disabled:opacity-45 text-[11px] font-bold text-[#FFE08A] cursor-pointer text-left"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1">
                            <Coins className="w-3 h-3" /> 상업 Lv.{commLv}/10
                          </span>
                          <Sparkles className="w-3 h-3" />
                        </div>
                        <div className="text-[10px] text-[#DFCAA2] font-mono-num">
                          {commLv >= 10 ? '최고 단계' : `개발 은${commGold}·목${commWood}`}
                        </div>
                      </button>
                    </div>

                    {/* 주 직접 내정: 순찰 · 안무 · 주 내정 개발 */}
                    {(onPatrolProvince || onPacifyProvince || onDevelopProvince) && (() => {
                      const cfg = getProvinceDomesticConfig(prov);
                      const isReb = rebelliousProvinceIds.includes(pid);
                      const domesticLv = st.domesticLv ?? 1;
                      const ironNow = fullSave?.iron ?? 0;
                      const stoneNow = fullSave?.stone ?? 0;
                      const wineNow = fullSave?.giftWine ?? 0;
                      const herbsNow = fullSave?.herbs ?? 0;
                      const canPatrol =
                        !isReb && st.order < 100 && gold >= cfg.patrolCost.gold && food >= cfg.patrolCost.food;
                      const canPacify =
                        !isReb &&
                        st.order < 100 &&
                        gold >= cfg.pacifyCost.gold &&
                        wineNow >= cfg.pacifyCost.giftWine &&
                        herbsNow >= cfg.pacifyCost.herbs;
                      const canDevelop =
                        !isReb &&
                        domesticLv < 5 &&
                        gold >= cfg.developCost.gold &&
                        wood >= cfg.developCost.wood &&
                        ironNow >= cfg.developCost.iron &&
                        stoneNow >= cfg.developCost.stoneMat;
                      return (
                        <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-[#3E2E20]/70">
                          {onPatrolProvince && (
                            <button
                              type="button"
                              data-testid={`gov-province-patrol-${pid}`}
                              disabled={!canPatrol}
                              onClick={() => setFeedback({ ok: true, text: onPatrolProvince(pid) })}
                              className="px-2 py-1.5 rounded border border-[#4D6E8F] bg-[#14202D] hover:bg-[#1D3044] disabled:opacity-45 text-[10.5px] font-bold text-[#B5D8FF] cursor-pointer text-left"
                              title={`은화 ${cfg.patrolCost.gold} · 군량 ${cfg.patrolCost.food} → 치안 +18`}
                            >
                              <div>치안 순찰</div>
                              <div className="text-[9.5px] font-mono-num text-[#DFCAA2] truncate">
                                {isReb
                                  ? '반란 진압 우선'
                                  : st.order >= 100
                                  ? '치안 100'
                                  : `은${cfg.patrolCost.gold}·량${cfg.patrolCost.food}`}
                              </div>
                            </button>
                          )}
                          {onPacifyProvince && (
                            <button
                              type="button"
                              data-testid={`gov-province-pacify-${pid}`}
                              disabled={!canPacify}
                              onClick={() => setFeedback({ ok: true, text: onPacifyProvince(pid) })}
                              className="px-2 py-1.5 rounded border border-[#6E4D8F] bg-[#20162E] hover:bg-[#2F2142] disabled:opacity-45 text-[10.5px] font-bold text-[#DEC8FF] cursor-pointer text-left"
                              title={`은화 ${cfg.pacifyCost.gold} · 두강주 ${cfg.pacifyCost.giftWine} · 약초 ${cfg.pacifyCost.herbs} → 치안 +25`}
                            >
                              <div>민심 안무</div>
                              <div className="text-[9.5px] font-mono-num text-[#DFCAA2] truncate">
                                {isReb
                                  ? '반란 진압 우선'
                                  : st.order >= 100
                                  ? '치안 100'
                                  : `은${cfg.pacifyCost.gold}·주${cfg.pacifyCost.giftWine}·초${cfg.pacifyCost.herbs}`}
                              </div>
                            </button>
                          )}
                          {onDevelopProvince && (
                            <button
                              type="button"
                              data-testid={`gov-province-develop-${pid}`}
                              disabled={!canDevelop}
                              onClick={() => setFeedback({ ok: true, text: onDevelopProvince(pid) })}
                              className="px-2 py-1.5 rounded border border-[#8E6D3B] bg-[#2A1D11] hover:bg-[#3B2918] disabled:opacity-45 text-[10.5px] font-bold text-[#FFE08A] cursor-pointer text-left"
                              title={`은화 ${cfg.developCost.gold} · 목 ${cfg.developCost.wood} · 철 ${cfg.developCost.iron} · 석 ${cfg.developCost.stoneMat} → 조공·전리품↑`}
                            >
                              <div>주 개발 Lv.{domesticLv}/5</div>
                              <div className="text-[9.5px] font-mono-num text-[#DFCAA2] truncate">
                                {domesticLv >= 5
                                  ? '최대 단계'
                                  : `은${cfg.developCost.gold}·목${cfg.developCost.wood}·철${cfg.developCost.iron}`}
                              </div>
                            </button>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
