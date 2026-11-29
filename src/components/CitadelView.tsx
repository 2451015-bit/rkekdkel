import React, { useEffect, useState } from 'react';
import {
  Trees,
  Pickaxe,
  Mountain,
  Hammer,
  BookOpen,
  Castle,
  ArrowUpRight,
  PackageCheck,
  Clock,
  SunMedium,
  ScrollText,
  Flame,
  Swords,
  Sparkles,
} from 'lucide-react';
import { BACKDROP_CITADEL, CASTLE_BUILDINGS, CITADEL_EDICTS, HERO_TEMPLATES, MILITARY_BOOK_DROPS } from '../data/gameData';
import {
  BuildingId,
  CitadelEdictId,
  HeroInstance,
  HorseInstance,
  HorseItemBag,
  MilitaryBookGrade,
} from '../types/game';
import {
  HORSE_GRADE_META,
  HORSE_SKILL_MAP,
  HORSE_SKILLS,
  MAX_HOOF_LEVEL,
  MAX_HORSE_LEVEL,
  getBuildingUpgradeCost,
  getCastleGlobalBuffs,
  getHeroHorseBonuses,
  getHorseRequiredExp,
} from '../utils/combatMath';

interface CitadelViewProps {
  day: number;
  canAdvanceDay: boolean;
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  buildings: Record<BuildingId, number>;
  heroCount: number;
  roster?: Record<string, HeroInstance>;
  horses?: HorseInstance[];
  horseItems?: HorseItemBag;
  accumulatedSupplyDays: number;
  lastSupplyClaimDate: string | null;
  droppedMilitaryBooks?: Record<MilitaryBookGrade, number>;
  activeCitadelEdicts?: CitadelEdictId[];
  onUpgradeBuilding: (id: BuildingId) => void;
  onCollectDailySupply: () => void;
  onAdvanceDay: () => void;
  onExchangeMaterial: (
    kind: 'CRAFT_STONE' | 'CRAFT_MANUAL' | 'SELL_BUNDLE' | 'CRAFT_BOOK_LOW' | 'CRAFT_SEALS'
  ) => void;
  onSynthesizeMilitaryBook?: (fromGrade: 'LOW' | 'MID' | 'HIGH') => void;
  onToggleCitadelEdict?: (edictId: CitadelEdictId) => void;
  onSummonHorse?: () => void;
  onFeedHorse?: (horseId: string) => void;
  onUpgradeHorseHoof?: (horseId: string) => void;
  onRetrainHorseSkills?: (horseId: string) => void;
  onAssignHorse?: (horseId: string, heroId: string | undefined) => void;
  compact?: boolean;
}

const BUILDING_ICONS: Record<BuildingId, React.ReactNode> = {
  lumber_mill: <Trees className="w-4 h-4 text-[#4CA97E]" />,
  iron_mine: <Pickaxe className="w-4 h-4 text-[#8DA2FB]" />,
  stone_quarry: <Mountain className="w-4 h-4 text-[#B88D5B]" />,
  imperial_forge: <Hammer className="w-4 h-4 text-[#E05A47]" />,
  war_academy: <BookOpen className="w-4 h-4 text-[#4F94D4]" />,
  grand_citadel: <Castle className="w-4 h-4 text-[#D4A853]" />,
  book_hall: <ScrollText className="w-4 h-4 text-[#BA85E8]" />,
  war_shrine: <Flame className="w-4 h-4 text-[#F59E0B]" />,
};

function formatJianAnLabel(day: number): string {
  const safeDay = Math.max(1, day);
  const year = Math.floor((safeDay - 1) / 48) + 1;
  const seasonIdx = Math.floor(((safeDay - 1) % 48) / 12);
  const seasons = ['춘(春)', '하(夏)', '추(秋)', '동(冬)'];
  const month = (Math.floor((safeDay - 1) / 4) % 12) + 1;
  return `건안 ${year}년 ${month}월 ${seasons[seasonIdx]}`;
}

function getTimeUntilMidnightText(): string {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export const CitadelView: React.FC<CitadelViewProps> = ({
  day,
  canAdvanceDay,
  gold,
  wood,
  iron,
  stone,
  buildings,
  heroCount,
  roster = {},
  horses = [],
  horseItems = { feed: 0, hoof: 0, summonTicket: 0, retrainScroll: 0 },
  accumulatedSupplyDays,
  lastSupplyClaimDate,
  droppedMilitaryBooks = { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 },
  activeCitadelEdicts = [],
  onUpgradeBuilding,
  onCollectDailySupply,
  onAdvanceDay,
  onExchangeMaterial,
  onSynthesizeMilitaryBook,
  onToggleCitadelEdict,
  onSummonHorse,
  onFeedHorse,
  onUpgradeHorseHoof,
  onRetrainHorseSkills,
  onAssignHorse,
  compact = false,
}) => {
  const [countdown, setCountdown] = useState(getTimeUntilMidnightText);
  const [showHorseSkillCatalog, setShowHorseSkillCatalog] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getTimeUntilMidnightText());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const heroList = Object.values(roster).sort((a, b) => b.level - a.level);

  const buffs = getCastleGlobalBuffs(buildings);
  const supplyBuildings = Object.values(CASTLE_BUILDINGS).filter((b) => b.category === 'SUPPLY');
  const militaryBuildings = Object.values(CASTLE_BUILDINGS).filter((b) => b.category === 'MILITARY');

  const canClaimSupply = accumulatedSupplyDays > 0;
  const totalClaimWood = buffs.dailyWood * Math.max(1, accumulatedSupplyDays);
  const totalClaimIron = buffs.dailyIron * Math.max(1, accumulatedSupplyDays);
  const totalClaimStone = buffs.dailyStone * Math.max(1, accumulatedSupplyDays);
  const totalClaimGold = buffs.dailyGold * Math.max(1, accumulatedSupplyDays);
  const totalClaimBooks = buffs.dailyBooks * Math.max(1, accumulatedSupplyDays);
  const totalClaimTickets = Math.max(1, accumulatedSupplyDays);

  const lowCount = droppedMilitaryBooks.LOW ?? 0;
  const midCount = droppedMilitaryBooks.MID ?? 0;
  const highCount = droppedMilitaryBooks.HIGH ?? 0;
  const legendCount = droppedMilitaryBooks.LEGEND ?? 0;

  const renderBuildingCard = (def: (typeof CASTLE_BUILDINGS)[BuildingId]) => {
    const lv = buildings[def.id] ?? 0;
    const isMax = lv >= def.maxLevel;
    const cost = getBuildingUpgradeCost(def.id, lv);
    const canAfford =
      !isMax &&
      gold >= cost.gold &&
      wood >= cost.wood &&
      iron >= cost.iron &&
      stone >= cost.stone;

    return (
      <div
        key={def.id}
        className={`flex flex-col justify-between rounded-xl bg-gradient-to-b from-[#1D1610] to-[#15110C] border border-[#493726] ${compact ? 'p-2.5' : 'p-3.5 @2xl:p-5'} hover:border-[#8C6D44] transition-colors`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#3A2C1E]">
            <div className="flex items-center gap-2 min-w-0">
              {BUILDING_ICONS[def.id]}
              <h3 className={`${compact ? 'text-sm' : 'text-base'} font-bold text-[#FAF0DC] truncate`}>{def.name}</h3>
            </div>
            <span className="text-xs font-mono-num font-semibold text-[#D4A853] shrink-0">
              Lv.{lv} / {def.maxLevel}
            </span>
          </div>

          <p className="text-xs text-[#9EA4B0] mt-3 leading-relaxed">{def.summary}</p>

          <div className="mt-3 pt-3 border-t border-[#222732] text-xs text-[#4CA97E] font-medium">
            {def.effectPerLevel}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#232833] space-y-3">
          {!isMax ? (
            <div className="grid grid-cols-4 gap-1.5 text-[11px] font-mono-num">
              <div className={gold >= cost.gold ? 'text-[#D4A853]' : 'text-[#E05A47]'}>
                은화 {cost.gold}
              </div>
              <div className={wood >= cost.wood ? 'text-[#4CA97E]' : 'text-[#E05A47]'}>
                목재 {cost.wood}
              </div>
              <div className={iron >= cost.iron ? 'text-[#93A8E8]' : 'text-[#E05A47]'}>
                철광 {cost.iron}
              </div>
              <div className={stone >= cost.stone ? 'text-[#C6A278]' : 'text-[#E05A47]'}>
                석재 {cost.stone}
              </div>
            </div>
          ) : (
            <div className="text-xs font-semibold text-[#D4A853]">최고 단계 증축 완료</div>
          )}

          <button
            disabled={!canAfford}
            onClick={() => onUpgradeBuilding(def.id)}
            className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
              isMax
                ? 'bg-[#20242C] text-[#D4A853] cursor-default'
                : canAfford
                ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                : 'bg-[#20252E] text-[#606877] cursor-not-allowed'
            }`}
          >
            {isMax ? (
              '증축 완료'
            ) : (
              <>
                <ArrowUpRight className="w-3.5 h-3.5" />
                {lv === 0 ? '건설하기' : `Lv.${lv + 1} 증축`}
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 @3xl:space-y-7">
      {/* Citadel Overview Hero Banner */}
      <div className="relative rounded-xl border-2 border-[#6B5133] overflow-hidden bg-[#17120D] shadow-xl">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-50 pointer-events-none"
          style={{ backgroundImage: `url(${BACKDROP_CITADEL})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#110D09]/95 via-[#140F0B]/84 to-[#120E0A]/65 pointer-events-none" />

        <div className={`relative z-10 ${compact ? 'p-3 gap-3' : 'p-4 @2xl:p-6 @4xl:p-7 gap-4 @2xl:gap-6'} flex flex-col @xl:flex-row @xl:items-center justify-between`}>
          <div className="space-y-1.5 @2xl:space-y-2 max-w-2xl">
            <div className="text-[11px] @2xl:text-xs text-[#D4A853] font-medium">
              {formatJianAnLabel(day)} · 제 {day}일차 군정 기록 · 휘하 장수 {heroCount}명 적용 중
            </div>
            <h1 className={`${compact ? 'text-base' : 'text-lg @2xl:text-2xl @4xl:text-3xl'} font-bold text-[#FAF0DC]`}>본영 성채 및 군령 병참</h1>
            <p className={`${compact ? 'text-[11px]' : 'text-xs @2xl:text-sm'} text-[#D1C2AA] leading-relaxed`}>
              전투를 한 번 끝낼 때마다 <strong className="text-[#FAF0DC]">「하루 보내기」</strong>로 일일 보급·등용패 +1·공훈인장 +2{buffs.dailyBooks > 0 ? `·초급 병서 +${buffs.dailyBooks}권` : ''}를 수령하고, 성채 내 <strong className="text-[#D4A853]">출정 군령</strong>과 <strong className="text-[#BA85E8]">병서 합성</strong>으로 악몽 전장에 대비할 수 있습니다.
            </p>
          </div>

          <div className="flex flex-col items-stretch @xl:items-end gap-2 shrink-0 w-full @xl:w-auto @xl:min-w-[260px] @2xl:min-w-[290px]">
            {/* Post-Battle Advance Day Button */}
            <button
              disabled={!canAdvanceDay}
              onClick={onAdvanceDay}
              className={`inline-flex items-center justify-center gap-2 ${compact ? 'px-3 py-2 text-xs' : 'px-5 py-3 text-sm'} rounded-lg font-bold transition-colors whitespace-nowrap ${
                canAdvanceDay
                  ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                  : 'bg-[#1D222B] text-[#6B7280] border border-[#2A303B] cursor-not-allowed'
              }`}
            >
              <SunMedium className="w-4 h-4" />
              {canAdvanceDay
                ? `하루 보내기 (제 ${day + 1}일차 · 공훈인장 +2)`
                : '하루 보내기 (전투 1회 완료 시 활성)'}
            </button>

            <div className="flex items-center justify-between @xl:justify-end gap-2 text-xs font-mono-num">
              {canClaimSupply ? (
                <span className="text-[#4CA97E] font-bold">
                  달력 보급 가능: {accumulatedSupplyDays}일분 축적됨
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[#9EA4B0]">
                  <Clock className="w-3.5 h-3.5 text-[#D4A853]" />
                  금일 달력 보급 완료 · 다음 갱신 <strong className="text-[#F3EFE8]">{countdown}</strong>
                </span>
              )}
            </div>

            <button
              disabled={!canClaimSupply}
              onClick={onCollectDailySupply}
              className={`inline-flex items-center justify-center gap-2 px-4 @2xl:px-5 py-2 @2xl:py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                canClaimSupply
                  ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                  : 'bg-[#222731] text-[#6B7280] cursor-not-allowed'
              }`}
            >
              <PackageCheck className="w-4 h-4" />
              {canClaimSupply
                ? `일일 달력 보급 수령 (${accumulatedSupplyDays}일치)`
                : '오늘 달력 보급 수령 완료'}
            </button>

            <div className="text-[11px] font-mono-num text-[#C6CBD4] text-left @xl:text-right space-y-0.5">
              <div>
                보급 기준: 목재 +{totalClaimWood} · 철광 +{totalClaimIron} · 석재 +{totalClaimStone} · 은화 +{totalClaimGold} · 등용패 +{totalClaimTickets}
                {totalClaimBooks > 0 ? ` · 초급병서 +${totalClaimBooks}` : ''}
              </div>
              {lastSupplyClaimDate && (
                <div className="text-[#8E96A4]">최근 달력 수령일: {lastSupplyClaimDate}</div>
              )}
            </div>
          </div>
        </div>

        {/* Global Hero Buff Summary Strip */}
        <div className="relative z-10 border-t border-[#2A303B]/90 bg-[#111419]/85 px-4 @2xl:px-6 py-2.5 @2xl:py-3.5 grid grid-cols-2 @lg:grid-cols-6 gap-3 @2xl:gap-4 text-xs font-mono-num">
          <div>
            <span className="text-[#8E96A4]">전군 무력 · 물리공격</span>
            <div className="text-sm font-bold text-[#F3EFE8] mt-0.5">
              +{buffs.str} / +{buffs.atkPct}%
            </div>
          </div>
          <div>
            <span className="text-[#8E96A4]">전군 지력 · 책략</span>
            <div className="text-sm font-bold text-[#F3EFE8] mt-0.5">
              +{buffs.int} / +{buffs.magPct}%
            </div>
          </div>
          <div>
            <span className="text-[#8E96A4]">전군 통솔 · 민첩</span>
            <div className="text-sm font-bold text-[#F3EFE8] mt-0.5">
              +{buffs.ldr} / +{buffs.agi}
            </div>
          </div>
          <div>
            <span className="text-[#8E96A4]">전군 병력 · 방어</span>
            <div className="text-sm font-bold text-[#F3EFE8] mt-0.5">
              +{buffs.hpFlat} / +{buffs.defPct}%
            </div>
          </div>
          <div>
            <span className="text-[#8E96A4]">치명 · 스킬위력</span>
            <div className="text-sm font-bold text-[#BA85E8] mt-0.5">
              +{buffs.critBonus}% / +{buffs.skillDmgPct}%
            </div>
          </div>
          <div>
            <span className="text-[#8E96A4]">최대 기력 · 전리품</span>
            <div className="text-sm font-bold text-[#D4A853] mt-0.5">
              +{buffs.spFlat} / +{buffs.lootBonusPct}%
            </div>
          </div>
        </div>
      </div>

      {/* Section 0: Citadel War Edicts (성채 출정 군령 — Max 2 active for next sortie) */}
      {onToggleCitadelEdict && (
        <section className={`rounded-xl bg-[#19140E] border-2 border-[#5D472B] ${compact ? 'p-2.5 space-y-2.5' : 'p-3.5 @2xl:p-5 space-y-3'}`}>
          <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2 pb-2.5 border-b border-[#3D2E1E]">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F5D689] flex items-center gap-2">
                <Swords className="w-4 h-4 text-[#D4A853]" />
                성채 출정 군령 (최대 2종 발동 · 다음 전투 1회 적용)
              </h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                폐업 및 악몽 Ⅰ~Ⅴ 정벌 전 본영에서 군령을 선포하면 참전 아군 전체에 강력한 전술 버프나 전리품 보너스가 부여됩니다.
              </p>
            </div>
            <span className="text-xs font-mono-num font-bold text-[#D4A853] shrink-0">
              발동 중: {activeCitadelEdicts.length} / 2
            </span>
          </div>

          <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-4 gap-3">
            {CITADEL_EDICTS.map((edict) => {
              const isActive = activeCitadelEdicts.includes(edict.id);
              const atCap = !isActive && activeCitadelEdicts.length >= 2;
              const canAfford = isActive || (!atCap && gold >= edict.goldCost);
              return (
                <div
                  key={edict.id}
                  className={`flex flex-col justify-between gap-3 p-3.5 rounded-lg border transition-colors ${
                    isActive
                      ? 'bg-[#261D12] border-[#D4A853]'
                      : 'bg-[#11141A] border-[#262C37]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#F3EFE8]">{edict.name}</span>
                      <span
                        className={`text-[10.5px] font-mono-num font-bold ${
                          isActive ? 'text-[#5ED098]' : 'text-[#D4A853]'
                        }`}
                      >
                        {isActive ? '발동 중' : `은화 ${edict.goldCost}`}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#9EA4B0] leading-relaxed">{edict.summary}</p>
                    <div className="text-[11px] font-semibold text-[#F2C15A] pt-0.5">{edict.effectLabel}</div>
                  </div>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onToggleCitadelEdict(edict.id)}
                    className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                      isActive
                        ? 'bg-[#362818] hover:bg-[#493620] text-[#F5D689] border border-[#D4A853]/70 cursor-pointer'
                        : canAfford
                        ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                        : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
                    }`}
                  >
                    {isActive ? '군령 해제' : atCap ? '군령 슬롯 가득참 (2/2)' : `군령 선포 (${edict.goldCost}은)`}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 0B: 성채 마구간 (Stable — 명마 관리, 먹이·말굽 강화, 10종 중 랜덤 4스킬, 1:1 장수 배속) */}
      <section
        data-testid="citadel-stable-section"
        className={`rounded-xl bg-[#19140E] border-2 border-[#6B5133] ${compact ? 'p-2.5 space-y-3' : 'p-3.5 @2xl:p-5 space-y-4'}`}
      >
        <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-3 pb-3 border-b border-[#3D2E1E]">
          <div>
            <h2 className="text-base @2xl:text-lg font-bold text-[#F5D689] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F5B041]" />
              성채 마구간 · 군마 육성 및 1:1 명마 배속
            </h2>
            <p className="text-xs text-[#9EA4B0] mt-0.5">
              기본 군마마다 삼국지 명마 스킬 10종 중 4종이 무작위로 부여됩니다. 상점에서 구매한 먹이·말굽(편자)·조교서를 사용해 장수를 보조하세요.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num">
            <span className="px-2.5 py-1 rounded bg-[#11141A] border border-[#2C3340] text-[#F5D689]">
              마패 <strong>{horseItems.summonTicket}</strong>
            </span>
            <span className="px-2.5 py-1 rounded bg-[#11141A] border border-[#2C3340] text-[#9EE0BC]">
              말 먹이 <strong>{horseItems.feed}</strong>
            </span>
            <span className="px-2.5 py-1 rounded bg-[#11141A] border border-[#2C3340] text-[#93C5FD]">
              강철 말굽 <strong>{horseItems.hoof}</strong>
            </span>
            <span className="px-2.5 py-1 rounded bg-[#11141A] border border-[#2C3340] text-[#D7B3FA]">
              조교서 <strong>{horseItems.retrainScroll}</strong>
            </span>

            {onSummonHorse && (
              <button
                type="button"
                data-testid="stable-summon-horse-btn"
                disabled={horseItems.summonTicket <= 0}
                onClick={onSummonHorse}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  horseItems.summonTicket > 0
                    ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                    : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
                }`}
              >
                군마 소환 ({horseItems.summonTicket}개)
              </button>
            )}

            <button
              type="button"
              data-testid="toggle-horse-skill-codex"
              onClick={() => setShowHorseSkillCatalog((v) => !v)}
              className="px-3 py-1.5 rounded-lg border border-[#5B4524] bg-[#221A10] hover:border-[#D4A853] text-xs font-semibold text-[#F5D689] cursor-pointer whitespace-nowrap"
            >
              {showHorseSkillCatalog ? '스킬 도감 닫기' : `명마 스킬 풀 (${HORSE_SKILLS.length}종)`}
            </button>
          </div>
        </div>

        {showHorseSkillCatalog && (
          <div
            data-testid="horse-skill-codex"
            className="rounded-lg border border-[#4D3B23] bg-[#120E09] p-3 space-y-2"
          >
            <div className="text-xs font-bold text-[#F5D689]">
              삼국지 명마 스킬 전체 풀 (총 {HORSE_SKILLS.length}종 · 말마다 4개 랜덤 부여)
            </div>
            <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-5 gap-2">
              {HORSE_SKILLS.map((sk) => (
                <div
                  key={sk.id}
                  className="p-2.5 rounded border border-[#342819] bg-[#18130D] space-y-1"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[#FAF0DC]">{sk.name}</span>
                    <span className="text-[10px] text-[#D4A853] font-mono-num">{sk.hanja}</span>
                  </div>
                  <div className="text-[10px] text-[#8FA2B8]">{sk.originHorse}</div>
                  <p className="text-[11px] text-[#87E6B0] leading-snug">{sk.summary}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {horses.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#4A3824] bg-[#130F0A] p-6 text-center text-xs text-[#A99B88]">
            아직 마구간에 보유한 군마가 없습니다. 상점에서 [군마 소환패 (마패)]를 구입해 군마를 소환하세요!
          </div>
        ) : (
          <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3.5">
            {horses.map((horse) => {
              const gradeMeta = HORSE_GRADE_META[horse.grade];
              const reqExp = getHorseRequiredExp(horse.level);
              const bonuses = getHeroHorseBonuses(horse);
              const assignedTpl = horse.assignedHeroId ? HERO_TEMPLATES[horse.assignedHeroId] : undefined;

              return (
                <div
                  key={horse.id}
                  data-testid={`stable-horse-card-${horse.id}`}
                  className="rounded-xl border border-[#4E3B25] bg-[#120E0A] p-3.5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-[#2E2418]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#FAF0DC]">{horse.name}</span>
                        <span
                          className="text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-[#1E170F] border border-[#5B4524]"
                          style={{ color: gradeMeta.color }}
                        >
                          {gradeMeta.label} · {horse.breedName}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono-num text-[#B7A489] mt-1 flex flex-wrap items-center gap-2.5">
                        <span>
                          레벨 <strong className="text-[#F5D689]">Lv.{horse.level}/{MAX_HORSE_LEVEL}</strong>
                        </span>
                        <span>
                          경험치{' '}
                          <strong>
                            {horse.level >= MAX_HORSE_LEVEL ? 'MAX' : `${horse.exp}/${reqExp}`}
                          </strong>
                        </span>
                        <span>
                          말굽(편자) <strong className="text-[#93C5FD]">+{horse.hoofLevel}/{MAX_HOOF_LEVEL}</strong>
                        </span>
                      </div>
                    </div>

                    {onAssignHorse && (
                      <div className="flex items-center gap-1.5">
                        <select
                          aria-label={`${horse.name} 장수 배속`}
                          value={horse.assignedHeroId ?? ''}
                          onChange={(e) => onAssignHorse(horse.id, e.target.value || undefined)}
                          className="px-2 py-1 rounded bg-[#1B150E] border border-[#5C4527] text-xs text-[#F3EFE8]"
                        >
                          <option value="">미배속 (기마 해제)</option>
                          {heroList.map((h) => {
                            const hTpl = HERO_TEMPLATES[h.id];
                            const otherHorse = horses.find(
                              (oh) => oh.id !== horse.id && oh.assignedHeroId === h.id
                            );
                            return (
                              <option key={h.id} value={h.id}>
                                {hTpl?.name ?? h.id} (Lv.{h.level})
                                {otherHorse ? ` · ${otherHorse.name} 교체` : ''}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Assigned & Aggregated Hero Bonus Summary */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono-num">
                    <span
                      className={`px-2 py-0.5 rounded border font-sans font-bold ${
                        assignedTpl
                          ? 'border-[#588F68] bg-[#132319] text-[#87E6B0]'
                          : 'border-[#3A2D1E] bg-[#18130D] text-[#9E8F78]'
                      }`}
                    >
                      {assignedTpl ? `기승 중: ${assignedTpl.name}` : '기승 장수 없음'}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#1B1610] text-[#F5C469]">
                      공 +{bonuses.atkPct}% · 방 +{bonuses.defPct}% · 체 +{bonuses.hpPct}%
                    </span>
                    {bonuses.evadeBonus > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-[#1B1610] text-[#93C5FD]">
                        회피 +{bonuses.evadeBonus}%
                      </span>
                    )}
                    {bonuses.moveBonus > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-[#1B1610] text-[#87E6B0]">
                        이동 +{bonuses.moveBonus}
                      </span>
                    )}
                  </div>

                  {/* 4 Random RTK Horse Skills */}
                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5">
                    {horse.skillIds.map((sid) => {
                      const sk = HORSE_SKILL_MAP[sid];
                      if (!sk) return null;
                      return (
                        <div
                          key={sid}
                          className="p-2 rounded border border-[#382B1C] bg-[#17120C] space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-1 text-[11px]">
                            <span className="font-bold text-[#F5D689]">{sk.name}</span>
                            <span className="text-[10px] text-[#8E96A4]">{sk.originHorse}</span>
                          </div>
                          <div className="text-[10.5px] text-[#9EE0BC] leading-snug">{sk.summary}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Stable Actions */}
                  <div className="grid grid-cols-3 gap-1.5 @sm:gap-2 pt-1">
                    {onFeedHorse && (
                      <button
                        type="button"
                        data-testid={`stable-feed-btn-${horse.id}`}
                        disabled={horseItems.feed <= 0 || horse.level >= MAX_HORSE_LEVEL}
                        onClick={() => onFeedHorse(horse.id)}
                        className={`py-1.5 @sm:py-2 px-1.5 @sm:px-2 rounded-lg text-[11px] @sm:text-xs font-bold leading-tight transition-colors ${
                          horseItems.feed > 0 && horse.level < MAX_HORSE_LEVEL
                            ? 'bg-[#1D3B2B] hover:bg-[#27513B] text-[#9EE0BC] border border-[#3E7B59] cursor-pointer'
                            : 'bg-[#1B1F26] text-[#5B6372] cursor-not-allowed'
                        }`}
                      >
                        {horse.level >= MAX_HORSE_LEVEL ? '레벨 MAX' : `먹이 주기 (${horseItems.feed})`}
                      </button>
                    )}

                    {onUpgradeHorseHoof && (
                      <button
                        type="button"
                        data-testid={`stable-hoof-btn-${horse.id}`}
                        disabled={horseItems.hoof <= 0 || horse.hoofLevel >= MAX_HOOF_LEVEL}
                        onClick={() => onUpgradeHorseHoof(horse.id)}
                        className={`py-1.5 @sm:py-2 px-1.5 @sm:px-2 rounded-lg text-[11px] @sm:text-xs font-bold leading-tight transition-colors ${
                          horseItems.hoof > 0 && horse.hoofLevel < MAX_HOOF_LEVEL
                            ? 'bg-[#1B2E45] hover:bg-[#243E5C] text-[#93C5FD] border border-[#3E6A99] cursor-pointer'
                            : 'bg-[#1B1F26] text-[#5B6372] cursor-not-allowed'
                        }`}
                      >
                        {horse.hoofLevel >= MAX_HOOF_LEVEL ? '말굽 MAX' : `말굽 단련 (${horseItems.hoof})`}
                      </button>
                    )}

                    {onRetrainHorseSkills && (
                      <button
                        type="button"
                        data-testid={`stable-retrain-btn-${horse.id}`}
                        disabled={horseItems.retrainScroll <= 0}
                        onClick={() => onRetrainHorseSkills(horse.id)}
                        className={`py-1.5 @sm:py-2 px-1.5 @sm:px-2 rounded-lg text-[11px] @sm:text-xs font-bold leading-tight transition-colors ${
                          horseItems.retrainScroll > 0
                            ? 'bg-[#2E1F3E] hover:bg-[#3F2B54] text-[#D7B3FA] border border-[#6E499E] cursor-pointer'
                            : 'bg-[#1B1F26] text-[#5B6372] cursor-not-allowed'
                        }`}
                      >
                        스킬 재부여 ({horseItems.retrainScroll})
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>


      {/* Section 1: Supply Resource Buildings */}
      <section className="space-y-3.5">
        <div className="flex items-baseline justify-between border-b border-[#232833] pb-2.5">
          <div>
            <h2 className="text-lg font-bold text-[#F3EFE8]">물자 보급 시설</h2>
            <p className="text-xs text-[#8E96A4] mt-0.5">
              매일 자정에 갱신되는 일일 보급량을 증가시키며, 미수령분도 누적되어 수령 시 모두 반영됩니다.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-5">
          {supplyBuildings.map(renderBuildingCard)}
        </div>
      </section>

      {/* Section 2: Global Hero Stat Facilities */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-[#232833] pb-2">
          <div>
            <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">전군 영웅 · 수성 강화 시설</h2>
            <p className="text-xs text-[#8E96A4] mt-0.5">
              건설 및 증축 즉시 현재 휘하의 모든 영웅과 앞으로 등용할 영웅의 능력치·치명타·전리품 보상이 영구 상승합니다.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-5">
          {militaryBuildings.map(renderBuildingCard)}
        </div>
      </section>

      {/* Section 3: Material Processing, Book Synthesis & Supply Exchange */}
      <section className={`rounded-xl bg-[#19140E] border border-[#493726] ${compact ? 'p-2.5 space-y-3' : 'p-3.5 @2xl:p-5 space-y-4'}`}>
        <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2 pb-3 border-b border-[#3A2C1E]">
          <div>
            <h3 className="text-sm @2xl:text-base font-bold text-[#FAF0DC] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#BA85E8]" />
              군수 물자 가공 · 병서 편찬 및 승급 합성소
            </h3>
            <p className="text-xs text-[#8E96A4] mt-0.5">
              목재·철광·석재로 제련석·병종 교본·공훈인장·초급 병서를 제작하고, 하위 병서 3권을 상위 병서 1권으로 합성할 수 있습니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num shrink-0">
            <span className="px-2 py-0.5 rounded bg-[#11141A] border border-[#2C3340] text-[#9EE0BC]">
              초급 {lowCount}
            </span>
            <span className="px-2 py-0.5 rounded bg-[#11141A] border border-[#2C3340] text-[#7CC4FA]">
              중급 {midCount}
            </span>
            <span className="px-2 py-0.5 rounded bg-[#11141A] border border-[#2C3340] text-[#BA85E8]">
              상급 {highCount}
            </span>
            <span className="px-2 py-0.5 rounded bg-[#11141A] border border-[#5B4524] text-[#F5B041]">
              전설 {legendCount}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-4 gap-3">
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#11141A] border border-[#232833]">
            <div>
              <div className="text-sm font-semibold text-[#F3EFE8]">제련석 주조 (+2개)</div>
              <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">철광 25 · 석재 20</div>
            </div>
            <button
              disabled={iron < 25 || stone < 20}
              onClick={() => onExchangeMaterial('CRAFT_STONE')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                iron >= 25 && stone >= 20
                  ? 'bg-[#2A3240] hover:bg-[#384254] text-[#F3EFE8] cursor-pointer'
                  : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
              }`}
            >
              가공하기
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#11141A] border border-[#232833]">
            <div>
              <div className="text-sm font-semibold text-[#F3EFE8]">병종 교본 편찬 (+1권)</div>
              <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">목재 35 · 은화 80</div>
            </div>
            <button
              disabled={wood < 35 || gold < 80}
              onClick={() => onExchangeMaterial('CRAFT_MANUAL')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                wood >= 35 && gold >= 80
                  ? 'bg-[#2A3240] hover:bg-[#384254] text-[#F3EFE8] cursor-pointer'
                  : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
              }`}
            >
              편찬하기
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#11141A] border border-[#232833]">
            <div>
              <div className="text-sm font-semibold text-[#F5B041]">공훈 인장 주조 (+2개)</div>
              <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">철광 30 · 석재 30 · 은화 140</div>
            </div>
            <button
              disabled={iron < 30 || stone < 30 || gold < 140}
              onClick={() => onExchangeMaterial('CRAFT_SEALS')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                iron >= 30 && stone >= 30 && gold >= 140
                  ? 'bg-[#2E2516] hover:bg-[#3F321E] text-[#F5D689] border border-[#7A5E35] cursor-pointer'
                  : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
              }`}
            >
              주조하기
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#11141A] border border-[#232833]">
            <div>
              <div className="text-sm font-semibold text-[#9EE0BC]">초급 병서 편찬 (+1권)</div>
              <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">목재 40 · 은화 120</div>
            </div>
            <button
              disabled={wood < 40 || gold < 120}
              onClick={() => onExchangeMaterial('CRAFT_BOOK_LOW')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                wood >= 40 && gold >= 120
                  ? 'bg-[#1A2F26] hover:bg-[#234135] text-[#9EE0BC] border border-[#3B6E58] cursor-pointer'
                  : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
              }`}
            >
              편찬하기
            </button>
          </div>
        </div>

        {/* Military Book Tier Synthesis + Bundle Sale */}
        <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-4 gap-3 pt-1">
          {onSynthesizeMilitaryBook && (
            <>
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#11141A] border border-[#232833]">
                <div>
                  <div className="text-sm font-semibold" style={{ color: MILITARY_BOOK_DROPS.MID.color }}>
                    중급 병서 합성 (+1권)
                  </div>
                  <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">
                    초급 병서 3권 · 은화 120
                  </div>
                </div>
                <button
                  disabled={lowCount < 3 || gold < 120}
                  onClick={() => onSynthesizeMilitaryBook('LOW')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    lowCount >= 3 && gold >= 120
                      ? 'bg-[#1B2D42] hover:bg-[#243C58] text-[#7CC4FA] border border-[#3B6491] cursor-pointer'
                      : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
                  }`}
                >
                  합성
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#11141A] border border-[#232833]">
                <div>
                  <div className="text-sm font-semibold" style={{ color: MILITARY_BOOK_DROPS.HIGH.color }}>
                    상급 병서 합성 (+1권)
                  </div>
                  <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">
                    중급 병서 3권 · 은화 240
                  </div>
                </div>
                <button
                  disabled={midCount < 3 || gold < 240}
                  onClick={() => onSynthesizeMilitaryBook('MID')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    midCount >= 3 && gold >= 240
                      ? 'bg-[#2C1F3D] hover:bg-[#3A2952] text-[#D7B3FA] border border-[#6E499E] cursor-pointer'
                      : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
                  }`}
                >
                  합성
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#11141A] border border-[#232833]">
                <div>
                  <div className="text-sm font-semibold" style={{ color: MILITARY_BOOK_DROPS.LEGEND.color }}>
                    전설 병서 합성 (+1권)
                  </div>
                  <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">
                    상급 병서 3권 · 은화 480
                  </div>
                </div>
                <button
                  disabled={highCount < 3 || gold < 480}
                  onClick={() => onSynthesizeMilitaryBook('HIGH')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    highCount >= 3 && gold >= 480
                      ? 'bg-[#362611] hover:bg-[#493418] text-[#FFD97D] border border-[#9E7533] cursor-pointer'
                      : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
                  }`}
                >
                  합성
                </button>
              </div>
            </>
          )}

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#11141A] border border-[#232833]">
            <div>
              <div className="text-sm font-semibold text-[#F3EFE8]">잉여 자재 매각 (은화 +180)</div>
              <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">목재 20 · 철광 15 · 석재 15</div>
            </div>
            <button
              disabled={wood < 20 || iron < 15 || stone < 15}
              onClick={() => onExchangeMaterial('SELL_BUNDLE')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                wood >= 20 && iron >= 15 && stone >= 15
                  ? 'bg-[#2A3240] hover:bg-[#384254] text-[#D4A853] cursor-pointer'
                  : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
              }`}
            >
              교역하기
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

