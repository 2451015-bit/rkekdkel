import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Coins,
  Compass,
  Crown,
  Flag,
  Hammer,
  Hourglass,
  ScrollText,
  Shield,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { BACKDROP_CITADEL, CASTLE_BUILDINGS, HERO_TEMPLATES } from '../data/gameData';
import { STRATEGY_TECH_DEFS } from '../data/strategyExpansionData';
import {
  BuildingId,
  CommandSealState,
  GameSaveState,
  GukgiBenefitOptionId,
  HeroInstance,
  MasterTreasureInstance,
  SpecialRegimentState,
  StrategicFlagState,
  StrategyTechDef,
  WarArtState,
} from '../types/game';
import { getHeroDomesticStats } from '../systems/rpg/heroGrowthSystem';
import { useDetailInspect } from '../context/DetailInspectContext';
import { getBuildingUpgradeCost } from '../utils/combatMath';
import {
  evaluateTechResearchDiscount,
  getTechUpgradeCost,
} from '../utils/progressionLogic';
import { GUKGI_BENEFIT_OPTIONS } from '../systems/domestic/gukgiBenefitSystem';
import { GukgiBenefitPanel } from './citadel/GukgiBenefitPanel';
import { SmartImg } from './SmartImg';

export type HanmalRelicTabId = 'GUKGI1' | 'GUKGI2' | 'GUKGI3' | 'SINGI' | 'BENEFIT';

export const RELIC_TREE_BUILDING_IDS: BuildingId[] = [
  'grand_citadel',
  'granary_mill',
  'imperial_forge',
  'merchant_guild',
];

type SingiPillarId = 'REGIMENT' | 'FLAG' | 'WAR_ART' | 'TREASURE';

interface SingiPillarDef {
  id: SingiPillarId;
  title: string;
  hanja: string;
  x: number;
  y: number;
  desc: string;
  effect: string;
}

const SINGI_PILLAR_DEFS: SingiPillarDef[] = [
  {
    id: 'REGIMENT',
    title: '특수 군단',
    hanja: '特殊軍團',
    x: 16,
    y: 72,
    desc: '심공유파·백마의종·함진영·호표기 등 천하 정예 군단을 편제하여 전군 병종 위력을 끌어올립니다.',
    effect: '장수별 고유 군단 해금 시 전속 병력·특수 패시브·깃발이 전장에 반영됩니다.',
  },
  {
    id: 'FLAG',
    title: '전장 군기',
    hanja: '戰場軍旗',
    x: 39,
    y: 72,
    desc: '전장의 아군 진영에 가호와 디버프 저항을 부여하는 특수 군기를 휘날립니다.',
    effect: '장착한 군기의 등급과 각성 옵션에 따라 전장 피해·내성 보정이 적용됩니다.',
  },
  {
    id: 'WAR_ART',
    title: '전술 병법',
    hanja: '戰術兵法',
    x: 62,
    y: 72,
    desc: '손자·오자·육도삼략 등 비전 병법을 수련해 핵심 책략과 무예 위력을 극대화합니다.',
    effect: '전술 병법 레벨에 비례해 공격·책략·치명타·특수 전술 효과가 상승합니다.',
  },
  {
    id: 'TREASURE',
    title: '명장 보물·병부',
    hanja: '寶物兵符',
    x: 85,
    y: 72,
    desc: '명검·천자 병부·명장 보물을 수집 및 승화해 장수의 한계 돌파 능력을 각성시킵니다.',
    effect: '보물 장착 및 병부 승화 시 전군 지휘와 고유 패시브가 강화됩니다.',
  },
];

const BUILDING_NODE_COORDS: Record<BuildingId, { x: number; y: number }> = {
  grand_citadel: { x: 16, y: 24 },
  granary_mill: { x: 39, y: 24 },
  imperial_forge: { x: 62, y: 24 },
  merchant_guild: { x: 85, y: 24 },
} as Record<BuildingId, { x: number; y: number }>;

interface TechNodeCoord {
  x: number;
  y: number;
}

const TECH_TREE_COORDS: Record<string, TechNodeCoord> = {
  // 국기 1 : 농업·내정 (Crimson Theme)
  tech_gov_farming: { x: 15, y: 15 },
  tech_gov_commerce: { x: 15, y: 38 },
  tech_gov_fame: { x: 15, y: 61 },
  tech_gov_peace: { x: 15, y: 84 },
  tech_gov_granary: { x: 39, y: 38 },
  tech_gov_herbs: { x: 39, y: 61 },
  tech_gov_posthorse: { x: 39, y: 84 },
  tech_gov_academy: { x: 63, y: 38 },
  tech_gov_imperial_tax: { x: 63, y: 61 },
  tech_gov_irrigation: { x: 63, y: 84 },
  tech_gov_forge: { x: 86, y: 38 },
  tech_gov_composure: { x: 86, y: 61 },

  // 국기 2 : 병법·군사 (Cobalt Theme)
  tech_mil_hp: { x: 15, y: 15 },
  tech_mil_atk: { x: 15, y: 38 },
  tech_mil_def: { x: 15, y: 61 },
  tech_mil_sp: { x: 15, y: 84 },
  tech_mil_pierce: { x: 39, y: 38 },
  tech_tac_mobility: { x: 62, y: 15 },
  tech_tac_spoils: { x: 62, y: 38 },
  tech_tac_skill: { x: 62, y: 61 },
  tech_tac_hegemon: { x: 62, y: 84 },
  tech_tac_insight: { x: 86, y: 38 },

  // 국기 3 : 계략·디버프 해결 (Sepia-Bronze Theme)
  tech_debuff_burn_ward: { x: 15, y: 17 },
  tech_debuff_stun_clear: { x: 39, y: 17 },
  tech_debuff_confusion_ward: { x: 62, y: 17 },
  tech_debuff_rout_anchor: { x: 86, y: 17 },
  tech_debuff_slow_march: { x: 15, y: 50 },
  tech_debuff_morale_rally: { x: 39, y: 50 },
  tech_debuff_weather_adapt: { x: 62, y: 50 },
  tech_debuff_terrain_tread: { x: 86, y: 50 },
  tech_debuff_boss_seal: { x: 39, y: 82 },
  tech_debuff_panacea: { x: 62, y: 82 },
};

interface TreeEdge {
  from: string;
  to: string;
  dashed?: boolean;
}

const TAB_VISUAL_EDGES: Record<HanmalRelicTabId, TreeEdge[]> = {
  GUKGI1: [
    { from: 'tech_gov_farming', to: 'tech_gov_commerce' },
    { from: 'tech_gov_commerce', to: 'tech_gov_fame' },
    { from: 'tech_gov_fame', to: 'tech_gov_peace' },
    { from: 'tech_gov_farming', to: 'tech_gov_granary' },
    { from: 'tech_gov_farming', to: 'tech_gov_academy', dashed: true },
    { from: 'tech_gov_farming', to: 'tech_gov_forge', dashed: true },
    { from: 'tech_gov_granary', to: 'tech_gov_herbs', dashed: true },
    { from: 'tech_gov_granary', to: 'tech_gov_irrigation', dashed: true },
    { from: 'tech_gov_herbs', to: 'tech_gov_posthorse', dashed: true },
    { from: 'tech_gov_peace', to: 'tech_gov_composure', dashed: true },
    { from: 'tech_gov_academy', to: 'tech_gov_imperial_tax', dashed: true },
  ],
  GUKGI2: [
    { from: 'tech_mil_hp', to: 'tech_mil_atk' },
    { from: 'tech_mil_atk', to: 'tech_mil_def' },
    { from: 'tech_mil_def', to: 'tech_mil_sp' },
    { from: 'tech_mil_atk', to: 'tech_mil_pierce', dashed: true },
    { from: 'tech_tac_mobility', to: 'tech_tac_spoils' },
    { from: 'tech_tac_spoils', to: 'tech_tac_skill' },
    { from: 'tech_tac_skill', to: 'tech_tac_hegemon' },
    { from: 'tech_tac_mobility', to: 'tech_tac_insight', dashed: true },
  ],
  GUKGI3: [
    { from: 'tech_debuff_burn_ward', to: 'tech_debuff_stun_clear', dashed: true },
    { from: 'tech_debuff_stun_clear', to: 'tech_debuff_confusion_ward', dashed: true },
    { from: 'tech_debuff_confusion_ward', to: 'tech_debuff_rout_anchor', dashed: true },
    { from: 'tech_debuff_burn_ward', to: 'tech_debuff_slow_march', dashed: true },
    { from: 'tech_debuff_stun_clear', to: 'tech_debuff_morale_rally', dashed: true },
    { from: 'tech_debuff_confusion_ward', to: 'tech_debuff_weather_adapt', dashed: true },
    { from: 'tech_debuff_rout_anchor', to: 'tech_debuff_terrain_tread', dashed: true },
    { from: 'tech_debuff_morale_rally', to: 'tech_debuff_boss_seal', dashed: true },
    { from: 'tech_debuff_weather_adapt', to: 'tech_debuff_panacea', dashed: true },
  ],
  SINGI: [
    { from: 'grand_citadel', to: 'granary_mill', dashed: true },
    { from: 'granary_mill', to: 'imperial_forge', dashed: true },
    { from: 'imperial_forge', to: 'merchant_guild', dashed: true },
    { from: 'grand_citadel', to: 'REGIMENT', dashed: true },
    { from: 'granary_mill', to: 'FLAG', dashed: true },
    { from: 'imperial_forge', to: 'WAR_ART', dashed: true },
    { from: 'merchant_guild', to: 'TREASURE', dashed: true },
  ],
  BENEFIT: [],
};

const TAB_THEME: Record<
  HanmalRelicTabId,
  {
    label: string;
    shortLabel: string;
    diamondBg: string;
    diamondBorder: string;
    accentHex: string;
    badgeText: string;
  }
> = {
  GUKGI1: {
    label: '농업·내정',
    shortLabel: '국기(1)',
    diamondBg: '#6B1717',
    diamondBorder: '#C79C48',
    accentHex: '#F2C15A',
    badgeText: '내정치세',
  },
  GUKGI2: {
    label: '병법·군사',
    shortLabel: '국기(2)',
    diamondBg: '#163759',
    diamondBorder: '#75A5D6',
    accentHex: '#6BB5F5',
    badgeText: '군사계략',
  },
  GUKGI3: {
    label: '재액·디버프',
    shortLabel: '국기(3)',
    diamondBg: '#4E4121',
    diamondBorder: '#C9A252',
    accentHex: '#E8A84C',
    badgeText: '디버프해결',
  },
  SINGI: {
    label: '공예·신기',
    shortLabel: '신기·치소',
    diamondBg: '#1C4B2C',
    diamondBorder: '#72B986',
    accentHex: '#5ED098',
    badgeText: '치소·신기',
  },
  BENEFIT: {
    label: '군정·혜택',
    shortLabel: '혜택·옵션',
    diamondBg: '#1E3A4C',
    diamondBorder: '#60A5FA',
    accentHex: '#7DD3FC',
    badgeText: '세금·요리·말',
  },
};

export interface HanmalTechTreeBoardProps {
  testId: 'chiso-gukgi-modal' | 'strategy-tech-modal';
  headerTitle?: string;
  initialTab?: HanmalRelicTabId;
  gold: number;
  fame: number;
  wood: number;
  iron: number;
  stone: number;
  buildings: Record<BuildingId, number>;
  strategyTechLevels: Record<string, number>;
  strategyTechOfficers?: [string | null, string | null];
  roster?: Record<string, HeroInstance>;
  nationalPolicyId?: GameSaveState['nationalPolicyId'];
  monarchHeroId?: string | null;
  chancellorHeroId?: string | null;
  citadelCouncilStrategistId?: string;
  specialRegiments?: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  commandSeals?: Record<string, CommandSealState>;
  masterTreasures?: MasterTreasureInstance[];
  gukgiBenefitLevels?: Partial<Record<GukgiBenefitOptionId, number>>;
  compact?: boolean;
  onResearchTech?: (techId: string) => string;
  onUpgradeBuilding?: (id: BuildingId) => void;
  onAssignTechOfficer?: (slotIndex: 0 | 1, heroId: string | null) => string;
  onUpgradeGukgiBenefit?: (optionId: GukgiBenefitOptionId) => string;
  onOpenTroopHall?: () => void;
  onClose: () => void;
}

const LeatherStitchRail: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <div
    aria-hidden="true"
    className={`hidden sm:block w-4 md:w-5 shrink-0 relative bg-[#3A352F] ${
      side === 'left' ? 'border-r border-[#1F1A15]' : 'border-l border-[#1F1A15]'
    }`}
    style={{
      backgroundImage: `repeating-linear-gradient(180deg, rgba(18,14,10,0.45) 0px, rgba(18,14,10,0.45) 2px, transparent 2px, transparent 18px)`,
    }}
  >
    <svg className="w-full h-full opacity-90" preserveAspectRatio="none">
      <defs>
        <pattern
          id={`lace-${side}`}
          width="20"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="5" cy="6" r="1.5" fill="#1C140E" stroke="#6E563B" strokeWidth="0.6" />
          <circle cx="15" cy="6" r="1.5" fill="#1C140E" stroke="#6E563B" strokeWidth="0.6" />
          <circle cx="5" cy="18" r="1.5" fill="#1C140E" stroke="#6E563B" strokeWidth="0.6" />
          <circle cx="15" cy="18" r="1.5" fill="#1C140E" stroke="#6E563B" strokeWidth="0.6" />
          <line x1="5" y1="6" x2="15" y2="18" stroke="#65351A" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="15" y1="6" x2="5" y2="18" stroke="#4D2611" strokeWidth="2.1" strokeLinecap="round" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#lace-${side})`} />
    </svg>
  </div>
);

const DiamondMedallion: React.FC<{
  bgHex: string;
  borderHex: string;
  selected: boolean;
  unlocked: boolean;
  isInvested: boolean;
  isMax: boolean;
  imageUrl?: string;
  fallbackIcon?: React.ReactNode;
  levelLabel: string;
  title: string;
  sizeClass?: string;
  onClick?: () => void;
}> = ({
  bgHex,
  borderHex,
  selected,
  unlocked,
  isInvested,
  isMax,
  imageUrl,
  fallbackIcon,
  levelLabel,
  title,
  sizeClass = 'w-11 h-11 sm:w-12 sm:h-12',
  onClick,
}) => {
  const inner = (
    <div className="flex flex-col items-center">
      <div className={`relative ${sizeClass} flex items-center justify-center`}>
        {/* Selected Gold Halo */}
        {selected && (
          <span
            aria-hidden="true"
            className="absolute inset-[-5px] rounded-md rotate-45 bg-[#FDE047]/35 blur-[4px] pointer-events-none"
          />
        )}
        {/* 8-Point Star Outer Plates */}
        <span
          aria-hidden="true"
          className="absolute inset-[2px] border-[1.5px] transition-colors pointer-events-none"
          style={{
            backgroundColor: '#1E160F',
            borderColor: selected ? '#FFE878' : isMax ? '#7FE0AA' : unlocked ? borderHex : '#574A3B',
            boxShadow: selected ? '0 0 10px rgba(255,228,120,0.6)' : '0 2px 6px rgba(0,0,0,0.75)',
          }}
        />
        <span
          aria-hidden="true"
          className="absolute inset-[2px] rotate-45 border-[1.5px] transition-colors pointer-events-none"
          style={{
            backgroundColor: bgHex,
            borderColor: selected ? '#FFE878' : isMax ? '#7FE0AA' : unlocked ? borderHex : '#574A3B',
          }}
        />
        {/* Inner Rotated Image Mask */}
        <span className="relative z-10 w-[70%] h-[70%] rotate-45 overflow-hidden border border-[#E5C16C]/70 flex items-center justify-center bg-black/30">
          <span className="w-[140%] h-[140%] -rotate-45 flex items-center justify-center shrink-0">
            {imageUrl ? (
              <SmartImg
                src={imageUrl}
                alt={title}
                className={`w-full h-full object-cover object-center ${
                  unlocked ? '' : 'grayscale opacity-65'
                }`}
              />
            ) : (
              fallbackIcon ?? <Compass className="w-5 h-5 text-[#F6D788]" />
            )}
          </span>
        </span>
        {/* Top-left Red Checkmark / Gold Master Badge (Matching Screenshots 2/3/4) */}
        {(isInvested || isMax) && (
          <span
            aria-hidden="true"
            className={`absolute -top-0.5 -left-0.5 z-20 w-4 h-4 rounded-[3px] border flex items-center justify-center shadow ${
              isMax
                ? 'bg-[#1F6B43] border-[#96F3C1] text-[#E6FFF2]'
                : 'bg-[#A62820] border-[#F5CE78] text-white'
            }`}
          >
            <Check className="w-2.5 h-2.5 stroke-[3]" />
          </span>
        )}
      </div>
      {/* Level Chip directly below Diamond */}
      <span
        className={`mt-1 px-1.5 py-[1px] rounded text-[10px] font-mono-num font-black leading-none border shadow-sm whitespace-nowrap ${
          selected
            ? 'bg-[#3C2B14] border-[#F5D376] text-[#FFF1C4]'
            : isMax
            ? 'bg-[#163626] border-[#4CA97E] text-[#8EF2BF]'
            : isInvested
            ? 'bg-[#281F15] border-[#B68D46] text-[#FFE29A]'
            : 'bg-[#19140E]/92 border-[#594833] text-[#D7C4A3]'
        }`}
      >
        {levelLabel}
      </span>
    </div>
  );

  if (!onClick) return inner;
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="group relative flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE484] rounded p-0.5"
    >
      {inner}
    </button>
  );
};

export const HanmalTechTreeBoard: React.FC<HanmalTechTreeBoardProps> = ({
  testId,
  headerTitle = '기술 · 국기(國器)',
  initialTab = 'GUKGI1',
  gold,
  fame,
  wood,
  iron,
  stone,
  buildings,
  strategyTechLevels,
  strategyTechOfficers = [null, null],
  roster = {},
  nationalPolicyId,
  monarchHeroId,
  chancellorHeroId,
  citadelCouncilStrategistId,
  specialRegiments,
  strategicFlags,
  warArts,
  commandSeals,
  masterTreasures = [],
  gukgiBenefitLevels,
  compact = false,
  onResearchTech,
  onUpgradeBuilding,
  onAssignTechOfficer,
  onUpgradeGukgiBenefit,
  onOpenTroopHall,
  onClose,
}) => {
  const { inspectBuilding, inspectGeneric } = useDetailInspect();
  const [activeTab, setActiveTab] = useState<HanmalRelicTabId>(initialTab);
  const [selectedTechId, setSelectedTechId] = useState<string>(() =>
    initialTab === 'GUKGI2'
      ? 'tech_mil_hp'
      : initialTab === 'GUKGI3'
      ? 'tech_debuff_burn_ward'
      : 'tech_gov_farming'
  );
  const [selectedBuildingId, setSelectedBuildingId] = useState<BuildingId | null>(null);
  const [selectedSingiId, setSelectedSingiId] = useState<SingiPillarId | null>(null);
  const [pickingOfficerSlot, setPickingOfficerSlot] = useState<0 | 1 | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const discountContext = useMemo(
    () => ({
      nationalPolicyId,
      monarchHeroId,
      chancellorHeroId,
      citadelCouncilStrategistId,
      roster,
      buildings,
      strategyTechLevels,
      strategyTechOfficers,
    }),
    [
      nationalPolicyId,
      monarchHeroId,
      chancellorHeroId,
      citadelCouncilStrategistId,
      roster,
      buildings,
      strategyTechLevels,
      strategyTechOfficers,
    ]
  );

  const discountSummary = useMemo(
    () => evaluateTechResearchDiscount(discountContext),
    [discountContext]
  );

  const gukgi1Techs = useMemo(
    () => STRATEGY_TECH_DEFS.filter((t) => t.gukgiGroup === 'GUKGI1').sort((a, b) => a.tier - b.tier),
    []
  );
  const gukgi2Techs = useMemo(
    () => STRATEGY_TECH_DEFS.filter((t) => t.gukgiGroup === 'GUKGI2').sort((a, b) => a.tier - b.tier),
    []
  );
  const gukgi3Techs = useMemo(
    () => STRATEGY_TECH_DEFS.filter((t) => t.gukgiGroup === 'GUKGI3').sort((a, b) => a.tier - b.tier),
    []
  );

  const groupInvested = useMemo(() => {
    const sumFor = (list: StrategyTechDef[]) => ({
      cur: list.reduce((s, t) => s + (strategyTechLevels[t.id] ?? 0), 0),
      max: list.reduce((s, t) => s + t.maxLevel, 0),
    });
    return {
      GUKGI1: sumFor(gukgi1Techs),
      GUKGI2: sumFor(gukgi2Techs),
      GUKGI3: sumFor(gukgi3Techs),
    };
  }, [strategyTechLevels, gukgi1Techs, gukgi2Techs, gukgi3Techs]);

  const singiCounts = useMemo(
    () => ({
      REGIMENT: Object.values(specialRegiments ?? {}).filter((s) => s.unlocked).length,
      FLAG: Object.values(strategicFlags ?? {}).filter((s) => s.unlocked).length,
      WAR_ART: Object.values(warArts ?? {}).filter((s) => s.unlocked).length,
      TREASURE:
        Object.values(commandSeals ?? {}).filter((s) => s.unlocked).length +
        masterTreasures.length,
    }),
    [specialRegiments, strategicFlags, warArts, commandSeals, masterTreasures.length]
  );

  const activeTechList =
    activeTab === 'GUKGI1' ? gukgi1Techs : activeTab === 'GUKGI2' ? gukgi2Techs : gukgi3Techs;

  const selectedTech = useMemo(
    () => STRATEGY_TECH_DEFS.find((t) => t.id === selectedTechId) ?? STRATEGY_TECH_DEFS[0],
    [selectedTechId]
  );
  const activeTechLv = strategyTechLevels[selectedTech.id] ?? 0;
  const techCost = getTechUpgradeCost(selectedTech, activeTechLv, discountContext);
  const techPreDef = selectedTech.prerequisiteId
    ? STRATEGY_TECH_DEFS.find((t) => t.id === selectedTech.prerequisiteId)
    : undefined;
  const techPreMet =
    !selectedTech.prerequisiteId || (strategyTechLevels[selectedTech.prerequisiteId] ?? 0) >= 1;
  const isTechMax = activeTechLv >= selectedTech.maxLevel;
  const canResearchSelected =
    !isTechMax &&
    techPreMet &&
    fame >= techCost.fameCost &&
    gold >= techCost.goldCost &&
    Boolean(onResearchTech);

  const selectedBuilding = selectedBuildingId ? CASTLE_BUILDINGS[selectedBuildingId] : null;
  const selectedBuildingLv = selectedBuilding ? buildings[selectedBuilding.id] ?? 0 : 0;
  const selectedBuildingCost = selectedBuilding
    ? getBuildingUpgradeCost(selectedBuilding.id, selectedBuildingLv, { buildings })
    : null;
  const isBuildingMax = Boolean(selectedBuilding && selectedBuildingLv >= selectedBuilding.maxLevel);
  const canUpgradeSelectedBuilding =
    Boolean(selectedBuilding && selectedBuildingCost) &&
    !isBuildingMax &&
    gold >= selectedBuildingCost!.gold &&
    wood >= selectedBuildingCost!.wood &&
    iron >= selectedBuildingCost!.iron &&
    stone >= selectedBuildingCost!.stone &&
    Boolean(onUpgradeBuilding);

  const selectedSingi = selectedSingiId
    ? SINGI_PILLAR_DEFS.find((p) => p.id === selectedSingiId) ?? null
    : null;

  const rankedResearchCandidates = useMemo(() => {
    return Object.values(roster)
      .map((hero) => {
        const tpl = HERO_TEMPLATES[hero.id];
        const dom = getHeroDomesticStats(hero);
        const tplInt = (tpl?.baseStats.int ?? 50) + (hero.allocatedStats?.int ?? 0);
        const heroInt = Math.max(tplInt, dom.int);
        const score = Math.round((heroInt + dom.pol) * 0.5);
        const assignedIdx =
          strategyTechOfficers[0] === hero.id ? 0 : strategyTechOfficers[1] === hero.id ? 1 : -1;
        return {
          hero,
          name: tpl?.name ?? hero.id,
          portraitUrl: tpl?.portraitUrl,
          heroInt,
          pol: dom.pol,
          score,
          assignedIdx,
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [roster, strategyTechOfficers]);

  const theme = TAB_THEME[activeTab];

  const renderConnectors = () => {
    const edges = TAB_VISUAL_EDGES[activeTab];
    const getCoord = (id: string): TechNodeCoord | null => {
      if (TECH_TREE_COORDS[id]) return TECH_TREE_COORDS[id];
      if (id in BUILDING_NODE_COORDS) return BUILDING_NODE_COORDS[id as BuildingId];
      const sp = SINGI_PILLAR_DEFS.find((p) => p.id === id);
      if (sp) return { x: sp.x, y: sp.y };
      return null;
    };

    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
      >
        {edges.map((edge, idx) => {
          const from = getCoord(edge.from);
          const to = getCoord(edge.to);
          if (!from || !to) return null;
          const isUnlockedFrom =
            activeTab === 'SINGI'
              ? (buildings[edge.from as BuildingId] ?? 0) >= 1
              : (strategyTechLevels[edge.from] ?? 0) >= 1;

          const strokeColor = isUnlockedFrom ? '#C89B4B' : '#5E4933';
          const midY = from.y === to.y ? from.y : (from.y + to.y) / 2;
          const pathD =
            from.x === to.x
              ? `M ${from.x} ${from.y} L ${to.x} ${to.y}`
              : from.y === to.y
              ? `M ${from.x} ${from.y} L ${to.x} ${to.y}`
              : `M ${from.x} ${from.y} L ${from.x} ${midY} L ${to.x} ${midY} L ${to.x} ${to.y}`;

          return (
            <g key={`${edge.from}-${edge.to}-${idx}`}>
              <path
                d={pathD}
                fill="none"
                stroke={strokeColor}
                strokeWidth={edge.dashed ? '0.45' : '0.68'}
                strokeDasharray={edge.dashed ? '1.2 1.1' : undefined}
                strokeOpacity={isUnlockedFrom ? 0.92 : 0.72}
              />
              {/* Subtle directional chevron above child node */}
              {to.y > from.y && (
                <polygon
                  points={`${to.x},${to.y - 6.8} ${to.x - 1.2},${to.y - 8.6} ${to.x + 1.2},${to.y - 8.6}`}
                  fill={strokeColor}
                  opacity={isUnlockedFrom ? 0.95 : 0.72}
                />
              )}
            </g>
          );
        })}
      </svg>
    );
  };

  const handleSelectTab = (tabId: HanmalRelicTabId) => {
    setActiveTab(tabId);
    setPickingOfficerSlot(null);
    if (tabId === 'GUKGI1') {
      setSelectedBuildingId(null);
      setSelectedSingiId(null);
      setSelectedTechId('tech_gov_farming');
    } else if (tabId === 'GUKGI2') {
      setSelectedBuildingId(null);
      setSelectedSingiId(null);
      setSelectedTechId('tech_mil_hp');
    } else if (tabId === 'GUKGI3') {
      setSelectedBuildingId(null);
      setSelectedSingiId(null);
      setSelectedTechId('tech_debuff_burn_ward');
    } else if (tabId === 'SINGI') {
      setSelectedSingiId(null);
      setSelectedBuildingId('grand_citadel');
    } else {
      setSelectedSingiId(null);
      setSelectedBuildingId(null);
    }
  };

  const totalTechCur =
    groupInvested.GUKGI1.cur + groupInvested.GUKGI2.cur + groupInvested.GUKGI3.cur;
  const totalTechMax =
    groupInvested.GUKGI1.max + groupInvested.GUKGI2.max + groupInvested.GUKGI3.max;

  const inspectActiveSelection = () => {
    if (selectedBuilding) {
      inspectBuilding(selectedBuilding.id);
      return;
    }
    if (selectedSingi) {
      inspectGeneric({
        title: selectedSingi.title,
        hanja: selectedSingi.hanja,
        subtitle: '치소 공예·신기 전승',
        badge: `해금 ${singiCounts[selectedSingi.id]}종`,
        accentColor: '#5ED098',
        summary: selectedSingi.desc,
        details: [selectedSingi.effect],
        sourceText: '치소 국기 · 신기 전승',
      });
      return;
    }
    inspectGeneric({
      title: selectedTech.title,
      hanja: selectedTech.hanja,
      subtitle: `${selectedTech.statAttribute ?? '핵심 국기'} · Lv.${activeTechLv}/${selectedTech.maxLevel}`,
      badge: selectedTech.effectPerLevelLabel,
      accentColor: theme.accentHex,
      imageUrl: selectedTech.portraitUrl,
      summary: selectedTech.description,
      details: [
        `단계당 효과: ${selectedTech.effectPerLevelLabel}`,
        techPreDef ? `선행 기술: ${techPreDef.title} Lv.1 이상` : '선행 조건 없음',
      ],
      sourceText: '치소 국기(國器) · 패도 연구',
    });
  };

  const scrollStatusLabel = selectedBuilding
    ? isBuildingMax
      ? '증축 완료'
      : selectedBuildingLv > 0
      ? '운영 중'
      : '미완성'
    : selectedSingi
    ? `보유 ${singiCounts[selectedSingi.id]}종`
    : isTechMax
    ? '연구 완료'
    : activeTechLv > 0
    ? '연구 중'
    : '미완성';

  const scrollStatusClass = selectedBuilding
    ? isBuildingMax
      ? 'text-[#1A633E]'
      : selectedBuildingLv > 0
      ? 'text-[#8C5312]'
      : 'text-[#214B78]'
    : selectedSingi
    ? 'text-[#1A633E]'
    : isTechMax
    ? 'text-[#1A633E]'
    : activeTechLv > 0
    ? 'text-[#8C5312]'
    : 'text-[#214B78]';

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/85 ${
        compact ? 'p-1' : 'p-2 sm:p-4'
      }`}
    >
      <div
        data-testid={testId}
        onClick={(e) => e.stopPropagation()}
        className="@container relative w-full max-w-[1120px] max-h-[93vh] flex flex-col overflow-hidden rounded-lg border-2 border-[#7E6647] bg-[#2D2721] shadow-[0_28px_80px_rgba(0,0,0,0.88)] text-[#F2E6D0]"
      >
        {/* Blurred Citadel Architectural Backdrop */}
        <SmartImg
          src={BACKDROP_CITADEL}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-22 saturate-50 blur-[1px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#332B23]/88 via-[#2C261F]/86 to-[#1D1813]/94"
        />

        {/* Top Hanmal Corner Title + Resource/Discount Bar */}
        <div className="relative z-10 shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 pt-2.5 pb-1.5 border-b border-[#5D4E3B]/75 bg-[#231D17]/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="text-base sm:text-lg font-black tracking-wide text-[#F3CA62] font-display whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
              {headerTitle}
            </h2>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#18130E]/85 border border-[#5C4932] text-[11px] font-mono-num text-[#DFCAA2]">
              누적 {totalTechCur}/{totalTechMax}
            </span>
            {discountSummary.totalDiscountPct > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#193A28]/90 border border-[#4EA77A] text-[10.5px] font-bold text-[#89EBB9] whitespace-nowrap">
                연구비 -{discountSummary.totalDiscountPct}%
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 text-xs font-mono-num tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#7BE3B0]">
                <Award className="w-3.5 h-3.5" />
                <strong>{fame.toLocaleString()}</strong>
              </span>
              <span className="inline-flex items-center gap-1 text-[#F5D689]">
                <Coins className="w-3.5 h-3.5" />
                <strong>{gold.toLocaleString()}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded border border-[#6E593F] bg-[#211A14]/90 text-[#DEC7A0] hover:text-white hover:border-[#E5C16C] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Stitched-Leather Container Row */}
        <div className="relative z-10 flex-1 min-h-0 flex overflow-hidden">
          <LeatherStitchRail side="left" />

          {/* Center Work Area */}
          <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
            {/* Hanmal Underline Tab Navigation Bar */}
            <div className="shrink-0 flex items-stretch border-b border-[#6C5D4A]/80 bg-[#2C261F]/70 px-2 sm:px-4 overflow-x-auto no-scrollbar">
              {(['GUKGI1', 'GUKGI2', 'GUKGI3', 'SINGI', 'BENEFIT'] as const).map((tabId, idx) => {
                const active = activeTab === tabId;
                const info = TAB_THEME[tabId];
                const benefitCur = GUKGI_BENEFIT_OPTIONS.reduce(
                  (s, o) => s + (gukgiBenefitLevels?.[o.id] ?? 0),
                  0
                );
                const benefitMax = GUKGI_BENEFIT_OPTIONS.reduce((s, o) => s + o.maxLevel, 0);
                const prog =
                  tabId === 'SINGI'
                    ? `${RELIC_TREE_BUILDING_IDS.reduce((s, b) => s + (buildings[b] ?? 0), 0)}Lv`
                    : tabId === 'BENEFIT'
                    ? `${benefitCur}/${benefitMax}`
                    : `${groupInvested[tabId].cur}/${groupInvested[tabId].max}`;
                return (
                  <button
                    key={tabId}
                    type="button"
                    data-testid={`chiso-gukgi-tab-${tabId.toLowerCase()}`}
                    onClick={() => handleSelectTab(tabId)}
                    className={`relative px-3.5 sm:px-5 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors flex items-center gap-1.5 ${
                      idx > 0 ? 'border-l border-[#5D5040]/55' : ''
                    } ${
                      active
                        ? 'text-[#FFF7E2] bg-gradient-to-b from-[#453D34]/65 to-[#574D40]/45'
                        : 'text-[#B5A58E] hover:text-[#EFE2CA]'
                    }`}
                  >
                    <span>{info.label}</span>
                    <span
                      className="text-[10px] font-mono-num px-1 rounded bg-black/25"
                      style={{ color: active ? info.accentHex : '#9A8B76' }}
                    >
                      {prog}
                    </span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 inset-x-0 h-[3px] bg-[#E8DFCB] shadow-[0_0_8px_rgba(255,244,214,0.65)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div className="shrink-0 px-4 py-1.5 bg-[#2A2013]/95 border-b border-[#8D6C3E] text-xs font-semibold text-[#FFE5A3] flex items-center justify-between gap-2">
                <span>{feedback}</span>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="text-[#D9C39D] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Split Content: Benefit Panel OR Left Orthogonal Tech Tree + Right Ivory Parchment Scroll */}
            {activeTab === 'BENEFIT' ? (
              <GukgiBenefitPanel
                gold={gold}
                fame={fame}
                strategyTechLevels={strategyTechLevels}
                gukgiBenefitLevels={gukgiBenefitLevels}
                onUpgradeGukgiBenefit={onUpgradeGukgiBenefit}
              />
            ) : (
            <div className="flex-1 min-h-0 overflow-y-auto @3xl:overflow-hidden flex flex-col @3xl:flex-row gap-3 p-2.5 sm:p-4">
              {/* LEFT: Connected Orthogonal Diamond Tech Tree */}
              <div className="w-full @3xl:w-[53%] min-h-[380px] sm:min-h-[430px] @3xl:h-full relative rounded border border-[#5B4B39]/75 bg-[#201A14]/55 shadow-inner overflow-hidden shrink-0 @3xl:shrink">
                {/* Subtle Blueprint Grid Watermark */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 50% 45%, rgba(212,168,83,0.16) 0%, transparent 70%)',
                  }}
                />
                <div className="relative z-10 px-3 pt-2 flex items-center justify-between text-[10.5px] text-[#C8B89E]">
                  <span className="font-bold text-[#EED9AF]">
                    {activeTab === 'SINGI'
                      ? '치소 핵심 시설 · 4대 신기 전승도'
                      : `${theme.badgeText} 계통도 · 다이아 노드를 눌러 상세 연구`}
                  </span>
                  <span className="hidden sm:inline text-[#A8967B]">
                    실선: 선행 필수 · 점선: 연관 계통
                  </span>
                </div>

                {/* Orthogonal Tree Canvas */}
                <div className="relative w-full h-[350px] sm:h-[400px] @3xl:h-[calc(100%-28px)]">
                  {renderConnectors()}

                  {activeTab !== 'SINGI' ? (
                    activeTechList.map((def) => {
                      const pos = TECH_TREE_COORDS[def.id] ?? { x: 50, y: 50 };
                      const curLv = strategyTechLevels[def.id] ?? 0;
                      const isMax = curLv >= def.maxLevel;
                      const unlocked =
                        !def.prerequisiteId || (strategyTechLevels[def.prerequisiteId] ?? 0) >= 1;
                      const isSelected =
                        !selectedBuildingId && !selectedSingiId && selectedTechId === def.id;

                      return (
                        <div
                          key={def.id}
                          style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
                        >
                          <DiamondMedallion
                            bgHex={theme.diamondBg}
                            borderHex={theme.diamondBorder}
                            selected={isSelected}
                            unlocked={unlocked}
                            isInvested={curLv > 0}
                            isMax={isMax}
                            imageUrl={def.portraitUrl}
                            levelLabel={`${curLv}/${def.maxLevel}`}
                            title={`${def.title} (${def.hanja}) Lv.${curLv}/${def.maxLevel}`}
                            onClick={() => {
                              setSelectedBuildingId(null);
                              setSelectedSingiId(null);
                              setSelectedTechId(def.id);
                            }}
                          />
                          <span
                            className={`mt-0.5 text-[10px] font-bold whitespace-nowrap px-1 rounded ${
                              isSelected
                                ? 'bg-[#3A2B16]/95 text-[#FFE79E]'
                                : 'bg-[#17120D]/75 text-[#E5D5BA]'
                            }`}
                          >
                            {def.title}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <>
                      {RELIC_TREE_BUILDING_IDS.map((bid) => {
                        const b = CASTLE_BUILDINGS[bid];
                        const pos = BUILDING_NODE_COORDS[bid];
                        const lv = buildings[bid] ?? 0;
                        const isMax = lv >= b.maxLevel;
                        const isSelected = selectedBuildingId === bid;
                        const iconNode =
                          bid === 'grand_citadel' ? (
                            <Crown className="w-5 h-5 text-[#F6D678]" />
                          ) : bid === 'imperial_forge' ? (
                            <Hammer className="w-5 h-5 text-[#F6D678]" />
                          ) : bid === 'merchant_guild' ? (
                            <Coins className="w-5 h-5 text-[#F6D678]" />
                          ) : (
                            <Shield className="w-5 h-5 text-[#F6D678]" />
                          );
                        return (
                          <div
                            key={bid}
                            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                            className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
                          >
                            <DiamondMedallion
                              bgHex="#2B3D28"
                              borderHex="#9DC67A"
                              selected={isSelected}
                              unlocked
                              isInvested={lv > 0}
                              isMax={isMax}
                              fallbackIcon={iconNode}
                              levelLabel={`${lv}/${b.maxLevel}`}
                              title={`${b.name} Lv.${lv}/${b.maxLevel}`}
                              onClick={() => {
                                setSelectedSingiId(null);
                                setSelectedBuildingId(bid);
                              }}
                            />
                            <span
                              className={`mt-0.5 text-[10px] font-bold whitespace-nowrap px-1 rounded ${
                                isSelected
                                  ? 'bg-[#3A2B16]/95 text-[#FFE79E]'
                                  : 'bg-[#17120D]/80 text-[#E5D5BA]'
                              }`}
                            >
                              {b.name}
                            </span>
                          </div>
                        );
                      })}

                      {SINGI_PILLAR_DEFS.map((pillar) => {
                        const count = singiCounts[pillar.id];
                        const isSelected = selectedSingiId === pillar.id;
                        const iconNode =
                          pillar.id === 'REGIMENT' ? (
                            <Shield className="w-5 h-5 text-[#F6D678]" />
                          ) : pillar.id === 'FLAG' ? (
                            <Flag className="w-5 h-5 text-[#9EE8C0]" />
                          ) : pillar.id === 'WAR_ART' ? (
                            <ScrollText className="w-5 h-5 text-[#88C6FA]" />
                          ) : (
                            <Sparkles className="w-5 h-5 text-[#E5C1FF]" />
                          );
                        return (
                          <div
                            key={pillar.id}
                            style={{ left: `${pillar.x}%`, top: `${pillar.y}%` }}
                            className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
                          >
                            <DiamondMedallion
                              bgHex="#1C4B2C"
                              borderHex="#72B986"
                              selected={isSelected}
                              unlocked
                              isInvested={count > 0}
                              isMax={false}
                              fallbackIcon={iconNode}
                              levelLabel={`${count}종`}
                              title={pillar.title}
                              onClick={() => {
                                setSelectedBuildingId(null);
                                setSelectedSingiId(pillar.id);
                              }}
                            />
                            <span
                              className={`mt-0.5 text-[10px] font-bold whitespace-nowrap px-1 rounded ${
                                isSelected
                                  ? 'bg-[#3A2B16]/95 text-[#FFE79E]'
                                  : 'bg-[#17120D]/80 text-[#E5D5BA]'
                              }`}
                            >
                              {pillar.title}
                            </span>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              </div>

              {/* RIGHT: Rolled Ivory Parchment Scroll Inspector */}
              <div className="w-full @3xl:w-[47%] flex flex-col min-h-0 relative pb-3">
                {/* Scroll Roller Bar Top */}
                <div className="relative h-3.5 mx-0.5 rounded-full bg-gradient-to-b from-[#E5CF9F] via-[#B89254] to-[#74562B] border border-[#5B4220] shadow-md flex items-center justify-center z-20 shrink-0">
                  <div className="h-full w-24 sm:w-28 bg-gradient-to-b from-[#2B436B] to-[#1A2B48] border-x-2 border-[#E2C27A] flex items-center justify-center text-[9px] font-bold tracking-[0.2em] text-[#EBD18E]">
                    漢 · 策
                  </div>
                </div>

                {/* Aged Parchment Sheet */}
                <div className="relative mx-2 flex-1 min-h-0 flex flex-col justify-between bg-gradient-to-b from-[#E7DCC7] via-[#DDD0B6] to-[#D1C2A3] border-x border-b border-[#8C7654] shadow-[0_14px_34px_rgba(0,0,0,0.62)] text-[#251A10] px-3.5 sm:px-4 pt-3 pb-6 overflow-y-auto">
                  {/* Top Emblem + Title + Cost + Status */}
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={inspectActiveSelection}
                          title="상세 도감 보기"
                          className="shrink-0 cursor-pointer"
                        >
                          <DiamondMedallion
                            bgHex={theme.diamondBg}
                            borderHex={theme.diamondBorder}
                            selected={false}
                            unlocked
                            isInvested={false}
                            isMax={false}
                            imageUrl={selectedBuilding || selectedSingi ? undefined : selectedTech.portraitUrl}
                            fallbackIcon={
                              selectedBuilding ? (
                                <Crown className="w-6 h-6 text-[#F5D67B]" />
                              ) : (
                                <Sparkles className="w-6 h-6 text-[#F5D67B]" />
                              )
                            }
                            levelLabel={
                              selectedBuilding
                                ? `${selectedBuildingLv}/${selectedBuilding.maxLevel}`
                                : selectedSingi
                                ? `${singiCounts[selectedSingi.id]}종`
                                : `${activeTechLv}/${selectedTech.maxLevel}`
                            }
                            title="상세 보기"
                            sizeClass="w-12 h-12"
                          />
                        </button>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <h3 className="text-base font-black text-[#1E140A] font-display truncate">
                              {selectedBuilding
                                ? selectedBuilding.name
                                : selectedSingi
                                ? selectedSingi.title
                                : selectedTech.title}
                            </h3>
                            <span className="text-xs font-semibold text-[#5C4933]">
                              (
                              {selectedBuilding
                                ? '치소 중추 시설'
                                : selectedSingi
                                ? selectedSingi.hanja
                                : selectedTech.hanja}
                              )
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="font-bold text-[#3B2A1A]">개발수요</span>
                            <span className="px-1.5 py-0.5 rounded bg-[#B8A787] border border-[#8A7858] text-[#1F150B] font-bold leading-none">
                              {selectedBuilding
                                ? '치소 증축'
                                : selectedSingi
                                ? '전당 해금'
                                : selectedTech.statAttribute ?? '핵심 국기'}
                            </span>
                            {!selectedBuilding && !selectedSingi && techPreDef && (
                              <span
                                className={`text-[10.5px] font-bold ${
                                  techPreMet ? 'text-[#215C3C]' : 'text-[#8E241C]'
                                }`}
                              >
                                · 선행: {techPreDef.title} Lv.1
                              </span>
                            )}
                          </div>

                          {/* Cost & Status Row */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            {selectedBuilding && selectedBuildingCost ? (
                              <div className="text-[11px] font-mono-num font-bold text-[#3E2A14]">
                                {isBuildingMax
                                  ? '최고 단계 도달'
                                  : `은${selectedBuildingCost.gold} · 목${selectedBuildingCost.wood} · 철${selectedBuildingCost.iron} · 석${selectedBuildingCost.stone}`}
                              </div>
                            ) : selectedSingi ? (
                              <div className="text-[11px] font-bold text-[#3E2A14]">
                                병종·신기 전당에서 해금·강화
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-num font-extrabold text-[#2B3E5E]">
                                {isTechMax ? (
                                  <span>연구 마스터 완료</span>
                                ) : (
                                  <>
                                    <span className="inline-flex items-center gap-0.5 text-[#1F5439]">
                                      <Award className="w-3.5 h-3.5" />
                                      위명 {techCost.fameCost.toLocaleString()}
                                    </span>
                                    <span className="inline-flex items-center gap-0.5 text-[#7A5113]">
                                      <Coins className="w-3.5 h-3.5" />
                                      은화 {techCost.goldCost.toLocaleString()}
                                    </span>
                                    {techCost.discountPct > 0 && (
                                      <span className="text-[10px] text-[#6E5C45] line-through">
                                        {techCost.baseGoldCost.toLocaleString()}
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                            )}

                            <span className={`text-xs font-black whitespace-nowrap ${scrollStatusClass}`}>
                              {scrollStatusLabel}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Top-Right Hourglass Rank Indicator */}
                      <div className="shrink-0 flex items-center gap-1 text-xs font-mono-num font-black text-[#6E3E16]">
                        <Hourglass className="w-4 h-4 text-[#8C5B21]" />
                        <span>
                          {selectedBuilding
                            ? `${selectedBuildingLv}/${selectedBuilding.maxLevel}`
                            : selectedSingi
                            ? `${singiCounts[selectedSingi.id]}종`
                            : `${activeTechLv}/${selectedTech.maxLevel}`}
                        </span>
                      </div>
                    </div>

                    {/* Recessed Description Box */}
                    <div className="rounded bg-[#C5B69A]/70 border border-[#A29172] px-3 py-2 text-xs leading-relaxed text-[#24190E]">
                      <span className="font-black text-[#1A120A]">설명: </span>
                      {selectedBuilding
                        ? selectedBuilding.summary
                        : selectedSingi
                        ? selectedSingi.desc
                        : selectedTech.description}
                    </div>

                    {/* Recessed Effect Box */}
                    <div className="rounded bg-[#C5B69A]/70 border border-[#A29172] px-3 py-2 text-xs leading-relaxed text-[#1A3D28] font-bold">
                      <span className="text-[#1A120A]">효과: </span>
                      {selectedBuilding
                        ? selectedBuilding.effectPerLevel
                        : selectedSingi
                        ? selectedSingi.effect
                        : `${selectedTech.effectPerLevelLabel}${
                            activeTechLv > 0 ? ` (현재 Lv.${activeTechLv} 누적 적용 중)` : ''
                          }`}
                    </div>

                    {/* Researcher Selection Section (무장선택 2 Slots) */}
                    <div className="pt-1 space-y-2">
                      <div
                        className="px-2.5 py-1 text-xs font-black text-[#17283D] flex items-center justify-between"
                        style={{
                          background:
                            'linear-gradient(90deg, rgba(133,154,180,0.65) 0%, rgba(133,154,180,0.08) 85%)',
                        }}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span className="inline-block w-2.5 h-2.5 rotate-45 bg-[#2B4C73] border border-[#DCE9F7]" />
                          무장선택
                        </span>
                        <span className="text-[10.5px] font-bold text-[#223F61]">
                          연구원 절감 -{discountSummary.researcherDiscountPct}% (총 -
                          {discountSummary.totalDiscountPct}%)
                        </span>
                      </div>

                      <div className="flex items-center justify-around gap-3 px-2">
                        {([0, 1] as const).map((slotIdx) => {
                          const assignedId = strategyTechOfficers[slotIdx];
                          const assignedHero = assignedId ? roster[assignedId] : undefined;
                          const tpl = assignedId ? HERO_TEMPLATES[assignedId] : undefined;
                          const dom = assignedHero ? getHeroDomesticStats(assignedHero) : null;
                          const tplInt = ((tpl?.baseStats.int ?? 50) + (assignedHero?.allocatedStats?.int ?? 0));
                          const heroInt = assignedHero && dom
                            ? Math.max(tplInt, dom.int)
                            : 0;
                          const isPicking = pickingOfficerSlot === slotIdx;

                          return (
                            <div key={slotIdx} className="flex flex-col items-center gap-1 relative">
                              <button
                                type="button"
                                disabled={!onAssignTechOfficer || Object.keys(roster).length === 0}
                                onClick={() =>
                                  setPickingOfficerSlot((prev) =>
                                    prev === slotIdx ? null : slotIdx
                                  )
                                }
                                title={
                                  assignedHero
                                    ? `${tpl?.name ?? assignedId} (클릭해 연구원 교체)`
                                    : `${slotIdx + 1}번 연구 슬롯에 무장 배속`
                                }
                                className={`relative w-16 h-16 sm:w-[70px] sm:h-[70px] rounded border-2 overflow-hidden transition-all flex items-center justify-center ${
                                  isPicking
                                    ? 'border-[#1E4B7A] ring-2 ring-[#2C68A6] bg-[#CBB994]'
                                    : assignedHero
                                    ? 'border-[#B58B3B] bg-[#2D2216] shadow cursor-pointer hover:brightness-110'
                                    : 'border-[#9F8859] bg-[#B4A37F]/75 cursor-pointer hover:border-[#6F5327]'
                                }`}
                              >
                                {assignedHero && tpl ? (
                                  <>
                                    <SmartImg
                                      src={tpl.portraitUrl}
                                      alt={tpl.name}
                                      className="w-full h-full object-cover object-top"
                                    />
                                    <span className="absolute inset-x-0 bottom-0 bg-black/84 text-[9.5px] font-bold text-[#FFE8B3] text-center truncate px-0.5 py-[1px]">
                                      {tpl.name}
                                    </span>
                                  </>
                                ) : (
                                  <div className="flex flex-col items-center justify-center text-[#786848]">
                                    <UserPlus className="w-6 h-6 opacity-80" />
                                    <span className="text-[9.5px] font-bold mt-0.5">배속</span>
                                  </div>
                                )}
                              </button>

                              {assignedHero && dom ? (
                                <div className="flex items-center gap-1 text-[10px] font-mono-num font-bold text-[#3B2A1A]">
                                  <span>
                                    지{heroInt}·정{dom.pol}
                                  </span>
                                  {onAssignTechOfficer && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setFeedback(onAssignTechOfficer(slotIdx, null))
                                      }
                                      title="배속 해제"
                                      className="px-1 rounded bg-[#A64035] text-white text-[9px] hover:bg-[#C04A3D] cursor-pointer"
                                    >
                                      해제
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[10px] text-[#5B4934] font-semibold">
                                  슬롯 {slotIdx + 1}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Inline Hero Picker Drawer inside Scroll */}
                      {pickingOfficerSlot !== null && onAssignTechOfficer && (
                        <div className="rounded border border-[#847254] bg-[#C8B899] p-2 space-y-1.5 shadow-inner">
                          <div className="flex items-center justify-between text-[11px] font-black text-[#261A0F]">
                            <span>연구원 {pickingOfficerSlot + 1}번 슬롯 무장 배속 (지력·정치 순)</span>
                            <button
                              type="button"
                              onClick={() => setPickingOfficerSlot(null)}
                              className="px-1.5 py-0.5 rounded bg-[#8C7654] text-white text-[10px] cursor-pointer"
                            >
                              닫기
                            </button>
                          </div>
                          <div className="max-h-28 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-1.5 pr-1">
                            {rankedResearchCandidates.map((cand) => (
                              <button
                                key={cand.hero.id}
                                type="button"
                                onClick={() => {
                                  const msg = onAssignTechOfficer(pickingOfficerSlot, cand.hero.id);
                                  setFeedback(msg);
                                  setPickingOfficerSlot(null);
                                }}
                                className={`flex items-center gap-1.5 p-1 rounded border text-left cursor-pointer transition-colors ${
                                  cand.assignedIdx === pickingOfficerSlot
                                    ? 'bg-[#2B436B] border-[#1A2942] text-white'
                                    : 'bg-[#E1D4BB] hover:bg-[#EFE4CE] border-[#9A8767] text-[#24190E]'
                                }`}
                              >
                                {cand.portraitUrl && (
                                  <SmartImg
                                    src={cand.portraitUrl}
                                    alt={cand.name}
                                    className="w-7 h-7 rounded object-cover object-top shrink-0 border border-[#7A6340]"
                                  />
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="text-[10.5px] font-bold truncate">{cand.name}</div>
                                  <div className="text-[9.5px] font-mono-num opacity-85 truncate">
                                    지{cand.heroInt} · 정{cand.pol}
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <p className="text-[11px] leading-snug text-[#3D2E1E]">
                        <strong className="text-[#1F150B]">비고:</strong> 배속 무장의 지력·정치 속성이 높을수록 국기·기술 연구에 소모되는 위명과 은화가 감소합니다.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Overlapping Ornamental Confirm / Research Button (Matching Hanmal Bottom-Right CTA) */}
                <div className="flex justify-end pr-4 -mt-4 relative z-30 shrink-0">
                  {selectedSingi ? (
                    onOpenTroopHall ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenTroopHall();
                        }}
                        className="px-6 py-2 rounded-md border-2 border-[#D2B26E] bg-gradient-to-b from-[#988A73] via-[#7A6D57] to-[#574C3A] hover:brightness-110 text-sm font-black text-[#FFF7E2] shadow-[0_6px_16px_rgba(0,0,0,0.65)] cursor-pointer whitespace-nowrap"
                      >
                        확인 · 병종·신기 열기
                      </button>
                    ) : (
                      <span className="px-5 py-2 rounded-md border border-[#8E7B59] bg-[#6A5E4B] text-xs font-bold text-[#EFE4CE]">
                        병종·신기 탭 참조
                      </span>
                    )
                  ) : selectedBuilding ? (
                    <button
                      type="button"
                      disabled={!canUpgradeSelectedBuilding}
                      onClick={() => {
                        if (!onUpgradeBuilding) return;
                        onUpgradeBuilding(selectedBuilding.id);
                        setFeedback(`${selectedBuilding.name} 증축을 진행했습니다.`);
                      }}
                      className={`px-6 py-2 rounded-md border-2 text-sm font-black shadow-[0_6px_16px_rgba(0,0,0,0.65)] whitespace-nowrap transition-all ${
                        canUpgradeSelectedBuilding
                          ? 'border-[#F2CE74] bg-gradient-to-b from-[#DFB45C] to-[#9B6D23] hover:brightness-110 text-[#191108] cursor-pointer'
                          : 'border-[#736451] bg-[#5E5242] text-[#C8BBA4] cursor-not-allowed'
                      }`}
                    >
                      {isBuildingMax ? '증축 완료' : '확인 · 시설 증축'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canResearchSelected}
                      onClick={() => {
                        if (!onResearchTech) return;
                        setFeedback(onResearchTech(selectedTech.id));
                      }}
                      className={`px-6 py-2 rounded-md border-2 text-sm font-black shadow-[0_6px_16px_rgba(0,0,0,0.65)] whitespace-nowrap transition-all ${
                        canResearchSelected
                          ? 'border-[#F2CE74] bg-gradient-to-b from-[#DFB45C] to-[#9B6D23] hover:brightness-110 text-[#191108] cursor-pointer'
                          : 'border-[#736451] bg-[#5E5242] text-[#C8BBA4] cursor-not-allowed'
                      }`}
                    >
                      {isTechMax
                        ? '마스터 완료'
                        : !techPreMet
                        ? '선행 기술 필요'
                        : '확인 · 연구 진행'}
                    </button>
                  )}
                </div>
              </div>
            </div>
            )}
          </div>

          <LeatherStitchRail side="right" />
        </div>
      </div>
    </div>
  );
};
