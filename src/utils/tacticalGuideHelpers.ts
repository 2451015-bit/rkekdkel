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
  getPromotionCritBonus,
  getPromotionLabel,
  getPromotionStatMult,
} from './combatMath';

export type PromotionCrestKind = 'IRON' | 'COBALT' | 'AMETHYST' | 'GOLD' | 'RADIANT' | 'SUPREME';

export interface PromotionTierVisualSpec {
  tier: HeroPromotionTier;
  code: 'C' | 'B' | 'A' | 'S' | 'S★' | 'S★★';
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

export const PROMOTION_TIER_ORDER: HeroPromotionTier[] = [0, 1, 2, 3, 4, 5];

export const PROMOTION_TIER_VISUALS: Record<HeroPromotionTier, PromotionTierVisualSpec> = {
  0: {
    tier: 0,
    code: 'C',
    label: getPromotionLabel(0),
    rankTitle: '초출 신예',
    litStars: 0,
    maxStars: 5,
    color: '#B8AFA0',
    accentColor: '#7E8794',
    bgGradient: 'from-[#2A241E] to-[#1A1511]',
    borderColor: '#6E6559',
    glowColor: 'rgba(184, 175, 160, 0.25)',
    statMult: getPromotionStatMult(0),
    critBonus: getPromotionCritBonus(0),
    attrCapBonus: 0,
    unlocksTraitAwakening: false,
    unlocksCrescentCritCap: false,
    crestKind: 'IRON',
  },
  1: {
    tier: 1,
    code: 'B',
    label: getPromotionLabel(1),
    rankTitle: '숙련 부장',
    litStars: 1,
    maxStars: 5,
    color: '#63B3ED',
    accentColor: '#9AE0FF',
    bgGradient: 'from-[#182B42] to-[#101C2C]',
    borderColor: '#4F94D4',
    glowColor: 'rgba(99, 179, 237, 0.35)',
    statMult: getPromotionStatMult(1),
    critBonus: getPromotionCritBonus(1),
    attrCapBonus: 8,
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: false,
    crestKind: 'COBALT',
  },
  2: {
    tier: 2,
    code: 'A',
    label: getPromotionLabel(2),
    rankTitle: '정예 도독',
    litStars: 2,
    maxStars: 5,
    color: '#B589F2',
    accentColor: '#E1C8FF',
    bgGradient: 'from-[#2D1D44] to-[#191026]',
    borderColor: '#9B72CF',
    glowColor: 'rgba(181, 137, 242, 0.42)',
    statMult: getPromotionStatMult(2),
    critBonus: getPromotionCritBonus(2),
    attrCapBonus: 16,
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: false,
    crestKind: 'AMETHYST',
  },
  3: {
    tier: 3,
    code: 'S',
    label: getPromotionLabel(3),
    rankTitle: '일기당천 명장',
    litStars: 3,
    maxStars: 5,
    color: '#E2B75B',
    accentColor: '#FFF0B8',
    bgGradient: 'from-[#3D2C12] to-[#231909]',
    borderColor: '#D4A853',
    glowColor: 'rgba(226, 183, 91, 0.5)',
    statMult: getPromotionStatMult(3),
    critBonus: getPromotionCritBonus(3),
    attrCapBonus: 24,
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: false,
    crestKind: 'GOLD',
  },
  4: {
    tier: 4,
    code: 'S★',
    label: getPromotionLabel(4),
    rankTitle: '천하 영걸',
    litStars: 4,
    maxStars: 5,
    color: '#F5B041',
    accentColor: '#FFE8A3',
    bgGradient: 'from-[#4F2D10] via-[#3A200A] to-[#241305]',
    borderColor: '#F5B041',
    glowColor: 'rgba(245, 176, 65, 0.6)',
    statMult: getPromotionStatMult(4),
    critBonus: getPromotionCritBonus(4),
    attrCapBonus: 32,
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: true,
    crestKind: 'RADIANT',
  },
  5: {
    tier: 5,
    code: 'S★★',
    label: getPromotionLabel(5),
    rankTitle: '무쌍 패왕',
    litStars: 5,
    maxStars: 5,
    color: '#FF6B4A',
    accentColor: '#FFD67A',
    bgGradient: 'from-[#5B1814] via-[#3E130F] to-[#220908]',
    borderColor: '#FF7E5F',
    glowColor: 'rgba(255, 107, 74, 0.68)',
    statMult: getPromotionStatMult(5),
    critBonus: getPromotionCritBonus(5),
    attrCapBonus: 40,
    unlocksTraitAwakening: true,
    unlocksCrescentCritCap: true,
    crestKind: 'SUPREME',
  },
};

export function getPromotionTierVisualMeta(tier?: HeroPromotionTier | number): PromotionTierVisualSpec {
  const safe = Math.max(0, Math.min(5, Math.floor(tier ?? 0))) as HeroPromotionTier;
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
  comboSkillUnlocked: boolean;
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
    comboSkillUnlocked: input.adjacentBondLevel >= 3,
    combinedPhysicalMult,
    combinedStratagemMult,
  };
}
