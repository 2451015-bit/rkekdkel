import {
  GameSaveState,
  GukgiBenefitOptionId,
  GukgiBenefitPillar,
} from '../../types/game';

export interface GukgiBenefitOptionDef {
  id: GukgiBenefitOptionId;
  pillar: GukgiBenefitPillar;
  name: string;
  hanja: string;
  maxLevel: number;
  baseGoldCost: number;
  baseFameCost: number;
  costStepMult: number;
  summary: string;
  perLevelLabel: string;
}

export const GUKGI_BENEFIT_PILLAR_META: Record<
  GukgiBenefitPillar,
  { label: string; hanja: string; accent: string; desc: string }
> = {
  UPKEEP: {
    label: '소모량 절감',
    hanja: '耗減軍律',
    accent: '#60A5FA',
    desc: '병력 비례 금전 세금, 군량 소모량, 말 먹이 소모량을 직접 절감합니다.',
  },
  CULINARY: {
    label: '요리·군량 특성',
    hanja: '炊事兵站',
    accent: '#F59E0B',
    desc: '음식·요리의 군량 환산 효율, 사기 진작, 장기 비축 보너스를 확장합니다.',
  },
  HORSE: {
    label: '말·기병 옵션',
    hanja: '馬政鐵騎',
    accent: '#34D399',
    desc: '마구간 사료 효율, 저장소 자동 급여 훈련 보너스, 기병 전투 위력을 강화합니다.',
  },
};

export const GUKGI_BENEFIT_OPTIONS: GukgiBenefitOptionDef[] = [
  // 소모량 절감 (UPKEEP)
  {
    id: 'gb_tax_relief',
    pillar: 'UPKEEP',
    name: '병력 세정 절감',
    hanja: '軍賦輕減',
    maxLevel: 5,
    baseGoldCost: 140,
    baseFameCost: 30,
    costStepMult: 1.45,
    summary: '병력 수에 비례해 부과되는 금전 세금·유지비를 경감합니다.',
    perLevelLabel: '금전 세금·유지비 -6%/Lv (최대 -30%)',
  },
  {
    id: 'gb_ration_save',
    pillar: 'UPKEEP',
    name: '절약 군량 규율',
    hanja: '節糧軍紀',
    maxLevel: 5,
    baseGoldCost: 130,
    baseFameCost: 30,
    costStepMult: 1.45,
    summary: '병력 유지에 소모되는 일일 군량 소비량을 절감합니다.',
    perLevelLabel: '군량 소모 -6%/Lv (최대 -30%)',
  },
  {
    id: 'gb_horse_feed_save',
    pillar: 'UPKEEP',
    name: '마초 절감 마정',
    hanja: '節草馬政',
    maxLevel: 5,
    baseGoldCost: 110,
    baseFameCost: 25,
    costStepMult: 1.4,
    summary: '마구간 저장소에서 말에게 공급하는 먹이 소모량을 절감합니다.',
    perLevelLabel: '말 먹이 소모 -8%/Lv (최대 -40%)',
  },

  // 요리·군량 특성 (CULINARY)
  {
    id: 'gb_culinary_yield',
    pillar: 'CULINARY',
    name: '취사 병참 비결',
    hanja: '炊事增糧',
    maxLevel: 5,
    baseGoldCost: 120,
    baseFameCost: 25,
    costStepMult: 1.42,
    summary: '음식·요리를 군량으로 편입할 때 종류별 환산 수량을 크게 높입니다.',
    perLevelLabel: '요리 군량 환산량 +10%/Lv (최대 +50%)',
  },
  {
    id: 'gb_culinary_morale',
    pillar: 'CULINARY',
    name: '군영 식선 도감',
    hanja: '食膳振氣',
    maxLevel: 5,
    baseGoldCost: 135,
    baseFameCost: 30,
    costStepMult: 1.45,
    summary: '요리를 군량으로 편입할 때 추가로 상승하는 전군 사기·보급 특성을 강화합니다.',
    perLevelLabel: '요리 사기 보너스 +2/Lv · 보급 특성 확장',
  },
  {
    id: 'gb_culinary_reserve',
    pillar: 'CULINARY',
    name: '장기 염장·비축술',
    hanja: '鹽藏備蓄',
    maxLevel: 5,
    baseGoldCost: 125,
    baseFameCost: 28,
    costStepMult: 1.42,
    summary: '상단 정산소에서 군량을 비축·전환할 때 추가 예비 군량을 확보합니다.',
    perLevelLabel: '추가 비축 효율 +8%/Lv (최대 +40%)',
  },

  // 말·기병 옵션 (HORSE)
  {
    id: 'gb_horse_nutrition',
    pillar: 'HORSE',
    name: '명마 사료 비전',
    hanja: '良飼調養',
    maxLevel: 5,
    baseGoldCost: 120,
    baseFameCost: 28,
    costStepMult: 1.42,
    summary: '마구간에서 말에게 먹이를 줄 때 회복되는 체력·컨디션·경험치가 증가합니다.',
    perLevelLabel: '먹이 회복·EXP +12%/Lv (최대 +60%)',
  },
  {
    id: 'gb_horse_auto_bonus',
    pillar: 'HORSE',
    name: '자동 급여 마정감',
    hanja: '自動養馬',
    maxLevel: 5,
    baseGoldCost: 130,
    baseFameCost: 30,
    costStepMult: 1.45,
    summary: '저장소 자동 급여 시 군마 호감도와 추가 조련 경험치 보너스를 부여합니다.',
    perLevelLabel: '자동 급여 시 호감도 +1/Lv · 추가 EXP',
  },
  {
    id: 'gb_horse_cavalry_might',
    pillar: 'HORSE',
    name: '철기 병참 위엄',
    hanja: '鐵騎威勢',
    maxLevel: 5,
    baseGoldCost: 160,
    baseFameCost: 40,
    costStepMult: 1.5,
    summary: '군마가 배속된 장수의 공격·방어 능력치와 기동 효율을 높입니다.',
    perLevelLabel: '배속 군마 전투 공/방 +3%/Lv (최대 +15%)',
  },
];

export const GUKGI_BENEFIT_MAP: Record<GukgiBenefitOptionId, GukgiBenefitOptionDef> =
  Object.fromEntries(GUKGI_BENEFIT_OPTIONS.map((o) => [o.id, o])) as Record<
    GukgiBenefitOptionId,
    GukgiBenefitOptionDef
  >;

export function getGukgiBenefitUpgradeCost(
  def: GukgiBenefitOptionDef,
  currentLevel: number
): { goldCost: number; fameCost: number } {
  const mult = Math.pow(def.costStepMult, Math.max(0, currentLevel));
  return {
    goldCost: Math.round(def.baseGoldCost * mult),
    fameCost: Math.round(def.baseFameCost * mult),
  };
}

export interface EvaluatedGukgiBenefits {
  taxGoldReducePct: number;
  foodUpkeepReducePct: number;
  horseFeedReducePct: number;
  culinaryRationYieldPct: number;
  culinaryMoraleBonus: number;
  culinaryReserveBonusPct: number;
  horseNutritionPct: number;
  horseAutoAffinityBonus: number;
  horseAutoExpBonus: number;
  horseCavalryCombatPct: number;
  totalInvestedLevels: number;
  maxTotalLevels: number;
  fromTechNotes: string[];
}

/**
 * 국기(國器) 혜택 옵션 + 기존 국기 기술 트리 연계를 통합 계산합니다.
 */
export function evaluateGukgiBenefits(
  save: Pick<GameSaveState, 'gukgiBenefitLevels' | 'strategyTechLevels'>
): EvaluatedGukgiBenefits {
  const lv = save.gukgiBenefitLevels ?? {};
  const tech = save.strategyTechLevels ?? {};

  const techImperialTaxLv = tech.tech_gov_imperial_tax ?? 0;
  const techGranaryLv = tech.tech_gov_granary ?? 0;
  const techPosthorseLv = tech.tech_gov_posthorse ?? 0;
  const techHerbsLv = tech.tech_gov_herbs ?? 0;
  const techItemCraftLv = tech.tech_gov_item_craft ?? 0;

  const taxGoldReducePct = Math.min(
    55,
    (lv.gb_tax_relief ?? 0) * 6 + techImperialTaxLv * 3
  );
  const foodUpkeepReducePct = Math.min(
    55,
    (lv.gb_ration_save ?? 0) * 6 + techGranaryLv * 3
  );
  const horseFeedReducePct = Math.min(
    60,
    (lv.gb_horse_feed_save ?? 0) * 8 + techPosthorseLv * 4
  );

  const culinaryRationYieldPct =
    (lv.gb_culinary_yield ?? 0) * 10 + techGranaryLv * 4 + techItemCraftLv * 3;
  const culinaryMoraleBonus =
    (lv.gb_culinary_morale ?? 0) * 2 + Math.floor(techHerbsLv / 2);
  const culinaryReserveBonusPct =
    (lv.gb_culinary_reserve ?? 0) * 8 + techGranaryLv * 3;

  const horseNutritionPct =
    (lv.gb_horse_nutrition ?? 0) * 12 + techPosthorseLv * 5 + techHerbsLv * 3;
  const horseAutoAffinityBonus =
    (lv.gb_horse_auto_bonus ?? 0) + (techPosthorseLv >= 2 ? 1 : 0);
  const horseAutoExpBonus =
    (lv.gb_horse_auto_bonus ?? 0) * 18 + techPosthorseLv * 6;
  const horseCavalryCombatPct =
    (lv.gb_horse_cavalry_might ?? 0) * 3 + techPosthorseLv * 2;

  const totalInvestedLevels = GUKGI_BENEFIT_OPTIONS.reduce(
    (sum, opt) => sum + Math.min(opt.maxLevel, Math.max(0, lv[opt.id] ?? 0)),
    0
  );
  const maxTotalLevels = GUKGI_BENEFIT_OPTIONS.reduce(
    (sum, opt) => sum + opt.maxLevel,
    0
  );

  const fromTechNotes: string[] = [];
  if (techImperialTaxLv > 0) {
    fromTechNotes.push(`국기 [황실조세] Lv.${techImperialTaxLv} → 금전 세금 -${techImperialTaxLv * 3}%`);
  }
  if (techGranaryLv > 0) {
    fromTechNotes.push(
      `국기 [상평창] Lv.${techGranaryLv} → 군량 소모 -${techGranaryLv * 3}%, 요리 환산 +${techGranaryLv * 4}%`
    );
  }
  if (techPosthorseLv > 0) {
    fromTechNotes.push(
      `국기 [역마제] Lv.${techPosthorseLv} → 말 먹이 -${techPosthorseLv * 4}%, 사료 효율 +${techPosthorseLv * 5}%, 기병 +${techPosthorseLv * 2}%`
    );
  }
  if (techHerbsLv > 0) {
    fromTechNotes.push(
      `국기 [본초학] Lv.${techHerbsLv} → 사료 회복 +${techHerbsLv * 3}%, 요리 사기 +${Math.floor(techHerbsLv / 2)}`
    );
  }

  return {
    taxGoldReducePct,
    foodUpkeepReducePct,
    horseFeedReducePct,
    culinaryRationYieldPct,
    culinaryMoraleBonus,
    culinaryReserveBonusPct,
    horseNutritionPct,
    horseAutoAffinityBonus,
    horseAutoExpBonus,
    horseCavalryCombatPct,
    totalInvestedLevels,
    maxTotalLevels,
    fromTechNotes,
  };
}

export function upgradeGukgiBenefitOnSave(
  save: GameSaveState,
  optionId: GukgiBenefitOptionId
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const def = GUKGI_BENEFIT_MAP[optionId];
  if (!def) {
    return { ok: false, message: '알 수 없는 국기 혜택 옵션입니다.', nextSave: save };
  }
  const curLv = Math.max(0, save.gukgiBenefitLevels?.[optionId] ?? 0);
  if (curLv >= def.maxLevel) {
    return { ok: false, message: `[${def.name}] 이미 최대 레벨(Lv.${def.maxLevel})입니다.`, nextSave: save };
  }
  const cost = getGukgiBenefitUpgradeCost(def, curLv);
  if (save.gold < cost.goldCost || save.fame < cost.fameCost) {
    return {
      ok: false,
      message: `은화 ${cost.goldCost.toLocaleString()} · 위명 ${cost.fameCost.toLocaleString()}이 필요합니다.`,
      nextSave: save,
    };
  }
  const nextLv = curLv + 1;
  return {
    ok: true,
    message: `국기 혜택 [${def.name}] Lv.${nextLv} 개방! (${def.perLevelLabel})`,
    nextSave: {
      ...save,
      gold: save.gold - cost.goldCost,
      fame: save.fame - cost.fameCost,
      gukgiBenefitLevels: {
        ...(save.gukgiBenefitLevels ?? {}),
        [optionId]: nextLv,
      },
    },
  };
}
