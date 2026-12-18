import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Compass,
  Crown,
  Flag,
  Heart,
  Shield,
  Sparkles,
  Swords,
  User,
  Users,
  X,
} from 'lucide-react';
import { BOSS_SKILL_MECHANICS } from '../data/bossMechanicsData';
import { COMMAND_SEALS } from '../data/commandSeals';
import {
  CASTLE_BUILDINGS,
  COMBO_SKILLS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  FORMATION_WEAPON_DEFS,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  HORSE_COMBAT_SKILLS,
  ITEM_TEMPLATES,
  ORB_DEFS,
  SKILLS,
  SUPPLY_ART,
  TERRAIN_INFO,
  TRAITS,
  TROOP_CLASSES,
  WEATHER_INFO,
  getMasterBaseTrait,
  getMasterBiography,
  getMasterSkillMeta,
  isMasterEligibleHero,
} from '../data/gameData';
import { getCharacterChronicle } from '../data/heroBiographies';
import { MASTER_EMBLEM_MAP } from '../data/masterEmblems';
import { SPECIAL_REGIMENT_MAP } from '../data/specialRegiments';
import { SPECIAL_TALISMAN_MAP } from '../data/specialTalismans';
import { STRATEGIC_FLAG_MAP } from '../data/strategicFlags';
import {
  HERO_STAT_SHOP_ITEMS,
  RPG_TRAIT_DEFS,
  TRAINING_BATTLEFIELDS,
  TRAINING_BATTLEFIELD_BUFFS,
  TRAINING_SUPPLIES,
  getArmyRpgTraitTotals,
  getHeroStatShopCost,
  getRpgTraitUpgradeCost,
} from '../data/trainingOverhaulData';
import { WAR_ARTS } from '../data/warArts';
import { InspectTarget, useDetailInspect } from '../context/DetailInspectContext';
import {
  CoreStats,
  Faction,
  FormationId,
  HeroInstance,
  ItemSlot,
  MasterTreasureSlotId,
  OrbGrade,
  Rarity,
  SkillDef,
  TroopFamily,
} from '../types/game';
import {
  EQUIPMENT_SET_DEFS,
  HORSE_GRADE_META,
  HORSE_SKILL_MAP,
  HORSE_TIER_META,
  INITIAL_GRADE_SKILL_SLOTS,
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  evaluateEquipmentSetResonance,
  getFormationWeaponUpgradeCost,
  getGongsunMasterRank,
  getHeroActiveTroopClass,
  getHeroAssignedCommandSeal,
  getHeroAssignedHorse,
  getHeroAssignedSpecialRegiment,
  getHeroAssignedStrategicFlag,
  getHeroAssignedWarArt,
  getHeroHorseBonuses,
  getHeroHorseGrantedSkillIds,
  getHeroOwnedSkillMap,
  resolveHorseTier,
  getHeroRivalSynergies,
  getItemUpgradeCost,
  getMasterTreasureEffectiveStats,
  getSkillDisplayName,
  getSkillEffectDetails,
  normalizeHeroBaseSkills,
  resolveHeroEffectiveFormation,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import {
  SUPPRESSION_TIER_META,
  ensureThreeSuppressionAffixes,
  getTranscendentTierLabel,
} from '../utils/debuffSuppressionAffixes';
import { getHeroDomesticStats, getHeroLoyalty } from '../systems/rpg/heroGrowthSystem';
import { HERO_JOB_DEFS, normalizeHeroDomesticProfile } from '../systems/rpg/heroJobSystem';
import { FormationShapeIcon } from './BattleFormationSprite';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { OrbArt } from './OrbArt';
import { SmartImg } from './SmartImg';
import { TroopCardArt } from './TroopArt';

const RARITY_KO: Record<Rarity, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
  MYTHIC: '신화',
};

const RARITY_COLOR: Record<Rarity, string> = {
  COMMON: '#94A3B8',
  RARE: '#60A5FA',
  EPIC: '#C084FC',
  LEGENDARY: '#F59E0B',
  MYTHIC: '#F87171',
};

const SLOT_KO: Record<ItemSlot, string> = {
  WEAPON: '무기',
  ARMOR: '방어구',
  BOOK: '병법서',
  HELMET: '투구',
  GAUNTLET: '장갑',
  SHIP: '전함',
  HORSE: '전마',
  RING: '반지',
  FLAG: '군기',
  TROOP: '부대',
};

const FAMILY_KO: Record<TroopFamily, string> = {
  SPEAR: '창병',
  CAVALRY: '기병',
  ARCHER: '궁병',
  STRATEGIST: '책사',
  GUARDIAN: '방패병',
};

const FACTION_META_KO: Record<Faction, { label: string; color: string }> = {
  SHU: { label: '촉한', color: '#5ED098' },
  WEI: { label: '조위', color: '#63B3ED' },
  WU: { label: '동오', color: '#F57A65' },
  WARLORD: { label: '군웅', color: '#D4A853' },
};

const ORB_GRADE_LIST: OrbGrade[] = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];

const SKILL_TYPE_KO: Record<SkillDef['type'], { label: string; color: string }> = {
  PHYSICAL: { label: '물리 무예', color: '#F97316' },
  STRATAGEM: { label: '책략 술법', color: '#38BDF8' },
  SUPPORT: { label: '지원·강화', color: '#A855F7' },
  HEAL: { label: '회복·치유', color: '#4ADE80' },
};

const STAT_LABEL_KO: Record<string, string> = {
  str: '무력',
  int: '지력',
  ldr: '통솔',
  agi: '민첩',
  atk: '물리공격',
  mag: '책략위력',
  def: '방어력',
  magDef: '마법방어',
  hp: '병력',
  crit: '치명타',
  critDmgPct: '치명타피해',
  evade: '회피',
  move: '이동',
  startSp: '개전 SP',
  defPiercePct: '방어관통',
  dmgTakenReductionPct: '피해감소',
  counterDmgPct: '반격피해',
  lifestealPct: '흡혈',
  specialSkillPct: '비전위력',
};

const STAT_SHOP_THUMB: Record<string, string> = {
  STR: SUPPLY_ART.book,
  INT: '/src/assets/images/item_supply_scroll_1795745303079.jpg',
  LDR: SUPPLY_ART.jadeSeal,
  AGI: SUPPLY_ART.flagLightCav,
  HP: '/src/assets/images/item_supply_wine_1795745304200.jpg',
  ATK: '/src/assets/images/wpn_qinglong_guandao_1795913690251.jpg',
  MAG: '/src/assets/images/tr_book_taiping_1795968392591.jpg',
  DEF: '/src/assets/images/arm_myeonggwang_plate_1795964721180.jpg',
};

const MASTER_TREASURE_SLOT_ART: Record<MasterTreasureSlotId, string> = {
  myeonggeom: '/src/assets/images/wpn_twin_swords_1795913693188.jpg',
  gitteol: SUPPLY_ART.flagHeavyCav,
  bomu: '/src/assets/images/arm_xuanhuang_sacred_plate_1797000110729.jpg',
  mokgeori: SUPPLY_ART.jadeSeal,
};

function makePreviewHeroInstance(heroId: string): HeroInstance {
  const tpl = HERO_TEMPLATES[heroId] ?? Object.values(HERO_TEMPLATES)[0];
  const baseSkillIds = normalizeHeroBaseSkills({
    id: tpl.id,
    troopClass: tpl.defaultClass,
    baseSkillIds: undefined,
  });
  return {
    id: tpl.id,
    level: 1,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: tpl.baseGrade === 'EX' ? 5 : tpl.baseGrade === 'S' ? 4 : tpl.baseGrade === 'A' ? 3 : 2,
    elementLevel: 1,
    affection: 0,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    equippedItems: {},
    baseSkillIds,
    gradeSkillSlots: { ...INITIAL_GRADE_SKILL_SLOTS },
    equippedSkillIds: [],
    learnedSkillIds: [],
    skillLevels: Object.fromEntries(baseSkillIds.map((s) => [s, 1])),
    activeTraits: [...tpl.innateTraits],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
  };
}

function formatBonusPairs(bonuses: Record<string, unknown>): { label: string; value: string }[] {
  const out: { label: string; value: string }[] = [];
  for (const [k, v] of Object.entries(bonuses)) {
    if (typeof v !== 'number' || v === 0) continue;
    const label = STAT_LABEL_KO[k] ?? k;
    const isPct = k.endsWith('Pct') || k === 'crit' || k === 'critBonus' || k === 'evade' || k === 'evadeBonus';
    out.push({
      label,
      value: `${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}${isPct ? '%' : ''}`,
    });
  }
  return out;
}

export const GlobalDetailModal: React.FC = () => {
  const { stack, popInspect, closeInspect, inspectTarget, save, onSelectHeroInRoster } =
    useDetailInspect();
  const active: InspectTarget | undefined = stack[stack.length - 1];
  const [heroTab, setHeroTab] = useState<'OVERVIEW' | 'EQUIP' | 'BIO'>('OVERVIEW');

  useEffect(() => {
    setHeroTab('OVERVIEW');
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (stack.length > 1) popInspect();
        else closeInspect();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, stack.length, popInspect, closeInspect]);

  if (!active) return null;

  let headerTitle = '상세 정보';
  let headerSub = '';
  let accentColor = '#E5BC66';

  if (active.kind === 'HERO') {
    const tpl = HERO_TEMPLATES[active.heroId];
    headerTitle = tpl ? `${tpl.name}${tpl.courtesyName ? ` (${tpl.courtesyName})` : ''}` : '장수 정보';
    headerSub = tpl?.title ?? '';
    accentColor = tpl ? ELEMENT_INFO[tpl.element].color : '#E5BC66';
  } else if (active.kind === 'ENEMY') {
    const tpl = ENEMY_TEMPLATES[active.enemyId];
    headerTitle = active.customName ?? tpl?.name ?? '적장 정보';
    headerSub = active.customTitle ?? tpl?.title ?? '';
    accentColor = active.isBoss ? '#F87171' : '#FB923C';
  } else if (active.kind === 'ITEM') {
    const tpl = ITEM_TEMPLATES[active.templateId];
    headerTitle = tpl?.name ?? '보물·장비 상세';
    headerSub = tpl ? `${RARITY_KO[tpl.rarity]} · ${SLOT_KO[tpl.slot]}` : '';
    accentColor = tpl ? RARITY_COLOR[tpl.rarity] : '#E5BC66';
  } else if (active.kind === 'SKILL') {
    const sk = SKILLS[active.skillId];
    headerTitle = sk ? getSkillDisplayName(sk, active.level ?? 1) : '무예·책략 상세';
    headerSub = sk ? SKILL_TYPE_KO[sk.type].label : '';
    accentColor = sk ? ELEMENT_INFO[sk.element].color : '#38BDF8';
  } else if (active.kind === 'COMBO_SKILL') {
    const cb = COMBO_SKILLS.find((c) => c.id === active.comboId);
    headerTitle = cb?.name ?? '인연 합동기';
    headerSub = '협동 합동기';
    accentColor = cb ? ELEMENT_INFO[cb.element].color : '#F59E0B';
  } else if (active.kind === 'TRAINING_SUPPLY') {
    const sup = TRAINING_SUPPLIES[active.supplyId];
    headerTitle = sup?.name ?? '연무 보급품';
    headerSub = sup?.subtitle ?? '';
    accentColor = '#6AD19E';
  } else if (active.kind === 'TRAINING_BATTLEFIELD') {
    const bf = TRAINING_BATTLEFIELDS.find((b) => b.id === active.battlefieldId);
    headerTitle = bf?.name ?? '연무 특설 전장';
    headerSub = bf?.subtitle ?? '';
    accentColor = '#F59E0B';
  } else if (active.kind === 'ORB') {
    const orb = ORB_DEFS[active.grade];
    headerTitle = `${orb.name} (${orb.hanja})`;
    headerSub = '성혼보주 등급 안내';
    accentColor = orb.accentColor;
  } else if (active.kind === 'FORMATION') {
    const form = FORMATIONS[active.formationId];
    headerTitle = form?.name ?? '진형 정보';
    headerSub = form?.subtitle ?? '';
    accentColor = '#60A5FA';
  } else if (active.kind === 'FORMATION_WEAPON') {
    const fw = FORMATION_WEAPON_DEFS.find((w) => w.id === active.weaponId);
    headerTitle = fw ? `${fw.name} (${fw.hanja})` : '병기 정보';
    headerSub = fw?.categoryLabel ?? '';
    accentColor = fw?.accentColor ?? '#F59E0B';
  } else if (active.kind === 'RPG_TRAIT') {
    const tr = RPG_TRAIT_DEFS.find((t) => t.id === active.traitId);
    headerTitle = tr ? `${tr.name} (${tr.hanja})` : '특성 강화';
    headerSub = '연무 증표 영구 특성';
    accentColor = '#E5BC66';
  } else if (active.kind === 'STAT_SHOP') {
    const st = HERO_STAT_SHOP_ITEMS.find((s) => s.key === active.statKey);
    headerTitle = st ? `${st.name} (${st.hanja})` : '전군 교범';
    headerSub = st?.perLevelLabel ?? '';
    accentColor = '#75D488';
  } else if (active.kind === 'TROOP_CLASS') {
    const cls = TROOP_CLASSES[active.classId];
    headerTitle = cls ? `${cls.name} (${cls.hanja})` : '병종 정보';
    headerSub = cls ? `${FAMILY_KO[cls.family]} · ${cls.tier}티어` : '';
    accentColor = '#D4A853';
  } else if (active.kind === 'SPECIAL_REGIMENT') {
    const reg = SPECIAL_REGIMENT_MAP[active.regimentId];
    headerTitle = reg ? `${reg.name} (${reg.hanja})` : '특수 부대';
    headerSub = reg?.systemRole ?? '';
    accentColor = '#55B985';
  } else if (active.kind === 'STRATEGIC_FLAG') {
    const flag = STRATEGIC_FLAG_MAP[active.flagId];
    headerTitle = flag ? `${flag.name} (${flag.hanja})` : '전장 대장기';
    headerSub = flag?.flagRoleLabel ?? '';
    accentColor = flag?.rarityColor ?? '#E5BC66';
  } else if (active.kind === 'WAR_ART') {
    const art = WAR_ARTS.find((w) => w.id === active.warArtId);
    headerTitle = art ? `${art.name} (${art.hanja})` : '비전 병서';
    headerSub = art?.artRoleLabel ?? '';
    accentColor = art?.rarityColor ?? '#6AD19E';
  } else if (active.kind === 'COMMAND_SEAL') {
    const seal = COMMAND_SEALS.find((s) => s.id === active.sealId);
    headerTitle = seal ? `${seal.name} (${seal.hanja})` : '병부 인장';
    headerSub = seal?.sealRoleLabel ?? '';
    accentColor = seal?.rarityColor ?? '#F59E0B';
  } else if (active.kind === 'MASTER_EMBLEM') {
    const emb = MASTER_EMBLEM_MAP[active.emblemId];
    headerTitle = emb ? `${emb.name} (${emb.hanja})` : '명장 훈장';
    headerSub = emb?.roleTag ?? '';
    accentColor = emb?.accentColor ?? '#F59E0B';
  } else if (active.kind === 'SPECIAL_TALISMAN') {
    const tal = SPECIAL_TALISMAN_MAP[active.talismanId];
    headerTitle = tal ? `${tal.name} (${tal.hanja})` : '특수 부적';
    headerSub = tal?.subtitle ?? '';
    accentColor = tal?.accentColor ?? '#67E8F9';
  } else if (active.kind === 'HORSE') {
    const hTier = resolveHorseTier(active.horse);
    headerTitle = active.horse.name;
    headerSub = `${HORSE_TIER_META[hTier].label} · ${active.horse.breedName} · ${HORSE_GRADE_META[active.horse.grade].label}`;
    accentColor = hTier === 'CHEONMA' ? HORSE_TIER_META.CHEONMA.color : HORSE_GRADE_META[active.horse.grade].color;
  } else if (active.kind === 'MASTER_TREASURE') {
    const slotId = active.treasure?.slotId ?? active.slotId ?? 'myeonggeom';
    headerTitle = active.treasure?.name ?? `${slotId} 명장 보물`;
    headerSub = active.treasure ? `+${active.treasure.enhancementLevel} 강화 · ${active.treasure.qualityLabel}` : '치소 명장 보물';
    accentColor = '#F59E0B';
  } else if (active.kind === 'BUILDING') {
    const b = CASTLE_BUILDINGS[active.buildingId];
    headerTitle = b?.name ?? '치소 시설';
    headerSub = b?.category ?? '';
    accentColor = '#E5BC66';
  } else if (active.kind === 'GENERIC') {
    headerTitle = active.title;
    headerSub = active.subtitle ?? '';
    accentColor = active.accentColor ?? '#E5BC66';
  }

  return (
    <div
      data-testid="global-detail-modal"
      className="fixed inset-0 z-[130] bg-black/75 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
      onClick={closeInspect}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[540px] max-h-[92%] flex flex-col rounded-xl border-2 bg-[#16110C] shadow-[0_24px_64px_rgba(0,0,0,0.92)] overflow-hidden"
        style={{ borderColor: accentColor }}
      >
        {/* Modal Header */}
        <div
          className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0"
          style={{
            background: `linear-gradient(135deg, ${accentColor}26 0%, #1F160F 65%, #140F0B 100%)`,
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            {stack.length > 1 && (
              <button
                type="button"
                onClick={popInspect}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/40 hover:bg-black/60 border border-white/15 text-[11px] font-bold text-[#F5DFAD] cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                이전
              </button>
            )}
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-[#FFF4DC] truncate">
                {headerTitle}
              </h3>
              {headerSub && (
                <p className="text-[11px] font-semibold text-[#D6C3A3] truncate">{headerSub}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label="상세정보 닫기"
            onClick={closeInspect}
            className="w-7 h-7 rounded-md bg-black/35 hover:bg-black/60 border border-white/15 flex items-center justify-center text-[#E5C996] hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 space-y-3 text-xs text-[#E8DAC0]">
          {/* ======================== HERO DETAIL ======================== */}
          {active.kind === 'HERO' && (() => {
            const tpl = HERO_TEMPLATES[active.heroId];
            if (!tpl) return <p className="text-[#C8B89A]">장수 정보를 찾을 수 없습니다.</p>;
            const ownedHero = save?.roster?.[tpl.id];
            const isOwned = Boolean(ownedHero);
            const previewHero = ownedHero ?? makePreviewHeroInstance(tpl.id);
            const inventory = save?.inventory ?? [];
            const activeClassId = getHeroActiveTroopClass(previewHero, inventory);
            const troopDef = TROOP_CLASSES[activeClassId] ?? TROOP_CLASSES[tpl.defaultClass];
            const elem = ELEMENT_INFO[tpl.element];
            const faction = FACTION_META_KO[tpl.faction];
            const masterEligible = isMasterEligibleHero(tpl.id);
            const masterRank = ownedHero ? getGongsunMasterRank(ownedHero) : 0;
            const portraitUrl = resolveHeroPortraitUrl(previewHero, {
              inventory,
              specialRegiments: save?.specialRegiments,
              fallbackUrl: tpl.portraitUrl,
            });
            const formationId = resolveHeroEffectiveFormation(previewHero);
            const formationDef = FORMATIONS[formationId];

            const evalRes = calculateHeroCoreAndDerived(previewHero, inventory, save?.buildings, {
              formationId,
              formationLevel: save?.formationLevels?.[formationId] ?? 1,
              roster: save?.roster,
              bonds: save?.bonds,
              deployedIds: save?.deployedIds,
              activeCitadelEdicts: save?.activeCitadelEdicts,
              specialRegiments: save?.specialRegiments,
              strategicFlags: save?.strategicFlags,
              warArts: save?.warArts,
              commandSeals: save?.commandSeals,
              horses: save?.horses,
              masterTreasures: save?.masterTreasures,
              equippedMasterTreasures: save?.equippedMasterTreasures,
              rpgTraitLevels: save?.rpgTraitLevels,
              heroStatShopLevels: save?.heroStatShopLevels,
              formationWeaponLevels: save?.formationWeaponLevels,
              formationWeaponGeuksal: save?.formationWeaponGeuksal,
              formationGrades: save?.formationGrades,
              masterEmblems: save?.masterEmblems,
              specialTalismans: save?.specialTalismans,
              threeExcellencies: save?.threeExcellencies,
            });

            const assignedReg = ownedHero
              ? getHeroAssignedSpecialRegiment(ownedHero.id, save?.specialRegiments)
              : undefined;
            const assignedFlag = ownedHero
              ? getHeroAssignedStrategicFlag(ownedHero.id, save?.strategicFlags)
              : undefined;
            const assignedArt = ownedHero
              ? getHeroAssignedWarArt(ownedHero.id, save?.warArts)
              : undefined;
            const assignedSeal = ownedHero
              ? getHeroAssignedCommandSeal(ownedHero.id, save?.commandSeals)
              : undefined;
            const assignedHorse = ownedHero
              ? getHeroAssignedHorse(ownedHero.id, save?.horses)
              : undefined;

            const ownedSkillLevels = previewHero.skillLevels ?? {};
            const skillEntries = Array.from(
              new Set([
                ...normalizeHeroBaseSkills(previewHero),
                ...previewHero.equippedSkillIds,
                ...(previewHero.equippedTrainingSkillIds ?? []),
              ])
            )
              .map((sid) => ({ id: sid, def: SKILLS[sid], lv: ownedSkillLevels[sid] ?? 1 }))
              .filter((e) => Boolean(e.def));

            const bondsForHero = Object.entries(HISTORICAL_BONDS)
              .filter(([pairKey]) => pairKey.split('::').includes(tpl.id))
              .map(([pairKey, b]) => {
                const [id1, id2] = pairKey.split('::');
                const partnerId = id1 === tpl.id ? id2 : id1;
                return { pairKey, partnerId, ...b };
              });
            const comboList = COMBO_SKILLS.filter((c) => c.heroPair.includes(tpl.id));
            const rivalEntry = getHeroRivalSynergies(
              tpl.id,
              save?.roster,
              save?.bonds,
              save?.deployedIds
            ).primaryRival;

            const equippedSlots = Object.entries(previewHero.equippedItems ?? {})
              .map(([slot, instId]) => {
                const inst = inventory.find((i) => i.instanceId === instId);
                const itemTpl = inst ? ITEM_TEMPLATES[inst.templateId] : undefined;
                return inst && itemTpl ? { slot: slot as ItemSlot, inst, itemTpl } : null;
              })
              .filter((x): x is NonNullable<typeof x> => Boolean(x));

            return (
              <div className="space-y-3">
                {/* Top Identity Row */}
                <div className="flex gap-2.5 sm:gap-3 items-start rounded-lg border border-[#5A442C] bg-[#1F1711] p-2.5 sm:p-3">
                  <div className="w-16 sm:w-24 aspect-[3/4] rounded-lg overflow-hidden border-2 border-[#C89B4F] bg-[#100C09] shrink-0 shadow-lg">
                    <SmartImg
                      src={portraitUrl}
                      alt={tpl.name}
                      style={getPortraitImgStyle(portraitUrl, 'tall')}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="px-2 py-0.5 rounded text-[10.5px] font-black border"
                        style={{
                          borderColor: `${elem.color}88`,
                          backgroundColor: `${elem.color}22`,
                          color: elem.color,
                        }}
                      >
                        {elem.name}({elem.hanja})
                      </span>
                      {faction && (
                        <span
                          className="px-2 py-0.5 rounded text-[10.5px] font-bold border"
                          style={{
                            borderColor: `${faction.color}88`,
                            backgroundColor: `${faction.color}22`,
                            color: '#FAF0DC',
                          }}
                        >
                          {faction.label}
                        </span>
                      )}
                      {masterEligible && (
                        <span className="px-2 py-0.5 rounded text-[10.5px] font-black bg-[#6E4916] border border-[#E5BC66] text-[#FFF3D4]">
                          {masterRank >= 1 ? `명장 ${masterRank}성` : '특별 명장'}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                          isOwned
                            ? 'bg-[#1D4A31] text-[#9CF2C1] border border-[#4CA97E]/60'
                            : 'bg-[#2B2118] text-[#D8C7A8] border border-[#6E563B]'
                        }`}
                      >
                        {isOwned ? `보유 중 · Lv.${previewHero.level}` : `미보유 (기본 ${tpl.baseGrade}급 미리보기)`}
                      </span>
                    </div>

                    <p className="text-[11.5px] italic text-[#F5DFAD]">“{tpl.quote}”</p>

                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          inspectTarget({ kind: 'TROOP_CLASS', classId: troopDef.id, heroId: tpl.id })
                        }
                        className="text-left px-2 py-1 rounded bg-[#140F0B] hover:bg-[#241A12] border border-[#56412B] cursor-pointer"
                      >
                        <div className="text-[9.5px] text-[#B7A68F]">병종 (클릭 상세)</div>
                        <div className="text-[11px] font-bold text-[#9CF2C1] truncate">
                          {troopDef.name} ({FAMILY_KO[troopDef.family]})
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => inspectTarget({ kind: 'FORMATION', formationId })}
                        className="text-left px-2 py-1 rounded bg-[#140F0B] hover:bg-[#241A12] border border-[#56412B] cursor-pointer"
                      >
                        <div className="text-[9.5px] text-[#B7A68F]">적용 진형 (클릭 상세)</div>
                        <div className="text-[11px] font-bold text-[#89C8FF] truncate">
                          {formationDef?.name ?? formationId}
                        </div>
                      </button>
                    </div>

                    {isOwned && onSelectHeroInRoster && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectHeroInRoster(tpl.id);
                          closeInspect();
                        }}
                        className="mt-1 px-2.5 py-1 rounded bg-gradient-to-b from-[#D4A853] to-[#9B7228] text-[#140F0A] text-[11px] font-black cursor-pointer hover:brightness-110"
                      >
                        장수 관리 화면에서 바로 보기 →
                      </button>
                    )}
                  </div>
                </div>

                {/* Inner Tabs */}
                <div className="grid grid-cols-3 gap-1 bg-[#110D0A] p-1 rounded-lg border border-[#3C2D20]">
                  {(
                    [
                      ['OVERVIEW', '능력치 · 무예'],
                      ['EQUIP', '장비 · 편제'],
                      ['BIO', '열전 · 인연'],
                    ] as const
                  ).map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setHeroTab(k)}
                      className={`py-1.5 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                        heroTab === k
                          ? 'bg-[#4E3823] text-[#FFF3D4] border border-[#C89B4F]/70'
                          : 'text-[#B5A38A] hover:text-white'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                {heroTab === 'OVERVIEW' && (
                  <>
                    {/* Core + Derived Combat Stats */}
                    <div className="rounded-lg border border-[#453425] bg-[#1D150F] p-2.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#F5D689]">
                          {isOwned ? '실전 종합 능력치' : 'Lv.1 기본 능력치 (육성 시 대폭 상승)'}
                        </span>
                        <span className="font-mono-num text-[10.5px] text-[#C8B89A]">
                          무력 {evalRes.core.str} · 지력 {evalRes.core.int} · 통솔 {evalRes.core.ldr} · 민첩 {evalRes.core.agi}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 text-[11px] font-mono-num">
                        {[
                          ['병력 HP', evalRes.derived.maxHp.toLocaleString(), '#7EE8A5'],
                          ['기력 SP', evalRes.derived.maxSp.toLocaleString(), '#78C2FF'],
                          ['물리공격', evalRes.derived.atk.toLocaleString(), '#FDBA74'],
                          ['책략위력', evalRes.derived.mag.toLocaleString(), '#93C5FD'],
                          ['물리방어', evalRes.derived.def.toLocaleString(), '#E5DECE'],
                          ['마법방어', (evalRes.derived.magDef ?? 0).toLocaleString(), '#C4B5FD'],
                          ['치명타', `${evalRes.derived.critRate}%`, '#FDE047'],
                          ['회피율', `${evalRes.derived.evadeRate}%`, '#86EFAC'],
                        ].map(([k, v, col]) => (
                          <div key={String(k)} className="px-2 py-1 rounded bg-[#130E0A] border border-[#36281D]">
                            <div className="text-[9.5px] text-[#A8967E]">{k}</div>
                            <div className="font-bold" style={{ color: String(col) }}>
                              {v}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="text-[10.5px] text-[#B8A68C] flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>이동력 {evalRes.derived.moveRange}칸</span>
                        <span>사거리 {evalRes.derived.attackRange}칸</span>
                        <span>피해감소 {evalRes.derived.dmgReductionPct ?? 0}%</span>
                        <span>치명피해 {evalRes.derived.critDmgPct ?? 150}%</span>
                      </div>
                      {isOwned && (() => {
                        const dom = getHeroDomesticStats(previewHero);
                        const prof = normalizeHeroDomesticProfile(previewHero.domesticProfile);
                        const jobDef = prof.jobId ? HERO_JOB_DEFS[prof.jobId] : null;
                        const tTier = previewHero.transcendentAwakening?.tier ?? 0;
                        return (
                          <div className="pt-1.5 border-t border-[#3B2C1F] flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#DFCAA2]">
                            <span>
                              정치 {dom.pol} · 매력 {dom.chr} · 충성 {getHeroLoyalty(previewHero)} · 직무{' '}
                              <strong className="text-[#9CF2C1]">{jobDef ? `${jobDef.name} Lv.${prof.jobLevel}` : '미배치'}</strong>
                            </span>
                            {tTier > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-[#3A2811] border border-[#F59E0B] text-[#FFE08A] font-bold">
                                ★ {getTranscendentTierLabel(tTier)}
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Troop Aptitude */}
                    <div className="rounded-lg border border-[#453425] bg-[#1D150F] p-2.5 space-y-1.5">
                      <div className="font-bold text-[#DFCAA2]">병종 적성 & 보유 특성</div>
                      <div className="flex flex-wrap gap-1.5">
                        {(Object.entries(tpl.aptitude) as [TroopFamily, string][]).map(([fam, gr]) => (
                          <span
                            key={fam}
                            className="px-2 py-0.5 rounded bg-[#120D09] border border-[#4A3828] text-[10.5px] font-bold"
                          >
                            {FAMILY_KO[fam]}{' '}
                            <strong
                              className={
                                gr === 'S'
                                  ? 'text-[#FF8D72]'
                                  : gr === 'A'
                                  ? 'text-[#D8B4FE]'
                                  : 'text-[#93C5FD]'
                              }
                            >
                              {gr}
                            </strong>
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {tpl.innateTraits.map((tr) => {
                          const trDef = TRAITS[tr];
                          return (
                            <button
                              key={tr}
                              type="button"
                              onClick={() =>
                                trDef &&
                                inspectTarget({
                                  kind: 'GENERIC',
                                  title: trDef.name,
                                  badge: '고유 특성',
                                  accentColor: '#F5D689',
                                  summary: trDef.description,
                                  details: [`전투 효과: ${trDef.combatEffectLabel}`, `보유 장수: ${tpl.name}`],
                                })
                              }
                              title={trDef ? `${trDef.combatEffectLabel} — ${trDef.description}` : tr}
                              className="px-2 py-0.5 rounded bg-[#2B1F14] hover:bg-[#3A2A1B] border border-[#8A693A] text-[10.5px] text-[#F5DFAD] cursor-pointer transition-colors"
                            >
                              고유특성: {trDef ? `${trDef.name} (${trDef.combatEffectLabel})` : tr}
                            </button>
                          );
                        })}
                        {tpl.awakenableTraits.map((tr) => {
                          const trDef = TRAITS[tr];
                          return (
                            <button
                              key={tr}
                              type="button"
                              onClick={() =>
                                trDef &&
                                inspectTarget({
                                  kind: 'GENERIC',
                                  title: trDef.name,
                                  badge: '각성 가능 특성',
                                  accentColor: '#DFC4FF',
                                  summary: trDef.description,
                                  details: [`전투 효과: ${trDef.combatEffectLabel}`, '해금 조건: B등급 승급 또는 Lv.4 달성'],
                                })
                              }
                              title={trDef ? `${trDef.combatEffectLabel} — ${trDef.description}` : tr}
                              className="px-2 py-0.5 rounded bg-[#1F172B] hover:bg-[#2B203D] border border-[#7E57C2] text-[10.5px] text-[#DFC4FF] cursor-pointer transition-colors"
                            >
                              각성특성: {trDef ? `${trDef.name} (${trDef.combatEffectLabel})` : tr}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Skills (Clickable) */}
                    <div className="rounded-lg border border-[#453425] bg-[#1D150F] p-2.5 space-y-1.5">
                      <div className="font-bold text-[#F5D689] flex items-center justify-between">
                        <span>고유 · 장착 무예·책략 ({skillEntries.length})</span>
                        <span className="text-[10px] font-normal text-[#B8A68C]">누르면 스킬 상세 확인</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {skillEntries.map(({ id, def, lv }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() =>
                              inspectTarget({ kind: 'SKILL', skillId: id, level: lv, heroId: tpl.id })
                            }
                            className="text-left p-2 rounded-lg bg-[#130E0A] hover:bg-[#231911] border border-[#493727] hover:border-[#C89B4F] transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-[#FAF0DC] truncate">
                                {getSkillDisplayName(def, lv)}
                              </span>
                              <span
                                className="text-[10px] font-bold shrink-0"
                                style={{ color: SKILL_TYPE_KO[def.type].color }}
                              >
                                SP {def.spCost}
                              </span>
                            </div>
                            <p className="text-[10px] text-[#B8A68C] line-clamp-1 mt-0.5">
                              {def.description}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {heroTab === 'EQUIP' && (
                  <div className="space-y-2.5">
                    {/* Equipped Items */}
                    <div className="rounded-lg border border-[#453425] bg-[#1D150F] p-2.5 space-y-2">
                      <div className="font-bold text-[#F5D689]">착용 장비 · 보물</div>
                      {equippedSlots.length === 0 ? (
                        <p className="text-[11px] text-[#9E8E78]">
                          {isOwned ? '현재 착용 중인 장비가 없습니다.' : '미보유 장수입니다.'}
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {equippedSlots.map(({ slot, inst, itemTpl }) => (
                            <button
                              key={inst.instanceId}
                              type="button"
                              onClick={() =>
                                inspectTarget({
                                  kind: 'ITEM',
                                  templateId: itemTpl.id,
                                  instance: inst,
                                  ownerHeroId: tpl.id,
                                })
                              }
                              className="flex items-center gap-2 p-1.5 rounded-lg bg-[#130E0A] hover:bg-[#231911] border border-[#4A3828] hover:border-[#E5BC66] text-left cursor-pointer"
                            >
                              <ItemArt
                                src={itemTpl.imageUrl}
                                name={itemTpl.name}
                                rarity={itemTpl.rarity}
                                slot={itemTpl.slot}
                                weaponType={itemTpl.weaponType}
                                size="sm"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-[10px] text-[#A8967E]">{SLOT_KO[slot]}</div>
                                <div
                                  className="font-bold truncate"
                                  style={{ color: RARITY_COLOR[itemTpl.rarity] }}
                                >
                                  {itemTpl.name}
                                  {(inst.upgradeLevel ?? 0) > 0 ? ` +${inst.upgradeLevel}` : ''}
                                  {(inst.mythicEnhanceLevel ?? 0) > 0 ? ` [극한+${inst.mythicEnhanceLevel}]` : ''}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Regiment / Flag / WarArt / Seal / Horse */}
                    <div className="rounded-lg border border-[#453425] bg-[#1D150F] p-2.5 space-y-2">
                      <div className="font-bold text-[#9CF2C1]">특수 편제 · 군기 · 병서 · 전마</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {assignedReg && (
                          <button
                            type="button"
                            onClick={() =>
                              inspectTarget({ kind: 'SPECIAL_REGIMENT', regimentId: assignedReg.def.id })
                            }
                            className="flex items-center gap-2 p-1.5 rounded bg-[#130E0A] hover:bg-[#1E261F] border border-[#486B55] text-left cursor-pointer"
                          >
                            <SmartImg
                              src={assignedReg.def.imageUrl}
                              alt={assignedReg.def.name}
                              className="w-9 h-9 rounded object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-[9.5px] text-[#8CE6B4]">특수부대 Lv.{assignedReg.state.level}</div>
                              <div className="font-bold truncate">{assignedReg.def.name}</div>
                            </div>
                          </button>
                        )}
                        {assignedFlag && (
                          <button
                            type="button"
                            onClick={() =>
                              inspectTarget({ kind: 'STRATEGIC_FLAG', flagId: assignedFlag.def.id })
                            }
                            className="flex items-center gap-2 p-1.5 rounded bg-[#130E0A] hover:bg-[#261F13] border border-[#7D6333] text-left cursor-pointer"
                          >
                            <SmartImg
                              src={assignedFlag.def.imageUrl}
                              alt={assignedFlag.def.name}
                              className="w-9 h-9 rounded object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-[9.5px] text-[#F5D689]">전략 깃발 Lv.{assignedFlag.state.level}</div>
                              <div className="font-bold truncate">{assignedFlag.def.name}</div>
                            </div>
                          </button>
                        )}
                        {assignedArt && (
                          <button
                            type="button"
                            onClick={() =>
                              inspectTarget({ kind: 'WAR_ART', warArtId: assignedArt.def.id })
                            }
                            className="flex items-center gap-2 p-1.5 rounded bg-[#130E0A] hover:bg-[#182622] border border-[#447560] text-left cursor-pointer"
                          >
                            <SmartImg
                              src={assignedArt.def.imageUrl}
                              alt={assignedArt.def.name}
                              className="w-9 h-9 rounded object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-[9.5px] text-[#6AD19E]">비전 서책 Lv.{assignedArt.state.level}</div>
                              <div className="font-bold truncate">{assignedArt.def.name}</div>
                            </div>
                          </button>
                        )}
                        {assignedSeal && (
                          <button
                            type="button"
                            onClick={() =>
                              inspectTarget({ kind: 'COMMAND_SEAL', sealId: assignedSeal.def.id })
                            }
                            className="flex items-center gap-2 p-1.5 rounded bg-[#130E0A] hover:bg-[#261D12] border border-[#8A6430] text-left cursor-pointer"
                          >
                            <SmartImg
                              src={assignedSeal.def.imageUrl}
                              alt={assignedSeal.def.name}
                              className="w-9 h-9 rounded object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-[9.5px] text-[#F5C469]">병부 인장 Lv.{assignedSeal.state.level}</div>
                              <div className="font-bold truncate">{assignedSeal.def.name}</div>
                            </div>
                          </button>
                        )}
                        {assignedHorse && (
                          <button
                            type="button"
                            onClick={() => inspectTarget({ kind: 'HORSE', horse: assignedHorse })}
                            className="flex items-center gap-2 p-1.5 rounded bg-[#130E0A] hover:bg-[#261A13] border border-[#8F5B3C] text-left cursor-pointer"
                          >
                            <SmartImg
                              src={
                                resolveHorseTier(assignedHorse) === 'CHEONMA'
                                  ? '/src/assets/images/tr_horse_celestial_dragon_1797428629541.jpg'
                                  : resolveHorseTier(assignedHorse) === 'MYEONGMA' || assignedHorse.grade === 'LEGENDARY'
                                    ? '/src/assets/images/tr_horse_feidian_1796004458018.jpg'
                                    : assignedHorse.grade === 'HEROIC'
                                      ? '/src/assets/images/tr_horse_dilu_1797428630539.jpg'
                                      : assignedHorse.grade === 'RARE'
                                        ? '/src/assets/images/tr_horse_fergana_1797428630164.jpg'
                                        : '/src/assets/images/tr_horse_ilma_steed_1797428633086.jpg'
                              }
                              alt={assignedHorse.name}
                              className="w-9 h-9 rounded object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-[9.5px] text-[#FDBA74]">
                                {HORSE_TIER_META[resolveHorseTier(assignedHorse)].label} · {HORSE_GRADE_META[assignedHorse.grade].label} · Lv.{assignedHorse.level}
                              </div>
                              <div className="font-bold truncate">{assignedHorse.name}</div>
                            </div>
                          </button>
                        )}
                        {!assignedReg &&
                          !assignedFlag &&
                          !assignedArt &&
                          !assignedSeal &&
                          !assignedHorse && (
                            <p className="text-[11px] text-[#9E8E78] col-span-2">
                              배속된 특수 편제·군기·전마가 없습니다.
                            </p>
                          )}
                      </div>
                    </div>
                  </div>
                )}

                {heroTab === 'BIO' && (() => {
                  const chronicle = getCharacterChronicle(tpl.id);
                  return (
                  <div className="space-y-2.5">
                    <div className="rounded-lg border border-[#453425] bg-[#1D150F] p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="font-bold text-[#F5D689]">인물 열전</div>
                        {chronicle && (
                          <span className="px-2 py-0.5 rounded bg-[#2B2014] border border-[#C89B4F]/80 text-[10px] font-bold text-[#F5DFAD]">
                            {chronicle.historicalBadgeLabel}
                          </span>
                        )}
                      </div>
                      {chronicle && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2 rounded bg-[#140F0B] border border-[#3E2F22] text-[10.5px]">
                          <div>
                            <span className="text-[#D4A853] font-bold">출신 · 가문: </span>
                            <span className="text-[#E6D6BC]">{chronicle.origin}</span>
                          </div>
                          <div>
                            <span className="text-[#D4A853] font-bold">활동 시기: </span>
                            <span className="text-[#E6D6BC]">{chronicle.eraSpan}</span>
                          </div>
                        </div>
                      )}
                      {chronicle ? (
                        <div className="space-y-2">
                          <div className="text-[11.5px] font-bold text-[#FAF0DC]">
                            {chronicle.summaryLead}
                          </div>
                          {chronicle.paragraphs.map((p, idx) => (
                            <p key={idx} className="text-[11.5px] text-[#E6D6BC] leading-relaxed">
                              {p}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11.5px] text-[#E6D6BC] leading-relaxed">{tpl.bio}</p>
                      )}
                      {masterEligible && (() => {
                        const bio = getMasterBiography(tpl.id);
                        const baseTrait = getMasterBaseTrait(tpl.id);
                        const skillMeta = getMasterSkillMeta(tpl.id);
                        return (
                          <div className="mt-2 pt-2 border-t border-[#4B392A] space-y-1">
                            <div className="text-[11px] font-black text-[#FFE08A]">
                              명장 비전 · {baseTrait.title} / {skillMeta.name}
                            </div>
                            <p className="text-[11px] text-[#DFCAA2]">{baseTrait.description}</p>
                            <p className="text-[11px] text-[#C8B89A]">{bio.paragraphs[0]}</p>
                          </div>
                        );
                      })()}
                    </div>

                    {chronicle && chronicle.anecdotes.length > 0 && (
                      <div className="rounded-lg border border-[#453425] bg-[#1A130D] p-3 space-y-2">
                        <div className="font-bold text-[#8CE6B4]">주요 일화 · 명장면 ({chronicle.anecdotes.length})</div>
                        <div className="space-y-1.5">
                          {chronicle.anecdotes.map((anec, idx) => (
                            <div
                              key={idx}
                              className="p-2 rounded bg-[#120D09] border border-[#3E2E22] space-y-0.5"
                            >
                              <div className="text-[11px] font-bold text-[#F5D689]">
                                {idx + 1}. {anec.title}
                              </div>
                              <p className="text-[11px] text-[#D7C8B0] leading-relaxed">
                                {anec.summary}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {chronicle && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="rounded-lg border border-[#6E5333] bg-[#1F160F] p-2.5 space-y-1">
                          <div className="text-[11px] font-bold text-[#F5D689]">사서 · 병가 평전</div>
                          <p className="text-[11px] text-[#E6D6BC] leading-relaxed">
                            {chronicle.historicalEval}
                          </p>
                        </div>
                        <div className="rounded-lg border border-[#355A44] bg-[#121C16] p-2.5 space-y-1">
                          <div className="text-[11px] font-bold text-[#8CE6B4]">전장 운용 포인트</div>
                          <p className="text-[11px] text-[#D2E8DA] leading-relaxed">
                            {chronicle.tacticalRoleNote}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Bonds & Combo Skills */}
                    {(bondsForHero.length > 0 || comboList.length > 0 || rivalEntry) && (
                      <div className="rounded-lg border border-[#453425] bg-[#1D150F] p-2.5 space-y-2">
                        <div className="font-bold text-[#F472B6]">인연 · 합동기 · 숙적 관계</div>
                        <div className="space-y-1.5">
                          {comboList.map((c) => {
                            const partnerId = c.heroPair[0] === tpl.id ? c.heroPair[1] : c.heroPair[0];
                            const partnerTpl = HERO_TEMPLATES[partnerId];
                            return (
                              <div
                                key={c.id}
                                className="flex items-center justify-between gap-2 p-2 rounded bg-[#130E0A] border border-[#5B3B48]"
                              >
                                <button
                                  type="button"
                                  onClick={() => inspectTarget({ kind: 'COMBO_SKILL', comboId: c.id })}
                                  className="text-left min-w-0 flex-1 cursor-pointer hover:underline"
                                >
                                  <div className="font-bold text-[#FDE047] truncate">
                                    합동기 · {c.name}
                                  </div>
                                  <div className="text-[10.5px] text-[#DFCAA2] truncate">
                                    파트너: {partnerTpl?.name ?? partnerId} (인연 Lv.{c.requiredBondLevel})
                                  </div>
                                </button>
                                {partnerTpl && (
                                  <HeroPortrait
                                    src={partnerTpl.portraitUrl}
                                    name={partnerTpl.name}
                                    element={partnerTpl.element}
                                    size="xs"
                                    onClick={() => inspectTarget({ kind: 'HERO', heroId: partnerTpl.id })}
                                  />
                                )}
                              </div>
                            );
                          })}
                          {bondsForHero.map((b) => {
                            const partnerTpl = HERO_TEMPLATES[b.partnerId];
                            return (
                              <div
                                key={b.pairKey}
                                className="flex items-center justify-between gap-2 p-1.5 rounded bg-[#130E0A] border border-[#3E2E22]"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="font-bold text-[#FAF0DC]">
                                    {b.title} ({partnerTpl?.name ?? b.partnerId})
                                  </div>
                                  <div className="text-[10.5px] text-[#86EFAC]">{b.bonusLabel}</div>
                                </div>
                                {partnerTpl && (
                                  <HeroPortrait
                                    src={partnerTpl.portraitUrl}
                                    name={partnerTpl.name}
                                    element={partnerTpl.element}
                                    size="xs"
                                    onClick={() => inspectTarget({ kind: 'HERO', heroId: partnerTpl.id })}
                                  />
                                )}
                              </div>
                            );
                          })}
                          {rivalEntry && (() => {
                            const rTpl = HERO_TEMPLATES[rivalEntry.rivalId];
                            return (
                              <div className="flex items-center justify-between gap-2 p-2 rounded bg-[#1E1212] border border-[#6E3530]">
                                <div className="min-w-0 flex-1">
                                  <div className="font-bold text-[#FCA5A5]">
                                    숙적 · {rivalEntry.title} ({rTpl?.name ?? rivalEntry.rivalId})
                                  </div>
                                  <p className="text-[10.5px] text-[#D8B8B4]">{rivalEntry.offFieldFlavor}</p>
                                </div>
                                {rTpl && (
                                  <HeroPortrait
                                    src={rTpl.portraitUrl}
                                    name={rTpl.name}
                                    element={rTpl.element}
                                    size="xs"
                                    onClick={() => inspectTarget({ kind: 'HERO', heroId: rTpl.id })}
                                  />
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                  );
                })()}
              </div>
            );
          })()}

          {/* ======================== ENEMY DETAIL ======================== */}
          {active.kind === 'ENEMY' && (() => {
            const tpl = ENEMY_TEMPLATES[active.enemyId];
            if (!tpl) return <p>적장 정보를 찾을 수 없습니다.</p>;
            const troopId = active.troopClass ?? tpl.defaultClass;
            const troopDef = TROOP_CLASSES[troopId] ?? TROOP_CLASSES.spearman;
            const elem = ELEMENT_INFO[active.element ?? tpl.element];
            const level = Math.max(1, active.level ?? 10);
            const difficulty = Math.max(1, Math.min(15, active.difficulty ?? 3));
            const derived = calculateEnemyDerived(
              tpl.id,
              troopDef.id,
              level,
              Boolean(active.isBoss),
              difficulty
            );
            const portraitUrl = active.overridePortraitUrl ?? tpl.portraitUrl;
            const bossMech = active.bossMechanicId
              ? BOSS_SKILL_MECHANICS[active.bossMechanicId]
              : undefined;
            const skillList = Array.from(
              new Set([tpl.signatureSkillId, ...(tpl.equippedSkillIds ?? [])])
            )
              .map((id) => SKILLS[id])
              .filter(Boolean);

            return (
              <div className="space-y-3">
                <div className="flex gap-3 items-start rounded-lg border border-[#703C34] bg-[#211311] p-3">
                  <div className="w-24 sm:w-28 aspect-[3/4] rounded-lg overflow-hidden border-2 border-[#E05A47] bg-[#120B0A] shrink-0 shadow-lg">
                    <SmartImg
                      src={portraitUrl}
                      alt={active.customName ?? tpl.name}
                      style={getPortraitImgStyle(portraitUrl, 'tall')}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {active.isBoss && (
                        <span className="px-2 py-0.5 rounded bg-[#7F1D1D] border border-[#F87171] text-[10.5px] font-black text-[#FFE4E6]">
                          적 총수 · BOSS
                        </span>
                      )}
                      <span
                        className="px-2 py-0.5 rounded text-[10.5px] font-black border"
                        style={{
                          borderColor: `${elem.color}88`,
                          backgroundColor: `${elem.color}22`,
                          color: elem.color,
                        }}
                      >
                        {elem.name}({elem.hanja})
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#2C1E19] border border-[#6E5341] text-[10.5px] font-bold text-[#F5DFAD]">
                        {tpl.factionLabel} · Lv.{level}
                      </span>
                    </div>

                    <p className="text-[11.5px] italic text-[#F8D7CE]">“{tpl.quote}”</p>

                    <button
                      type="button"
                      onClick={() => inspectTarget({ kind: 'TROOP_CLASS', classId: troopDef.id })}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#140D0C] hover:bg-[#291815] border border-[#6E453B] text-[11px] font-bold text-[#FFD5CE] cursor-pointer"
                    >
                      <Shield className="w-3.5 h-3.5 text-[#F87171]" />
                      병종: {troopDef.name} ({FAMILY_KO[troopDef.family]}) — 상세 보기
                    </button>

                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {tpl.innateTraits.map((tr) => {
                        const trDef = TRAITS[tr];
                        return (
                          <button
                            key={tr}
                            type="button"
                            onClick={() =>
                              trDef &&
                              inspectTarget({
                                kind: 'GENERIC',
                                title: trDef.name,
                                badge: '적장 보유 특성',
                                accentColor: '#FCA5A5',
                                summary: trDef.description,
                                details: [`전투 효과: ${trDef.combatEffectLabel}`, `보유 무장: ${tpl.name}`],
                              })
                            }
                            title={trDef ? `${trDef.combatEffectLabel} — ${trDef.description}` : tr}
                            className="px-2 py-0.5 rounded bg-[#2B1917] hover:bg-[#3A211E] border border-[#7A443B] text-[10px] text-[#FFD7CF] cursor-pointer transition-colors"
                          >
                            특성: {trDef ? `${trDef.name} (${trDef.combatEffectLabel})` : tr}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Enemy Scaled Combat Stats */}
                <div className="rounded-lg border border-[#54322B] bg-[#18100E] p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#FCA5A5]">예상 전투력 (난이도 {difficulty}★ 기준)</span>
                    <span className="font-mono-num text-[10.5px] text-[#C8B89A]">
                      사거리 {derived.attackRange} · 이동 {derived.moveRange}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 text-[11px] font-mono-num">
                    {[
                      ['병력 HP', derived.maxHp.toLocaleString(), '#FCA5A5'],
                      ['기력 SP', derived.maxSp.toLocaleString(), '#78C2FF'],
                      ['물리공격', derived.atk.toLocaleString(), '#FDBA74'],
                      ['책략위력', derived.mag.toLocaleString(), '#93C5FD'],
                      ['물리방어', derived.def.toLocaleString(), '#E5DECE'],
                      ['마법방어', (derived.magDef ?? 0).toLocaleString(), '#C4B5FD'],
                      ['치명타', `${derived.critRate}%`, '#FDE047'],
                      ['피해감소', `${derived.dmgReductionPct ?? 0}%`, '#F87171'],
                    ].map(([k, v, col]) => (
                      <div key={String(k)} className="px-2 py-1 rounded bg-[#110B0A] border border-[#3B2420]">
                        <div className="text-[9.5px] text-[#A8967E]">{k}</div>
                        <div className="font-bold" style={{ color: String(col) }}>
                          {v}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {bossMech && (
                  <div
                    className="rounded-lg border p-2.5 space-y-1"
                    style={{
                      borderColor: bossMech.accentColor,
                      backgroundColor: `${bossMech.accentColor}16`,
                    }}
                  >
                    <div className="font-black text-xs" style={{ color: bossMech.accentColor }}>
                      보스 특수 기믹 · {bossMech.name} ({bossMech.hanja})
                    </div>
                    <div className="text-[10.5px] font-semibold text-[#F5E6C8]">
                      발동: {bossMech.triggerLabel}
                    </div>
                    <p className="text-[11px] text-[#E6D8C0]">{bossMech.effectSummary}</p>
                    <p className="text-[10.5px] text-[#86EFAC]">공략 팁: {bossMech.counterTip}</p>
                  </div>
                )}

                <div className="rounded-lg border border-[#453425] bg-[#18110D] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#F5D689]">사용 무예·책략 ({skillList.length})</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {skillList.map((sk) => (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => inspectTarget({ kind: 'SKILL', skillId: sk.id, level: 3 })}
                        className="text-left p-2 rounded bg-[#120D09] hover:bg-[#231912] border border-[#4B3829] cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#FAF0DC]">{sk.name}</span>
                          <span
                            className="text-[10px] font-bold"
                            style={{ color: SKILL_TYPE_KO[sk.type].color }}
                          >
                            SP {sk.spCost}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#B8A68C] line-clamp-1">{sk.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const chronicle = getCharacterChronicle(tpl.id);
                  if (!chronicle) return null;
                  return (
                    <div className="rounded-lg border border-[#54322B] bg-[#18100E] p-3 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="font-bold text-[#F5D689]">인물 열전 · 역사 일화</div>
                        <span className="px-2 py-0.5 rounded bg-[#2B2014] border border-[#C89B4F]/80 text-[10px] font-bold text-[#F5DFAD]">
                          {chronicle.historicalBadgeLabel}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2 rounded bg-[#120B0A] border border-[#3B2420] text-[10.5px]">
                        <div>
                          <span className="text-[#D4A853] font-bold">출신 · 세력: </span>
                          <span className="text-[#E6D6BC]">{chronicle.origin}</span>
                        </div>
                        <div>
                          <span className="text-[#D4A853] font-bold">활동 시기: </span>
                          <span className="text-[#E6D6BC]">{chronicle.eraSpan}</span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[11.5px] font-bold text-[#FAF0DC]">
                          {chronicle.summaryLead}
                        </div>
                        {chronicle.paragraphs.map((p, idx) => (
                          <p key={idx} className="text-[11px] text-[#E6D6BC] leading-relaxed">
                            {p}
                          </p>
                        ))}
                      </div>

                      {chronicle.anecdotes.length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-[#3B2420]">
                          <div className="text-[11px] font-bold text-[#8CE6B4]">
                            주요 일화 · 명장면
                          </div>
                          {chronicle.anecdotes.map((anec, idx) => (
                            <div
                              key={idx}
                              className="p-2 rounded bg-[#110B0A] border border-[#3B2420] space-y-0.5"
                            >
                              <div className="text-[11px] font-bold text-[#F5D689]">
                                {idx + 1}. {anec.title}
                              </div>
                              <p className="text-[10.5px] text-[#D7C8B0] leading-relaxed">
                                {anec.summary}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <div className="p-2 rounded bg-[#1B130D] border border-[#5B4229] space-y-0.5">
                          <div className="text-[10.5px] font-bold text-[#F5D689]">사서 · 병가 평전</div>
                          <p className="text-[10.5px] text-[#E6D6BC] leading-relaxed">
                            {chronicle.historicalEval}
                          </p>
                        </div>
                        <div className="p-2 rounded bg-[#121B15] border border-[#355A44] space-y-0.5">
                          <div className="text-[10.5px] font-bold text-[#8CE6B4]">상대 전술 유의점</div>
                          <p className="text-[10.5px] text-[#D2E8DA] leading-relaxed">
                            {chronicle.tacticalRoleNote}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          })()}

          {/* ======================== ITEM DETAIL ======================== */}
          {active.kind === 'ITEM' && (() => {
            const tpl = ITEM_TEMPLATES[active.templateId];
            if (!tpl) return <p>아이템 정보를 찾을 수 없습니다.</p>;
            const inst = active.instance;
            const upgradeLv = inst?.upgradeLevel ?? 0;
            const ownerFromRoster = inst
              ? Object.values(save?.roster ?? {}).find((h) =>
                  Object.values(h.equippedItems ?? {}).includes(inst.instanceId)
                )?.id
              : undefined;
            const ownerHeroId = active.ownerHeroId ?? ownerFromRoster;
            const ownerTpl = ownerHeroId ? HERO_TEMPLATES[ownerHeroId] : undefined;
            const statsList = Object.entries(tpl.baseStats).filter(
              ([, v]) => typeof v === 'number' && v !== 0
            );
            const setMatches = EQUIPMENT_SET_DEFS.filter((s) =>
              s.itemIds.includes(tpl.id)
            );
            const upgradeCost = inst ? getItemUpgradeCost(tpl.rarity, upgradeLv) : null;

            return (
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-lg border border-[#5C4630] bg-[#1F1711] p-3">
                  <ItemArt
                    src={tpl.imageUrl}
                    name={tpl.name}
                    rarity={tpl.rarity}
                    slot={tpl.slot}
                    weaponType={tpl.weaponType}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="px-2 py-0.5 rounded text-[10.5px] font-black border"
                        style={{
                          borderColor: RARITY_COLOR[tpl.rarity],
                          color: RARITY_COLOR[tpl.rarity],
                        }}
                      >
                        {RARITY_KO[tpl.rarity]}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#140F0B] border border-[#5A442C] text-[10.5px] font-bold">
                        {SLOT_KO[tpl.slot]}
                      </span>
                      {upgradeLv > 0 && (
                        <span className="px-2 py-0.5 rounded bg-[#4A3316] border border-[#E5BC66] text-[10.5px] font-black text-[#FFE08A]">
                          +{upgradeLv} 제련
                        </span>
                      )}
                      {(inst?.mythicEnhanceLevel ?? 0) > 0 && (
                        <span className="px-2 py-0.5 rounded bg-[#5C1A16] border border-[#FCA5A5] text-[10.5px] font-black text-[#FECACA]">
                          극한 +{inst?.mythicEnhanceLevel}
                        </span>
                      )}
                      {tpl.craftOnly && (
                        <span className="px-2 py-0.5 rounded bg-[#5C1A16] border border-[#EF4444] text-[10.5px] font-bold text-[#FFD5CE]">
                          제작 전용
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-[#EDE1CB] leading-relaxed">{tpl.description}</p>
                    {ownerTpl && (
                      <button
                        type="button"
                        onClick={() => inspectTarget({ kind: 'HERO', heroId: ownerTpl.id })}
                        className="inline-flex items-center gap-1.5 mt-1 px-2 py-1 rounded bg-[#141A16] hover:bg-[#1E2A22] border border-[#4CA97E] text-[11px] font-bold text-[#9CF2C1] cursor-pointer"
                      >
                        <User className="w-3 h-3" />
                        장착 중: {ownerTpl.name} (눌러서 장수 정보 보기)
                      </button>
                    )}
                  </div>
                </div>

                {statsList.length > 0 && (
                  <div className="rounded-lg border border-[#453425] bg-[#19120D] p-2.5 space-y-1.5">
                    <div className="font-bold text-[#F5D689]">기본 능력치</div>
                    <div className="flex flex-wrap gap-1.5">
                      {statsList.map(([k, v]) => (
                        <span
                          key={k}
                          className="px-2.5 py-1 rounded bg-[#120D09] border border-[#5E4731] font-mono-num font-bold text-[#F5DFAD]"
                        >
                          {STAT_LABEL_KO[k] ?? k.toUpperCase()} +{v}
                          {k === 'crit' ? '%' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {tpl.weaponFeatureDesc && (
                  <div className="rounded-lg border border-[#6E532F] bg-[#211810] p-2.5 space-y-1">
                    <div className="font-bold text-[#FFD97D]">
                      {tpl.weaponFeatureTitle ?? '보물 특수 효과'}
                    </div>
                    <p className="text-[11px] text-[#E6D6BC]">{tpl.weaponFeatureDesc}</p>
                  </div>
                )}

                {tpl.treasureSkills && tpl.treasureSkills.length > 0 && (
                  <div className="rounded-lg border border-[#3B6B4D] bg-[#121E17] p-2.5 space-y-2">
                    <div className="font-bold text-[#86EFAC]">보물 내장 스킬</div>
                    {tpl.treasureSkills.map((sk) => (
                      <div key={sk.id} className="rounded bg-[#0E1612] border border-[#2C4E39] p-2 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#ECFDF5]">{sk.name}</span>
                          {sk.linkedSkillId && SKILLS[sk.linkedSkillId] && (
                            <button
                              type="button"
                              onClick={() =>
                                inspectTarget({ kind: 'SKILL', skillId: sk.linkedSkillId! })
                              }
                              className="px-2 py-0.5 rounded bg-[#215C3A] text-[10px] font-bold text-[#D1FAE5] cursor-pointer hover:brightness-110"
                            >
                              연계 무예 보기 →
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-[#C8E6D4]">{sk.description}</p>
                        {sk.maxPreviewDescription && sk.maxPreviewDescription !== sk.description && (
                          <p className="text-[10.5px] text-[#FDE047]">만렙: {sk.maxPreviewDescription}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {setMatches.length > 0 && (
                  <div className="rounded-lg border border-[#5D4972] bg-[#18121F] p-2.5 space-y-1.5">
                    <div className="font-bold text-[#D8B4FE]">세트 공명</div>
                    {setMatches.map((s) => (
                      <div key={s.id} className="space-y-1">
                        <div className="font-bold text-[#F3E8FF]">{s.name}</div>
                        <p className="text-[11px] text-[#D2BFEA]">{s.subtitle}</p>
                        <div className="flex flex-wrap gap-1">
                          {s.itemIds.map((tid) => {
                            const reqTpl = ITEM_TEMPLATES[tid];
                            if (!reqTpl) return null;
                            return (
                              <button
                                key={tid}
                                type="button"
                                onClick={() => inspectTarget({ kind: 'ITEM', templateId: tid })}
                                className="px-2 py-0.5 rounded bg-[#261B36] hover:bg-[#35254D] border border-[#7E57C2] text-[10.5px] text-[#EDE9FE] cursor-pointer"
                              >
                                {reqTpl.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {upgradeCost && (
                  <div className="rounded bg-[#120D09] border border-[#3E2F21] px-2.5 py-2 text-[11px] text-[#C8B89A]">
                    다음 제련(+{upgradeLv + 1}) 비용: 은화 {upgradeCost.gold.toLocaleString()} · 백련제련석 {upgradeCost.stones}개
                  </div>
                )}
              </div>
            );
          })()}

          {/* ======================== SKILL DETAIL ======================== */}
          {active.kind === 'SKILL' && (() => {
            const sk = SKILLS[active.skillId];
            if (!sk) return <p>스킬 정보를 찾을 수 없습니다.</p>;
            const lv = active.level ?? 1;
            const elem = ELEMENT_INFO[sk.element];
            const typeMeta = SKILL_TYPE_KO[sk.type];
            const extra = getSkillEffectDetails(sk);
            const exclTpl = sk.exclusiveHeroId ? HERO_TEMPLATES[sk.exclusiveHeroId] : undefined;

            return (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#4E3A28] bg-[#1E1610] p-3 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="px-2 py-0.5 rounded text-[10.5px] font-black border"
                      style={{
                        borderColor: typeMeta.color,
                        color: typeMeta.color,
                        backgroundColor: `${typeMeta.color}1E`,
                      }}
                    >
                      {typeMeta.label}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded text-[10.5px] font-black border"
                      style={{
                        borderColor: elem.color,
                        color: elem.color,
                        backgroundColor: `${elem.color}1E`,
                      }}
                    >
                      {elem.name}({elem.hanja})
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#140F0B] border border-[#5D4731] text-[10.5px] font-mono-num text-[#F5DFAD]">
                      등급 {sk.baseGrade} · Lv.{lv}
                    </span>
                  </div>

                  <p className="text-[12px] text-[#FAF0DC] leading-relaxed">{sk.description}</p>

                  <div className="grid grid-cols-4 gap-1.5 text-[11px] font-mono-num pt-1">
                    <div className="px-2 py-1 rounded bg-[#130E0A] border border-[#3B2B1D]">
                      <div className="text-[9.5px] text-[#A8967E]">소비 기력</div>
                      <div className="font-bold text-[#78C2FF]">{sk.spCost} SP</div>
                    </div>
                    <div className="px-2 py-1 rounded bg-[#130E0A] border border-[#3B2B1D]">
                      <div className="text-[9.5px] text-[#A8967E]">재사용</div>
                      <div className="font-bold text-[#F5D689]">{sk.cooldown}턴</div>
                    </div>
                    <div className="px-2 py-1 rounded bg-[#130E0A] border border-[#3B2B1D]">
                      <div className="text-[9.5px] text-[#A8967E]">사거리</div>
                      <div className="font-bold text-[#9CF2C1]">{sk.range}칸</div>
                    </div>
                    <div className="px-2 py-1 rounded bg-[#130E0A] border border-[#3B2B1D]">
                      <div className="text-[9.5px] text-[#A8967E]">범위</div>
                      <div className="font-bold text-[#FDBA74]">
                        {sk.aoeRadius > 0 ? `반경 ${sk.aoeRadius}칸` : '단일 대상'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#453425] bg-[#18120D] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#F5D689]">위력 계수 & 부가 효과</div>
                  <p className="text-[11px] text-[#E6D6BC]">
                    위력 배율: <strong className="font-mono-num text-[#FDE047]">×{sk.powerRatio}</strong> · {sk.scalingDetail}
                  </p>
                  {extra.statuses.map((st) => (
                    <div key={st.key} className="text-[11px] text-[#9CF2C1]">
                      • {st.target === 'ENEMY' ? '적군' : st.target === 'ALLY' ? '아군' : '자신'} 상태이상 [{st.label}]
                      {st.turns ? ` (${st.turns}턴)` : ''}
                      {typeof st.chancePct === 'number' ? ` · 확률 ${st.chancePct}%` : ''}
                    </div>
                  ))}
                  {extra.extraNotes.map((line, i) => (
                    <div key={i} className="text-[11px] text-[#9CF2C1]">
                      • {line}
                    </div>
                  ))}
                  {sk.passiveStatBonuses && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {formatBonusPairs(sk.passiveStatBonuses as Record<string, unknown>).map((b) => (
                        <span
                          key={b.label}
                          className="px-2 py-0.5 rounded bg-[#132018] border border-[#3B6B4D] text-[10.5px] text-[#9CF2C1]"
                        >
                          상시 {b.label} {b.value}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {exclTpl && (
                  <button
                    type="button"
                    onClick={() => inspectTarget({ kind: 'HERO', heroId: exclTpl.id })}
                    className="w-full flex items-center gap-2.5 p-2 rounded-lg bg-[#1C140E] hover:bg-[#2A1E14] border border-[#6E532F] text-left cursor-pointer"
                  >
                    <HeroPortrait
                      src={exclTpl.portraitUrl}
                      name={exclTpl.name}
                      element={exclTpl.element}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-[#C8B89A]">전용 장수</div>
                      <div className="font-bold text-[#FFF3D4]">{exclTpl.name} · {exclTpl.title}</div>
                    </div>
                  </button>
                )}
              </div>
            );
          })()}

          {/* ======================== COMBO SKILL ======================== */}
          {active.kind === 'COMBO_SKILL' && (() => {
            const cb = COMBO_SKILLS.find((c) => c.id === active.comboId);
            if (!cb) return <p>합동기 정보를 찾을 수 없습니다.</p>;
            const [idA, idB] = cb.heroPair;
            const heroA = HERO_TEMPLATES[idA];
            const heroB = HERO_TEMPLATES[idB];
            const elem = ELEMENT_INFO[cb.element];

            return (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {[heroA, heroB].map((h) =>
                    h ? (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => inspectTarget({ kind: 'HERO', heroId: h.id })}
                        className="flex items-center gap-2 p-2 rounded-lg bg-[#1F1711] hover:bg-[#2C2017] border border-[#6E532F] text-left cursor-pointer"
                      >
                        <HeroPortrait src={h.portraitUrl} name={h.name} element={h.element} size="sm" />
                        <div className="min-w-0">
                          <div className="font-bold text-[#FAF0DC] truncate">{h.name}</div>
                          <div className="text-[10px] text-[#C8B89A] truncate">{h.title}</div>
                        </div>
                      </button>
                    ) : null
                  )}
                </div>

                <div className="rounded-lg border border-[#5A442C] bg-[#1B140E] p-3 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="px-2 py-0.5 rounded text-[10.5px] font-black border"
                      style={{ borderColor: elem.color, color: elem.color }}
                    >
                      {elem.name}({elem.hanja})
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#140F0B] border border-[#5A442C] text-[10.5px] font-mono-num">
                      필요 인연 Lv.{cb.requiredBondLevel} · SP {cb.spCost} · 위력 ×{cb.powerRatio}
                    </span>
                  </div>
                  <p className="text-[11.5px] italic text-[#F5DFAD]">“{cb.battleCry}”</p>
                  <p className="text-[12px] text-[#E6D6BC] leading-relaxed">{cb.description}</p>
                </div>
              </div>
            );
          })()}

          {/* ======================== TRAINING SUPPLY ======================== */}
          {active.kind === 'TRAINING_SUPPLY' && (() => {
            const sup = TRAINING_SUPPLIES[active.supplyId];
            if (!sup) return <p>보급품 정보를 찾을 수 없습니다.</p>;
            const owned = save?.trainingSupplies?.[sup.id] ?? 0;
            const equipped = save?.activeTrainingSupplyId === sup.id;

            return (
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-lg border border-[#446B53] bg-[#141E18] p-3">
                  <div className="w-20 h-20 rounded-xl overflow-hidden border-2 border-[#6AD19E] bg-[#0D1410] shrink-0 shadow-lg">
                    <SmartImg src={sup.imageUrl} alt={sup.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-[#1F4A33] border border-[#6AD19E] text-[10.5px] font-black text-[#D1FAE5]">
                        {sup.hanja}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-black/40 border border-white/15 text-[10.5px] font-mono-num text-[#F5DFAD]">
                        보유 {owned}개 {equipped ? '· 현재 출정 장착 중' : ''}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#E6F4EC] leading-relaxed">{sup.description}</p>
                  </div>
                </div>

                <div className="rounded-lg border border-[#453425] bg-[#19130D] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#F5D689]">세부 전장 버프 수치</div>
                  <div className="flex flex-wrap gap-1.5">
                    {sup.atkPct > 0 && <span className="px-2 py-0.5 rounded bg-[#271812] text-[#FDBA74]">물리공격 +{sup.atkPct}%</span>}
                    {sup.magPct > 0 && <span className="px-2 py-0.5 rounded bg-[#132030] text-[#93C5FD]">책략위력 +{sup.magPct}%</span>}
                    {sup.defPct > 0 && <span className="px-2 py-0.5 rounded bg-[#1D241E] text-[#86EFAC]">방어력 +{sup.defPct}%</span>}
                    {sup.critBonus > 0 && <span className="px-2 py-0.5 rounded bg-[#292211] text-[#FDE047]">치명타 +{sup.critBonus}%</span>}
                    {sup.evadeBonus > 0 && <span className="px-2 py-0.5 rounded bg-[#152925] text-[#5EEAD4]">회피 +{sup.evadeBonus}%</span>}
                    {sup.magDefBonus > 0 && <span className="px-2 py-0.5 rounded bg-[#21182E] text-[#D8B4FE]">마법방어 +{sup.magDefBonus}</span>}
                    {sup.dmgRedBonus > 0 && <span className="px-2 py-0.5 rounded bg-[#1B222C] text-[#93C5FD]">피해리덕션 +{sup.dmgRedBonus}%</span>}
                    {sup.stunAccBonus > 0 && <span className="px-2 py-0.5 rounded bg-[#291B12] text-[#FDBA74]">스턴적중 +{sup.stunAccBonus}%</span>}
                    {sup.stunResBonus > 0 && <span className="px-2 py-0.5 rounded bg-[#18261B] text-[#86EFAC]">스턴저항 +{sup.stunResBonus}%</span>}
                    {(sup.startSpBonus ?? 0) > 0 && <span className="px-2 py-0.5 rounded bg-[#132233] text-[#78C2FF]">개전 기력 +{sup.startSpBonus}</span>}
                    {sup.tokenYieldBonusPct > 0 && <span className="px-2 py-0.5 rounded bg-[#2D2212] text-[#F5D689]">연무 증표 획득 +{sup.tokenYieldBonusPct}%</span>}
                  </div>
                  <div className="text-[11px] text-[#B8A68C] pt-1">
                    보급 단가: 은화 {sup.goldCost.toLocaleString()}
                    {sup.tokenCost > 0 ? ` + 연무 증표 ${sup.tokenCost}` : ''}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ======================== TRAINING BATTLEFIELD ======================== */}
          {active.kind === 'TRAINING_BATTLEFIELD' && (() => {
            const bf = TRAINING_BATTLEFIELDS.find((b) => b.id === active.battlefieldId);
            if (!bf) return <p>전장 정보를 찾을 수 없습니다.</p>;
            const buff = TRAINING_BATTLEFIELD_BUFFS[bf.buffId];
            const diff = active.difficulty ?? bf.difficulty;
            const bossTpl = ENEMY_TEMPLATES[bf.bossId];
            const terrain = TERRAIN_INFO[bf.terrainFocus];

            return (
              <div className="space-y-3">
                <div className="flex gap-3 items-start rounded-lg border border-[#73552B] bg-[#1D150D] p-3">
                  <div className="w-24 sm:w-28 aspect-[3/4] rounded-lg overflow-hidden border-2 border-[#E5BC66] bg-[#100C09] shrink-0">
                    <SmartImg
                      src={bf.imageUrl}
                      alt={bf.name}
                      style={getPortraitImgStyle(bf.imageUrl, 'tall')}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-[#422E14] border border-[#E5BC66] text-[10.5px] font-black text-[#FFE08A]">
                        {bf.eraLabel} · 난이도 {diff}★
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#130E0A] border border-[#5A442C] text-[10.5px] font-mono-num">
                        권장 Lv.{bf.recommendedLv}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#E6D6BC] leading-relaxed">{bf.description}</p>
                    <div className="text-[11px] text-[#9CF2C1] font-mono-num">
                      승리 보상: 연무 증표 +{bf.tokenReward} · 은화 +{bf.goldReward.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div
                  className="rounded-lg border p-2.5 space-y-1"
                  style={{ borderColor: buff.accentColor, backgroundColor: `${buff.accentColor}16` }}
                >
                  <div className="font-bold" style={{ color: buff.accentColor }}>
                    전장 특전 버프 · {buff.name} ({buff.hanja})
                  </div>
                  <p className="text-[11px] text-[#F5ECD9]">{buff.summary}</p>
                  <p className="text-[10.5px] text-[#C8B89A]">
                    지형: {terrain.name} ({terrain.desc}) · 기상: 전장 돌입 시 무작위 결정 (매 턴 변동)
                  </p>
                </div>

                {/* Clickable Boss + Escorts */}
                <div className="rounded-lg border border-[#6E3C34] bg-[#1A110F] p-2.5 space-y-2">
                  <div className="font-bold text-[#FCA5A5]">출전 적 총수 & 호위군 (클릭 시 상세정보)</div>
                  {bossTpl && (
                    <button
                      type="button"
                      onClick={() =>
                        inspectTarget({
                          kind: 'ENEMY',
                          enemyId: bossTpl.id,
                          customName: bf.bossCustomName ?? bossTpl.name,
                          customTitle: bf.eraLabel,
                          level: bf.recommendedLv + 2,
                          difficulty: diff,
                          isBoss: true,
                          bossMechanicId:
                            diff >= 11
                              ? 'INFERNO_DOMAIN'
                              : diff >= 7
                              ? 'THUNDER_JUDGMENT'
                              : diff >= 5
                              ? 'HEGEMON_BARRIER'
                              : undefined,
                        })
                      }
                      className="w-full flex items-center gap-2.5 p-2 rounded-lg bg-[#291412] hover:bg-[#3A1C18] border border-[#E05A47] text-left cursor-pointer"
                    >
                      <HeroPortrait
                        src={bossTpl.portraitUrl}
                        name={bf.bossCustomName ?? bossTpl.name}
                        element={bossTpl.element}
                        isEnemy
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-black text-[#FCA5A5]">★ 적 총수</div>
                        <div className="font-bold text-[#FFF3EC] truncate">
                          {bf.bossCustomName ?? bossTpl.name}
                        </div>
                      </div>
                    </button>
                  )}
                  <div className="grid grid-cols-2 gap-1.5">
                    {bf.escortIds.map((eid, idx) => {
                      const eTpl = ENEMY_TEMPLATES[eid];
                      if (!eTpl) return null;
                      const customName = bf.escortCustomNames?.[idx] ?? eTpl.name;
                      return (
                        <button
                          key={`${eid}_${idx}`}
                          type="button"
                          onClick={() =>
                            inspectTarget({
                              kind: 'ENEMY',
                              enemyId: eTpl.id,
                              customName,
                              customTitle: bf.eraLabel,
                              level: bf.recommendedLv,
                              difficulty: diff,
                              isBoss: false,
                            })
                          }
                          className="flex items-center gap-2 p-1.5 rounded bg-[#140E0C] hover:bg-[#241815] border border-[#54322B] text-left cursor-pointer"
                        >
                          <HeroPortrait
                            src={eTpl.portraitUrl}
                            name={customName}
                            element={eTpl.element}
                            isEnemy
                            size="xs"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-[#FAF0DC] truncate">{customName}</div>
                            <div className="text-[10px] text-[#B8A68C]">
                              {TROOP_CLASSES[eTpl.defaultClass]?.name}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ======================== ORB DETAIL ======================== */}
          {active.kind === 'ORB' && (() => {
            const def = ORB_DEFS[active.grade];
            const owned = save?.orbBag?.[active.grade] ?? 0;

            return (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-lg border border-[#5A442C] bg-[#1E1610] p-3">
                  <OrbArt grade={active.grade} size="lg" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm" style={{ color: def.accentColor }}>
                        {def.name} ({def.hanja})
                      </span>
                      <span className="px-2 py-0.5 rounded bg-black/40 border border-white/15 font-mono-num text-[10.5px]">
                        보유 {owned}개
                      </span>
                    </div>
                    <p className="text-[12px] text-[#9CF2C1] font-bold">
                      장수 각인 시 무력·지력·통솔·민첩 중 1종 영구 +{def.statGain} 상승
                    </p>
                    <p className="text-[11px] text-[#C8B89A]">
                      상위 등급 보주일수록 단일 각인 상승 폭이 크며, 하위 보주는 치소나 연무장에서 승급·합성할 수 있습니다.
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-[#453425] bg-[#17110C] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#F5D689]">보주 전체 등급표</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {ORB_GRADE_LIST.map((g: OrbGrade) => {
                      const d = ORB_DEFS[g];
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => inspectTarget({ kind: 'ORB', grade: g })}
                          className={`p-1.5 rounded border text-center cursor-pointer ${
                            g === active.grade
                              ? 'bg-[#2C2014] border-[#E5BC66]'
                              : 'bg-[#120D09] border-[#3C2E21] hover:border-[#7A5E39]'
                          }`}
                        >
                          <div className="flex justify-center mb-1">
                            <OrbArt grade={g} size="xs" />
                          </div>
                          <div className="text-[10px] font-bold truncate" style={{ color: d.accentColor }}>
                            {d.name.replace('성혼보주', '').trim() || d.name}
                          </div>
                          <div className="text-[9.5px] font-mono-num text-[#DFCAA2]">+{d.statGain}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ======================== FORMATION ======================== */}
          {active.kind === 'FORMATION' && (() => {
            const form = FORMATIONS[active.formationId];
            if (!form) return <p>진형 정보를 찾을 수 없습니다.</p>;
            const lv = save?.formationLevels?.[form.id] ?? 1;
            const gradeTier = save?.formationGrades?.[form.id] ?? 'NORMAL';
            const unlocked = save?.unlockedFormations?.includes(form.id) ?? false;

            return (
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-lg border border-[#4A6282] bg-[#131B26] p-3">
                  <div className="p-2 rounded-xl bg-[#0C121A] border border-[#5B84B1] shrink-0">
                    <FormationShapeIcon formationId={form.id} active className="w-12 h-12" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-[#1E3A5F] text-[10.5px] font-bold text-[#BFDBFE]">
                        {form.roleTag}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-black/40 border border-white/15 text-[10.5px] font-mono-num">
                        {unlocked ? `해금 완료 · Lv.${lv}` : '미해금'} ·{' '}
                        {gradeTier === 'GEUK' ? '극(極)' : gradeTier === 'JIN' ? '진(眞)' : '일반'}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#E6EEF8] leading-relaxed">
                      {form.detailedDescription || form.description}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-[#453425] bg-[#18120D] p-2.5">
                    <div className="text-[10px] text-[#A8967E]">전열 보너스</div>
                    <div className="font-bold text-[#FDBA74]">{form.frontBonusLabel}</div>
                    <div className="text-[10.5px] text-[#DFCAA2]">전열 치명 +{form.critBonusFront}%</div>
                  </div>
                  <div className="rounded-lg border border-[#453425] bg-[#18120D] p-2.5">
                    <div className="text-[10px] text-[#A8967E]">후열 보너스</div>
                    <div className="font-bold text-[#93C5FD]">{form.backBonusLabel}</div>
                    <div className="text-[10.5px] text-[#DFCAA2]">후열 치명 +{form.critBonusBack}%</div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#453425] bg-[#18120D] p-2.5 space-y-2">
                  <div className="font-bold text-[#F5D689]">상성 진형 (클릭 시 이동)</div>
                  <div className="flex flex-wrap gap-1.5">
                    {form.beatsList.map((fid: FormationId) => (
                      <button
                        key={`beats_${fid}`}
                        type="button"
                        onClick={() => inspectTarget({ kind: 'FORMATION', formationId: fid })}
                        className="px-2 py-1 rounded bg-[#14281D] hover:bg-[#1D3B2A] border border-[#4CA97E] text-[10.5px] text-[#9CF2C1] cursor-pointer"
                      >
                        유리: {FORMATIONS[fid]?.name}
                      </button>
                    ))}
                    {form.weakToList.map((fid: FormationId) => (
                      <button
                        key={`weak_${fid}`}
                        type="button"
                        onClick={() => inspectTarget({ kind: 'FORMATION', formationId: fid })}
                        className="px-2 py-1 rounded bg-[#2A1614] hover:bg-[#3B1E1B] border border-[#E05A47] text-[10.5px] text-[#FCA5A5] cursor-pointer"
                      >
                        불리: {FORMATIONS[fid]?.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ======================== FORMATION WEAPON ======================== */}
          {active.kind === 'FORMATION_WEAPON' && (() => {
            const fw = FORMATION_WEAPON_DEFS.find((w) => w.id === active.weaponId);
            if (!fw) return <p>진형 병기 정보를 찾을 수 없습니다.</p>;
            const lv = save?.formationWeaponLevels?.[fw.id] ?? 0;
            const isGeuksal = save?.formationWeaponGeuksal?.[fw.id] ?? false;
            const cost = getFormationWeaponUpgradeCost(fw.id, lv);

            return (
              <div className="space-y-3">
                <div
                  className="rounded-lg border p-3 space-y-1.5"
                  style={{ borderColor: fw.accentColor, backgroundColor: `${fw.accentColor}16` }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm" style={{ color: fw.accentColor }}>
                      {fw.name} ({fw.hanja})
                    </span>
                    <span className="font-mono-num text-[11px] font-bold text-[#FFF3D4]">
                      Lv.{lv}/{fw.maxLevel} {isGeuksal ? '· 극살(極殺) 변환' : ''}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#EDE1CB]">{fw.description}</p>
                </div>

                <div className="rounded-lg border border-[#453425] bg-[#18120D] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#F5D689]">레벨당 보너스 · 대응 진형</div>
                  <div className="flex flex-wrap gap-1.5">
                    {formatBonusPairs(fw.perLevelBonuses as Record<string, unknown>).map((b) => (
                      <span
                        key={b.label}
                        className="px-2 py-0.5 rounded bg-[#120D09] border border-[#5A442C] text-[10.5px] text-[#9CF2C1]"
                      >
                        Lv당 {b.label} {b.value}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {fw.matchedFormations.map((fid) => (
                      <button
                        key={fid}
                        type="button"
                        onClick={() => inspectTarget({ kind: 'FORMATION', formationId: fid })}
                        className="px-2 py-0.5 rounded bg-[#182230] hover:bg-[#233247] border border-[#567AA8] text-[10.5px] text-[#BFDBFE] cursor-pointer"
                      >
                        대응 진형: {FORMATIONS[fid]?.name}
                      </button>
                    ))}
                  </div>
                  {cost && (
                    <div className="text-[10.5px] text-[#C8B89A] pt-1">
                      다음 강화 비용: 은화 {cost.gold.toLocaleString()} · 제작 재료
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* ======================== RPG TRAIT ======================== */}
          {active.kind === 'RPG_TRAIT' && (() => {
            const tr = RPG_TRAIT_DEFS.find((t) => t.id === active.traitId);
            if (!tr) return <p>특성 정보를 찾을 수 없습니다.</p>;
            const lv = save?.rpgTraitLevels?.[tr.id] ?? 0;
            const cost = getRpgTraitUpgradeCost(tr.id, lv);
            const total = Math.round(lv * tr.perLevelBonus * 10) / 10;
            const armyTotals = getArmyRpgTraitTotals(save?.rpgTraitLevels);

            return (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#8A693A] bg-[#1E160F] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm text-[#FFE08A]">
                      {tr.name} ({tr.hanja})
                    </span>
                    <span className="font-mono-num font-bold text-[#9CF2C1]">
                      Lv.{lv}/{tr.maxLevel} (누적 +{total}{tr.unitSuffix})
                    </span>
                  </div>
                  <p className="text-[12px] text-[#EDE1CB]">{tr.description}</p>
                  <div className="text-[11px] text-[#DFCAA2]">
                    레벨당 상승: +{tr.perLevelBonus}{tr.unitSuffix} ·{' '}
                    {cost !== null ? `다음 강화 비용: 연무 증표 ${cost}개` : '최고 단계 달성 완료'}
                  </div>
                </div>
                <div className="rounded-lg border border-[#453425] bg-[#17110C] p-2.5 text-[11px] text-[#C8B89A]">
                  전군 특성 총합 — 회피 +{armyTotals.evadePct}% · 치명 +{armyTotals.critRatePct}% · 치피 +{armyTotals.critDmgPct}% · 마방 +{armyTotals.magDef} · 리덕션 +{armyTotals.dmgReductionPct}% · 스턴적중 +{armyTotals.stunAccuracyPct}% · 스턴저항 +{armyTotals.stunResistPct}% · 흡혈 +{armyTotals.lifeStealPct}%
                </div>
              </div>
            );
          })()}

          {/* ======================== STAT SHOP ITEM ======================== */}
          {active.kind === 'STAT_SHOP' && (() => {
            const item = HERO_STAT_SHOP_ITEMS.find((s) => s.key === active.statKey);
            if (!item) return <p>교범 정보를 찾을 수 없습니다.</p>;
            const lv = save?.heroStatShopLevels?.[item.key] ?? 0;
            const cost = getHeroStatShopCost(item.key, lv);

            return (
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-lg border border-[#684C2C] bg-[#1B130D] p-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-[#C89B4F] shrink-0">
                    <SmartImg
                      src={STAT_SHOP_THUMB[item.key] ?? SUPPLY_ART.book}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-[#FFE08A]">
                        {item.name} ({item.hanja})
                      </span>
                      <span className="font-mono-num text-[11px] font-bold text-[#9CF2C1]">
                        Lv.{lv}/{item.maxLevel}
                      </span>
                    </div>
                    <div className="font-bold text-[#75D488]">
                      {item.perLevelLabel} (현재 전군 누적 +{lv * item.perLevelAmount})
                    </div>
                    <p className="text-[11.5px] text-[#D8C7A8]">{item.description}</p>
                    {cost && (
                      <div className="text-[11px] text-[#F5D689]">
                        다음 구매 비용: 은화 {cost.gold.toLocaleString()} · 위명 {cost.fame.toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ======================== TROOP CLASS ======================== */}
          {active.kind === 'TROOP_CLASS' && (() => {
            const cls = TROOP_CLASSES[active.classId];
            if (!cls) return <p>병종 정보를 찾을 수 없습니다.</p>;
            return (
              <div className="space-y-3">
                <div className="flex gap-3 items-start rounded-lg border border-[#7A5E39] bg-[#1C140E] p-3">
                  <TroopCardArt
                    classId={cls.id}
                    family={cls.family}
                    name={cls.name}
                    suitabilityLabel={FAMILY_KO[cls.family]}
                    level={cls.tier}
                    rarity={cls.tier === 2 ? 'LEGENDARY' : 'EPIC'}
                    className="w-28 h-40 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-[#3B2B1B] border border-[#D4A853] text-[10.5px] font-bold text-[#FFF3D4]">
                        {FAMILY_KO[cls.family]} · {cls.tier}티어
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#140F0B] border border-[#5A442C] text-[10.5px]">
                        추천열: {cls.recommendedRow === 'FRONT' ? '전열' : '후열'}
                      </span>
                    </div>
                    <div className="font-bold text-[#F5D689]">{cls.tacticalRole}</div>
                    <p className="text-[11.5px] text-[#EDE1CB] leading-relaxed">{cls.description}</p>
                    <p className="text-[11px] text-[#9CF2C1]">특수 기믹: {cls.uniqueMechanic}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1 text-[10.5px] font-mono-num">
                      <span className="px-2 py-0.5 rounded bg-[#130E0A] border border-[#4A3828]">
                        이동 {cls.moveRange}칸
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#130E0A] border border-[#4A3828]">
                        사거리 {cls.attackRange}칸
                      </span>
                      {cls.strongAgainst.length > 0 && (
                        <span className="px-2 py-0.5 rounded bg-[#14291E] border border-[#4CA97E] text-[#9CF2C1]">
                          상성 우위: {cls.strongAgainst.map((f) => FAMILY_KO[f]).join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ======================== SPECIAL REGIMENT / FLAG / WAR ART / SEAL ======================== */}
          {active.kind === 'SPECIAL_REGIMENT' && (() => {
            const reg = SPECIAL_REGIMENT_MAP[active.regimentId];
            if (!reg) return <p>특수 부대 정보를 찾을 수 없습니다.</p>;
            const st = save?.specialRegiments?.[reg.id];
            const assignee = st?.assignedHeroId ? HERO_TEMPLATES[st.assignedHeroId] : undefined;
            return (
              <div className="space-y-3">
                <div className="flex gap-3 items-start rounded-lg border border-[#487559] bg-[#131F18] p-3">
                  <SmartImg src={reg.imageUrl} alt={reg.name} className="w-20 h-20 rounded-xl object-cover border-2 border-[#6AD19E] shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-bold text-[#9CF2C1]">
                      {reg.troopFamilyLabel} · {st?.unlocked ? `해금 (Lv.${st.level})` : '미해금'}
                    </div>
                    <p className="text-[11.5px] text-[#E6F2EB] leading-relaxed">{reg.description}</p>
                    <div className="text-[11px] font-bold text-[#F5D689]">{reg.bonusSummary}</div>
                  </div>
                </div>
                {assignee && (
                  <button
                    type="button"
                    onClick={() => inspectTarget({ kind: 'HERO', heroId: assignee.id })}
                    className="w-full flex items-center gap-2 p-2 rounded-lg bg-[#1A140E] hover:bg-[#271E15] border border-[#6E532F] text-left cursor-pointer"
                  >
                    <HeroPortrait src={assignee.portraitUrl} name={assignee.name} element={assignee.element} size="xs" />
                    <span className="font-bold text-[#FFF3D4]">배속 장수: {assignee.name} (상세 보기)</span>
                  </button>
                )}
                {reg.heirloomHeroIds.length > 0 && (
                  <div className="rounded-lg border border-[#5A442C] bg-[#19130D] p-2.5 space-y-1.5">
                    <div className="font-bold text-[#FFE08A]">전용 공명 장수 · {reg.heirloomFeatureName}</div>
                    <p className="text-[11px] text-[#DFCAA2]">{reg.heirloomFeatureDesc}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {reg.heirloomHeroIds.map((hid) => {
                        const h = HERO_TEMPLATES[hid];
                        if (!h) return null;
                        return (
                          <button
                            key={hid}
                            type="button"
                            onClick={() => inspectTarget({ kind: 'HERO', heroId: h.id })}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#271E14] hover:bg-[#382A1B] border border-[#8C6D3F] text-[10.5px] text-[#FFF3D4] cursor-pointer"
                          >
                            {h.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {active.kind === 'STRATEGIC_FLAG' && (() => {
            const flag = STRATEGIC_FLAG_MAP[active.flagId];
            if (!flag) return <p>깃발 정보를 찾을 수 없습니다.</p>;
            const st = save?.strategicFlags?.[flag.id];
            const affixes = ensureThreeSuppressionAffixes(
              'FLAG',
              st?.randomAffixes,
              st?.level ?? 1,
              Boolean(st?.extremeAwakened),
              flag.id
            );
            return (
              <div className="space-y-3">
                <div className="flex gap-3 items-start rounded-lg border border-[#7A5E39] bg-[#1D150D] p-3">
                  <SmartImg src={flag.imageUrl} alt={flag.name} className="w-20 h-20 rounded-xl object-cover border-2 border-[#E5BC66] shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-bold" style={{ color: flag.rarityColor }}>
                      {flag.rarityLabel} · {st?.unlocked ? `해금 (Lv.${st.level})` : '미해금'}
                      {st?.extremeAwakened ? ' · ★극의 각성' : ''}
                    </div>
                    <p className="text-[11.5px] text-[#EDE1CB]">{flag.description}</p>
                    <div className="text-[11px] text-[#9CF2C1]">{flag.auraSummary}</div>
                  </div>
                </div>
                <div className="rounded-lg border border-[#5A442C] bg-[#17110C] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#FFE08A]">적 디버프 억제·역제 3대 옵션</div>
                  {affixes.map((af) => (
                    <div key={af.id} className="text-[10.5px] rounded bg-[#120D08] border border-[#3E2E1F] p-1.5">
                      <span className="font-bold" style={{ color: SUPPRESSION_TIER_META[af.tier].color }}>
                        {af.title}
                      </span>{' '}
                      <span className="text-[#9CF2C1]">(억제 {af.suppressionPct}% · 역제 {af.reversalPowerPct}%)</span>
                      <div className="text-[#C8B79E] mt-0.5">{af.description}</div>
                    </div>
                  ))}
                </div>
                {flag.heirloomHeroIds.length > 0 && (
                  <div className="rounded-lg border border-[#5A442C] bg-[#17110C] p-2.5 space-y-1">
                    <div className="font-bold text-[#F5D689]">{flag.heirloomFeatureName}</div>
                    <p className="text-[11px] text-[#DFCAA2]">{flag.heirloomFeatureDesc}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {flag.heirloomHeroIds.map((hid) => HERO_TEMPLATES[hid] && (
                        <button
                          key={hid}
                          type="button"
                          onClick={() => inspectTarget({ kind: 'HERO', heroId: hid })}
                          className="px-2 py-0.5 rounded bg-[#271E14] border border-[#8C6D3F] text-[10.5px] text-[#FFF3D4] cursor-pointer"
                        >
                          {HERO_TEMPLATES[hid].name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {active.kind === 'WAR_ART' && (() => {
            const art = WAR_ARTS.find((w) => w.id === active.warArtId);
            if (!art) return <p>서책 정보를 찾을 수 없습니다.</p>;
            const st = save?.warArts?.[art.id];
            return (
              <div className="space-y-3">
                <div className="flex gap-3 items-start rounded-lg border border-[#487559] bg-[#131F18] p-3">
                  <SmartImg src={art.imageUrl} alt={art.name} className="w-20 h-20 rounded-xl object-cover border-2 border-[#6AD19E] shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-bold" style={{ color: art.rarityColor }}>
                      {art.rarityLabel} · {st?.unlocked ? `해금 (Lv.${st.level})` : '미해금'}
                    </div>
                    <p className="text-[11.5px] text-[#EDE1CB]">{art.description}</p>
                    <div className="text-[11px] text-[#9CF2C1]">{art.tacticalEffectSummary}</div>
                  </div>
                </div>
              </div>
            );
          })()}

          {active.kind === 'COMMAND_SEAL' && (() => {
            const seal = COMMAND_SEALS.find((s) => s.id === active.sealId);
            if (!seal) return <p>인장 정보를 찾을 수 없습니다.</p>;
            const st = save?.commandSeals?.[seal.id];
            const affixes = ensureThreeSuppressionAffixes(
              'SEAL',
              st?.randomAffixes,
              st?.level ?? 1,
              Boolean(st?.extremeAwakened),
              seal.id
            );
            return (
              <div className="space-y-3">
                <div className="flex gap-3 items-start rounded-lg border border-[#7A5E39] bg-[#1E160F] p-3">
                  <SmartImg src={seal.imageUrl} alt={seal.name} className="w-20 h-20 rounded-xl object-cover border-2 border-[#F59E0B] shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-bold" style={{ color: seal.rarityColor }}>
                      {seal.rarityLabel} · {st?.unlocked ? `해금 (Lv.${st.level})` : '미해금'}
                      {st?.extremeAwakened ? ' · ★극의 각성' : ''}
                    </div>
                    <p className="text-[11.5px] text-[#EDE1CB]">{seal.description}</p>
                    <div className="text-[11px] text-[#F5DFAD]">{seal.commandAuraSummary}</div>
                  </div>
                </div>
                <div className="rounded-lg border border-[#5A442C] bg-[#17110C] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#FFE08A]">적 디버프 억제·역제 3대 옵션</div>
                  {affixes.map((af) => (
                    <div key={af.id} className="text-[10.5px] rounded bg-[#120D08] border border-[#3E2E1F] p-1.5">
                      <span className="font-bold" style={{ color: SUPPRESSION_TIER_META[af.tier].color }}>
                        {af.title}
                      </span>{' '}
                      <span className="text-[#9CF2C1]">(억제 {af.suppressionPct}% · 역제 {af.reversalPowerPct}%)</span>
                      <div className="text-[#C8B79E] mt-0.5">{af.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {active.kind === 'MASTER_EMBLEM' && (() => {
            const emb = MASTER_EMBLEM_MAP[active.emblemId];
            if (!emb) return <p>명장 훈장 정보를 찾을 수 없습니다.</p>;
            const st = save?.masterEmblems?.[emb.id];
            const recTpl = HERO_TEMPLATES[emb.recommendedMasterId];
            return (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#8A693A] bg-[#1D150D] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-black" style={{ color: emb.accentColor }}>
                      {emb.rarityLabel} · {emb.name} ({emb.hanja})
                    </span>
                    <span className="font-mono-num text-[11px]">
                      {st?.unlocked ? `Lv.${st.level}/${emb.maxLevel}` : '미해금'}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#EDE1CB]">{emb.description}</p>
                  <div className="text-[11px] text-[#9CF2C1]">{emb.effectSummary}</div>
                </div>
                {recTpl && (
                  <button
                    type="button"
                    onClick={() => inspectTarget({ kind: 'HERO', heroId: recTpl.id })}
                    className="w-full flex items-center gap-2 p-2 rounded-lg bg-[#1A140E] border border-[#6E532F] text-left cursor-pointer"
                  >
                    <HeroPortrait src={recTpl.portraitUrl} name={recTpl.name} element={recTpl.element} size="xs" />
                    <span className="font-bold text-[#FFF3D4]">추천 명장: {recTpl.name}</span>
                  </button>
                )}
              </div>
            );
          })()}

          {active.kind === 'SPECIAL_TALISMAN' && (() => {
            const tal = SPECIAL_TALISMAN_MAP[active.talismanId];
            if (!tal) return <p>부적 정보를 찾을 수 없습니다.</p>;
            const st = save?.specialTalismans?.[tal.id];
            return (
              <div className="space-y-3">
                <div className="flex gap-3 items-start rounded-lg border border-[#3E6A75] bg-[#111C21] p-3">
                  <SmartImg src={tal.imageUrl} alt={tal.name} className="w-20 h-20 rounded-xl object-cover border-2 border-[#67E8F9] shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-bold" style={{ color: tal.accentColor }}>
                      {st?.unlocked ? `Lv.${st.level}/${tal.maxLevel}` : '미해금'}
                    </div>
                    <p className="text-[11.5px] text-[#E6F4F8]">{tal.description}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  {tal.milestones.map((m) => (
                    <div key={m.level} className="rounded bg-[#131A1D] border border-[#2F4952] p-2 text-[11px]">
                      <strong className="text-[#67E8F9]">Lv.{m.level} {m.title}:</strong> {m.summary}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {active.kind === 'HORSE' && (() => {
            const h = active.horse;
            const tier = resolveHorseTier(h);
            const tierMeta = HORSE_TIER_META[tier];
            const meta = HORSE_GRADE_META[h.grade];
            const bonuses = getHeroHorseBonuses(h, 0, h.assignedHeroId);
            const owner = h.assignedHeroId ? HERO_TEMPLATES[h.assignedHeroId] : undefined;
            const exclusiveHero = h.exclusiveHeroId ? HERO_TEMPLATES[h.exclusiveHeroId] : undefined;
            const grantedCombatIds = getHeroHorseGrantedSkillIds(h, h.exclusiveHeroId ?? h.assignedHeroId);
            const artUrl =
              tier === 'CHEONMA'
                ? '/src/assets/images/tr_horse_celestial_dragon_1797428629541.jpg'
                : tier === 'MYEONGMA' || h.grade === 'LEGENDARY'
                  ? '/src/assets/images/tr_horse_feidian_1796004458018.jpg'
                  : h.grade === 'HEROIC'
                    ? '/src/assets/images/tr_horse_dilu_1797428630539.jpg'
                    : h.grade === 'RARE'
                      ? '/src/assets/images/tr_horse_fergana_1797428630164.jpg'
                      : '/src/assets/images/tr_horse_ilma_steed_1797428633086.jpg';
            return (
              <div className="space-y-3">
                <div className="flex gap-3 items-start rounded-lg border border-[#7A5238] bg-[#1E140E] p-3">
                  <SmartImg src={artUrl} alt={h.name} className="w-20 h-20 rounded-xl object-cover border-2 border-[#FDBA74] shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 font-bold" style={{ color: meta.color }}>
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] border"
                        style={{ color: tierMeta.color, backgroundColor: tierMeta.badgeBg, borderColor: tierMeta.borderColor }}
                      >
                        {tierMeta.label}({tierMeta.hanja})
                      </span>
                      <span>
                        {meta.label} · {h.breedName} · Lv.{h.level} (편자 +{h.hoofLevel})
                      </span>
                    </div>
                    <div className="text-[11px] text-[#F5D689]">
                      신행 +{h.shinhaeng ?? 0} · 관행 +{h.gwanhaeng ?? 0} · 호감도 {h.affinity ?? 0} · 출전 {h.battleUses ?? 0}회
                    </div>
                    <div className="text-[11px] text-[#DFCAA2]">
                      기분 {h.mood ?? 100} · 체력 {h.stamina ?? 100} · 안장+{h.tack?.saddleLv ?? 0} / 마갑+{h.tack?.bardingLv ?? 0} / 등자+{h.tack?.stirrupLv ?? 0}
                    </div>
                    {exclusiveHero && (
                      <div className="text-[11px] font-bold text-[#FBBF24]">
                        천마 전용 공명 장수: {exclusiveHero.name} ({exclusiveHero.title})
                      </div>
                    )}
                    {owner && (
                      <button
                        type="button"
                        onClick={() => inspectTarget({ kind: 'HERO', heroId: owner.id })}
                        className="mt-1 px-2 py-0.5 rounded bg-[#271B13] border border-[#C89B4F] text-[10.5px] font-bold text-[#FFE08A] cursor-pointer"
                      >
                        기승 장수: {owner.name} →
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-[#453425] bg-[#17110C] p-2.5 space-y-2">
                  <div className="font-bold text-[#F5D689]">전마 보유 스킬 & 특훈 비전</div>
                  <div className="flex flex-wrap gap-1.5">
                    {h.skillIds.map((sid) => {
                      const hs = HORSE_SKILL_MAP[sid];
                      if (!hs) return null;
                      return (
                        <span key={sid} className="px-2 py-0.5 rounded bg-[#231911] border border-[#6E532F] text-[10.5px] text-[#FAF0DC]">
                          {hs.name}: {hs.summary}
                        </span>
                      );
                    })}
                    {(h.unlockedSkillIds ?? []).map((sid) => {
                      const hs = HORSE_SKILL_MAP[sid];
                      if (!hs) return null;
                      return (
                        <span key={`evo_${sid}`} className="px-2 py-0.5 rounded bg-[#182920] border border-[#3B8F63] text-[10.5px] text-[#9CF2C1]">
                          [특훈] {hs.name}: {hs.summary}
                        </span>
                      );
                    })}
                  </div>
                  {grantedCombatIds.length > 0 && (
                    <div className="pt-1 border-t border-[#32261C] space-y-1">
                      <div className="text-[11px] font-bold text-[#FBBF24]">천마 전용 전투 스킬 보상</div>
                      <div className="flex flex-wrap gap-1.5">
                        {grantedCombatIds.map((sid) => {
                          const sk = SKILLS[sid] ?? HORSE_COMBAT_SKILLS[sid];
                          if (!sk) return null;
                          return (
                            <span key={sid} className="px-2 py-0.5 rounded bg-[#2E200E] border border-[#D97706] text-[10.5px] text-[#FDE68A]">
                              {sk.name}: {sk.description}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {formatBonusPairs(bonuses as unknown as Record<string, unknown>).map((b) => (
                      <span key={b.label} className="px-2 py-0.5 rounded bg-[#132018] text-[10.5px] text-[#9CF2C1]">
                        {b.label} {b.value}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {active.kind === 'MASTER_TREASURE' && (() => {
            const slotId = active.treasure?.slotId ?? active.slotId ?? 'myeonggeom';
            const art = MASTER_TREASURE_SLOT_ART[slotId];
            const eff = active.treasure ? getMasterTreasureEffectiveStats(active.treasure) : null;
            return (
              <div className="space-y-3">
                <div className="flex gap-3 items-start rounded-lg border border-[#8A6428] bg-[#1E150C] p-3">
                  <SmartImg src={art} alt={headerTitle} className="w-20 h-20 rounded-xl object-cover border-2 border-[#F59E0B] shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-bold text-[#FFE08A]">
                      {active.treasure ? `${active.treasure.qualityLabel} (+${active.treasure.enhancementLevel})` : '명장 전용 공방 보물'}
                    </div>
                    {eff && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {formatBonusPairs(eff as unknown as Record<string, unknown>).map((b) => (
                          <span key={b.label} className="px-2 py-0.5 rounded bg-[#140F0A] border border-[#6E532F] text-[10.5px] text-[#F5DFAD]">
                            {b.label} {b.value}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {active.kind === 'BUILDING' && (() => {
            const b = CASTLE_BUILDINGS[active.buildingId];
            if (!b) return <p>시설 정보를 찾을 수 없습니다.</p>;
            const lv = save?.buildings?.[b.id] ?? 1;
            const officerId = save?.citadelAssignments?.[b.id];
            const officer = officerId ? HERO_TEMPLATES[officerId] : undefined;
            return (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#7A5E39] bg-[#1D150D] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-[#FFE08A]">{b.name}</span>
                    <span className="font-mono-num text-[11px] font-bold text-[#9CF2C1]">
                      Lv.{lv}/{b.maxLevel}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#EDE1CB]">{b.summary}</p>
                  <div className="text-[11px] text-[#F5D689]">시설 효과: {b.effectPerLevel}</div>
                </div>
                {officer && (
                  <button
                    type="button"
                    onClick={() => inspectTarget({ kind: 'HERO', heroId: officer.id })}
                    className="w-full flex items-center gap-2 p-2 rounded-lg bg-[#1A140E] border border-[#6E532F] text-left cursor-pointer"
                  >
                    <HeroPortrait src={officer.portraitUrl} name={officer.name} element={officer.element} size="xs" />
                    <span className="font-bold text-[#FFF3D4]">담당 관리: {officer.name} (상세 보기)</span>
                  </button>
                )}
              </div>
            );
          })()}

          {active.kind === 'GENERIC' && (
            <div className="space-y-3">
              <div className="flex gap-3 items-start rounded-lg border border-[#6E532F] bg-[#1E1610] p-3">
                {active.imageUrl && (
                  <div className="w-20 h-20 rounded-xl overflow-hidden border-2 border-[#C89B4F] bg-[#110D0A] shrink-0">
                    <SmartImg src={active.imageUrl} alt={active.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    {active.hanja && (
                      <span className="px-2 py-0.5 rounded bg-[#3B2B1B] border border-[#C89B4F] text-[10.5px] font-black text-[#FFE08A]">
                        {active.hanja}
                      </span>
                    )}
                    {active.badge && (
                      <span className="px-2 py-0.5 rounded bg-[#140F0B] border border-[#5A442C] text-[10.5px] font-bold text-[#9CF2C1]">
                        {active.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-[#FAF0DC] leading-relaxed">{active.summary}</p>
                </div>
              </div>
              {active.details && active.details.length > 0 && (
                <div className="rounded-lg border border-[#453425] bg-[#17110C] p-2.5 space-y-1">
                  {active.details.map((d, idx) => (
                    <div key={idx} className="text-[11px] text-[#DFCAA2]">
                      • {d}
                    </div>
                  ))}
                </div>
              )}
              {active.sourceText && (
                <div className="rounded bg-[#120D09] border border-[#3C2E21] px-2.5 py-2 text-[11px] text-[#B8A68C]">
                  획득처 · 용도: {active.sourceText}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-3.5 py-2 border-t border-white/10 bg-[#120E0A] flex items-center justify-between gap-2 shrink-0">
          <span className="text-[10.5px] text-[#9E8E78] flex items-center gap-1">
            <BookOpen className="w-3 h-3" />
            군웅전 백과 · 항목 내 인물/아이콘 클릭 시 연관 정보로 이동
          </span>
          <div className="flex items-center gap-1.5">
            {stack.length > 1 && (
              <button
                type="button"
                onClick={popInspect}
                className="px-2.5 py-1 rounded bg-[#2B2016] hover:bg-[#3A2B1D] border border-[#6E532F] text-[11px] font-bold text-[#F5DFAD] cursor-pointer"
              >
                ← 이전
              </button>
            )}
            <button
              type="button"
              onClick={closeInspect}
              className="px-3 py-1 rounded bg-[#4A3622] hover:bg-[#5E452C] border border-[#C89B4F] text-[11px] font-black text-[#FFF3D4] cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
