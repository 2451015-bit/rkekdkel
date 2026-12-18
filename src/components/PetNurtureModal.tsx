import React, { useMemo, useState } from 'react';
import {
  Gift,
  Heart,
  HelpCircle,
  Lock,
  Sparkles,
  Store,
  Timer,
  X,
} from 'lucide-react';
import {
  PET_AFFINITY_CAP,
  PET_DAILY_NURTURE_LIMIT,
  PET_DEFS,
  PET_MAX_LEVEL,
  PET_MILESTONE_REWARDS,
  PET_ORDER,
  computeActivePetBonuses,
  getSinglePetBonuses,
  normalizePetSystemState,
} from '../data/petData';
import { PetId, PetSystemState } from '../types/game';
import { SmartImg } from './SmartImg';

interface PetNurtureModalProps {
  petState: PetSystemState;
  currentDay: number;
  gold: number;
  jinhaeNamMokCount?: number;
  onSelectPet: (petId: PetId) => void;
  onUnlockPet: (petId: PetId) => { ok: boolean; message: string };
  onFeedPet: (petId: PetId, feedType: 'HERB' | 'TREAT') => { ok: boolean; message: string };
  onClaimTimedSupply: () => { ok: boolean; message: string };
  onClaimMilestoneReward: (petId: PetId, tier: number) => { ok: boolean; message: string };
  onOpenDaebakShop?: () => void;
  onClose: () => void;
}

const PetEmblemSvg: React.FC<{ petId: PetId; accentColor: string }> = ({ petId, accentColor }) => {
  if (petId === 'xuanwu_tortoise') {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <defs>
          <radialGradient id="pet_xw" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0C2438" stopOpacity="0.95" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="56" fill="url(#pet_xw)" stroke={accentColor} strokeWidth="2.5" />
        <ellipse cx="60" cy="64" rx="28" ry="22" fill="#1E5F74" stroke="#7DD3FC" strokeWidth="2" />
        <path d="M40 62 L60 48 L80 62 L60 78 Z" fill="#134E6F" stroke="#BAE6FD" strokeWidth="1.5" />
        <circle cx="60" cy="36" r="9" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.5" />
        <path d="M30 56 Q22 40 36 30 Q46 24 52 34" fill="none" stroke="#93C5FD" strokeWidth="4" strokeLinecap="round" />
        <circle cx="88" cy="40" r="4" fill="#E0F2FE" />
      </svg>
    );
  }
  if (petId === 'zhuque_phoenix') {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <defs>
          <radialGradient id="pet_zq" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#3B0D0C" stopOpacity="0.95" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="56" fill="url(#pet_zq)" stroke={accentColor} strokeWidth="2.5" />
        <path d="M60 24 C74 36 86 30 92 48 C80 56 76 68 88 86 C72 80 66 90 60 98 C54 90 48 80 32 86 C44 68 40 56 28 48 C34 30 46 36 60 24 Z" fill="#EA580C" stroke="#FDE047" strokeWidth="2" />
        <circle cx="60" cy="52" r="9" fill="#FDE047" />
        <path d="M50 38 Q60 22 70 38" fill="none" stroke="#FEF08A" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full">
      <defs>
        <radialGradient id="pet_ql" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#0A281E" stopOpacity="0.95" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#pet_ql)" stroke={accentColor} strokeWidth="2.5" />
      <path d="M34 80 C24 54 40 30 64 28 C82 27 92 42 84 58 C78 70 60 66 56 78 C53 86 64 92 78 90" fill="none" stroke="#34D399" strokeWidth="8" strokeLinecap="round" />
      <circle cx="72" cy="40" r="9" fill="#6EE7B7" stroke="#ECFDF5" strokeWidth="1.5" />
      <circle cx="88" cy="30" r="5" fill="#FDE047" />
    </svg>
  );
};

export const PetNurtureModal: React.FC<PetNurtureModalProps> = ({
  petState,
  currentDay,
  gold,
  jinhaeNamMokCount = 0,
  onSelectPet,
  onUnlockPet,
  onFeedPet,
  onClaimTimedSupply,
  onClaimMilestoneReward,
  onOpenDaebakShop,
  onClose,
}) => {
  const norm = useMemo(() => normalizePetSystemState(petState), [petState]);
  const [selectedId, setSelectedId] = useState<PetId>(norm.activePetId);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showMilestones, setShowMilestones] = useState(false);
  const [speechIdx, setSpeechIdx] = useState(0);

  const def = PET_DEFS[selectedId];
  const inst = norm.pets[selectedId];
  const isRepresentative = norm.activePetId === selectedId;
  const activeTotalBonuses = useMemo(() => computeActivePetBonuses(norm), [norm]);
  const petSingleBonuses = useMemo(() => getSinglePetBonuses(selectedId, inst), [selectedId, inst]);

  const supplyCooldownLeft = Math.max(0, 3 - (currentDay - norm.lastSupplyClaimDay));
  const canClaimSupply = supplyCooldownLeft === 0;
  const affinityPct = Math.min(100, Math.round((inst.affinity / PET_AFFINITY_CAP) * 100));
  const speechLine = def.speechLines[speechIdx % def.speechLines.length] ?? def.speechLines[0];

  const handleAction = (res: { ok: boolean; message: string }) => {
    setFeedback(res.message);
    if (res.ok) {
      setSpeechIdx((i) => i + 1);
    }
  };

  const singleStatLabels: string[] = [];
  if (petSingleBonuses.atkPct > 0) singleStatLabels.push(`공격 +${petSingleBonuses.atkPct}%`);
  if (petSingleBonuses.magPct > 0) singleStatLabels.push(`책략 +${petSingleBonuses.magPct}%`);
  if (petSingleBonuses.defPct > 0) singleStatLabels.push(`방어 +${petSingleBonuses.defPct}%`);
  if (petSingleBonuses.hpPct > 0) singleStatLabels.push(`병력 +${petSingleBonuses.hpPct}%`);
  if (petSingleBonuses.critBonus > 0) singleStatLabels.push(`치명 +${petSingleBonuses.critBonus}%`);
  if (petSingleBonuses.critDmgPct > 0) singleStatLabels.push(`치피 +${petSingleBonuses.critDmgPct}%`);
  if (petSingleBonuses.evadeBonus > 0) singleStatLabels.push(`회피 +${petSingleBonuses.evadeBonus}%`);
  if (petSingleBonuses.magDef > 0) singleStatLabels.push(`마방 +${petSingleBonuses.magDef}`);
  if (petSingleBonuses.dmgReductionPct > 0) singleStatLabels.push(`리덕션 +${petSingleBonuses.dmgReductionPct}%`);

  return (
    <div
      className="fixed inset-0 z-[125] bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 @sm:p-4"
      onClick={onClose}
    >
      <div
        data-testid="pet-nurture-modal"
        className="relative w-full max-w-4xl max-h-[94%] flex flex-col rounded-xl overflow-hidden border-2 border-[#D4A853] shadow-[0_24px_80px_rgba(0,0,0,0.9)]"
        style={{
          background:
            'radial-gradient(circle at 50% 22%, rgba(252, 224, 148, 0.28) 0%, rgba(76, 56, 40, 0.85) 38%, #1B1524 100%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Moonlit Header Bar */}
        <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#2D1F14]/95 via-[#3B291A]/95 to-[#2D1F14]/95 border-b border-[#B98D43]/70 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#FCD34D]" />
            <h2 className="text-sm @sm:text-base font-black text-[#FFF3D1] tracking-wide">
              {def.sanctuaryTitle} · 영수 육성 (전군 패시브 가호)
            </h2>
            <button
              type="button"
              onClick={() => setShowHelp((p) => !p)}
              className="w-5 h-5 rounded-full border border-[#C89F59] text-[#F5D689] flex items-center justify-center hover:bg-white/10 cursor-pointer"
              title="펫 시스템 안내"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono-num text-[#FFE8B3]">
            <span className="px-2 py-0.5 rounded bg-black/45 border border-[#7E5D33]">
              일일 돌봄 {norm.dailyRemainingActions}/{PET_DAILY_NURTURE_LIMIT}회
            </span>
            <button
              type="button"
              aria-label="영수 육성 닫기"
              onClick={onClose}
              className="w-7 h-7 rounded-md bg-black/40 border border-[#8E6A39] text-[#FFE8B3] hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showHelp && (
          <div className="shrink-0 px-4 py-2 bg-[#161020] border-b border-[#6C523B] text-[11px] text-[#EADBC4] flex flex-wrap items-center justify-between gap-2">
            <span>
              영수 펫 4종은 전장에 직접 출격해 전투하지 않으며, <strong className="text-[#FDE047]">보유·먹이 육성으로 올린 레벨과 호감도가 아군 전 장수에게 상시 패시브 버프</strong>로 적용됩니다. (대표 영수 지정 시 해당 영수 효과 ×1.25 공명)
            </span>
          </div>
        )}

        {/* Main Sanctuary Stage */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 @sm:p-4 space-y-3">
          {/* Top Timer & Utility Row matching 6.PNG */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1 text-[11px] font-bold">
              <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-[#140E0B]/80 border border-[#78572D] text-[#FFE8A3]">
                <Timer className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>
                  {canClaimSupply
                    ? '보상 수령 가능! (은화 + 선초·당근 지급)'
                    : `보상 수령 남은 시간: ${supplyCooldownLeft}일`}
                </span>
                <button
                  type="button"
                  disabled={!canClaimSupply}
                  onClick={() => handleAction(onClaimTimedSupply())}
                  className={`px-2 py-0.5 rounded text-[10px] font-black transition-all ${
                    canClaimSupply
                      ? 'bg-[#B45309] hover:bg-[#D97706] text-[#FFFBEB] cursor-pointer'
                      : 'bg-[#2C2117] text-[#7D6E5D] cursor-not-allowed'
                  }`}
                >
                  {canClaimSupply ? '정기 보상 수령' : '대기중'}
                </button>
              </div>
              <div className="px-2.5 py-1 rounded bg-[#140E0B]/70 border border-[#5B452C] text-[#A7F3D0]">
                영수 먹이 주기 남은 횟수: 오늘 {norm.dailyRemainingActions}회 · 보유 진해 남목 {jinhaeNamMokCount}개
              </div>
            </div>

            {/* Right Vertical Action Strip like 6.PNG */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowMilestones((p) => !p)}
                className="px-2.5 py-1.5 rounded-lg border border-[#D4A853] bg-[#3B1E14]/90 hover:bg-[#4F281B] text-[11px] font-extrabold text-[#FFE6A7] flex items-center gap-1 cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5 text-[#F87171]" />
                호감 보상
              </button>
              {onOpenDaebakShop && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDaebakShop();
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#D4A853] bg-[#2D1A12]/90 hover:bg-[#43271B] text-[11px] font-extrabold text-[#FDE68A] flex items-center gap-1 cursor-pointer"
                >
                  <Store className="w-3.5 h-3.5 text-[#F5B841]" />
                  대박 상점
                </button>
              )}
            </div>
          </div>

          {/* 4-Pet Selection Cards */}
          <div className="grid grid-cols-2 @md:grid-cols-4 gap-2">
            {PET_ORDER.map((pid) => {
              const pDef = PET_DEFS[pid];
              const pInst = norm.pets[pid];
              const isSel = pid === selectedId;
              const isRep = pid === norm.activePetId;
              return (
                <button
                  key={pid}
                  type="button"
                  data-testid={`pet-tab-${pid}`}
                  onClick={() => setSelectedId(pid)}
                  className={`p-2 rounded-lg border text-left transition-all cursor-pointer flex items-center gap-2 ${
                    isSel
                      ? 'border-[#FCD34D] bg-gradient-to-b from-[#45311D]/95 to-[#2A1D12]/95 shadow-[0_0_12px_rgba(252,211,77,0.3)]'
                      : 'border-[#5B4532] bg-[#17111A]/85 hover:border-[#A47D44]'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-[#C89D54] shrink-0 bg-[#120D16]">
                    {pDef.imageUrl ? (
                      <SmartImg src={pDef.imageUrl} alt={pDef.name} className="w-full h-full object-cover" />
                    ) : (
                      <PetEmblemSvg petId={pid} accentColor={pDef.accentColor} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-extrabold text-[#FFF1D4] truncate">{pDef.name}</span>
                      {!pInst.unlocked ? (
                        <Lock className="w-3 h-3 text-[#9CA3AF] shrink-0" />
                      ) : isRep ? (
                        <span className="px-1 rounded bg-[#9E2B20] text-[9px] font-black text-[#FFE8B3] shrink-0">
                          대표
                        </span>
                      ) : null}
                    </div>
                    <div className="text-[10px] font-mono-num text-[#DFC8AA]">
                      {pInst.unlocked ? `Lv.${pInst.level} · 호감 ${pInst.affinity}` : pDef.unlockAffinityHint}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center Sanctuary Display matching 6.PNG */}
          <div className="relative rounded-xl border border-[#C99F54]/80 bg-gradient-to-b from-[#2A1E2E]/80 via-[#221922]/85 to-[#161013]/95 p-4 flex flex-col items-center text-center gap-3 overflow-hidden">
            {/* Affinity Bar */}
            <div className="w-full max-w-md space-y-1">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#FFE8B3]">
                <span className="flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-[#FB7185] fill-[#FB7185]" />
                  호감도 · Lv.{inst.level}/{PET_MAX_LEVEL}
                </span>
                <span className="font-mono-num">
                  {inst.affinity}/{PET_AFFINITY_CAP} ({affinityPct}%)
                </span>
              </div>
              <div className="h-3 rounded-full bg-[#130C09] border border-[#846233] overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#FDE047] transition-all duration-300"
                  style={{ width: `${Math.max(4, affinityPct)}%` }}
                />
              </div>
            </div>

            {/* Pet Name + Speech Bubble */}
            <div className="flex flex-col items-center gap-2">
              <div className="px-3.5 py-1.5 rounded-xl bg-[#F5EAD5] border-2 border-[#C89F59] text-xs font-bold text-[#2D1D10] shadow-md">
                “{speechLine}”
              </div>
              <div className="relative w-36 h-36 @sm:w-44 @sm:h-44 rounded-full p-1.5 bg-gradient-to-b from-[#FDE68A] via-[#D97706] to-[#78350F] shadow-[0_0_30px_rgba(251,191,36,0.35)]">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#17111C] border-2 border-[#FFFBEB]/60">
                  {def.imageUrl ? (
                    <SmartImg src={def.imageUrl} alt={def.name} className="w-full h-full object-cover" />
                  ) : (
                    <PetEmblemSvg petId={selectedId} accentColor={def.accentColor} />
                  )}
                </div>
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#2B190E] border border-[#F5C469] text-xs font-black text-[#FFF2D4] whitespace-nowrap shadow">
                  {def.name} ({def.hanja})
                </span>
              </div>
            </div>

            {/* Active Pet Role & Set Representative */}
            <div className="pt-1 space-y-1.5">
              <div className="text-[11px] font-bold text-[#F5D689]">
                {def.elementLabel} — {def.roleSummary}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {singleStatLabels.map((lbl) => (
                  <span
                    key={lbl}
                    className="px-2 py-0.5 rounded bg-[#14251C] border border-[#3E7C59] text-[11px] font-mono-num font-bold text-[#9AF0C4]"
                  >
                    {lbl}
                  </span>
                ))}
                {inst.unlocked && !isRepresentative && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPet(selectedId);
                      setFeedback(`[${def.name}]을(를) 대표 영수로 지정했습니다. (효과 ×1.25 공명 적용)`);
                    }}
                    className="px-2.5 py-0.5 rounded bg-[#8C2B20] hover:bg-[#AD382A] border border-[#F5C469] text-[11px] font-extrabold text-[#FFF2D6] cursor-pointer"
                  >
                    대표 영수로 지정 (×1.25)
                  </button>
                )}
                {inst.unlocked && isRepresentative && (
                  <span className="px-2.5 py-0.5 rounded bg-[#4A3214] border border-[#FCD34D] text-[11px] font-extrabold text-[#FDE68A]">
                    대표 공명 활성 중 (×1.25)
                  </span>
                )}
              </div>
            </div>

            {/* Unlock or Dual Feed Controls like 6.PNG */}
            {!inst.unlocked ? (
              <button
                type="button"
                disabled={gold < def.unlockCostGold}
                onClick={() => handleAction(onUnlockPet(selectedId))}
                className={`px-5 py-2.5 rounded-xl border text-xs font-black transition-all ${
                  gold >= def.unlockCostGold
                    ? 'bg-gradient-to-b from-[#E5B85C] to-[#B07B22] border-[#FFF3C4] text-[#1D1207] hover:brightness-110 cursor-pointer shadow-lg'
                    : 'bg-[#281E17] border-[#4A3829] text-[#7D6C5B] cursor-not-allowed'
                }`}
              >
                {def.name} 소환 해금 ({def.unlockCostGold.toLocaleString()} 은화)
              </button>
            ) : (
              <div className="w-full max-w-lg space-y-2 pt-1">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    data-testid="pet-feed-herb"
                    disabled={norm.herbFeedCount <= 0 || norm.dailyRemainingActions <= 0}
                    onClick={() => handleAction(onFeedPet(selectedId, 'HERB'))}
                    className={`relative px-3 py-2.5 rounded-xl border-2 text-xs font-black transition-all flex items-center justify-center gap-2 ${
                      norm.herbFeedCount > 0 && norm.dailyRemainingActions > 0
                        ? 'bg-gradient-to-b from-[#D4A853] to-[#986B1D] border-[#FFF1B8] text-[#1B1105] hover:brightness-110 cursor-pointer shadow'
                        : 'bg-[#281E16] border-[#4E3B2C] text-[#837363] cursor-not-allowed'
                    }`}
                  >
                    <span>{def.herbName} ×1</span>
                    <span className="px-1.5 py-0.5 rounded bg-black/30 font-mono-num text-[10px]">
                      보유 {norm.herbFeedCount}
                    </span>
                    {inst.comboStreak > 0 && (
                      <span className="absolute -top-2 -right-1 px-1.5 py-0.5 rounded bg-[#9E2B20] border border-[#F5C469] text-[9.5px] font-black text-[#FFF2D4]">
                        콤보 {inst.comboStreak}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    data-testid="pet-feed-treat"
                    disabled={norm.treatFeedCount <= 0 || norm.dailyRemainingActions <= 0}
                    onClick={() => handleAction(onFeedPet(selectedId, 'TREAT'))}
                    className={`relative px-3 py-2.5 rounded-xl border-2 text-xs font-black transition-all flex items-center justify-center gap-2 ${
                      norm.treatFeedCount > 0 && norm.dailyRemainingActions > 0
                        ? 'bg-gradient-to-b from-[#F59E0B] to-[#B45309] border-[#FEF08A] text-[#1D0F04] hover:brightness-110 cursor-pointer shadow'
                        : 'bg-[#281E16] border-[#4E3B2C] text-[#837363] cursor-not-allowed'
                    }`}
                  >
                    <span>{def.treatName} ×1</span>
                    <span className="px-1.5 py-0.5 rounded bg-black/30 font-mono-num text-[10px]">
                      보유 {norm.treatFeedCount}
                    </span>
                    {def.favoriteFeed === 'TREAT' && (
                      <span className="absolute -top-2 -right-1 px-1.5 py-0.5 rounded bg-[#14532D] border border-[#86EFAC] text-[9.5px] font-black text-[#DCFCE7]">
                        선호
                      </span>
                    )}
                  </button>
                </div>
                <div className="text-[11px] font-semibold text-[#EAD8BE]">
                  {def.preferenceHint}
                </div>
              </div>
            )}
          </div>

          {feedback && (
            <div className="px-3.5 py-2 rounded-lg border border-[#F5C469] bg-[#25180F] text-xs font-bold text-[#FFE8B3] flex items-center justify-between">
              <span>{feedback}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="text-[#C7B398] hover:text-white cursor-pointer"
              >
                닫기
              </button>
            </div>
          )}

          {/* Affinity Milestone Rewards Drawer */}
          {showMilestones && (
            <div className="rounded-xl border border-[#8F7043] bg-[#1A1318] p-3 space-y-2">
              <div className="text-xs font-extrabold text-[#F5D689]">
                {def.name} 호감도 달성 보상
              </div>
              <div className="grid grid-cols-1 @sm:grid-cols-2 @lg:grid-cols-4 gap-2">
                {PET_MILESTONE_REWARDS.map((m) => {
                  const claimed = inst.claimedMilestoneTiers.includes(m.tier);
                  const reached = inst.affinity >= m.requiredAffinity;
                  return (
                    <div
                      key={m.tier}
                      className="p-2.5 rounded-lg border border-[#544032] bg-[#120D10] space-y-1.5 text-[11px]"
                    >
                      <div className="flex items-center justify-between font-bold text-[#FFF2D4]">
                        <span>{m.title}</span>
                        <span className="font-mono-num text-[#FCD34D]">{m.requiredAffinity}</span>
                      </div>
                      <div className="text-[#A7F3D0] text-[10.5px]">
                        은화 +{m.gold} · 제련석 +{m.stones} · 먹이 +{m.herbs + m.treats}
                        {m.jinhaeNamMok ? ` · 진해 남목 +${m.jinhaeNamMok}` : ''}
                      </div>
                      <button
                        type="button"
                        disabled={claimed || !reached}
                        onClick={() => handleAction(onClaimMilestoneReward(selectedId, m.tier))}
                        className={`w-full py-1 rounded text-[10.5px] font-extrabold ${
                          claimed
                            ? 'bg-[#1D2D22] text-[#78C798] cursor-default'
                            : reached
                            ? 'bg-[#B45309] hover:bg-[#D97706] text-white cursor-pointer'
                            : 'bg-[#251D17] text-[#6E5F52] cursor-not-allowed'
                        }`}
                      >
                        {claimed ? '수령 완료' : reached ? '보상 수령' : '호감 부족'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Total Army-Wide Passive Summary Banner */}
          <div className="rounded-xl border border-[#4B3A2C] bg-[#140E0B]/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-extrabold text-[#F5D689]">
              전군 적용 영수 가호 합계 (출전 장수 전원 패시브):
            </span>
            <div className="flex flex-wrap gap-2 font-mono-num text-[#D7F9E9]">
              <span>공격 +{activeTotalBonuses.atkPct}%</span>
              <span>· 책략 +{activeTotalBonuses.magPct}%</span>
              <span>· 방어 +{activeTotalBonuses.defPct}%</span>
              <span>· 병력 +{activeTotalBonuses.hpPct}%</span>
              <span>· 치명 +{activeTotalBonuses.critBonus}%</span>
              <span>· 치피 +{activeTotalBonuses.critDmgPct}%</span>
              <span>· 회피 +{activeTotalBonuses.evadeBonus}%</span>
              <span>· 마방 +{activeTotalBonuses.magDef}</span>
              <span>· 리덕션 +{activeTotalBonuses.dmgReductionPct}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
