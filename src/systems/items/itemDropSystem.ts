import { ENEMY_TEMPLATES, HERO_TEMPLATES } from '../../data/gameData';
import { PROVINCE_DEFS } from '../../data/strategyExpansionData';
import { GameSaveState, MissionDef } from '../../types/game';
import {
  grantCatalogItemToSave,
  isBattleRunAlreadyClaimed,
  markBattleRunClaimed,
} from './itemAcquisitionSystem';
import { getCatalogItem } from './itemCatalog';
import { ensureItemEconomy } from './itemInventorySystem';
import { BattleLootDropEntry, ItemOriginMeta, LootGradeTier } from './itemTypes';

const PROVINCE_KEYWORD_MAP: Array<[string, string]> = [
  ['유주', 'youzhou'],
  ['기주', 'jizhou'],
  ['업', 'jizhou'],
  ['청주', 'qingzhou'],
  ['연주', 'yanzhou'],
  ['서주', 'xuzhou'],
  ['하비', 'xuzhou'],
  ['예주', 'yuzhou'],
  ['허창', 'yuzhou'],
  ['사예', 'sili'],
  ['낙양', 'sili'],
  ['사수관', 'sili'],
  ['장안', 'sili'],
  ['옹주', 'yongzhou'],
  ['서량', 'yongzhou'],
  ['형주', 'jingzhou'],
  ['양양', 'jingzhou'],
  ['적벽', 'jingzhou'],
  ['양주', 'yangzhou'],
  ['강동', 'yangzhou'],
  ['건업', 'yangzhou'],
  ['익주', 'yizhou'],
  ['성도', 'yizhou'],
  ['한중', 'yizhou'],
  ['교주', 'jiaozhou'],
  ['남만', 'jiaozhou'],
];

export function resolveMissionProvinceId(mission: Pick<MissionDef, 'provinceId' | 'region' | 'title'>): string | undefined {
  if (mission.provinceId && PROVINCE_DEFS.some((p) => p.id === mission.provinceId)) {
    return mission.provinceId;
  }
  const haystack = `${mission.region ?? ''} ${mission.title ?? ''}`;
  for (const [kw, pid] of PROVINCE_KEYWORD_MAP) {
    if (haystack.includes(kw)) return pid;
  }
  return undefined;
}

export type BattleLootModeKey =
  | 'WORLD_BOSS'
  | 'TOWER'
  | 'PROVINCE_SIEGE'
  | 'CITADEL_DEFENSE'
  | 'TRAINING'
  | 'HERO_PATH'
  | 'PEOPLES_REBELLION'
  | 'HUNTING_GROUND'
  | 'STANDARD';

export function getBattleLootModeKey(mission: MissionDef): BattleLootModeKey {
  if (mission.raidBossId) return 'WORLD_BOSS';
  if (mission.towerFloor) return 'TOWER';
  if (mission.isCitadelDefense) return 'CITADEL_DEFENSE';
  if (mission.isTrainingBattlefield) return 'TRAINING';
  if (mission.provinceId) return 'PROVINCE_SIEGE';
  if (mission.category === 'HERO_PATH') return 'HERO_PATH';
  if (mission.category === 'PEOPLES_REBELLION') return 'PEOPLES_REBELLION';
  if (mission.category === 'HUNTING_GROUND') return 'HUNTING_GROUND';
  return 'STANDARD';
}

function getBattleCommanderStrBonusPct(save: GameSaveState | undefined, deployedIds: string[]): number {
  if (!save) return 0;
  let maxStr = 0;
  for (const hid of deployedIds) {
    const h = save.roster[hid];
    const tpl = HERO_TEMPLATES[hid];
    if (!h || !tpl) continue;
    const totalStr =
      tpl.baseStats.str +
      Math.round((h.level - 1) * tpl.growthPerLevel.str) +
      (h.allocatedStats?.str ?? 0);
    if (totalStr > maxStr) maxStr = totalStr;
  }
  return Math.min(25, Math.floor(maxStr / 8));
}

export interface RollBattleLootParams {
  victory: boolean;
  mission: MissionDef;
  day: number;
  turnsTaken: number;
  defeatedEnemyIds: string[];
  lootBonusPct?: number;
  battleRunId: string;
  save?: GameSaveState;
  isSweep?: boolean;
  rng?: () => number;
}

export function rollBattleLootDrops(params: RollBattleLootParams): BattleLootDropEntry[] {
  if (!params.victory) {
    // 패배 시 승리 전용 전리품 지급 완전 차단
    return [];
  }

  const rng = params.rng ?? Math.random;
  const { mission, day, turnsTaken, defeatedEnemyIds, battleRunId, isSweep } = params;
  const modeKey = getBattleLootModeKey(mission);
  const provinceId = resolveMissionProvinceId(mission);
  const diff = Math.max(1, mission.difficulty ?? 1);
  const cmdStrPct = getBattleCommanderStrBonusPct(params.save, params.save?.deployedIds ?? []);
  const perfBonusPct = turnsTaken <= 4 ? 18 : turnsTaken <= 7 ? 8 : 0;
  const effectiveLootPct = Math.max(0, (params.lootBonusPct ?? 0) + cmdStrPct + perfBonusPct);
  const dropMult = isSweep ? 0.85 : 1 + effectiveLootPct / 120;

  const entries: BattleLootDropEntry[] = [];
  const pushDrop = (
    itemId: string,
    quantity: number,
    lootGrade: LootGradeTier,
    extra?: Partial<ItemOriginMeta>
  ) => {
    const def = getCatalogItem(itemId);
    if (!def) return;
    const existing = entries.find((e) => e.itemId === itemId);
    if (existing) {
      existing.quantity += quantity;
      return;
    }
    entries.push({
      itemId,
      quantity,
      lootGrade,
      origin: {
        acquisitionPath: 'BATTLE_DROP',
        sourceLabel: extra?.sourceLabel ?? `${mission.title} 승전 전리품`,
        regionId: provinceId,
        battlefieldTitle: mission.title,
        scenarioCategory: modeKey,
        acquiredDay: day,
        lootGrade,
        battleRunId,
        ...extra,
      },
    });
  };

  // 1) 기본 전장 노획품 (일반/척후/철갑)
  const spearCount = diff >= 6 ? 2 : 1;
  pushDrop('loot_iron_spearhead', spearCount, 'NORMAL');

  if (rng() < Math.min(0.9, (0.42 + diff * 0.04) * dropMult)) {
    pushDrop('loot_scout_signal_arrow', 1, 'ADVANCED');
  }
  if (diff >= 3 && rng() < Math.min(0.88, (0.3 + diff * 0.045) * dropMult)) {
    pushDrop('loot_broken_armor_plates', diff >= 8 ? 2 : 1, 'ADVANCED');
  }

  // 2) 지역 연동 전장 드롭
  if (
    provinceId &&
    ['youzhou', 'jizhou', 'yongzhou'].includes(provinceId) &&
    rng() < Math.min(0.75, (0.28 + diff * 0.03) * dropMult)
  ) {
    pushDrop('loot_cavalry_war_bridle', 1, 'RARE');
  }
  if (
    (mission.type === 'SIEGE' || (provinceId && ['xuzhou', 'yanzhou', 'sili'].includes(provinceId))) &&
    diff >= 4 &&
    rng() < Math.min(0.72, (0.26 + diff * 0.035) * dropMult)
  ) {
    pushDrop('loot_siege_gunpowder_keg', 1, 'RARE');
  }
  if (
    provinceId &&
    ['sili', 'yuzhou', 'yanzhou'].includes(provinceId) &&
    diff >= 5 &&
    rng() < Math.min(0.55, (0.16 + diff * 0.028) * dropMult)
  ) {
    pushDrop('loot_ancient_tactical_tally', 1, 'HEROIC');
  }

  // 3) 지역 특산품 전리품 (공성전·지역 원정 시 해당 주 특산품 노획 가능)
  if (provinceId && (modeKey === 'PROVINCE_SIEGE' || diff >= 5)) {
    const provSpecMap: Record<string, string> = {
      youzhou: 'spec_youzhou_warhorse_pelt',
      jizhou: 'spec_jizhou_fine_grain',
      qingzhou: 'spec_qingzhou_sea_salt',
      yanzhou: 'spec_yanzhou_amber_inkstone',
      xuzhou: 'spec_xuzhou_crimson_timber',
      yuzhou: 'spec_yuzhou_imperial_porcelain',
      sili: 'spec_sili_luoyang_brocade',
      yongzhou: 'spec_yongzhou_xiliang_iron',
      jingzhou: 'spec_jingzhou_cloud_tea',
      yangzhou: 'spec_yangzhou_jiangnan_tea_silk',
      yizhou: 'spec_yizhou_shu_brocade_lacquer',
      jiaozhou: 'spec_jiaozhou_pearl_spice',
    };
    const specId = provSpecMap[provinceId];
    if (specId && (modeKey === 'PROVINCE_SIEGE' || rng() < 0.48 * dropMult)) {
      pushDrop(specId, 1, 'RARE', {
        sourceLabel: `${PROVINCE_DEFS.find((p) => p.id === provinceId)?.name ?? provinceId} 영토 전리품`,
      });
    }
  }

  // 4) 시나리오 / 특수 전장 전용 보물
  if (!isSweep) {
    if (modeKey === 'HERO_PATH' && rng() < Math.min(0.85, (0.42 + diff * 0.035) * dropMult)) {
      pushDrop('loot_scenario_hero_path_edict', 1, 'UNIQUE');
    } else if (modeKey === 'PEOPLES_REBELLION' && rng() < Math.min(0.85, (0.45 + diff * 0.035) * dropMult)) {
      pushDrop('loot_scenario_peoples_banner', 1, 'HEROIC');
    } else if (modeKey === 'HUNTING_GROUND' && rng() < Math.min(0.85, (0.45 + diff * 0.035) * dropMult)) {
      pushDrop('loot_scenario_hunting_horn', 1, 'HEROIC');
    } else if (modeKey === 'TOWER' && ((mission.towerFloor ?? 1) >= 3 || rng() < 0.55 * dropMult)) {
      pushDrop('loot_tower_jade_tablet', 1, 'LEGENDARY');
    } else if (modeKey === 'WORLD_BOSS') {
      pushDrop('loot_world_boss_dragon_scale', 1, 'UNIQUE');
    } else if (modeKey === 'CITADEL_DEFENSE') {
      pushDrop('loot_citadel_defense_crest', 1, 'HEROIC');
    }
  }

  // 5) 적 장수 고유 전리품 (실제 격파한 enemyTemplateId 기준)
  if (!isSweep && defeatedEnemyIds.length > 0) {
    for (const enemyId of defeatedEnemyIds) {
      const tpl = ENEMY_TEMPLATES[enemyId];
      if (!tpl) continue;
      if (enemyId === 'en_zhangjiao' && rng() < Math.min(0.85, 0.52 * dropMult)) {
        pushDrop('loot_enemy_zhangjiao_staff', 1, 'HEROIC', {
          defeatedEnemyId: enemyId,
          defeatedEnemyName: tpl.name,
          sourceLabel: `적장 [${tpl.name}] 격파 전리품`,
        });
      }
      if ((enemyId === 'en_huaxiong' || enemyId === 'en_pangde') && rng() < Math.min(0.85, 0.48 * dropMult)) {
        pushDrop('loot_enemy_huaxiong_axe', 1, 'HEROIC', {
          defeatedEnemyId: enemyId,
          defeatedEnemyName: tpl.name,
          sourceLabel: `적장 [${tpl.name}] 격파 전리품`,
        });
      }
      if (
        (enemyId === 'en_xiangyu' || enemyId === 'en_baiqi' || enemyId === 'en_hanxin') &&
        rng() < Math.min(0.9, 0.55 * dropMult)
      ) {
        pushDrop('loot_enemy_xiangyu_crest', 1, 'LEGENDARY', {
          defeatedEnemyId: enemyId,
          defeatedEnemyName: tpl.name,
          sourceLabel: `고대 명장 [${tpl.name}] 격파 전리품`,
        });
      }
    }
  }

  return entries;
}

export function rollDuelVictoryLootDrops(params: {
  victory: boolean;
  stageTitle: string;
  day: number;
  turnsTaken: number;
  battleRunId: string;
  isFirstClear?: boolean;
}): BattleLootDropEntry[] {
  if (!params.victory) return [];
  const entries: BattleLootDropEntry[] = [
    {
      itemId: 'loot_duel_champion_token',
      quantity: params.isFirstClear ? 2 : 1,
      lootGrade: 'RARE',
      origin: {
        acquisitionPath: 'BATTLE_DROP',
        sourceLabel: `일기토 [${params.stageTitle}] 승전 전리품`,
        battlefieldTitle: params.stageTitle,
        scenarioCategory: 'DUEL',
        acquiredDay: params.day,
        lootGrade: 'RARE',
        battleRunId: params.battleRunId,
      },
    },
  ];
  return entries;
}

export function claimBattleLootOnSave(
  save: GameSaveState,
  params: {
    battleRunId: string;
    drops: BattleLootDropEntry[];
  }
): { save: GameSaveState; claimedCount: number; skippedDuplicate: boolean } {
  const { battleRunId, drops } = params;
  if (!drops || drops.length === 0) {
    return { save, claimedCount: 0, skippedDuplicate: false };
  }

  let eco = ensureItemEconomy(save);
  if (battleRunId && isBattleRunAlreadyClaimed(eco, battleRunId)) {
    return { save, claimedCount: 0, skippedDuplicate: true };
  }

  let nextSave: GameSaveState = {
    ...save,
    itemEconomy: eco,
  };
  let claimedCount = 0;

  for (const drop of drops) {
    const res = grantCatalogItemToSave(nextSave, ensureItemEconomy, {
      itemId: drop.itemId,
      quantity: drop.quantity,
      origin: {
        ...drop.origin,
        battleRunId,
      },
      markUnique: drop.lootGrade === 'UNIQUE' || drop.lootGrade === 'LEGENDARY',
    });
    if (res.granted) {
      nextSave = res.save;
      claimedCount += drop.quantity;
    }
  }

  if (battleRunId) {
    eco = markBattleRunClaimed(ensureItemEconomy(nextSave), battleRunId);
    nextSave = {
      ...nextSave,
      itemEconomy: eco,
    };
  }

  return { save: nextSave, claimedCount, skippedDuplicate: false };
}
