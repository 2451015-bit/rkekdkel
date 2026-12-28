import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Gem,
  Hammer,
  Link2,
  Lock,
  Sparkles,
  Swords,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import {
  DESTINY_SOUL_HERO_IDS,
  DESTINY_SOUL_LEVELS,
  DESTINY_SOUL_MAX_LEVEL,
  DESTINY_SOUL_MIN_BOND_AFFINITY,
  DESTINY_SOUL_MIN_HERO_LEVEL,
  DESTINY_SOUL_PAIRS,
  DESTINY_SOUL_SYSTEM_NAME,
  DESTINY_SOUL_SYSTEM_SUBTITLE,
  DestinySoulPairId,
  DestinySoulRingSpec,
  computeDestinySoulBattleBonuses,
  evaluateAllDestinySoulPairs,
  getDestinySoulLadderForPair,
  getDestinySoulPairById,
  getDestinySoulUpgradeCost,
} from '../data/destinySoulData';
import { HERO_TEMPLATES, ITEM_TEMPLATES, SKILLS } from '../data/gameData';
import { BondState, DestinySoulState, HeroInstance, InventoryItem } from '../types/game';
import { getPromotionLabel } from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';

export interface DestinySoulPanelProps {
  roster: Record<string, HeroInstance>;
  deployedIds: string[];
  bonds: Record<string, BondState>;
  soulState?: DestinySoulState;
  inventory?: InventoryItem[];
  gold: number;
  iron?: number;
  enhanceStones?: number;
  promotionSeals: number;
  heroMaterials: Record<string, number>;
  compact?: boolean;
  onUpgradeSoul: (pairId?: DestinySoulPairId) => string;
  onDeployPair?: (pairId?: DestinySoulPairId) => string;
  onForgeRing?: (templateId: string) => string;
  onAutoEquipRings?: (pairId: DestinySoulPairId) => string;
  onOpenRecruit?: () => void;
  onClose?: () => void;
}

export const DestinySoulPanel: React.FC<DestinySoulPanelProps> = ({
  roster,
  deployedIds,
  bonds,
  soulState,
  inventory = [],
  gold,
  iron = 0,
  enhanceStones = 0,
  promotionSeals,
  heroMaterials,
  compact = false,
  onUpgradeSoul,
  onDeployPair,
  onForgeRing,
  onAutoEquipRings,
  onOpenRecruit,
  onClose,
}) => {
  const [selectedPairId, setSelectedPairId] = useState<DestinySoulPairId>('nakrang_hodong');
  const [feedback, setFeedback] = useState<string | null>(null);

  const allStatuses = useMemo(
    () =>
      evaluateAllDestinySoulPairs({
        roster,
        deployedIds,
        bonds,
        soulState,
        inventory,
      }),
    [roster, deployedIds, bonds, soulState, inventory]
  );

  const pairDef = getDestinySoulPairById(selectedPairId);
  const status =
    allStatuses.find((s) => s.pairId === selectedPairId) ?? allStatuses[0];

  const heroATpl = HERO_TEMPLATES[pairDef.heroAId];
  const heroBTpl = HERO_TEMPLATES[pairDef.heroBId];
  const heroAInst = roster[pairDef.heroAId];
  const heroBInst = roster[pairDef.heroBId];
  const heroASig = heroATpl ? SKILLS[heroATpl.signatureSkillId] : undefined;
  const heroBSig = heroBTpl ? SKILLS[heroBTpl.signatureSkillId] : undefined;

  const currentBonuses = useMemo(
    () => computeDestinySoulBattleBonuses({ status, heroId: pairDef.heroAId }),
    [status, pairDef.heroAId]
  );

  const upgradeCost = getDestinySoulUpgradeCost(status.soulLevel);
  const combinedShards = DESTINY_SOUL_HERO_IDS.reduce(
    (sum, hid) => sum + (heroMaterials[hid] ?? 0),
    0
  );

  const anyPairCanUpgrade = allStatuses.some((s) => s.canUpgradeSoul);
  const canAffordUpgrade =
    upgradeCost !== null &&
    gold >= upgradeCost.goldCost &&
    promotionSeals >= upgradeCost.sealCost &&
    combinedShards >= upgradeCost.shardCost;
  const canUpgradeNow = anyPairCanUpgrade && canAffordUpgrade && upgradeCost !== null;

  const [heroAName, heroBName] = pairDef.name.split(' · ');

  const conditions = [
    {
      id: 'deploy',
      ok: status.bothDeployed,
      label: '동일 전장 동시 출진',
      detail: status.bothDeployed
        ? '출진 편성 완료'
        : status.hasBothOwned
        ? '두 장수를 함께 출진 편성에 배치해야 합니다'
        : '상시 모집에서 설화(UR) 장수를 등용하세요',
    },
    {
      id: 'level',
      ok: status.bothLevelOk,
      label: `양장 레벨 Lv.${DESTINY_SOUL_MIN_HERO_LEVEL}+`,
      detail: `${heroAName} Lv.${status.nakrangLevel} · ${heroBName} Lv.${status.hodongLevel}`,
    },
    {
      id: 'growth',
      ok: status.growthGateOk,
      label: `양장 C등급+ 또는 인연도 ${DESTINY_SOUL_MIN_BOND_AFFINITY}+`,
      detail: `${heroAName} ${getPromotionLabel(status.nakrangPromo as HeroInstance['promotionTier'])} · ${heroBName} ${getPromotionLabel(status.hodongPromo as HeroInstance['promotionTier'])} · 인연도 ${status.bondAffinity}`,
    },
  ];

  const renderRingCard = (
    ring: DestinySoulRingSpec,
    owned: boolean,
    wornByOwner: boolean,
    ownerHero: HeroInstance | undefined,
    ownerLabel: string
  ) => {
    const itemTpl = ITEM_TEMPLATES[ring.templateId];
    const canAffordForge =
      gold >= ring.forgeGold && iron >= ring.forgeIron && enhanceStones >= ring.forgeStones;
    const eqRingInstId = ownerHero?.equippedItems?.RING;
    const eqRingTplId = eqRingInstId
      ? inventory.find((it) => it.instanceId === eqRingInstId)?.templateId
      : undefined;
    const otherWorn = eqRingTplId && eqRingTplId !== ring.templateId;

    return (
      <div
        key={ring.templateId}
        data-testid={`destiny-ring-card-${ring.templateId}`}
        className={`rounded-xl p-3 border transition-colors ${
          wornByOwner
            ? 'bg-gradient-to-br from-[#341628]/90 to-[#1B122B]/90 border-[#FBBF24] shadow-[0_0_16px_rgba(251,191,36,0.2)]'
            : owned
            ? 'bg-[#211325]/90 border-[#F472B6]/65'
            : 'bg-[#140E18]/90 border-[#4A2E44]'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Gem
                className={`w-4 h-4 shrink-0 ${
                  wornByOwner
                    ? 'text-[#FDE047]'
                    : owned
                    ? 'text-[#F9A8D4]'
                    : 'text-[#9D7F97]'
                }`}
              />
              <span className="text-xs @sm:text-sm font-black text-[#FCE7F3]">
                {ring.name}
              </span>
              <span className="text-[10px] font-mono-num text-[#E9D5FF]/70">
                {ring.hanja}
              </span>
            </div>
            <div className="mt-0.5 text-[10.5px] text-[#C4B5FD]">
              전용 장수: <span className="font-bold text-[#FBCFE8]">{ownerLabel}</span> · 부위: 반지(가락지)
            </div>
          </div>
          <span
            className={`px-1.5 py-0.5 rounded text-[9.5px] font-extrabold shrink-0 whitespace-nowrap ${
              wornByOwner
                ? 'bg-[#854D0E] text-[#FEF08A] border border-[#FBBF24]/70'
                : owned
                ? 'bg-[#831843] text-[#FCE7F3] border border-[#F472B6]/60'
                : 'bg-[#2A1D2B] text-[#B89CB2] border border-[#5B3D55]'
            }`}
          >
            {wornByOwner ? '전용 착용중' : owned ? '보유중(미착용)' : '미단조'}
          </span>
        </div>

        <div className="mt-2 space-y-1 text-[10.5px] leading-snug">
          {itemTpl && (
            <div className="text-[#FDE68A] font-semibold">
              착용 능력: {itemTpl.baseStats.atk ? `공 +${itemTpl.baseStats.atk} ` : ''}
              {itemTpl.baseStats.mag ? `책 +${itemTpl.baseStats.mag} ` : ''}
              {itemTpl.baseStats.def ? `방 +${itemTpl.baseStats.def} ` : ''}
              {itemTpl.baseStats.hp ? `병력 +${itemTpl.baseStats.hp} ` : ''}
              {itemTpl.baseStats.crit ? `치명 +${itemTpl.baseStats.crit}%` : ''}
            </div>
          )}
          <div className={`${owned ? 'text-[#86EFAC]' : 'text-[#A78B9F]'}`}>
            기본 보유 패시브: {ring.baseOwnerBonusSummary}
          </div>
          {otherWorn && (
            <div className="text-[#FCA5A5] text-[10px]">
              현재 다른 반지({ITEM_TEMPLATES[eqRingTplId]?.name ?? eqRingTplId}) 착용 중
            </div>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[10px] font-mono-num text-[#E9D5FF]/80">
            단조: 은화 {ring.forgeGold.toLocaleString()} · 철 {ring.forgeIron} · 강화석 {ring.forgeStones}
          </div>
          {!owned && onForgeRing && (
            <button
              type="button"
              data-testid={`forge-destiny-ring-${ring.templateId}`}
              disabled={!canAffordForge}
              onClick={() => setFeedback(onForgeRing(ring.templateId))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold border transition-all ${
                canAffordForge
                  ? 'bg-gradient-to-r from-[#D97706] to-[#B45309] border-[#FDE68A]/70 text-[#FFFBEB] cursor-pointer hover:brightness-110'
                  : 'bg-[#261822] border-[#52354A] text-[#8E7187] cursor-not-allowed'
              }`}
            >
              <Hammer className="w-3 h-3" />
              가락지 단조
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      data-testid="destiny-soul-panel"
      className="flex flex-col rounded-xl overflow-hidden border border-[#F472B6]/65 bg-gradient-to-b from-[#250E1E] via-[#170C1A] to-[#0E0913] shadow-[0_18px_50px_rgba(244,114,182,0.18)]"
    >
      {/* Top Banner */}
      <header className="relative shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 @sm:px-5 py-3 border-b border-[#831843]/70 bg-gradient-to-r from-[#3A112A] via-[#26102F] to-[#1B1334]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F472B6] to-[#7E22CE] border border-[#FBCFE8]/70 flex items-center justify-center shadow shrink-0">
            <Sparkles className="w-4 h-4 text-[#FFF7ED]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm @sm:text-base font-black text-[#FCE7F3] tracking-wide truncate">
                {DESTINY_SOUL_SYSTEM_NAME}
              </h2>
              <span className="px-1.5 py-0.5 rounded bg-[#BE185D]/80 border border-[#F9A8D4]/60 text-[10px] font-mono-num font-black text-[#FCE7F3] shrink-0">
                4쌍 차별화 연혼 · Lv.{status.soulLevel}/{DESTINY_SOUL_MAX_LEVEL}
              </span>
            </div>
            <p className="text-[11px] text-[#E9D5FF]/85 truncate">
              {DESTINY_SOUL_SYSTEM_SUBTITLE} ·{' '}
              {status.isResonanceActive
                ? '전장 공명 활성화 중'
                : status.pairRingsActive
                ? '쌍환 가락지 공명 활성'
                : '공명 조건 대기'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-2 text-[10.5px] font-mono-num text-[#F3E8FF] bg-black/35 border border-[#831843]/60 rounded-lg px-2.5 py-1">
            <Coins className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>{gold.toLocaleString()}</span>
            <span className="text-[#6B4A62]">|</span>
            <span>철 {iron}</span>
            <span className="text-[#6B4A62]">|</span>
            <span>석 {enhanceStones}</span>
            <span className="text-[#6B4A62]">|</span>
            <span>인장 {promotionSeals}</span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="p-1.5 rounded-lg bg-[#2B1525] border border-[#831843] text-[#F9A8D4] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Pair Selector Tabs (3 Couples) */}
      <div className="px-3 @sm:px-5 pt-3 flex flex-wrap gap-2">
        {DESTINY_SOUL_PAIRS.map((p) => {
          const pStat = allStatuses.find((s) => s.pairId === p.id);
          const isSelected = p.id === selectedPairId;
          return (
            <button
              key={p.id}
              type="button"
              data-testid={`destiny-pair-tab-${p.id}`}
              onClick={() => {
                setSelectedPairId(p.id);
                setFeedback(null);
              }}
              className={`flex-1 min-w-[165px] px-3 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-r from-[#4A1432] to-[#29133D] border-[#FBBF24] text-[#FFF7ED] shadow-[0_0_16px_rgba(244,114,182,0.3)]'
                  : 'bg-[#1A0F1D]/90 border-[#5B3452] text-[#E9D5FF]/85 hover:border-[#F472B6]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs @sm:text-sm font-black truncate">{p.name}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold shrink-0 ${
                    pStat?.isResonanceActive
                      ? 'bg-[#166534] text-[#DCFCE7]'
                      : pStat?.pairRingsActive
                      ? 'bg-[#854D0E] text-[#FEF08A]'
                      : pStat?.hasBothOwned
                      ? 'bg-[#581C87] text-[#E9D5FF]'
                      : 'bg-[#2A1D2B] text-[#A78B9F]'
                  }`}
                >
                  {pStat?.isResonanceActive
                    ? '공명 활성'
                    : pStat?.pairRingsActive
                    ? '쌍환 활성'
                    : pStat?.hasBothOwned
                    ? '보유 완료'
                    : '미완'}
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-1.5 text-[10px]">
                <span className="text-[#FBCFE8]/75 truncate">{p.storyTag}</span>
                <span
                  className="px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 border"
                  style={{
                    borderColor: `${p.accentColor}80`,
                    color: p.accentColor,
                    backgroundColor: `${p.accentColor}1A`,
                  }}
                >
                  {p.roleBadge}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className={`${compact ? 'p-3 space-y-3' : 'p-4 @sm:p-5 space-y-4'}`}>
        {/* Hero Pair Showcase Bridge */}
        <section className="rounded-xl border border-[#9D174D]/70 bg-gradient-to-r from-[#311224]/90 via-[#1D1027]/95 to-[#161936]/90 p-3 @sm:p-4">
          <div className="grid grid-cols-1 @md:grid-cols-[1fr_auto_1fr] items-center gap-3 @sm:gap-4">
            {/* Hero A */}
            <div className="flex items-center gap-3 p-2.5 rounded-lg bg-black/30 border border-[#F472B6]/45">
              {heroATpl && (
                <HeroPortrait
                  src={heroATpl.portraitUrl}
                  name={heroATpl.name}
                  element={heroATpl.element}
                  promotionTier={heroAInst ? (heroAInst.promotionTier ?? 0) : 6}
                  size={compact ? 'md' : 'lg'}
                />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm @sm:text-base font-black text-[#FCE7F3]">
                    {heroATpl?.name ?? heroAName}
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono-num font-black bg-[#9D174D] text-[#FCE7F3]">
                    {heroAInst
                      ? `Lv.${heroAInst.level} · ${getPromotionLabel(heroAInst.promotionTier ?? 0)}`
                      : '미보유'}
                  </span>
                </div>
                <div className="text-[11px] text-[#F9A8D4] font-semibold truncate">
                  고유기: {heroASig?.name ?? '-'}
                </div>
                <div className="text-[10.5px] text-[#DDD6FE]/85 line-clamp-2 leading-snug">
                  {pairDef.heroASummary}
                </div>
              </div>
            </div>

            {/* Center Resonance Emblem */}
            <div className="flex flex-col items-center justify-center gap-1.5 px-2">
              <div
                className={`w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center font-mono-num transition-all ${
                  status.isResonanceActive
                    ? 'border-[#FBBF24] bg-gradient-to-br from-[#BE185D] to-[#7E22CE] shadow-[0_0_26px_rgba(244,114,182,0.65)]'
                    : status.pairRingsActive
                    ? 'border-[#F59E0B] bg-gradient-to-br from-[#78350F] to-[#4A1432] shadow-[0_0_20px_rgba(245,158,11,0.4)]'
                    : 'border-[#6B4A62] bg-[#1E1320]'
                }`}
              >
                <span className="text-[9.5px] font-bold text-[#FBCFE8] leading-none">연혼</span>
                <span className="text-lg font-black text-white leading-tight">
                  Lv.{status.soulLevel}
                </span>
              </div>
              <span
                className={`text-[10px] font-extrabold whitespace-nowrap ${
                  status.isResonanceActive
                    ? 'text-[#FDE68A]'
                    : status.pairRingsActive
                    ? 'text-[#FCD34D]'
                    : 'text-[#C4B5FD]/80'
                }`}
              >
                {status.isResonanceActive
                  ? '공명 활성'
                  : status.pairRingsActive
                  ? '쌍환 활성'
                  : '공명 대기'}
              </span>
              {status.minPairHeroLevel >= DESTINY_SOUL_MIN_HERO_LEVEL && (
                <span className="text-[10px] font-mono-num text-[#86EFAC] whitespace-nowrap">
                  레벨 시너지 +{status.heroLevelSynergyBonusPct}%
                </span>
              )}
            </div>

            {/* Hero B */}
            <div className="flex items-center gap-3 p-2.5 rounded-lg bg-black/30 border border-[#60A5FA]/45">
              {heroBTpl && (
                <HeroPortrait
                  src={heroBTpl.portraitUrl}
                  name={heroBTpl.name}
                  element={heroBTpl.element}
                  promotionTier={heroBInst ? (heroBInst.promotionTier ?? 0) : 6}
                  size={compact ? 'md' : 'lg'}
                />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm @sm:text-base font-black text-[#E0F2FE]">
                    {heroBTpl?.name ?? heroBName}
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono-num font-black bg-[#1E3A8A] text-[#DBEAFE]">
                    {heroBInst
                      ? `Lv.${heroBInst.level} · ${getPromotionLabel(heroBInst.promotionTier ?? 0)}`
                      : '미보유'}
                  </span>
                </div>
                <div className="text-[11px] text-[#93C5FD] font-semibold truncate">
                  고유기: {heroBSig?.name ?? '-'}
                </div>
                <div className="text-[10.5px] text-[#DDD6FE]/85 line-clamp-2 leading-snug">
                  {pairDef.heroBSummary}
                </div>
              </div>
            </div>
          </div>

          {/* Condition Checklist */}
          <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-1 @md:grid-cols-3 gap-2">
            {conditions.map((cond) => (
              <div
                key={cond.id}
                className={`flex items-start gap-2 rounded-lg px-2.5 py-2 border text-xs ${
                  cond.ok
                    ? 'bg-[#0F2E22]/75 border-[#34D399]/60 text-[#D1FAE5]'
                    : 'bg-[#241222]/80 border-[#7A3558] text-[#FBCFE8]'
                }`}
              >
                {cond.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                ) : (
                  <Lock className="w-4 h-4 text-[#F472B6] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="font-bold leading-tight">{cond.label}</div>
                  <div className="text-[10.5px] opacity-85 mt-0.5">{cond.detail}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Action Bar */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {!status.hasBothOwned && onOpenRecruit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onOpenRecruit();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#E5BC66] to-[#B7822E] text-[#1A1106] text-xs font-extrabold cursor-pointer hover:brightness-110"
                >
                  <Ticket className="w-3.5 h-3.5" />
                  상시 모집에서 설화(UR) 등용하기
                </button>
              )}
              {status.hasBothOwned && !status.bothDeployed && onDeployPair && (
                <button
                  type="button"
                  data-testid="destiny-soul-deploy-pair"
                  onClick={() => setFeedback(onDeployPair(pairDef.id))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-extrabold cursor-pointer hover:brightness-110"
                >
                  <Users className="w-3.5 h-3.5" />
                  {pairDef.name} 동시 출진 배치
                </button>
              )}
            </div>

            {upgradeCost ? (
              <button
                type="button"
                data-testid="destiny-soul-upgrade-btn"
                disabled={!canUpgradeNow}
                onClick={() => setFeedback(onUpgradeSoul(pairDef.id))}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-extrabold transition-all border ${
                  canUpgradeNow
                    ? 'bg-gradient-to-r from-[#EC4899] via-[#DB2777] to-[#9333EA] border-[#FBCFE8] text-white shadow-[0_0_18px_rgba(236,72,153,0.45)] hover:brightness-110 cursor-pointer'
                    : 'bg-[#281A27] border-[#57344E] text-[#9E7E97] cursor-not-allowed'
                }`}
              >
                <Swords className="w-3.5 h-3.5" />
                <span>
                  연혼 Lv.{upgradeCost.nextLevel} 강화 · 은화 {upgradeCost.goldCost.toLocaleString()} · 인장{' '}
                  {upgradeCost.sealCost}
                  {upgradeCost.shardCost > 0 ? ` · 조각 ${upgradeCost.shardCost}` : ''}
                </span>
              </button>
            ) : (
              <span className="px-3 py-1.5 rounded-lg bg-[#422006] border border-[#FBBF24] text-xs font-extrabold text-[#FDE68A]">
                천년연혼(Lv.10) 최고 경지 달성
              </span>
            )}
          </div>

          {feedback && (
            <div
              data-testid="destiny-soul-feedback"
              className="mt-2 px-3 py-1.5 rounded-lg bg-[#23152A] border border-[#F472B6]/65 text-xs text-[#FCE7F3] font-semibold"
            >
              {feedback}
            </div>
          )}
        </section>

        {/* 전용 가락지(반지) 공방 & 쌍환 공명 패널 */}
        <section
          data-testid="destiny-soul-rings-section"
          className="rounded-xl border border-[#F59E0B]/60 bg-gradient-to-b from-[#241320]/95 to-[#150E1E]/95 p-3 @sm:p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Link2 className="w-4 h-4 text-[#FBBF24] shrink-0" />
                <h3 className="text-xs @sm:text-sm font-black text-[#FDE68A]">
                  전용 가락지(반지) · {pairDef.pairRingTitle}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                    status.pairRingsActive
                      ? 'bg-[#854D0E] border-[#FDE047] text-[#FEF9C3]'
                      : 'bg-[#2A1A28] border-[#6E4466] text-[#D8B4FE]'
                  }`}
                >
                  {status.pairRingsActive ? '쌍환 공명 발동중' : '쌍환 공명 비활성'}
                </span>
              </div>
              <p className="mt-0.5 text-[10.5px] text-[#E9D5FF]/85">
                {pairDef.pairRingSummary} ·{' '}
                <span className="text-[#FCA5A5] font-semibold">
                  양 장수가 각자 전용 가락지를 동시에 착용해야만 쌍환 공명이 발동됩니다.
                </span>
              </p>
            </div>

            {onAutoEquipRings && status.hasBothOwned && (status.ringAOwned || status.ringBOwned) && (
              <button
                type="button"
                data-testid="destiny-auto-equip-rings"
                onClick={() => setFeedback(onAutoEquipRings(pairDef.id))}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#B45309] to-[#7C2D12] border border-[#FBBF24]/70 text-[11px] font-extrabold text-[#FEF3C7] cursor-pointer hover:brightness-110 shrink-0"
              >
                전용 가락지 자동 장착
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
            {renderRingCard(
              pairDef.ringA,
              status.ringAOwned,
              status.ringAWornByA,
              heroAInst,
              heroATpl?.name ?? heroAName
            )}
            {renderRingCard(
              pairDef.ringB,
              status.ringBOwned,
              status.ringBWornByB,
              heroBInst,
              heroBTpl?.name ?? heroBName
            )}
          </div>
        </section>

        {/* Active Combat Bonus Summary */}
        <section className="rounded-xl border border-[#6D28D9]/55 bg-[#150E20]/90 p-3 @sm:p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs @sm:text-sm font-black text-[#F5D0FE]">
              현재 적용 전투 효과 · {status.tierDef.title}
            </h3>
            <span className="text-[10.5px] font-mono-num text-[#FDE68A]">
              양장 최소 Lv.{status.minPairHeroLevel} 기준 추가 증폭 +{status.heroLevelSynergyBonusPct}%
            </span>
          </div>
          <div className="grid grid-cols-2 @sm:grid-cols-4 @md:grid-cols-6 gap-2 text-[11px] font-mono-num">
            {[
              {
                label: '공격/책략',
                val: `+${status.isResonanceActive || status.pairRingsActive ? currentBonuses.atkPct : status.tierDef.atkPct}%`,
              },
              {
                label: '최대 병력',
                val: `+${status.isResonanceActive || status.pairRingsActive ? currentBonuses.hpPct : status.tierDef.hpPct}%`,
              },
              {
                label: '방어력',
                val: `+${status.isResonanceActive || status.pairRingsActive ? currentBonuses.defPct : status.tierDef.defPct}%`,
              },
              {
                label: '치명/피해',
                val: `+${status.isResonanceActive || status.pairRingsActive ? currentBonuses.critRate : status.tierDef.critRate}% / +${status.isResonanceActive || status.pairRingsActive ? currentBonuses.critDmgPct : status.tierDef.critDmgPct}%`,
              },
              {
                label: '피해 감소',
                val: `-${status.isResonanceActive || status.pairRingsActive ? currentBonuses.dmgReductionPct : status.tierDef.dmgReductionPct}%`,
              },
              {
                label: '개전 기력',
                val: `+${status.isResonanceActive || status.pairRingsActive ? currentBonuses.startSp : status.tierDef.startSp}`,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg bg-black/35 border border-white/10 px-2.5 py-2 text-center"
              >
                <div className="text-[10px] text-[#D8B4FE]">{stat.label}</div>
                <div
                  className={`text-xs font-black mt-0.5 ${
                    status.isResonanceActive || status.pairRingsActive
                      ? 'text-[#FDE68A]'
                      : 'text-[#E5E7EB]/75'
                  }`}
                >
                  {stat.val}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Lv.1 ~ Lv.10 Differentiated Tier Ladder */}
        <section className="space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-1">
            <h3 className="text-xs @sm:text-sm font-black text-[#FCE7F3]">
              {pairDef.name} 전용 차별화 해금 능력 (Lv.1 ~ Lv.10)
            </h3>
            <span className="text-[10.5px] font-semibold" style={{ color: pairDef.accentColor }}>
              {pairDef.roleBadge} · {pairDef.themeSummary}
            </span>
          </div>
          <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
            {getDestinySoulLadderForPair(pairDef.id).map((def) => {
              const unlocked = status.soulLevel >= def.level;
              const isCurrent = status.soulLevel === def.level;
              return (
                <div
                  key={def.level}
                  className={`rounded-lg p-2.5 border transition-colors ${
                    isCurrent
                      ? 'bg-gradient-to-r from-[#4A1432]/90 to-[#29133D]/90 border-[#FBBF24] shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                      : unlocked
                      ? 'bg-[#221226]/85 border-[#F472B6]/55'
                      : 'bg-[#120D16]/85 border-[#3A283A] opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-6 h-6 rounded-md flex items-center justify-center text-[10.5px] font-mono-num font-black border shrink-0"
                        style={{
                          borderColor: unlocked ? def.accentColor : '#5A4159',
                          color: unlocked ? '#FFF7ED' : '#9E859E',
                          backgroundColor: unlocked ? `${def.accentColor}33` : 'rgba(0,0,0,0.25)',
                        }}
                      >
                        {def.level}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#FCE7F3] truncate">
                          {def.title}
                        </div>
                        <div className="text-[10px] text-[#E9D5FF]/75 truncate">
                          {def.tagline}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold shrink-0 ${
                        isCurrent
                          ? 'bg-[#FBBF24] text-[#1A1106]'
                          : unlocked
                          ? 'bg-[#166534] text-[#DCFCE7]'
                          : 'bg-[#2A1D2B] text-[#A78B9F]'
                      }`}
                    >
                      {isCurrent ? '현재' : unlocked ? '달성' : '미해금'}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[10.5px] font-semibold text-[#FDE68A] leading-snug">
                    {def.featureSummary}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

interface DestinySoulModalProps extends DestinySoulPanelProps {
  onClose: () => void;
}

export const DestinySoulModal: React.FC<DestinySoulModalProps> = ({
  compact = false,
  onClose,
  ...props
}) => {
  return (
    <div
      data-testid="destiny-soul-modal"
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-black/88 ${
        compact ? 'p-1.5' : 'p-2.5 @sm:p-5'
      }`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[94%] overflow-y-auto rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <DestinySoulPanel {...props} compact={compact} onClose={onClose} />
      </div>
    </div>
  );
};
