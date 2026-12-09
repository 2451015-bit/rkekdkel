import React, { useMemo, useState } from 'react';
import { Swords, BookOpen, Wine, Handshake, Sparkles, Library, UserPlus, MessageCircle, Gift, ShieldCheck, RotateCcw } from 'lucide-react';
import {
  COMBO_SKILLS,
  ELEMENT_INFO,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  SUPPLY_ART,
  TROOP_CLASSES,
  makePairKey,
} from '../data/gameData';
import { BondState, GameSaveState, HeroInstance } from '../types/game';
import { getAffectionLevel, getHeroAffectionCap } from '../utils/combatMath';
import { SPARRING_SCENARIOS, runSparringAnalysis } from '../utils/progressionLogic';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

interface InteractionViewProps {
  roster: Record<string, HeroInstance>;
  bonds: Record<string, BondState>;
  gold: number;
  giftWine: number;
  day?: number;
  lastArenaRewardDay?: number;
  lastJointTrainingDay?: number;
  claimedAffectionRewardKeys?: string[];
  saveSnapshot?: GameSaveState;
  compact?: boolean;
  onPerformInteraction: (
    heroA: string,
    heroB: string,
    action: 'SPAR' | 'DEBATE' | 'BANQUET' | 'OATH'
  ) => string;
  onTalkOrGiftHero: (heroId: string, kind: 'TALK' | 'GIFT') => string;
  onClaimAffectionReward?: (heroId: string, milestone: 30 | 60 | 90) => string;
  onJointTraining?: (heroA: string, heroB: string) => string;
  onClaimSparringReward?: (scenarioTitle: string) => string;
  onOpenRecruit: () => void;
}

const BOND_LEVEL_NAMES: Record<number, { label: string; color: string }> = {
  0: { label: '서먹한 동료 (Lv.0)', color: '#9CA3AF' },
  1: { label: '신뢰의 전우 (Lv.1)', color: '#60A5FA' },
  2: { label: '생사지교 · 지음 (Lv.2)', color: '#4CA97E' },
  3: { label: '천하의 결의 (Lv.3)', color: '#F5B041' },
};

const CODEX_SQUAD_SYNERGIES = [
  {
    name: '도원삼결의',
    members: ['liubei', 'guanyu', 'zhangfei'],
    effect: '전 아군 최대병력 +8% · 물리 공격 +8% · 개전 기력 +6',
  },
  {
    name: '오호대장군의 기개',
    members: ['guanyu', 'zhangfei', 'zhaoyun', 'machao'],
    effect: '관우·장비·조운·마초 중 2인 이상 출정 시 전 아군 공격 +8% · 치명타 +5%',
  },
  {
    name: '위나라 패업군',
    members: ['caocao', 'simayi'],
    effect: '전 아군 책략 +10% · 방어 +8% · 개전 기력 +6',
  },
  {
    name: '강동 적벽 화공단',
    members: ['zhouyu', 'sunshangxiang'],
    effect: '전 아군 책략 +8% · 치명타 +6% · 개전 기력 +5',
  },
  {
    name: '봉의정 연환지계',
    members: ['lubu', 'diaochan', 'wangyun'],
    effect: '여포·초선과 왕윤/동탁 동시 출정 — 전 아군 공격 +8% · 치명 +5% · 기력 +8',
  },
  {
    name: '여포 가문의 평화',
    members: ['lubu', 'diaochan', 'lyujun', 'lyulin'],
    effect: '여포·초선·여준·여린 중 2인 이상 출정 — 전 아군 병력 +9% · 공/책 +8% · 방 +6% · 기력 +8',
  },
  {
    name: '와룡·강동의 사제지교',
    members: ['lyujun', 'zhugeliang', 'lyulin', 'sunquan'],
    effect: '여준·제갈량 또는 여린·손권 출정 — 전 아군 책략 +10% · 공 +6% · 방 +6% · 기력 +8',
  },
  {
    name: '유주 백마의종단',
    members: ['gongsunzan', 'zhaoyun'],
    effect: '공손찬·조운 동시 출정 — 전 아군 물리공격 +7% · 치명타 +7% · 개전 기력 +6',
  },
  {
    name: '명장의 혈통 · 부녀 동반출정',
    members: ['guanyu', 'guanyinping', 'zhangfei', 'zhangxingcai'],
    effect: '관우·관은병 또는 장비·장성채 동시 출정 — 전 아군 공 +6% · 방 +6% · 치명 +4%',
  },
  {
    name: '동오 제왕의 수호',
    members: ['sunquan', 'zhouyu', 'sunshangxiang'],
    effect: '손권과 주유/손상향 동시 출정 — 전 아군 공 +5% · 책 +8% · 기력 +6 · 치명 +4%',
  },
  {
    name: '위 오자양장 철기창진',
    members: ['zhangliao', 'zhanghe'],
    effect: '장료·장합 동시 출정 — 전 아군 물리공격 +8% · 방어 +6% · 치명 +6%',
  },
  {
    name: '삼국 정립의 패자들',
    members: ['liubei', 'caocao', 'sunquan'],
    effect: '유비·조조·손권 동시 출정 — 전 아군 병력 +10% · 공/책/방 +7% · 기력 +10',
  },
  {
    name: '강동 이교 연대',
    members: ['daqiao', 'xiaoqiao'],
    effect: '대교·소교 동시 출정 — 전 아군 책략 +8% · 병력 +6% · 기력 +6 · 치명 +4%',
  },
  {
    name: '와룡·월영 금슬기관',
    members: ['zhugeliang', 'huangyueying'],
    effect: '제갈량·황월영 부부 출정 — 전 아군 책략 +10% · 방어 +6% · 개전 기력 +8',
  },
  {
    name: '위진 쌍규의 혜안',
    members: ['zhenji', 'wangyuanji'],
    effect: '견희·왕원희 동시 출정 — 전 아군 책략 +8% · 공 +5% · 치명 +5%',
  },
  {
    name: '비장 가문의 천하무쌍',
    members: ['lvlingqi', 'lubu', 'diaochan', 'lyujun'],
    effect: '여령기와 여포/초선/여준 동시 출정 — 전 아군 공 +8% · 치명 +6% · 기력 +6',
  },
  {
    name: '잠적의 모녀 명궁',
    members: ['sunshangxiang', 'liuxue'],
    effect: '손상향·유설 동시 출정 — 전 아군 물리공격 +8% · 치명타 +7% · 개전 기력 +8',
  },
  {
    name: '비사의 일등공신 · 숨겨진 연분',
    members: ['liuxue', 'lyujun', 'liubei'],
    effect: '유설과 여준/유비 중 2인 이상 동시 출정 — 전 아군 병력 +8% · 공 +8% · 방 +6% · 기력 +8',
  },
];

export const InteractionView: React.FC<InteractionViewProps> = ({
  roster,
  bonds,
  gold,
  giftWine,
  day = 1,
  lastArenaRewardDay = 0,
  lastJointTrainingDay = 0,
  claimedAffectionRewardKeys = [],
  saveSnapshot,
  compact = false,
  onPerformInteraction,
  onTalkOrGiftHero,
  onClaimAffectionReward,
  onJointTraining,
  onClaimSparringReward,
  onOpenRecruit,
}) => {
  const recruitedIds = useMemo(() => Object.keys(roster), [roster]);
  const [subTab, setSubTab] = useState<'CAMP' | 'CODEX' | 'ARENA'>('CAMP');
  const [codexHeroFilter, setCodexHeroFilter] = useState<string>('ALL');
  const [codexCatFilter, setCodexCatFilter] = useState<'ALL' | 'OATH_TRUST' | 'RIVAL' | 'COMBO'>('ALL');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(SPARRING_SCENARIOS[0].id);
  const [sparringSeed, setSparringSeed] = useState<number>(1);
  const [arenaFeedback, setArenaFeedback] = useState<string | null>(null);

  const [heroA, setHeroA] = useState<string>(recruitedIds[0] ?? '');
  const [heroB, setHeroB] = useState<string>(recruitedIds[1] ?? recruitedIds[0] ?? '');
  const [lastDialogue, setLastDialogue] = useState<string | null>(null);

  const validA = roster[heroA] ? heroA : recruitedIds[0];
  const validB =
    roster[heroB] && heroB !== validA
      ? heroB
      : recruitedIds.find((id) => id !== validA) ?? validA;

  const tplA = validA ? HERO_TEMPLATES[validA] : null;
  const tplB = validB ? HERO_TEMPLATES[validB] : null;

  const bond = validA && validB && validA !== validB ? bonds[makePairKey(validA, validB)] : undefined;
  const combo = COMBO_SKILLS.find(
    (c) =>
      (c.heroPair[0] === validA && c.heroPair[1] === validB) ||
      (c.heroPair[1] === validA && c.heroPair[0] === validB)
  );

  const codexEntries = useMemo(() => {
    return Object.entries(HISTORICAL_BONDS)
      .map(([pairKey, meta]) => {
        const [idA, idB] = pairKey.split('::');
        const live = bonds[pairKey];
        const linkedCombo = COMBO_SKILLS.find(
          (c) =>
            (c.heroPair[0] === idA && c.heroPair[1] === idB) ||
            (c.heroPair[1] === idA && c.heroPair[0] === idB)
        );
        const recruitedA = Boolean(roster[idA]);
        const recruitedB = Boolean(roster[idB]);
        return {
          pairKey,
          idA,
          idB,
          meta,
          live,
          linkedCombo,
          recruitedBoth: recruitedA && recruitedB,
          recruitedA,
          recruitedB,
        };
      })
      .filter((entry) => {
        if (codexHeroFilter !== 'ALL' && entry.idA !== codexHeroFilter && entry.idB !== codexHeroFilter) {
          return false;
        }
        if (codexCatFilter === 'RIVAL' && !entry.meta.isRival) return false;
        if (codexCatFilter === 'OATH_TRUST' && entry.meta.category !== 'OATH' && entry.meta.category !== 'TRUST') {
          return false;
        }
        if (codexCatFilter === 'COMBO' && !entry.linkedCombo) return false;
        return true;
      });
  }, [bonds, roster, codexHeroFilter, codexCatFilter]);

  const discoveredCount = Object.entries(HISTORICAL_BONDS).filter(([pairKey]) => {
    const [a, b] = pairKey.split('::');
    return Boolean(roster[a] && roster[b]);
  }).length;

  const handleAction = (action: 'SPAR' | 'DEBATE' | 'BANQUET' | 'OATH') => {
    if (!validA || !validB || validA === validB) return;
    const msg = onPerformInteraction(validA, validB, action);
    setLastDialogue(msg);
  };

  const bondTier = bond ? BOND_LEVEL_NAMES[bond.level] : BOND_LEVEL_NAMES[0];
  const affinityPct = bond ? Math.min(100, Math.round((bond.affinity / 300) * 100)) : 0;

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4 @3xl:space-y-5'}>
      {/* War-Camp Brass & Mahogany Header */}
      <div
        className={`flex flex-col @xl:flex-row @xl:items-center justify-between gap-2.5 rounded-xl bg-gradient-to-r from-[#261C14] via-[#1F1711] to-[#261C14] border-2 border-[#7E613B] ${
          compact ? 'p-2.5' : 'p-3 @2xl:p-4'
        } shadow-lg`}
      >
        <div className="flex items-center gap-1.5 p-1 bg-[#140F0B] border border-[#4B392A] rounded-lg w-fit max-w-full overflow-x-auto no-scrollbar">
          <button
            onClick={() => setSubTab('CAMP')}
            className={`inline-flex items-center gap-1.5 ${
              compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
            } rounded font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'CAMP'
                ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] shadow'
                : 'text-[#CBBAA0] hover:text-[#FFF3D6]'
            }`}
          >
            <Handshake className="w-3.5 h-3.5" />
            연무 · 주연 교류전
          </button>
          <button
            onClick={() => setSubTab('CODEX')}
            className={`inline-flex items-center gap-1.5 ${
              compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
            } rounded font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'CODEX'
                ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] shadow'
                : 'text-[#CBBAA0] hover:text-[#FFF3D6]'
            }`}
          >
            <Library className="w-3.5 h-3.5" />
            인연·합동기 도감 ({discoveredCount}/{Object.keys(HISTORICAL_BONDS).length})
          </button>
          <button
            data-testid="interaction-tab-arena"
            onClick={() => setSubTab('ARENA')}
            className={`inline-flex items-center gap-1.5 ${
              compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
            } rounded font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'ARENA'
                ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] shadow'
                : 'text-[#CBBAA0] hover:text-[#FFF3D6]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            전술 연무장 · 모의 대련
          </button>
        </div>

        <div className={`flex flex-wrap items-center ${compact ? 'gap-2 text-[11px]' : 'gap-4 text-xs'} font-mono-num text-[#DFD1BC]`}>
          <span className="px-2.5 py-1 rounded bg-[#16100C] border border-[#5B4532]">
            보유 두강주 <strong className="text-[#F5D689]">{giftWine}병</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-[#16100C] border border-[#5B4532]">
            모집 영웅{' '}
            <strong className="text-[#65D16E]">
              {recruitedIds.length}/{Object.keys(HERO_TEMPLATES).length}명
            </strong>
          </span>
        </div>
      </div>

      {subTab === 'CAMP' && (
        <>
          {recruitedIds.length < 2 || !tplA || !tplB ? (
            <div className="rounded-xl bg-[#221912] border-2 border-[#6E5333] p-8 text-center">
              <p className="text-sm text-[#DFD1BC]">장수 간 교류를 진행하려면 최소 2명의 영웅이 필요합니다.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 @xl:grid-cols-12 gap-3 @2xl:gap-5 items-start">
              {/* Left: Dual-Commander Roster Selector */}
              <div
                className={`@xl:col-span-5 rounded-xl bg-gradient-to-b from-[#251C14] to-[#1A130D] border-2 border-[#7A5E39] ${
                  compact ? 'p-2.5 space-y-2.5' : 'p-3 @2xl:p-4 space-y-3'
                } shadow-lg`}
              >
                <div className="border-b border-[#4E3B29] pb-2">
                  <h2 className="text-sm @2xl:text-base font-bold text-[#F7E6C4] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#E5BC66]" />
                    장수 대면 편성
                  </h2>
                  <p className="text-[11px] text-[#C2B097] mt-0.5">
                    주인공 장수와 상대 장수를 선택해 대련·병법 토론·주연·결의를 거행하세요.
                  </p>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-[#F5D689] mb-1.5 tracking-wide">
                    주(主) 장수 선택
                  </div>
                  <div className={`grid grid-cols-2 gap-1.5 ${compact ? 'max-h-[160px]' : 'max-h-[210px]'} overflow-y-auto pr-1`}>
                    {recruitedIds.map((id) => {
                      const t = HERO_TEMPLATES[id];
                      const cap = getHeroAffectionCap(id);
                      const aff = Math.min(cap, roster[id].affection ?? 0);
                      const selected = id === validA;
                      return (
                        <button
                          key={id}
                          onClick={() => {
                            setHeroA(id);
                            if (id === validB) {
                              const alt = recruitedIds.find((x) => x !== id);
                              if (alt) setHeroB(alt);
                            }
                            setLastDialogue(null);
                          }}
                          className={`flex items-center gap-2 ${compact ? 'p-1.5' : 'p-2'} rounded border text-left transition-all cursor-pointer ${
                            selected
                              ? 'bg-gradient-to-r from-[#3D2D1B] to-[#2B1F14] border-[#F2CE74] ring-1 ring-[#F2CE74]/40'
                              : 'bg-[#17110C] border-[#443325] hover:border-[#8F7043]'
                          }`}
                        >
                          <HeroPortrait
                            src={t.portraitUrl}
                            name={t.name}
                            element={t.element}
                            promotionTier={roster[id]?.promotionTier ?? 0}
                            gongsunMasterRank={roster[id]?.gongsunMasterRank}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#FFF3D6] truncate">{t.name}</div>
                            <div className="text-[10px] font-mono-num text-[#C5B49C] truncate">
                              Lv.{roster[id].level} · 호감 {aff}/{cap}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-[#4E3B29] pt-2.5">
                  <div className="text-[11px] font-bold text-[#75D488] mb-1.5 tracking-wide">
                    객(客) 상대 장수
                  </div>
                  <div className={`grid grid-cols-2 gap-1.5 ${compact ? 'max-h-[160px]' : 'max-h-[210px]'} overflow-y-auto pr-1`}>
                    {recruitedIds
                      .filter((id) => id !== validA)
                      .map((id) => {
                        const t = HERO_TEMPLATES[id];
                        const selected = id === validB;
                        const b = bonds[makePairKey(validA, id)];
                        const cap = getHeroAffectionCap(id);
                        const aff = Math.min(cap, roster[id].affection ?? 0);
                        return (
                          <button
                            key={id}
                            onClick={() => {
                              setHeroB(id);
                              setLastDialogue(null);
                            }}
                            className={`flex items-center gap-2 ${compact ? 'p-1.5' : 'p-2'} rounded border text-left transition-all cursor-pointer ${
                              selected
                                ? 'bg-gradient-to-r from-[#1D3226] to-[#16221B] border-[#65D16E] ring-1 ring-[#65D16E]/40'
                                : 'bg-[#17110C] border-[#443325] hover:border-[#65D16E]/60'
                            }`}
                          >
                            <HeroPortrait
                              src={t.portraitUrl}
                              name={t.name}
                              element={t.element}
                              promotionTier={roster[id]?.promotionTier ?? 0}
                              gongsunMasterRank={roster[id]?.gongsunMasterRank}
                              size="xs"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#FFF3D6] truncate">{t.name}</div>
                              <div className="text-[10px] font-mono-num text-[#C5B49C] truncate">
                                인연 Lv.{b?.level ?? 0} · 호감 {aff}/{cap}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>

              {/* Right: Game-Styled Three Kingdoms Encounter Arena & Banquet Stage */}
              <div
                className={`@xl:col-span-7 rounded-xl bg-gradient-to-b from-[#2A1F16] via-[#201710] to-[#17110B] border-2 border-[#8F7043] ${
                  compact ? 'p-2.5 space-y-3' : 'p-3 @2xl:p-5 space-y-4'
                } shadow-2xl`}
              >
                {/* Opposing Hero Duel / Banquet Banner + Central Bond Seal */}
                <div
                  className={`relative rounded-lg border border-[#A6844E]/80 bg-gradient-to-r from-[#332216]/90 via-[#1B140E]/95 to-[#1A2A22]/90 ${
                    compact ? 'p-2.5 gap-2.5' : 'p-3 @2xl:p-4 gap-3'
                  } flex flex-col @sm:flex-row items-center justify-between`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-0.5 rounded-lg border-2 border-[#D4A853] bg-[#16100B] shadow-md shrink-0">
                      <HeroPortrait
                        src={tplA.portraitUrl}
                        name={tplA.name}
                        element={tplA.element}
                        promotionTier={roster[validA].promotionTier ?? 0}
                        gongsunMasterRank={roster[validA]?.gongsunMasterRank}
                        size={compact ? 'sm' : 'md'}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-[#E5BC66] tracking-wider">주(主) 무장</div>
                      <div className={`${compact ? 'text-sm' : 'text-base @2xl:text-lg'} font-black text-[#FFF3D6] truncate`}>
                        {tplA.name}
                      </div>
                      <div className="text-[11px] @xl:text-xs text-[#DFD1BC] truncate">
                        {TROOP_CLASSES[roster[validA].troopClass].name} ·{' '}
                        <span style={{ color: ELEMENT_INFO[tplA.element].color }}>
                          {ELEMENT_INFO[tplA.element].name}({ELEMENT_INFO[tplA.element].hanja})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Central Oath Medallion Seal */}
                  <div className={`${compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2'} rounded-lg border border-[#D4A853]/70 bg-[#140F0A]/90 text-center shrink-0 shadow-inner`}>
                    <div className="text-[11px] font-bold tracking-wider" style={{ color: bondTier.color }}>
                      {bond?.title ?? '진영 동료'}
                    </div>
                    <div className={`${compact ? 'text-xs' : 'text-xs @2xl:text-sm'} font-black text-[#FFF3D6] mt-0.5`}>
                      {bondTier.label}
                    </div>
                    <div className="text-[10px] font-mono-num text-[#D4A853] mt-0.5">
                      결속 {bond?.affinity ?? 0} / 300
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="text-right min-w-0">
                      <div className="text-[10px] font-bold text-[#75D488] tracking-wider">객(客) 무장</div>
                      <div className={`${compact ? 'text-sm' : 'text-base @2xl:text-lg'} font-black text-[#FFF3D6] truncate`}>
                        {tplB.name}
                      </div>
                      <div className="text-[11px] @xl:text-xs text-[#DFD1BC] truncate">
                        {TROOP_CLASSES[roster[validB].troopClass].name} ·{' '}
                        <span style={{ color: ELEMENT_INFO[tplB.element].color }}>
                          {ELEMENT_INFO[tplB.element].name}({ELEMENT_INFO[tplB.element].hanja})
                        </span>
                      </div>
                    </div>
                    <div className="p-0.5 rounded-lg border-2 border-[#65D16E] bg-[#16100B] shadow-md shrink-0">
                      <HeroPortrait
                        src={tplB.portraitUrl}
                        name={tplB.name}
                        element={tplB.element}
                        promotionTier={roster[validB].promotionTier ?? 0}
                        gongsunMasterRank={roster[validB]?.gongsunMasterRank}
                        size={compact ? 'sm' : 'md'}
                      />
                    </div>
                  </div>
                </div>

                {/* Individual Affection Gauge & Talk/Wine Strip */}
                {(() => {
                  const hA = roster[validA];
                  const capA = getHeroAffectionCap(validA);
                  const affA = Math.min(capA, hA.affection ?? 0);
                  const affMeta = getAffectionLevel(affA, validA);
                  const pctA = Math.min(100, Math.round((affA / Math.max(1, capA)) * 100));

                  return (
                    <div className="p-3.5 rounded-lg border border-[#7A5E39] bg-[#18120D] space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#E5BC66]" />
                          <span className="text-sm font-bold text-[#FFF3D6]">
                            {tplA.name} 친화 교감 (전투 능력치·교류 보너스 연동)
                          </span>
                          <span className="text-xs font-mono-num text-[#E5BC66]">
                            Lv.{affMeta.level} ({affMeta.label})
                          </span>
                        </div>
                        <span className="text-xs font-mono-num font-bold text-[#F5D689]">
                          {affA} / {capA}
                        </span>
                      </div>

                      <div className="h-2 w-full rounded-full bg-[#0F0B08] border border-[#4E3B29] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#C99C4A] via-[#E5BC66] to-[#65D16E] transition-all duration-300"
                          style={{ width: `${pctA}%` }}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            disabled={gold < 100 || affA >= capA}
                            onClick={() => setLastDialogue(onTalkOrGiftHero(validA, 'TALK'))}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                              gold >= 100 && affA < capA
                                ? 'bg-gradient-to-b from-[#332619] to-[#231910] border-[#9E7C48] hover:border-[#F5D689] text-[#FFF3D6] cursor-pointer'
                                : 'bg-[#15100C] border-[#382B1E] text-[#6E5D4A] cursor-not-allowed'
                            }`}
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-[#66A6E3]" />
                            장수 담소 (은화 100 · +18)
                          </button>

                          <button
                            disabled={giftWine < 1 || affA >= capA}
                            onClick={() => setLastDialogue(onTalkOrGiftHero(validA, 'GIFT'))}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                              giftWine >= 1 && affA < capA
                                ? 'bg-gradient-to-b from-[#203628] to-[#15241B] border-[#54B974] hover:brightness-110 text-[#E7FFF0] cursor-pointer'
                                : 'bg-[#15100C] border-[#382B1E] text-[#6E5D4A] cursor-not-allowed'
                            }`}
                          >
                            <Gift className="w-3.5 h-3.5 text-[#65D16E]" />
                            두강주 헌주 (1병 · +35)
                          </button>
                        </div>
                        {capA < 100 && (
                          <span className="text-[10.5px] text-[#E87664] font-semibold">
                            * 성정상 최대 친화 {capA} 한계
                          </span>
                        )}
                      </div>

                      {/* Affection 30/60/90 Milestone Rewards */}
                      <div className="pt-2 border-t border-[#3E2F20] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#DFCAA2]">충의 답례 서신:</span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {([30, 60, 90] as const).map((milestone) => {
                            const key = `${validA}::${milestone}`;
                            const claimed = claimedAffectionRewardKeys.includes(key);
                            const ready = !claimed && affA >= milestone && Boolean(onClaimAffectionReward);
                            return (
                              <button
                                key={milestone}
                                type="button"
                                disabled={!ready}
                                onClick={() => {
                                  if (!onClaimAffectionReward) return;
                                  setLastDialogue(onClaimAffectionReward(validA, milestone));
                                }}
                                className={`px-2 py-1 rounded border text-[10.5px] font-bold transition-all ${
                                  claimed
                                    ? 'bg-[#17281F] border-[#4CA97E]/60 text-[#65D16E] cursor-default'
                                    : ready
                                    ? 'bg-[#3D2C14] hover:bg-[#523A18] border-[#F5D689] text-[#FFF3D6] cursor-pointer shadow'
                                    : 'bg-[#140F0B] border-[#382B1E] text-[#7D6C58] cursor-not-allowed'
                                }`}
                              >
                                친화 {milestone} {claimed ? '수령됨' : ready ? '보상 수령' : '잠김'}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Bond Progress + Combo Ultimate Card */}
                {bond && (
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-xs font-mono-num">
                      <span className="text-[#CBBAA0]">두 장수 인연 결속 게이지</span>
                      <span className="text-[#F5D689] font-bold">{bond.affinity} / 300</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#0F0B08] border border-[#4E3B29] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#4CA97E] to-[#E5BC66] transition-all duration-300"
                        style={{ width: `${affinityPct}%` }}
                      />
                    </div>

                    <div className="p-3.5 rounded-lg bg-[#18120D] border border-[#5B4532] space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#FFF3D6]">전장 인연 상호작용</span>
                        <span className="text-[#65D16E] font-mono-num font-bold">
                          {bond.level >= 1 ? '인연 결속 활성화' : 'Lv.1 달성 시 결속 해금'}
                        </span>
                      </div>
                      <p className="text-[#DFD1BC] leading-relaxed">{bond.bonusLabel}</p>
                      {bond.isHistoricalRival && (
                        <p className="text-[#E87664]">
                          숙적 상시 시너지: 둘 다 보유만 해도 미출정 시 능력치(핵심 +2~4 · 공/책 +8% · 방 +5% · 치명 +4%)가 상시 적용됩니다.
                        </p>
                      )}
                    </div>

                    {combo && (
                      <div className="p-3.5 rounded-lg bg-gradient-to-r from-[#2D2114] to-[#1D160F] border border-[#D4A853]/70 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#F5D689] flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" /> 전용 합동 궁극기: {combo.name}
                          </span>
                          <span className="font-mono-num text-[#75D488] font-semibold">
                            {bond.level >= combo.requiredBondLevel
                              ? '전장 사용 가능'
                              : `인연 Lv.${combo.requiredBondLevel} 필요`}
                          </span>
                        </div>
                        <p className="text-[#E6DAC5]">{combo.description}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Game Command Plinths */}
                <div className="border-t border-[#4E3B29] pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#FFF3D6]">진영 교류 거행</h3>
                    <span className="text-xs font-mono-num text-[#DFD1BC]">
                      은화 {gold.toLocaleString()} · 두강주 {giftWine}병
                    </span>
                  </div>

                  <div className={`grid grid-cols-1 @sm:grid-cols-2 ${compact ? 'gap-2' : 'gap-2.5'}`}>
                    <button
                      disabled={gold < 120}
                      onClick={() => handleAction('SPAR')}
                      className={`flex items-start gap-2.5 ${compact ? 'p-2.5' : 'p-3'} rounded-lg border-2 text-left transition-all ${
                        gold >= 120
                          ? 'bg-gradient-to-b from-[#33221A] to-[#1F1510] border-[#8E5341] hover:border-[#E87664] cursor-pointer shadow'
                          : 'bg-[#16100C] border-[#382B1E] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <Swords className="w-4 h-4 text-[#E87664] mt-0.5 shrink-0" />
                      <div>
                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#FFF3D6]`}>비무 대련 (은화 120)</div>
                        <div className="text-[11px] @xl:text-xs text-[#CBBAA0] mt-0.5">
                          두 장수 인연도 +20 · 무력/민첩 실전 호흡 향상
                        </div>
                      </div>
                    </button>

                    <button
                      disabled={gold < 120}
                      onClick={() => handleAction('DEBATE')}
                      className={`flex items-start gap-2.5 ${compact ? 'p-2.5' : 'p-3'} rounded-lg border-2 text-left transition-all ${
                        gold >= 120
                          ? 'bg-gradient-to-b from-[#1D2A38] to-[#131B24] border-[#4A759E] hover:border-[#7CC4FA] cursor-pointer shadow'
                          : 'bg-[#16100C] border-[#382B1E] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <BookOpen className="w-4 h-4 text-[#7CC4FA] mt-0.5 shrink-0" />
                      <div>
                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#FFF3D6]`}>병법 토론 (은화 120)</div>
                        <div className="text-[11px] @xl:text-xs text-[#CBBAA0] mt-0.5">
                          두 장수 인연도 +20 · 지력/통솔 오행 통찰 공유
                        </div>
                      </div>
                    </button>

                    <button
                      disabled={giftWine < 1}
                      onClick={() => handleAction('BANQUET')}
                      className={`flex items-start gap-2.5 ${compact ? 'p-2.5' : 'p-3'} rounded-lg border-2 text-left transition-all ${
                        giftWine >= 1
                          ? 'bg-gradient-to-b from-[#2F2516] to-[#1E170E] border-[#9E7C48] hover:border-[#F5D689] cursor-pointer shadow'
                          : 'bg-[#16100C] border-[#382B1E] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <ItemArt src={SUPPLY_ART.supply} name="두강주" rarity="EPIC" size="xs" />
                      <div>
                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#FFF3D6] flex items-center gap-1.5`}>
                          <Wine className="w-3.5 h-3.5 text-[#F5D689]" />
                          주연 및 헌주 (두강주 1병)
                        </div>
                        <div className="text-[11px] @xl:text-xs text-[#CBBAA0] mt-0.5">
                          인연도 +45 대폭 상승 · 두 장수 친화력과 협공 호흡 극대화
                        </div>
                      </div>
                    </button>

                    <button
                      disabled={!bond || bond.affinity < 220 || bond.level >= 3}
                      onClick={() => handleAction('OATH')}
                      className={`flex items-start gap-2.5 ${compact ? 'p-2.5' : 'p-3'} rounded-lg border-2 text-left transition-all ${
                        bond && bond.affinity >= 220 && bond.level < 3
                          ? 'bg-gradient-to-b from-[#1E3526] to-[#142219] border-[#54B974] hover:brightness-110 cursor-pointer shadow'
                          : 'bg-[#16100C] border-[#382B1E] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <Handshake className="w-4 h-4 text-[#65D16E] mt-0.5 shrink-0" />
                      <div>
                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#FFF3D6]`}>
                          {bond && bond.level >= 3 ? '천하 결의 성사됨' : '의형제 · 지음 결의'}
                        </div>
                        <div className="text-[11px] @xl:text-xs text-[#CBBAA0] mt-0.5">
                          친밀도 220 이상 시 결의 성사 · 두 장수 영구 능력치 +3 및 인연 Lv.3 달성
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      data-testid="camp-joint-training-btn"
                      disabled={lastJointTrainingDay >= day || gold < 100 || !onJointTraining}
                      onClick={() => {
                        if (!onJointTraining || !validA || !validB || validA === validB) return;
                        setLastDialogue(onJointTraining(validA, validB));
                      }}
                      className={`@sm:col-span-2 flex items-start gap-2.5 ${compact ? 'p-2.5' : 'p-3'} rounded-lg border-2 text-left transition-all ${
                        lastJointTrainingDay < day && gold >= 100 && onJointTraining
                          ? 'bg-gradient-to-b from-[#242116] to-[#17150E] border-[#C99C4A] hover:border-[#F5D689] cursor-pointer shadow'
                          : 'bg-[#16100C] border-[#382B1E] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-[#F5D689] mt-0.5 shrink-0" />
                      <div>
                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#FFF3D6]`}>
                          {lastJointTrainingDay >= day
                            ? '금일 합동 특훈 완료 (내일 가능)'
                            : '합동 특훈 (1일 1회 · 은화 100)'}
                        </div>
                        <div className="text-[11px] @xl:text-xs text-[#CBBAA0] mt-0.5">
                          두 장수 모두 병서 EXP +1,500 · 인연도 +20 · 친화 +8 동시 수련
                        </div>
                      </div>
                    </button>
                  </div>

                  {lastDialogue && (
                    <div className="mt-3 p-3 rounded-lg bg-[#140F0A] border-2 border-[#D4A853]/70 text-xs text-[#FFF3D6] leading-relaxed shadow-inner">
                      <span className="font-bold text-[#F5D689] mr-1.5">[연무·막사 기록]</span>
                      {lastDialogue}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {subTab === 'CODEX' && (
        <div className={compact ? 'space-y-4' : 'space-y-6'}>
          {/* Squad / Faction Synergies in Codex */}
          <div className={`rounded-xl bg-[#1F1711] border border-[#6E5333] ${compact ? 'p-2.5 space-y-2.5' : 'p-3.5 @2xl:p-5 space-y-3 @2xl:space-y-4'}`}>
            <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2 border-b border-[#4E3B29] pb-2.5">
              <div>
                <h2 className="text-sm @2xl:text-lg font-bold text-[#F7E6C4]">팔진 세력 · 진영 시너지 도감</h2>
                <p className="text-[11px] @xl:text-xs text-[#C5B49C] mt-0.5">
                  8인 진형에 아래 조합을 함께 편성하면 전 아군에게 강력한 군단 버프가 적용됩니다.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5 @2xl:gap-3.5">
              {CODEX_SQUAD_SYNERGIES.map((syn) => {
                const allOwned = syn.members.every((id) => Boolean(roster[id]));
                return (
                  <div
                    key={syn.name}
                    className={`${compact ? 'p-3' : 'p-4'} rounded-lg border ${
                      allOwned ? 'bg-[#1D2B21] border-[#54B974]/70' : 'bg-[#16110C] border-[#443326]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs @xl:text-sm font-bold text-[#FFF3D6]">{syn.name}</span>
                      <span className={`text-[11px] @xl:text-xs font-medium shrink-0 ${allOwned ? 'text-[#65D16E]' : 'text-[#A2937E]'}`}>
                        {allOwned ? '전체 등용 완료' : '미달성 (모집 필요)'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      {syn.members.map((id) => {
                        const h = HERO_TEMPLATES[id];
                        if (!h) return null;
                        const owned = Boolean(roster[id]);
                        return (
                          <div
                            key={id}
                            className={`flex items-center gap-1.5 pr-2 rounded-md border ${
                              owned ? 'border-[#8F7043] bg-[#251C14]' : 'border-[#382B1E] bg-[#140F0B] opacity-55'
                            }`}
                          >
                            <HeroPortrait src={h.portraitUrl} name={h.name} element={h.element} size="xs" />
                            <span className="text-xs text-[#F5E8CE]">{h.name}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[11px] @xl:text-xs text-[#E5BC66]">{syn.effect}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Designated Primary Rivals (Off-field Permanent Synergy) Directory */}
          <div className={`rounded-xl bg-[#1C2026] border border-[#2A303B] ${compact ? 'p-2.5 space-y-2.5' : 'p-3.5 @2xl:p-5 space-y-3 @2xl:space-y-4'}`}>
            <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2 border-b border-[#2A303B] pb-2.5">
              <div>
                <h2 className="text-sm @2xl:text-lg font-bold text-[#F3EFE8]">무장별 숙적 상시 시너지 (미출정 자동 발동)</h2>
                <p className="text-[11px] @xl:text-xs text-[#9EA4B0] mt-0.5">
                  각 무장에게 지정된 숙적을 막사에 보유하기만 하면, 숙적이 전장에 출정하지 않아도 핵심 스탯(+2~4)과 전투력(공/책 +8% · 방 +5% · 치명 +4%)이 상시 상승합니다.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
              {Object.values(HERO_TEMPLATES).map((h) => {
                const pr = HERO_PRIMARY_RIVAL[h.id];
                const rivalTpl = pr ? HERO_TEMPLATES[pr.rivalId] : undefined;
                if (!pr || !rivalTpl) return null;
                const active = Boolean(roster[h.id] && roster[rivalTpl.id]);
                return (
                  <div
                    key={h.id}
                    className={`${compact ? 'p-2.5' : 'p-3.5'} rounded-lg border space-y-1 ${
                      active ? 'bg-[#211818] border-[#E05A47]/70' : 'bg-[#16191E] border-[#282E39]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#F3EFE8]">
                        {h.name} ↔ {rivalTpl.name}
                      </span>
                      <span className={`font-semibold ${active ? 'text-[#4CA97E]' : 'text-[#8E96A4]'}`}>
                        {active ? '미출정 상시 발동 중' : roster[h.id] ? `${rivalTpl.name} 미보유` : '미등용'}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-[#D4A853]">{pr.title}</div>
                    <p className="text-[11px] text-[#9EA4B0] leading-snug">{pr.offFieldFlavor}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Historical Pair Bonds & Combo Ultimates Encyclopedia */}
          <div className={`rounded-xl bg-[#1C2026] border border-[#2A303B] ${compact ? 'p-2.5 space-y-3' : 'p-3.5 @2xl:p-5 space-y-4 @2xl:space-y-5'}`}>
            <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-2.5 border-b border-[#2A303B] pb-3">
              <div>
                <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">영웅 인연 · 합동기 도감</h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  등용된 명장 {recruitedIds.length}명 · 활성 인연 페어 {discoveredCount}쌍 / 총{' '}
                  {Object.keys(HISTORICAL_BONDS).length}쌍
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={codexHeroFilter}
                  onChange={(e) => setCodexHeroFilter(e.target.value)}
                  className="bg-[#16191E] border border-[#2F3642] rounded-md px-2.5 py-1.5 text-xs text-[#F3EFE8]"
                >
                  <option value="ALL">전체 영웅 ({Object.keys(HERO_TEMPLATES).length}명)</option>
                  {Object.values(HERO_TEMPLATES).map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({roster[h.id] ? '보유' : '미등용'})
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1 p-1 bg-[#14171C] rounded-lg overflow-x-auto no-scrollbar max-w-full">
                  {(
                    [
                      { id: 'ALL', label: '전체' },
                      { id: 'OATH_TRUST', label: '결의·신뢰' },
                      { id: 'RIVAL', label: '숙적' },
                      { id: 'COMBO', label: '합동기' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setCodexCatFilter(cat.id)}
                      className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                        codexCatFilter === cat.id
                          ? 'bg-[#282F3B] text-[#F3EFE8]'
                          : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5 @2xl:gap-4">
              {codexEntries.map(({ pairKey, idA, idB, meta, live, linkedCombo, recruitedBoth, recruitedA, recruitedB }) => {
                const hA = HERO_TEMPLATES[idA];
                const hB = HERO_TEMPLATES[idB];
                const currentLv = live?.level ?? 0;

                return (
                  <div
                    key={pairKey}
                    className={`${compact ? 'p-3 space-y-2' : 'p-4 space-y-3'} rounded-lg border ${
                      recruitedBoth
                        ? 'bg-[#181C22] border-[#343D4B]'
                        : 'bg-[#15181E] border-[#262B35] opacity-85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className={recruitedA ? '' : 'opacity-45 grayscale'}>
                          <HeroPortrait src={hA.portraitUrl} name={hA.name} element={hA.element} size="xs" />
                        </div>
                        <div className="text-xs font-bold text-[#F3EFE8]">
                          {hA.name} · {hB.name}
                        </div>
                        <div className={recruitedB ? '' : 'opacity-45 grayscale'}>
                          <HeroPortrait src={hB.portraitUrl} name={hB.name} element={hB.element} size="xs" />
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className={`text-xs font-bold ${meta.isRival ? 'text-[#E05A47]' : 'text-[#D4A853]'}`}>
                          {meta.title}
                        </div>
                        <div className="text-[11px] font-mono-num text-[#9EA4B0]">
                          {recruitedBoth ? `인연 Lv.${currentLv} (${live?.affinity ?? 0}/300)` : '영웅 미등용'}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#AEB5C0] leading-relaxed">{meta.bonusLabel}</p>

                    {linkedCombo && (
                      <div className="p-2.5 rounded bg-[#14171D] border border-[#D4A853]/35 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#D4A853] flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5" /> 합동기: {linkedCombo.name}
                          </span>
                          <span className="font-mono-num text-[11px] text-[#9EA4B0]">
                            인연 Lv.{linkedCombo.requiredBondLevel} 해금
                          </span>
                        </div>
                        <p className="text-[11px] text-[#9EA4B0] mt-1">{linkedCombo.description}</p>
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#252A34] flex items-center justify-between gap-2 text-xs">
                      {recruitedBoth ? (
                        <button
                          onClick={() => {
                            setHeroA(idA);
                            setHeroB(idB);
                            setSubTab('CAMP');
                          }}
                          className="text-xs font-semibold text-[#4CA97E] hover:underline cursor-pointer"
                        >
                          막사 교류로 바로 이동 →
                        </button>
                      ) : (
                        <>
                          <span className="text-[11px] text-[#8E96A4]">
                            미보유: {!recruitedA && hA.name}
                            {!recruitedA && !recruitedB && ', '}
                            {!recruitedB && hB.name}
                          </span>
                          <button
                            onClick={onOpenRecruit}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] text-[11px] font-semibold cursor-pointer"
                          >
                            <UserPlus className="w-3 h-3" />
                            명장 등용소
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {subTab === 'ARENA' && (() => {
        const sparringAnalysis = saveSnapshot
          ? runSparringAnalysis(saveSnapshot, selectedScenarioId, sparringSeed)
          : null;
        const canClaimToday = lastArenaRewardDay < day;
        return (
          <div data-testid="tactical-arena-panel" className={compact ? 'space-y-3' : 'space-y-4'}>
            <div className="rounded-xl bg-[#1F1711] border-2 border-[#7A5E39] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4E3B29] pb-2.5">
                <div>
                  <h2 className="text-sm @xl:text-base font-bold text-[#F7E6C4] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#65D16E]" />
                    전술 연무장 · 모의 대련 및 진형 약점 진단
                  </h2>
                  <p className="text-[11px] text-[#CBBAA0] mt-0.5">
                    현재 편성된 출정 부대로 5단계 정예 모의군과 실시간 모의전을 치러 승률·진형·병종 보완점을 진단합니다.
                  </p>
                </div>
                <span className="text-xs font-mono-num text-[#F5D689]">
                  금일 연무 보상: {canClaimToday ? '승리 시 수령 가능' : '수령 완료'}
                </span>
              </div>

              {/* Scenario Selector */}
              <div className="grid grid-cols-1 @md:grid-cols-3 @2xl:grid-cols-5 gap-2">
                {SPARRING_SCENARIOS.map((sc) => {
                  const active = selectedScenarioId === sc.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        setSelectedScenarioId(sc.id);
                        setArenaFeedback(null);
                      }}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#332417] border-[#F5D689] text-[#FFF3D6]'
                          : 'bg-[#15100C] border-[#423223] text-[#CBBAA0] hover:border-[#8F7043]'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{sc.title}</div>
                      <div className="text-[10.5px] font-mono-num text-[#E5BC66] mt-0.5">
                        난이도 {sc.difficulty} · 권장 Lv.{sc.recommendedLevel}
                      </div>
                    </button>
                  );
                })}
              </div>

              {sparringAnalysis ? (
                <div className="grid grid-cols-1 @xl:grid-cols-12 gap-3 pt-1">
                  <div className="@xl:col-span-7 rounded-lg bg-[#140F0B] border border-[#523E2A] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#FAF0DC]">
                        {sparringAnalysis.scenario.title}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded font-mono-num text-xs font-black ${
                          sparringAnalysis.result.winner === 'ALLY'
                            ? 'bg-[#193A28] border border-[#4CA97E] text-[#86EFAC]'
                            : 'bg-[#3D1A18] border border-[#E05A47] text-[#FFA598]'
                        }`}
                      >
                        {sparringAnalysis.result.winner === 'ALLY'
                          ? '모의전 승전!'
                          : sparringAnalysis.result.winner === 'DRAW'
                          ? '무승부 접전'
                          : '모의전 패퇴'}
                      </span>
                    </div>
                    <p className="text-xs text-[#CBBAA0]">{sparringAnalysis.scenario.description}</p>
                    <div className="grid grid-cols-2 @sm:grid-cols-4 gap-2 text-xs font-mono-num">
                      <div className="rounded bg-[#1C150F] border border-[#3B2D1F] p-2">
                        <div className="text-[10px] text-[#9E8B6C]">소요 턴</div>
                        <div className="font-bold text-[#F5E6C8]">{sparringAnalysis.result.turns}턴</div>
                      </div>
                      <div className="rounded bg-[#1C150F] border border-[#3B2D1F] p-2">
                        <div className="text-[10px] text-[#9E8B6C]">아군 생존</div>
                        <div className="font-bold text-[#6FE3A8]">
                          {sparringAnalysis.result.aliveCount}/{sparringAnalysis.result.totalAllies}부대
                        </div>
                      </div>
                      <div className="rounded bg-[#1C150F] border border-[#3B2D1F] p-2">
                        <div className="text-[10px] text-[#9E8B6C]">잔여 병력</div>
                        <div className="font-bold text-[#7CC3F7]">{sparringAnalysis.result.allyHpPct}%</div>
                      </div>
                      <div className="rounded bg-[#1C150F] border border-[#3B2D1F] p-2">
                        <div className="text-[10px] text-[#9E8B6C]">적 주장</div>
                        <div className="font-bold text-[#FFA598]">Lv.{sparringAnalysis.result.bossLv}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSparringSeed((s) => s + 1)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#2A2016] hover:bg-[#3A2C1E] border border-[#8F7043] text-xs font-bold text-[#F5E6C8] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        다른 난수로 모의 재대련 (#{sparringSeed + 1})
                      </button>

                      <button
                        type="button"
                        data-testid="arena-claim-reward-btn"
                        disabled={!canClaimToday || sparringAnalysis.result.winner !== 'ALLY' || !onClaimSparringReward}
                        onClick={() => {
                          if (!onClaimSparringReward) return;
                          setArenaFeedback(onClaimSparringReward(sparringAnalysis.scenario.title));
                        }}
                        className={`px-3 py-1.5 rounded text-xs font-bold ${
                          canClaimToday && sparringAnalysis.result.winner === 'ALLY' && onClaimSparringReward
                            ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer shadow'
                            : 'bg-[#1B1611] border border-[#362B20] text-[#7D6C58] cursor-not-allowed'
                        }`}
                      >
                        {!canClaimToday
                          ? '오늘 연무 보상 수령 완료'
                          : sparringAnalysis.result.winner === 'ALLY'
                          ? '일일 연무 보상 수령 (은화 180·위명 40·병서EXP)'
                          : '모의전 승리 시 보상 수령'}
                      </button>
                    </div>
                  </div>

                  <div className="@xl:col-span-5 rounded-lg bg-[#140F0B] border border-[#523E2A] p-3.5 space-y-2">
                    <div className="text-xs font-bold text-[#F5D689]">출정 전력 진단 & 진형 상성</div>
                    <div className="text-[11px] text-[#E6DAC5]">{sparringAnalysis.matchupLabel}</div>
                    <div className="border-t border-[#362A1D] pt-2 space-y-1.5">
                      {sparringAnalysis.readinessWarnings.length === 0 ? (
                        <div className="text-xs text-[#65D16E] font-semibold">
                          현재 출정 편성의 병종·전열·회복 균형이 매우 우수합니다!
                        </div>
                      ) : (
                        sparringAnalysis.readinessWarnings.map((w, idx) => (
                          <div key={idx} className="text-[11px] text-[#FFB8AE] leading-snug">
                            • {w}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-[#9E8B6C] py-4">연무장 시뮬레이션 데이터를 불러오는 중입니다.</div>
              )}

              {arenaFeedback && (
                <div className="p-2.5 rounded-lg bg-[#17281F] border border-[#4CA97E] text-xs font-semibold text-[#86EFAC]">
                  {arenaFeedback}
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
