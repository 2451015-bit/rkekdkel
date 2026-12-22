import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpCircle,
  BookOpen,
  Check,
  Coins,
  Crown,
  HelpCircle,
  Medal,
  Package,
  RotateCcw,
  ScrollText,
  Search,
  Shield,
  Sparkles,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  ELEMENT_INFO,
  GONGSUNZAN_BASE_MASTER_TRAIT,
  GONGSUNZAN_MASTER_RANKS,
  GONGSUNZAN_MASTER_SKILL_META,
  HERO_TEMPLATES,
  SKILLS,
  TRAITS,
  TROOP_CLASSES,
  getMasterBaseTrait,
  getMasterRanksForHero,
  getMasterSkillMeta,
  isMasterEligibleHero,
} from '../data/gameData';
import {
  Faction,
  GachaBannerId,
  GachaHistoryEntry,
  HeroInstance,
  HeroPromotionTier,
} from '../types/game';
import {
  getGongsunFastUpgradePlan,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getGongsunMasterSpentTotals,
  getGongsunSkillCap,
  getHeroBorderMeta,
  getNextGongsunMasterRankDef,
  getNextPromotionCost,
  getPromotionLabel,
  getPromotionStatMult,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import { useDetailInspect } from '../context/DetailInspectContext';
import { getConfiguredMasterHeroIds, getMasterPackageCatalog } from '../utils/masterPackages';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { SmartImg } from './SmartImg';

interface StarterModalProps {
  compact?: boolean;
  onSelectStarter: (heroIds: string[], factionLabel: string) => void;
}

const STARTER_CAMPS = [
  {
    id: 'shu_oath',
    hanja: '蜀漢',
    title: '도원결의 결사대',
    subtitle: '유비 · 관우 · 장비',
    desc: '도원결의 역사 인연과 치유·돌파 밸런스로 안정적인 초반 육성이 가능한 진영입니다.',
    heroes: ['liubei', 'guanyu', 'zhangfei'],
    accent: '#4CA97E',
    sealBg: 'from-[#225E3A] to-[#133822]',
  },
  {
    id: 'wei_dominion',
    hanja: '曹魏',
    title: '패업의 모사단',
    subtitle: '조조 · 사마의 · 조운',
    desc: '지략과 기동력을 바탕으로 적의 약점을 찌르고 화력을 집중하는 전략형 출발입니다.',
    heroes: ['caocao', 'simayi', 'zhaoyun'],
    accent: '#6BB5F5',
    sealBg: 'from-[#1F4B82] to-[#122D4F]',
  },
  {
    id: 'wu_crimson',
    hanja: '孫吳',
    title: '강동 적벽 화공단',
    subtitle: '주유 · 손상향 · 조운',
    desc: '화(火) 속성 단일 지형 화계와 장거리 저격, 신출귀몰한 기동타격이 돋보이는 진영입니다.',
    heroes: ['zhouyu', 'sunshangxiang', 'zhaoyun'],
    accent: '#E05A47',
    sealBg: 'from-[#8D2522] to-[#541412]',
  },
];

export const StarterCampModal: React.FC<StarterModalProps> = ({
  compact = false,
  onSelectStarter,
}) => {
  const { inspectHero } = useDetailInspect();
  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-[#0B0907]/95 p-2 @xl:p-4 overflow-y-auto">
      <div
        className="pointer-events-none fixed inset-0 opacity-30 bg-cover bg-center"
        style={{ backgroundImage: `url(${BACKDROP_WAR_MAP})` }}
      />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(18,14,10,0.45) 0%, rgba(10,8,6,0.92) 100%)',
        }}
      />
      <div
        className={`relative z-10 my-auto w-full max-w-4xl rounded-xl bg-gradient-to-b from-[#211811] via-[#19130D] to-[#130E0A] border-2 border-[#7E603A] shadow-[0_24px_64px_rgba(0,0,0,0.9)] ${
          compact ? 'p-2.5' : 'p-4 @xl:p-7'
        }`}
      >
        <div
          className={`border-b border-[#4A3826] ${
            compact ? 'pb-2 mb-2.5 flex items-baseline justify-between gap-2' : 'pb-4 mb-5'
          }`}
        >
          <div>
            {!compact && (
              <p className="text-xs text-[#D4A853] font-medium mb-1 tracking-wide">
                후한 말 건안 원년 · &ldquo;한실이 기울고 천하에 영웅이 일어설 때로다&rdquo;
              </p>
            )}
            <h2 className={`${compact ? 'text-base' : 'text-xl @xl:text-2xl'} font-bold text-[#FAF0DC]`}>
              거병 진영 및 선봉 삼장 선택
            </h2>
          </div>
          <p
            className={`${
              compact ? 'text-[10.5px]' : 'text-xs @xl:text-sm mt-1.5 max-w-2xl'
            } text-[#B7A68E] leading-snug`}
          >
            모든 일반 장수는 <strong className="text-[#F5E6C8]">D등급부터 시작해 S등급</strong>까지 승급합니다. 거병을 함께할 3인을 선택하세요.
          </p>
        </div>

        <div className={`grid ${compact ? 'grid-cols-3 gap-2' : 'grid-cols-1 @md:grid-cols-3 gap-3.5 @xl:gap-5'}`}>
          {STARTER_CAMPS.map((camp) => (
            <div
              key={camp.id}
              className={`flex flex-col justify-between rounded-lg bg-[#16110D]/95 border border-[#4E3B28] hover:border-[#D4A853] transition-colors min-w-0 ${
                compact ? 'p-2.5' : 'p-4 @xl:p-5'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-1.5 mb-1">
                  <h3 className={`${compact ? 'text-sm' : 'text-base @xl:text-lg'} font-bold text-[#FAF0DC] truncate`}>
                    {camp.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded border border-[#E5BC66]/50 bg-gradient-to-b ${camp.sealBg} font-display font-black text-[#FFF3D6] px-1.5 py-0.5 text-[11px]`}
                  >
                    {camp.hanja}
                  </span>
                </div>
                <p
                  className={`${compact ? 'text-[11px] mb-1' : 'text-xs mb-2.5'} font-medium truncate`}
                  style={{ color: camp.accent }}
                >
                  {camp.subtitle}
                </p>
                <p
                  className={`${
                    compact ? 'text-[11px] leading-snug mb-1.5 line-clamp-2' : 'text-xs leading-relaxed mb-3.5'
                  } text-[#B7A68E]`}
                >
                  {camp.desc}
                </p>

                <div
                  className={`border-t border-[#3B2D1F] ${
                    compact ? 'pt-1.5 mb-2 space-y-1' : 'pt-3 mb-4 space-y-2.5'
                  }`}
                >
                  {camp.heroes.map((hid) => {
                    const h = HERO_TEMPLATES[hid];
                    const elem = ELEMENT_INFO[h.element];
                    const cls = TROOP_CLASSES[h.defaultClass];
                    return (
                      <div
                        key={hid}
                        onClick={() => inspectHero(hid)}
                        title={`${h.name} 상세정보 보기`}
                        className={`flex items-center cursor-pointer rounded-md hover:bg-white/[0.04] p-0.5 transition-colors ${compact ? 'gap-1.5' : 'gap-2.5'}`}
                      >
                        <HeroPortrait
                          src={h.portraitUrl}
                          name={h.name}
                          element={h.element}
                          promotionTier={0}
                          size="xs"
                          className={compact ? '!w-7 !h-7' : ''}
                        />
                        <div className="min-w-0 flex-1">
                          <div
                            className={`${
                              compact ? 'text-xs' : 'text-sm'
                            } font-semibold text-[#F5ECD9] flex items-center gap-1 truncate`}
                          >
                            <span className="truncate">{h.name}</span>
                            {!compact && (
                              <span className="text-[11px] font-mono-num text-[#B7A68E] shrink-0">
                                D등급
                              </span>
                            )}
                          </div>
                          <div
                            className="text-[11px] text-[#A89780] flex items-center gap-1 truncate"
                          >
                            <span className="truncate">{cls.name}</span>
                            <span aria-hidden="true">·</span>
                            <span style={{ color: elem.color }} className="shrink-0">
                              {elem.name}({elem.hanja})
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectStarter(camp.heroes, camp.title)}
                className={`w-full rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-[#17110A] border border-[#F5D68E]/60 font-bold transition-all whitespace-nowrap cursor-pointer ${
                  compact ? 'py-2 px-2 text-xs' : 'min-h-[44px] py-2.5 px-3 text-sm'
                }`}
              >
                {compact ? '출사표 올리기' : '이 진영으로 거병 (D등급)'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export interface GachaPullResult {
  heroId: string;
  isNew: boolean;
  isMaster: boolean;
  materialGain: number;
  sealGain: number;
  baseGrade: 'B' | 'A' | 'S' | 'EX';
}

interface RecruitModalProps {
  roster: Record<string, HeroInstance>;
  gold: number;
  recruitTickets: number;
  promotionSeals: number;
  masterBooks?: number;
  warlordFactionTokens?: number;
  heroMaterials: Record<string, number>;
  gachaPityCount?: number;
  gachaHighPityCount?: number;
  gachaHistory?: GachaHistoryEntry[];
  compact?: boolean;
  onGachaPull: (
    count: 1 | 5,
    currency: 'GOLD' | 'TICKET',
    bannerId: GachaBannerId
  ) => GachaPullResult[];
  onPromoteHero: (heroId: string, useSeals?: boolean) => void;
  onPromoteGongsunRank: (heroId?: string) => string;
  onUpgradeGongsunSkill?: (mode: 'ONE' | 'FAST', heroId?: string) => string;
  onResetGongsunMaster: (heroId?: string) => string;
  onDismantleMasterShards?: (heroId: string, count: number) => string;
  onBuyRecruitTicket?: (count: 1 | 5) => string;
  onBuyMasterPackage?: (packageId: string) => string;
  onClose: () => void;
}

type DockOverlay = null | 'HISTORY' | 'POOL' | 'MASTER_HALL' | 'PROMOTE_PACK' | 'DETAIL' | 'HELP';
type MasterHallTab = 'PROMOTE' | 'DISMANTLE' | 'RESET';

const FACTION_EMBLEM: Record<Faction, { short: string; bg: string; border: string; text: string }> = {
  WEI: { short: '위', bg: '#1D4476', border: '#6DB0FF', text: '#EAF4FF' },
  SHU: { short: '촉', bg: '#1E5B3B', border: '#5FD397', text: '#E9FFF2' },
  WU: { short: '오', bg: '#7D2420', border: '#F07C67', text: '#FFEDE9' },
  WARLORD: { short: '군', bg: '#5B451B', border: '#E5BC66', text: '#FFF5D6' },
};

const BANNER_META: Record<
  GachaBannerId,
  {
    title: string;
    subtitle: string;
    verticalChars: string[];
    splashUrl: string;
    fallbackUrl: string;
    thumbUrl: string;
    featuredHeroId: string;
  }
> = {
  PICKUP_GONGSUNZAN: {
    title: '백마질삭',
    subtitle: '남은 시간: 상시 픽업 · 공손찬',
    verticalChars: ['공', '손', '찬'],
    splashUrl: '/src/assets/images/gacha_banner_gongsunzan_1796016882630.jpg',
    fallbackUrl: '/src/assets/images/hero_gongsunzan_1795924985127.jpg',
    thumbUrl: '/src/assets/images/hero_gongsunzan_1795924985127.jpg',
    featuredHeroId: 'gongsunzan',
  },
  PICKUP_ZHANGLIANG: {
    title: '태평인공',
    subtitle: '남은 시간: 상시 픽업 · 장량',
    verticalChars: ['장', '량'],
    splashUrl: '/src/assets/images/hero_zhangliang_1796836302967.jpg',
    fallbackUrl: '/src/assets/images/hero_zhangliang_1796836302967.jpg',
    thumbUrl: '/src/assets/images/hero_zhangliang_1796836302967.jpg',
    featuredHeroId: 'zhangliang',
  },
  PICKUP_GUOJIA: {
    title: '천기봉효',
    subtitle: '남은 시간: 상시 픽업 · 곽가',
    verticalChars: ['곽', '가', '봉', '효'],
    splashUrl: '/src/assets/images/en_guojia_1796747249673.jpg',
    fallbackUrl: '/src/assets/images/en_guojia_1796747249673.jpg',
    thumbUrl: '/src/assets/images/en_guojia_1796747249673.jpg',
    featuredHeroId: 'guojia',
  },
  PICKUP_SUYEONHWA: {
    title: '청련만화',
    subtitle: '남은 시간: 상시 픽업 · 소연화',
    verticalChars: ['소', '연', '화'],
    splashUrl: '/src/assets/images/hero_suyeonhwa_1797068786731.jpg',
    fallbackUrl: '/src/assets/images/hero_suyeonhwa_1797068786731.jpg',
    thumbUrl: '/src/assets/images/hero_suyeonhwa_1797068786731.jpg',
    featuredHeroId: 'suyeonhwa',
  },
  PICKUP_LYUJUN: {
    title: '와룡화극',
    subtitle: '남은 시간: 상시 픽업 · 여준',
    verticalChars: ['여', '준', '백', '봉'],
    splashUrl: '/src/assets/images/hero_lyujun_1796747145905.jpg',
    fallbackUrl: '/src/assets/images/hero_lyujun_1796747145905.jpg',
    thumbUrl: '/src/assets/images/hero_lyujun_1796747145905.jpg',
    featuredHeroId: 'lyujun',
  },
  STANDARD: {
    title: '상시 모집',
    subtitle: '전 진영 장수 및 조각 모집',
    verticalChars: ['상', '시', '모', '집'],
    splashUrl: '/src/assets/images/gacha_banner_standard_1796016882391.jpg',
    fallbackUrl: '/src/assets/images/hero_zhaoyun_1795863800090.jpg',
    thumbUrl: '/src/assets/images/hero_zhaoyun_1795863800090.jpg',
    featuredHeroId: 'zhaoyun',
  },
};

export const RecruitModal: React.FC<RecruitModalProps> = ({
  roster,
  gold,
  recruitTickets,
  promotionSeals,
  masterBooks = 0,
  warlordFactionTokens = 0,
  heroMaterials,
  gachaPityCount = 0,
  gachaHighPityCount = 0,
  gachaHistory = [],
  compact = false,
  onGachaPull,
  onPromoteHero,
  onPromoteGongsunRank,
  onUpgradeGongsunSkill,
  onResetGongsunMaster,
  onDismantleMasterShards,
  onBuyRecruitTicket,
  onBuyMasterPackage,
  onClose,
}) => {
  const { inspectHero, save } = useDetailInspect();
  const [activeBanner, setActiveBanner] = useState<GachaBannerId>('PICKUP_GONGSUNZAN');
  const [currencyMode, setCurrencyMode] = useState<'TICKET' | 'GOLD'>(() =>
    recruitTickets >= 1 ? 'TICKET' : 'GOLD'
  );
  const [skipAnimation, setSkipAnimation] = useState(false);
  const [autoConvertDupes, setAutoConvertDupes] = useState(true);
  const [dockOverlay, setDockOverlay] = useState<DockOverlay>(null);
  const [pullResults, setPullResults] = useState<GachaPullResult[]>([]);
  const [splashFailed, setSplashFailed] = useState<Record<string, boolean>>({});

  // Pool preview & Master hall faction filter
  const [poolFaction, setPoolFaction] = useState<'ALL' | Faction>('ALL');
  const [masterHallTab, setMasterHallTab] = useState<MasterHallTab>('PROMOTE');
  const [masterFactionFilter, setMasterFactionFilter] = useState<'ALL' | Faction>('ALL');
  const [selectedMasterHeroId, setSelectedMasterHeroId] = useState<string | null>(() =>
    roster.gongsunzan
      ? 'gongsunzan'
      : roster.zhangliang
      ? 'zhangliang'
      : roster.guojia
      ? 'guojia'
      : roster.suyeonhwa
      ? 'suyeonhwa'
      : roster.lyujun
      ? 'lyujun'
      : null
  );
  const [masterFeedback, setMasterFeedback] = useState<string | null>(null);
  const [showMasterRankPreview, setShowMasterRankPreview] = useState(false);
  const [packSubTab, setPackSubTab] = useState<'MASTER_PACK' | 'PROMOTE' | 'TICKETS'>('MASTER_PACK');
  const [packFeedback, setPackFeedback] = useState<string | null>(null);
  const configuredMasterIds = useMemo(() => getConfiguredMasterHeroIds(), []);
  const masterPackages = useMemo(() => getMasterPackageCatalog(), []);

  const allHeroes = useMemo(() => Object.values(HERO_TEMPLATES), []);
  const masterPoolHeroes = useMemo(
    () => allHeroes.filter((h) => isMasterEligibleHero(h.id)),
    [allHeroes]
  );
  const normalPoolHeroes = useMemo(
    () => allHeroes.filter((h) => !isMasterEligibleHero(h.id)),
    [allHeroes]
  );

  // Owned master generals strictly (currently ONLY 공손찬 when recruited)
  const ownedMasterHeroes = useMemo(
    () =>
      Object.values(roster).filter((h) => {
        if (!isMasterEligibleHero(h.id)) return false;
        const tpl = HERO_TEMPLATES[h.id];
        if (!tpl) return false;
        return masterFactionFilter === 'ALL' || tpl.faction === masterFactionFilter;
      }),
    [roster, masterFactionFilter]
  );

  const ownedNormalHeroes = useMemo(
    () => Object.values(roster).filter((h) => !isMasterEligibleHero(h.id)),
    [roster]
  );

  const activeMasterHero =
    selectedMasterHeroId && roster[selectedMasterHeroId] && isMasterEligibleHero(selectedMasterHeroId)
      ? roster[selectedMasterHeroId]
      : ownedMasterHeroes[0] ?? null;

  const recruitedCount = Object.keys(roster).length;
  const remainingMasterPity = Math.max(1, 60 - (gachaPityCount % 60));
  const remainingHighPity = Math.max(1, 5 - (gachaHighPityCount % 5));
  const banner = BANNER_META[activeBanner];

  const effectiveCurrency: 'TICKET' | 'GOLD' =
    currencyMode === 'TICKET' && recruitTickets >= 1 ? 'TICKET' : currencyMode;
  const canPull1 =
    effectiveCurrency === 'TICKET' ? recruitTickets >= 1 : gold >= 250;
  const canPull5 =
    effectiveCurrency === 'TICKET' ? recruitTickets >= 5 : gold >= 1150;

  const handlePull = (count: 1 | 5) => {
    const useCur: 'TICKET' | 'GOLD' =
      currencyMode === 'TICKET' && recruitTickets >= count ? 'TICKET' : currencyMode === 'GOLD' ? 'GOLD' : recruitTickets >= count ? 'TICKET' : 'GOLD';
    const res = onGachaPull(count, useCur, activeBanner);
    if (res.length > 0) {
      setPullResults(res);
      const pulledMaster = res.find((r) => isMasterEligibleHero(r.heroId));
      if (pulledMaster) {
        setSelectedMasterHeroId(pulledMaster.heroId);
      }
    }
  };

  const renderPoolHeroCard = (heroId: string, forceMasterBorder = false) => {
    const tpl = HERO_TEMPLATES[heroId];
    if (!tpl) return null;
    const owned = roster[heroId];
    const resolvedPortrait = owned
      ? resolveHeroPortraitUrl(owned, {
          inventory: save?.inventory,
          specialRegiments: save?.specialRegiments,
          fallbackUrl: tpl.portraitUrl,
        })
      : tpl.portraitUrl;
    const isMaster = forceMasterBorder || isMasterEligibleHero(heroId);
    const tier: HeroPromotionTier = owned ? owned.promotionTier ?? 0 : 0;
    const gRank = owned ? getGongsunMasterRank(owned) : 0;
    const borderMeta = getHeroBorderMeta(heroId, tier, gRank);
    const factionMeta = FACTION_EMBLEM[tpl.faction];
    const mats = heroMaterials[heroId] ?? 0;

    return (
      <div
        key={heroId}
        data-testid={`pool-card-${heroId}`}
        onClick={() => inspectHero(heroId)}
        title={`${tpl.name} 상세정보 보기`}
        className="relative flex flex-col rounded-md overflow-hidden bg-[#17120E] cursor-pointer hover:brightness-110 hover:scale-[1.02] transition-all"
        style={{
          border: `2px solid ${isMaster ? '#E5BC66' : owned ? borderMeta.borderColor : '#534538'}`,
          boxShadow: isMaster
            ? '0 4px 12px rgba(229,188,102,0.35)'
            : owned
            ? `0 3px 10px ${borderMeta.glowColor}`
            : 'none',
        }}
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#120E0B]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,168,83,0.16)_0%,rgba(18,13,9,0.58)_72%,#0E0A07_100%)]"
          />
          <SmartImg
            src={resolvedPortrait}
            alt={tpl.name}
            style={getPortraitImgStyle(resolvedPortrait, 'tall')}
            className={`relative z-0 w-full h-full object-contain ${!owned ? 'opacity-85' : ''}`}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(12,9,7,0.18) 0%, transparent 45%, rgba(12,9,7,0.82) 100%)',
            }}
          />
          <span
            className="absolute top-1 left-1 w-5 h-5 rounded-xs flex items-center justify-center text-[11px] font-black border shadow"
            style={{
              backgroundColor: factionMeta.bg,
              borderColor: factionMeta.border,
              color: factionMeta.text,
            }}
          >
            {factionMeta.short}
          </span>
          <span
            className="absolute top-1 right-1 px-1.5 py-[1px] rounded text-[10.5px] font-mono-num font-black border border-white/15"
            style={{
              background: isMaster
                ? 'linear-gradient(180deg, #8B6520 0%, #573C0E 100%)'
                : owned
                ? borderMeta.badgeBg
                : 'rgba(24,20,16,0.85)',
              color: isMaster ? '#FFF3CC' : owned ? borderMeta.badgeText : '#B5A895',
            }}
          >
            {isMaster ? '명장' : owned ? borderMeta.label : '미보유'}
          </span>
          {mats > 0 && (
            <span className="absolute bottom-1 right-1 px-1.5 rounded bg-black/86 text-[10.5px] font-mono-num font-bold text-[#F5D689]">
              조각 {mats}
            </span>
          )}
        </div>
        <div
          className="px-1.5 py-1 text-center border-t bg-[#221A14]"
          style={{ borderColor: isMaster ? '#E5BC6666' : '#4A3929' }}
        >
          <div
            className="text-xs font-extrabold truncate"
            style={{ color: isMaster ? '#F7D27A' : '#EFE5D5' }}
          >
            {tpl.name}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      data-testid="recruit-gacha-modal"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/90 ${
        compact ? 'p-0' : 'p-1.5 @sm:p-3'
      }`}
    >
      <div
        className={`relative w-full flex flex-col bg-[#140F0B] overflow-hidden ${
          compact
            ? 'h-full max-w-full max-h-full rounded-none border-0'
            : 'max-w-6xl h-[92%] max-h-[680px] rounded-xl border-2 border-[#7E603A] shadow-[0_24px_80px_rgba(0,0,0,0.95)]'
        }`}
      >
        {/* === Full-bleed Gacha Splash Artwork Background === */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden bg-[#120D09]">
          <SmartImg
            src={splashFailed[activeBanner] ? banner.fallbackUrl : banner.splashUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-45 scale-110 @md:hidden"
          />
          <SmartImg
            src={splashFailed[activeBanner] ? banner.fallbackUrl : banner.splashUrl}
            alt={banner.title}
            loading="lazy"
            onError={() => setSplashFailed((prev) => ({ ...prev, [activeBanner]: true }))}
            className={`relative w-full h-full opacity-95 ${
              compact ? 'object-cover object-[56%_22%]' : 'object-contain object-center @md:object-cover @md:object-[54%_24%]'
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(16,12,9,0.86) 0%, rgba(16,12,9,0.28) 26%, rgba(16,12,9,0.06) 56%, rgba(14,10,8,0.84) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(14,10,8,0.78) 0%, transparent 18%, transparent 66%, rgba(12,9,7,0.92) 100%)',
            }}
          />
        </div>

        {/* === Top Bar === */}
        <header
          className={`relative z-10 shrink-0 flex items-center justify-between border-b border-[#6C5236]/40 ${
            compact ? 'px-3 py-1' : 'px-3.5 @sm:px-6 py-2.5'
          }`}
        >
          <div className="flex items-center gap-2">
            <h2
              className={`${
                compact ? 'text-sm' : 'text-base @sm:text-xl'
              } font-black tracking-wide text-[#F6D788] drop-shadow whitespace-nowrap`}
            >
              명장모집
            </h2>
            <button
              type="button"
              onClick={() => setDockOverlay(dockOverlay === 'HELP' ? null : 'HELP')}
              className={`${
                compact ? 'w-6 h-6' : 'w-7 h-7'
              } rounded-full bg-[#2B2219]/85 border border-[#7C6242] flex items-center justify-center text-[#E5C996] hover:text-white cursor-pointer shrink-0`}
              aria-label="모집 확률 안내"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className={`flex items-center ${compact ? 'gap-1.5' : 'gap-2 @sm:gap-4'}`}>
            <div
              className={`flex items-center gap-1 rounded bg-[#1B140E]/85 border border-[#6E5438] font-mono-num whitespace-nowrap ${
                compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
              }`}
            >
              <Ticket className="w-3.5 h-3.5 text-[#E56B4E]" />
              <span className="text-[#D8C5A5]">등용패</span>
              <strong className={`text-[#FFF3D6] ${compact ? 'text-xs' : 'text-sm'}`}>
                {recruitTickets}
              </strong>
            </div>
            <div
              className={`flex items-center gap-1 rounded bg-[#1B140E]/85 border border-[#6E5438] font-mono-num whitespace-nowrap ${
                compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
              }`}
            >
              <Coins className="w-3.5 h-3.5 text-[#E5BC66]" />
              <strong className={`text-[#F6D788] ${compact ? 'text-xs' : 'text-sm'}`}>
                {gold.toLocaleString()}
              </strong>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className={`rounded-lg bg-[#231A12]/80 border border-[#6C5236]/60 text-[#E6CE9E] hover:text-white hover:bg-[#332519] cursor-pointer shrink-0 ${
                compact ? 'p-1.5' : 'p-2'
              }`}
            >
              <ArrowLeft className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
            </button>
          </div>
        </header>

        {/* === Middle Body: Responsive Portrait Stack OR 3-Column Desktop/Compact === */}
        <div
          className={`relative z-10 flex-1 min-h-0 flex justify-between ${
            compact ? 'flex-row items-stretch px-2.5 py-1 gap-1.5' : 'flex-col @md:flex-row items-stretch px-3 @sm:px-6 py-2.5 @md:py-3 gap-2'
          }`}
        >
          {/* Banner Switcher */}
          <div
            className={`shrink-0 ${
              compact
                ? 'w-[144px] flex flex-col justify-start gap-1 pt-1 overflow-y-auto max-h-full pr-0.5'
                : 'grid grid-cols-2 @sm:grid-cols-3 @md:flex @md:flex-col w-full @md:w-52 gap-1.5 @md:gap-1.5 @md:pt-1 overflow-y-auto max-h-full pr-0.5'
            }`}
          >
            {(['PICKUP_GONGSUNZAN', 'PICKUP_ZHANGLIANG', 'PICKUP_GUOJIA', 'PICKUP_SUYEONHWA', 'PICKUP_LYUJUN', 'STANDARD'] as GachaBannerId[]).map((bid) => {
              const info = BANNER_META[bid];
              const isSelected = activeBanner === bid;
              return (
                <button
                  key={bid}
                  type="button"
                  data-testid={`gacha-banner-${bid}`}
                  onClick={() => setActiveBanner(bid)}
                  className={`relative flex items-center justify-between text-left transition-all cursor-pointer border-2 ${
                    compact ? 'p-1.5 gap-1.5 rounded-md' : 'p-2 @md:p-2 gap-1.5 @md:gap-2 rounded-lg'
                  } ${
                    isSelected
                      ? 'bg-[#2C1F12]/90 border-[#E5BC66] shadow-[0_0_14px_rgba(229,188,102,0.35)]'
                      : 'bg-[#1A140F]/75 border-[#5B4732]/80 hover:border-[#9E7D52]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div
                      className={`font-black truncate ${
                        compact ? 'text-xs' : 'text-xs @md:text-sm @lg:text-base'
                      } ${isSelected ? 'text-[#FFE9AF]' : 'text-[#DFD0B7]'}`}
                    >
                      {info.title}
                    </div>
                    <div
                      className={`font-medium text-[#75D488] truncate ${
                        compact ? 'text-[10.5px] mt-0' : 'text-[10.5px] @md:text-[11px] mt-0.5'
                      }`}
                    >
                      {bid === 'PICKUP_GONGSUNZAN'
                        ? '픽업 · 공손찬'
                        : bid === 'PICKUP_ZHANGLIANG'
                        ? '픽업 · 장량'
                        : bid === 'PICKUP_GUOJIA'
                        ? '픽업 · 곽가'
                        : bid === 'PICKUP_SUYEONHWA'
                        ? '픽업 · 소연화'
                        : bid === 'PICKUP_LYUJUN'
                        ? '픽업 · 여준'
                        : '상시 · 일반/명장'}
                    </div>
                  </div>
                  <SmartImg
                    src={info.thumbUrl}
                    alt={info.title}
                    decoding="async"
                    style={getPortraitImgStyle(info.thumbUrl, 'square')}
                    className={`${
                      compact ? 'w-9 h-9' : 'w-8 h-8 @md:w-11 @md:h-11'
                    } rounded object-cover border border-[#A5814C] shrink-0`}
                  />
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className={`absolute -right-[7px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-[#E5BC66] border-t border-r border-[#FFF2C6] ${
                        compact ? 'block' : 'hidden @md:block'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Center Hero Overlay Label & Inspect Button */}
          <div
            className={`flex-1 min-h-0 min-w-0 relative flex flex-col justify-end items-end pointer-events-none ${
              compact ? 'pb-1 pr-1' : 'pb-2 @md:pb-3 pr-2 @sm:pr-8'
            }`}
          >
            {/* Vertical Crimson Name Placard */}
            <div
              className={`pointer-events-auto absolute flex flex-col items-center rounded border border-[#E5BC66]/80 bg-gradient-to-b from-[#9E2A22]/95 to-[#5C130E]/95 shadow-xl ${
                compact ? 'top-1.5 right-2 px-1.5 py-1.5' : 'top-2 @md:top-6 right-2 @sm:right-12 px-2 py-2'
              }`}
            >
              {banner.verticalChars.map((ch, idx) => (
                <span
                  key={idx}
                  className={`${
                    compact ? 'text-xs leading-[1.15]' : 'text-xs @md:text-sm @sm:text-base leading-tight'
                  } font-black text-[#FFF2D4]`}
                >
                  {ch}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDockOverlay('DETAIL')}
              className={`pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#1C150F]/85 border border-[#8D6E46] font-bold text-[#F5E6C8] hover:border-[#E5BC66] cursor-pointer shadow-lg whitespace-nowrap ${
                compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-[#E5BC66]" />
              상세정보
            </button>
          </div>

          {/* 4-Icon Dock */}
          <div
            className={`shrink-0 ${
              compact
                ? 'w-[78px] flex flex-col items-center justify-center gap-1'
                : 'grid grid-cols-4 @md:flex @md:flex-col w-full @md:w-24 items-center @md:justify-start gap-1.5 @md:gap-2.5 @md:pt-1'
            }`}
          >
            {(
              [
                { id: 'HISTORY', label: '모집 기록', icon: ScrollText },
                { id: 'POOL', label: '카드 풀', icon: Shield },
                { id: 'MASTER_HALL', label: '명장각', icon: Crown },
                { id: 'PROMOTE_PACK', label: '패키지', icon: Package },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.id}
                  type="button"
                  data-testid={`gacha-dock-${btn.id}`}
                  onClick={() => setDockOverlay(btn.id)}
                  className={`w-full flex flex-col items-center justify-center rounded-lg bg-[#1A140F]/80 hover:bg-[#2B2016]/90 border border-[#665037]/60 hover:border-[#E5BC66] transition-all cursor-pointer group ${
                    compact ? 'gap-0.5 py-1 px-0.5' : 'gap-1 py-1.5 px-1 @md:p-2'
                  }`}
                >
                  <div
                    className={`rounded-md bg-gradient-to-b from-[#493622] to-[#261B11] border border-[#9E7C4C] flex items-center justify-center group-hover:scale-105 transition-transform ${
                      compact ? 'w-6 h-6' : 'w-7 h-7 @md:w-9 @md:h-9'
                    }`}
                  >
                    <Icon className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-[#F3D186]`} />
                  </div>
                  <span
                    className={`font-bold text-[#F3E6CE] text-center leading-none whitespace-nowrap tracking-tight ${
                      compact ? 'text-[10.5px]' : 'text-[11px]'
                    }`}
                  >
                    {btn.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* === Bottom Pull Bar (Compact Mobile Landscape & Portrait & Desktop) === */}
        <footer
          className={`relative z-10 shrink-0 flex flex-col items-center ${
            compact ? 'px-3 pb-1.5 pt-0.5 gap-1' : 'px-3.5 @sm:px-6 pb-3.5 pt-2 gap-2.5'
          }`}
        >
          {/* Pity Notice Banner */}
          <div
            className={`rounded-full bg-gradient-to-r from-transparent via-[#231911]/90 to-transparent border-y border-[#7D613D]/60 text-center font-semibold text-[#EADBC2] ${
              compact
                ? 'px-3 py-0.5 text-[11px] leading-tight whitespace-nowrap max-w-full truncate'
                : 'px-4 py-1.5 text-[11.5px] @sm:text-xs leading-snug'
            }`}
          >
            5회 모집당 <strong className="text-[#BD94F5]">정예 장수</strong> 보장(
            <span className="font-mono-num text-[#DFD0B7]">{remainingHighPity}</span>회),{' '}
            <strong className="text-[#6EE098] font-mono-num">{remainingMasterPity}</strong>회 더 모집하면 100%로{' '}
            <strong className="text-[#F7D27A]">명장</strong>을 획득합니다.
          </div>

          <div
            className={`w-full flex items-center justify-between gap-2 ${
              compact ? 'flex-nowrap' : 'flex-wrap'
            }`}
          >
            {/* Left Count & Currency Toggle */}
            <div
              className={`flex items-center shrink-0 ${
                compact ? 'gap-1.5 text-[11px]' : 'gap-2 text-xs'
              }`}
            >
              <span className="font-mono-num text-[#B6E098] font-bold whitespace-nowrap">
                보유 무장: {recruitedCount}/{allHeroes.length}
              </span>
              <div className="flex items-center p-0.5 rounded bg-[#1C150F]/90 border border-[#5D4730] text-[11px] shrink-0">
                <button
                  type="button"
                  onClick={() => setCurrencyMode('TICKET')}
                  className={`px-2 py-0.5 rounded font-bold cursor-pointer whitespace-nowrap ${
                    effectiveCurrency === 'TICKET'
                      ? 'bg-[#D4A853] text-[#17110A]'
                      : 'text-[#B7A68E] hover:text-white'
                  }`}
                >
                  등용패
                </button>
                <button
                  type="button"
                  onClick={() => setCurrencyMode('GOLD')}
                  className={`px-2 py-0.5 rounded font-bold cursor-pointer whitespace-nowrap ${
                    effectiveCurrency === 'GOLD'
                      ? 'bg-[#D4A853] text-[#17110A]'
                      : 'text-[#B7A68E] hover:text-white'
                  }`}
                >
                  은화
                </button>
              </div>
            </div>

            {/* Center Pull 1x / 5x Ornate Buttons */}
            <div className={`flex items-center shrink-0 ${compact ? 'gap-2' : 'gap-3'}`}>
              <button
                type="button"
                data-testid="gacha-pull-1-btn"
                disabled={!canPull1}
                onClick={() => handlePull(1)}
                className={`flex items-center rounded-lg border-2 font-extrabold transition-all whitespace-nowrap shrink-0 ${
                  compact ? 'gap-1.5 px-3.5 py-1.5 text-xs' : 'gap-2.5 px-5 @sm:px-7 py-2 text-xs @sm:text-sm'
                } ${
                  canPull1
                    ? 'bg-gradient-to-b from-[#E5BC66] via-[#C6953D] to-[#986B22] border-[#FFE4A0] text-[#1A1106] shadow-[0_6px_18px_rgba(229,188,102,0.35)] hover:brightness-110 cursor-pointer'
                    : 'bg-[#282018] border-[#534230] text-[#7D6D59] cursor-not-allowed'
                }`}
              >
                {effectiveCurrency === 'TICKET' ? (
                  <>
                    <Ticket className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
                    <span className="font-mono-num">1</span>
                  </>
                ) : (
                  <>
                    <Coins className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
                    <span className="font-mono-num">250</span>
                  </>
                )}
                <span>1회 모집</span>
              </button>

              <button
                type="button"
                data-testid="gacha-pull-5-btn"
                disabled={!canPull5}
                onClick={() => handlePull(5)}
                className={`flex items-center rounded-lg border-2 font-extrabold transition-all whitespace-nowrap shrink-0 ${
                  compact ? 'gap-1.5 px-3.5 py-1.5 text-xs' : 'gap-2.5 px-5 @sm:px-7 py-2 text-xs @sm:text-sm'
                } ${
                  canPull5
                    ? 'bg-gradient-to-b from-[#F0A44B] via-[#CD7927] to-[#944C12] border-[#FFD18E] text-[#1A0D04] shadow-[0_6px_18px_rgba(240,164,75,0.4)] hover:brightness-110 cursor-pointer'
                    : 'bg-[#282018] border-[#534230] text-[#7D6D59] cursor-not-allowed'
                }`}
              >
                {effectiveCurrency === 'TICKET' ? (
                  <>
                    <Ticket className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
                    <span className="font-mono-num">5</span>
                  </>
                ) : (
                  <>
                    <Coins className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
                    <span className="font-mono-num">1,150</span>
                  </>
                )}
                <span>5회 모집</span>
              </button>
            </div>

            {/* Right Checkboxes */}
            <div
              className={`flex flex-col items-end shrink-0 text-[#DED0B8] ${
                compact ? 'gap-0.5 text-[10.5px]' : 'gap-1 text-xs'
              }`}
            >
              <label className="inline-flex items-center gap-1 cursor-pointer select-none whitespace-nowrap">
                <span>애니메이션 건너뛰기</span>
                <input
                  type="checkbox"
                  checked={skipAnimation}
                  onChange={(e) => setSkipAnimation(e.target.checked)}
                  className="accent-[#D4A853] w-3 h-3"
                />
              </label>
              <label className="inline-flex items-center gap-1 cursor-pointer select-none text-[#78B9F2] whitespace-nowrap">
                <span>중복 자동 조각전환</span>
                <input
                  type="checkbox"
                  checked={autoConvertDupes}
                  onChange={(e) => setAutoConvertDupes(e.target.checked)}
                  className="accent-[#4F94D4] w-3 h-3"
                />
              </label>
            </div>
          </div>
        </footer>

        {/* === Pull Results Overlay === */}
        {pullResults.length > 0 && (
          <div
            data-testid="gacha-pull-results-overlay"
            className={`fixed inset-0 z-[70] bg-black/85 flex items-center justify-center ${
              compact ? 'p-1.5' : 'p-3'
            }`}
            onClick={() => setPullResults([])}
          >
            <div
              className={`w-full max-w-3xl max-h-[94%] flex flex-col rounded-xl bg-gradient-to-b from-[#2A1F15] to-[#16100B] border-2 border-[#C79C4A] shadow-2xl overflow-hidden ${
                skipAnimation ? '' : 'animate-[fadeIn_0.2s_ease-out]'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`flex items-center justify-between border-b border-[#5A442E] bg-[#21170E] shrink-0 ${
                  compact ? 'px-3.5 py-2' : 'px-5 py-3'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#F5C469]" />
                  <h3 className={`${compact ? 'text-sm' : 'text-base'} font-black text-[#FFF2D4]`}>
                    모집 결과 ({pullResults.length}회)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPullResults([])}
                  className="p-1 text-[#CBB89A] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4 @sm:w-5 @sm:h-5" />
                </button>
              </div>

              <div className={`flex-1 min-h-0 overflow-y-auto ${compact ? 'p-3 space-y-2.5' : 'p-4 @sm:p-6 space-y-4'}`}>
                <div
                  className={`grid ${
                    pullResults.length === 1
                      ? 'grid-cols-1 max-w-[180px] mx-auto gap-2'
                      : compact
                      ? 'grid-cols-5 gap-2'
                      : 'grid-cols-2 @sm:grid-cols-5 gap-3'
                  }`}
                >
                  {pullResults.map((res, idx) => {
                    const tpl = HERO_TEMPLATES[res.heroId];
                    const inst = roster[res.heroId];
                    const currentTier: HeroPromotionTier = inst?.promotionTier ?? 0;
                    const borderMeta = getHeroBorderMeta(
                      res.heroId,
                      currentTier,
                      inst?.gongsunMasterRank
                    );
                    const factionMeta = FACTION_EMBLEM[tpl.faction];
                    return (
                      <div
                        key={`${res.heroId}_${idx}`}
                        onClick={() => inspectHero(res.heroId)}
                        title={`${tpl.name} 상세정보 보기`}
                        className="rounded-lg p-2.5 flex flex-col items-center text-center gap-2 bg-[#140F0B] cursor-pointer hover:brightness-110 transition-all"
                        style={{
                          border: `2px solid ${res.isMaster ? '#E5BC66' : borderMeta.borderColor}`,
                          boxShadow: res.isMaster
                            ? '0 0 18px rgba(229,188,102,0.45)'
                            : `0 4px 12px ${borderMeta.glowColor}`,
                        }}
                      >
                        <div className="relative">
                          <HeroPortrait
                            src={inst
                              ? resolveHeroPortraitUrl(inst, {
                                  inventory: save?.inventory,
                                  specialRegiments: save?.specialRegiments,
                                  fallbackUrl: tpl.portraitUrl,
                                })
                              : tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={currentTier}
                            gongsunMasterRank={inst?.gongsunMasterRank}
                            isMaster={res.isMaster}
                            size="md"
                          />
                          <span
                            className="absolute -top-1 -left-1 w-5 h-5 rounded-xs flex items-center justify-center text-[10px] font-black border"
                            style={{
                              backgroundColor: factionMeta.bg,
                              borderColor: factionMeta.border,
                              color: factionMeta.text,
                            }}
                          >
                            {factionMeta.short}
                          </span>
                        </div>
                        <div className="min-w-0 w-full">
                          <div
                            className="text-sm font-black truncate"
                            style={{ color: res.isMaster ? '#F7D27A' : '#F6EBDA' }}
                          >
                            {tpl.name}
                          </div>
                          <div className="text-[11px] font-mono-num text-[#B7A68E]">
                            {res.isMaster ? (
                              '명장'
                            ) : res.baseGrade === 'EX' ? (
                              <span className="text-[#22D3EE] font-bold">천명(EX) · 신규 D등급</span>
                            ) : (
                              '신규 D등급'
                            )}
                          </div>
                        </div>
                        {res.isNew ? (
                          <span className="px-2 py-0.5 rounded bg-[#1E5938] border border-[#5FD397] text-[10.5px] font-extrabold text-[#E9FFF2]">
                            신규 합류!
                          </span>
                        ) : (
                          <span className="text-[11px] font-mono-num font-bold text-[#F5D689]">
                            {tpl.name} 조각 +{res.materialGain}
                            {res.sealGain > 0 ? ` · 인장 +${res.sealGain}` : ''}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-center gap-3 pt-2 border-t border-[#423222]">
                  <button
                    type="button"
                    onClick={() => setPullResults([])}
                    className="px-5 py-2 rounded-lg bg-[#3B2D1F] hover:bg-[#4D3B28] border border-[#8A6D4A] text-xs font-extrabold text-[#F6EBDA] cursor-pointer"
                  >
                    확인
                  </button>
                  <button
                    type="button"
                    disabled={!canPull5}
                    onClick={() => handlePull(5)}
                    className={`px-5 py-2 rounded-lg border text-xs font-extrabold ${
                      canPull5
                        ? 'bg-[#D4A853] hover:bg-[#E4BB6B] border-[#FFE4A0] text-[#17110A] cursor-pointer'
                        : 'bg-[#261E16] border-[#4A3A29] text-[#786855] cursor-not-allowed'
                    }`}
                  >
                    다시 5회 모집
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* === Dock Overlay 1: 카드 풀 미리보기 (Images 2 & 3) === */}
        {dockOverlay === 'POOL' && (
          <div
            data-testid="gacha-pool-modal"
            className={`fixed inset-0 z-[65] bg-black/84 flex items-center justify-center ${
              compact ? 'p-1.5' : 'p-2 @sm:p-4'
            }`}
            onClick={() => setDockOverlay(null)}
          >
            <div
              className="w-full max-w-4xl max-h-[94%] flex flex-col rounded-lg border-2 border-[#8B6B43] bg-[#3B2C22] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-1.5 @sm:py-2 border-b border-[#6C543D] bg-gradient-to-b from-[#554132] to-[#3E2F24] shrink-0">
                <div className="w-6" />
                <h3 className="text-sm @sm:text-base font-extrabold text-[#EFE5D1]">카드 풀 미리보기</h3>
                <button
                  type="button"
                  onClick={() => setDockOverlay(null)}
                  className="p-1 text-[#E5C996] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Count + Faction Checkboxes (Images 2 & 3) */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 border-b border-[#5B4532] bg-[#30231B] shrink-0 ${
                  compact ? 'px-3 py-1.5' : 'px-4 py-2.5'
                }`}
              >
                <div className="px-2.5 py-0.5 rounded bg-[#211812] border border-[#6E563E] text-xs font-mono-num font-bold text-[#F5D689]">
                  무장: {allHeroes.length}
                </div>
                <div className="flex flex-wrap items-center gap-2.5 @sm:gap-3 text-xs font-bold text-[#EFE5D1]">
                  {(
                    [
                      { id: 'ALL', label: '전부' },
                      { id: 'WEI', label: '위나라' },
                      { id: 'SHU', label: '촉나라' },
                      { id: 'WU', label: '오나라' },
                      { id: 'WARLORD', label: '군웅' },
                    ] as const
                  ).map((f) => {
                    const checked = poolFaction === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPoolFaction(f.id)}
                        className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <span
                          className={`w-4 h-4 rounded-xs border flex items-center justify-center ${
                            checked
                              ? 'bg-[#211812] border-[#E5BC66] text-[#E5BC66]'
                              : 'bg-[#211812] border-[#786149] text-transparent'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                        </span>
                        <span>{f.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={`flex-1 min-h-0 overflow-y-auto bg-[#35271E] ${compact ? 'p-2.5 space-y-3.5' : 'p-4 space-y-5'}`}>
                {/* 명장 Section (Only configured master heroes, gold border) */}
                {(() => {
                  const visibleMasters = masterPoolHeroes.filter(
                    (h) => poolFaction === 'ALL' || h.faction === poolFaction
                  );
                  return (
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 pb-1 border-b border-[#5C4633]">
                        <Crown className="w-4 h-4 text-[#F5D689]" />
                        <span className="text-sm font-extrabold text-[#F5D689]">명장</span>
                        <span className="text-xs font-mono-num font-bold text-[#EFE5D1]">
                          종합 확률: {activeBanner !== 'STANDARD' ? '2.50%' : '1.50%'}
                        </span>
                      </div>
                      {visibleMasters.length === 0 ? (
                        <div className="text-xs text-[#BDA98B] py-2">
                          선택한 진영에 설정된 명장이 없습니다.
                        </div>
                      ) : (
                        <div
                          className={`grid ${
                            compact
                              ? 'grid-cols-6 gap-2'
                              : 'grid-cols-3 @sm:grid-cols-5 @md:grid-cols-7 gap-2.5'
                          }`}
                        >
                          {visibleMasters.map((h) => renderPoolHeroCard(h.id, true))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* 일반 (천명 EX / 정예 / 편장) Section */}
                {(() => {
                  const visibleNormals = normalPoolHeroes.filter(
                    (h) => poolFaction === 'ALL' || h.faction === poolFaction
                  );
                  const exPool = visibleNormals.filter((h) => h.baseGrade === 'EX');
                  const elitePool = visibleNormals.filter((h) => h.baseGrade === 'S' || h.baseGrade === 'A');
                  const standardPool = visibleNormals.filter((h) => h.baseGrade === 'B');
                  return (
                    <>
                      {exPool.length > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 pb-1 border-b border-[#255A6B]">
                            <Crown className="w-4 h-4 text-[#22D3EE]" />
                            <span className="text-sm font-extrabold text-[#A5F3FC]">천명(EX) 영웅</span>
                            <span className="text-xs font-mono-num font-bold text-[#67E8F9]">
                              종합 확률: {activeBanner !== 'STANDARD' ? '3.50%' : '4.00%'} · EX 승급 해금
                            </span>
                          </div>
                          <div
                            className={`grid ${
                              compact
                                ? 'grid-cols-6 gap-2'
                                : 'grid-cols-3 @sm:grid-cols-5 @md:grid-cols-7 gap-2.5'
                            }`}
                          >
                            {exPool.map((h) => renderPoolHeroCard(h.id))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="flex items-center gap-3 pb-1 border-b border-[#5C4633]">
                          <Shield className="w-4 h-4 text-[#A97BE6]" />
                          <span className="text-sm font-extrabold text-[#EFE5D1]">일반 · 정예 장수</span>
                          <span className="text-xs font-mono-num font-bold text-[#DFD0B7]">
                            종합 확률: {activeBanner !== 'STANDARD' ? '30.32%' : '30.50%'}
                          </span>
                        </div>
                        <div
                          className={`grid ${
                            compact
                              ? 'grid-cols-6 gap-2'
                              : 'grid-cols-3 @sm:grid-cols-5 @md:grid-cols-7 gap-2.5'
                          }`}
                        >
                          {elitePool.map((h) => renderPoolHeroCard(h.id))}
                        </div>
                      </div>

                      {standardPool.length > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 pb-1 border-b border-[#5C4633]">
                            <Shield className="w-4 h-4 text-[#4F94D4]" />
                            <span className="text-sm font-extrabold text-[#EFE5D1]">일반 · 편장</span>
                            <span className="text-xs font-mono-num font-bold text-[#DFD0B7]">
                              종합 확률: {activeBanner !== 'STANDARD' ? '63.68%' : '64.00%'}
                            </span>
                          </div>
                          <div
                            className={`grid ${
                              compact
                                ? 'grid-cols-6 gap-2'
                                : 'grid-cols-3 @sm:grid-cols-5 @md:grid-cols-7 gap-2.5'
                            }`}
                          >
                            {standardPool.map((h) => renderPoolHeroCard(h.id))}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* === Dock Overlay 2: 명장각 (Image 4 — Exclusive to 명장 ONLY!) === */}
        {dockOverlay === 'MASTER_HALL' && (
          <div
            data-testid="gacha-master-hall-modal"
            className={`fixed inset-0 z-[65] bg-black/84 flex items-center justify-center ${
              compact ? 'p-1.5' : 'p-2 @sm:p-4'
            }`}
            onClick={() => setDockOverlay(null)}
          >
            <div
              className={`w-full max-w-4xl flex flex-col rounded-lg border-2 border-[#8B6B43] bg-[#3B2C22] shadow-2xl overflow-hidden ${
                compact ? 'h-[95%]' : 'h-[86%] max-h-[560px]'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-2 border-b border-[#6C543D] bg-gradient-to-b from-[#554132] to-[#3E2F24] shrink-0">
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-[#F5D689]" />
                  <span className="text-xs text-[#CBB89A]">명장 전용</span>
                </div>
                <h3 className="text-sm @sm:text-base font-extrabold text-[#EFE5D1]">명장각</h3>
                <button
                  type="button"
                  onClick={() => setDockOverlay(null)}
                  className="p-1 text-[#E5C996] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 flex flex-col @md:flex-row overflow-y-auto @md:overflow-hidden">
                {/* Left Vertical Sub-Tabs on Desktop / Top Row on Mobile */}
                <div className="w-full @md:w-20 shrink-0 border-b @md:border-b-0 @md:border-r border-[#5D4634] bg-[#2D2119] p-1.5 grid grid-cols-3 @md:flex @md:flex-col gap-1.5 @md:gap-2">
                  {(
                    [
                      { id: 'PROMOTE', label: '승급' },
                      { id: 'DISMANTLE', label: '분해' },
                      { id: 'RESET', label: '되돌리기' },
                    ] as { id: MasterHallTab; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      data-testid={`master-hall-tab-${tab.id}`}
                      onClick={() => {
                        setMasterHallTab(tab.id);
                        setMasterFeedback(null);
                      }}
                      className={`py-2 @md:py-3 px-1 rounded border text-xs font-extrabold transition-all cursor-pointer text-center ${
                        masterHallTab === tab.id
                          ? 'bg-gradient-to-b from-[#E0B04E] to-[#B07C25] border-[#FFE3A0] text-[#1A1006]'
                          : 'bg-[#3D2E23] border-[#664F3C] text-[#DFCEB3] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Middle Selection Grid: 승급 무장 선택 (ONLY 명장; EMPTY if player owns none!) */}
                <div
                  className={`w-full @md:w-[44%] shrink-0 border-b @md:border-b-0 @md:border-r border-[#5D4634] bg-[#33261E] flex flex-col justify-between max-h-[240px] @md:max-h-none ${
                    compact ? 'p-2' : 'p-3'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2 pb-1.5 border-b border-[#5B4532] shrink-0">
                    <span className="text-xs @sm:text-sm font-extrabold text-[#E5C996]">
                      승급 무장 선택
                    </span>
                  </div>

                  <div
                    data-testid="master-hall-hero-grid"
                    className={`flex-1 min-h-0 overflow-y-auto ${compact ? 'py-2' : 'py-3'}`}
                  >
                    {ownedMasterHeroes.length === 0 ? (
                      <div
                        data-testid="master-hall-empty"
                        className="h-full flex flex-col items-center justify-center text-center px-3 text-xs text-[#BDA98B] gap-1.5"
                      >
                        <Crown className="w-7 h-7 text-[#8A704E] opacity-70" />
                        <div className="font-bold text-[#DFCEB3]">보유 중인 명장이 없습니다</div>
                        <div className="text-[11px] text-[#A8967E]">
                          명장각은 명장 전용 공간입니다. 명장 모집이나 명장 전용 패키지에서 공손찬·장량·곽가·소연화·여준을 영입하면 금색 테두리 초상화로 표시됩니다.
                        </div>
                      </div>
                    ) : (
                      <div className={`grid ${compact ? 'grid-cols-3 gap-1.5' : 'grid-cols-3 @sm:grid-cols-4 gap-2'}`}>
                        {ownedMasterHeroes.map((h) => {
                          const tpl = HERO_TEMPLATES[h.id];
                          if (!tpl) return null;
                          const gRank = getGongsunMasterRank(h);
                          const factionMeta = FACTION_EMBLEM[tpl.faction];
                          const isSelected = activeMasterHero?.id === h.id;
                          return (
                            <button
                              key={h.id}
                              type="button"
                              data-testid={`master-hall-hero-${h.id}`}
                              onClick={() => {
                                setSelectedMasterHeroId(h.id);
                                setMasterFeedback(null);
                              }}
                              className={`relative flex flex-col rounded-md overflow-hidden bg-[#17120E] transition-all cursor-pointer ${
                                isSelected ? 'ring-2 ring-[#FFF0B8] scale-[1.02]' : 'opacity-90 hover:opacity-100'
                              }`}
                              style={{
                                border: '2px solid #E5BC66',
                                boxShadow: '0 4px 12px rgba(229,188,102,0.4)',
                              }}
                            >
                              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#120E0B]">
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,168,83,0.16)_0%,rgba(18,13,9,0.58)_72%,#0E0A07_100%)]"
                                />
                                <SmartImg
                                  src={tpl.portraitUrl}
                                  alt={tpl.name}
                                  style={getPortraitImgStyle(tpl.portraitUrl, 'tall')}
                                  className="relative z-0 w-full h-full object-contain"
                                />
                                <span
                                  className="absolute top-1 left-1 w-5 h-5 rounded-xs flex items-center justify-center text-[11px] font-black border"
                                  style={{
                                    backgroundColor: factionMeta.bg,
                                    borderColor: factionMeta.border,
                                    color: factionMeta.text,
                                  }}
                                >
                                  {factionMeta.short}
                                </span>
                                {gRank > 0 && (
                                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 px-1.5 rounded bg-black/86 text-[10.5px] font-bold text-[#F7D27A] whitespace-nowrap">
                                    ★{gRank}
                                  </span>
                                )}
                              </div>
                              <div className="px-1 py-1 text-center bg-[#231A13] border-t border-[#E5BC66]/50">
                                <div className="text-xs font-extrabold text-[#F7D27A] truncate">
                                  {tpl.name}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Bottom Faction Checkboxes (Image 4) */}
                  <div className="pt-2 border-t border-[#5B4532] flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-bold text-[#EFE5D1]">
                    {(
                      [
                        { id: 'ALL', label: '전부' },
                        { id: 'WEI', label: '위나라' },
                        { id: 'SHU', label: '촉나라' },
                        { id: 'WU', label: '오나라' },
                        { id: 'WARLORD', label: '군웅' },
                      ] as const
                    ).map((f) => {
                      const checked = masterFactionFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setMasterFactionFilter(f.id)}
                          className="inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center ${
                              checked
                                ? 'bg-[#211812] border-[#E5BC66] text-[#E5BC66]'
                                : 'bg-[#211812] border-[#786149] text-transparent'
                            }`}
                          >
                            <Check className="w-2.5 h-2.5" />
                          </span>
                          <span>{f.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Detail Panel (Image 4) */}
                <div
                  className={`flex-1 min-w-0 bg-[#2A1F18] flex flex-col justify-between ${
                    compact ? 'p-2.5 gap-2' : 'p-3.5 gap-3'
                  }`}
                >
                  {!activeMasterHero ? (
                    <div className="flex-1 flex items-center justify-center text-sm font-semibold text-[#CBB89A]">
                      승급할 무장을 선택하세요.
                    </div>
                  ) : (
                    (() => {
                      const tpl = HERO_TEMPLATES[activeMasterHero.id];
                      const masterMeta = getMasterSkillMeta(activeMasterHero.id);
                      const masterBaseTrait = getMasterBaseTrait(activeMasterHero.id);
                      const masterRanks = getMasterRanksForHero(activeMasterHero.id);
                      const gRank = getGongsunMasterRank(activeMasterHero);
                      const skillLv = getGongsunMasterSkillLevel(activeMasterHero);
                      const skillCap = getGongsunSkillCap(gRank);
                      const nextRankDef = getNextGongsunMasterRankDef(gRank, activeMasterHero.id);
                      const curRankDef = gRank > 0 ? masterRanks[gRank - 1] : null;
                      const ownedShards = heroMaterials[activeMasterHero.id] ?? 0;
                      const fastPlan = getGongsunFastUpgradePlan(activeMasterHero, masterBooks);
                      const spent = getGongsunMasterSpentTotals(activeMasterHero);

                      const canPromoteNext =
                        nextRankDef !== null &&
                        (nextRankDef.costType === 'SHARD'
                          ? ownedShards >= nextRankDef.costCount
                          : warlordFactionTokens >= nextRankDef.costCount);

                      return (
                        <>
                          <div className="flex-1 min-h-0 overflow-y-auto space-y-3">
                            {/* Top Hero Summary */}
                            <div
                              onClick={() => inspectHero(activeMasterHero.id)}
                              title={`${tpl.name} 상세정보 보기`}
                              className="flex items-center gap-3 p-2.5 rounded-lg bg-[#201711] border border-[#6E563E] hover:border-[#E5BC66] cursor-pointer transition-colors"
                            >
                              <HeroPortrait
                                src={resolveHeroPortraitUrl(activeMasterHero, {
                                  inventory: save?.inventory,
                                  specialRegiments: save?.specialRegiments,
                                  fallbackUrl: tpl.portraitUrl,
                                })}
                                name={tpl.name}
                                element={tpl.element}
                                promotionTier={activeMasterHero.promotionTier ?? 0}
                                gongsunMasterRank={gRank}
                                isMaster
                                size="sm"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-black text-[#F7D27A]">
                                  {curRankDef ? curRankDef.displayName : `${tpl.name} (명장 기본)`}
                                </div>
                                <div className="text-[11px] font-mono-num text-[#DED0B8]">
                                  {masterMeta.name} Lv.{skillLv} / {skillCap}
                                </div>
                                <div className="text-[10.5px] font-mono-num text-[#BFA882] mt-0.5">
                                  조각 <strong className="text-[#F5D689]">{ownedShards}</strong> · 동일 진영(군){' '}
                                  <strong className="text-[#FF7A59]">{warlordFactionTokens}</strong> · 명장비결{' '}
                                  <strong className="text-[#6EB5FF]">{masterBooks}</strong>
                                </div>
                              </div>
                            </div>

                            {masterFeedback && (
                              <div className="px-3 py-1.5 rounded bg-[#231911] border border-[#E5BC66]/70 text-xs text-[#F7DFAA]">
                                {masterFeedback}
                              </div>
                            )}

                            {masterHallTab === 'PROMOTE' && (
                              <div className="space-y-2.5 text-xs">
                                <div className="p-2.5 rounded bg-[#201711] border border-[#544130]">
                                  <div className="font-bold text-[#E5BC66] mb-0.5">
                                    {masterBaseTrait.title}
                                  </div>
                                  <div className="text-[11px] text-[#DED0B8]">
                                    {masterBaseTrait.description}
                                  </div>
                                </div>

                                {nextRankDef ? (
                                  <div className="p-2.5 rounded bg-[#201711] border border-[#6E563E] space-y-1.5">
                                    <div className="flex items-center justify-between">
                                      <span className="font-extrabold text-[#F5D689]">
                                        다음 단계: {nextRankDef.displayName}
                                      </span>
                                      <span className="font-mono-num text-[11px] text-[#75D488]">
                                        스킬 상한 Lv.{nextRankDef.nextSkillCap}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-[#DFD0B7]">
                                      {nextRankDef.traitDescription}
                                    </div>
                                    <div className="text-[11px] font-mono-num text-[#E5BC66] pt-1">
                                      필요 재료:{' '}
                                      {nextRankDef.costType === 'SHARD'
                                        ? `${tpl.name} 조각 ${nextRankDef.costCount}개 (보유 ${ownedShards})`
                                        : `동일 진영(군) 인장 ${nextRankDef.costCount}개 (보유 ${warlordFactionTokens})`}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="p-3 rounded bg-[#291712] border border-[#FF7A59]/60 text-center font-bold text-[#FF9B82]">
                                    명장 최고 등급 (적 2성 · Lv.90) 달성 완료!
                                  </div>
                                )}

                                {showMasterRankPreview && (
                                  <div className="p-2 rounded bg-[#1B130E] border border-[#544130] space-y-1 max-h-36 overflow-y-auto">
                                    {masterRanks.map((r) => (
                                      <div
                                        key={r.rank}
                                        className={`text-[10.5px] p-1 rounded ${
                                          r.rank <= gRank ? 'text-[#75D488]' : 'text-[#BDA98B]'
                                        }`}
                                      >
                                        <strong>{r.displayName}</strong> · {r.traitDescription}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {masterHallTab === 'DISMANTLE' && (
                              <div className="space-y-2.5 text-xs">
                                <div className="p-3 rounded bg-[#201711] border border-[#544130] space-y-2">
                                  <div className="font-bold text-[#F5D689]">여유 명장 조각 분해</div>
                                  <p className="text-[11px] text-[#CBB89A]">
                                    명장 조각 1개를 분해하여 <strong>동일 진영(군) 인장 +1</strong>과{' '}
                                    <strong>공훈 인장 +2</strong>로 변환합니다.
                                  </p>
                                  <div className="font-mono-num text-[#E5BC66]">
                                    현재 보유 {tpl.name} 조각: {ownedShards}개
                                  </div>
                                  <button
                                    type="button"
                                    disabled={ownedShards < 1 || !onDismantleMasterShards}
                                    onClick={() => {
                                      if (onDismantleMasterShards) {
                                        setMasterFeedback(onDismantleMasterShards(activeMasterHero.id, 1));
                                      }
                                    }}
                                    className={`w-full py-2 rounded font-extrabold flex items-center justify-center gap-1.5 ${
                                      ownedShards >= 1 && onDismantleMasterShards
                                        ? 'bg-[#A1382C] hover:bg-[#BC4537] text-white cursor-pointer'
                                        : 'bg-[#2C241E] text-[#6E6052] cursor-not-allowed'
                                    }`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    조각 1개 분해
                                  </button>
                                </div>
                              </div>
                            )}

                            {masterHallTab === 'RESET' && (
                              <div className="space-y-2.5 text-xs">
                                <div className="p-3 rounded bg-[#201711] border border-[#544130] space-y-2">
                                  <div className="font-bold text-[#F5D689]">명장 각성 100% 되돌리기</div>
                                  <p className="text-[11px] text-[#CBB89A]">
                                    현재까지 투자한 명장비결, {tpl.name} 조각, 동일 진영(군) 인장을 100% 돌려받습니다.
                                  </p>
                                  <div className="text-[11px] font-mono-num text-[#DED0B8] space-y-0.5">
                                    <div>반환 명장비결: {spent.booksSpent}권</div>
                                    <div>반환 {tpl.name} 조각: {spent.shardsSpent}개</div>
                                    <div>반환 동일 진영(군): {spent.factionTokensSpent}개</div>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={
                                      spent.booksSpent === 0 &&
                                      spent.shardsSpent === 0 &&
                                      spent.factionTokensSpent === 0
                                    }
                                    onClick={() => setMasterFeedback(onResetGongsunMaster(activeMasterHero.id))}
                                    className={`w-full py-2 rounded font-extrabold flex items-center justify-center gap-1.5 ${
                                      spent.booksSpent > 0 ||
                                      spent.shardsSpent > 0 ||
                                      spent.factionTokensSpent > 0
                                        ? 'bg-[#D4A853] hover:bg-[#E4BB6B] text-[#17110A] cursor-pointer'
                                        : 'bg-[#2C241E] text-[#6E6052] cursor-not-allowed'
                                    }`}
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    100% 되돌리기
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Bottom 3 Action Buttons (Image 4: 원터치 승급 / 승급 / 미리보기) */}
                          {masterHallTab === 'PROMOTE' && (
                            <div className="pt-2 border-t border-[#5B4532] flex items-center justify-between gap-2 shrink-0">
                              <button
                                type="button"
                                disabled={fastPlan.levelsGained <= 0 || !onUpgradeGongsunSkill}
                                onClick={() => {
                                  if (onUpgradeGongsunSkill) {
                                    setMasterFeedback(onUpgradeGongsunSkill('FAST', activeMasterHero.id));
                                  }
                                }}
                                className={`px-3 py-1.5 rounded border text-xs font-extrabold whitespace-nowrap ${
                                  fastPlan.levelsGained > 0 && onUpgradeGongsunSkill
                                    ? 'bg-[#382C21] hover:bg-[#4B3A2B] border-[#9C7B50] text-[#F5E6C8] cursor-pointer'
                                    : 'bg-[#261E18] border-[#4A3B2E] text-[#786858] cursor-not-allowed'
                                }`}
                              >
                                원터치 승급
                              </button>

                              <button
                                type="button"
                                data-testid="master-hall-promote-btn"
                                disabled={!canPromoteNext}
                                onClick={() => setMasterFeedback(onPromoteGongsunRank(activeMasterHero.id))}
                                className={`flex-1 py-2 px-4 rounded border text-xs @sm:text-sm font-black whitespace-nowrap ${
                                  canPromoteNext
                                    ? 'bg-gradient-to-b from-[#E5BC66] to-[#B07D26] border-[#FFE4A0] text-[#171005] cursor-pointer shadow'
                                    : 'bg-[#544A42] border-[#786B5E] text-[#A89A8B] cursor-not-allowed'
                                }`}
                              >
                                승급
                              </button>

                              <button
                                type="button"
                                onClick={() => setShowMasterRankPreview((p) => !p)}
                                className="px-3 py-1.5 rounded border border-[#8A6D4A] bg-[#382C21] hover:bg-[#4B3A2B] text-xs font-extrabold text-[#F5E6C8] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <Search className="w-3 h-3" />
                                미리보기
                              </button>
                            </div>
                          )}
                        </>
                      );
                    })()
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* === Dock Overlay 3: 모집 기록 === */}
        {dockOverlay === 'HISTORY' && (
          <div
            data-testid="gacha-history-modal"
            className={`fixed inset-0 z-[65] bg-black/84 flex items-center justify-center ${
              compact ? 'p-1.5' : 'p-2 @sm:p-4'
            }`}
            onClick={() => setDockOverlay(null)}
          >
            <div
              className="w-full max-w-2xl max-h-[94%] flex flex-col rounded-lg border-2 border-[#8B6B43] bg-[#2D2119] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-2 border-b border-[#6C543D] bg-[#3E2F24] shrink-0">
                <h3 className="text-sm @sm:text-base font-extrabold text-[#EFE5D1]">모집 기록</h3>
                <button
                  type="button"
                  onClick={() => setDockOverlay(null)}
                  className="p-1 text-[#E5C996] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3 @sm:p-4 space-y-2">
                {gachaHistory.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#BDA98B]">
                    아직 모집 기록이 없습니다.
                  </div>
                ) : (
                  gachaHistory.map((entry) => {
                    const tpl = HERO_TEMPLATES[entry.heroId];
                    if (!tpl) return null;
                    return (
                      <div
                        key={entry.id}
                        onClick={() => inspectHero(entry.heroId)}
                        title={`${tpl.name} 상세정보 보기`}
                        className="px-3 py-2 rounded-lg bg-[#1F1711] border border-[#4E3B2B] hover:border-[#D4A853] flex items-center justify-between gap-3 text-xs cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <HeroPortrait
                            src={roster[entry.heroId]
                              ? resolveHeroPortraitUrl(roster[entry.heroId], {
                                  inventory: save?.inventory,
                                  specialRegiments: save?.specialRegiments,
                                  fallbackUrl: tpl.portraitUrl,
                                })
                              : tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            isMaster={entry.isMaster}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <div
                              className="font-extrabold truncate"
                              style={{ color: entry.isMaster ? '#F7D27A' : '#EFE5D1' }}
                            >
                              {tpl.name}{' '}
                              <span className="text-[10.5px] font-normal text-[#BDA98B]">
                                ({entry.isMaster ? '명장' : '일반'})
                              </span>
                            </div>
                            <div className="text-[10.5px] text-[#9E8B73]">
                              {entry.bannerId === 'PICKUP_GONGSUNZAN'
                                ? '백마질삭'
                                : entry.bannerId === 'PICKUP_ZHANGLIANG'
                                ? '태평인공'
                                : entry.bannerId === 'PICKUP_GUOJIA'
                                ? '천기봉효'
                                : entry.bannerId === 'PICKUP_SUYEONHWA'
                                ? '청련만화'
                                : entry.bannerId === 'PICKUP_LYUJUN'
                                ? '와룡화극'
                                : '상시 모집'}{' '}
                              · {entry.day}일차
                            </div>
                          </div>
                        </div>
                        <div className="font-mono-num text-[11px] font-bold shrink-0">
                          {entry.isNew ? (
                            <span className="text-[#5FD397]">신규 합류 (D등급)</span>
                          ) : (
                            <span className="text-[#E5BC66]">조각 +{entry.materialGain}</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* === Dock Overlay 4: 모집 패키지 & 일반 장수 승급 === */}
        {dockOverlay === 'PROMOTE_PACK' && (
          <div
            data-testid="gacha-promote-pack-modal"
            className={`fixed inset-0 z-[65] bg-black/84 flex items-center justify-center ${
              compact ? 'p-1.5' : 'p-2 @sm:p-4'
            }`}
            onClick={() => setDockOverlay(null)}
          >
            <div
              className="w-full max-w-3xl max-h-[94%] flex flex-col rounded-lg border-2 border-[#8B6B43] bg-[#2D2119] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#6C543D] bg-[#3E2F24]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="pack-tab-master"
                    onClick={() => setPackSubTab('MASTER_PACK')}
                    className={`px-3 py-1 rounded text-xs font-extrabold cursor-pointer ${
                      packSubTab === 'MASTER_PACK'
                        ? 'bg-[#E5BC66] text-[#17110A]'
                        : 'bg-[#251C14] text-[#DFCEB3]'
                    }`}
                  >
                    명장 전용 패키지 ({configuredMasterIds.length}인)
                  </button>
                  <button
                    type="button"
                    data-testid="pack-tab-promote"
                    onClick={() => setPackSubTab('PROMOTE')}
                    className={`px-3 py-1 rounded text-xs font-extrabold cursor-pointer ${
                      packSubTab === 'PROMOTE'
                        ? 'bg-[#D4A853] text-[#17110A]'
                        : 'bg-[#251C14] text-[#DFCEB3]'
                    }`}
                  >
                    장수 승급 (D→S)
                  </button>
                  <button
                    type="button"
                    data-testid="pack-tab-tickets"
                    onClick={() => setPackSubTab('TICKETS')}
                    className={`px-3 py-1 rounded text-xs font-extrabold cursor-pointer ${
                      packSubTab === 'TICKETS'
                        ? 'bg-[#D4A853] text-[#17110A]'
                        : 'bg-[#251C14] text-[#DFCEB3]'
                    }`}
                  >
                    등용패 교환
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setDockOverlay(null)}
                  className="p-1 text-[#E5C996] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {packFeedback && (
                  <div className="px-3 py-2 rounded bg-[#211710] border border-[#E5BC66]/70 text-xs text-[#F7DFAA]">
                    {packFeedback}
                  </div>
                )}

                {packSubTab === 'MASTER_PACK' ? (
                  <div data-testid="master-only-packages-panel" className="space-y-3">
                    <div className="px-3 py-2 rounded-lg bg-[#1A120C] border border-[#E5BC66]/60 text-[11px] text-[#E9D5AB] flex flex-wrap items-center justify-between gap-2">
                      <span>
                        설정된 명장 전용 라인업:{' '}
                        <strong className="text-[#FFE4A0]">
                          {configuredMasterIds.map((id) => HERO_TEMPLATES[id]?.name ?? id).join(' · ')}
                        </strong>
                      </span>
                      <span className="font-mono-num text-[#F5D689]">
                        보유 은화 {gold.toLocaleString()}
                      </span>
                    </div>

                    {/* Featured All-Star + Growth Packages */}
                    <div className={`grid ${compact ? 'grid-cols-1 gap-2.5' : 'grid-cols-1 @sm:grid-cols-2 gap-3'}`}>
                      {masterPackages
                        .filter((pkg) => pkg.kind !== 'HERO_EXCLUSIVE')
                        .map((pkg) => {
                          const canBuy = gold >= pkg.goldCost && Boolean(onBuyMasterPackage);
                          return (
                            <div
                              key={pkg.id}
                              data-testid={`master-package-${pkg.id}`}
                              className="p-3.5 rounded-lg bg-gradient-to-b from-[#2A1D12] to-[#19120D] border-2 border-[#E5BC66]/85 flex flex-col justify-between gap-2.5 shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-black text-[#FFE6A3]">{pkg.title}</span>
                                  <span className="text-[10px] font-bold text-[#1A120A] bg-[#E5BC66] px-1.5 py-0.5 rounded-sm shrink-0">
                                    {pkg.badge}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#CEBA98]">{pkg.subtitle}</p>
                                {pkg.kind === 'ALLSTAR_5' && (
                                  <div className="flex items-center gap-1.5 pt-1">
                                    {configuredMasterIds.map((hid) => {
                                      const tpl = HERO_TEMPLATES[hid];
                                      if (!tpl) return null;
                                      return (
                                        <div
                                          key={hid}
                                          className="flex flex-col items-center gap-0.5 cursor-pointer"
                                          onClick={() => inspectHero(hid)}
                                          title={`${tpl.name} 상세보기`}
                                        >
                                          <HeroPortrait
                                            src={tpl.portraitUrl}
                                            name={tpl.name}
                                            element={tpl.element}
                                            isMaster
                                            size="xs"
                                          />
                                          <span className="text-[9.5px] font-bold text-[#F5D689]">
                                            {tpl.name}
                                          </span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                                <div className="flex flex-wrap gap-x-2.5 gap-y-1 pt-1 text-[11px] font-mono-num text-[#F3E5C8]">
                                  {pkg.shardsPerHero > 0 && (
                                    <span className="text-[#FFE08A]">명장 5인 조각 각 +{pkg.shardsPerHero}</span>
                                  )}
                                  {pkg.recruitTickets > 0 && (
                                    <span className="text-[#7BE0A0]">등용패 +{pkg.recruitTickets}</span>
                                  )}
                                  {pkg.masterBooks > 0 && (
                                    <span className="text-[#93C5FD]">비전서 +{pkg.masterBooks}</span>
                                  )}
                                  {pkg.promotionSeals > 0 && (
                                    <span>인장 +{pkg.promotionSeals}</span>
                                  )}
                                  {pkg.warlordFactionTokens > 0 && (
                                    <span className="text-[#F5B041]">군 증표 +{pkg.warlordFactionTokens}</span>
                                  )}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!canBuy}
                                onClick={() =>
                                  onBuyMasterPackage && setPackFeedback(onBuyMasterPackage(pkg.id))
                                }
                                className={`w-full py-2 rounded text-xs font-extrabold ${
                                  canBuy
                                    ? 'bg-[#E5BC66] hover:brightness-110 text-[#17110A] cursor-pointer'
                                    : 'bg-[#2A221B] text-[#6E6052] cursor-not-allowed'
                                }`}
                              >
                                은화 {pkg.goldCost.toLocaleString()} 구매
                              </button>
                            </div>
                          );
                        })}
                    </div>

                    {/* Individual Configured Master Hero Exclusive Packages */}
                    <div className="pt-1">
                      <div className="text-xs font-extrabold text-[#F5D689] mb-2">
                        개별 명장 확정 영입 · 각성 패키지
                      </div>
                      <div className={`grid ${compact ? 'grid-cols-1 gap-2' : 'grid-cols-1 @sm:grid-cols-2 @md:grid-cols-3 gap-2.5'}`}>
                        {masterPackages
                          .filter((pkg) => pkg.kind === 'HERO_EXCLUSIVE' && pkg.targetHeroId)
                          .map((pkg) => {
                            const heroId = pkg.targetHeroId!;
                            const tpl = HERO_TEMPLATES[heroId];
                            if (!tpl) return null;
                            const owned = Boolean(roster[heroId]);
                            const ownedShards = heroMaterials[heroId] ?? 0;
                            const canBuy = gold >= pkg.goldCost && Boolean(onBuyMasterPackage);
                            const elem = ELEMENT_INFO[tpl.element];
                            const ownedShardGain = pkg.shardsPerHero + (pkg.extraShardsIfOwned ?? 0);
                            return (
                              <div
                                key={pkg.id}
                                data-testid={`master-package-${pkg.id}`}
                                className="p-3 rounded-lg bg-[#1F1711] border border-[#E5BC66]/75 flex flex-col justify-between gap-2.5"
                              >
                                <div className="space-y-2">
                                  <div
                                    className="flex items-center gap-2.5 cursor-pointer hover:bg-white/[0.03] rounded p-0.5 transition-colors"
                                    onClick={() => inspectHero(heroId)}
                                    title={`${tpl.name} 상세정보 보기`}
                                  >
                                    <HeroPortrait
                                      src={
                                        roster[heroId]
                                          ? resolveHeroPortraitUrl(roster[heroId], {
                                              inventory: save?.inventory,
                                              specialRegiments: save?.specialRegiments,
                                              fallbackUrl: tpl.portraitUrl,
                                            })
                                          : tpl.portraitUrl
                                      }
                                      name={tpl.name}
                                      element={tpl.element}
                                      isMaster
                                      size="sm"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-xs font-black text-[#FFE6A3] truncate">
                                          {tpl.name}
                                        </span>
                                        <span
                                          className="text-[10px] font-bold px-1 py-0.2 rounded-sm shrink-0"
                                          style={{
                                            color: owned ? '#5FD397' : '#FDE047',
                                            backgroundColor: owned ? 'rgba(95,211,151,0.12)' : 'rgba(253,224,71,0.12)',
                                          }}
                                        >
                                          {owned ? '보유중' : '미보유'}
                                        </span>
                                      </div>
                                      <div className="text-[10.5px] text-[#C6B397] truncate">
                                        {tpl.courtesyName} · <span style={{ color: elem.color }}>{elem.name}</span>
                                      </div>
                                      <div className="text-[10.5px] font-mono-num text-[#B7A68E]">
                                        보유 조각 <strong className="text-[#F5D689]">{ownedShards}</strong>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="p-2 rounded bg-[#140F0B] border border-[#4A3826] text-[10.5px] text-[#E6D5B8] space-y-0.5 font-mono-num">
                                    {owned ? (
                                      <div className="text-[#FFE08A]">· {tpl.name} 전용 조각 +{ownedShardGain}</div>
                                    ) : (
                                      <div className="text-[#5FD397]">· {tpl.name} 확정 합류 + 조각 +{pkg.shardsPerHero}</div>
                                    )}
                                    <div className="text-[#93C5FD]">· 명장 비전서 +{pkg.masterBooks}권</div>
                                    <div>· 공훈 인장 +{pkg.promotionSeals}개</div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  disabled={!canBuy}
                                  onClick={() =>
                                    onBuyMasterPackage && setPackFeedback(onBuyMasterPackage(pkg.id))
                                  }
                                  className={`w-full py-1.5 rounded text-xs font-extrabold ${
                                    canBuy
                                      ? 'bg-[#D4A853] hover:bg-[#E4BB6B] text-[#17110A] cursor-pointer'
                                      : 'bg-[#2A221B] text-[#6E6052] cursor-not-allowed'
                                  }`}
                                >
                                  은화 {pkg.goldCost.toLocaleString()} {owned ? '각성 구매' : '확정 영입'}
                                </button>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                ) : packSubTab === 'PROMOTE' ? (
                  <div
                    className={`grid ${
                      compact ? 'grid-cols-2 gap-2' : 'grid-cols-1 @sm:grid-cols-2 gap-2.5'
                    }`}
                  >
                    {ownedNormalHeroes.map((h) => {
                        const tpl = HERO_TEMPLATES[h.id];
                        const tier: HeroPromotionTier = h.promotionTier ?? 0;
                        const borderMeta = getHeroBorderMeta(h.id, tier, 0);
                        const mats = heroMaterials[h.id] ?? 0;
                        const nextCost = getNextPromotionCost(tier, tpl.baseGrade);
                        const canMat =
                          nextCost !== null &&
                          mats >= nextCost.materialCost &&
                          gold >= nextCost.goldCost;
                        const canSeal =
                          nextCost !== null &&
                          promotionSeals >= nextCost.sealCost &&
                          gold >= nextCost.goldCost;
                        return (
                          <div
                            key={h.id}
                            className="p-3 rounded-lg bg-[#1F1711] flex flex-col justify-between gap-2"
                            style={{ border: `1.5px solid ${borderMeta.borderColor}` }}
                          >
                            <div
                              onClick={() => inspectHero(h.id)}
                              title={`${tpl.name} 상세정보 보기`}
                              className="flex items-center gap-2.5 cursor-pointer hover:bg-white/[0.03] rounded p-0.5 transition-colors"
                            >
                              <HeroPortrait
                                src={resolveHeroPortraitUrl(h, {
                                  inventory: save?.inventory,
                                  specialRegiments: save?.specialRegiments,
                                  fallbackUrl: tpl.portraitUrl,
                                })}
                                name={tpl.name}
                                element={tpl.element}
                                promotionTier={tier}
                                size="xs"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-[#F5EFE4]">
                                  <span>{tpl.name}</span>
                                  <span style={{ color: borderMeta.borderColor }}>
                                    {getPromotionLabel(tier)}
                                  </span>
                                </div>
                                <div className="text-[11px] font-mono-num text-[#B7A68E]">
                                  조각 <strong className="text-[#F5D689]">{mats}</strong> · 배율{' '}
                                  {Math.round(getPromotionStatMult(tier) * 100)}%
                                </div>
                              </div>
                            </div>
                            {nextCost ? (
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  disabled={!canMat}
                                  onClick={() => {
                                    onPromoteHero(h.id, false);
                                    setPackFeedback(
                                      `${tpl.name} ${getPromotionLabel(nextCost.nextTier)} 승급!`
                                    );
                                  }}
                                  className={`py-1 px-2 rounded text-[11px] font-bold whitespace-nowrap ${
                                    canMat
                                      ? 'bg-[#D4A853] hover:bg-[#E4BB6B] text-[#17110A] cursor-pointer'
                                      : 'bg-[#2A221B] text-[#6E6052] cursor-not-allowed'
                                  }`}
                                >
                                  조각 {nextCost.materialCost} · {nextCost.goldCost}은
                                </button>
                                <button
                                  type="button"
                                  disabled={!canSeal}
                                  onClick={() => {
                                    onPromoteHero(h.id, true);
                                    setPackFeedback(
                                      `${tpl.name} ${getPromotionLabel(nextCost.nextTier)} 승급!`
                                    );
                                  }}
                                  className={`py-1 px-2 rounded text-[11px] font-bold whitespace-nowrap ${
                                    canSeal
                                      ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                                      : 'bg-[#2A221B] text-[#6E6052] cursor-not-allowed'
                                  }`}
                                >
                                  인장 {nextCost.sealCost} · {nextCost.goldCost}은
                                </button>
                              </div>
                            ) : (
                              <div className="text-[11px] font-bold" style={{ color: borderMeta.borderColor }}>
                                {tier >= 5 ? '천명(EX) 최고 달성' : 'S등급 최고 달성'}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  <div
                    className={`grid ${
                      compact ? 'grid-cols-2 gap-2.5' : 'grid-cols-1 @sm:grid-cols-2 gap-3'
                    }`}
                  >
                    <div className="p-4 rounded-lg bg-[#1F1711] border border-[#6E563E] space-y-2">
                      <div className="text-sm font-extrabold text-[#F5D689]">등용패 1장 교환</div>
                      <p className="text-xs text-[#CBB89A]">
                        은화 250을 소모해 명장 모집용 등용패 1장을 획득합니다.
                      </p>
                      <button
                        type="button"
                        disabled={gold < 250 || !onBuyRecruitTicket}
                        onClick={() => onBuyRecruitTicket && setPackFeedback(onBuyRecruitTicket(1))}
                        className={`w-full py-2 rounded text-xs font-extrabold ${
                          gold >= 250 && onBuyRecruitTicket
                            ? 'bg-[#D4A853] hover:bg-[#E4BB6B] text-[#17110A] cursor-pointer'
                            : 'bg-[#2A221B] text-[#6E6052] cursor-not-allowed'
                        }`}
                      >
                        은화 250 교환
                      </button>
                    </div>
                    <div className="p-4 rounded-lg bg-[#1F1711] border border-[#E5BC66] space-y-2">
                      <div className="text-sm font-extrabold text-[#F7D27A]">등용패 5장 꾸러미</div>
                      <p className="text-xs text-[#CBB89A]">
                        은화 1,150으로 등용패 5장을 할인 교환합니다.
                      </p>
                      <button
                        type="button"
                        disabled={gold < 1150 || !onBuyRecruitTicket}
                        onClick={() => onBuyRecruitTicket && setPackFeedback(onBuyRecruitTicket(5))}
                        className={`w-full py-2 rounded text-xs font-extrabold ${
                          gold >= 1150 && onBuyRecruitTicket
                            ? 'bg-[#E5BC66] hover:brightness-110 text-[#17110A] cursor-pointer'
                            : 'bg-[#2A221B] text-[#6E6052] cursor-not-allowed'
                        }`}
                      >
                        은화 1,150 교환
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* === Featured Hero Detail / Help Modal === */}
        {(dockOverlay === 'DETAIL' || dockOverlay === 'HELP') && (
          <div
            className={`fixed inset-0 z-[65] bg-black/84 flex items-center justify-center ${
              compact ? 'p-1.5' : 'p-3'
            }`}
            onClick={() => setDockOverlay(null)}
          >
            <div
              className="w-full max-w-lg max-h-[94%] flex flex-col rounded-lg border-2 border-[#8B6B43] bg-[#2B2018] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-2 border-b border-[#6C543D] bg-[#3E2F24] shrink-0">
                <h3 className="text-sm font-extrabold text-[#EFE5D1]">
                  {dockOverlay === 'HELP'
                    ? '명장 모집 확률 및 승급 안내'
                    : `${HERO_TEMPLATES[banner.featuredHeroId].name} · 상세 정보`}
                </h3>
                <button
                  type="button"
                  onClick={() => setDockOverlay(null)}
                  className="p-1 text-[#E5C996] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3.5 @sm:p-4 space-y-3 text-xs text-[#DFD0B7]">
                {dockOverlay === 'HELP' ? (
                  <>
                    <div className="p-3 rounded bg-[#1E1610] border border-[#544130] space-y-1.5">
                      <div className="font-extrabold text-[#F5D689]">등급 및 뽑기 확률</div>
                      <div>· 명장 (공손찬·장량·곽가·소연화·여준, 각 픽업 배너 70% 집중): 2.50% (명장 픽업) / 1.50% (상시)</div>
                      <div>· 천명(EX) 영웅 (EX 풀): 3.50% (픽업) / 4.00% (상시)</div>
                      <div>· 일반 정예 장수 (S/A 풀): 30.32% (픽업) / 30.50% (상시) · 편장 (B 풀): 63.68%</div>
                      <div>· 5회 모집마다 최소 정예 장수 1명 보장, 60회 모집 시 명장 확정!</div>
                      <div>· 패키지 탭의 [명장 전용 패키지]에서는 설정된 5인 명장만 확정 영입·조각 각성할 수 있습니다.</div>
                    </div>
                    <div className="p-3 rounded bg-[#1E1610] border border-[#544130] space-y-1.5">
                      <div className="font-extrabold text-[#5FD397]">D → C → B → A → S → 천명(EX) 승급 규칙</div>
                      <div>· 모든 장수는 처음 모집 시 D등급으로 합류합니다.</div>
                      <div>· 일반 장수는 S등급까지, 천명(EX) 영웅은 S등급 이후 천명(EX)까지 추가 승급이 개방됩니다.</div>
                      <div>· 명장은 금색 테두리로 구분되며 명장각에서 성급을 승급합니다.</div>
                    </div>
                  </>
                ) : (
                  (() => {
                    const fTpl = HERO_TEMPLATES[banner.featuredHeroId];
                    const sig = SKILLS[fTpl.signatureSkillId];
                    const cls = TROOP_CLASSES[fTpl.defaultClass];
                    return (
                      <>
                        <div className="flex items-center gap-3">
                          <HeroPortrait
                            src={roster[fTpl.id]
                              ? resolveHeroPortraitUrl(roster[fTpl.id], {
                                  inventory: save?.inventory,
                                  specialRegiments: save?.specialRegiments,
                                  fallbackUrl: fTpl.portraitUrl,
                                })
                              : fTpl.portraitUrl}
                            name={fTpl.name}
                            element={fTpl.element}
                            isMaster={isMasterEligibleHero(fTpl.id)}
                            size="lg"
                            onClick={() => inspectHero(fTpl.id)}
                            title={`${fTpl.name} 전체 도감 상세보기`}
                          />
                          <div className="space-y-1">
                            <div className="text-base font-black text-[#F7D27A]">
                              {fTpl.name} ({fTpl.courtesyName})
                            </div>
                            <div className="text-xs text-[#CBB89A]">
                              {fTpl.title} · {cls.name}
                            </div>
                            <div className="text-xs text-[#6EE098]">
                              필살기: {sig?.name}
                            </div>
                          </div>
                        </div>
                        <p className="leading-relaxed text-[#DFD0B7]">{fTpl.bio}</p>
                        <div className="p-2.5 rounded bg-[#1E1610] border border-[#544130] text-[11px] text-[#F5D689]">
                          {isMasterEligibleHero(fTpl.id)
                            ? '※ 명장 등급 장수입니다. 영입 시 금색 테두리 및 명장각 · 명장 전용 증표 기능이 해금됩니다.'
                            : '※ 상시 모집에서는 모든 일반 장수와 설정된 명장을 확률적으로 영입할 수 있습니다.'}
                        </div>
                      </>
                    );
                  })()
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
