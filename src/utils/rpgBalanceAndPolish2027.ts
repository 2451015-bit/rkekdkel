import type {
  ElementType,
  GameSaveState,
  HeroInstance,
  InventoryItem,
  ItemTemplate,
  MissionDef,
} from '../types/game';
import { getMoonlightSynergyLevel, normalizeMoonlightBondState } from '../data/specialBondEventData';

export interface HeroTacticalEpithet {
  title: string;
  tier: 'INITIATE' | 'VETERAN' | 'CHAMPION' | 'LEGEND' | 'SUPREME';
  color: string;
}

export function getHeroTacticalEpithet(
  hero: HeroInstance,
  activeBondCount = 0
): HeroTacticalEpithet {
  const lv = hero.level ?? 1;
  const promo = hero.promotionTier ?? 0;
  const score = lv + promo * 8 + activeBondCount * 4;
  if (score >= 95) {
    return { title: '천하무쌍 · 절세명장', tier: 'SUPREME', color: '#FDE047' };
  }
  if (score >= 68) {
    return { title: '제일군공 · 난세의 기둥', tier: 'LEGEND', color: '#FB923C' };
  }
  if (score >= 45) {
    return { title: '백전노장 · 선봉 대장', tier: 'CHAMPION', color: '#C084FC' };
  }
  if (score >= 25) {
    return { title: '정예 무장 · 믿음직한 전우', tier: 'VETERAN', color: '#60A5FA' };
  }
  return { title: '초행 의용 · 성장 기대주', tier: 'INITIATE', color: '#9CA3AF' };
}

const RARITY_BASE_SCORE: Record<string, number> = {
  COMMON: 20,
  UNCOMMON: 45,
  RARE: 80,
  EPIC: 135,
  LEGENDARY: 210,
  MYTHIC: 310,
};

export function getItemPowerScore(
  item: InventoryItem | undefined,
  tpl: ItemTemplate | undefined
): number {
  if (!tpl) return 0;
  const base = RARITY_BASE_SCORE[tpl.rarity] ?? 25;
  const upgrade = item?.upgradeLevel ?? 0;
  const mythic = item?.mythicEnhanceLevel ?? 0;
  const bs = tpl.baseStats ?? {};
  const coreSum = (bs.str ?? 0) + (bs.int ?? 0) + (bs.ldr ?? 0) + (bs.agi ?? 0);
  const combatSum =
    (bs.atk ?? 0) * 1.2 +
    (bs.mag ?? 0) * 1.2 +
    (bs.def ?? 0) * 1.1 +
    (bs.hp ?? 0) * 0.15 +
    (bs.crit ?? 0) * 4 +
    (bs.move ?? 0) * 16;
  const skillBonus = ((tpl.grantedSkillIds?.length ?? 0) + (tpl.treasureSkills?.length ?? 0)) * 28;
  return Math.round(base + upgrade * 18 + mythic * 26 + coreSum * 4 + combatSum + skillBonus);
}

export interface ElementalHarmonyReport {
  dominantElement: ElementType | null;
  diversityCount: number;
  grade: 'S' | 'A' | 'B' | 'C';
  summary: string;
  recommendation: string;
}

const ELEMENT_KO: Record<ElementType, string> = {
  FIRE: '화(火)',
  WATER: '수(水)',
  WOOD: '목(木)',
  METAL: '금(金)',
  EARTH: '토(土)',
};

export function evaluateElementalHarmony(elements: ElementType[]): ElementalHarmonyReport {
  if (elements.length === 0) {
    return {
      dominantElement: null,
      diversityCount: 0,
      grade: 'C',
      summary: '출전 부대 없음',
      recommendation: '장수를 배치해 오행 균형을 맞추세요.',
    };
  }
  const counts = new Map<ElementType, number>();
  for (const el of elements) counts.set(el, (counts.get(el) ?? 0) + 1);
  let dominant: ElementType = elements[0];
  let maxCount = 0;
  for (const [el, c] of counts) {
    if (c > maxCount) {
      maxCount = c;
      dominant = el;
    }
  }
  const diversity = counts.size;
  if (diversity >= 4) {
    return {
      dominantElement: dominant,
      diversityCount: diversity,
      grade: 'S',
      summary: `오행 상생 완벽 (${diversity}/5 속성)`,
      recommendation: '어떤 상성 적군이 와도 유연하게 대응할 수 있는 최상위 편성입니다.',
    };
  }
  if (diversity === 3) {
    return {
      dominantElement: dominant,
      diversityCount: diversity,
      grade: 'A',
      summary: `우수한 속성 분산 (${diversity}/5 속성 · 주력 ${ELEMENT_KO[dominant]})`,
      recommendation: '주력 속성 화력이 뛰어나며, 약점 보완 속성 1인 추가 시 더욱 안정적입니다.',
    };
  }
  if (diversity === 2) {
    return {
      dominantElement: dominant,
      diversityCount: diversity,
      grade: 'B',
      summary: `집중 공세 편성 (${diversity}/5 속성 · 주력 ${ELEMENT_KO[dominant]})`,
      recommendation: '단일 상성 적에게는 강하나 역상성 보스전에 대비해 속성 다양화를 권장합니다.',
    };
  }
  return {
    dominantElement: dominant,
    diversityCount: diversity,
    grade: 'C',
    summary: `${ELEMENT_KO[dominant]} 단일 편성`,
    recommendation: '역상성 전장에서 피해가 커질 수 있어 다른 속성 장수를 편성하세요.',
  };
}

export interface MissionRoiEvaluation {
  score: number;
  tier: 'HIGH' | 'MEDIUM' | 'STANDARD';
  label: string;
}

export function evaluateMissionRoi(
  mission: Pick<MissionDef, 'difficulty' | 'rewardsPreview'>
): MissionRoiEvaluation {
  const gold = mission.rewardsPreview?.gold ?? 0;
  const fame = mission.rewardsPreview?.fame ?? 0;
  const stones = mission.rewardsPreview?.stones ?? 0;
  const diff = Math.max(1, mission.difficulty ?? 1);
  const raw = (gold + fame * 18 + stones * 90) / (diff * 120);
  const score = Math.round(raw * 10) / 10;
  if (score >= 4.2) return { score, tier: 'HIGH', label: '최고 효율 전장' };
  if (score >= 2.6) return { score, tier: 'MEDIUM', label: '우수 보상 전장' };
  return { score, tier: 'STANDARD', label: '표준 전장' };
}

export interface MoonlightBondCombatBonus {
  synergyLevel: 0 | 1 | 2 | 3;
  atkPct: number;
  critPct: number;
  fireDmgPct: number;
  label: string;
}

export function getMoonlightBondCombatBonus(
  save: Pick<GameSaveState, 'moonlightBondEvent'>
): MoonlightBondCombatBonus {
  const st = normalizeMoonlightBondState(save.moonlightBondEvent);
  const lv = getMoonlightSynergyLevel(st.clearedChapterIds.length);
  if (lv >= 3) {
    return {
      synergyLevel: 3,
      atkPct: 9,
      critPct: 9,
      fireDmgPct: 6,
      label: '홍염백봉 · 영원한 맹약 (공격·치명 +9%, 화속성 +6%)',
    };
  }
  if (lv === 2) {
    return {
      synergyLevel: 2,
      atkPct: 6,
      critPct: 5,
      fireDmgPct: 3,
      label: '홍등의 서약 (공격 +6%, 치명 +5%, 화속성 +3%)',
    };
  }
  if (lv === 1) {
    return {
      synergyLevel: 1,
      atkPct: 2,
      critPct: 2,
      fireDmgPct: 0,
      label: '달빛의 조우 (공격·치명 +2%)',
    };
  }
  return {
    synergyLevel: 0,
    atkPct: 0,
    critPct: 0,
    fireDmgPct: 0,
    label: '월하 인연전 미개방',
  };
}

export function getCitadelDailyActionTips(save: GameSaveState): string[] {
  const tips: string[] = [];
  if (!save.citadelTaxLevyUsedToday) tips.push('치소 세수 징수 가능');
  if (!save.citadelReliefUsedToday && (save.citadelPopularSupport ?? 80) < 85) {
    tips.push('민심 회복 구휼 권장');
  }
  const ml = normalizeMoonlightBondState(save.moonlightBondEvent);
  if (ml.clearedChapterIds.length < 5) {
    tips.push(`손상향×여준 월하 인연전 (${ml.clearedChapterIds.length}/5막 진행 가능)`);
  } else if (!ml.grandRewardClaimed) {
    tips.push('월하 인연전 완주 특전 수령 대기');
  }
  if (save.pendingImperialEventId) tips.push('군주 결단 이벤트 대기 중');
  if ((save.giftWine ?? 0) >= 3) tips.push(`두강주 ${save.giftWine}병 보유 — 장수 호감도 선물 추천`);
  return tips;
}

export function isNonEmptyRecord<T>(obj: Record<string, T> | undefined | null): boolean {
  return Boolean(obj && Object.keys(obj).length > 0);
}
