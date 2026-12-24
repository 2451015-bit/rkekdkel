import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Gem,
  Shield,
  Sparkles,
  Swords,
  Users,
  Wheat,
  X,
} from 'lucide-react';
import {
  EXPEDITION_RATION_MODES,
  FORMATIONS,
  HERO_TEMPLATES,
  TROOP_CLASSES,
} from '../data/gameData';
import { ALL_SPECIAL_REGIMENTS } from '../data/specialRegiments';
import { SPECIAL_TALISMANS, normalizeSpecialTalismansState } from '../data/specialTalismans';
import { SACRED_RELICS, normalizeSacredRelicsState, getRelicGradeIndex } from '../data/sacredRelics';
import { GameSaveState } from '../types/game';
import { calculateHeroCoreAndDerived, getHeroActiveTroopClass } from '../utils/combatMath';
import { scoreUnitPower } from '../utils/progressionLogic';
import { playSfx } from '../utils/sound';

interface SquadReadinessTooltipProps {
  save: GameSaveState;
  compact?: boolean;
  disabled?: boolean;
  onNavigateTab: (tab: 'ROSTER' | 'TROOP_HALL' | 'RELIC_HALL' | 'EXPEDITION') => void;
}

export const SquadReadinessTooltip: React.FC<SquadReadinessTooltipProps> = ({
  save,
  compact = false,
  disabled = false,
  onNavigateTab,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const badgeSummary = useMemo(() => {
    const deployedSlots = (save.formationSlots ?? []).filter((s) => Boolean(save.roster?.[s.heroId]));
    const deployedCount = deployedSlots.length;
    const maxSlots = Math.max(save.formationSlots?.length ?? 0, 5);
    const targetSlots = Math.min(5, maxSlots);
    const food = save.food ?? 0;
    const rationMode = save.expeditionRationMode ?? 'STANDARD';
    const foodCost = EXPEDITION_RATION_MODES[rationMode]?.foodCostPerBattle ?? 0;
    const foodEnough = food >= foodCost || foodCost === 0;
    const hasFront = deployedSlots.some((s) => s.row === 'FRONT');
    const fillRatio = deployedCount > 0 ? Math.min(1, deployedCount / targetSlots) : 0;
    const approxScore =
      deployedCount === 0
        ? 0
        : Math.round(fillRatio * 60 + (hasFront ? 20 : 8) + (foodEnough ? 20 : 10));
    const status: 'READY' | 'CAUTION' | 'LOW' =
      approxScore >= 85 && deployedCount > 0
        ? 'READY'
        : approxScore >= 50 && deployedCount > 0
        ? 'CAUTION'
        : 'LOW';
    return { deployedCount, targetSlots, status };
  }, [save.formationSlots, save.roster, save.food, save.expeditionRationMode]);

  const summary = useMemo(() => {
    if (!open) return null;
    const formationDef = FORMATIONS[save.formationId];
    const maxSlots = Math.max(save.formationSlots?.length ?? 0, 5);
    const deployedSlots = (save.formationSlots ?? []).filter((s) => Boolean(save.roster?.[s.heroId]));
    const deployedCount = deployedSlots.length;
    const rowCounts = { FRONT: 0, BACK: 0 };

    let totalPower = 0;
    let levelSum = 0;
    let weaponEquipped = 0;
    let armorEquipped = 0;
    let troopEquipped = 0;

    const heroesDetail = deployedSlots.map((slot) => {
      const hero = save.roster[slot.heroId];
      const tpl = HERO_TEMPLATES[hero.id];
      const rowKey: 'FRONT' | 'BACK' = slot.row === 'FRONT' ? 'FRONT' : 'BACK';
      rowCounts[rowKey] += 1;
      const activeTroop = getHeroActiveTroopClass(hero, save.inventory);
      const cls = TROOP_CLASSES[activeTroop];
      const { derived } = calculateHeroCoreAndDerived(hero, save.inventory, save.buildings, {
        formationId: save.formationId,
        formationLevel: save.formationLevels?.[save.formationId] ?? 1,
        row: slot.row,
        roster: save.roster,
        bonds: save.bonds,
        deployedIds: deployedSlots.map((d) => d.heroId),
        specialRegiments: save.specialRegiments,
        strategicFlags: save.strategicFlags,
        warArts: save.warArts,
        commandSeals: save.commandSeals,
        masterEmblems: save.masterEmblems,
        specialTalismans: save.specialTalismans,
        sacredRelics: save.sacredRelics,
        horses: save.horses,
        rpgTraitLevels: save.rpgTraitLevels,
        heroStatShopLevels: save.heroStatShopLevels,
      });
      const power = scoreUnitPower(derived);
      totalPower += power;
      levelSum += hero.level ?? 1;

      const hasWeapon = Boolean(hero.equippedItems?.WEAPON);
      const hasArmor = Boolean(hero.equippedItems?.ARMOR);
      const hasTroop = Boolean(hero.equippedItems?.TROOP);
      if (hasWeapon) weaponEquipped += 1;
      if (hasArmor) armorEquipped += 1;
      if (hasTroop) troopEquipped += 1;

      return {
        id: hero.id,
        name: tpl?.name ?? hero.id,
        level: hero.level ?? 1,
        className: cls?.name ?? activeTroop,
        row: rowKey,
        power,
        missingGearCount: (hasWeapon ? 0 : 1) + (hasArmor ? 0 : 1),
      };
    });

    const avgLevel = deployedCount > 0 ? Math.round((levelSum / deployedCount) * 10) / 10 : 0;
    const food = save.food ?? 0;
    const rationMode = save.expeditionRationMode ?? 'STANDARD';
    const rationDef = EXPEDITION_RATION_MODES[rationMode];
    const foodCost = rationDef?.foodCostPerBattle ?? 0;
    const foodEnough = food >= foodCost || foodCost === 0;

    const unlockedRegiments = ALL_SPECIAL_REGIMENTS.filter(
      (def) => Boolean(save.specialRegiments?.[def.id]?.unlocked)
    ).length;
    const normTalismans = normalizeSpecialTalismansState(save.specialTalismans);
    const unlockedTalismans = SPECIAL_TALISMANS.filter((t) => normTalismans[t.id]?.unlocked).length;
    const normRelics = normalizeSacredRelicsState(save.sacredRelics);
    const relicTotalEnhancement = SACRED_RELICS.reduce((s, r) => {
      const st = normRelics[r.id];
      return s + getRelicGradeIndex(st.grade) * 10 + (st.level - 1);
    }, 0);

    const issues: { text: string; severity: 'warn' | 'bad' }[] = [];
    if (deployedCount === 0) {
      issues.push({ text: '편성된 장수가 없습니다! 최소 1명 이상 배치하세요.', severity: 'bad' });
    } else if (deployedCount < Math.min(5, maxSlots)) {
      issues.push({ text: `빈 편성 슬롯 ${Math.min(5, maxSlots) - deployedCount}개 남음`, severity: 'warn' });
    }
    if (rowCounts.FRONT === 0 && deployedCount >= 2) {
      issues.push({ text: '전열 방어선 장수가 비어 있습니다.', severity: 'warn' });
    }
    if (deployedCount > 0 && weaponEquipped < deployedCount) {
      issues.push({ text: `무기 미장착 장수 ${deployedCount - weaponEquipped}명`, severity: 'warn' });
    }
    if (deployedCount > 0 && armorEquipped < deployedCount) {
      issues.push({ text: `갑주 미장착 장수 ${deployedCount - armorEquipped}명`, severity: 'warn' });
    }
    if (!foodEnough) {
      issues.push({ text: `출정 군량 부족 (필요 ${foodCost} / 보유 ${food})`, severity: 'warn' });
    }

    let score = 0;
    if (deployedCount > 0) {
      const fillRatio = Math.min(1, deployedCount / Math.min(5, maxSlots));
      const gearRatio = (weaponEquipped + armorEquipped) / Math.max(1, deployedCount * 2);
      const frontScore = rowCounts.FRONT > 0 ? 1 : 0.4;
      const foodScore = foodEnough ? 1 : 0.5;
      score = Math.round((fillRatio * 40 + gearRatio * 30 + frontScore * 15 + foodScore * 15));
    }

    const status: 'READY' | 'CAUTION' | 'LOW' =
      score >= 85 && deployedCount > 0 ? 'READY' : score >= 50 && deployedCount > 0 ? 'CAUTION' : 'LOW';

    return {
      formationName: formationDef?.name ?? save.formationId,
      deployedCount,
      targetSlots: Math.min(5, maxSlots),
      maxSlots,
      rowCounts,
      totalPower,
      avgLevel,
      weaponEquipped,
      armorEquipped,
      troopEquipped,
      food,
      foodCost,
      rationLabel: rationDef?.name ?? '표준 배급',
      foodEnough,
      unlockedRegiments,
      unlockedTalismans,
      relicTotalEnhancement,
      heroesDetail,
      issues,
      score,
      status,
    };
  }, [open, save]);

  const effectiveStatus = summary?.status ?? badgeSummary.status;
  const statusMeta =
    effectiveStatus === 'READY'
      ? {
          label: '출전 준비 완료',
          dot: 'bg-[#34D399] shadow-[0_0_8px_#34D399]',
          badge: 'border-[#34D399]/70 bg-[#123328] text-[#8FF5D1]',
          btnBorder: 'border-[#4CA97E]/75 bg-[#152820] text-[#C8FCE4] hover:border-[#6EE7B7]',
        }
      : effectiveStatus === 'CAUTION'
      ? {
          label: '정비 권장',
          dot: 'bg-[#F5C451] shadow-[0_0_8px_#F5C451]',
          badge: 'border-[#F5C451]/70 bg-[#3B2A11] text-[#FFE8A3]',
          btnBorder: 'border-[#A68148] bg-[#261D12] text-[#FDE68A] hover:border-[#F5C451]',
        }
      : {
          label: '편성 부족',
          dot: 'bg-[#F87171] shadow-[0_0_8px_#F87171]',
          badge: 'border-[#F87171]/70 bg-[#3B1618] text-[#FECACA]',
          btnBorder: 'border-[#A84448] bg-[#2A1415] text-[#FECACA] hover:border-[#F87171]',
        };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="dialog"
        data-testid="squad-readiness-toggle"
        onClick={() => {
          playSfx(open ? 'select' : 'scroll_open');
          setOpen((v) => !v);
        }}
        title="현재 부대 출전 준비 현황 상세 보기"
        className={`rpg-btn-press inline-flex items-center gap-1 rounded-lg border font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
          compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1.5 text-xs'
        } ${disabled ? 'border-[#2B2118] bg-[#18120D] text-[#5D5143] cursor-not-allowed' : statusMeta.btnBorder}`}
      >
        <span className={`w-2 h-2 rounded-full shrink-0 ${statusMeta.dot}`} />
        <span className="font-mono-num">
          {badgeSummary.deployedCount}/{badgeSummary.targetSlots}
        </span>
        {!compact && <span className="hidden @xl:inline">출전</span>}
        <ChevronDown
          className={`w-3 h-3 opacity-80 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && summary && (
        <div
          role="dialog"
          aria-label="부대 출전 준비 현황"
          data-testid="squad-readiness-popover"
          className="fixed @md:absolute right-2 @md:right-0 top-12 @md:top-full @md:mt-2 w-[min(360px,calc(100vw-16px))] rounded-2xl border-2 border-[#7A5B34] bg-gradient-to-b from-[#1B1612] via-[#151315] to-[#101014] shadow-[0_18px_48px_rgba(0,0,0,0.85)] z-50 overflow-hidden"
        >
          {/* Popover Header */}
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#3D3124] bg-[#211A13]/90">
            <div className="flex items-center gap-2 min-w-0">
              <Swords className="w-4 h-4 text-[#F5C451] shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-black text-[#FFF2CF]">
                    부대 출전 준비도
                  </span>
                  <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${statusMeta.badge}`}>
                    {statusMeta.label}
                  </span>
                </div>
                <div className="text-[10px] text-[#B8AA95] truncate">
                  {summary.formationName} · 제{save.day}일 기준
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded hover:bg-white/10 text-[#BFB29F] cursor-pointer"
              aria-label="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-2.5 max-h-[70vh] overflow-y-auto overscroll-contain">
            {/* Readiness Score Bar */}
            <div className="rounded-xl border border-white/10 bg-black/35 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#EAE1D2]">종합 준비 지수</span>
                <span className="font-mono-num font-black text-sm text-[#FFE8A3]">
                  {summary.score}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/60 border border-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${summary.score}%`,
                    background:
                      summary.status === 'READY'
                        ? 'linear-gradient(90deg, #10B981, #34D399)'
                        : summary.status === 'CAUTION'
                        ? 'linear-gradient(90deg, #D97706, #F5C451)'
                        : 'linear-gradient(90deg, #991B1B, #F87171)',
                  }}
                />
              </div>
              <div className="grid grid-cols-3 gap-1.5 pt-1 text-center text-[10px]">
                <div className="rounded-md border border-white/10 bg-[#15181F] py-1">
                  <div className="text-[#9E9588]">총 전투력</div>
                  <div className="font-mono-num font-black text-[#F5D689]">
                    {summary.totalPower.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-md border border-white/10 bg-[#15181F] py-1">
                  <div className="text-[#9E9588]">평균 레벨</div>
                  <div className="font-mono-num font-black text-[#93C5FD]">
                    Lv.{summary.avgLevel}
                  </div>
                </div>
                <div className="rounded-md border border-white/10 bg-[#15181F] py-1">
                  <div className="text-[#9E9588]">전·후열</div>
                  <div className="font-mono-num font-black text-[#D8F5E3]">
                    {summary.rowCounts.FRONT}·{summary.rowCounts.BACK}
                  </div>
                </div>
              </div>
            </div>

            {/* Deployed Squad Members */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#CFC2AE]">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#D4A853]" />
                  배치 장수 ({summary.deployedCount}/{summary.targetSlots})
                </span>
                <span className="font-mono-num text-[10px] text-[#ABA08F]">
                  무기 {summary.weaponEquipped}/{summary.deployedCount} · 갑주 {summary.armorEquipped}/{summary.deployedCount}
                </span>
              </div>
              {summary.heroesDetail.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#5D3333] bg-[#241313]/60 px-3 py-2 text-[11px] text-[#FCA5A5] text-center">
                  출전 편성에 배치된 장수가 없습니다.
                </div>
              ) : (
                <div className="space-y-1 max-h-[150px] overflow-y-auto pr-0.5">
                  {summary.heroesDetail.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#19181D]/90 text-[11px]"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`px-1 py-0 rounded text-[9px] font-bold border ${
                            h.row === 'FRONT'
                              ? 'border-[#F87171]/60 bg-[#3B181A] text-[#FECACA]'
                              : 'border-[#60A5FA]/60 bg-[#152842] text-[#BFDBFE]'
                          }`}
                        >
                          {h.row === 'FRONT' ? '전' : '후'}
                        </span>
                        <span className="font-bold text-[#FFF3DC] truncate">{h.name}</span>
                        <span className="text-[10px] text-[#9E9487] truncate">{h.className}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 font-mono-num">
                        {h.missingGearCount > 0 && (
                          <span
                            title={`장비 빈칸 ${h.missingGearCount}개`}
                            className="text-[9px] font-sans font-bold text-[#FBBF24]"
                          >
                            장비-{h.missingGearCount}
                          </span>
                        )}
                        <span className="text-[10px] text-[#93C5FD]">Lv.{h.level}</span>
                        <span className="text-[10px] font-bold text-[#F5D689]">
                          {h.power.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Supply & Active Buffs */}
            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[#BEB3A2]">
                  <Wheat className="w-3 h-3 text-[#FACC15]" />
                  {summary.rationLabel}
                </span>
                <span
                  className={`font-mono-num font-bold ${
                    summary.foodEnough ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'
                  }`}
                >
                  {summary.food.toLocaleString()}/{summary.foodCost}
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[#BEB3A2]">
                  <Shield className="w-3 h-3 text-[#60A5FA]" />
                  특수병종
                </span>
                <span className="font-mono-num font-bold text-[#BFDBFE]">
                  {summary.unlockedRegiments}종
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[#BEB3A2]">
                  <Sparkles className="w-3 h-3 text-[#34D399]" />
                  탈리스만
                </span>
                <span className="font-mono-num font-bold text-[#6EE7B7]">
                  {summary.unlockedTalismans}/{SPECIAL_TALISMANS.length}
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[#BEB3A2]">
                  <Gem className="w-3 h-3 text-[#C084FC]" />
                  성물 강화
                </span>
                <span className="font-mono-num font-bold text-[#E9D5FF]">
                  +{summary.relicTotalEnhancement}
                </span>
              </div>
            </div>

            {/* Issues Checklist */}
            {summary.issues.length > 0 ? (
              <div className="space-y-1">
                {summary.issues.map((issue, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] ${
                      issue.severity === 'bad'
                        ? 'border-[#8B3232] bg-[#2D1414]/80 text-[#FECACA]'
                        : 'border-[#6E5329] bg-[#291E0F]/80 text-[#FDE68A]'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{issue.text}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#2F6F54] bg-[#132920]/80 text-[#9CF0C4] text-[11px] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>편성·장비·군량 모두 완벽! 즉시 출정할 수 있습니다.</span>
              </div>
            )}

            {/* Quick Navigation Buttons */}
            <div className="grid grid-cols-4 gap-1.5 pt-0.5">
              {(
                [
                  { id: 'ROSTER', label: '장수' },
                  { id: 'TROOP_HALL', label: '병영' },
                  { id: 'RELIC_HALL', label: '성물' },
                  { id: 'EXPEDITION', label: '출정' },
                ] as const
              ).map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => {
                    playSfx('tab_switch');
                    setOpen(false);
                    onNavigateTab(nav.id);
                  }}
                  className={`py-1.5 rounded-lg border text-[11px] font-extrabold transition-colors cursor-pointer ${
                    nav.id === 'EXPEDITION'
                      ? 'border-[#E7B963] bg-gradient-to-b from-[#6B4A1E] to-[#3B260C] text-[#FFF3D2] hover:brightness-110'
                      : 'border-[#4D3B26] bg-[#211A13] text-[#DFC9A4] hover:border-[#A68148] hover:text-[#FFF2D4]'
                  }`}
                >
                  {nav.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
