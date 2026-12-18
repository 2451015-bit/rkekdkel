import React, { useState } from 'react';
import { Coins, HelpCircle, User, X } from 'lucide-react';
import { SKILLS } from '../data/gameData';
import { ItemTemplate, Rarity, TreasureSkillDef } from '../types/game';
import { getSkillDisplayName } from '../utils/combatMath';
import { ItemArt } from './ItemArt';
import { useDetailInspect } from '../context/DetailInspectContext';

const RARITY_KO: Record<Rarity, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
  MYTHIC: '신화',
};

const RARITY_BADGE_STYLE: Record<Rarity, { text: string; border: string; bg: string; headerBg: string; glow: string }> = {
  COMMON: {
    text: '#E2E8F0',
    border: '#7C8594',
    bg: 'rgba(60, 66, 77, 0.65)',
    headerBg: 'linear-gradient(180deg, #4E5663 0%, #343A44 100%)',
    glow: '0 24px 60px rgba(0,0,0,0.85)',
  },
  RARE: {
    text: '#8ACAFF',
    border: '#3B82F6',
    bg: 'rgba(29, 78, 216, 0.45)',
    headerBg: 'linear-gradient(180deg, #245396 0%, #173766 100%)',
    glow: '0 24px 60px rgba(37,99,235,0.28)',
  },
  EPIC: {
    text: '#E9C2FF',
    border: '#A855F7',
    bg: 'rgba(107, 33, 168, 0.55)',
    headerBg: 'linear-gradient(180deg, #68299E 0%, #45186B 100%)',
    glow: '0 24px 60px rgba(147,51,234,0.34)',
  },
  LEGENDARY: {
    text: '#FFE08A',
    border: '#F59E0B',
    bg: 'rgba(146, 64, 14, 0.6)',
    headerBg: 'linear-gradient(180deg, #9C6214 0%, #6A3E0A 100%)',
    glow: '0 24px 60px rgba(245,158,11,0.34)',
  },
  MYTHIC: {
    text: '#FFB3A4',
    border: '#EF4444',
    bg: 'rgba(153, 27, 27, 0.68)',
    headerBg: 'linear-gradient(180deg, #9E1C1C 0%, #631010 100%)',
    glow: '0 24px 64px rgba(239,68,68,0.42)',
  },
};

const STAT_LABEL_KO: Record<string, string> = {
  str: '무력',
  int: '지력',
  ldr: '통솔',
  agi: '민첩',
  atk: '공격',
  mag: '책략',
  def: '방어',
  hp: '병력',
  crit: '치명',
  move: '이동',
};

const WEAPON_TYPE_KO: Record<string, string> = {
  BOW: '활',
  CROSSBOW: '연노',
  THROWING_KNIFE: '비도',
  HALBERD: '극',
  GUANDAO: '언월도',
  SPEAR: '창',
  AXE: '대부',
  SWORD: '보검',
  FAN: '우선',
  TWIN_SWORD: '쌍검',
  TOME: '병법서',
  STAFF: '옥장',
  HEAVY_ARMOR: '중갑',
  LIGHT_ARMOR: '경갑',
  ROBE: '도포',
  SHIELD_ARMOR: '방패갑',
  BOOK_RELIC: '서적',
  HELMET: '투구',
  GAUNTLET: '장갑',
  SHIP: '전선',
  HORSE: '전마',
  RING: '반지',
  FLAG: '깃발',
};

interface TreasureSkillModalProps {
  template: ItemTemplate;
  initialSkillId?: string;
  compact?: boolean;
  onClose: () => void;
}

export const TreasureSkillModal: React.FC<TreasureSkillModalProps> = ({
  template,
  initialSkillId,
  compact = false,
  onClose,
}) => {
  const skillsList: TreasureSkillDef[] = template.treasureSkills ?? [];
  const [selectedId, setSelectedId] = useState<string>(
    () => initialSkillId ?? skillsList[0]?.id ?? ''
  );
  const [maxPreview, setMaxPreview] = useState(false);

  const selectedSkill =
    skillsList.find((s) => s.id === selectedId) ?? skillsList[0];
  const linkedActiveSkill = selectedSkill?.linkedSkillId
    ? SKILLS[selectedSkill.linkedSkillId]
    : undefined;

  const rarityStyle = RARITY_BADGE_STYLE[template.rarity];

  return (
    <div
      className="fixed inset-0 z-[130] bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 @sm:p-4"
      onClick={onClose}
    >
      <div
        data-testid="treasure-skill-modal"
        className="relative w-full max-w-[680px] max-h-[92%] flex flex-col rounded-md overflow-hidden border-2"
        style={{
          borderColor: rarityStyle.border,
          boxShadow: rarityStyle.glow,
          background: 'linear-gradient(180deg, #433429 0%, #33261E 100%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div
          className="flex items-center justify-between px-4 py-2 border-b shrink-0"
          style={{
            background: rarityStyle.headerBg,
            borderColor: rarityStyle.border,
          }}
        >
          <span
            className="px-1.5 py-0.5 rounded text-[10px] font-black border shrink-0"
            style={{
              color: rarityStyle.text,
              borderColor: rarityStyle.border,
              background: rarityStyle.bg,
            }}
          >
            {RARITY_KO[template.rarity]}
          </span>
          <h3 className="text-sm @sm:text-[15px] font-extrabold text-[#FFF7E6] tracking-wide truncate px-2">
            보물 스킬 · {template.name}
          </h3>
          <button
            type="button"
            aria-label="보물 스킬 닫기"
            onClick={onClose}
            className="w-6 h-6 rounded flex items-center justify-center text-[#E5C996] hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Table Body */}
        <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${compact ? 'p-2.5' : 'p-4'} space-y-3`}>
          <div className="border-y border-[#745B44] py-2">
            <div className="rounded overflow-hidden border border-[#5D4634] bg-[#2D2119]/90">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-1 px-1 py-1 bg-[#261B14] border-b border-[#6C523B] text-center">
                <div
                  className="col-span-3 @sm:col-span-2 py-1.5 rounded-xs border border-[#845E45] text-xs font-extrabold text-[#FFF2DE]"
                  style={{ background: 'linear-gradient(180deg, #6B4A37 0%, #4A3123 100%)' }}
                >
                  스킬
                </div>
                <div
                  className="col-span-2 py-1.5 rounded-xs border border-[#845E45] text-xs font-extrabold text-[#FFF2DE]"
                  style={{ background: 'linear-gradient(180deg, #6B4A37 0%, #4A3123 100%)' }}
                >
                  유형
                </div>
                <div
                  className="col-span-7 @sm:col-span-8 py-1.5 rounded-xs border border-[#845E45] text-xs font-extrabold text-[#FFF2DE]"
                  style={{ background: 'linear-gradient(180deg, #6B4A37 0%, #4A3123 100%)' }}
                >
                  스킬 설명
                </div>
              </div>

              {/* Rows */}
              <div className="divide-y divide-[#4E3B2C]">
                {skillsList.map((sk) => {
                  const isActive = sk.id === selectedSkill?.id;
                  const desc = maxPreview ? sk.maxPreviewDescription : sk.description;
                  const stageNum = maxPreview ? sk.maxStage ?? 5 : 1;
                  const displayName = sk.hasLevelSystem ? `${sk.name}(${stageNum}단계)` : sk.name;
                  const isSharedTrainingSkill = Boolean(sk.linkedSkillId?.startsWith('tg_'));
                  return (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => setSelectedId(sk.id)}
                      className={`w-full grid grid-cols-12 gap-1.5 items-center text-left transition-colors cursor-pointer ${
                        compact ? 'px-2 py-2.5' : 'px-3 py-3.5'
                      } ${
                        isActive
                          ? 'bg-[#7A2D28] text-[#FFF6EA]'
                          : 'bg-[#362820]/70 hover:bg-[#463329] text-[#EAE0D0]'
                      }`}
                    >
                      <div className="col-span-3 @sm:col-span-2 text-center">
                        <div className="text-xs @sm:text-sm font-extrabold text-[#FFF4DC]">{displayName}</div>
                        <div className="text-[10px] text-[#E6C99E]/85 mt-0.5">
                          {sk.kind === 'ACTIVE' ? '전용 액티브' : '고유 패시브'}
                          {sk.hasLevelSystem ? ` · 최대 ${sk.maxStage ?? 5}단계` : ' · 레벨 없음'}
                        </div>
                        <div className="mt-1 flex justify-center">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9.5px] font-black border ${
                              isSharedTrainingSkill
                                ? 'bg-[#1D3552] border-[#60A5FA]/70 text-[#BFDBFE]'
                                : 'bg-[#4E2318] border-[#F5B841]/70 text-[#FFE29A]'
                            }`}
                          >
                            {isSharedTrainingSkill ? '연무·보물 공용' : '아이템 전용'}
                          </span>
                        </div>
                      </div>
                      <div className="col-span-2 text-center text-xs font-bold text-[#F3DFC1]">
                        {sk.typeLabel ?? '보물'}
                      </div>
                      <div className="col-span-7 @sm:col-span-8 text-xs @sm:text-[13px] leading-relaxed font-medium">
                        {desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {linkedActiveSkill && (
            <div className="rounded border border-[#6C543D] bg-[#281D16] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#E8D7BC]">
              <span>
                연계 전투 스킬:{' '}
                <strong className="text-[#F8D072]">
                  {getSkillDisplayName(
                    linkedActiveSkill,
                    maxPreview ? selectedSkill?.maxStage ?? 5 : 1
                  )}
                </strong>
              </span>
              <span className="font-mono-num text-[#BFE5CA]">
                기력 SP {linkedActiveSkill.spCost} · 사거리 {linkedActiveSkill.range}칸 · 재사용{' '}
                {linkedActiveSkill.cooldown}턴
              </span>
            </div>
          )}
        </div>

        {/* Footer with 만렙 미리보기 toggle */}
        <div className="px-3 @sm:px-4 py-2.5 border-t border-[#5D4634] bg-[#2B2018] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            data-testid="treasure-skill-max-preview-btn"
            onClick={() => setMaxPreview((prev) => !prev)}
            className={`px-3 py-1 rounded text-xs font-extrabold border shadow cursor-pointer transition-all ${
              maxPreview
                ? 'bg-gradient-to-b from-[#E58A32] to-[#B64817] border-[#FFD37A] text-[#FFF8E8]'
                : 'bg-gradient-to-b from-[#9B3B1E] to-[#6B2111] border-[#D98245] text-[#FDE8C8] hover:brightness-110'
            }`}
          >
            {maxPreview ? '기본 설명 보기' : '만렙 미리보기'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1 rounded text-xs font-bold bg-[#4E3B2C] hover:bg-[#5E4736] border border-[#8E7052] text-[#F2E5CE] cursor-pointer"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};

interface TreasureDetailModalProps {
  template: ItemTemplate;
  ownedCount?: number;
  gold?: number;
  canBuy?: boolean;
  onBuy?: () => void;
  onInspectSkill: (skillId?: string) => void;
  onClose: () => void;
  compact?: boolean;
}

export const TreasureDetailModal: React.FC<TreasureDetailModalProps> = ({
  template,
  ownedCount = 0,
  gold,
  canBuy = false,
  onBuy,
  onInspectSkill,
  onClose,
  compact = false,
}) => {
  const { inspectItem } = useDetailInspect();
  const [showStatHelp, setShowStatHelp] = useState(false);
  const rarityMeta = RARITY_BADGE_STYLE[template.rarity];
  const treasureSkills = template.treasureSkills ?? [];
  const statEntries = Object.entries(template.baseStats).filter(
    ([, v]) => typeof v === 'number' && v !== 0
  );

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 @sm:p-4"
      onClick={onClose}
    >
      <div
        data-testid="treasure-detail-modal"
        className="relative w-full max-w-[440px] max-h-[92%] flex flex-col rounded-md overflow-hidden border-2"
        style={{
          borderColor: rarityMeta.border,
          boxShadow: rarityMeta.glow,
          background: 'linear-gradient(180deg, #423328 0%, #2F231B 100%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Ornate Bar */}
        <div
          className="flex items-center justify-between px-3.5 py-2 border-b shrink-0"
          style={{
            background: rarityMeta.headerBg,
            borderColor: rarityMeta.border,
          }}
        >
          <span
            className="px-1.5 py-0.5 rounded text-[10px] font-black border"
            style={{
              color: rarityMeta.text,
              borderColor: rarityMeta.border,
              background: rarityMeta.bg,
            }}
          >
            {RARITY_KO[template.rarity]}
          </span>
          <h3 className="text-sm font-extrabold text-[#FFF6E5] tracking-wide">
            {template.slot === 'TROOP' ? '군기' : template.slot === 'FLAG' ? '깃발' : template.slot === 'RING' ? '반지' : '보물'}
            {template.craftOnly ? ' · 제작 전용' : ''}
          </h3>
          <button
            type="button"
            aria-label="보물 상세 닫기"
            onClick={onClose}
            className="w-6 h-6 rounded flex items-center justify-center text-[#E5C996] hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'}`}>
          {/* Icon + Name + Rarity + Green Skill Pills */}
          <div className="flex items-start gap-3">
            <div className="relative p-1 rounded-lg bg-[#241810] border-2 border-[#C79C4A] shadow-inner shrink-0">
              <ItemArt
                src={template.imageUrl}
                name={template.name}
                rarity={template.rarity}
                slot={template.slot}
                weaponType={template.weaponType}
                size="lg"
                onClick={() => inspectItem(template.id)}
                title={`${template.name} 상세정보`}
              />
              <span
                title="장수 장착 가능"
                className="absolute top-0.5 left-0.5 w-4 h-4 rounded-xs bg-[#A82A22] border border-[#F2C96B]/70 flex items-center justify-center shadow"
              >
                <User className="w-2.5 h-2.5 text-[#FFF2CE]" />
              </span>
              {ownedCount > 0 && (
                <span className="absolute bottom-0.5 right-1 px-1 rounded bg-black/80 text-[10px] font-mono-num font-black text-[#FFF2CC]">
                  {ownedCount}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-extrabold text-[#F6C85F] truncate">
                  {template.name}
                </span>
                <span
                  className="px-2 py-0.5 rounded-xs text-[11px] font-black border shrink-0"
                  style={{
                    color: rarityMeta.text,
                    borderColor: rarityMeta.border,
                    background: rarityMeta.bg,
                  }}
                >
                  {RARITY_KO[template.rarity]}
                </span>
              </div>

              <div className="text-xs font-semibold text-[#EAE0CE]">
                {template.slot === 'ARMOR'
                  ? '방어구'
                  : template.slot === 'WEAPON'
                  ? '무기'
                  : template.slot === 'BOOK'
                  ? '서적'
                  : template.slot === 'HELMET'
                  ? '투구'
                  : template.slot === 'GAUNTLET'
                  ? '장갑'
                  : template.slot === 'SHIP'
                  ? '전선'
                  : template.slot === 'HORSE'
                  ? '전마'
                  : template.slot === 'RING'
                  ? '반지'
                  : template.slot === 'FLAG'
                  ? '깃발'
                  : '군기'}
                {template.weaponType ? ` · ${WEAPON_TYPE_KO[template.weaponType] ?? template.weaponType}` : ''}
              </div>

              {treasureSkills.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {treasureSkills.map((sk) => (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => onInspectSkill(sk.id)}
                      className="px-2.5 py-0.5 rounded text-xs font-extrabold text-[#F5FFF7] border border-[#4FA872] shadow-xs hover:brightness-110 active:scale-95 cursor-pointer transition-all"
                      style={{
                        background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                      }}
                    >
                      {sk.hasLevelSystem ? `${sk.name}(1단계)` : sk.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Core Stat Chips */}
          {statEntries.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {statEntries.map(([k, v]) => (
                <span
                  key={k}
                  className="px-2 py-0.5 rounded bg-[#231912] border border-[#6E563E] text-[11px] font-mono-num font-bold text-[#F5DEB0]"
                >
                  {STAT_LABEL_KO[k] ?? k.toUpperCase()} +{v}
                  {k === 'crit' ? '%' : ''}
                </span>
              ))}
            </div>
          )}

          {/* Lore Box */}
          <div className="rounded-xs border border-[#644E3B] bg-[#2C2017]/95 p-3 text-xs @sm:text-[13px] text-[#EDE3D2] leading-relaxed">
            {template.description}
          </div>

          {showStatHelp && template.weaponFeatureDesc && (
            <div className="rounded border border-[#82633D] bg-[#211710] px-3 py-2 text-[11px] text-[#F5D389] leading-relaxed">
              <strong className="block text-[#FFD97D] mb-0.5">
                {template.weaponFeatureTitle ?? '보물 전투 효과'}
              </strong>
              {template.weaponFeatureDesc}
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="px-3.5 py-2.5 border-t border-[#5D4634] bg-[#291E16] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            {treasureSkills.length > 0 && (
              <button
                type="button"
                onClick={() => onInspectSkill(treasureSkills[0]?.id)}
                className="px-3 py-1 rounded text-xs font-extrabold border border-[#B08A54] text-[#FFF1D0] hover:brightness-110 cursor-pointer"
                style={{
                  background: 'linear-gradient(180deg, #7C5C38 0%, #573E24 100%)',
                }}
              >
                보물 스킬 보기
              </button>
            )}
            <button
              type="button"
              aria-label="보물 능력 상세 도움말"
              onClick={() => setShowStatHelp((prev) => !prev)}
              className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                showStatHelp
                  ? 'bg-[#8E5B24] border-[#F5C469] text-[#FFF4CE]'
                  : 'bg-[#3C2D22] border-[#8A6D4A] text-[#E6C996] hover:text-white'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>

          {template.craftOnly ? (
            <span className="px-3 py-1 rounded bg-[#5C1A16] border border-[#EF4444]/70 text-[11px] font-extrabold text-[#FFD7C8]">
              신화 · 치소 공방 제작 전용
            </span>
          ) : onBuy ? (
            <button
              type="button"
              disabled={!canBuy}
              onClick={onBuy}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded text-xs font-extrabold border shadow ${
                canBuy
                  ? 'bg-gradient-to-b from-[#A82C21] to-[#6F1912] border-[#E7BC66] text-[#FFF3D4] hover:brightness-110 cursor-pointer'
                  : 'bg-[#463B32] border-[#6A5A4D] text-[#B6A998] cursor-not-allowed'
              }`}
            >
              <Coins className="w-3.5 h-3.5 text-[#F5C469]" />
              {template.price.toLocaleString()} 구매
              {typeof gold === 'number' && gold < template.price ? ' (은화 부족)' : ''}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1 rounded text-xs font-bold bg-[#4E3B2C] hover:bg-[#5E4736] border border-[#8E7052] text-[#F2E5CE] cursor-pointer"
            >
              닫기
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
