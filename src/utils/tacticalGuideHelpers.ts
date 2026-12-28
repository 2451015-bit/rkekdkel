import {
  ElementType,
  FormationId,
  HeroPromotionTier,
  TerrainType,
  WeatherType,
} from '../types/game';
import {
  getElementMasteryBonusPct,
  getElementMultiplier,
  getFormationMatchup,
  getFormationRowBonus,
  getPromotionCapBonus,
  getPromotionCritBonus,
  getPromotionLabel,
  getPromotionStatMult,
} from './combatMath';

export type PromotionCrestKind = 'IRON' | 'EMERALD' | 'COBALT' | 'AMETHYST' | 'SUPREME' | 'CELESTIAL' | 'MYTHIC_SOUL';

export interface PromotionTierVisualSpec {
  tier: HeroPromotionTier;
  code: 'D' | 'C' | 'B' | 'A' | 'S' | 'EX' | 'UR';
  label: string;
  rankTitle: string;
  litStars: number;
  maxStars: number;
  color: string;
  accentColor: string;
  bgGradient: string;
  borderColor: string;
  glowColor: string;
  statMult: number;
  critBonus: number;
  attrCapBonus: number;
  unlocksTraitAwakening: boolean;
  unlocksCrescentCritCap: boolean;
  crestKind: PromotionCrestKind;
}

export const PROMOTION_TIER_ORDER: HeroPromotionTier[] = [0, 1, 2, 3, 4];
export const EX_PROMOTION_TIER_ORDER: HeroPromotionTier[] = [0, 1, 2, 3, 4, 5];
export const UR_PROMOTION_TIER_ORDER: HeroPromotionTier[] = [0, 1, 2, 3, 4, 5, 6];

export const PROMOTION_TIER_VISUALS: Record<HeroPromotionTier, PromotionTierVisualSpec> = {
  0: {
    tier: 0,
    code: 'D',
    label: getPromotionLabel(0),
    rankTitle: '초출 신예',
    litStars: 0,
    maxStars: 4,
    color: '#A6AEBC',
    accentColor: '#CBD2DE',
    bgGradient: 'from-[#262A32] to-[#17191F]',
    borderColor: '#8E96A4',
    glowColor: 'rgba(142, 150, 164, 0.30)',
    statMult: getPromotionStatMult(0),
    critBonus: getPromotionCritBonus(0),
    attrCapBonus: getPromotionCapBonus(0),
    unlocksTraitAwakening: false,
    unlocksCrescentCritCap: false,
    crestKind: 'IRON',
  },
  1: {
    tier: 1,
    code: 'C',
    label: getPromotionLabel(1),
    rankTitle: '숙련 군관',
    litStars: 1,
    maxStars: 4,
    color: '#4CA97E',
    accentColor: '#8CE5BC',
    bgGradient: 'from-[#163427] to-[#0D2118]',
    borderColor: '#4CA97E',
    glowColor: 'rgba(76, 169, 126, 0.38)',
    statMult: getPromotionStatMult(1),
    critBonus: getPromotionCritBonus(1),
    attrCapBonus: getPromotionCapBonus(1),
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: false,
    crestKind: 'EMERALD',
  },
  2: {
    tier: 2,
    code: 'B',
    label: getPromotionLabel(2),
    rankTitle: '정예 부장',
    litStars: 2,
    maxStars: 4,
    color: '#4F94D4',
    accentColor: '#9CD2FF',
    bgGradient: 'from-[#172B44] to-[#0E1A2B]',
    borderColor: '#4F94D4',
    glowColor: 'rgba(79, 148, 212, 0.42)',
    statMult: getPromotionStatMult(2),
    critBonus: getPromotionCritBonus(2),
    attrCapBonus: getPromotionCapBonus(2),
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: false,
    crestKind: 'COBALT',
  },
  3: {
    tier: 3,
    code: 'A',
    label: getPromotionLabel(3),
    rankTitle: '일기당천 도독',
    litStars: 3,
    maxStars: 4,
    color: '#A97BE6',
    accentColor: '#DFC5FF',
    bgGradient: 'from-[#2F1D48] to-[#1A1029]',
    borderColor: '#9B72CF',
    glowColor: 'rgba(155, 114, 207, 0.48)',
    statMult: getPromotionStatMult(3),
    critBonus: getPromotionCritBonus(3),
    attrCapBonus: getPromotionCapBonus(3),
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: false,
    crestKind: 'AMETHYST',
  },
  4: {
    tier: 4,
    code: 'S',
    label: getPromotionLabel(4),
    rankTitle: '천하 무쌍',
    litStars: 4,
    maxStars: 4,
    color: '#FF6B4A',
    accentColor: '#FFD1B8',
    bgGradient: 'from-[#5A1D15] via-[#3E130E] to-[#230907]',
    borderColor: '#FF6B4A',
    glowColor: 'rgba(255, 107, 74, 0.62)',
    statMult: getPromotionStatMult(4),
    critBonus: getPromotionCritBonus(4),
    attrCapBonus: getPromotionCapBonus(4),
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: true,
    crestKind: 'SUPREME',
  },
  5: {
    tier: 5,
    code: 'EX',
    label: getPromotionLabel(5),
    rankTitle: '천명 강림',
    litStars: 5,
    maxStars: 5,
    color: '#22D3EE',
    accentColor: '#A5F3FC',
    bgGradient: 'from-[#0D4A5E] via-[#092C3D] to-[#051620]',
    borderColor: '#22D3EE',
    glowColor: 'rgba(34, 211, 238, 0.68)',
    statMult: getPromotionStatMult(5),
    critBonus: getPromotionCritBonus(5),
    attrCapBonus: getPromotionCapBonus(5),
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: true,
    crestKind: 'CELESTIAL',
  },
  6: {
    tier: 6,
    code: 'UR',
    label: getPromotionLabel(6),
    rankTitle: '동심 연혼',
    litStars: 6,
    maxStars: 6,
    color: '#F472B6',
    accentColor: '#FCE7F3',
    bgGradient: 'from-[#6B1340] via-[#4A114E] to-[#1D0B28]',
    borderColor: '#F472B6',
    glowColor: 'rgba(244, 114, 182, 0.72)',
    statMult: getPromotionStatMult(6),
    critBonus: getPromotionCritBonus(6),
    attrCapBonus: getPromotionCapBonus(6),
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: true,
    crestKind: 'MYTHIC_SOUL',
  },
};

export function getPromotionTierVisualMeta(tier?: HeroPromotionTier | number): PromotionTierVisualSpec {
  const safe = Math.max(0, Math.min(6, Math.floor(tier ?? 0))) as HeroPromotionTier;
  return PROMOTION_TIER_VISUALS[safe];
}

export interface TacticalInteractionInput {
  attackerFormation: FormationId;
  defenderFormation: FormationId;
  attackerRow: 'FRONT' | 'BACK';
  doctrineLevel: number;
  attackerElement: ElementType;
  defenderElement: ElementType;
  elementLevel: number;
  weather: WeatherType;
  terrain: TerrainType;
  adjacentBondLevel: 0 | 1 | 2 | 3;
  hasLoyalGuardianTrait: boolean;
  isHistoricalRivalEncounter: boolean;
}

export interface TacticalInteractionSummary {
  formationRowAtkMult: number;
  formationRowMagMult: number;
  formationRowCritBonus: number;
  formationMatchupMult: number;
  formationMatchupCritMod: number;
  formationPiercePct: number;
  formationRelation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  formationMatchupLabel: string;
  elementMasteryPct: number;
  elementMatchupMult: number;
  elementRelation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  adjacentBondAtkPct: number;
  rivalEncounterPct: number;
  combinedPhysicalMult: number;
  combinedStratagemMult: number;
}

export function computeTacticalInteractionPreview(
  input: TacticalInteractionInput
): TacticalInteractionSummary {
  const fRow = getFormationRowBonus(
    input.attackerFormation,
    input.attackerRow,
    input.doctrineLevel
  );
  const fMatchup = getFormationMatchup(input.attackerFormation, input.defenderFormation);
  const elemMasteryPct = getElementMasteryBonusPct(input.elementLevel);
  const elemCheck = getElementMultiplier(
    input.attackerElement,
    input.defenderElement,
    input.weather,
    input.terrain
  );

  const bondPassivePct = input.adjacentBondLevel >= 2 ? 8 : 0;
  const loyalBonusPct =
    input.hasLoyalGuardianTrait && input.adjacentBondLevel >= 1 ? 14 : 0;
  const adjacentBondAtkPct = bondPassivePct + loyalBonusPct;
  const rivalEncounterPct = input.isHistoricalRivalEncounter ? 15 : 0;

  const preDefenseBondMult = 1 + (adjacentBondAtkPct + rivalEncounterPct) / 100;
  const elemStatMult = 1 + elemMasteryPct / 100;

  const combinedPhysicalMult = Number(
    (
      elemStatMult *
      fRow.atkMult *
      preDefenseBondMult *
      fMatchup.mult *
      elemCheck.mult
    ).toFixed(2)
  );
  const combinedStratagemMult = Number(
    (
      elemStatMult *
      fRow.magMult *
      preDefenseBondMult *
      fMatchup.mult *
      elemCheck.mult
    ).toFixed(2)
  );

  return {
    formationRowAtkMult: Number(fRow.atkMult.toFixed(2)),
    formationRowMagMult: Number(fRow.magMult.toFixed(2)),
    formationRowCritBonus: fRow.critBonus,
    formationMatchupMult: fMatchup.mult,
    formationMatchupCritMod: fMatchup.critMod,
    formationPiercePct: Math.round((1 - fMatchup.pierceFactor) * 100),
    formationRelation: fMatchup.relation,
    formationMatchupLabel: fMatchup.label,
    elementMasteryPct: elemMasteryPct,
    elementMatchupMult: Number(elemCheck.mult.toFixed(2)),
    elementRelation: elemCheck.relation,
    adjacentBondAtkPct,
    rivalEncounterPct,
    combinedPhysicalMult,
    combinedStratagemMult,
  };
}
