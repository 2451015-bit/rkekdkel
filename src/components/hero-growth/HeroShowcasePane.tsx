import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Scroll,
  Search,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import {
  BACKDROP_HERO_HALL,
  ELEMENT_INFO,
  HERO_TEMPLATES,
  TROOP_CLASSES,
} from '../../data/gameData';
import {
  getHeroMasterCategory,
  getRankOnlyMasterLevel,
  getRankOnlyMasterRankDef,
} from '../../data/heroGrowthData';
import { Faction, HeroInstance, HeroPromotionTier } from '../../types/game';
import {
  BOOK_EXP_PER_GAIN,
  getGongsunMasterRank,
  getHeroActiveTroopClass,
  getNextGongsunMasterRankDef,
} from '../../utils/combatMath';
import { getPortraitImgStyle } from '../HeroPortrait';
import { PromotionTierBadge } from '../PromotionTierBadge';
import { SmartImg } from '../SmartImg';

const FACTION_BADGE: Record<Faction, { label: string; bg: string; border: string; text: string }> = {
  SHU: { label: '촉', bg: '#215B34', border: '#54B974', text: '#E7FFF0' },
  WEI: { label: '위', bg: '#1E467A', border: '#569BE8', text: '#EBF5FF' },
  WU: { label: '오', bg: '#7E2424', border: '#DF6458', text: '#FFECEB' },
  WARLORD: { label: '군', bg: '#6E5120', border: '#DFB658', text: '#FFF5DA' },
};

interface HeroShowcasePaneProps {
  hero: HeroInstance;
  heroPortraitSrc: string;
  failedPortraitSrc: string | null;
  onPortraitError: (src: string) => void;
  onInspectHero: (heroId: string) => void;
  onCycleHero: (dir: -1 | 1) => void;
  heroesCount: number;
  heroMaterialsCount: number;
  warlordFactionTokens: number;
  gold: number;
  guojiaRejuvActive: boolean;
  justPromoted: boolean;
  compact: boolean;
  onOpenBio: () => void;
  onOpenExpInfo: () => void;
  onGoToMaster: () => void;
  onToggleRosterDrawer?: () => void;
  showRosterDrawer?: boolean;
}

export const HeroShowcasePane: React.FC<HeroShowcasePaneProps> = React.memo(
  ({
    hero,
    heroPortraitSrc,
    failedPortraitSrc,
    onPortraitError,
    onInspectHero,
    onCycleHero,
    heroesCount,
    heroMaterialsCount,
    warlordFactionTokens,
    gold,
    guojiaRejuvActive,
    justPromoted,
    compact,
    onOpenBio,
    onOpenExpInfo,
    onGoToMaster,
    onToggleRosterDrawer,
    showRosterDrawer,
  }) => {
    const tpl = HERO_TEMPLATES[hero.id];
    const factionMeta = FACTION_BADGE[tpl.faction];
    const activeTroopClass = getHeroActiveTroopClass(hero, []);
    const cls = TROOP_CLASSES[hero.troopClass] ?? TROOP_CLASSES[activeTroopClass];
    const elem = ELEMENT_INFO[tpl.element] ?? ELEMENT_INFO.FIRE;
    const promoTier: HeroPromotionTier = hero.promotionTier ?? 0;

    const masterCategory = getHeroMasterCategory(hero.id);
    const gongsunRank = masterCategory === 'SKILL_AND_RANK' ? getGongsunMasterRank(hero) : 0;
    const rankOnlyLevel = masterCategory === 'RANK_ONLY' ? getRankOnlyMasterLevel(hero) : 0;
    const rankOnlyDef = getRankOnlyMasterRankDef(rankOnlyLevel);

    const nextMasterDef =
      masterCategory === 'SKILL_AND_RANK'
        ? getNextGongsunMasterRankDef(gongsunRank, hero.id)
        : null;
    const canPromoteSkillMaster =
      nextMasterDef !== null &&
      (nextMasterDef.costType === 'SHARD'
        ? heroMaterialsCount >= nextMasterDef.costCount
        : warlordFactionTokens >= nextMasterDef.costCount);

    // Unified nameplate gradient matching screenshots (IMG_8780 orange, IMG_8785 purple, IMG_8786 brown)
    const nameplateClass =
      masterCategory === 'SKILL_AND_RANK'
        ? 'from-[#8E4722] via-[#A9572B] to-[#6E3417] border-[#D99457]/80 shadow-[0_2px_10px_rgba(169,87,43,0.45)]'
        : masterCategory === 'RANK_ONLY'
        ? 'from-[#6A3583] via-[#8343A1] to-[#4E2364] border-[#C185E6]/80 shadow-[0_2px_10px_rgba(131,67,161,0.45)]'
        : 'from-[#5D4334] via-[#71513F] to-[#463125] border-[#A8866B]/65 shadow-[0_2px_8px_rgba(0,0,0,0.4)]';

    const displayStars =
      masterCategory === 'SKILL_AND_RANK'
        ? gongsunRank >= 6
          ? 2
          : gongsunRank >= 4
          ? 1
          : gongsunRank >= 2
          ? gongsunRank === 2
            ? 1
            : 2
          : 0
        : masterCategory === 'RANK_ONLY'
        ? rankOnlyDef?.starCount ?? 0
        : 0;

    // Medallion border ring based on tier (uniform large circular size for ALL generals!)
    const medallionRingClass =
      masterCategory === 'SKILL_AND_RANK'
        ? gongsunRank >= 6
          ? 'border-[#F2B84B] shadow-[0_0_26px_rgba(242,184,75,0.35)]'
          : 'border-[#C98B4B] shadow-[0_0_22px_rgba(201,139,75,0.28)]'
        : masterCategory === 'RANK_ONLY'
        ? 'border-[#A774CC] shadow-[0_0_22px_rgba(167,116,204,0.28)]'
        : 'border-[#8D6E48] shadow-[0_0_18px_rgba(0,0,0,0.5)]';

    const bookExpPct = Math.min(
      100,
      Math.round(((hero.bookExp ?? 0) / BOOK_EXP_PER_GAIN) * 100)
    );
    const customTallStyle = getPortraitImgStyle(heroPortraitSrc, 'square');

    const showMasterJumpBtn = masterCategory === 'SKILL_AND_RANK';
    const expPctLabel = hero.level >= 20 ? 100 : Math.max(8, (hero.exp ?? 0) % 100 || bookExpPct);

    return (
      <div
        data-testid="hero-portrait-showcase"
        className={`relative shrink-0 flex flex-col items-center justify-between overflow-hidden select-none ${
          compact
            ? 'w-full px-2 py-1.5 gap-1 @md:w-[39%] @md:h-full'
            : 'w-full px-3 py-2 gap-1.5 @xl:w-[40%] @xl:min-w-[270px] @xl:max-w-[430px] @xl:h-full'
        }`}
      >
        {/* Subtle Warm Backdrop */}
        <img
          src={BACKDROP_HERO_HALL}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-22"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2A1F18]/55 via-transparent to-[#1B130E]/75" />

        {/* Top Nameplate + Stars + Promotion Tag */}
        <div className="relative z-10 flex flex-col items-center gap-0.5 w-full">
          <div className="flex items-center justify-center gap-1.5 max-w-full">
            <div
              className={`inline-flex items-center gap-1.5 px-3.5 py-0.5 rounded-full border bg-gradient-to-r ${nameplateClass}`}
            >
              <span
                className="w-4 h-4 @sm:w-[18px] @sm:h-[18px] rounded-full border flex items-center justify-center text-[10px] font-black shrink-0"
                style={{
                  backgroundColor: factionMeta.bg,
                  borderColor: factionMeta.border,
                  color: factionMeta.text,
                }}
              >
                {factionMeta.label}
              </span>
              <span
                className={`${
                  compact ? 'text-xs' : 'text-[13px] @xl:text-sm'
                } font-extrabold text-[#FFF4DE] tracking-wide whitespace-nowrap`}
              >
                {tpl.name}
              </span>
              {rankOnlyDef && (
                <span className="text-[10px] font-bold text-[#F5D6FF] whitespace-nowrap">
                  {rankOnlyDef.titleSuffix}
                </span>
              )}
            </div>

            <PromotionTierBadge
              tier={promoTier}
              variant="showcase"
              justPromoted={justPromoted}
              compact={compact}
            />
          </div>

          {displayStars > 0 && (
            <div className="flex items-center gap-0.5 h-3.5">
              {Array.from({ length: displayStars }).map((_, idx) => (
                <Star key={idx} className="w-3 h-3 fill-[#F5C542] text-[#F5C542]" />
              ))}
            </div>
          )}
        </div>

        {/* Center Large Circular Medallion Portrait (UNIFORM 명장 크기 for ALL Generals) */}
        <div className="relative z-10 w-full flex-1 min-h-0 flex items-center justify-center my-0.5">
          <button
            type="button"
            onClick={() => onCycleHero(-1)}
            disabled={heroesCount <= 1}
            className={`absolute left-1 @xl:left-2 top-1/2 -translate-y-1/2 z-20 ${
              compact ? 'w-7 h-9' : 'w-8 h-10'
            } flex items-center justify-center rounded text-[#E8C46A] hover:text-[#FFF0B8] hover:scale-110 disabled:opacity-30 cursor-pointer transition-transform drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]`}
            aria-label="이전 무장"
          >
            <ChevronLeft className="w-6 h-6 stroke-[2.6]" />
          </button>

          {/* Ornate Circular Bronze Medallion Container */}
          <div
            data-testid="hero-portrait-card"
            onClick={() => onInspectHero(hero.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onInspectHero(hero.id);
              }
            }}
            title={`${tpl.name} 상세 정보 보기`}
            className={`group/medallion relative rounded-full cursor-pointer transition-transform duration-300 hover:scale-[1.02] flex items-center justify-center ${
              compact
                ? 'w-[148px] h-[148px] sm:w-[168px] sm:h-[168px]'
                : 'w-[172px] h-[172px] sm:w-[205px] sm:h-[205px] @xl:w-[235px] @xl:h-[235px] @2xl:w-[265px] @2xl:h-[265px]'
            }`}
          >
            {/* Outer Engraved Bronze Halo */}
            <div
              className={`absolute inset-0 rounded-full border-2 ${medallionRingClass} bg-[radial-gradient(circle_at_center,#4B3524_0%,#261A12_64%,#160F0A_100%)]`}
            />
            <div className="pointer-events-none absolute inset-[5px] rounded-full border border-[#D4A853]/35" />

            {/* Full-Fill Circular Portrait (Zero tiny box!) */}
            <div className="relative w-[91%] h-[91%] rounded-full overflow-hidden border border-[#C89B4F]/55 bg-[#120D09]">
              {heroPortraitSrc && failedPortraitSrc !== heroPortraitSrc ? (
                <SmartImg
                  src={heroPortraitSrc}
                  alt={tpl.name}
                  loading="eager"
                  onError={() => onPortraitError(heroPortraitSrc)}
                  style={customTallStyle}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover/medallion:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm font-bold text-[#F5ECD9]">
                  {tpl.name}
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-black/35 shadow-[inset_0_-18px_28px_rgba(12,8,5,0.65)]" />
            </div>

            {guojiaRejuvActive && (
              <div
                data-testid="guojia-rejuvenation-badge"
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#0F2C40] via-[#184361] to-[#252452] border border-[#7DD3FC]/80 text-[10px] font-extrabold text-[#BAE6FD] whitespace-nowrap shadow"
              >
                <Sparkles className="w-2.5 h-2.5 text-[#7DD3FC]" />
                <span>회춘 각성</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onCycleHero(1)}
            disabled={heroesCount <= 1}
            className={`absolute right-1 @xl:right-2 top-1/2 -translate-y-1/2 z-20 ${
              compact ? 'w-7 h-9' : 'w-8 h-10'
            } flex items-center justify-center rounded text-[#E8C46A] hover:text-[#FFF0B8] hover:scale-110 disabled:opacity-30 cursor-pointer transition-transform drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]`}
            aria-label="다음 무장"
          >
            <ChevronRight className="w-6 h-6 stroke-[2.6]" />
          </button>
        </div>

        {/* Bottom Controls: [전기] + [휘하] ... [명장 정보로 이동 >] + [무장 레벨 N + bar + 🔍] */}
        <div className="relative z-10 w-full space-y-1">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenBio}
                className="inline-flex flex-col items-center justify-center px-2 py-0.5 rounded border border-[#6E5333]/80 bg-[#231912]/90 hover:bg-[#35261B] hover:border-[#D4A853] text-[#F2E3C5] cursor-pointer transition-colors"
                title="무장 전기 및 인연"
              >
                <Scroll className="w-3.5 h-3.5 text-[#E5C16C]" />
                <span className="text-[10px] font-bold leading-tight">전기</span>
              </button>

              {onToggleRosterDrawer && (
                <button
                  type="button"
                  onClick={onToggleRosterDrawer}
                  className={`inline-flex flex-col items-center justify-center px-2 py-0.5 rounded border cursor-pointer transition-colors ${
                    showRosterDrawer
                      ? 'border-[#E5BC66] bg-[#3B2B1B] text-[#FFF1CF]'
                      : 'border-[#6E5333]/80 bg-[#231912]/90 hover:bg-[#35261B] text-[#E6CE9E]'
                  }`}
                  title="휘하 무장 빠른 선택"
                >
                  <Users className="w-3.5 h-3.5 text-[#D4A853]" />
                  <span className="text-[10px] font-bold leading-tight">
                    휘하 {heroesCount}
                  </span>
                </button>
              )}

              <span className="hidden @sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/35 border border-[#5B4532]/70 text-[10.5px] text-[#E8D7B9]">
                <span>{cls.name}</span>
                <span className="text-[#8E775C]">·</span>
                <span style={{ color: elem.color }}>
                  {elem.name}({elem.hanja})
                </span>
              </span>
            </div>

            {showMasterJumpBtn && (
              <button
                type="button"
                onClick={onGoToMaster}
                className="relative inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#A67F45] bg-gradient-to-r from-[#3D2E1B] via-[#533D22] to-[#3D2E1B] hover:brightness-110 text-[11px] font-bold text-[#F6E4B8] cursor-pointer whitespace-nowrap shadow"
              >
                <span>
                  <strong className="text-[#8CF08A]">명장 정보</strong>로 이동
                </span>
                <span className="text-[#E5BC66] font-black">&gt;</span>
                {canPromoteSkillMaster && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#E03B30] ring-1 ring-[#FFE2C4]" />
                )}
              </button>
            )}
          </div>

          {/* Bottom-most Level & Green Progress Bar */}
          <div className="flex items-center justify-between gap-2 px-2.5 py-1 rounded border border-[#5C4634]/80 bg-[#211811]/90">
            <span className="text-[11px] @sm:text-xs font-extrabold text-[#E8D5B3] whitespace-nowrap">
              무장 레벨 <span className="font-mono-num text-[#FFF3D8]">{hero.level}</span>
            </span>
            <div className="flex-1 h-2 rounded-sm bg-[#120D09] border border-[#5B4632] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#3FA84A] to-[#68DA72] transition-all duration-300"
                style={{ width: `${expPctLabel}%` }}
              />
            </div>
            <button
              type="button"
              onClick={onOpenExpInfo}
              className="w-5 h-5 rounded-full bg-gradient-to-b from-[#7E6234] to-[#4E3B1D] border border-[#D4A853]/75 flex items-center justify-center text-[#FFF3D1] hover:brightness-115 cursor-pointer shrink-0"
              title="능력치 · 경험치 상세 보기"
              aria-label="경험치 상세"
            >
              <Search className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  }
);
