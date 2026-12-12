import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Download,
  FileUp,
  History,
  Shield,
  Swords,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import {
  BACKDROP_DUEL_ARENA,
  ELEMENT_INFO,
  HERO_TEMPLATES,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
} from '../data/gameData';
import { WAR_ARTS } from '../data/warArts';
import { COMMAND_SEALS } from '../data/commandSeals';
import { MAX_TOWER_FLOORS } from '../data/progressionData';
import { ElementType, GameSaveState, TroopFamily, WarChronicleCategory } from '../types/game';
import {
  evaluateLegionResonance,
  getCommandSealState,
  getHeroActiveTroopClass,
  getHeroAssignedCommandSeal,
  getHeroAssignedSpecialRegiment,
  getHeroAssignedStrategicFlag,
  getHeroAssignedWarArt,
  getPromotionLabel,
  getWarArtState,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import { calculateHeroCombatPower } from '../utils/progressionLogic';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait } from './HeroPortrait';
import { SmartImg } from './SmartImg';

interface WarLedgerModalProps {
  save: GameSaveState;
  compact?: boolean;
  onImportSaveJson: (rawJson: string) => { ok: boolean; message: string };
  onClose: () => void;
}

const DIFF_LABEL: Record<number, string> = {
  1: '초급',
  2: '중급',
  3: '고급',
  4: '패왕',
  5: '폐업',
  6: '악몽Ⅰ',
  7: '악몽Ⅱ',
  8: '악몽Ⅲ',
  9: '악몽Ⅳ',
  10: '악몽Ⅴ',
};

export const WarLedgerModal: React.FC<WarLedgerModalProps> = ({
  save,
  compact = false,
  onImportSaveJson,
  onClose,
}) => {
  const { inspectHero } = useDetailInspect();
  const [tab, setTab] = useState<'LEDGER' | 'CHRONICLE' | 'BACKUP'>('LEDGER');
  const [chronicleFilter, setChronicleFilter] = useState<'ALL' | 'BATTLE' | 'GROWTH' | 'GOV'>('ALL');
  const [importText, setImportText] = useState('');
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const heroRankings = useMemo(() => {
    const deployedSet = new Set(save.deployedIds ?? []);
    return Object.values(save.roster)
      .map((hero) => {
        const tpl = HERO_TEMPLATES[hero.id];
        const clsId = getHeroActiveTroopClass(hero, save.inventory);
        const cls = TROOP_CLASSES[clsId];
        const slot = save.formationSlots.find((s) => s.heroId === hero.id);
        const power = calculateHeroCombatPower(hero, save, slot?.row ?? 'FRONT');
        return {
          hero,
          tpl,
          clsName: cls?.name ?? hero.troopClass,
          power,
          deployed: deployedSet.has(hero.id),
        };
      })
      .sort((a, b) => b.hero.kills - a.hero.kills || b.power - a.power);
  }, [save]);

  const deployedTotalPower = useMemo(
    () => heroRankings.filter((r) => r.deployed).reduce((sum, r) => sum + r.power, 0),
    [heroRankings]
  );

  const totalBattles = Math.max(
    save.totalBattles ?? 0,
    (save.battleHistory ?? []).length
  );
  const totalVictories = Math.max(
    save.totalVictories ?? 0,
    (save.battleHistory ?? []).filter((b) => b.victory).length
  );
  const totalKills = Math.max(
    save.totalKills ?? 0,
    heroRankings.reduce((sum, r) => sum + r.hero.kills, 0)
  );
  const winRate = totalBattles > 0 ? Math.round((totalVictories / totalBattles) * 100) : 0;
  const highestDiff = save.highestDifficultyCleared ?? 0;
  const highestTower = save.highestTowerFloor ?? 0;
  const history = save.battleHistory ?? [];

  const corpsAnalytics = useMemo(() => {
    const familyCounts: Record<TroopFamily, number> = {
      GUARDIAN: 0,
      SPEAR: 0,
      CAVALRY: 0,
      ARCHER: 0,
      STRATEGIST: 0,
    };
    const elementCounts: Record<ElementType, number> = {
      FIRE: 0,
      WATER: 0,
      WOOD: 0,
      EARTH: 0,
      METAL: 0,
    };
    for (const hero of Object.values(save.roster)) {
      const clsId = getHeroActiveTroopClass(hero, save.inventory);
      const fam = TROOP_CLASSES[clsId]?.family;
      if (fam) familyCounts[fam] += 1;
      const el = HERO_TEMPLATES[hero.id]?.element;
      if (el) elementCounts[el] += 1;
    }
    const wins = history.filter((h) => h.victory);
    const avgWinTurns =
      wins.length > 0
        ? (wins.reduce((acc, h) => acc + h.turnsTaken, 0) / wins.length).toFixed(1)
        : '-';
    const mvpTallies: Record<string, number> = {};
    for (const h of history) {
      if (h.mvpHeroId) {
        mvpTallies[h.mvpHeroId] = (mvpTallies[h.mvpHeroId] ?? 0) + 1;
      }
    }
    const topMvpEntry = Object.entries(mvpTallies).sort((a, b) => b[1] - a[1])[0];
    const topMvpName = topMvpEntry ? HERO_TEMPLATES[topMvpEntry[0]]?.name ?? topMvpEntry[0] : null;
    const unlockedWarArts = WAR_ARTS.filter((a) => getWarArtState(a.id, save.warArts).unlocked).length;
    const unlockedCommandSeals = COMMAND_SEALS.filter(
      (s) => getCommandSealState(s.id, save.commandSeals).unlocked
    ).length;
    let resonanceActiveHeroes = 0;
    let fullFourRelicHeroes = 0;
    for (const hero of Object.values(save.roster)) {
      const res = evaluateLegionResonance({
        heroId: hero.id,
        specialRegiments: save.specialRegiments,
        strategicFlags: save.strategicFlags,
        warArts: save.warArts,
        commandSeals: save.commandSeals,
      });
      if (res.equippedCount >= 2) resonanceActiveHeroes += 1;
      if (res.equippedCount >= 4) fullFourRelicHeroes += 1;
    }
    return {
      familyCounts,
      elementCounts,
      avgWinTurns,
      topMvpName,
      topMvpCount: topMvpEntry?.[1] ?? 0,
      unlockedWarArts,
      unlockedCommandSeals,
      resonanceActiveHeroes,
      fullFourRelicHeroes,
    };
  }, [save.roster, save.inventory, save.specialRegiments, save.strategicFlags, save.warArts, save.commandSeals, history]);

  const handleCopySave = async () => {
    try {
      const json = JSON.stringify(save);
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setFeedback({ ok: true, text: '현재 세이브 데이터를 클립보드에 복사했습니다.' });
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => {
        copiedTimerRef.current = null;
        setCopied(false);
      }, 2200);
    } catch {
      setFeedback({ ok: false, text: '클립보드 복사에 실패했습니다. 파일 다운로드를 이용하세요.' });
    }
  };

  const handleDownloadSave = () => {
    const json = JSON.stringify(save, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gunwoongjeon_day${save.day}_save.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ ok: true, text: `gunwoongjeon_day${save.day}_save.json 백업 파일을 저장했습니다.` });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setImportText(text);
      const res = onImportSaveJson(text);
      setFeedback({ ok: res.ok, text: res.message });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleApplyImportText = () => {
    const res = onImportSaveJson(importText);
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 ${
        compact ? 'p-1.5' : 'p-3 @xl:p-4'
      }`}
    >
      <div
        data-testid="war-ledger-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-xl bg-[#18130E] border-2 border-[#8D6C3E] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="relative overflow-hidden shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-[#4C3926] bg-[#1D140D]">
          <SmartImg
            src={BACKDROP_DUEL_ARENA}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A120B]/92 via-[#241A12]/80 to-[#1A120B]/92" />
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#140F0A]/90 border-2 border-[#D4A853]/80 flex items-center justify-center font-display text-base font-black text-[#F5D689] shadow shrink-0">
              戰
            </div>
            <div className="min-w-0">
              <h2 className="text-base @xl:text-lg font-bold text-[#F8EBD2] flex items-center gap-2 truncate">
                <Trophy className="w-4 h-4 text-[#F2C15A] shrink-0" />
                <span>군부 전적실 · 장수 공훈 · 세이브 관리</span>
              </h2>
              <p className="text-xs text-[#BDA98B] mt-0.5 truncate">
                출정 전력 평가, 일등공신 랭킹 및 JSON 백업/복원을 관리합니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="relative z-10 p-1.5 rounded-lg text-[#B7A68F] hover:text-white hover:bg-[#2A2017] cursor-pointer shrink-0"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub Tabs */}
        <div className="shrink-0 flex items-center gap-2 px-4 py-2 border-b border-[#34271B] bg-[#130F0B] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setTab('LEDGER')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'LEDGER'
                ? 'bg-[#2C2014] border-[#D4A853] text-[#FFF2D6]'
                : 'bg-[#17130F] border-[#3B2E20] text-[#9F9280] hover:text-[#EAE0D0]'
            }`}
          >
            <History className="w-3.5 h-3.5 text-[#D4A853]" />
            <span>군단 전적 · 공훈</span>
          </button>
          <button
            type="button"
            data-testid="war-ledger-chronicle-tab"
            onClick={() => setTab('CHRONICLE')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'CHRONICLE'
                ? 'bg-[#2C2014] border-[#D4A853] text-[#FFF2D6]'
                : 'bg-[#17130F] border-[#3B2E20] text-[#9F9280] hover:text-[#EAE0D0]'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-[#F5B041]" />
            <span>천하 연대기 ({(save.warChronicle ?? []).length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('BACKUP')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'BACKUP'
                ? 'bg-[#2C2014] border-[#D4A853] text-[#FFF2D6]'
                : 'bg-[#17130F] border-[#3B2E20] text-[#9F9280] hover:text-[#EAE0D0]'
            }`}
          >
            <Download className="w-3.5 h-3.5 text-[#5ED098]" />
            <span>세이브 백업 · 복원</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-4">
          {tab === 'LEDGER' && (
            <>
              {/* Top KPI Summary Grid */}
              <div className="grid grid-cols-2 @xl:grid-cols-4 gap-2.5">
                <div className="rounded-xl border border-[#7E5D36] bg-gradient-to-b from-[#231911] to-[#140F0B] p-3 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#B7A68F]">출정 편성 전투력</div>
                    <div className="text-lg font-bold font-mono-num text-[#F2C15A] mt-0.5">
                      {deployedTotalPower.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-[#8F806C] mt-0.5">
                      편성 {save.formationSlots.length}/20명 · 보유 {heroRankings.length}명
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#140F0A] border border-[#D4A853]/60 flex items-center justify-center font-display text-xs font-black text-[#F2C15A] shrink-0">
                    力
                  </div>
                </div>

                <div className="rounded-xl border border-[#3F7A5B] bg-gradient-to-b from-[#17251C] to-[#121611] p-3 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#B7A68F]">전투 승전 기록</div>
                    <div className="text-lg font-bold font-mono-num text-[#5ED098] mt-0.5">
                      {totalVictories}승 / {totalBattles}전
                    </div>
                    <div className="text-[11px] font-mono-num text-[#8F806C] mt-0.5">
                      승률 {winRate}% · 누적 {totalKills.toLocaleString()}격파
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#111A14] border border-[#5ED098]/60 flex items-center justify-center font-display text-xs font-black text-[#5ED098] shrink-0">
                    勝
                  </div>
                </div>

                <div className="rounded-xl border border-[#3B5F86] bg-gradient-to-b from-[#16202B] to-[#11151B] p-3 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#B7A68F]">천하비무탑 최고</div>
                    <div className="text-lg font-bold font-mono-num text-[#6BB5F5] mt-0.5">
                      {highestTower}층 / {MAX_TOWER_FLOORS}층
                    </div>
                    <div className="text-[11px] text-[#8F806C] mt-0.5">
                      {highestTower >= MAX_TOWER_FLOORS ? '정상 제패 완료' : '단계별 시련 도전'}
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#11161E] border border-[#6BB5F5]/60 flex items-center justify-center font-display text-xs font-black text-[#6BB5F5] shrink-0">
                    塔
                  </div>
                </div>

                <div className="rounded-xl border border-[#7D3A46] bg-gradient-to-b from-[#291619] to-[#160F10] p-3 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#B7A68F]">정복 최고 난이도</div>
                    <div className="text-lg font-bold font-mono-num text-[#FB7185] mt-0.5">
                      {highestDiff > 0 ? DIFF_LABEL[highestDiff] ?? `${highestDiff}단계` : '미정복'}
                    </div>
                    <div className="text-[11px] text-[#8F806C] mt-0.5">
                      위명 {save.fame.toLocaleString()} · 제 {save.day}일차
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#1D1113] border border-[#FB7185]/60 flex items-center justify-center font-display text-xs font-black text-[#FB7185] shrink-0">
                    霸
                  </div>
                </div>
              </div>

              {/* Corps Troop, Element & Operational Analytics */}
              <div className="rounded-xl border border-[#473625] bg-[#130F0B] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#F5E6C8]">군단 전력 · 병종 · 오행 구성 통계</span>
                  <span className="font-mono-num text-[11px] text-[#CBB897]">
                    평균 승전 턴 <strong className="text-[#5ED098]">{corpsAnalytics.avgWinTurns}턴</strong>
                    {corpsAnalytics.topMvpName ? (
                      <>
                        {' '}· 최다 수훈 <strong className="text-[#F5D689]">{corpsAnalytics.topMvpName}({corpsAnalytics.topMvpCount}회)</strong>
                      </>
                    ) : null}
                  </span>
                </div>
                <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#9E8E78] mr-1">병종:</span>
                    {(Object.keys(corpsAnalytics.familyCounts) as TroopFamily[]).map((fam) => (
                      <span
                        key={fam}
                        className="px-2 py-0.5 rounded bg-[#1B1610] border border-[#3B2E20] font-mono-num text-[#EDE0C9]"
                      >
                        {TROOP_FAMILY_NAMES[fam]} <strong>{corpsAnalytics.familyCounts[fam]}</strong>
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#9E8E78] mr-1">오행:</span>
                    {(Object.keys(corpsAnalytics.elementCounts) as ElementType[]).map((el) => (
                      <span
                        key={el}
                        className="px-2 py-0.5 rounded bg-[#1B1610] border border-[#3B2E20] font-mono-num"
                        style={{ color: ELEMENT_INFO[el].color }}
                      >
                        {ELEMENT_INFO[el].hanja} <strong>{corpsAnalytics.elementCounts[el]}</strong>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#2E2318] text-[11px] font-mono-num text-[#CBB897]">
                  <span>
                    전술 서책 해금{' '}
                    <strong className="text-[#6AD19E] tabular-nums">
                      {corpsAnalytics.unlockedWarArts}/{WAR_ARTS.length}
                    </strong>
                  </span>
                  <span>·</span>
                  <span>
                    군령 도작 해금{' '}
                    <strong className="text-[#F5D689] tabular-nums">
                      {corpsAnalytics.unlockedCommandSeals}/{COMMAND_SEALS.length}
                    </strong>
                  </span>
                  <span>·</span>
                  <span>
                    사대신기 공명 발동{' '}
                    <strong className="text-[#7CE4AF] tabular-nums">
                      {corpsAnalytics.resonanceActiveHeroes}명
                    </strong>
                    {corpsAnalytics.fullFourRelicHeroes > 0
                      ? ` (4세트 완성 ${corpsAnalytics.fullFourRelicHeroes}명)`
                      : ''}
                  </span>
                </div>
              </div>

              {/* MVP Generals & Recent Battles */}
              <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#473625] bg-[#130F0B] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F5E6C8] flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-[#F2C15A]" />
                      <span>아군 일등공신 랭킹</span>
                    </h3>
                    <span className="text-[11px] text-[#9E8E78]">누적 격파·전투력 기준</span>
                  </div>
                  {heroRankings.length === 0 ? (
                    <div className="text-xs text-[#8F806C] py-6 text-center">
                      등용된 장수가 없습니다.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                      {heroRankings.slice(0, 12).map((row, idx) => (
                        <div
                          key={row.hero.id}
                          onClick={() => inspectHero(row.hero.id)}
                          title={`${row.tpl.name} 상세정보 보기`}
                          className="flex items-center justify-between gap-2 p-2 rounded-lg border border-[#32261A] hover:border-[#D4A853] bg-[#18130E] cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-5 text-center text-xs font-mono-num font-bold shrink-0 ${
                                idx === 0
                                  ? 'text-[#F2C15A]'
                                  : idx === 1
                                  ? 'text-[#D6DCE5]'
                                  : idx === 2
                                  ? 'text-[#CD8C52]'
                                  : 'text-[#8F806C]'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <HeroPortrait
                              src={resolveHeroPortraitUrl(row.hero, {
                                inventory: save.inventory,
                                specialRegiments: save.specialRegiments,
                                fallbackUrl: row.tpl.portraitUrl,
                              })}
                              name={row.tpl.name}
                              element={row.tpl.element}
                              promotionTier={row.hero.promotionTier}
                              gongsunMasterRank={row.hero.gongsunMasterRank}
                              size="xs"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#FAF0DC] truncate">
                                {row.tpl.name}{' '}
                                <span className="text-[10.5px] font-normal text-[#C8B89A]">
                                  · {getPromotionLabel(row.hero.promotionTier ?? 0)}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#9E8E78] truncate">
                                {row.clsName} · 전투력{' '}
                                <span className="font-mono-num text-[#DFCAA2]">
                                  {row.power.toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right font-mono-num shrink-0">
                            <div className="text-xs font-bold text-[#5ED098]">
                              {row.hero.kills}격파
                            </div>
                            <div className="text-[10.5px] text-[#9E8E78]">
                              {row.hero.battlesWon}승
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Battles */}
                <div className="rounded-xl border border-[#473625] bg-[#130F0B] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F5E6C8] flex items-center gap-1.5">
                      <Swords className="w-4 h-4 text-[#E05A47]" />
                      <span>최근 전장 출정 기록</span>
                    </h3>
                    <span className="text-[11px] font-mono-num text-[#9E8E78]">
                      최근 {history.length}건
                    </span>
                  </div>
                  {history.length === 0 ? (
                    <div className="text-xs text-[#8F806C] py-6 text-center">
                      아직 출정 전투 기록이 없습니다. 전장에 나서 첫 승리를 거두세요!
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                      {history.map((rec) => {
                        const mvpName = rec.mvpHeroId
                          ? HERO_TEMPLATES[rec.mvpHeroId]?.name
                          : null;
                        return (
                          <div
                            key={rec.id}
                            className="p-2 rounded-lg border border-[#32261A] bg-[#18130E] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-xs">
                                <span
                                  className={`font-bold shrink-0 ${
                                    rec.victory ? 'text-[#5ED098]' : 'text-[#F06A59]'
                                  }`}
                                >
                                  {rec.victory ? '승전' : '철수'}
                                </span>
                                <span className="font-bold text-[#FAF0DC] truncate">
                                  {rec.missionTitle}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#9E8E78] truncate mt-0.5">
                                제 {rec.day}일 · {DIFF_LABEL[rec.difficulty] ?? `${rec.difficulty}단계`} ·{' '}
                                {rec.turnsTaken}턴
                                {mvpName && rec.mvpHeroId ? (
                                  <>
                                    {' '}·{' '}
                                    <button
                                      type="button"
                                      onClick={() => inspectHero(rec.mvpHeroId!)}
                                      className="text-[#F5D689] hover:underline cursor-pointer"
                                    >
                                      수훈 {mvpName}({rec.mvpKills}격파)
                                    </button>
                                  </>
                                ) : null}
                              </div>
                            </div>
                            <div className="text-xs font-mono-num font-semibold text-[#D4A853] shrink-0">
                              +{rec.goldEarned}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {tab === 'BACKUP' && (
            <div className="space-y-4">
              {feedback && (
                <div
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold ${
                    feedback.ok
                      ? 'border-[#4CA97E]/70 bg-[#15281F] text-[#89E8BA]'
                      : 'border-[#E05A47]/70 bg-[#2C1513] text-[#FFB2A8]'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="rounded-xl border border-[#473625] bg-[#14100C] p-4 space-y-3">
                <h3 className="text-sm font-bold text-[#F5E6C8] flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#5ED098]" />
                  <span>현재 진행 데이터 백업 (내보내기)</span>
                </h3>
                <p className="text-xs text-[#B7A68F]">
                  브라우저 저장소 초기화에 대비해 세이브 데이터를 JSON 파일로 보관하거나 코드로 복사할 수 있습니다.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadSave}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-xs font-bold text-[#17110A] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>JSON 백업 파일 저장</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySave}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#6E5333] bg-[#241B13] hover:bg-[#33261B] text-xs font-bold text-[#F3DFB1] cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[#5ED098]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#D4A853]" />
                    )}
                    <span>{copied ? '복사 완료' : '세이브 코드 복사'}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#473625] bg-[#14100C] p-4 space-y-3">
                <h3 className="text-sm font-bold text-[#F5E6C8] flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#6BB5F5]" />
                  <span>세이브 데이터 불러오기 (복원)</span>
                </h3>
                <p className="text-xs text-[#B7A68F]">
                  저장해 둔 JSON 백업 파일을 선택하거나 세이브 코드를 아래 입력창에 붙여넣어 복원합니다.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#4F94D4]/70 bg-[#152436] hover:bg-[#1D3149] text-xs font-bold text-[#B9DDFF] cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    <span>백업 JSON 파일 선택</span>
                  </button>
                </div>
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  rows={4}
                  placeholder="여기에 백업한 세이브 JSON 코드를 붙여넣으세요..."
                  className="w-full rounded-lg bg-[#0E0B08] border border-[#3B2E20] p-2.5 text-xs font-mono text-[#E8DEC9] placeholder:text-[#6E604F] focus:outline-none focus:border-[#D4A853]"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!importText.trim()}
                    onClick={handleApplyImportText}
                    className="px-4 py-2 rounded-lg bg-[#2E8B6E] hover:bg-[#38A381] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-white cursor-pointer"
                  >
                    세이브 데이터 복원 적용
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'CHRONICLE' && (() => {
            const entries = save.warChronicle ?? [];
            const filtered = entries.filter((entry) => {
              if (chronicleFilter === 'ALL') return true;
              if (chronicleFilter === 'BATTLE') {
                return entry.category === 'CONQUEST' || entry.category === 'TOWER' || entry.category === 'BOSS';
              }
              if (chronicleFilter === 'GROWTH') {
                return entry.category === 'RECRUIT' || entry.category === 'PROMOTE';
              }
              return entry.category === 'GOVERNANCE' || entry.category === 'DIPLOMACY' || entry.category === 'MILESTONE';
            });
            const CAT_COLOR: Record<WarChronicleCategory, string> = {
              RECRUIT: '#5ED098',
              PROMOTE: '#BA85E8',
              CONQUEST: '#E05A47',
              TOWER: '#6BB5F5',
              BOSS: '#F59E0B',
              GOVERNANCE: '#E5BC66',
              DIPLOMACY: '#48C4E8',
              MILESTONE: '#F5D689',
            };
            return (
              <div className="space-y-3" data-testid="war-chronicle-panel">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#F5E6C8]">
                      천하 전쟁 연대기 ({entries.length}편)
                    </h3>
                    <p className="text-[11px] text-[#B7A68F]">
                      거병부터 무장 등용, 삼공 취임, 주현 평정과 비무탑 정복까지 대업의 발자취가 자동 기록됩니다.
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'ALL', label: '전체' },
                        { id: 'BATTLE', label: '전투·정벌' },
                        { id: 'GROWTH', label: '등용·승급' },
                        { id: 'GOV', label: '치소·외교' },
                      ] as const
                    ).map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => setChronicleFilter(btn.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold border cursor-pointer ${
                          chronicleFilter === btn.id
                            ? 'bg-[#36281A] border-[#D4A853] text-[#FFF3D1]'
                            : 'bg-[#14100C] border-[#382B1E] text-[#9E8E78] hover:text-[#EAE0D0]'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filtered.length === 0 ? (
                  <div className="rounded-xl border border-[#3B2E20] bg-[#14100C] p-6 text-center text-xs text-[#9E8E78]">
                    해당 분류에 기록된 연대기 사초가 아직 없습니다.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filtered.map((entry) => {
                      const cColor = CAT_COLOR[entry.category] ?? '#D4A853';
                      return (
                        <div
                          key={entry.id}
                          className="rounded-lg border border-[#3E2F20] bg-[#14100C] px-3.5 py-2.5 flex flex-col @md:flex-row @md:items-center justify-between gap-2"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#221911] border border-[#5B452C] text-[#F5D689]">
                                제 {entry.day}일
                              </span>
                              {entry.eraBadge && (
                                <span
                                  className="text-[10px] font-bold px-1.5 py-0.5 rounded border"
                                  style={{
                                    borderColor: `${cColor}88`,
                                    color: cColor,
                                    backgroundColor: `${cColor}18`,
                                  }}
                                >
                                  {entry.eraBadge}
                                </span>
                              )}
                              <span className="text-xs font-extrabold text-[#FAF0DC]">
                                {entry.title}
                              </span>
                            </div>
                            <p className="text-[11.5px] text-[#C5B49C] leading-snug">
                              {entry.detail}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
