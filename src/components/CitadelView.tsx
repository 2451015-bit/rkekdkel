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
} from 'lucide-react';
import { BACKDROP_CITADEL, CASTLE_BUILDINGS } from '../data/gameData';
import { BuildingId } from '../types/game';
import { getBuildingUpgradeCost, getCastleGlobalBuffs } from '../utils/combatMath';

interface CitadelViewProps {
  day: number;
  canAdvanceDay: boolean;
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  buildings: Record<BuildingId, number>;
  heroCount: number;
  accumulatedSupplyDays: number;
  lastSupplyClaimDate: string | null;
  onUpgradeBuilding: (id: BuildingId) => void;
  onCollectDailySupply: () => void;
  onAdvanceDay: () => void;
  onExchangeMaterial: (kind: 'CRAFT_STONE' | 'CRAFT_MANUAL' | 'SELL_BUNDLE') => void;
}

const BUILDING_ICONS: Record<BuildingId, React.ReactNode> = {
  lumber_mill: <Trees className="w-4 h-4 text-[#4CA97E]" />,
  iron_mine: <Pickaxe className="w-4 h-4 text-[#8DA2FB]" />,
  stone_quarry: <Mountain className="w-4 h-4 text-[#B88D5B]" />,
  imperial_forge: <Hammer className="w-4 h-4 text-[#E05A47]" />,
  war_academy: <BookOpen className="w-4 h-4 text-[#4F94D4]" />,
  grand_citadel: <Castle className="w-4 h-4 text-[#D4A853]" />,
};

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
  accumulatedSupplyDays,
  lastSupplyClaimDate,
  onUpgradeBuilding,
  onCollectDailySupply,
  onAdvanceDay,
  onExchangeMaterial,
}) => {
  const [countdown, setCountdown] = useState(getTimeUntilMidnightText);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getTimeUntilMidnightText());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const buffs = getCastleGlobalBuffs(buildings);
  const supplyBuildings = Object.values(CASTLE_BUILDINGS).filter((b) => b.category === 'SUPPLY');
  const militaryBuildings = Object.values(CASTLE_BUILDINGS).filter((b) => b.category === 'MILITARY');

  const canClaimSupply = accumulatedSupplyDays > 0;
  const totalClaimWood = buffs.dailyWood * Math.max(1, accumulatedSupplyDays);
  const totalClaimIron = buffs.dailyIron * Math.max(1, accumulatedSupplyDays);
  const totalClaimStone = buffs.dailyStone * Math.max(1, accumulatedSupplyDays);
  const totalClaimGold = buffs.dailyGold * Math.max(1, accumulatedSupplyDays);
  const totalClaimTickets = Math.max(1, accumulatedSupplyDays);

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
        className="flex flex-col justify-between rounded-xl bg-[#161920] border border-[#262C37] p-3.5 @2xl:p-5 hover:border-[#3A4354] transition-colors"
      >
        <div>
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#232833]">
            <div className="flex items-center gap-2.5">
              {BUILDING_ICONS[def.id]}
              <h3 className="text-base font-bold text-[#F3EFE8]">{def.name}</h3>
            </div>
            <span className="text-xs font-mono-num font-semibold text-[#D4A853]">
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
      <div className="relative rounded-xl border border-[#2C333F] overflow-hidden bg-[#15181F]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45 pointer-events-none"
          style={{ backgroundImage: `url(${BACKDROP_CITADEL})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1014]/95 via-[#0E1014]/84 to-[#0E1014]/65 pointer-events-none" />

        <div className="relative z-10 p-4 @2xl:p-6 @4xl:p-7 flex flex-col @xl:flex-row @xl:items-center justify-between gap-4 @2xl:gap-6">
          <div className="space-y-1.5 @2xl:space-y-2 max-w-2xl">
            <div className="text-[11px] @2xl:text-xs text-[#D4A853] font-medium">
              제 {day}일차 출정 기록 · 휘하 장수 {heroCount}명 적용 중 · 전투 1회 완료마다 하루 보내기 가능
            </div>
            <h1 className="text-lg @2xl:text-2xl @4xl:text-3xl font-bold text-[#F3EFE8]">본영 성채 및 내정 보급</h1>
            <p className="text-xs @2xl:text-sm text-[#C6CBD4] leading-relaxed">
              전투를 한 번 끝낼 때마다 <strong className="text-[#EAE6DF]">「하루 보내기」</strong>로 다음 날로 넘어가 일일 보급, 등용패 +1, 공훈인장 +2, 전 장수 휴식 경험치(+20)를 획득하고 출정 전장을 갱신할 수 있습니다.
            </p>
          </div>

          <div className="flex flex-col items-stretch @xl:items-end gap-2 shrink-0 min-w-[235px] @2xl:min-w-[290px]">
            {/* Post-Battle Advance Day Button */}
            <button
              disabled={!canAdvanceDay}
              onClick={onAdvanceDay}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${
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
                1일 보급 기준: 목재 +{totalClaimWood} · 철광 +{totalClaimIron} · 석재 +{totalClaimStone} · 은화 +{totalClaimGold} · 등용패 +{totalClaimTickets}
              </div>
              {lastSupplyClaimDate && (
                <div className="text-[#8E96A4]">최근 달력 수령일: {lastSupplyClaimDate}</div>
              )}
            </div>
          </div>
        </div>

        {/* Global Hero Buff Summary Strip */}
        <div className="relative z-10 border-t border-[#2A303B]/90 bg-[#111419]/85 px-4 @2xl:px-6 py-2.5 @2xl:py-3.5 grid grid-cols-3 @lg:grid-cols-5 gap-3 @2xl:gap-4 text-xs font-mono-num">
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
            <span className="text-[#8E96A4]">전군 최대병력 · 방어</span>
            <div className="text-sm font-bold text-[#F3EFE8] mt-0.5">
              +{buffs.hpFlat} / +{buffs.defPct}%
            </div>
          </div>
          <div>
            <span className="text-[#8E96A4]">전군 최대 기력(SP)</span>
            <div className="text-sm font-bold text-[#D4A853] mt-0.5">+{buffs.spFlat}</div>
          </div>
        </div>
      </div>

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
        <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-3 @2xl:gap-5">
          {supplyBuildings.map(renderBuildingCard)}
        </div>
      </section>

      {/* Section 2: Global Hero Stat Facilities */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-[#232833] pb-2">
          <div>
            <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">전군 영웅 강화 시설</h2>
            <p className="text-xs text-[#8E96A4] mt-0.5">
              건설 및 증축 즉시 현재 휘하의 모든 영웅과 앞으로 등용할 영웅의 능력치가 영구 상승합니다.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-3 @2xl:gap-5">
          {militaryBuildings.map(renderBuildingCard)}
        </div>
      </section>

      {/* Section 3: Material Processing & Supply Exchange */}
      <section className="rounded-xl bg-[#161920] border border-[#262C37] p-3.5 @2xl:p-5">
        <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2 pb-3 @2xl:pb-4 border-b border-[#232833] mb-3 @2xl:mb-4">
          <div>
            <h3 className="text-sm @2xl:text-base font-bold text-[#F3EFE8]">군수 물자 가공 및 교역소</h3>
            <p className="text-xs text-[#8E96A4] mt-0.5">
              남는 목재·철광·석재를 제련석이나 병종 교본, 군자금으로 전환할 수 있습니다.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-3 @2xl:gap-4">
          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-[#11141A] border border-[#232833]">
            <div>
              <div className="text-sm font-semibold text-[#F3EFE8]">제련석 주조 (+2개)</div>
              <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">철광 25 · 석재 20</div>
            </div>
            <button
              disabled={iron < 25 || stone < 20}
              onClick={() => onExchangeMaterial('CRAFT_STONE')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                iron >= 25 && stone >= 20
                  ? 'bg-[#2A3240] hover:bg-[#384254] text-[#F3EFE8] cursor-pointer'
                  : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
              }`}
            >
              가공하기
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-[#11141A] border border-[#232833]">
            <div>
              <div className="text-sm font-semibold text-[#F3EFE8]">병종 교본 편찬 (+1권)</div>
              <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">목재 35 · 은화 80</div>
            </div>
            <button
              disabled={wood < 35 || gold < 80}
              onClick={() => onExchangeMaterial('CRAFT_MANUAL')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                wood >= 35 && gold >= 80
                  ? 'bg-[#2A3240] hover:bg-[#384254] text-[#F3EFE8] cursor-pointer'
                  : 'bg-[#1D2129] text-[#5B6372] cursor-not-allowed'
              }`}
            >
              편찬하기
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-[#11141A] border border-[#232833]">
            <div>
              <div className="text-sm font-semibold text-[#F3EFE8]">잉여 자재 매각 (은화 +180)</div>
              <div className="text-xs font-mono-num text-[#8E96A4] mt-0.5">목재 20 · 철광 15 · 석재 15</div>
            </div>
            <button
              disabled={wood < 20 || iron < 15 || stone < 15}
              onClick={() => onExchangeMaterial('SELL_BUNDLE')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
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
