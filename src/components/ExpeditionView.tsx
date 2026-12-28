import React, { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  Swords,
  Shield,
  Flame,
  Users,
  Coins,
  Award,
  Gem,
  Sparkles,
  MapPin,
  Skull,
  Eye,
  X,
  Trees,
  Mountain,
  Droplets,
  Castle,
  BookOpen,
  Crown,
  Zap,
  Flag,
} from 'lucide-react';
import {
  evaluateMissionThreatForecast,
  evaluateSquadDoctrineResonance,
} from '../utils/rpgMajorWave2';
import {
  computeCampaignModifiers,
  evaluateCampaignThreat,
  evaluateFormationMatchup,
  loadCampaignTactics,
  saveCampaignTactics,
  type CampaignTacticsState,
} from '../utils/tacticalExpansion2026';
import { computeExpeditionSupplyCost } from '../systems/domestic/lordFinanceSystem';
import {
  BACKDROP_WAR_MAP,
  CITADEL_EDICTS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  SKILLS,
  MASTER_TREASURE_MATERIALS,
  TERRAIN_INFO,
  TRAITS,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
  EXPEDITION_RATION_MODES,
  scaleMissionToDifficulty,
} from '../data/gameData';
import {
  CitadelEdictId,
  ExpeditionRationMode,
  FormationId,
  FormationSlot,
  MissionCategory,
  MissionDef,
  MissionDifficulty,
  SkillDef,
  TerrainType,
  GameSaveState,
} from '../types/game';
import {
  calculateEnemyDerived,
  getMissionMasterTreasureDropInfo,
  getSkillDisplayName,
  getSkillEffectiveSpCost,
  getSkillGradeBadgeLabel,
  getSkillLevelBadgeText,
  getSkillLevelSystem,
} from '../utils/combatMath';
import {
  SPECIAL_ENEMY_ARCHETYPES,
  resolveBossMechanicForMission,
} from '../data/bossMechanicsData';
import { canSweepMission, evaluateExpeditionMatchup } from '../utils/progressionLogic';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait } from './HeroPortrait';
import { SmartImg } from './SmartImg';
import { TacticalGuideModal } from './TacticalGuideModal';
import { CampaignDifficultyModal } from './CampaignDifficultyModal';
import { TowerArenaPanel } from './TowerArenaPanel';
import { UnificationMapPanel } from './UnificationMapPanel';

interface ExpeditionViewProps {
  missions: MissionDef[];
  formationSlots: FormationSlot[];
  activeCitadelEdicts?: CitadelEdictId[];
  saveState?: GameSaveState;
  initialViewMode?: 'THEATER' | 'TOWER' | 'UNIFICATION';
  compact?: boolean;
  compactLandscape?: boolean;
  onRefreshMissions: () => void;
  onStartBattle: (mission: MissionDef) => void;
  onSweepMission?: (mission: MissionDef) => string;
  onChangeRationMode?: (mode: ExpeditionRationMode) => void;
  onPatrolProvince?: (provinceId: string) => string;
  onPacifyProvince?: (provinceId: string) => string;
  onDevelopProvince?: (provinceId: string) => string;
  onOpenCastleManager?: (provinceId: string) => void;
}

const NORMAL_DIFFICULTIES: MissionDifficulty[] = [1, 2, 3, 4, 5];
const NIGHTMARE_DIFFICULTIES: MissionDifficulty[] = [6, 7, 8, 9, 10];
const MYTHIC_DIFFICULTIES: MissionDifficulty[] = [11, 12, 13, 14, 15];

const DIFFICULTY_META: Record<
  MissionDifficulty,
  { roman: string; pinRoman: string; label: string; color: string; pinBg: string; ringColor: string }
> = {
  1: {
    roman: '',
    pinRoman: '초급',
    label: '초급',
    color: '#5ED098',
    pinBg: 'from-[#1B3A2C] to-[#12241C]',
    ringColor: 'rgba(94, 208, 152, 0.5)',
  },
  2: {
    roman: '',
    pinRoman: '중급',
    label: '중급',
    color: '#6BB5F5',
    pinBg: 'from-[#182E49] to-[#101E30]',
    ringColor: 'rgba(107, 181, 245, 0.5)',
  },
  3: {
    roman: '',
    pinRoman: '고급',
    label: '고급',
    color: '#F2C15A',
    pinBg: 'from-[#3B2A14] to-[#23180B]',
    ringColor: 'rgba(242, 193, 90, 0.55)',
  },
  4: {
    roman: '',
    pinRoman: '패왕',
    label: '패왕',
    color: '#F06A59',
    pinBg: 'from-[#421B18] to-[#27100E]',
    ringColor: 'rgba(240, 106, 89, 0.6)',
  },
  5: {
    roman: '',
    pinRoman: '폐업',
    label: '폐업',
    color: '#E879F9',
    pinBg: 'from-[#3D1236] to-[#210A1E]',
    ringColor: 'rgba(232, 121, 249, 0.6)',
  },
  6: {
    roman: '',
    pinRoman: '악1',
    label: '악몽 1',
    color: '#FB7185',
    pinBg: 'from-[#48121D] to-[#260910]',
    ringColor: 'rgba(251, 113, 133, 0.65)',
  },
  7: {
    roman: '',
    pinRoman: '악2',
    label: '악몽 2',
    color: '#F43F5E',
    pinBg: 'from-[#511120] to-[#2B0811]',
    ringColor: 'rgba(244, 63, 94, 0.68)',
  },
  8: {
    roman: '',
    pinRoman: '악3',
    label: '악몽 3',
    color: '#EF4444',
    pinBg: 'from-[#5A1116] to-[#2F080A]',
    ringColor: 'rgba(239, 68, 68, 0.72)',
  },
  9: {
    roman: '',
    pinRoman: '악4',
    label: '악몽 4',
    color: '#F97316',
    pinBg: 'from-[#551D0F] to-[#2C0E06]',
    ringColor: 'rgba(249, 115, 22, 0.75)',
  },
  10: {
    roman: '',
    pinRoman: '악5',
    label: '악몽 5',
    color: '#FF4D6D',
    pinBg: 'from-[#640D22] to-[#30040E]',
    ringColor: 'rgba(255, 77, 109, 0.85)',
  },
  11: {
    roman: '',
    pinRoman: '신1',
    label: '신화 1',
    color: '#A78BFA',
    pinBg: 'from-[#3B1E66] to-[#1D0F36]',
    ringColor: 'rgba(167, 139, 250, 0.85)',
  },
  12: {
    roman: '',
    pinRoman: '신2',
    label: '신화 2',
    color: '#C084FC',
    pinBg: 'from-[#4C1D7A] to-[#260D40]',
    ringColor: 'rgba(192, 132, 252, 0.85)',
  },
  13: {
    roman: '',
    pinRoman: '신3',
    label: '신화 3',
    color: '#E879F9',
    pinBg: 'from-[#5D1A75] to-[#2D0B3B]',
    ringColor: 'rgba(232, 121, 249, 0.85)',
  },
  14: {
    roman: '',
    pinRoman: '초월',
    label: '초월',
    color: '#FACC15',
    pinBg: 'from-[#5C3D0E] to-[#2E1E04]',
    ringColor: 'rgba(250, 204, 21, 0.88)',
  },
  15: {
    roman: '',
    pinRoman: '극한',
    label: '극한',
    color: '#FF6B4A',
    pinBg: 'from-[#7A180D] to-[#3A0904]',
    ringColor: 'rgba(255, 107, 74, 0.92)',
  },
};

const RARITY_META: Record<string, { label: string; color: string }> = {
  COMMON: { label: '일반', color: '#C2BCB2' },
  RARE: { label: '희귀', color: '#63B3ED' },
  EPIC: { label: '영웅', color: '#BA85E8' },
  LEGENDARY: { label: '전설', color: '#F2C15A' },
  MYTHIC: { label: '신화', color: '#FF6B4A' },
};

const RECON_TERRAIN_ICONS: Record<TerrainType, React.ReactNode> = {
  PLAIN: null,
  FOREST: <Trees className="w-3 h-3 text-[#5ED098]" />,
  MOUNTAIN: <Mountain className="w-3 h-3 text-[#D6B084]" />,
  RIVER: <Droplets className="w-3 h-3 text-[#63B3ED]" />,
  WATERSIDE: <Droplets className="w-3 h-3 text-[#5EEAD4]" />,
  SWAMP: <Trees className="w-3 h-3 text-[#8AA058]" />,
  FORTRESS: <Castle className="w-3 h-3 text-[#F2C15A]" />,
  SCORCHED: <Flame className="w-3 h-3 text-[#FF7664]" />,
};

const THEATERS: {
  id: MissionCategory;
  title: string;
  tagline: string;
  accent: string;
  tabActive: string;
  routeStroke: string;
  coords: { x: number; y: number }[];
  icon: React.ReactNode;
}[] = [
  {
    id: 'STANDARD',
    title: '일반 전장',
    tagline: '중원 군벌 토벌 · 정규 및 악몽 전역',
    accent: '#5ED098',
    tabActive: 'border-[#5ED098] bg-[#192B23] text-[#E6FFF2]',
    routeStroke: '#5ED098',
    coords: [
      { x: 13, y: 66 },
      { x: 28, y: 27 },
      { x: 43, y: 66 },
      { x: 58, y: 27 },
      { x: 73, y: 66 },
      { x: 87, y: 29 },
    ],
    icon: <Shield className="w-4 h-4" />,
  },
  {
    id: 'HERO_PATH',
    title: '영웅의 길',
    tagline: '천하 명장 대결 · 무신 극한 시련',
    accent: '#F2C15A',
    tabActive: 'border-[#F2C15A] bg-[#2D2212] text-[#FFF4DC]',
    routeStroke: '#F2C15A',
    coords: [
      { x: 13, y: 29 },
      { x: 28, y: 66 },
      { x: 43, y: 27 },
      { x: 58, y: 66 },
      { x: 73, y: 27 },
      { x: 87, y: 64 },
    ],
    icon: <Flame className="w-4 h-4" />,
  },
  {
    id: 'PEOPLES_REBELLION',
    title: '백성들의 난',
    tagline: '민란 진압 · 천하대란 공성전',
    accent: '#6BB5F5',
    tabActive: 'border-[#6BB5F5] bg-[#162538] text-[#E8F4FF]',
    routeStroke: '#6BB5F5',
    coords: [
      { x: 13, y: 56 },
      { x: 28, y: 26 },
      { x: 43, y: 67 },
      { x: 58, y: 27 },
      { x: 73, y: 66 },
      { x: 87, y: 29 },
    ],
    icon: <Users className="w-4 h-4" />,
  },
  {
    id: 'HUNTING_GROUND',
    title: '사냥터 · 비경',
    tagline: '병서·재련석·공훈인장·장비 특화 수련장',
    accent: '#FB7185',
    tabActive: 'border-[#FB7185] bg-[#31131B] text-[#FFE8ED]',
    routeStroke: '#FB7185',
    coords: [
      { x: 13, y: 65 },
      { x: 28, y: 27 },
      { x: 43, y: 66 },
      { x: 58, y: 27 },
      { x: 73, y: 65 },
      { x: 87, y: 29 },
    ],
    icon: <Skull className="w-4 h-4" />,
  },
];

export const ExpeditionView: React.FC<ExpeditionViewProps> = ({
  missions,
  formationSlots,
  activeCitadelEdicts = [],
  saveState,
  initialViewMode,
  compact = false,
  compactLandscape = false,
  onRefreshMissions,
  onStartBattle,
  onSweepMission,
  onChangeRationMode,
  onPatrolProvince,
  onPacifyProvince,
  onDevelopProvince,
  onOpenCastleManager,
}) => {
  const { inspectEnemy, inspectSkill, inspectGeneric } = useDetailInspect();
  const [viewMode, setViewMode] = useState<'THEATER' | 'TOWER' | 'UNIFICATION'>(
    initialViewMode ?? 'THEATER'
  );
  useEffect(() => {
    if (initialViewMode) {
      setViewMode(initialViewMode);
    }
  }, [initialViewMode]);
  const [selectedCategory, setSelectedCategory] = useState<MissionCategory>('STANDARD');
  const [selectedMissionId, setSelectedMissionId] = useState<string>(missions[0]?.id ?? '');
  const [difficultyOverride, setDifficultyOverride] = useState<Record<string, MissionDifficulty>>({});
  const [inspectedEnemyIdx, setInspectedEnemyIdx] = useState<number>(0);
  const [showReconModal, setShowReconModal] = useState<boolean>(false);
  const [reconTile, setReconTile] = useState<{ x: number; y: number } | null>(null);
  const [showTacticalGuide, setShowTacticalGuide] = useState<boolean>(false);
  const [showCampaignDifficulty, setShowCampaignDifficulty] = useState<boolean>(false);
  const [campaignTactics, setCampaignTactics] = useState<CampaignTacticsState>(() =>
    loadCampaignTactics()
  );
  const [sweepFeedback, setSweepFeedback] = useState<string | null>(null);
  const [diffTierGroup, setDiffTierGroup] = useState<'NORMAL' | 'NIGHTMARE' | 'MYTHIC'>('NORMAL');
  const isCompactMode = compact || compactLandscape;
  const campaignMods = useMemo(
    () => computeCampaignModifiers(campaignTactics),
    [campaignTactics]
  );
  const handleUpdateCampaignTactics = (next: CampaignTacticsState) => {
    setCampaignTactics(saveCampaignTactics(next));
  };

  const groupedMissions = useMemo(() => {
    const map: Record<MissionCategory, MissionDef[]> = {
      STANDARD: [],
      HERO_PATH: [],
      PEOPLES_REBELLION: [],
      HUNTING_GROUND: [],
    };
    for (const m of missions) {
      const cat: MissionCategory = m.category ?? 'STANDARD';
      if (map[cat]) map[cat].push(m);
    }
    for (const cat of Object.keys(map) as MissionCategory[]) {
      map[cat].sort((a, b) => a.difficulty - b.difficulty);
    }
    return map;
  }, [missions]);

  const theaterList = groupedMissions[selectedCategory];

  const baseMission = useMemo(() => {
    return (
      theaterList.find((m) => m.id === selectedMissionId) ??
      theaterList[0] ??
      missions[0]
    );
  }, [theaterList, selectedMissionId, missions]);

  useEffect(() => {
    if (baseMission && baseMission.id !== selectedMissionId) {
      setSelectedMissionId(baseMission.id);
    }
  }, [baseMission, selectedMissionId]);

  const chosenDifficulty = (baseMission
    ? difficultyOverride[baseMission.id] ?? baseMission.difficulty
    : 1) as MissionDifficulty;

  useEffect(() => {
    if (chosenDifficulty >= 11) setDiffTierGroup('MYTHIC');
    else if (chosenDifficulty >= 6) setDiffTierGroup('NIGHTMARE');
    else setDiffTierGroup('NORMAL');
  }, [chosenDifficulty]);

  const selectedMission = useMemo(() => {
    if (!baseMission) return null;
    return scaleMissionToDifficulty(baseMission, chosenDifficulty);
  }, [baseMission, chosenDifficulty]);

  useEffect(() => {
    if (!selectedMission) return;
    const bossIdx = selectedMission.enemies.findIndex((e) => e.isBoss);
    setInspectedEnemyIdx(bossIdx >= 0 ? bossIdx : 0);
    setReconTile(null);
  }, [selectedMission?.id]);

  if (!baseMission || !selectedMission) return null;

  const activeTheater =
    THEATERS.find((t) => t.id === selectedCategory) ?? THEATERS[0];
  const diffMeta = DIFFICULTY_META[selectedMission.difficulty] ?? DIFFICULTY_META[1];
  const rarityMeta = RARITY_META[selectedMission.rewardsPreview.lootTier] ?? RARITY_META.COMMON;
  const safeEnemyIdx = Math.min(inspectedEnemyIdx, Math.max(0, selectedMission.enemies.length - 1));
  const inspectedEnemy = selectedMission.enemies[safeEnemyIdx] ?? selectedMission.enemies[0];
  const inspectedTpl = inspectedEnemy
    ? ENEMY_TEMPLATES[inspectedEnemy.enemyTemplateId] ?? Object.values(ENEMY_TEMPLATES)[0]
    : null;
  const inspectedClass = inspectedEnemy ? TROOP_CLASSES[inspectedEnemy.troopClass] : null;
  const inspectedElem = inspectedTpl ? ELEMENT_INFO[inspectedTpl.element] : null;
  const inspectedDerived = inspectedEnemy
    ? calculateEnemyDerived(
        inspectedEnemy.enemyTemplateId,
        inspectedEnemy.troopClass,
        inspectedEnemy.level,
        inspectedEnemy.isBoss,
        selectedMission.difficulty
      )
    : null;
  const enemySkillLv = inspectedEnemy
    ? (inspectedEnemy.skillGradeLevel ??
        (selectedMission.difficulty >= 5 ? 5 : inspectedEnemy.isBoss ? 3 : 2))
    : 1;
  const inspectedSkills: SkillDef[] = inspectedTpl
    ? [
        ...new Set([
          inspectedTpl.signatureSkillId,
          ...(inspectedEnemy?.equippedSkillIds ?? inspectedTpl.equippedSkillIds),
        ]),
      ]
        .map((id) => SKILLS[id])
        .filter((sk): sk is SkillDef => Boolean(sk))
    : [];

  const enemyFormationId: FormationId = selectedMission.enemyFormationId ?? 'SQUARE';
  const enemyFormationDef = FORMATIONS[enemyFormationId];
  const enemyFormName = enemyFormationDef.name.split(' ')[0];

  const handleSelectTheater = (cat: MissionCategory) => {
    setViewMode('THEATER');
    setSelectedCategory(cat);
    setSweepFeedback(null);
    const firstInCat = groupedMissions[cat][0];
    if (firstInCat) setSelectedMissionId(firstInCat.id);
  };

  const matchupReport = useMemo(
    () => (saveState ? evaluateExpeditionMatchup(saveState, selectedMission) : null),
    [saveState, selectedMission]
  );

  const sweepStatus = useMemo(
    () => (saveState ? canSweepMission(saveState, selectedMission) : null),
    [saveState, selectedMission]
  );

  const activeDoctrines = useMemo(
    () =>
      saveState
        ? evaluateSquadDoctrineResonance(saveState.roster, saveState.deployedIds).filter((d) => d.active)
        : [],
    [saveState]
  );

  const threatForecast = useMemo(
    () =>
      saveState
        ? evaluateMissionThreatForecast(saveState.roster, saveState.deployedIds, selectedMission)
        : null,
    [saveState, selectedMission]
  );

  return (
    <div
      data-testid="expedition-difficulty-hub"
      className="flex-1 min-h-0 h-full @xl:max-h-[860px] flex flex-col rounded-xl bg-[#18120D] border-2 border-[#8E6A3D]/90 shadow-2xl overflow-hidden"
    >
      {/* Top Theater Bar (Wrap-safe on portrait mobile, single scrollable strip on compact landscape) */}
      <div
        className={`shrink-0 flex items-center justify-between gap-1.5 bg-gradient-to-r from-[#24180F] via-[#342316] to-[#24180F] border-b-2 border-[#7E5D36] ${
          compactLandscape
            ? 'px-2 py-1 overflow-x-auto no-scrollbar'
            : compact
            ? 'flex-wrap px-2.5 py-1.5 gap-2'
            : 'flex-wrap px-4 py-2.5 gap-2'
        }`}
      >
        <div className={`flex items-center gap-1.5 min-w-0 ${compactLandscape ? 'flex-nowrap shrink-0' : 'flex-wrap'}`}>
          {THEATERS.map((theater) => {
            const active = viewMode === 'THEATER' && theater.id === selectedCategory;
            return (
              <button
                key={theater.id}
                type="button"
                onClick={() => handleSelectTheater(theater.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border font-bold transition-all cursor-pointer whitespace-nowrap ${
                  compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3.5 py-1.5 text-xs @2xl:text-sm'
                } ${
                  active
                    ? theater.tabActive
                    : 'border-[#3A3025] bg-[#161310]/80 text-[#9F9280] hover:text-[#EAE0D0] hover:border-[#6B5439]'
                }`}
              >
                <span style={{ color: active ? theater.accent : undefined }}>{theater.icon}</span>
                <span>{theater.title}</span>
              </button>
            );
          })}
          {saveState && onSweepMission && (
            <>
              <button
                type="button"
                data-testid="expedition-tower-tab"
                onClick={() => {
                  setViewMode('TOWER');
                  setSweepFeedback(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border font-bold transition-all cursor-pointer whitespace-nowrap ${
                  compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-xs @2xl:text-sm'
                } ${
                  viewMode === 'TOWER'
                    ? 'border-[#F2C15A] bg-[#2D2010] text-[#FFF3D1]'
                    : 'border-[#4D3B24] bg-[#19140E]/90 text-[#DFC48C] hover:text-[#FFF2D6] hover:border-[#C29747]'
                }`}
              >
                <Crown className="w-4 h-4 text-[#F2C15A]" />
                <span>천하비무탑</span>
                <span className="font-mono-num text-[11px] text-[#F2C15A]">
                  ({saveState.highestTowerFloor ?? 0}/30)
                </span>
              </button>

              <button
                type="button"
                data-testid="expedition-unification-tab"
                onClick={() => {
                  setViewMode('UNIFICATION');
                  setSweepFeedback(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border font-bold transition-all cursor-pointer whitespace-nowrap ${
                  compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-xs @2xl:text-sm'
                } ${
                  viewMode === 'UNIFICATION'
                    ? 'border-[#5ED098] bg-[#162C21] text-[#E6FFF2]'
                    : 'border-[#335042] bg-[#141D18]/90 text-[#A7DFC2] hover:text-[#E6FFF2] hover:border-[#5ED098]'
                }`}
              >
                <Flag className="w-4 h-4 text-[#5ED098]" />
                <span>천하통일</span>
                <span className="font-mono-num text-[11px] text-[#5ED098]">
                  ({(saveState.conqueredProvinceIds ?? []).length}/12)
                </span>
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span
            className={`font-mono-num rounded border border-[#4A3B2B] bg-[#14110E] text-[#D8C5A6] ${
              compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
            }`}
          >
            출정 <strong className="text-[#E5BC66]">{formationSlots.length}</strong>/20
          </span>
          <button
            type="button"
            data-testid="open-tactical-guide-btn"
            onClick={() => setShowTacticalGuide(true)}
            className={`inline-flex items-center gap-1.5 rounded-lg border border-[#A68148] bg-gradient-to-b from-[#3A2B1D] to-[#261B12] hover:from-[#4C3927] hover:to-[#322418] font-bold text-[#FFF0CC] transition-colors whitespace-nowrap cursor-pointer shadow-sm ${
              compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#F3CA67]" />
            <span>전술 가이드</span>
          </button>
          {viewMode === 'THEATER' && (
            <button
              type="button"
              onClick={onRefreshMissions}
              className={`inline-flex items-center gap-1.5 rounded-lg border border-[#6E5333] bg-[#281E15] hover:bg-[#382A1D] font-bold text-[#F3DFB1] transition-colors whitespace-nowrap cursor-pointer ${
                compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#D4A853]" />
              <span>전장 탐색</span>
            </button>
          )}
        </div>
      </div>

      {/* Wave 2 Squad Doctrine Resonance & Threat Forecast Strip */}
      {saveState && viewMode === 'THEATER' && threatForecast && (
        <div
          className={`shrink-0 flex items-center justify-between border-b border-[#3F3122] bg-[#140F0B] ${
            compactLandscape
              ? 'flex-nowrap overflow-x-auto no-scrollbar gap-3 px-2 py-0.5 text-[10px]'
              : 'flex-wrap gap-x-4 gap-y-1 px-3 @xl:px-4 py-1.5 text-[11px]'
          }`}
          data-testid="expedition-wave2-strip"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[#9E8F78] whitespace-nowrap shrink-0">전장 위험도</span>
            <span
              className="font-bold whitespace-nowrap shrink-0"
              style={{ color: threatForecast.accentColor }}
            >
              {threatForecast.label}
            </span>
            <span className="font-mono-num text-[#B8A78D] whitespace-nowrap shrink-0">
              (아군 Lv.{threatForecast.avgAllyLevel} · 적 Lv.{threatForecast.avgEnemyLevel})
            </span>
            <span className="hidden @2xl:inline text-[#A89880] truncate">
              · {threatForecast.advice}
            </span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[#9E8F78] whitespace-nowrap shrink-0">부대 공명</span>
            {activeDoctrines.length > 0 ? (
              <span className="font-semibold text-[#F5D689] truncate">
                {activeDoctrines.slice(0, 3).map((d) => d.name).join(' · ')}
                {activeDoctrines.length > 3 ? ` 외 ${activeDoctrines.length - 3}` : ''}
              </span>
            ) : (
              <span className="text-[#8E7F69] whitespace-nowrap">미발동 (참모실에서 확인)</span>
            )}
          </div>
        </div>
      )}

      {/* Main Campaign Stage: Tower / Unification OR War Map Table */}
      {viewMode === 'TOWER' && saveState && onSweepMission ? (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col">
          <TowerArenaPanel
            save={saveState}
            compact={compact}
            compactLandscape={compactLandscape}
            onStartBattle={onStartBattle}
            onSweepMission={onSweepMission}
          />
        </div>
      ) : viewMode === 'UNIFICATION' && saveState ? (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col">
          <UnificationMapPanel
            save={saveState}
            compact={compact}
            compactLandscape={compactLandscape}
            onStartBattle={onStartBattle}
            onPatrolProvince={onPatrolProvince}
            onPacifyProvince={onPacifyProvince}
            onDevelopProvince={onDevelopProvince}
            onOpenCastleManager={onOpenCastleManager}
          />
        </div>
      ) : (
      <div className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain @xl:grid @xl:grid-cols-12 @xl:overflow-hidden">
        {/* Left War Map Canvas + Compact Single-Row Difficulty Bar */}
        <div
          data-testid={`battlefield-column-${selectedCategory}`}
          className="shrink-0 @xl:h-full @xl:col-span-7 flex flex-col min-h-0 border-b @xl:border-b-0 @xl:border-r border-[#57422B] bg-[#120F0C]"
        >
          <div
            className={`relative flex-1 overflow-hidden ${
              compactLandscape ? 'min-h-[195px]' : compact ? 'min-h-[230px]' : 'min-h-[260px]'
            } @xl:min-h-0`}
          >
            <SmartImg
              src={BACKDROP_WAR_MAP}
              alt="삼국 전략 전장 지도"
              loading="eager"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(16,13,10,0.16) 25%, rgba(12,10,8,0.78) 100%)',
            }}
          />

          {/* Top-left Map Theater Plaque (hidden in compact landscape so top nodes never collide) */}
          {!compactLandscape && (
            <div className={`relative z-10 flex items-center justify-between ${compact ? 'p-2' : 'p-3.5'}`}>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-[#7A5E3B]/85 bg-[#17120D]/90 shadow">
                <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: activeTheater.accent }} />
                <span className={`${compact ? 'text-[10.5px]' : 'text-xs'} font-bold text-[#F3E6CC]`}>
                  {activeTheater.title}
                </span>
                {!compact && (
                  <span className="text-[11px] text-[#A89780]">· {activeTheater.tagline}</span>
                )}
              </div>
              {!compact && (
                <span className="text-[10.5px] font-display tracking-widest text-[#DFCAA2]/80 px-2.5 py-0.5 rounded bg-[#14100C]/80 border border-[#57422B]/70">
                  중원 전략도 · 沙盤
                </span>
              )}
            </div>
          )}

          {/* Subtle Cartography Corner Accents */}
          <div className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t border-r border-[#D4A853]/35 z-10" />
          <div className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b border-l border-[#D4A853]/35 z-10" />
          <div className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b border-r border-[#D4A853]/35 z-10" />

          {/* Campaign Route SVG Lines connecting 5 nodes */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-10"
          >
            <polyline
              fill="none"
              stroke="rgba(16, 12, 8, 0.75)"
              strokeWidth="1.2"
              points={theaterList
                .map((_, i) => {
                  const pt = activeTheater.coords[i] ?? { x: 14 + i * 18, y: 50 };
                  return `${pt.x},${pt.y}`;
                })
                .join(' ')}
            />
            <polyline
              fill="none"
              stroke={activeTheater.routeStroke}
              strokeOpacity="0.72"
              strokeWidth="0.6"
              strokeDasharray="1.8 1.5"
              points={theaterList
                .map((_, i) => {
                  const pt = activeTheater.coords[i] ?? { x: 14 + i * 18, y: 50 };
                  return `${pt.x},${pt.y}`;
                })
                .join(' ')}
            />
          </svg>

          {/* 6 Selectable Stage Pins on Map (Zero-Overlap, Clean Tier Labels) */}
          {theaterList.map((m, idx) => {
            const pt = activeTheater.coords[idx] ?? { x: 13 + idx * 14, y: 50 };
            const active = m.id === baseMission.id;
            const nodeDiff = (difficultyOverride[m.id] ?? m.difficulty) as MissionDifficulty;
            const dMeta = DIFFICULTY_META[nodeDiff] ?? DIFFICULTY_META[1];
            const displayNodeMission = nodeDiff === m.difficulty ? m : scaleMissionToDifficulty(m, nodeDiff);
            const nodeEnemy = m.enemies.find((e) => e.isBoss) ?? m.enemies[0];
            const nodeBossTpl = nodeEnemy
              ? ENEMY_TEMPLATES[nodeEnemy.enemyTemplateId]
              : undefined;

            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMissionId(m.id)}
                aria-pressed={active}
                style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus:outline-none ${
                  active ? 'z-30' : 'z-20'
                }`}
              >
                {/* Node Emblem Pin */}
                <div
                  className={`relative rounded-full flex items-center justify-center border-2 bg-gradient-to-b ${dMeta.pinBg} transition-transform duration-150 ${
                    isCompactMode ? 'w-7 h-7' : 'w-10 h-10 @2xl:w-11 @2xl:h-11'
                  } ${
                    active
                      ? 'scale-110 border-[#F7D788]'
                      : 'border-[#8D6E42]/80 group-hover:scale-105 group-hover:border-[#E5BC66]'
                  }`}
                  style={{
                    boxShadow: active
                      ? `0 0 0 3px ${dMeta.ringColor}, 0 6px 14px rgba(0,0,0,0.75)`
                      : '0 4px 10px rgba(0,0,0,0.65)',
                  }}
                >
                  <span
                    className={`${
                      isCompactMode ? 'text-[9.5px]' : 'text-[11px] @2xl:text-xs'
                    } font-black font-display tracking-tight`}
                    style={{ color: dMeta.color }}
                  >
                    {dMeta.pinRoman}
                  </span>
                  {active && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C93B3B] border border-[#F8D78A] flex items-center justify-center shadow">
                      <Swords className="w-2.5 h-2.5 text-[#FFF7E2]" />
                    </span>
                  )}
                </div>

                {/* Compact Battlefield Banner Plate */}
                <div
                  className={`mt-1 rounded border text-center transition-colors shadow-md ${
                    isCompactMode ? 'px-1.5 py-0.5 max-w-[92px]' : 'px-2 py-0.5 max-w-[138px]'
                  } ${
                    active
                      ? 'bg-[#211710]/96 border-[#E5BC66]'
                      : 'bg-[#14110E]/92 border-[#54412D] group-hover:border-[#9E7C48]'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 leading-none">
                    <span
                      className="text-[9.5px] font-bold"
                      style={{ color: dMeta.color }}
                    >
                      {dMeta.label}
                    </span>
                    <span className="text-[9.5px] font-mono-num text-[#DFCAA2]">
                      Lv.{displayNodeMission.recommendedLevel}
                    </span>
                  </div>
                  <div
                    className={`${isCompactMode ? 'text-[10px]' : 'text-[11px]'} font-bold text-[#F5ECD9] truncate mt-0.5`}
                  >
                    {m.title}
                  </div>
                  {!isCompactMode && nodeBossTpl && (
                    <div className="text-[10px] text-[#B7A68F] truncate">
                      {m.region} · {nodeEnemy?.name ?? nodeBossTpl.name}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
          </div>

          {/* Left-Bottom Clean Single-Row Difficulty Selector (초급·중급·고급·패왕·폐업 + Tier Tabs) */}
          <div className={`shrink-0 border-t border-[#4B3826] bg-[#140F0B]/95 ${isCompactMode ? 'px-2 py-1' : 'px-3 py-1.5'} space-y-1`}>
            <div className="flex items-center justify-between gap-2 text-[10.5px] text-[#D8C5A6]">
              <div className="flex items-center gap-1">
                <span className="font-bold text-[#F2C15A] mr-1">난이도</span>
                {(
                  [
                    { id: 'NORMAL', label: '기본', activeCls: 'border-[#5ED098] bg-[#172C21] text-[#D7FFE9]' },
                    { id: 'NIGHTMARE', label: '악몽', activeCls: 'border-[#FB7185] bg-[#31131B] text-[#FFE4EA]' },
                    { id: 'MYTHIC', label: '신화·초월', activeCls: 'border-[#C084FC] bg-[#25133A] text-[#F3E8FF]' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setDiffTierGroup(g.id)}
                    className={`px-2 py-0.5 rounded border text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      diffTierGroup === g.id
                        ? g.activeCls
                        : 'border-[#3A2D20] bg-[#19130E] text-[#9E8E78] hover:text-[#EAE0D0]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <span className="font-bold truncate" style={{ color: diffMeta.color }}>
                {diffMeta.label} · 권장 Lv.{selectedMission.recommendedLevel}
              </span>
            </div>

            <div
              data-testid="battlefield-difficulty-selector"
              className="grid grid-cols-5 gap-1 rounded-lg bg-[#0E0B08] p-1 border border-[#493725]"
            >
              {(diffTierGroup === 'NORMAL'
                ? NORMAL_DIFFICULTIES
                : diffTierGroup === 'NIGHTMARE'
                ? NIGHTMARE_DIFFICULTIES
                : MYTHIC_DIFFICULTIES
              ).map((d) => {
                const meta = DIFFICULTY_META[d];
                const isSel = chosenDifficulty === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() =>
                      setDifficultyOverride((prev) => ({
                        ...prev,
                        [baseMission.id]: d,
                      }))
                    }
                    className={`rounded font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                      isCompactMode ? 'py-1 px-0.5 text-[10.5px]' : 'py-1.5 px-1 text-[11px]'
                    } ${
                      isSel
                        ? diffTierGroup === 'NIGHTMARE'
                          ? 'bg-[#361019] border shadow-sm'
                          : diffTierGroup === 'MYTHIC'
                          ? 'bg-[#28153B] border shadow-sm'
                          : 'bg-[#2C2014] border shadow-sm'
                        : 'border border-transparent text-[#9E8E78] hover:text-[#EAE0D0]'
                    }`}
                    style={isSel ? { color: meta.color, borderColor: meta.color } : undefined}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Compact Tactical Dossier (ALL visible on ONE screen without scrolling) */}
        <div
          className={`@xl:col-span-5 flex flex-col justify-between @xl:min-h-0 @xl:overflow-y-auto overscroll-contain bg-gradient-to-b from-[#231B14] via-[#1C1610] to-[#15110C] ${
            isCompactMode ? 'p-2 gap-1' : 'p-3 @2xl:p-4 gap-2'
          }`}
        >
          <div className={isCompactMode ? 'space-y-1' : 'space-y-2'}>
            {/* Mission Header (Single concise bar, no pre-battle weather) */}
            <div className={`border-b border-[#4A3828] ${isCompactMode ? 'pb-1' : 'pb-1.5 space-y-1'}`}>
              {isCompactMode ? (
                <div className="flex items-center justify-between gap-1.5">
                  <div className="min-w-0 flex items-center gap-1.5">
                    <span
                      className="rounded border font-bold px-1.5 py-0.5 text-[9.5px] shrink-0"
                      style={{
                        color: diffMeta.color,
                        borderColor: `${diffMeta.color}66`,
                        backgroundColor: 'rgba(18,14,10,0.85)',
                      }}
                    >
                      {diffMeta.label}
                    </span>
                    <h2 className="text-xs font-bold text-[#F8EBD2] tracking-tight truncate">
                      {selectedMission.title}
                    </h2>
                  </div>
                  <span className="text-[10px] font-mono-num font-bold text-[#E5BC66] shrink-0">
                    {selectedMission.region} · Lv.{selectedMission.recommendedLevel}
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded border font-bold px-2 py-0.5 text-[10.5px]"
                      style={{
                        color: diffMeta.color,
                        borderColor: `${diffMeta.color}66`,
                        backgroundColor: 'rgba(18,14,10,0.85)',
                      }}
                    >
                      {activeTheater.title} · {diffMeta.label}
                    </span>
                    <span className="text-[11px] font-mono-num font-bold text-[#E5BC66]">
                      권장 Lv.{selectedMission.recommendedLevel}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-base @2xl:text-lg font-bold text-[#F8EBD2] tracking-tight truncate">
                      {selectedMission.title}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-[10.5px] text-[#C4B49C] shrink-0">
                      <MapPin className="w-3 h-3 text-[#D4A853]" />
                      {selectedMission.region}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Enemy Commander & Tactical Reconnaissance Card */}
            {inspectedEnemy && inspectedTpl && inspectedDerived && (
              <div className={`rounded-lg border border-[#5C432B] bg-[#18120D]/92 ${isCompactMode ? 'p-1.5 space-y-1' : 'p-2 space-y-1.5'}`}>
                <div className={`flex items-center justify-between gap-1 ${isCompactMode ? 'text-[9.5px]' : 'text-[10.5px]'}`}>
                  <div className="min-w-0 flex items-center gap-1.5">
                    <span className="font-bold text-[#E88272] shrink-0">
                      적진 {selectedMission.enemies.length}부대 · {enemyFormName}
                    </span>
                    {enemyFormationDef.weakToList.length > 0 && (
                      <span className="text-[#5ED098] truncate">
                        (추천 {enemyFormationDef.weakToList.slice(0, 2).map((f) => FORMATIONS[f].name.replace('진', '')).join('·')})
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    data-testid="open-recon-modal-btn"
                    onClick={() => setShowReconModal(true)}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-[#9E7842] bg-[#2D2014] hover:bg-[#3E2C1B] text-[9.5px] font-bold text-[#F5DFAD] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Eye className="w-2.5 h-2.5 text-[#F2C15A]" />
                    <span>{isCompactMode ? '상세 정찰' : '상세 정찰 · 지형도'}</span>
                  </button>
                </div>

                {/* Clickable Enemy Roster Selector */}
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {selectedMission.enemies.map((en, eIdx) => {
                    const enTpl = ENEMY_TEMPLATES[en.enemyTemplateId];
                    const isActive = eIdx === safeEnemyIdx;
                    return (
                      <button
                        key={`${en.enemyTemplateId}_${eIdx}`}
                        type="button"
                        onClick={() => setInspectedEnemyIdx(eIdx)}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-left transition-colors shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#351F1A] border-[#E88272] text-[#FFF4E0]'
                            : 'bg-[#120E0B] border-[#3A2C20] text-[#B8A894] hover:border-[#78573B]'
                        }`}
                      >
                        <HeroPortrait
                          src={en.portraitUrl ?? enTpl?.portraitUrl ?? ''}
                          name={en.name}
                          element={en.element}
                          size="xs"
                          isEnemy
                          onClick={(e) => {
                            e.stopPropagation();
                            setInspectedEnemyIdx(eIdx);
                            inspectEnemy({
                              enemyId: en.enemyTemplateId,
                              customName: en.name,
                              customTitle: en.title,
                              overridePortraitUrl: en.portraitUrl ?? enTpl?.portraitUrl,
                              level: en.level,
                              difficulty: selectedMission.difficulty,
                              isBoss: en.isBoss,
                              bossMechanicId: resolveBossMechanicForMission(selectedMission, en)?.id,
                              troopClass: en.troopClass,
                              element: en.element,
                            });
                          }}
                          title={`${en.name} 상세정보`}
                          className={`!w-4 !h-4 ${en.isBoss ? 'border-[#F2C15A]' : 'border-[#7A443B]'}`}
                        />
                        <span className="text-[9.5px] font-bold whitespace-nowrap">
                          {en.isBoss ? '★' : ''}
                          {en.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Inspected Enemy Vital Stats */}
                <div className="flex items-center gap-2 pt-0.5 border-t border-[#342619]">
                  <HeroPortrait
                    src={inspectedEnemy.portraitUrl ?? inspectedTpl.portraitUrl}
                    name={inspectedEnemy.name}
                    element={inspectedEnemy.element ?? inspectedTpl.element}
                    size={isCompactMode ? 'xs' : 'sm'}
                    isEnemy
                    onClick={() =>
                      inspectEnemy({
                        enemyId: inspectedEnemy.enemyTemplateId,
                        customName: inspectedEnemy.name,
                        customTitle: inspectedEnemy.title,
                        overridePortraitUrl: inspectedEnemy.portraitUrl ?? inspectedTpl.portraitUrl,
                        level: inspectedEnemy.level,
                        difficulty: selectedMission.difficulty,
                        isBoss: inspectedEnemy.isBoss,
                        bossMechanicId: resolveBossMechanicForMission(selectedMission, inspectedEnemy)?.id,
                        troopClass: inspectedEnemy.troopClass,
                        element: inspectedEnemy.element,
                      })
                    }
                    title={`${inspectedEnemy.name} 상세정보`}
                    className={`border-[#A65143] shrink-0 ${isCompactMode ? '!w-8 !h-8' : ''}`}
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-1 leading-tight">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className={`${isCompactMode ? 'text-[11px]' : 'text-[13px]'} font-bold text-[#FFF0DB] truncate`}>
                          {inspectedEnemy.isBoss ? '★ ' : ''}
                          {inspectedEnemy.name}
                        </span>
                        <span className="text-[9.5px] font-mono-num text-[#E5BC66] shrink-0">
                          Lv.{inspectedEnemy.level}
                        </span>
                      </div>
                      <span className="text-[9.5px] text-[#C8B89A] truncate">
                        {inspectedClass?.name} ·{' '}
                        <span style={{ color: inspectedElem?.color }}>
                          {inspectedElem?.name}({inspectedElem?.hanja})
                        </span>
                      </span>
                    </div>

                    {/* Exact Enemy Combat Metrics (tabular-nums) */}
                    <div className="grid grid-cols-4 gap-1 rounded bg-[#120E0A] border border-[#3B2C1E] px-1.5 py-0.5 text-[9.5px] font-mono-num">
                      <div>
                        <span className="text-[#9E8E78] mr-0.5">병</span>
                        <strong className="text-[#FAF0DC]">{inspectedDerived.maxHp}</strong>
                      </div>
                      <div>
                        <span className="text-[#9E8E78] mr-0.5">
                          {inspectedClass?.family === 'STRATEGIST' ? '책' : '공'}
                        </span>
                        <strong className="text-[#FF8C7A]">
                          {inspectedClass?.family === 'STRATEGIST' ? inspectedDerived.mag : inspectedDerived.atk}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#9E8E78] mr-0.5">방</span>
                        <strong className="text-[#DFCAA2]">{inspectedDerived.def}</strong>
                      </div>
                      <div>
                        <span className="text-[#9E8E78] mr-0.5">사</span>
                        <strong className="text-[#6BB5F5]">
                          {inspectedDerived.moveRange}/{inspectedDerived.attackRange}
                        </strong>
                      </div>
                    </div>

                    {!isCompactMode && (
                      <div className="text-[10px] text-[#B7A68F] truncate">
                        스킬: {inspectedSkills.map((sk) => `${sk.name}(사${sk.range})`).join(' · ')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Boss Mechanic Notice (compact 1-line button in compactMode, detailed card on desktop) */}
                {(() => {
                  const bossMech = resolveBossMechanicForMission(selectedMission);
                  if (!bossMech) return null;
                  if (isCompactMode) {
                    return (
                      <button
                        type="button"
                        data-testid="expedition-boss-mechanic-box"
                        onClick={() => setShowReconModal(true)}
                        className="w-full flex items-center justify-between gap-2 rounded border px-2 py-0.5 text-[9.5px] text-left cursor-pointer"
                        style={{
                          borderColor: `${bossMech.accentColor}66`,
                          backgroundColor: 'rgba(28, 16, 15, 0.92)',
                        }}
                      >
                        <span className="font-bold truncate" style={{ color: bossMech.accentColor }}>
                          ★ 특수기: {bossMech.name} · {bossMech.effectSummary}
                        </span>
                        <span className="text-[#5ED098] shrink-0 font-semibold">상세</span>
                      </button>
                    );
                  }
                  const eliteTags = Object.values(SPECIAL_ENEMY_ARCHETYPES)
                    .map((a) => a.label)
                    .join(' · ');
                  return (
                    <div
                      data-testid="expedition-boss-mechanic-box"
                      className="rounded border px-2 py-1.5 space-y-0.5 text-[10px]"
                      style={{
                        borderColor: `${bossMech.accentColor}77`,
                        backgroundColor: 'rgba(28, 16, 15, 0.92)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold" style={{ color: bossMech.accentColor }}>
                          ★ 보스 특수기: {bossMech.name} ({bossMech.hanja})
                        </span>
                        <span className="text-[#CBB89A] truncate">{bossMech.triggerLabel}</span>
                      </div>
                      <div className="text-[#E7D8C0] leading-snug">{bossMech.effectSummary}</div>
                      <div className="text-[#9E8E78] flex flex-wrap items-center justify-between gap-1 pt-0.5">
                        <span>정예 특화: {eliteTags}</span>
                        <span className="text-[#5ED098]">{bossMech.counterTip}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Essential Rewards Grid (Single 4-col row in compactMode so rewards + CTA fit on ONE screen) */}
            <div className={isCompactMode ? 'space-y-1' : 'space-y-1.5'}>
              <div className={`grid ${isCompactMode ? 'grid-cols-4 gap-1' : 'grid-cols-2 gap-1.5'}`}>
                <div className={`${isCompactMode ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1.5 text-xs'} rounded border border-[#453526] bg-[#16110C] flex items-center justify-between gap-1`}>
                  <span className="inline-flex items-center gap-0.5 text-[#B7A68F] truncate">
                    <Coins className="w-3 h-3 text-[#D4A853] shrink-0" />
                    은화
                  </span>
                  <span className="font-mono-num font-bold text-[#F2C15A] shrink-0">
                    +{selectedMission.rewardsPreview.gold}
                  </span>
                </div>
                <div className={`${isCompactMode ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1.5 text-xs'} rounded border border-[#453526] bg-[#16110C] flex items-center justify-between gap-1`}>
                  <span className="inline-flex items-center gap-0.5 text-[#B7A68F] truncate">
                    <Award className="w-3 h-3 text-[#5ED098] shrink-0" />
                    위명
                  </span>
                  <span className="font-mono-num font-bold text-[#5ED098] shrink-0">
                    +{selectedMission.rewardsPreview.fame}
                  </span>
                </div>
                <div className={`${isCompactMode ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1.5 text-xs'} rounded border border-[#453526] bg-[#16110C] flex items-center justify-between gap-1`}>
                  <span className="inline-flex items-center gap-0.5 text-[#B7A68F] truncate">
                    <Gem className="w-3 h-3 text-[#6BB5F5] shrink-0" />
                    제련
                  </span>
                  <span className="font-mono-num font-bold text-[#6BB5F5] shrink-0">
                    +{selectedMission.rewardsPreview.stones}
                  </span>
                </div>
                <div className={`${isCompactMode ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1.5 text-xs'} rounded border border-[#453526] bg-[#16110C] flex items-center justify-between gap-1`}>
                  <span className="inline-flex items-center gap-0.5 text-[#B7A68F] truncate">
                    <Sparkles className="w-3 h-3 text-[#BA85E8] shrink-0" />
                    전리품
                  </span>
                  <span className="font-bold shrink-0" style={{ color: rarityMeta.color }}>
                    {rarityMeta.label}
                  </span>
                </div>
              </div>

              {(matchupReport || selectedMission.bonusDropHint) && isCompactMode ? (
                <div className="flex items-center justify-between gap-2 text-[9.5px] px-1">
                  {matchupReport && (
                    <span className="font-mono-num text-[#B7A68F] truncate">
                      전력 <strong className="text-[#5ED098]">{matchupReport.allyPower.toLocaleString()}</strong> vs{' '}
                      <strong className="text-[#F06A59]">{matchupReport.enemyPower.toLocaleString()}</strong>{' '}
                      <strong style={{ color: matchupReport.verdictColor }}>({matchupReport.verdictLabel})</strong>
                    </span>
                  )}
                  {selectedMission.bonusDropHint && (
                    <span className="text-[#F9B4C2] font-semibold truncate text-right">
                      드랍: {selectedMission.bonusDropHint}
                    </span>
                  )}
                </div>
              ) : (
                <>
                  {selectedMission.bonusDropHint && (
                    <div className="px-2 py-1 rounded border border-[#56333D] bg-[#211116] text-[10px] font-semibold text-[#F9B4C2] truncate">
                      특화 드랍: {selectedMission.bonusDropHint}
                    </div>
                  )}
                  {(() => {
                    const masterDrop = getMissionMasterTreasureDropInfo(selectedMission);
                    if (!masterDrop.eligible) return null;
                    const matNames = masterDrop.materialIds
                      .map((id) => MASTER_TREASURE_MATERIALS[id]?.name ?? id)
                      .join(' · ');
                    return (
                      <button
                        type="button"
                        data-testid="expedition-master-material-drop"
                        onClick={() =>
                          inspectGeneric({
                            title: '명장 보물 희귀 재료',
                            subtitle: `${selectedMission.title} · 고난이도 드랍`,
                            badge: masterDrop.jadeEligible ? '선옥+ 제작 재료' : '명장 보물 재료',
                            accentColor: '#F5D689',
                            summary: `출현 재료: ${matNames}`,
                            details: masterDrop.materialIds.map((id) => {
                              const mat = MASTER_TREASURE_MATERIALS[id];
                              return `${mat?.name ?? id}: ${mat?.description ?? '치소 군기공방에서 명장 보물 제작에 사용'}`;
                            }),
                            sourceText: masterDrop.label,
                          })
                        }
                        className="w-full text-left px-2 py-1 rounded border border-[#9B7238] bg-[#21180D] hover:bg-[#2E2112] text-[10px] font-semibold text-[#F5D689] truncate cursor-pointer"
                        title={masterDrop.label}
                      >
                        {masterDrop.jadeEligible ? '고난이도(선옥+) ' : '고난이도 '}보물 재료: {matNames}
                      </button>
                    );
                  })()}

                  {matchupReport && (
                    <div className="rounded border border-[#443525] bg-[#130F0B] px-2.5 py-1.5 space-y-0.5 text-[10.5px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num text-[#B7A68F]">
                          아군 <strong className="text-[#5ED098]">{matchupReport.allyPower.toLocaleString()}</strong> vs 적군{' '}
                          <strong className="text-[#F06A59]">{matchupReport.enemyPower.toLocaleString()}</strong>
                        </span>
                        <span className="font-bold" style={{ color: matchupReport.verdictColor }}>
                          {matchupReport.verdictLabel}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#9E8E78] truncate">
                        {matchupReport.formationTip} · {matchupReport.troopTip}
                      </div>
                    </div>
                  )}
                </>
              )}

              {sweepFeedback && (
                <div className="rounded border border-[#4CA97E]/70 bg-[#14251D] px-2 py-1 text-[10px] font-semibold text-[#89E8BA] truncate">
                  {sweepFeedback}
                </div>
              )}
            </div>
          </div>

          {/* Sortie Launch CTA & Compact Expedition Food Rations */}
          <div className={`shrink-0 border-t border-[#4A3828] ${isCompactMode ? 'pt-1 space-y-1' : 'pt-2 space-y-1.5'}`}>
            {saveState && (() => {
              const curFood = saveState.food ?? 0;
              const activeMode = saveState.expeditionRationMode ?? 'STANDARD';
              const activeRationDef = EXPEDITION_RATION_MODES[activeMode];
              const supplyQuote = selectedMission
                ? computeExpeditionSupplyCost(selectedMission, saveState)
                : null;
              const neededFood = supplyQuote ? supplyQuote.foodCost : activeRationDef.foodCostPerBattle;
              const enough = curFood >= neededFood;
              return (
                <div className={`rounded border border-[#443525] bg-[#14100B] ${isCompactMode ? 'px-1.5 py-1 flex items-center justify-between gap-1.5' : 'px-2 py-1.5 space-y-1'} text-[10px]`}>
                  <div className={`flex items-center justify-between gap-1.5 ${isCompactMode ? 'shrink-0' : ''}`}>
                    <span className="font-bold text-[#E5B85C] whitespace-nowrap shrink-0">
                      군량 <span className={enough ? 'text-[#86EFAC]' : 'text-[#F06A59]'}>{curFood.toLocaleString()}</span>
                    </span>
                    {!isCompactMode && supplyQuote && (
                      <span className={`font-mono-num truncate ${supplyQuote.isFreeStarterSupply ? 'text-[#7AE0AC]' : 'text-[#C8B290]'}`}>
                        예상 소비 -{supplyQuote.foodCost} ({supplyQuote.reason}
                        {supplyQuote.discountPct > 0 ? ` · 깃발 -${supplyQuote.discountPct}%` : ''})
                      </span>
                    )}
                  </div>
                  <div className={`grid grid-cols-3 gap-1 ${isCompactMode ? 'flex-1 min-w-0' : ''}`}>
                    {(['FRUGAL', 'STANDARD', 'ABUNDANT'] as ExpeditionRationMode[]).map((mode) => {
                      const rd = EXPEDITION_RATION_MODES[mode];
                      const isSel = activeMode === mode;
                      const shortName = rd.name.split(' ')[0];
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => onChangeRationMode?.(mode)}
                          className={`px-1 py-0.5 rounded text-[9.5px] font-bold transition-colors cursor-pointer whitespace-nowrap text-center truncate ${
                            isSel
                              ? 'bg-[#2C2014] border border-[#E5B85C] text-[#F5D689]'
                              : 'bg-[#1A140E] border border-[#36291D] text-[#A8967E] hover:text-white'
                          }`}
                          title={rd.effectLabel}
                        >
                          {isCompactMode ? `${shortName}(-${rd.foodCostPerBattle})` : `${rd.name} (-${rd.foodCostPerBattle})`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
            {!isCompactMode && activeCitadelEdicts.length > 0 && (
              <div className="text-[10.5px] text-[#F2C15A] font-medium truncate text-center">
                발동 군령:{' '}
                {activeCitadelEdicts
                  .map((id) => CITADEL_EDICTS.find((e) => e.id === id)?.name)
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            )}
            {formationSlots.length === 0 && (
              <div className="text-[10px] text-[#F06A59] text-center">
                장수 육성 → 배치에서 최소 1명의 장수를 편성하세요.
              </div>
            )}
            {(() => {
              const pFormId: FormationId = saveState?.formationId ?? 'SQUARE';
              const deployedLevels = (saveState?.deployedIds ?? [])
                .map((id) => saveState?.roster[id]?.level ?? 1);
              const avgLv =
                deployedLevels.length > 0
                  ? deployedLevels.reduce((a, b) => a + b, 0) / deployedLevels.length
                  : selectedMission.recommendedLevel;
              const threat = evaluateCampaignThreat(selectedMission, avgLv, campaignMods);
              const fMatch = evaluateFormationMatchup(pFormId, selectedMission.enemyFormationId ?? 'SQUARE');
              return (
                <button
                  type="button"
                  onClick={() => setShowCampaignDifficulty(true)}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg border border-[#4D3B28] bg-[#16110C] hover:border-[#D4A853] transition-colors cursor-pointer text-left ${
                    isCompactMode ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-2 text-[11px]'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-1.5 truncate">
                    <span className="font-bold whitespace-nowrap" style={{ color: campaignMods.difficulty.accentColor }}>
                      {campaignMods.difficulty.name}
                    </span>
                    <span className="text-[#7E6E5B]">·</span>
                    <span className="text-[#C8B89B] whitespace-nowrap">
                      {campaignMods.tacticOrder.name}
                    </span>
                    {campaignMods.mutators.length > 0 && (
                      <>
                        <span className="text-[#7E6E5B]">·</span>
                        <span className="text-[#F07A59] whitespace-nowrap">
                          변이 {campaignMods.mutators.length}
                        </span>
                      </>
                    )}
                    {!isCompactMode && (
                      <>
                        <span className="text-[#7E6E5B]">·</span>
                        <span className="whitespace-nowrap" style={{ color: fMatch.accentColor }}>
                          {fMatch.label}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 font-mono-num shrink-0 whitespace-nowrap">
                    <span style={{ color: threat.accentColor }}>{threat.rating}</span>
                    <span className="text-[#F2C15A] font-bold">
                      ×{campaignMods.rewardMult.toFixed(2)}
                    </span>
                  </div>
                </button>
              );
            })()}
            <div className={onSweepMission && sweepStatus ? 'grid grid-cols-12 gap-1.5' : ''}>
              <button
                type="button"
                disabled={formationSlots.length === 0}
                onClick={() => onStartBattle(selectedMission)}
                className={`${onSweepMission && sweepStatus ? 'col-span-8' : 'w-full'} inline-flex items-center justify-center gap-1.5 rounded-lg font-bold tracking-wide transition-all ${
                  isCompactMode ? 'py-1.5 text-xs' : 'py-3 text-sm @2xl:text-base'
                } ${
                  formationSlots.length > 0
                    ? 'bg-gradient-to-r from-[#B83232] via-[#D64242] to-[#B83232] hover:brightness-110 border border-[#E8A559]/75 text-[#FFF7E8] shadow-[0_6px_20px_rgba(201,59,59,0.45)] cursor-pointer'
                    : 'bg-[#262019] border border-[#3E3328] text-[#7A6B5A] cursor-not-allowed'
                }`}
              >
                <Swords className="w-4 h-4" />
                <span>출정 개시 ({formationSlots.length}/20)</span>
              </button>

              {onSweepMission && sweepStatus && (
                <button
                  type="button"
                  disabled={!sweepStatus.ok}
                  title={sweepStatus.reason ?? '승전 소탕 (1일 최대 3회)'}
                  onClick={() => {
                    const msg = onSweepMission(selectedMission);
                    setSweepFeedback(msg);
                  }}
                  className={`col-span-4 inline-flex items-center justify-center gap-1 rounded-lg font-bold transition-all whitespace-nowrap ${
                    isCompactMode ? 'py-1.5 px-1.5 text-[11px]' : 'py-3 px-2 text-xs'
                  } ${
                    sweepStatus.ok
                      ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-[#17110A] cursor-pointer shadow'
                      : 'bg-[#1C1712] border border-[#3A2E22] text-[#7A6B5A] cursor-not-allowed'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>소탕 ({sweepStatus.remaining}/{sweepStatus.maxSweeps})</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      )}

      {/* PRE-BATTLE RECONNAISSANCE & TERRAIN MODAL */}
      {showReconModal && (
        <div
          onClick={() => setShowReconModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 @xl:p-4"
        >
          <div
            data-testid="expedition-recon-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[92%] flex flex-col rounded-xl bg-[#1A140F] border-2 border-[#8D6C3E] shadow-2xl overflow-hidden"
          >
            {/* Modal Header */}
            <div className="shrink-0 flex items-center justify-between px-4 py-2.5 border-b border-[#523E29] bg-gradient-to-r from-[#281D14] via-[#3A2B1D] to-[#281D14]">
              <div className="min-w-0 flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#F2C15A] shrink-0" />
                <h3 className="text-sm @xl:text-base font-bold text-[#F8EBD2] truncate">
                  {selectedMission.title} · {diffMeta.roman ? `${diffMeta.label} ${diffMeta.roman}` : diffMeta.label} — 적진 및 전장 정찰 보고
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowReconModal(false)}
                className="p-1 rounded text-[#DFCAA2] hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Two-Column Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 @xl:p-4 grid grid-cols-12 gap-3.5">
              {/* LEFT: 8x5 Terrain Map + Weather + Enemy Formation */}
              <div className="col-span-12 @2xl:col-span-6 space-y-3">
                <div className="rounded-lg border border-[#5A442C] bg-[#120E0A] p-2.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#F5E6C8]">전장 지형 · 적진 배치도 (8×5)</span>
                    <span className="text-[10.5px] text-[#B7A68F]">타일 클릭/호버 시 지형 효과 확인</span>
                  </div>

                  {/* 8x5 Recon Grid */}
                  <div className="relative rounded-lg overflow-hidden border border-[#5A442C] p-1.5">
                    <SmartImg
                      src={BACKDROP_WAR_MAP}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none"
                    />
                    <div className="relative z-10 grid grid-cols-8 gap-1">
                      {selectedMission.tiles.map((row, y) =>
                        row.map((t, x) => {
                          const tInfo = TERRAIN_INFO[t];
                          const enemyAtIdx = selectedMission.enemies.findIndex((e) => e.x === x && e.y === y);
                          const enemyAt = enemyAtIdx >= 0 ? selectedMission.enemies[enemyAtIdx] : null;
                          const enTpl = enemyAt ? ENEMY_TEMPLATES[enemyAt.enemyTemplateId] : null;
                          const isAllyZone = x <= 1 && !enemyAt;
                          const isTileFocus = reconTile?.x === x && reconTile?.y === y;
                          return (
                            <button
                              key={`${x}-${y}`}
                              type="button"
                              onMouseEnter={() => setReconTile({ x, y })}
                              onClick={() => {
                                setReconTile({ x, y });
                                if (enemyAtIdx >= 0) setInspectedEnemyIdx(enemyAtIdx);
                              }}
                              style={{ backgroundColor: tInfo.tileBg }}
                              className={`aspect-square rounded border flex flex-col items-center justify-between p-0.5 text-center transition-all cursor-pointer ${
                                enemyAtIdx === safeEnemyIdx
                                  ? 'border-[#F2C15A] ring-1 ring-[#F2C15A]'
                                  : isTileFocus
                                  ? 'border-[#F5E6C8]'
                                  : enemyAt
                                  ? 'border-[#E05A47]/85'
                                  : isAllyZone
                                  ? 'border-[#4CA97E]/65'
                                  : 'border-[#54412D]/70'
                              }`}
                            >
                              <div className="w-full flex items-center justify-between text-[8.5px] text-[#DFD1BC] leading-none">
                                <span className="truncate">{tInfo.name}</span>
                                {RECON_TERRAIN_ICONS[t]}
                              </div>
                              {enemyAt && enTpl ? (
                                <div className="flex flex-col items-center min-w-0 w-full">
                                  <HeroPortrait
                                    src={enemyAt.portraitUrl ?? enTpl.portraitUrl}
                                    name={enemyAt.name}
                                    element={enemyAt.element}
                                    size="xs"
                                    isEnemy
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setReconTile({ x, y });
                                      if (enemyAtIdx >= 0) setInspectedEnemyIdx(enemyAtIdx);
                                      inspectEnemy({
                                        enemyId: enemyAt.enemyTemplateId,
                                        customName: enemyAt.name,
                                        customTitle: enemyAt.title,
                                        overridePortraitUrl: enemyAt.portraitUrl ?? enTpl.portraitUrl,
                                        level: enemyAt.level,
                                        difficulty: selectedMission.difficulty,
                                        isBoss: enemyAt.isBoss,
                                        bossMechanicId: resolveBossMechanicForMission(selectedMission, enemyAt)?.id,
                                        troopClass: enemyAt.troopClass,
                                        element: enemyAt.element,
                                      });
                                    }}
                                    title={`${enemyAt.name} 상세정보`}
                                    className={`!w-5 !h-5 ${enemyAt.isBoss ? 'border-[#F2C15A]' : 'border-[#E05A47]'}`}
                                  />
                                  <span className="text-[8.5px] font-bold text-[#FFD5CE] truncate w-full leading-tight">
                                    {enemyAt.isBoss ? '★' : ''}
                                    {enemyAt.name}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-[8.5px] font-mono-num text-[#C4B49C]/80 leading-none">
                                  {isAllyZone
                                    ? '아군'
                                    : t === 'FORTRESS'
                                    ? '방+25'
                                    : t === 'MOUNTAIN'
                                    ? '방+18'
                                    : t === 'FOREST'
                                    ? '회+15'
                                    : t === 'WATERSIDE'
                                    ? '수+12'
                                    : t === 'SWAMP'
                                    ? '늪-3%'
                                    : t === 'SCORCHED'
                                    ? '-7%'
                                    : ''}
                                </span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Active Tile Terrain Info */}
                  {(() => {
                    const fx = reconTile?.x ?? inspectedEnemy?.x ?? 0;
                    const fy = reconTile?.y ?? inspectedEnemy?.y ?? 0;
                    const ft = selectedMission.tiles[fy]?.[fx] ?? 'PLAIN';
                    const fInfo = TERRAIN_INFO[ft];
                    return (
                      <div className="rounded bg-[#18130E] border border-[#453526] px-2.5 py-2 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#F5DFAD] inline-flex items-center gap-1.5">
                            {RECON_TERRAIN_ICONS[ft]}
                            {fInfo.name} ({fx + 1}열 {fy + 1}행)
                          </span>
                          <span className="font-mono-num text-[11px] text-[#C8B89A]">
                            방어 {fInfo.defBonus >= 0 ? `+${fInfo.defBonus}%` : `${fInfo.defBonus}%`} · 회피 +{fInfo.evadeBonus}% · 이동소모 {fInfo.moveCost}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#DFCAA2] leading-snug">{fInfo.desc}</p>
                      </div>
                    );
                  })()}
                </div>

                {/* Weather & Enemy Formation Info (No predetermined weather leak) */}
                <div className="rounded-lg border border-[#5A442C] bg-[#120E0A] p-2.5 space-y-2 text-xs">
                  <div>
                    <span className="font-bold text-[#6BB5F5]">
                      전장 지형 · 기상 규칙
                    </span>
                    <p className="text-[11px] text-[#C8B89A] mt-0.5">
                      전장 지형은 돌입할 때마다 무작위로 생성되며, 기상(맑음·강풍·폭우·폭설·안개)은 전장 개전 후 매 턴 유동적으로 변화합니다.
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#342619] space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#F06A59]">
                        적진 진형 · {enemyFormationDef.name}
                      </span>
                      {selectedMission.tacticalDoctrine && (
                        <span className="text-[11px] font-semibold text-[#F2C15A]">
                          교리: {selectedMission.tacticalDoctrine}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#C8B89A]">{enemyFormationDef.description}</p>
                    <div className="text-[11px] font-mono-num flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5">
                      <span className="text-[#5ED098]">
                        공략 추천(상성 유리): {enemyFormationDef.weakToList.map((f) => FORMATIONS[f].name.replace('진', '')).join(' · ')}
                      </span>
                      <span className="text-[#E05A47]">
                        주의 진형: {enemyFormationDef.beatsList.map((f) => FORMATIONS[f].name.replace('진', '')).join(' · ')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: Full Enemy Roster & Detailed Stats/Skills/Traits */}
              <div className="col-span-12 @2xl:col-span-6 space-y-3">
                <div className="rounded-lg border border-[#5A442C] bg-[#120E0A] p-2.5 space-y-2">
                  <div className="text-xs font-bold text-[#F5E6C8]">
                    참전 적군 편제 ({selectedMission.enemies.length}부대)
                  </div>
                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5">
                    {selectedMission.enemies.map((en, idx) => {
                      const tpl = ENEMY_TEMPLATES[en.enemyTemplateId];
                      const cls = TROOP_CLASSES[en.troopClass];
                      const elem = ELEMENT_INFO[en.element];
                      const active = idx === safeEnemyIdx;
                      return (
                        <button
                          key={`${en.enemyTemplateId}_list_${idx}`}
                          type="button"
                          onClick={() => setInspectedEnemyIdx(idx)}
                          className={`flex items-center gap-2 p-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#331B16] border-[#F2C15A]'
                              : 'bg-[#19130E] border-[#3C2E21] hover:border-[#7A5E39]'
                          }`}
                        >
                          <HeroPortrait
                            src={en.portraitUrl ?? tpl?.portraitUrl ?? ''}
                            name={en.name}
                            element={en.element}
                            size="xs"
                            isEnemy
                            onClick={(e) => {
                              e.stopPropagation();
                              setInspectedEnemyIdx(idx);
                              inspectEnemy({
                                enemyId: en.enemyTemplateId,
                                customName: en.name,
                                customTitle: en.title,
                                overridePortraitUrl: en.portraitUrl ?? tpl?.portraitUrl,
                                level: en.level,
                                difficulty: selectedMission.difficulty,
                                isBoss: en.isBoss,
                                bossMechanicId: resolveBossMechanicForMission(selectedMission, en)?.id,
                                troopClass: en.troopClass,
                                element: en.element,
                              });
                            }}
                            title={`${en.name} 상세정보`}
                            className={en.isBoss ? 'border-[#F2C15A]' : 'border-[#A65143]'}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1 text-[11px]">
                              <span className="font-bold text-[#FAF0DC] truncate">
                                {en.isBoss ? '★' : ''}
                                {en.name}
                              </span>
                              <span className="font-mono-num text-[#E5BC66] shrink-0">Lv.{en.level}</span>
                            </div>
                            <div className="text-[10px] text-[#B7A68F] truncate">
                              {cls.name} · <span style={{ color: elem.color }}>{elem.hanja}</span>
                              {en.roleTag ? ` · ${en.roleTag}` : ''}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {inspectedEnemy && inspectedTpl && inspectedDerived && inspectedClass && inspectedElem && (
                  <div className="rounded-lg border border-[#6E4F32] bg-[#16110C] p-3 space-y-2.5 text-xs">
                    <div className="flex items-center gap-3 border-b border-[#3D2E20] pb-2">
                      <HeroPortrait
                        src={inspectedEnemy.portraitUrl ?? inspectedTpl.portraitUrl}
                        name={inspectedEnemy.name}
                        element={inspectedEnemy.element ?? inspectedTpl.element}
                        size="md"
                        isEnemy
                        onClick={() =>
                          inspectEnemy({
                            enemyId: inspectedEnemy.enemyTemplateId,
                            customName: inspectedEnemy.name,
                            customTitle: inspectedEnemy.title,
                            overridePortraitUrl: inspectedEnemy.portraitUrl ?? inspectedTpl.portraitUrl,
                            level: inspectedEnemy.level,
                            difficulty: selectedMission.difficulty,
                            isBoss: inspectedEnemy.isBoss,
                            bossMechanicId: resolveBossMechanicForMission(selectedMission, inspectedEnemy)?.id,
                            troopClass: inspectedEnemy.troopClass,
                            element: inspectedEnemy.element,
                          })
                        }
                        title={`${inspectedEnemy.name} 상세정보`}
                        className={inspectedEnemy.isBoss ? 'border-[#F2C15A]' : 'border-[#A65143]'}
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#FFF4DC] truncate">
                            {inspectedEnemy.isBoss ? '★ 적 총수 · ' : ''}
                            {inspectedEnemy.name}
                          </span>
                          <span className="font-mono-num font-bold text-[#E5BC66] shrink-0">
                            Lv.{inspectedEnemy.level}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#C8B89A] truncate">
                          {inspectedTpl.factionLabel} · {inspectedEnemy.title ?? inspectedTpl.title}
                        </div>
                        <div className="text-[11px] text-[#DFCAA2]">
                          {inspectedClass.name} ({TROOP_FAMILY_NAMES[inspectedClass.family]}) ·{' '}
                          <span style={{ color: inspectedElem.color }}>
                            {inspectedElem.name}({inspectedElem.hanja})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Full Derived Stats Grid */}
                    <div className="grid grid-cols-3 @sm:grid-cols-5 gap-1.5 rounded bg-[#100C09] border border-[#3B2C1E] p-2 font-mono-num text-[11px]">
                      <div>
                        <div className="text-[9.5px] text-[#9E8E78]">병력</div>
                        <div className="font-bold text-[#FAF0DC]">{inspectedDerived.maxHp}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-[#9E8E78]">기력</div>
                        <div className="font-bold text-[#6BB5F5]">{inspectedDerived.maxSp}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-[#9E8E78]">공격</div>
                        <div className="font-bold text-[#FF8C7A]">{inspectedDerived.atk}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-[#9E8E78]">책략</div>
                        <div className="font-bold text-[#BA85E8]">{inspectedDerived.mag}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-[#9E8E78]">방어</div>
                        <div className="font-bold text-[#DFCAA2]">{inspectedDerived.def}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-[#9E8E78]">속도</div>
                        <div className="font-bold text-[#5ED098]">{inspectedDerived.spd}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-[#9E8E78]">치명</div>
                        <div className="font-bold text-[#F2C15A]">{inspectedDerived.critRate}%</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-[#9E8E78]">회피</div>
                        <div className="font-bold text-[#7BE3B0]">{inspectedDerived.evadeRate}%</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-[#9E8E78]">이동</div>
                        <div className="font-bold text-[#FAF0DC]">{inspectedDerived.moveRange}칸</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-[#9E8E78]">사거리</div>
                        <div className="font-bold text-[#6BB5F5]">{inspectedDerived.attackRange}칸</div>
                      </div>
                    </div>

                    {/* Troop & Element Counter Info */}
                    <div className="text-[11px] text-[#C8B89A] flex flex-wrap gap-x-3 gap-y-0.5">
                      <span>
                        유리 병종:{' '}
                        <strong className="text-[#5ED098]">
                          {inspectedClass.strongAgainst.length > 0
                            ? inspectedClass.strongAgainst.map((f) => TROOP_FAMILY_NAMES[f]).join('·')
                            : '없음'}
                        </strong>
                      </span>
                      <span>
                        약점 병종:{' '}
                        <strong className="text-[#E05A47]">
                          {inspectedClass.weakAgainst.length > 0
                            ? inspectedClass.weakAgainst.map((f) => TROOP_FAMILY_NAMES[f]).join('·')
                            : '없음'}
                        </strong>
                      </span>
                      <span>
                        약점 속성:{' '}
                        <strong style={{ color: ELEMENT_INFO[inspectedElem.weakTo].color }}>
                          {ELEMENT_INFO[inspectedElem.weakTo].name}({ELEMENT_INFO[inspectedElem.weakTo].hanja})
                        </strong>
                      </span>
                    </div>

                    {/* Enemy Active & Signature Skills */}
                    <div className="space-y-1.5">
                      <div className="font-bold text-[#F5DFAD] text-[11px]">
                        보유 스킬 (전술 기준 {getSkillGradeBadgeLabel(enemySkillLv)})
                      </div>
                      <div className="space-y-1">
                        {inspectedSkills.map((sk) => {
                          const cost = getSkillEffectiveSpCost(sk, enemySkillLv);
                          const badge =
                            getSkillLevelSystem(sk) === 'STAGE'
                              ? null
                              : getSkillLevelBadgeText(sk, enemySkillLv);
                          return (
                            <button
                              key={sk.id}
                              type="button"
                              onClick={() => inspectSkill(sk.id, enemySkillLv)}
                              className="w-full text-left rounded bg-[#110D0A] hover:bg-[#1C1510] border border-[#3B2C1E] hover:border-[#8D6C3E] px-2 py-1.5 space-y-0.5 transition-colors cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="font-bold text-[#FFF2D6]">
                                  {getSkillDisplayName(sk, enemySkillLv)}
                                  {badge ? ` [${badge}]` : ''}
                                </span>
                                <span className="font-mono-num text-[10px] text-[#B7A68F]">
                                  {sk.isPassive
                                    ? '상시 패시브'
                                    : `SP ${cost} · 사거리 ${sk.range} · 범위 ${sk.aoeRadius === 0 ? '단일' : `${sk.aoeRadius}칸`} · 쿨 ${sk.cooldown}`}
                                </span>
                              </div>
                              <p className="text-[10.5px] text-[#C8B89A] leading-snug">{sk.description}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Traits & Quote */}
                    {inspectedTpl.innateTraits.length > 0 && (
                      <div className="text-[11px] text-[#C8B89A] space-y-0.5 pt-1 border-t border-[#342619]">
                        {inspectedTpl.innateTraits.map((tid) => {
                          const tr = TRAITS[tid];
                          if (!tr) return null;
                          return (
                            <div key={tid}>
                              <strong className="text-[#E5BC66]">{tr.name}:</strong> {tr.combatEffectLabel}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <div className="text-[11px] italic text-[#9E8E78]">“{inspectedTpl.quote}”</div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="shrink-0 flex items-center justify-end gap-2 px-4 py-2.5 border-t border-[#4A3828] bg-[#14100C]">
              <button
                type="button"
                onClick={() => setShowReconModal(false)}
                className="px-4 py-1.5 rounded-lg border border-[#5A442C] bg-[#221A13] hover:bg-[#2F241A] text-xs font-bold text-[#DFCAA2] cursor-pointer"
              >
                닫기
              </button>
              <button
                type="button"
                disabled={formationSlots.length === 0}
                onClick={() => {
                  setShowReconModal(false);
                  onStartBattle(selectedMission);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#B83232] via-[#D64242] to-[#B83232] hover:brightness-110 border border-[#E8A559]/75 text-xs font-bold text-[#FFF7E8] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>출정 개시 ({formationSlots.length}/20)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showTacticalGuide && (
        <TacticalGuideModal
          onClose={() => setShowTacticalGuide(false)}
          compact={compact}
        />
      )}
      {showCampaignDifficulty && (() => {
        const deployedLevels = (saveState?.deployedIds ?? [])
          .map((id) => saveState?.roster[id]?.level ?? 1);
        const avgLv =
          deployedLevels.length > 0
            ? deployedLevels.reduce((a, b) => a + b, 0) / deployedLevels.length
            : selectedMission.recommendedLevel;
        return (
          <CampaignDifficultyModal
            open={showCampaignDifficulty}
            onClose={() => setShowCampaignDifficulty(false)}
            tactics={campaignTactics}
            onChangeTactics={handleUpdateCampaignTactics}
            mission={selectedMission}
            playerFormationId={saveState?.formationId ?? 'SQUARE'}
            avgPartyLevel={avgLv}
          />
        );
      })()}
    </div>
  );
};
