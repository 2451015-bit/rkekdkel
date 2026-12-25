import React, { useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Play,
  Skull,
  Swords,
  Trophy,
} from 'lucide-react';
import {
  ENEMY_TEMPLATES,
  SUPPLY_ART,
} from '../data/gameData';
import {
  TRAINING_BATTLEFIELDS,
  TRAINING_BATTLEFIELD_BUFFS,
  TRAINING_SUPPLIES,
  evaluateBattlefieldReadiness,
  getTrainingBattlefieldMastery,
} from '../data/trainingOverhaulData';
import {
  DuelRewardPayload,
  GameSaveState,
  HeroInstance,
  MissionDef,
  MissionDifficulty,
  TrainingBattlefieldId,
  TrainingSupplyId,
} from '../types/game';
import { useDetailInspect } from '../context/DetailInspectContext';
import { getPortraitImgStyle } from './HeroPortrait';
import { SmartImg } from './SmartImg';
import { WorldBossPanel } from './WorldBossPanel';
import { DuelArenaPanel } from './DuelArenaPanel';
import { WarlordGauntletPanel } from './WarlordGauntletPanel';
import type { WarlordGauntletCampaignDef } from '../data/warlordGauntletData';
import { DUEL_STAGES } from '../data/duelArenaData';
import { MAX_WORLD_BOSS_ATTEMPTS_PER_DAY } from '../data/strategyExpansionData';

export type ScenarioSubTab = 'SPECIAL_BATTLEFIELD' | 'WARLORD_GAUNTLET' | 'WORLD_BOSS' | 'DUEL';

interface ScenarioViewProps {
  roster: Record<string, HeroInstance>;
  gold: number;
  trainingTokens: number;
  trainingSupplies: Partial<Record<TrainingSupplyId, number>>;
  activeTrainingSupplyId: TrainingSupplyId | null;
  trainingBattlefieldClears?: Record<string, number>;
  trainingMasteryClaims?: string[];
  saveSnapshot: GameSaveState;
  compact?: boolean;
  initialSubTab?: ScenarioSubTab;
  subTabNonce?: number;
  onLaunchTrainingBattle: (
    battlefieldId: TrainingBattlefieldId,
    overrideDifficulty?: MissionDifficulty
  ) => void;
  onBuyTrainingSupply: (supplyId: TrainingSupplyId) => { ok: boolean; message: string };
  onSelectTrainingSupply: (supplyId: TrainingSupplyId | null) => void;
  onClaimBattlefieldMilestone?: (
    bfId: string,
    tier: 'FIRST' | 'MASTER'
  ) => { ok: boolean; message: string };
  onLaunchWorldBossMission?: (mission: MissionDef) => void;
  onClaimWorldBossMilestone?: (milestoneId: string) => string;
  onRecordDuelResult?: (payload: DuelRewardPayload) => void;
  onClaimGauntletReward?: (campaign: WarlordGauntletCampaignDef) => void;
  onOpenTrainingGround?: (subTab?: 'COURTYARD') => void;
}

const TRAINING_SUPPLY_IDS = Object.keys(TRAINING_SUPPLIES) as TrainingSupplyId[];

export const ScenarioView: React.FC<ScenarioViewProps> = ({
  roster,
  gold,
  trainingTokens,
  trainingSupplies,
  activeTrainingSupplyId,
  trainingBattlefieldClears = {},
  trainingMasteryClaims = [],
  saveSnapshot,
  compact = false,
  initialSubTab,
  subTabNonce,
  onLaunchTrainingBattle,
  onBuyTrainingSupply,
  onSelectTrainingSupply,
  onClaimBattlefieldMilestone,
  onLaunchWorldBossMission,
  onClaimWorldBossMilestone,
  onRecordDuelResult,
  onClaimGauntletReward,
  onOpenTrainingGround,
}) => {
  const { inspectEnemy, inspectSupply, inspectBattlefield, inspectGeneric } = useDetailInspect();
  const [subTab, setSubTab] = useState<ScenarioSubTab>(initialSubTab ?? 'SPECIAL_BATTLEFIELD');
  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab, subTabNonce]);

  const [eraFilter, setEraFilter] = useState<'ALL' | 'THREE_KINGDOMS' | 'GOGURYEO' | 'WORLD_HISTORY'>('ALL');
  const [bfSpecialFilter, setBfSpecialFilter] = useState<'ALL' | 'CLAIMABLE' | 'UNCLEARED'>('ALL');
  const [bfDiffOverride, setBfDiffOverride] = useState<Record<string, MissionDifficulty>>({});
  const [selectedBattlefieldId, setSelectedBattlefieldId] = useState<string>(
    () => TRAINING_BATTLEFIELDS[0]?.id ?? 'tb_baekma_blitz'
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const ownedHeroes = useMemo(() => Object.values(roster), [roster]);
  const partyAvgLv = useMemo(() => {
    const deployedHeroes = saveSnapshot.deployedIds
      .map((id) => roster[id])
      .filter((h): h is HeroInstance => Boolean(h));
    const pool =
      deployedHeroes.length > 0
        ? deployedHeroes
        : [...ownedHeroes].sort((a, b) => b.level - a.level).slice(0, 4);
    if (pool.length === 0) return 5;
    return Math.round((pool.reduce((s, h) => s + h.level, 0) / pool.length) * 10) / 10;
  }, [saveSnapshot.deployedIds, roster, ownedHeroes]);

  const unclaimedBfMilestoneCount = useMemo(
    () =>
      TRAINING_BATTLEFIELDS.reduce((sum, bf) => {
        const m = getTrainingBattlefieldMastery(
          bf,
          trainingBattlefieldClears[bf.id] ?? 0,
          trainingMasteryClaims
        );
        return sum + (m.canClaimFirst ? 1 : 0) + (m.canClaimMaster ? 1 : 0);
      }, 0),
    [trainingBattlefieldClears, trainingMasteryClaims]
  );

  return (
    <div
      data-testid="scenario-view"
      className="flex-1 min-h-0 h-full flex flex-col gap-2 overflow-hidden"
    >
      {/* Top Header & Scenario Sub-tab Strip */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-[#211510] via-[#1B130E] to-[#16100B] border-2 border-[#7E5D36] px-3 py-2 shadow-md">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full flex-1 min-w-[200px]">
          {(
            [
              {
                id: 'SPECIAL_BATTLEFIELD',
                label:
                  unclaimedBfMilestoneCount > 0
                    ? `특수 전장 (${unclaimedBfMilestoneCount})`
                    : '특수 전장',
                icon: Flame,
              },
              {
                id: 'WARLORD_GAUNTLET',
                label: '군웅 쟁패전',
                icon: Trophy,
              },
              {
                id: 'WORLD_BOSS',
                label: `패왕 토벌 (${Math.max(0, MAX_WORLD_BOSS_ATTEMPTS_PER_DAY - (saveSnapshot.worldBossAttemptsToday ?? 0))}/${MAX_WORLD_BOSS_ATTEMPTS_PER_DAY})`,
                icon: Skull,
              },
              {
                id: 'DUEL',
                label: `천하 일기토 (${(saveSnapshot.duelClearedStages ?? []).length}/${DUEL_STAGES.length})`,
                icon: Swords,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`scenario-tab-${tab.id.toLowerCase()}`}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] shadow'
                    : 'bg-[#19120D] border border-[#4E3A26] text-[#D7C4A5] hover:border-[#A47D44]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0 font-mono-num text-[11px]">
          <span className="px-2 py-1 rounded bg-[#111A14] border border-[#5E8D6F]/70 text-[#5ED098] font-bold">
            연무 증표 {trainingTokens.toLocaleString()}
          </span>
          <span className="px-2 py-1 rounded bg-[#15100C] border border-[#5A4228] text-[#F2C15A] font-bold">
            은화 {gold.toLocaleString()}
          </span>
          {onOpenTrainingGround && (
            <button
              type="button"
              onClick={() => onOpenTrainingGround('COURTYARD')}
              className="px-2.5 py-1 rounded-lg bg-[#2A1F14] hover:bg-[#3A2B1C] border border-[#9E7B48] text-xs font-bold text-[#FFE5A8] whitespace-nowrap cursor-pointer"
            >
              연무장 →
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Scenario Body */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5 space-y-4">
        {feedback && (
          <div className="rounded-lg border border-[#D4A853]/70 bg-[#251B12] px-3.5 py-2 text-xs text-[#FFE8B3] flex items-center justify-between gap-2">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-[#B8A27E] hover:text-white cursor-pointer shrink-0"
            >
              닫기
            </button>
          </div>
        )}

        {subTab === 'SPECIAL_BATTLEFIELD' && (
          <div className="space-y-4">
            {/* Training Supplies Strip */}
            <div
              data-testid="training-supplies-panel"
              className="rounded-xl bg-gradient-to-b from-[#21160F] to-[#16100B] border-2 border-[#7E5D36] p-4 space-y-3 shadow-xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4D3A26] pb-2.5">
                <div className="flex items-center gap-2.5">
                  <div
                    onClick={() =>
                      inspectGeneric({
                        title: '특수 전장 군수 보급품',
                        subtitle: '출정 전 1종 장착 소모성 군수품',
                        badge: '군수 보급 안내',
                        imageUrl: SUPPLY_ART.supply,
                        summary: '각 보급품 카드를 누르면 공격력·책략·방어·치명·회피·마법방어·연무 증표 추가 획득 등 상세 효과를 확인할 수 있습니다.',
                      })
                    }
                    title="클릭하여 군수 보급품 안내 보기"
                    className="w-9 h-9 rounded-lg overflow-hidden border border-[#D4A853]/80 bg-[#120D09] shrink-0 cursor-pointer hover:ring-2 hover:ring-[#E5B85C]"
                  >
                    <SmartImg src={SUPPLY_ART.supply} alt="전장 보급품" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                      <span>특수 전장 전용 보급품 (출정 전 1종 장착)</span>
                    </h2>
                    <p className="text-[11px] text-[#CBB89A]">
                      특수 전장 출정 시 적용되는 소모성 군수품 · 카드를 누르면 상세 효과를 확인합니다
                    </p>
                  </div>
                </div>
                {activeTrainingSupplyId && (
                  <button
                    type="button"
                    onClick={() => onSelectTrainingSupply(null)}
                    className="px-2.5 py-1 rounded border border-[#7C603A] bg-[#241A12] hover:bg-[#342519] text-[11px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                  >
                    장착 해제 ({TRAINING_SUPPLIES[activeTrainingSupplyId].name})
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-4 gap-3">
                {TRAINING_SUPPLY_IDS.map((sid) => {
                  const sup = TRAINING_SUPPLIES[sid];
                  const qty = trainingSupplies[sid] ?? 0;
                  const isEquipped = activeTrainingSupplyId === sid;
                  const canBuy = gold >= sup.goldCost && trainingTokens >= sup.tokenCost;
                  const statSummary = [
                    sup.atkPct > 0 ? `공+${sup.atkPct}%` : null,
                    sup.magPct > 0 ? `책+${sup.magPct}%` : null,
                    sup.defPct > 0 ? `방+${sup.defPct}%` : null,
                    sup.critBonus > 0 ? `치명+${sup.critBonus}%` : null,
                    sup.evadeBonus > 0 ? `회피+${sup.evadeBonus}%` : null,
                    sup.magDefBonus > 0 ? `마방+${sup.magDefBonus}` : null,
                    sup.dmgRedBonus > 0 ? `경감+${sup.dmgRedBonus}%` : null,
                    sup.stunAccBonus > 0 ? `스턴+${sup.stunAccBonus}%` : null,
                    sup.stunResBonus > 0 ? `저항+${sup.stunResBonus}%` : null,
                    sup.tokenYieldBonusPct > 0 ? `증표+${sup.tokenYieldBonusPct}%` : null,
                    sup.startSpBonus ? `기력+${sup.startSpBonus}` : null,
                  ]
                    .filter(Boolean)
                    .slice(0, 3)
                    .join(' · ');
                  return (
                    <div
                      key={sid}
                      data-testid={`supply-card-${sid}`}
                      className={`rounded-xl border-2 overflow-hidden flex flex-col justify-between shadow-lg transition-all ${
                        isEquipped
                          ? 'bg-[#17281E] border-[#5ED098]'
                          : 'bg-[#18110C] border-[#785936]'
                      }`}
                    >
                      <div
                        onClick={() => inspectSupply(sid)}
                        title={`${sup.name} 상세정보 보기`}
                        className="px-2.5 py-1.5 flex items-center justify-between gap-1.5 border-b border-black/35 cursor-pointer hover:brightness-110"
                        style={{
                          background: isEquipped
                            ? 'linear-gradient(135deg, #1E5A3A 0%, #103522 100%)'
                            : 'linear-gradient(135deg, #6E4F27 0%, #443017 100%)',
                        }}
                      >
                        <span className="text-xs font-extrabold text-[#FFF6DE] truncate flex items-center gap-1">
                          <span className="text-[10px] font-display px-1 py-0.5 rounded bg-black/35 text-[#F7D788] shrink-0">
                            {sup.hanja}
                          </span>
                          <span className="truncate">{sup.name}</span>
                        </span>
                        <span className="text-[10.5px] font-mono-num font-black px-1.5 py-0.5 rounded bg-black/45 text-[#FFE59E] shrink-0 tabular-nums">
                          보유 {qty}
                        </span>
                      </div>

                      <div
                        onClick={() => inspectSupply(sid)}
                        title={`${sup.name} 상세정보 보기`}
                        className="p-2.5 flex items-center gap-2.5 flex-1 cursor-pointer hover:bg-white/[0.03] transition-colors"
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden border-2 border-[#C89B4F]/75 hover:border-[#F5D689] bg-[#0F0B08] shrink-0 shadow transition-colors">
                          <SmartImg src={sup.imageUrl} alt={sup.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-[11px] font-bold text-[#F5D689] truncate">
                            {sup.subtitle}
                          </div>
                          <div className="text-[11px] font-mono-num font-bold text-[#95EBBF] leading-snug">
                            {statSummary || sup.description}
                          </div>
                        </div>
                      </div>

                      <div className="px-2.5 pb-2.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => {
                            const res = onBuyTrainingSupply(sid);
                            setFeedback(res.message);
                          }}
                          className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                            canBuy
                              ? 'bg-gradient-to-b from-[#49341F] to-[#2F2114] hover:brightness-115 border border-[#A47E49] text-[#FFE8B3] cursor-pointer'
                              : 'bg-[#1D1610] border border-[#32271D] text-[#6D5D4C] cursor-not-allowed'
                          }`}
                        >
                          구매 ({sup.goldCost}은{sup.tokenCost > 0 ? ` · 증표 ${sup.tokenCost}` : ''})
                        </button>
                        <button
                          type="button"
                          disabled={qty <= 0 && !isEquipped}
                          onClick={() => onSelectTrainingSupply(isEquipped ? null : sid)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                            isEquipped
                              ? 'bg-[#246141] border border-[#5ED098] text-[#D7FFE9] cursor-pointer'
                              : qty > 0
                              ? 'bg-gradient-to-b from-[#335C8A] to-[#234164] hover:brightness-110 border border-[#6FB7F6]/60 text-white cursor-pointer'
                              : 'bg-[#1D1610] border border-[#32271D] text-[#6D5D4C] cursor-not-allowed'
                          }`}
                        >
                          {isEquipped ? '적용 중' : '장착'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Special Battlefields Cards */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5 flex-1 min-w-[200px]">
                  <Flame className="w-4 h-4 text-[#F5B041] shrink-0" />
                  <span>연무 특수 전장 시나리오 · 삼국지 · 고구려 & 세계사 명전투</span>
                </h2>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'ALL', label: `전체 (${TRAINING_BATTLEFIELDS.length})` },
                      {
                        id: 'THREE_KINGDOMS',
                        label: `삼국지 대전 (${TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'THREE_KINGDOMS').length})`,
                      },
                      {
                        id: 'GOGURYEO',
                        label: `고구려 (${TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'GOGURYEO').length})`,
                      },
                      {
                        id: 'WORLD_HISTORY',
                        label: `세계사 명전투 (${TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'WORLD_HISTORY').length})`,
                      },
                    ] as const
                  ).map((ef) => (
                    <button
                      key={ef.id}
                      type="button"
                      onClick={() => setEraFilter(ef.id)}
                      className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        eraFilter === ef.id
                          ? 'bg-[#D4A853] text-[#17110A]'
                          : 'bg-[#1B130E] border border-[#4E3A26] text-[#D7C3A3] hover:border-[#A47D44]'
                      }`}
                    >
                      {ef.label}
                    </button>
                  ))}
                  {(
                    [
                      { id: 'ALL', label: '전체 보기' },
                      {
                        id: 'CLAIMABLE',
                        label: `포상 가능 (${unclaimedBfMilestoneCount})`,
                      },
                      {
                        id: 'UNCLEARED',
                        label: `미돌파 (${TRAINING_BATTLEFIELDS.filter((b) => (trainingBattlefieldClears[b.id] ?? 0) === 0).length})`,
                      },
                    ] as const
                  ).map((sf) => (
                    <button
                      key={sf.id}
                      type="button"
                      onClick={() => setBfSpecialFilter(sf.id)}
                      className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        bfSpecialFilter === sf.id
                          ? 'bg-[#2C6B4B] border border-[#7BE3B0] text-[#E6FFF2]'
                          : 'bg-[#15110C] border border-[#3E3122] text-[#B8A589] hover:border-[#7A6344]'
                      }`}
                    >
                      {sf.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3.5">
                {TRAINING_BATTLEFIELDS.filter((bf) => {
                  if (eraFilter !== 'ALL' && bf.eraCategory !== eraFilter) return false;
                  const m = getTrainingBattlefieldMastery(
                    bf,
                    trainingBattlefieldClears[bf.id] ?? 0,
                    trainingMasteryClaims
                  );
                  if (bfSpecialFilter === 'CLAIMABLE') return m.canClaimFirst || m.canClaimMaster;
                  if (bfSpecialFilter === 'UNCLEARED') return m.clears === 0;
                  return true;
                }).map((bf) => {
                  const buff = TRAINING_BATTLEFIELD_BUFFS[bf.buffId];
                  const activeSup = activeTrainingSupplyId
                    ? TRAINING_SUPPLIES[activeTrainingSupplyId]
                    : null;
                  const bonusTokenPct = activeSup?.tokenYieldBonusPct ?? 0;
                  const selectedDiff = (bfDiffOverride[bf.id] ?? bf.difficulty) as MissionDifficulty;
                  const scaleMult = selectedDiff > bf.difficulty ? 1 + (selectedDiff - bf.difficulty) * 0.14 : 1;
                  const estTokens = Math.round(
                    bf.tokenReward * scaleMult * (1 + bonusTokenPct / 100)
                  );
                  const estGold = Math.round(bf.goldReward * scaleMult);
                  const mastery = getTrainingBattlefieldMastery(
                    bf,
                    trainingBattlefieldClears[bf.id] ?? 0,
                    trainingMasteryClaims
                  );
                  const readiness = evaluateBattlefieldReadiness(bf, selectedDiff, partyAvgLv);
                  const recommendedLv = readiness.recommendedLv;
                  const isSelectedCard = selectedBattlefieldId === bf.id;
                  const enemyRosterItems = [bf.bossId, ...bf.escortIds].map((eid, idx) => {
                    const ov = idx > 0 ? bf.escortOverrides?.[idx - 1] : undefined;
                    const tpl = ENEMY_TEMPLATES[eid];
                    return {
                      id: eid,
                      isBoss: idx === 0,
                      name:
                        idx === 0
                          ? bf.bossCustomName ?? (tpl?.name ?? eid)
                          : ov?.name ??
                            bf.escortCustomNames?.[idx - 1] ??
                            (tpl?.name ?? eid),
                      title: idx === 0 ? bf.bossCustomTitle ?? bf.eraLabel : bf.eraLabel,
                      portraitUrl:
                        idx === 0
                          ? bf.bossCustomPortraitUrl ?? tpl?.portraitUrl
                          : ov?.portraitUrl ?? tpl?.portraitUrl,
                      troopClass:
                        idx === 0 ? bf.bossCustomClass ?? tpl?.defaultClass : ov?.troopClass ?? tpl?.defaultClass,
                      element:
                        idx === 0 ? bf.bossCustomElement ?? tpl?.element : ov?.element ?? tpl?.element,
                      bossMechanicId:
                        idx === 0
                          ? bf.bossSkillMechanicId ??
                            (selectedDiff >= 11
                              ? 'INFERNO_DOMAIN'
                              : selectedDiff >= 7
                              ? 'THUNDER_JUDGMENT'
                              : selectedDiff >= 5
                              ? 'HEGEMON_BARRIER'
                              : undefined)
                          : undefined,
                    };
                  });
                  const diffOptions = Array.from(
                    new Set<MissionDifficulty>([bf.difficulty, 11, 12, 13, 14, 15].filter((d) => d >= bf.difficulty) as MissionDifficulty[])
                  );
                  const diffBadgeLabel = bf.isExtremeApex
                    ? '역대급 극한 (Lv.15)'
                    : selectedDiff >= 15
                    ? '절대극한Ⅴ (Lv.15)'
                    : selectedDiff === 14
                    ? '초월Ⅳ (Lv.14)'
                    : selectedDiff >= 11
                    ? `신화${['Ⅰ', 'Ⅱ', 'Ⅲ'][selectedDiff - 11]} (Lv.${selectedDiff})`
                    : `난이도 ${selectedDiff}`;
                  return (
                    <div
                      key={bf.id}
                      data-testid={`training-bf-${bf.id}`}
                      onClick={() => setSelectedBattlefieldId(bf.id)}
                      className={`rounded-xl border p-3 sm:p-3.5 flex flex-col justify-between gap-3 shadow-lg transition-colors ${
                        bf.isExtremeApex
                          ? 'bg-gradient-to-b from-[#2A1424] via-[#1C1018] to-[#120B10] border-[#F472B6]'
                          : 'bg-gradient-to-b from-[#1D140E] to-[#130D09]'
                      } ${
                        !bf.isExtremeApex && (isSelectedCard ? 'border-[#E5B85C]' : 'border-[#6E5333]')
                      }`}
                    >
                      <div className="flex items-stretch gap-3 sm:gap-3.5">
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBattlefieldId(bf.id);
                            inspectBattlefield(bf.id, selectedDiff);
                          }}
                          title={`${bf.name} 전장·적 편성 상세보기`}
                          className="relative w-28 sm:w-32 aspect-[3/4] shrink-0 rounded-xl overflow-hidden border-2 border-[#D4A853]/85 hover:border-[#FFE5A8] bg-[#120D0A] shadow-[0_10px_24px_rgba(0,0,0,0.75)] cursor-pointer transition-all group"
                        >
                          <SmartImg
                            src={bf.imageUrl}
                            alt={bf.name}
                            style={getPortraitImgStyle(bf.imageUrl, 'tall')}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/55 via-transparent to-transparent"
                          />
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 border border-[#D4A853]/60 text-[9.5px] font-mono-num font-black text-[#F5D689]">
                            {'★'.repeat(mastery.stars)}{'☆'.repeat(3 - mastery.stars)}
                          </span>
                          <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/70 border border-[#D4A853]/60 text-[9.5px] font-bold text-[#FFE5A8]">
                            상세
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5 py-0.5">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold">
                              <span
                                className={
                                  bf.eraCategory === 'WORLD_HISTORY'
                                    ? 'text-[#C4B5FD]'
                                    : bf.eraCategory === 'GOGURYEO'
                                    ? 'text-[#7BE3B0]'
                                    : 'text-[#F5D689]'
                                }
                              >
                                {bf.eraLabel}
                              </span>
                              <span className="text-[#6E5940]" aria-hidden="true">·</span>
                              <span
                                className={`font-mono-num tabular-nums ${
                                  selectedDiff >= 11 ? 'text-[#FF9E87]' : 'text-[#E7C278]'
                                }`}
                              >
                                {diffBadgeLabel}
                              </span>
                              <span className="text-[#6E5940]" aria-hidden="true">·</span>
                              <span className="font-mono-num tabular-nums text-[#DFCAA2]">
                                권장 Lv.{recommendedLv}
                              </span>
                              <span className="text-[#6E5940]" aria-hidden="true">·</span>
                              <span
                                className={`font-mono-num px-1.5 py-0.2 rounded border text-[10px] ${
                                  readiness.verdictTone === 'DOMINANT'
                                    ? 'bg-[#173022] border-[#5ED098]/70 text-[#86EFAC]'
                                    : readiness.verdictTone === 'EVEN'
                                    ? 'bg-[#1D2A38] border-[#6FB7F6]/70 text-[#93C5FD]'
                                    : readiness.verdictTone === 'TOUGH'
                                    ? 'bg-[#352613] border-[#F5B041]/70 text-[#FCD34D]'
                                    : 'bg-[#361715] border-[#F87171]/70 text-[#FCA5A5]'
                                }`}
                              >
                                {readiness.verdictLabel}
                              </span>
                              <span className="text-[#6E5940]" aria-hidden="true">·</span>
                              <span className="font-mono-num tabular-nums text-[#9BE8BA]">
                                {mastery.clears > 0 ? `${mastery.clears}회 돌파` : '미돌파'}
                              </span>
                            </div>

                            <h3
                              onClick={(e) => {
                                e.stopPropagation();
                                inspectBattlefield(bf.id, selectedDiff);
                              }}
                              className="text-sm sm:text-base font-extrabold text-[#FFF3D8] hover:text-[#FFE099] leading-snug cursor-pointer"
                            >
                              {bf.name}
                            </h3>
                            <p className="text-xs font-semibold text-[#E5B85C] leading-snug">
                              {bf.subtitle}
                            </p>
                            <p className="text-[11px] sm:text-xs text-[#D4C3A8] leading-relaxed">
                              {bf.description}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1 pt-0.5">
                            <span className="text-[10.5px] font-mono-num text-[#9E8B70] mr-0.5">적 편성:</span>
                            {enemyRosterItems.map((enItem, idx) => (
                              <button
                                key={`${enItem.id}_${idx}`}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  inspectEnemy({
                                    enemyId: enItem.id,
                                    customName: enItem.name,
                                    customTitle: enItem.title,
                                    overridePortraitUrl: enItem.portraitUrl,
                                    troopClass: enItem.troopClass,
                                    element: enItem.element,
                                    isBoss: enItem.isBoss,
                                    bossMechanicId: enItem.bossMechanicId,
                                    level: recommendedLv + (enItem.isBoss ? (bf.isExtremeApex ? 6 : 2) : 0),
                                    difficulty: selectedDiff,
                                  });
                                }}
                                title={`${enItem.name} 상세정보 보기`}
                                className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold border transition-colors cursor-pointer ${
                                  enItem.isBoss
                                    ? 'bg-[#351713] border-[#D4755E]/70 text-[#FFC6B8] hover:border-[#FFA996]'
                                    : 'bg-[#1D150F] border-[#5E4933]/70 text-[#E6D6BC] hover:border-[#D4A853]'
                                }`}
                              >
                                {enItem.isBoss ? `★${enItem.name}` : enItem.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            inspectBattlefield(bf.id, selectedDiff);
                          }}
                          title="클릭하여 전장 버프 및 지형 상세 보기"
                          className="rounded-lg bg-[#231912] hover:bg-[#2C1F16] border border-[#8A6736]/60 hover:border-[#D4A853]/80 px-2.5 py-2 space-y-0.5 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#F5D689]">
                            <span className="truncate">전장 버프 · {buff.name}</span>
                            <span className="text-[11px] font-mono-num text-[#7DD3FC] shrink-0">
                              {bf.weather}
                            </span>
                          </div>
                          <p className="text-xs text-[#E6DAC5] leading-snug">{buff.summary}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            data-testid={`claim-bf-first-${bf.id}`}
                            disabled={!mastery.canClaimFirst || !onClaimBattlefieldMilestone}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!onClaimBattlefieldMilestone) return;
                              const res = onClaimBattlefieldMilestone(bf.id, 'FIRST');
                              setFeedback(res.message);
                            }}
                            className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-bold whitespace-nowrap truncate ${
                              mastery.firstClaimed
                                ? 'bg-[#16271D] border-[#426D52] text-[#86EFAC] cursor-default'
                                : mastery.canClaimFirst
                                ? 'bg-gradient-to-b from-[#3E8F64] to-[#21593A] border-[#7CE2AC] text-white cursor-pointer shadow'
                                : 'bg-[#130E0A] border-[#382B1E] text-[#7D6C58] cursor-not-allowed'
                            }`}
                          >
                            {mastery.firstClaimed
                              ? '초회 돌파 완료'
                              : mastery.canClaimFirst
                              ? `초회 포상 (+${mastery.firstReward.tokens}증표)`
                              : `초회 목표 (0/1승)`}
                          </button>
                          <button
                            type="button"
                            data-testid={`claim-bf-master-${bf.id}`}
                            disabled={!mastery.canClaimMaster || !onClaimBattlefieldMilestone}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!onClaimBattlefieldMilestone) return;
                              const res = onClaimBattlefieldMilestone(bf.id, 'MASTER');
                              setFeedback(res.message);
                            }}
                            className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-bold whitespace-nowrap truncate ${
                              mastery.masterClaimed
                                ? 'bg-[#261D10] border-[#967335] text-[#FDE68A] cursor-default'
                                : mastery.canClaimMaster
                                ? 'bg-gradient-to-b from-[#D4A853] to-[#9B6F22] border-[#FFE5A8] text-[#181007] cursor-pointer shadow'
                                : 'bg-[#130E0A] border-[#382B1E] text-[#7D6C58] cursor-not-allowed'
                            }`}
                          >
                            {mastery.masterClaimed
                              ? '10회 제패 완료'
                              : mastery.canClaimMaster
                              ? `10회 제패 (+${mastery.masterReward.tokens}증표·보주)`
                              : `10회 제패 (${Math.min(10, mastery.clears)}/10)`}
                          </button>
                        </div>

                        {diffOptions.length > 1 && (
                          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                            <span className="text-[11px] font-semibold text-[#A8967B] whitespace-nowrap shrink-0 mr-0.5">
                              도전 난이도:
                            </span>
                            {diffOptions.map((d) => {
                              const activeD = selectedDiff === d;
                              const label =
                                d === bf.difficulty
                                  ? `기본 ${d}`
                                  : d === 15
                                  ? '절대극한Ⅴ'
                                  : d === 14
                                  ? '초월Ⅳ'
                                  : `신화${['Ⅰ', 'Ⅱ', 'Ⅲ'][d - 11]}`;
                              return (
                                <button
                                  key={d}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBattlefieldId(bf.id);
                                    setBfDiffOverride((prev) => ({ ...prev, [bf.id]: d }));
                                  }}
                                  className={`px-2.5 py-1 min-h-[30px] rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                                    activeD
                                      ? 'bg-[#A83A20] border border-[#FF9E87] text-white'
                                      : 'bg-[#120D0A] border border-[#493725] text-[#C8B59B] hover:text-white'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            data-testid={`launch-tb-${bf.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBattlefieldId(bf.id);
                              onLaunchTrainingBattle(bf.id, selectedDiff);
                            }}
                            className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 active:scale-[0.99] text-[#1A1108] text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer shadow"
                          >
                            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                            <span className="font-mono-num tabular-nums truncate">
                              출정 ({estGold.toLocaleString()}은 · 증표 +{estTokens})
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {subTab === 'WARLORD_GAUNTLET' && (
          <div data-testid="scenario-warlord-gauntlet-panel">
            <WarlordGauntletPanel
              avgPartyLv={partyAvgLv}
              onStartBattle={(m) => onLaunchWorldBossMission?.(m)}
              onClaimGrandReward={(camp) => onClaimGauntletReward?.(camp)}
            />
          </div>
        )}

        {subTab === 'WORLD_BOSS' && (
          <div data-testid="scenario-world-boss-panel">
            <WorldBossPanel
              save={saveSnapshot}
              compact={compact}
              onStartBattle={(m) => onLaunchWorldBossMission?.(m)}
              onClaimMilestone={(msId) =>
                onClaimWorldBossMilestone
                  ? onClaimWorldBossMilestone(msId)
                  : '토벌전 보상 핸들러가 연결되지 않았습니다.'
              }
            />
          </div>
        )}

        {subTab === 'DUEL' && (
          <div data-testid="scenario-duel-panel">
            <DuelArenaPanel
              save={saveSnapshot}
              compact={compact}
              onRecordDuelResult={(payload) => onRecordDuelResult?.(payload)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
