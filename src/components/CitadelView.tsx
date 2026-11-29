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
  Crown,
  Shield,
  Coins,
  Medal,
  CheckCircle2,
  Briefcase,
} from 'lucide-react';
import {
  BACKDROP_CITADEL,
  CASTLE_BUILDINGS,
  CITADEL_AFFAIRS,
  CITADEL_EDICTS,
  HERO_TEMPLATES,
  MILITARY_BOOK_DROPS,
} from '../data/gameData';
import {
  BuildingId,
  CitadelAffairId,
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
  getCitadelAffairYields,
  getCitadelCastleRank,
  getCitadelTotalLevel,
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
  promotionSeals?: number;
  masterBooks?: number;
  warlordFactionTokens?: number;
  citadelAffairsUsed?: Partial<Record<CitadelAffairId, boolean>>;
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
  onPerformCitadelAffair?: (affairId: CitadelAffairId) => string;
  onExchangeMaterial: (
    kind:
      | 'CRAFT_STONE'
      | 'CRAFT_MANUAL'
      | 'SELL_BUNDLE'
      | 'CRAFT_BOOK_LOW'
      | 'CRAFT_SEALS'
      | 'CRAFT_MASTER_BOOKS'
      | 'CRAFT_WARLORD_TOKEN'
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

type CitadelTab = 'AFFAIRS' | 'BUILDINGS' | 'CRAFT' | 'STABLE';
type BuildingCategoryFilter = 'ALL' | 'SUPPLY' | 'MILITARY';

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

export const CitadelView: React.FC<CitadelViewProps> = ({
  day,
  canAdvanceDay,
  gold,
  wood,
  iron,
  stone,
  promotionSeals = 0,
  masterBooks = 0,
  warlordFactionTokens = 0,
  citadelAffairsUsed = {},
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
  onPerformCitadelAffair,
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
  const [activeTab, setActiveTab] = useState<CitadelTab>('AFFAIRS');
  const [buildingFilter, setBuildingFilter] = useState<BuildingCategoryFilter>('ALL');
  const [affairFeedback, setAffairFeedback] = useState<string | null>(null);
  const [selectedHorseId, setSelectedHorseId] = useState<string>(horses[0]?.id ?? '');
  const [showHorseCodex, setShowHorseCodex] = useState(false);

  useEffect(() => {
    if (horses.length > 0 && !horses.some((h) => h.id === selectedHorseId)) {
      setSelectedHorseId(horses[0].id);
    }
  }, [horses, selectedHorseId]);

  const buffs = getCastleGlobalBuffs(buildings);
  const totalBuildingLv = getCitadelTotalLevel(buildings);
  const castleRankInfo = getCitadelCastleRank(buildings);
  const buildingList = Object.values(CASTLE_BUILDINGS);
  const filteredBuildings =
    buildingFilter === 'ALL' ? buildingList : buildingList.filter((b) => b.category === buildingFilter);

  const calendarLabel = formatJianAnLabel(day);
  const selectedHorse = horses.find((h) => h.id === selectedHorseId) ?? horses[0];
  const heroList = Object.values(roster);
  const completedAffairsCount = CITADEL_AFFAIRS.filter((a) => Boolean(citadelAffairsUsed[a.id])).length;

  const rankProgressPct = castleRankInfo.next
    ? Math.min(
        100,
        Math.round(
          ((totalBuildingLv - castleRankInfo.current.minTotalLevel) /
            Math.max(1, castleRankInfo.next.minTotalLevel - castleRankInfo.current.minTotalLevel)) *
            100
        )
      )
    : 100;

  return (
    <div className="space-y-4">
      {/* Castle Command Hero Banner */}
      <div className="relative overflow-hidden rounded-xl border border-[#4D3D2A] bg-[#16191F]">
        <img
          src={BACKDROP_CITADEL}
          alt="성채 전경"
          className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
        />
        <div className="relative p-4 @xl:p-5 bg-gradient-to-r from-[#14171D]/95 via-[#181C24]/90 to-[#14171D]/85 space-y-3.5">
          <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="px-2 py-0.5 rounded font-bold border text-[#FFF6DE]"
                  style={{
                    backgroundColor: `${castleRankInfo.current.sealColor}26`,
                    borderColor: castleRankInfo.current.sealColor,
                    color: '#F5D689',
                  }}
                >
                  {castleRankInfo.current.hanjaTitle} · {castleRankInfo.current.title}
                </span>
                <span className="text-[#D4A853] font-semibold">
                  {calendarLabel} (제 {day}일차) · 휘하 {heroCount}명
                </span>
              </div>
              <h1 className="text-lg @xl:text-xl font-bold text-[#F3EFE8] flex items-center gap-2">
                <Castle className="w-5 h-5 text-[#D4A853] shrink-0" />
                <span>주공 성채 정청 (總建築 Lv.{totalBuildingLv})</span>
              </h1>
              <p className="text-xs text-[#C6CBD4]">{castleRankInfo.current.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onAdvanceDay}
                disabled={!canAdvanceDay}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  canAdvanceDay
                    ? 'bg-[#25303F] hover:bg-[#314054] text-[#8AC4FF] border border-[#4F94D4]/60 cursor-pointer'
                    : 'bg-[#1D2129] text-[#6B7280] border border-[#2A303B] cursor-not-allowed'
                }`}
              >
                <SunMedium className="w-3.5 h-3.5" />
                {canAdvanceDay ? '하루 보내기 (집무 갱신)' : '전투 1회 후 가능'}
              </button>

              <button
                type="button"
                onClick={onCollectDailySupply}
                disabled={accumulatedSupplyDays <= 0}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  accumulatedSupplyDays > 0
                    ? 'bg-[#2E8B6E] hover:bg-[#36A280] text-white cursor-pointer shadow-sm'
                    : 'bg-[#232833] text-[#7D8596] border border-[#2E3542] cursor-not-allowed'
                }`}
              >
                {accumulatedSupplyDays > 0 ? (
                  <PackageCheck className="w-4 h-4" />
                ) : (
                  <Clock className="w-4 h-4" />
                )}
                {accumulatedSupplyDays > 0
                  ? `일일 보급 수령 (${accumulatedSupplyDays}일분)`
                  : '금일 보급 완료'}
              </button>
            </div>
          </div>

          {/* Rank Progress + Resource & Buff Summary Strip */}
          <div className="grid grid-cols-1 @xl:grid-cols-[1fr_auto] gap-3 pt-2 border-t border-white/10 items-center">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono-num">
                <span className="text-[#C8B8A0]">
                  성채 위상:{' '}
                  <strong className="text-[#F5D689]">{castleRankInfo.current.title}</strong>
                  {castleRankInfo.next
                    ? ` → 다음 승격 [${castleRankInfo.next.title}] (필요 Lv.${castleRankInfo.next.minTotalLevel})`
                    : ' (최고 도독부 위상 달성)'}
                </span>
                <span className="text-[#75D488] font-bold">
                  {totalBuildingLv}
                  {castleRankInfo.next ? ` / ${castleRankInfo.next.minTotalLevel}` : ''}
                </span>
              </div>
              <div className="h-1.5 w-full rounded bg-[#101318] border border-[#2C3340] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#C99C4A] via-[#E5BC66] to-[#5ED098] transition-all duration-300"
                  style={{ width: `${rankProgressPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[#B7C0CE]">
              <span>
                명장비결 <strong className="text-[#7CB7F2]">{masterBooks.toLocaleString()}</strong>
              </span>
              <span>
                동일 진영(군) <strong className="text-[#FF7A59]">{warlordFactionTokens}</strong>
              </span>
              <span>
                공훈 인장 <strong className="text-[#F5B041]">{promotionSeals}</strong>
              </span>
              <span>
                전군 버프{' '}
                <strong className="text-[#65D16E]">
                  +{buffs.str}능력 · 공+{buffs.atkPct}% · 책+{buffs.magPct}% · 전리품+{buffs.lootBonusPct}%
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Castle District Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#13161C] border border-[#2A303B] overflow-x-auto no-scrollbar">
        {(
          [
            {
              id: 'AFFAIRS',
              label: `정청 · 내정 & 군령 (${completedAffairsCount}/${CITADEL_AFFAIRS.length})`,
              icon: <Briefcase className="w-3.5 h-3.5" />,
            },
            {
              id: 'BUILDINGS',
              label: `성채 건축 (Lv.${totalBuildingLv})`,
              icon: <Castle className="w-3.5 h-3.5" />,
            },
            {
              id: 'CRAFT',
              label: '군기공방 · 서고',
              icon: <Hammer className="w-3.5 h-3.5" />,
            },
            {
              id: 'STABLE',
              label: `성채 마구간 (${horses.length}필)`,
              icon: <Sparkles className="w-3.5 h-3.5" />,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === tab.id
                ? 'bg-[#2A2218] border border-[#D4A853]/80 text-[#F5D689] shadow-sm'
                : 'border border-transparent text-[#9EA4B0] hover:text-[#F3EFE8] hover:bg-[#1B1F27]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* DISTRICT 1: 정청 · 내정 집무 & 출정 군령 */}
      {activeTab === 'AFFAIRS' && (
        <div className="space-y-4">
          {/* 3 Daily Interior Affairs */}
          <div className="rounded-xl bg-[#1B1F26] border border-[#353C4A] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-[#D4A853]" />
                  금일 성채 내정 집무 ({completedAffairsCount}/{CITADEL_AFFAIRS.length} 완료)
                </h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  성채 시설 총합 레벨이 높을수록 집무 성과(목재·철광·석재·명장비결·공훈인장)가 크게 증가합니다.
                </p>
              </div>
              <span className="text-[11px] font-mono-num text-[#B7C0CE]">
                매일 [하루 보내기] 진행 시 집무 횟수 초기화 · 최종 수령일: {lastSupplyClaimDate ?? '미수령'}
              </span>
            </div>

            {affairFeedback && (
              <div className="px-3 py-2 rounded-lg border border-[#D4A853]/65 bg-[#241D14] text-xs font-semibold text-[#F6E4BA]">
                {affairFeedback}
              </div>
            )}

            <div className="grid grid-cols-1 @xl:grid-cols-3 gap-3">
              {CITADEL_AFFAIRS.map((affair) => {
                const done = Boolean(citadelAffairsUsed[affair.id]);
                const yields = getCitadelAffairYields(buildings, affair.id);
                const canAfford = !done && gold >= yields.goldCost;

                const rewardBadges: string[] = [];
                if (yields.gold > 0) rewardBadges.push(`은화 +${yields.gold}`);
                if (yields.wood > 0) rewardBadges.push(`목재 +${yields.wood}`);
                if (yields.iron > 0) rewardBadges.push(`철광 +${yields.iron}`);
                if (yields.stone > 0) rewardBadges.push(`석재 +${yields.stone}`);
                if (yields.masterBooks > 0) rewardBadges.push(`명장비결 +${yields.masterBooks}`);
                if (yields.refinementStones > 0) rewardBadges.push(`제련석 +${yields.refinementStones}`);
                if (yields.classManuals > 0) rewardBadges.push(`병종교본 +${yields.classManuals}`);
                if (yields.promotionSeals > 0) rewardBadges.push(`공훈인장 +${yields.promotionSeals}`);
                if (yields.fame > 0) rewardBadges.push(`명성 +${yields.fame}`);

                return (
                  <div
                    key={affair.id}
                    className={`p-3.5 rounded-lg border flex flex-col justify-between gap-3 ${
                      done
                        ? 'bg-[#14171D] border-[#29323B] opacity-75'
                        : 'bg-[#161920] border-[#3B4252]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-[#F3EFE8]">{affair.name}</div>
                          <div className="text-[11px] text-[#D4A853] font-semibold">{affair.subtitle}</div>
                        </div>
                        {done ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1A2F22] text-[#65D16E] text-[10.5px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            집무 완료
                          </span>
                        ) : (
                          <span className="text-[11px] font-mono-num text-[#D4A853] font-bold">
                            {yields.goldCost > 0 ? `은화 ${yields.goldCost}` : '비용 무료'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#9EA4B0] leading-relaxed">{affair.description}</p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {rewardBadges.map((b) => (
                          <span
                            key={b}
                            className="px-1.5 py-0.5 rounded bg-[#1E242E] border border-[#323A4A] text-[10.5px] font-mono-num font-semibold text-[#75D488]"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford || !onPerformCitadelAffair}
                      onClick={() => {
                        if (!onPerformCitadelAffair) return;
                        setAffairFeedback(onPerformCitadelAffair(affair.id));
                      }}
                      className={`w-full py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                        done
                          ? 'bg-[#1D222B] text-[#6B7280] cursor-not-allowed'
                          : canAfford
                          ? 'bg-[#D4A853] hover:bg-[#E2B864] text-[#111317] cursor-pointer'
                          : 'bg-[#222730] text-[#6B7280] cursor-not-allowed'
                      }`}
                    >
                      {done ? '금일 집무 완료' : canAfford ? '내정 집무 집행' : `은화 부족 (${yields.goldCost})`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Combat Buff Summary + Edicts */}
          <div className="rounded-xl bg-[#1B1F26] border border-[#353C4A] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Swords className="w-4 h-4 text-[#E05A47]" />
                <h2 className="text-sm font-bold text-[#F3EFE8]">성채 출정 군령 (최대 2개 동시 발령)</h2>
              </div>
              <span className="text-xs font-mono-num text-[#D4A853]">
                발령 중 {activeCitadelEdicts.length}/2 · 일일 보급: 목{buffs.dailyWood}·철{buffs.dailyIron}·석
                {buffs.dailyStone}·은{buffs.dailyGold}
              </span>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2.5">
              {CITADEL_EDICTS.map((ed) => {
                const isActive = activeCitadelEdicts.includes(ed.id);
                const canActivate = !isActive && activeCitadelEdicts.length < 2 && gold >= ed.goldCost;
                return (
                  <div
                    key={ed.id}
                    className={`p-3 rounded-lg border flex flex-col justify-between gap-2 transition-colors ${
                      isActive
                        ? 'bg-[#281F15] border-[#D4A853]/85'
                        : 'bg-[#161920] border-[#2C333F]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-[#F3EFE8]">{ed.name}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            isActive ? 'bg-[#D4A853] text-[#111317]' : 'bg-[#222730] text-[#9EA4B0]'
                          }`}
                        >
                          {isActive ? '발령 중' : `${ed.goldCost}은`}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#75D488] font-semibold">{ed.effectLabel}</div>
                      <p className="text-[11px] text-[#9EA4B0]">{ed.summary}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!isActive && !canActivate}
                      onClick={() => onToggleCitadelEdict?.(ed.id)}
                      className={`w-full py-1.5 rounded text-xs font-bold transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-[#C94B3A] hover:bg-[#DF5A47] text-white cursor-pointer'
                          : canActivate
                          ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                          : 'bg-[#222730] text-[#666F7E] cursor-not-allowed'
                      }`}
                    >
                      {isActive ? '군령 해제 (비용 환급)' : canActivate ? '군령 발령' : '발령 불가'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* DISTRICT 2: 성채 건축 */}
      {activeTab === 'BUILDINGS' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#EAE6DF]">성채 시설 증축</h2>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#12151B] border border-[#2A303B]">
              {(
                [
                  { id: 'ALL', label: '전체 (8동)' },
                  { id: 'SUPPLY', label: '물자 보급 시설' },
                  { id: 'MILITARY', label: '전군 군사 시설' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBuildingFilter(f.id)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    buildingFilter === f.id ? 'bg-[#2A313E] text-[#F5D689]' : 'text-[#8E96A4] hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-3">
            {filteredBuildings.map((b) => {
              const lv = buildings[b.id] ?? 0;
              const isMax = lv >= b.maxLevel;
              const cost = getBuildingUpgradeCost(b.id, lv);
              const canAfford =
                !isMax &&
                gold >= cost.gold &&
                wood >= cost.wood &&
                iron >= cost.iron &&
                stone >= cost.stone;

              return (
                <div
                  key={b.id}
                  className="p-4 rounded-xl bg-[#1C2026] border border-[#2A303B] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-[#14171C] border border-[#282E3A]">
                          {BUILDING_ICONS[b.id]}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#F3EFE8]">{b.name}</div>
                          <div className="text-[11px] font-mono-num text-[#D4A853]">
                            Lv.{lv} / {b.maxLevel} · {b.category === 'SUPPLY' ? '내정 보급' : '전군 강화'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#9EA4B0] leading-relaxed">{b.summary}</p>
                    <div className="px-2.5 py-1.5 rounded bg-[#14171D] border border-[#262C37] text-[11px] font-mono-num text-[#68C396]">
                      레벨당 효과: {b.effectPerLevel}
                    </div>
                  </div>

                  {isMax ? (
                    <div className="py-2 text-center rounded-lg bg-[#14171C] text-xs font-semibold text-[#D4A853]">
                      최고 단계 증축 완료
                    </div>
                  ) : (
                    <div className="space-y-2 pt-2 border-t border-[#262C37]">
                      <div className="grid grid-cols-4 gap-1 text-[11px] font-mono-num text-center">
                        <span className={gold >= cost.gold ? 'text-[#D4A853]' : 'text-[#E05A47]'}>
                          은화 {cost.gold}
                        </span>
                        <span className={wood >= cost.wood ? 'text-[#4CA97E]' : 'text-[#E05A47]'}>
                          목 {cost.wood}
                        </span>
                        <span className={iron >= cost.iron ? 'text-[#8DA2FB]' : 'text-[#E05A47]'}>
                          철 {cost.iron}
                        </span>
                        <span className={stone >= cost.stone ? 'text-[#B88D5B]' : 'text-[#E05A47]'}>
                          석 {cost.stone}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUpgradeBuilding(b.id)}
                        className={`w-full py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                          canAfford
                            ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                            : 'bg-[#232833] text-[#666F7E] cursor-not-allowed'
                        }`}
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {lv === 0 ? '건설 착수' : `Lv.${lv + 1} 증축`}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* DISTRICT 3: 군기공방 · 서고 */}
      {activeTab === 'CRAFT' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Hammer className="w-4 h-4 text-[#D4A853]" />
                <h2 className="text-sm font-bold text-[#F3EFE8]">군기공방 · 군수 물자 및 명장 재화 제작</h2>
              </div>
              <span className="text-xs font-mono-num text-[#B7C0CE]">
                명장비결 <strong className="text-[#7CB7F2]">{masterBooks.toLocaleString()}</strong> · 동일 진영(군){' '}
                <strong className="text-[#FF7A59]">{warlordFactionTokens}</strong> · 공훈인장{' '}
                <strong className="text-[#F5B041]">{promotionSeals}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
              {/* 공손찬 명장 스킬 강화서 '명장비결' 편찬 */}
              <div className="p-3.5 rounded-lg bg-[#1E1913] border border-[#8F7043]/80 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#F5D689] flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-[#7CB7F2]" />
                      명장비결 편찬 (+320권)
                    </span>
                    <span className="text-[11px] font-mono-num text-[#7CB7F2]">보유 {masterBooks.toLocaleString()}</span>
                  </div>
                  <p className="text-[11px] text-[#B7A68F]">
                    공손찬 명장 스킬 [삭풍열진] 강화에 필요한 명장비결을 대량 필사합니다.
                  </p>
                  <div className="text-[11px] font-mono-num text-[#C6CBD4]">필요: 은화 160 · 목재 20 · 석재 20</div>
                </div>
                <button
                  type="button"
                  disabled={gold < 160 || wood < 20 || stone < 20}
                  onClick={() => onExchangeMaterial('CRAFT_MASTER_BOOKS')}
                  className={`py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
                    gold >= 160 && wood >= 20 && stone >= 20
                      ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                      : 'bg-[#232833] text-[#666F7E] cursor-not-allowed'
                  }`}
                >
                  명장비결 +320 편찬
                </button>
              </div>

              {/* 동일 진영(군) 인장 제작 */}
              <div className="p-3.5 rounded-lg bg-[#1E1913] border border-[#8F7043]/80 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#F5D689] flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-[#FF7A59]" />
                      동일 진영(군) (+1개)
                    </span>
                    <span className="text-[11px] font-mono-num text-[#FF7A59]">보유 {warlordFactionTokens}</span>
                  </div>
                  <p className="text-[11px] text-[#B7A68F]">
                    공손찬 명장 등급 승급(동 2성·금 1성·적 2성)에 소모되는 군웅 진영 승급 인장입니다.
                  </p>
                  <div className="text-[11px] font-mono-num text-[#C6CBD4]">필요: 은화 300 · 공훈 인장 4</div>
                </div>
                <button
                  type="button"
                  disabled={gold < 300 || promotionSeals < 4}
                  onClick={() => onExchangeMaterial('CRAFT_WARLORD_TOKEN')}
                  className={`py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
                    gold >= 300 && promotionSeals >= 4
                      ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                      : 'bg-[#232833] text-[#666F7E] cursor-not-allowed'
                  }`}
                >
                  동일 진영(군) +1 제작
                </button>
              </div>

              <div className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#F3EFE8]">수련 제련석 (+2개)</div>
                  <p className="text-[11px] text-[#9EA4B0]">무기·전술 스킬·오행 단련에 쓰이는 제련석을 제련합니다.</p>
                  <div className="text-[11px] font-mono-num text-[#8DA2FB]">필요: 철광 25 · 석재 20</div>
                </div>
                <button
                  type="button"
                  disabled={iron < 25 || stone < 20}
                  onClick={() => onExchangeMaterial('CRAFT_STONE')}
                  className={`py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    iron >= 25 && stone >= 20
                      ? 'bg-[#2D384B] hover:bg-[#3A4860] text-[#EAE6DF] cursor-pointer'
                      : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                  }`}
                >
                  제련석 +2 제작
                </button>
              </div>

              <div className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#F3EFE8]">병종 교본 (+1권)</div>
                  <p className="text-[11px] text-[#9EA4B0]">장수의 병종 전직 및 상위 병종 해금에 필요합니다.</p>
                  <div className="text-[11px] font-mono-num text-[#4CA97E]">필요: 목재 35 · 은화 80</div>
                </div>
                <button
                  type="button"
                  disabled={wood < 35 || gold < 80}
                  onClick={() => onExchangeMaterial('CRAFT_MANUAL')}
                  className={`py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    wood >= 35 && gold >= 80
                      ? 'bg-[#2D384B] hover:bg-[#3A4860] text-[#EAE6DF] cursor-pointer'
                      : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                  }`}
                >
                  병종 교본 +1 편찬
                </button>
              </div>

              <div className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#F3EFE8] flex items-center gap-1">
                    <Medal className="w-3.5 h-3.5 text-[#F5B041]" />
                    공훈 인장 (+2개)
                  </div>
                  <p className="text-[11px] text-[#9EA4B0]">장수 등급 승급(C→S★★)과 진영 인장 제작에 쓰입니다.</p>
                  <div className="text-[11px] font-mono-num text-[#F5B041]">필요: 철광 30 · 석재 30 · 은화 140</div>
                </div>
                <button
                  type="button"
                  disabled={iron < 30 || stone < 30 || gold < 140}
                  onClick={() => onExchangeMaterial('CRAFT_SEALS')}
                  className={`py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    iron >= 30 && stone >= 30 && gold >= 140
                      ? 'bg-[#382C1D] hover:bg-[#4B3A26] text-[#F5B041] border border-[#8F7043]/60 cursor-pointer'
                      : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                  }`}
                >
                  공훈 인장 +2 주조
                </button>
              </div>

              <div className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#F3EFE8] flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-[#D4A853]" />
                    군수 물자 매각 (+180 은화)
                  </div>
                  <p className="text-[11px] text-[#9EA4B0]">여유 목재·철광·석재를 군자금으로 환전합니다.</p>
                  <div className="text-[11px] font-mono-num text-[#D4A853]">필요: 목재 20 · 철광 15 · 석재 15</div>
                </div>
                <button
                  type="button"
                  disabled={wood < 20 || iron < 15 || stone < 15}
                  onClick={() => onExchangeMaterial('SELL_BUNDLE')}
                  className={`py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    wood >= 20 && iron >= 15 && stone >= 15
                      ? 'bg-[#2D384B] hover:bg-[#3A4860] text-[#D4A853] cursor-pointer'
                      : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                  }`}
                >
                  은화 +180 환전
                </button>
              </div>
            </div>
          </div>

          {/* 서고 병서 합성 */}
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#BA85E8]" />
                <h2 className="text-sm font-bold text-[#F3EFE8]">서고 · 속성 병서 편찬 및 상위 합성</h2>
              </div>
              <span className="text-xs font-mono-num text-[#9EA4B0]">
                하급 {droppedMilitaryBooks.LOW ?? 0} · 중급 {droppedMilitaryBooks.MID ?? 0} · 상급{' '}
                {droppedMilitaryBooks.HIGH ?? 0} · 전설 {droppedMilitaryBooks.LEGEND ?? 0}
              </span>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#9BD9A6]">하급 병서 (+1권)</div>
                  <div className="text-[11px] font-mono-num text-[#9EA4B0] mt-1">목재 40 · 은화 120</div>
                </div>
                <button
                  type="button"
                  disabled={wood < 40 || gold < 120}
                  onClick={() => onExchangeMaterial('CRAFT_BOOK_LOW')}
                  className={`py-1.5 rounded text-xs font-semibold ${
                    wood >= 40 && gold >= 120
                      ? 'bg-[#2D384B] hover:bg-[#3A4860] text-[#EAE6DF] cursor-pointer'
                      : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                  }`}
                >
                  하급 병서 +1 필사
                </button>
              </div>

              {(
                [
                  { from: 'LOW' as const, to: 'MID' as const, cost: 120 },
                  { from: 'MID' as const, to: 'HIGH' as const, cost: 240 },
                  { from: 'HIGH' as const, to: 'LEGEND' as const, cost: 480 },
                ] as const
              ).map((rec) => {
                const ownedFrom = droppedMilitaryBooks[rec.from] ?? 0;
                const canSynth = Boolean(onSynthesizeMilitaryBook) && ownedFrom >= 3 && gold >= rec.cost;
                return (
                  <div
                    key={rec.from}
                    className="p-3 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#EAE6DF]">
                        {MILITARY_BOOK_DROPS[rec.from].name} 3 → {MILITARY_BOOK_DROPS[rec.to].name}
                      </div>
                      <div className="text-[11px] font-mono-num text-[#9EA4B0] mt-1">
                        보유 {ownedFrom}/3 · 은화 {rec.cost}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canSynth}
                      onClick={() => onSynthesizeMilitaryBook?.(rec.from)}
                      className={`py-1.5 rounded text-xs font-semibold ${
                        canSynth
                          ? 'bg-[#463063] hover:bg-[#5B3E82] text-[#F1E4FF] cursor-pointer'
                          : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                      }`}
                    >
                      상위 병서 합성
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* DISTRICT 4: 성채 마구간 */}
      {activeTab === 'STABLE' && (
        <div
          data-testid="citadel-stable-section"
          className={`rounded-xl bg-[#1C2026] border border-[#8F7043]/60 ${compact ? 'p-3' : 'p-4'} space-y-3`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F5D689]" />
                <h2 className="text-sm font-bold text-[#F5ECD9]">성채 마구간 (명마 소환 · 육성 · 기마 장수 장착)</h2>
              </div>
              <p className="text-xs text-[#A9B1BE] mt-0.5">
                전용 명마는 4등급(적토마 등 전설 명마 포함)으로 나뉘며 레벨·발굽 제련·고유 10대 명마 스킬을 가집니다.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 text-xs font-mono-num px-2.5 py-1 rounded bg-[#14171D] border border-[#2C333F]">
                <span className="text-[#66A6E3]">소환령 {horseItems.summonTicket}</span>
                <span>·</span>
                <span className="text-[#4CA97E]">건초 {horseItems.feed}</span>
                <span>·</span>
                <span className="text-[#8DA2FB]">편자 {horseItems.hoof}</span>
                <span>·</span>
                <span className="text-[#BA85E8]">각인석 {horseItems.retrainScroll}</span>
              </div>
              <button
                type="button"
                disabled={!onSummonHorse || horseItems.summonTicket <= 0}
                onClick={() => onSummonHorse?.()}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                  onSummonHorse && horseItems.summonTicket > 0
                    ? 'bg-gradient-to-r from-[#C99C4A] to-[#E2B75B] hover:brightness-110 text-[#1A120A] cursor-pointer shadow'
                    : 'bg-[#232833] text-[#666F7E] cursor-not-allowed'
                }`}
              >
                명마 소환 (소환령 1)
              </button>
              <button
                type="button"
                onClick={() => setShowHorseCodex((v) => !v)}
                className="px-2.5 py-1.5 rounded-lg border border-[#4D3D2A] bg-[#14171D] hover:border-[#D4A853] text-xs font-semibold text-[#E8D5B3] cursor-pointer"
              >
                {showHorseCodex ? '명마 스킬 도감 닫기' : '10대 명마 스킬 도감'}
              </button>
            </div>
          </div>

          {showHorseCodex && (
            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-5 gap-2 p-2.5 rounded-lg bg-[#14171D] border border-[#323947]">
              {HORSE_SKILLS.map((hs) => (
                <div key={hs.id} className="p-2 rounded bg-[#1A1F28] border border-[#2C3442] space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#F5D689]">{hs.name}</span>
                    <span className="text-[10px] text-[#75D488]">{hs.originHorse}</span>
                  </div>
                  <p className="text-[10.5px] text-[#9EA4B0] leading-snug">{hs.summary}</p>
                </div>
              ))}
            </div>
          )}

          {horses.length === 0 ? (
            <div className="p-4 rounded-lg bg-[#14171D] border border-dashed border-[#363E4D] text-center text-xs text-[#8E96A4]">
              보유 중인 명마가 없습니다. 무기고(보물상점)에서 백마 소환령을 구매해 소환하세요.
            </div>
          ) : (
            <div className="grid grid-cols-1 @xl:grid-cols-[260px_1fr] gap-3">
              <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                {horses.map((horse) => {
                  const gMeta = HORSE_GRADE_META[horse.grade];
                  const ownerName = horse.assignedHeroId ? HERO_TEMPLATES[horse.assignedHeroId]?.name : null;
                  const isSel = selectedHorse?.id === horse.id;
                  return (
                    <button
                      key={horse.id}
                      type="button"
                      onClick={() => setSelectedHorseId(horse.id)}
                      className={`w-full p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-[#281E14] border-[#D4A853]'
                          : 'bg-[#14171D] border-[#2C333F] hover:border-[#4F5B70]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold truncate" style={{ color: gMeta.color }}>
                          {horse.name}
                        </span>
                        <span className="font-mono-num text-[10.5px] text-[#D4A853] shrink-0">
                          Lv.{horse.level} · 발굽+{horse.hoofLevel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10.5px] text-[#9EA4B0] mt-0.5">
                        <span>{gMeta.label} 명마</span>
                        <span className={ownerName ? 'text-[#65D16E] font-semibold' : ''}>
                          {ownerName ? `${ownerName} 탑승` : '미배치'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedHorse &&
                (() => {
                  const gMeta = HORSE_GRADE_META[selectedHorse.grade];
                  const hb = getHeroHorseBonuses(selectedHorse);
                  const reqExp = getHorseRequiredExp(selectedHorse.level);
                  return (
                    <div className="p-3.5 rounded-lg bg-[#14171D] border border-[#343C4A] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-bold">
                            <span style={{ color: gMeta.color }}>{selectedHorse.name}</span>
                            <span className="px-1.5 py-0.5 rounded bg-[#222833] text-[10px] font-mono-num text-[#F3EFE8]">
                              {gMeta.label} · Lv.{selectedHorse.level}/{MAX_HORSE_LEVEL}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#2A2015] text-[10px] font-mono-num text-[#F5D689]">
                              발굽 +{selectedHorse.hoofLevel}/{MAX_HOOF_LEVEL}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-num text-[#65D16E] mt-1">
                            공격 +{hb.atkPct}% · 방어 +{hb.defPct}% · 병력 +{hb.hpPct}% · 이동 +{hb.moveBonus} · 치명 +
                            {hb.critBonus}% · 관통 +{hb.defPiercePct}%
                          </div>
                        </div>

                        <div className="text-[11px] font-mono-num text-[#9EA4B0]">
                          EXP {selectedHorse.exp} / {reqExp}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 @md:grid-cols-2 gap-1.5">
                        {selectedHorse.skillIds.map((sid) => {
                          const hs = HORSE_SKILL_MAP[sid];
                          if (!hs) return null;
                          return (
                            <div key={sid} className="p-2 rounded bg-[#1B202A] border border-[#2F3747] text-xs">
                              <div className="flex items-center justify-between font-bold">
                                <span className="text-[#F5D689]">{hs.name}</span>
                                <span className="text-[10px] text-[#75D488]">
                                  {hs.originHorse} ({hs.hanja})
                                </span>
                              </div>
                              <p className="text-[10.5px] text-[#9EA4B0] mt-0.5">{hs.summary}</p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#262C37]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={!onFeedHorse || horseItems.feed <= 0 || selectedHorse.level >= MAX_HORSE_LEVEL}
                            onClick={() => onFeedHorse?.(selectedHorse.id)}
                            className={`px-2.5 py-1 rounded text-xs font-semibold ${
                              onFeedHorse && horseItems.feed > 0 && selectedHorse.level < MAX_HORSE_LEVEL
                                ? 'bg-[#2E7D46] hover:bg-[#389454] text-white cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            건초 급여 (레벨업)
                          </button>
                          <button
                            type="button"
                            disabled={
                              !onUpgradeHorseHoof ||
                              horseItems.hoof <= 0 ||
                              selectedHorse.hoofLevel >= MAX_HOOF_LEVEL
                            }
                            onClick={() => onUpgradeHorseHoof?.(selectedHorse.id)}
                            className={`px-2.5 py-1 rounded text-xs font-semibold ${
                              onUpgradeHorseHoof &&
                              horseItems.hoof > 0 &&
                              selectedHorse.hoofLevel < MAX_HOOF_LEVEL
                                ? 'bg-[#364A6E] hover:bg-[#445C88] text-white cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            발굽 제련 (편자 1)
                          </button>
                          <button
                            type="button"
                            disabled={!onRetrainHorseSkills || horseItems.retrainScroll <= 0}
                            onClick={() => onRetrainHorseSkills?.(selectedHorse.id)}
                            className={`px-2.5 py-1 rounded text-xs font-semibold ${
                              onRetrainHorseSkills && horseItems.retrainScroll > 0
                                ? 'bg-[#5A397A] hover:bg-[#6E4794] text-white cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            스킬 각인 (각인석 1)
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="text-[#9EA4B0]">탑승 장수:</span>
                          <select
                            value={selectedHorse.assignedHeroId ?? ''}
                            onChange={(e) => onAssignHorse?.(selectedHorse.id, e.target.value || undefined)}
                            className="px-2 py-1 rounded bg-[#1D222B] border border-[#343C4A] text-xs text-[#F3EFE8] cursor-pointer"
                          >
                            <option value="">미배치</option>
                            {heroList.map((h) => (
                              <option key={h.id} value={h.id}>
                                {HERO_TEMPLATES[h.id]?.name ?? h.id}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
