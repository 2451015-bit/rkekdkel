import React, { useState } from 'react';
import { X, UserPlus, Check, Sparkles, Star, Ticket, Coins, ArrowUpCircle, Medal } from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  ELEMENT_INFO,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  SKILLS,
  TROOP_CLASSES,
  TRAITS,
} from '../data/gameData';
import { Faction, HeroInstance, HeroPromotionTier } from '../types/game';
import {
  getNextPromotionCost,
  getPromotionLabel,
  getPromotionStatMult,
  isZhaoyunAwakened,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';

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
    desc: '강력한 도원결의 합동기와 치유·돌파 밸런스로 안정적인 초반 육성이 가능한 진영입니다.',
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
    desc: '화(火) 속성 광역 화공과 장거리 저격, 신출귀몰한 기동타격이 돋보이는 진영입니다.',
    heroes: ['zhouyu', 'sunshangxiang', 'zhaoyun'],
    accent: '#E05A47',
    sealBg: 'from-[#8D2522] to-[#541412]',
  },
];

export const StarterCampModal: React.FC<StarterModalProps> = ({ compact = false, onSelectStarter }) => {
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
        <div className={`border-b border-[#4A3826] ${compact ? 'pb-2 mb-2.5 flex items-baseline justify-between gap-2' : 'pb-4 mb-5'}`}>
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
          <p className={`${compact ? 'text-[10.5px]' : 'text-xs @xl:text-sm mt-1.5 max-w-2xl'} text-[#B7A68E] leading-snug`}>
            모든 아군은 <strong className="text-[#F5E6C8]">C등급부터 시작해 S★★</strong>까지 직접 육성합니다. 거병을 함께할 3인을 선택하세요.
          </p>
        </div>

        <div className={`grid grid-cols-3 ${compact ? 'gap-2' : 'gap-3 @xl:gap-5'}`}>
          {STARTER_CAMPS.map((camp) => (
            <div
              key={camp.id}
              className={`flex flex-col justify-between rounded-lg bg-[#16110D]/95 border border-[#4E3B28] hover:border-[#D4A853] transition-colors min-w-0 ${
                compact ? 'p-2' : 'p-3.5 @xl:p-5'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-1.5 mb-1">
                  <h3 className={`${compact ? 'text-xs' : 'text-base @xl:text-lg'} font-bold text-[#FAF0DC] truncate`}>
                    {camp.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded border border-[#E5BC66]/50 bg-gradient-to-b ${camp.sealBg} font-display font-black text-[#FFF3D6] ${
                      compact ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'
                    }`}
                  >
                    {camp.hanja}
                  </span>
                </div>
                <p
                  className={`${compact ? 'text-[10px] mb-1' : 'text-xs mb-2.5'} font-medium truncate`}
                  style={{ color: camp.accent }}
                >
                  {camp.subtitle}
                </p>
                <p
                  className={`${
                    compact ? 'text-[10px] leading-tight mb-1.5 line-clamp-2' : 'text-xs leading-relaxed mb-3.5'
                  } text-[#B7A68E]`}
                >
                  {camp.desc}
                </p>

                <div className={`border-t border-[#3B2D1F] ${compact ? 'pt-1.5 mb-2 space-y-1' : 'pt-3 mb-4 space-y-2'}`}>
                  {camp.heroes.map((hid) => {
                    const h = HERO_TEMPLATES[hid];
                    const elem = ELEMENT_INFO[h.element];
                    const cls = TROOP_CLASSES[h.defaultClass];
                    return (
                      <div key={hid} className={`flex items-center ${compact ? 'gap-1.5' : 'gap-2.5'}`}>
                        <HeroPortrait
                          src={h.portraitUrl}
                          name={h.name}
                          element={h.element}
                          promotionTier={0}
                          size="xs"
                          className={compact ? '!w-6 !h-6' : ''}
                        />
                        <div className="min-w-0 flex-1">
                          <div className={`${compact ? 'text-[11px]' : 'text-xs @xl:text-sm'} font-semibold text-[#F5ECD9] flex items-center gap-1 truncate`}>
                            <span className="truncate">{h.name}</span>
                            {!compact && <span className="text-[10.5px] font-mono-num text-[#B7A68E] shrink-0">C등급</span>}
                          </div>
                          <div className={`${compact ? 'text-[9.5px]' : 'text-[11px]'} text-[#A89780] flex items-center gap-1 truncate`}>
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
                  compact ? 'py-1.5 px-2 text-[11px]' : 'py-2.5 px-3 text-xs @xl:text-sm'
                }`}
              >
                {compact ? '출사표 올리기' : '이 진영으로 거병 (C등급)'}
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
  materialGain: number;
  baseGrade: 'B' | 'A' | 'S';
}

interface RecruitModalProps {
  roster: Record<string, HeroInstance>;
  gold: number;
  fame: number;
  recruitTickets: number;
  promotionSeals: number;
  heroMaterials: Record<string, number>;
  compact?: boolean;
  onRecruit: (heroId: string, useInstantGold?: boolean) => void;
  onGachaPull: (count: 1 | 10, currency: 'GOLD' | 'TICKET') => GachaPullResult[];
  onPromoteHero: (heroId: string, useSeals?: boolean) => void;
  onClose: () => void;
}

const TIER_COLORS: Record<HeroPromotionTier, string> = {
  0: '#9EA4B0',
  1: '#63B3ED',
  2: '#A78BFA',
  3: '#D4A853',
  4: '#F5B041',
  5: '#FF6B4A',
};

export const RecruitModal: React.FC<RecruitModalProps> = ({
  roster,
  gold,
  fame,
  recruitTickets,
  promotionSeals,
  heroMaterials,
  compact = false,
  onRecruit,
  onGachaPull,
  onPromoteHero,
  onClose,
}) => {
  const [modalTab, setModalTab] = useState<'GACHA' | 'ROSTER'>('GACHA');
  const [factionFilter, setFactionFilter] = useState<Faction | 'ALL'>('ALL');
  const [pullResults, setPullResults] = useState<GachaPullResult[]>([]);

  const allHeroes = Object.values(HERO_TEMPLATES);
  const filteredHeroes = allHeroes.filter(
    (h) => factionFilter === 'ALL' || h.faction === factionFilter
  );

  const recruitedCount = Object.keys(roster).length;

  const factionLabels: Record<Faction | 'ALL', string> = {
    ALL: `천하 전체 (${allHeroes.length}명)`,
    SHU: '촉한(蜀)',
    WEI: '조위(魏)',
    WU: '손오(吳)',
    WARLORD: '군웅(群)',
  };

  const triggerPull = (count: 1 | 10, currency: 'GOLD' | 'TICKET') => {
    const res = onGachaPull(count, currency);
    if (res.length > 0) {
      setPullResults(res);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 ${compact ? 'p-1.5' : 'p-2 @xl:p-4'}`}>
      <div className="w-full max-w-5xl max-h-[94%] flex flex-col rounded-xl bg-[#19140F] border-2 border-[#7A5E39] shadow-2xl overflow-hidden">
        {/* Header */}
        <div
          className={`shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3826] bg-gradient-to-r from-[#241A12] via-[#302216] to-[#241A12] ${
            compact ? 'px-3 py-2' : 'px-3 @xl:px-6 py-2.5 @xl:py-4'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className={`${compact ? 'text-sm' : 'text-base @xl:text-xl'} font-bold text-[#F3EFE8] truncate`}>
                천하 명장 등용소 · 승급관
              </h2>
              <span className="text-xs font-mono-num text-[#4CA97E] shrink-0">
                등용 {recruitedCount}/{allHeroes.length}명
              </span>
            </div>
            <div className={`${compact ? 'text-[10.5px]' : 'text-[11px] @xl:text-xs'} text-[#9EA4B0] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-num`}>
              <span>
                은화 <strong className="text-[#D4A853]">{gold.toLocaleString()}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                등용패 <strong className="text-[#4F94D4]">{recruitTickets}장</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Medal className="w-3 h-3 @xl:w-3.5 @xl:h-3.5 text-[#F5B041]" />
                인장 <strong className="text-[#F5B041]">{promotionSeals}개</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                위명 <strong className="text-[#4CA97E]">{fame.toLocaleString()}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 @xl:gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-lg">
              <button
                onClick={() => setModalTab('GACHA')}
                className={`px-2.5 @xl:px-3 py-1 @xl:py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  modalTab === 'GACHA'
                    ? 'bg-[#D4A853] text-[#111317]'
                    : 'text-[#9EA4B0] hover:text-[#EAE6DF]'
                }`}
              >
                명장 뽑기
              </button>
              <button
                onClick={() => setModalTab('ROSTER')}
                className={`px-2.5 @xl:px-3 py-1 @xl:py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  modalTab === 'ROSTER'
                    ? 'bg-[#282F3B] text-[#F3EFE8]'
                    : 'text-[#9EA4B0] hover:text-[#EAE6DF]'
                }`}
              >
                승급 · 직영입
              </button>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 @xl:p-2 rounded-lg text-[#9EA4B0] hover:text-white hover:bg-[#232832] transition-colors cursor-pointer"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className={`flex-1 min-h-0 ${compact ? 'p-2.5 space-y-3' : 'p-3 @xl:p-6 space-y-4 @xl:space-y-6'} overflow-y-auto overscroll-contain`}>
          {modalTab === 'GACHA' && (
            <div className={compact ? 'space-y-3' : 'space-y-4 @xl:space-y-6'}>
              {/* Gacha Banner & Rules */}
              <div className={`rounded-xl bg-[#1C2026] border border-[#2C333F] ${compact ? 'p-2.5 space-y-2' : 'p-3.5 @xl:p-5 space-y-3'}`}>
                <div className="flex flex-col @2xl:flex-row @2xl:items-center justify-between gap-2.5">
                  <div className="space-y-1">
                    <div className="text-[11px] @xl:text-xs font-semibold text-[#D4A853]">
                      전 아군 영웅 C등급 시작 · 성장 돌파 (C → B → A → S → S★ → S★★)
                    </div>
                    <h3 className={`${compact ? 'text-sm' : 'text-sm @xl:text-lg'} font-bold text-[#F3EFE8]`}>영웅 모집 및 승급 재화 획득</h3>
                    <p className="text-[11px] @xl:text-xs text-[#9EA4B0] leading-relaxed max-w-2xl">
                      중복 획득 시 <strong className="text-[#D4A853]">동일 재료(+1) + 공훈인장(+1)</strong>을 얻으며,
                      최대 <strong className="text-[#FF6B4A]">S★★(1.55배)</strong>까지 성장시킬 수 있습니다.
                    </p>
                  </div>
                  <div className={`${compact ? 'px-2.5 py-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px]' : 'px-3 py-2 space-y-0.5 text-[11px] @xl:text-xs'} font-mono-num bg-[#14171D] border border-[#272D38] rounded-lg shrink-0`}>
                    <div className="text-[#EAE6DF] font-semibold">잠재군 출현율</div>
                    <div className="text-[#D4A853]">전설(S): 18%</div>
                    <div className="text-[#4F94D4]">명장(A): 42%</div>
                    <div className="text-[#9EA4B0]">정예(B): 40%</div>
                  </div>
                </div>

                {/* Pull Action Buttons */}
                <div className="grid grid-cols-2 @xl:grid-cols-4 gap-2 @xl:gap-3 pt-2 border-t border-[#2A303B]">
                  <button
                    disabled={recruitTickets < 1}
                    onClick={() => triggerPull(1, 'TICKET')}
                    className={`flex flex-col items-center justify-center gap-0.5 ${compact ? 'py-2 px-2.5' : 'py-3 px-4'} rounded-lg border text-xs font-semibold transition-colors ${
                      recruitTickets >= 1
                        ? 'bg-[#1A2433] border-[#4F94D4] hover:bg-[#223045] text-[#F3EFE8] cursor-pointer'
                        : 'bg-[#16191E] border-[#252A34] text-[#5C6473] cursor-not-allowed'
                    }`}
                  >
                    <span className={`inline-flex items-center gap-1.5 ${compact ? 'text-xs' : 'text-sm'} font-bold text-[#4F94D4]`}>
                      <Ticket className="w-4 h-4" />
                      1회 뽑기
                    </span>
                    <span className="font-mono-num text-[11px]">등용패 1장 ({recruitTickets})</span>
                  </button>

                  <button
                    disabled={recruitTickets < 10}
                    onClick={() => triggerPull(10, 'TICKET')}
                    className={`flex flex-col items-center justify-center gap-0.5 ${compact ? 'py-2 px-2.5' : 'py-3 px-4'} rounded-lg border text-xs font-semibold transition-colors ${
                      recruitTickets >= 10
                        ? 'bg-[#212D40] border-[#4F94D4] hover:bg-[#293850] text-[#F3EFE8] cursor-pointer'
                        : 'bg-[#16191E] border-[#252A34] text-[#5C6473] cursor-not-allowed'
                    }`}
                  >
                    <span className={`inline-flex items-center gap-1.5 ${compact ? 'text-xs' : 'text-sm'} font-bold text-[#68A8E8]`}>
                      <Ticket className="w-4 h-4" />
                      10연차 뽑기
                    </span>
                    <span className="font-mono-num text-[11px]">등용패 10장 (확률 보정)</span>
                  </button>

                  <button
                    disabled={gold < 250}
                    onClick={() => triggerPull(1, 'GOLD')}
                    className={`flex flex-col items-center justify-center gap-0.5 ${compact ? 'py-2 px-2.5' : 'py-3 px-4'} rounded-lg border text-xs font-semibold transition-colors ${
                      gold >= 250
                        ? 'bg-[#282115] border-[#D4A853] hover:bg-[#362C1B] text-[#F5E6C8] cursor-pointer'
                        : 'bg-[#16191E] border-[#252A34] text-[#5C6473] cursor-not-allowed'
                    }`}
                  >
                    <span className={`inline-flex items-center gap-1.5 ${compact ? 'text-xs' : 'text-sm'} font-bold text-[#D4A853]`}>
                      <Coins className="w-4 h-4" />
                      은화 1회 뽑기
                    </span>
                    <span className="font-mono-num text-[11px]">은화 250</span>
                  </button>

                  <button
                    disabled={gold < 2250}
                    onClick={() => triggerPull(10, 'GOLD')}
                    className={`flex flex-col items-center justify-center gap-0.5 ${compact ? 'py-2 px-2.5' : 'py-3 px-4'} rounded-lg border text-xs font-semibold transition-colors ${
                      gold >= 2250
                        ? 'bg-[#D4A853] border-[#E1B764] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                        : 'bg-[#16191E] border-[#252A34] text-[#5C6473] cursor-not-allowed'
                    }`}
                  >
                    <span className={`inline-flex items-center gap-1.5 ${compact ? 'text-xs' : 'text-sm'} font-bold`}>
                      <Sparkles className="w-4 h-4" />
                      은화 10연차 (10% 할인)
                    </span>
                    <span className="font-mono-num text-[11px]">은화 2,250 · 명장 확정</span>
                  </button>
                </div>
              </div>

              {/* Latest Pull Result Display */}
              {pullResults.length > 0 && (
                <div className={`rounded-xl bg-[#181C24] border border-[#D4A853]/50 ${compact ? 'p-3 space-y-2.5' : 'p-5 space-y-3.5'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#D4A853]">최근 등용 결과 ({pullResults.length}회)</h4>
                    <span className="text-[11px] @xl:text-xs text-[#9EA4B0]">
                      신규 장수는 C등급부터 승급관·장수 육성 탭에서 성장합니다
                    </span>
                  </div>
                  <div className="grid grid-cols-2 @sm:grid-cols-3 @2xl:grid-cols-5 gap-2">
                    {pullResults.map((res, idx) => {
                      const tpl = HERO_TEMPLATES[res.heroId];
                      const currentTier = roster[res.heroId]?.promotionTier ?? 0;
                      return (
                        <div
                          key={`${res.heroId}_${idx}`}
                          className={`${compact ? 'p-2 gap-1.5' : 'p-3 gap-2'} rounded-lg border flex flex-col items-center text-center ${
                            res.baseGrade === 'S'
                              ? 'bg-[#251E14] border-[#D4A853]'
                              : res.baseGrade === 'A'
                              ? 'bg-[#19222E] border-[#4F94D4]/70'
                              : 'bg-[#16191E] border-[#2C333F]'
                          }`}
                        >
                          <HeroPortrait
                            src={tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={currentTier}
                            awakened={isZhaoyunAwakened(roster[res.heroId])}
                            zhaoyunMasterGrade={roster[res.heroId]?.zhaoyunMasterGrade}
                            size="sm"
                          />
                          <div>
                            <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#F3EFE8]`}>{tpl.name}</div>
                            <div className="text-[11px] font-mono-num text-[#9EA4B0]">
                              {res.isNew ? 'C등급 합류' : `현재 ${getPromotionLabel(currentTier)}`}
                            </div>
                          </div>
                          {res.isNew ? (
                            <span className="text-[11px] font-bold text-[#4CA97E]">신규 합류! (C등급)</span>
                          ) : (
                            <span className="text-[11px] font-mono-num text-[#D4A853]">
                              재료 +{res.materialGain} · 인장 +1
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick Material & Seal Promotion Bar */}
              <div className={`rounded-xl bg-[#1C2026] border border-[#2A303B] ${compact ? 'p-2.5 space-y-2' : 'p-3.5 @xl:p-5 space-y-3'}`}>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs @xl:text-sm font-bold text-[#F3EFE8] truncate">
                    보유 영웅 승급 현황 (C → B → A → S → S★ → S★★)
                  </h4>
                  <button
                    onClick={() => setModalTab('ROSTER')}
                    className="text-xs text-[#D4A853] hover:underline cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    전체 명부 →
                  </button>
                </div>
                <div className="grid grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-3 gap-2">
                  {Object.values(roster).map((h) => {
                    const tpl = HERO_TEMPLATES[h.id];
                    const mats = heroMaterials[h.id] ?? 0;
                    const tier: HeroPromotionTier = h.promotionTier ?? 0;
                    const nextCost = getNextPromotionCost(tier);
                    const canMat =
                      nextCost !== null && mats >= nextCost.materialCost && gold >= nextCost.goldCost;
                    const canSeal =
                      nextCost !== null && promotionSeals >= nextCost.sealCost && gold >= nextCost.goldCost;

                    return (
                      <div
                        key={h.id}
                        className="flex flex-col justify-between gap-2 p-3 rounded-lg bg-[#16191E] border border-[#282E39]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <HeroPortrait
                            src={tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={tier}
                            awakened={isZhaoyunAwakened(h)}
                            zhaoyunMasterGrade={h.zhaoyunMasterGrade}
                            size="xs"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-[#F3EFE8] flex items-center gap-1.5">
                              <span>{tpl.name}</span>
                              <span className="font-mono-num" style={{ color: TIER_COLORS[tier] }}>
                                {getPromotionLabel(tier)}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono-num text-[#9EA4B0]">
                              재료 <strong className="text-[#D4A853]">{mats}</strong> · 인장{' '}
                              <strong className="text-[#F5B041]">{promotionSeals}</strong>
                            </div>
                          </div>
                        </div>
                        {nextCost ? (
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              disabled={!canMat}
                              onClick={() => onPromoteHero(h.id, false)}
                              className={`px-2 py-1 rounded text-[11px] font-semibold whitespace-nowrap ${
                                canMat
                                  ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                                  : 'bg-[#222730] text-[#666F7E] cursor-not-allowed'
                              }`}
                            >
                              {getPromotionLabel(nextCost.nextTier)} (재{nextCost.materialCost}·{nextCost.goldCost})
                            </button>
                            <button
                              disabled={!canSeal}
                              onClick={() => onPromoteHero(h.id, true)}
                              className={`px-2 py-1 rounded text-[11px] font-semibold whitespace-nowrap ${
                                canSeal
                                  ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                                  : 'bg-[#222730] text-[#666F7E] cursor-not-allowed'
                              }`}
                            >
                              인장{nextCost.sealCost}·{nextCost.goldCost}
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] font-bold text-[#FF6B4A]">최고 등급 S ★★ 달성</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {modalTab === 'ROSTER' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] @xl:text-xs text-[#9EA4B0]">
                  신규 영입 시 모두 C등급부터 시작합니다. 동일 재료 또는 공훈 인장으로 최대 S★★까지 승급할 수 있습니다.
                </p>
                <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-lg overflow-x-auto no-scrollbar max-w-full">
                  {(['ALL', 'SHU', 'WEI', 'WU', 'WARLORD'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFactionFilter(f)}
                      className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        factionFilter === f
                          ? 'bg-[#282F3B] text-[#F3EFE8]'
                          : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                      }`}
                    >
                      {factionLabels[f]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2.5 @xl:gap-4">
                {filteredHeroes.map((h) => {
                  const inst = roster[h.id];
                  const recruited = Boolean(inst);
                  const tier: HeroPromotionTier = inst ? inst.promotionTier ?? 0 : 0;
                  const mats = heroMaterials[h.id] ?? 0;
                  const nextCost = recruited ? getNextPromotionCost(tier) : null;
                  const canMat =
                    nextCost !== null && mats >= nextCost.materialCost && gold >= nextCost.goldCost;
                  const canSeal =
                    nextCost !== null && promotionSeals >= nextCost.sealCost && gold >= nextCost.goldCost;

                  const canAffordStandard = gold >= h.recruitCostGold && fame >= h.recruitRequiredFame;
                  const instantGoldCost = Math.round(h.recruitCostGold * 1.5);
                  const canAffordInstant = gold >= instantGoldCost;
                  const elem = ELEMENT_INFO[h.element];
                  const cls = TROOP_CLASSES[inst?.troopClass ?? h.defaultClass];
                  const sig = SKILLS[h.signatureSkillId];

                  const partnerNames = Object.entries(HISTORICAL_BONDS)
                    .filter(([k]) => k.split('::').includes(h.id))
                    .map(([k]) => {
                      const [a, b] = k.split('::');
                      return HERO_TEMPLATES[a === h.id ? b : a]?.name;
                    })
                    .filter(Boolean)
                    .slice(0, 4);

                  return (
                    <div
                      key={h.id}
                      className={`flex ${compact ? 'gap-2.5 p-2.5' : 'gap-4 p-4'} rounded-lg border transition-colors ${
                        recruited
                          ? 'bg-[#191D23] border-[#303846]'
                          : 'bg-[#1C2026] border-[#2C333F] hover:border-[#414B5C]'
                      }`}
                    >
                      <HeroPortrait
                        src={h.portraitUrl}
                        name={h.name}
                        element={h.element}
                        promotionTier={tier}
                        awakened={isZhaoyunAwakened(inst)}
                        zhaoyunMasterGrade={inst?.zhaoyunMasterGrade}
                        size={compact ? 'sm' : 'md'}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="truncate">
                            <span className={`${compact ? 'text-sm' : 'text-base'} font-bold text-[#F3EFE8]`}>{h.name}</span>
                            <span
                              className="ml-1.5 text-xs font-mono-num font-bold"
                              style={{ color: TIER_COLORS[tier] }}
                            >
                              {getPromotionLabel(tier)}
                            </span>
                            <span className="text-[11px] @xl:text-xs text-[#8E96A4] ml-1.5">{h.title}</span>
                          </div>
                        </div>

                        <div className="text-xs text-[#9EA4B0] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>
                            {cls.name} ({cls.recommendedRow === 'FRONT' ? '전열' : '후열'})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span style={{ color: elem.color }}>
                            {elem.name}({elem.hanja})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{h.innateTraits.map((t) => TRAITS[t]?.name).join(' / ')}</span>
                        </div>

                        <div className="text-[11px] text-[#C6CBD4] mt-1.5">
                          필살기: <span className="text-[#D4A853] font-medium">{sig.name}</span>
                          {partnerNames.length > 0 && (
                            <>
                              <span className="mx-1.5 text-[#5C6473]">·</span>
                              <span className="text-[#4CA97E]">인연: {partnerNames.join(', ')}</span>
                            </>
                          )}
                        </div>

                        <p className="text-xs text-[#9EA4B0] mt-1.5 line-clamp-2 leading-relaxed">{h.bio}</p>

                        <div className="mt-3 pt-2.5 border-t border-[#2A303B] flex flex-wrap items-center justify-between gap-2">
                          {recruited ? (
                            <>
                              <div className="text-xs font-mono-num">
                                <span className="inline-flex items-center gap-1 text-[#4CA97E] font-medium">
                                  <Check className="w-3.5 h-3.5" /> Lv.{inst.level}
                                </span>
                                <span className="mx-1.5 text-[#5C6473]">·</span>
                                <span className="text-[#9EA4B0]">
                                  배율 {Math.round(getPromotionStatMult(tier) * 100)}% · 재료{' '}
                                  <strong className="text-[#D4A853]">{mats}</strong>
                                </span>
                              </div>
                              {nextCost ? (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    disabled={!canMat}
                                    onClick={() => onPromoteHero(h.id, false)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                      canMat
                                        ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                                        : 'bg-[#262B34] text-[#6E7685] cursor-not-allowed'
                                    }`}
                                  >
                                    <ArrowUpCircle className="w-3 h-3" />
                                    {getPromotionLabel(nextCost.nextTier)} (재{nextCost.materialCost}·{nextCost.goldCost})
                                  </button>
                                  <button
                                    disabled={!canSeal}
                                    onClick={() => onPromoteHero(h.id, true)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                      canSeal
                                        ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                                        : 'bg-[#262B34] text-[#6E7685] cursor-not-allowed'
                                    }`}
                                  >
                                    <Medal className="w-3 h-3" />
                                    인장{nextCost.sealCost}·{nextCost.goldCost}
                                  </button>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B4A]">
                                  <Star className="w-3.5 h-3.5 fill-current" />
                                  최고 등급 S ★★
                                </span>
                              )}
                            </>
                          ) : (
                            <>
                              <div className="text-xs font-mono-num text-[#9EA4B0]">
                                은화{' '}
                                <span className={gold >= h.recruitCostGold ? 'text-[#D4A853]' : 'text-[#E05A47]'}>
                                  {h.recruitCostGold}
                                </span>
                                {' · '}
                                위명{' '}
                                <span className={fame >= h.recruitRequiredFame ? 'text-[#4CA97E]' : 'text-[#E05A47]'}>
                                  {h.recruitRequiredFame}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  disabled={!canAffordStandard}
                                  onClick={() => onRecruit(h.id, false)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                                    canAffordStandard
                                      ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                                      : 'bg-[#262B34] text-[#6E7685] cursor-not-allowed'
                                  }`}
                                >
                                  <UserPlus className="w-3.5 h-3.5" />
                                  등용 (C등급)
                                </button>
                                {!canAffordStandard && (
                                  <button
                                    disabled={!canAffordInstant}
                                    onClick={() => onRecruit(h.id, true)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                                      canAffordInstant
                                        ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                                        : 'bg-[#222730] text-[#5C6473] cursor-not-allowed'
                                    }`}
                                    title="위명 조건 없이 은화 1.5배로 즉시 영입"
                                  >
                                    <Sparkles className="w-3 h-3" />
                                    특채 ({instantGoldCost})
                                  </button>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

