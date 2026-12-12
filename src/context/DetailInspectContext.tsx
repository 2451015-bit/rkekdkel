import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  BossSkillMechanicId,
  BuildingId,
  ElementType,
  FormationId,
  FormationWeaponId,
  GameSaveState,
  HeroStatShopKey,
  HorseInstance,
  InventoryItem,
  MasterEmblemId,
  MasterTreasureInstance,
  MasterTreasureSlotId,
  MissionDifficulty,
  OrbGrade,
  RpgTraitId,
  SpecialTalismanId,
  TrainingBattlefieldId,
  TrainingSupplyId,
  TroopClassId,
} from '../types/game';

export type InspectTarget =
  | { kind: 'HERO'; heroId: string }
  | {
      kind: 'ENEMY';
      enemyId: string;
      customName?: string;
      customTitle?: string;
      level?: number;
      difficulty?: number;
      isBoss?: boolean;
      bossMechanicId?: BossSkillMechanicId;
      troopClass?: TroopClassId;
      element?: ElementType;
      overridePortraitUrl?: string;
    }
  | { kind: 'ITEM'; templateId: string; instance?: InventoryItem; ownerHeroId?: string }
  | { kind: 'SKILL'; skillId: string; level?: number; heroId?: string }
  | { kind: 'COMBO_SKILL'; comboId: string }
  | { kind: 'TRAINING_SUPPLY'; supplyId: TrainingSupplyId }
  | {
      kind: 'TRAINING_BATTLEFIELD';
      battlefieldId: TrainingBattlefieldId;
      difficulty?: MissionDifficulty;
    }
  | { kind: 'ORB'; grade: OrbGrade }
  | { kind: 'FORMATION'; formationId: FormationId }
  | { kind: 'FORMATION_WEAPON'; weaponId: FormationWeaponId }
  | { kind: 'RPG_TRAIT'; traitId: RpgTraitId }
  | { kind: 'STAT_SHOP'; statKey: HeroStatShopKey }
  | { kind: 'TROOP_CLASS'; classId: TroopClassId; heroId?: string }
  | { kind: 'SPECIAL_REGIMENT'; regimentId: string }
  | { kind: 'STRATEGIC_FLAG'; flagId: string }
  | { kind: 'WAR_ART'; warArtId: string }
  | { kind: 'COMMAND_SEAL'; sealId: string }
  | { kind: 'MASTER_EMBLEM'; emblemId: MasterEmblemId }
  | { kind: 'SPECIAL_TALISMAN'; talismanId: SpecialTalismanId }
  | { kind: 'HORSE'; horse: HorseInstance }
  | { kind: 'MASTER_TREASURE'; treasure?: MasterTreasureInstance; slotId?: MasterTreasureSlotId }
  | { kind: 'BUILDING'; buildingId: BuildingId }
  | {
      kind: 'GENERIC';
      title: string;
      subtitle?: string;
      hanja?: string;
      badge?: string;
      accentColor?: string;
      imageUrl?: string;
      summary: string;
      details?: string[];
      sourceText?: string;
    };

export interface DetailInspectActions {
  inspectTarget: (target: InspectTarget) => void;
  inspectHero: (heroId: string) => void;
  inspectEnemy: (params: Omit<Extract<InspectTarget, { kind: 'ENEMY' }>, 'kind'>) => void;
  inspectItem: (templateId: string, instance?: InventoryItem, ownerHeroId?: string) => void;
  inspectSkill: (skillId: string, level?: number, heroId?: string) => void;
  inspectComboSkill: (comboId: string) => void;
  inspectSupply: (supplyId: TrainingSupplyId) => void;
  inspectBattlefield: (battlefieldId: TrainingBattlefieldId, difficulty?: MissionDifficulty) => void;
  inspectOrb: (grade: OrbGrade) => void;
  inspectFormation: (formationId: FormationId) => void;
  inspectFormationWeapon: (weaponId: FormationWeaponId) => void;
  inspectRpgTrait: (traitId: RpgTraitId) => void;
  inspectStatShop: (statKey: HeroStatShopKey) => void;
  inspectTroopClass: (classId: TroopClassId, heroId?: string) => void;
  inspectRegiment: (regimentId: string) => void;
  inspectFlag: (flagId: string) => void;
  inspectWarArt: (warArtId: string) => void;
  inspectCommandSeal: (sealId: string) => void;
  inspectEmblem: (emblemId: MasterEmblemId) => void;
  inspectTalisman: (talismanId: SpecialTalismanId) => void;
  inspectHorse: (horse: HorseInstance) => void;
  inspectMasterTreasure: (treasure?: MasterTreasureInstance, slotId?: MasterTreasureSlotId) => void;
  inspectBuilding: (buildingId: BuildingId) => void;
  inspectGeneric: (payload: Omit<Extract<InspectTarget, { kind: 'GENERIC' }>, 'kind'>) => void;
  popInspect: () => void;
  closeInspect: () => void;
  stack: InspectTarget[];
  save?: GameSaveState;
  onSelectHeroInRoster?: (heroId: string) => void;
}

const noop = () => {};

const FALLBACK_CONTEXT: DetailInspectActions = {
  inspectTarget: noop,
  inspectHero: noop,
  inspectEnemy: noop,
  inspectItem: noop,
  inspectSkill: noop,
  inspectComboSkill: noop,
  inspectSupply: noop,
  inspectBattlefield: noop,
  inspectOrb: noop,
  inspectFormation: noop,
  inspectFormationWeapon: noop,
  inspectRpgTrait: noop,
  inspectStatShop: noop,
  inspectTroopClass: noop,
  inspectRegiment: noop,
  inspectFlag: noop,
  inspectWarArt: noop,
  inspectCommandSeal: noop,
  inspectEmblem: noop,
  inspectTalisman: noop,
  inspectHorse: noop,
  inspectMasterTreasure: noop,
  inspectBuilding: noop,
  inspectGeneric: noop,
  popInspect: noop,
  closeInspect: noop,
  stack: [],
};

const DetailInspectContext = createContext<DetailInspectActions>(FALLBACK_CONTEXT);

export const DetailInspectProvider: React.FC<{
  save?: GameSaveState;
  onSelectHeroInRoster?: (heroId: string) => void;
  children: React.ReactNode;
}> = ({ save, onSelectHeroInRoster, children }) => {
  const [stack, setStack] = useState<InspectTarget[]>([]);

  const inspectTarget = useCallback((target: InspectTarget) => {
    setStack((prev) => [...prev, target]);
  }, []);

  const popInspect = useCallback(() => {
    setStack((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));
  }, []);

  const closeInspect = useCallback(() => {
    setStack([]);
  }, []);

  const value = useMemo<DetailInspectActions>(
    () => ({
      inspectTarget,
      inspectHero: (heroId) => inspectTarget({ kind: 'HERO', heroId }),
      inspectEnemy: (params) => inspectTarget({ kind: 'ENEMY', ...params }),
      inspectItem: (templateId, instance, ownerHeroId) =>
        inspectTarget({ kind: 'ITEM', templateId, instance, ownerHeroId }),
      inspectSkill: (skillId, level, heroId) =>
        inspectTarget({ kind: 'SKILL', skillId, level, heroId }),
      inspectComboSkill: (comboId) => inspectTarget({ kind: 'COMBO_SKILL', comboId }),
      inspectSupply: (supplyId) => inspectTarget({ kind: 'TRAINING_SUPPLY', supplyId }),
      inspectBattlefield: (battlefieldId, difficulty) =>
        inspectTarget({ kind: 'TRAINING_BATTLEFIELD', battlefieldId, difficulty }),
      inspectOrb: (grade) => inspectTarget({ kind: 'ORB', grade }),
      inspectFormation: (formationId) => inspectTarget({ kind: 'FORMATION', formationId }),
      inspectFormationWeapon: (weaponId) => inspectTarget({ kind: 'FORMATION_WEAPON', weaponId }),
      inspectRpgTrait: (traitId) => inspectTarget({ kind: 'RPG_TRAIT', traitId }),
      inspectStatShop: (statKey) => inspectTarget({ kind: 'STAT_SHOP', statKey }),
      inspectTroopClass: (classId, heroId) =>
        inspectTarget({ kind: 'TROOP_CLASS', classId, heroId }),
      inspectRegiment: (regimentId) => inspectTarget({ kind: 'SPECIAL_REGIMENT', regimentId }),
      inspectFlag: (flagId) => inspectTarget({ kind: 'STRATEGIC_FLAG', flagId }),
      inspectWarArt: (warArtId) => inspectTarget({ kind: 'WAR_ART', warArtId }),
      inspectCommandSeal: (sealId) => inspectTarget({ kind: 'COMMAND_SEAL', sealId }),
      inspectEmblem: (emblemId) => inspectTarget({ kind: 'MASTER_EMBLEM', emblemId }),
      inspectTalisman: (talismanId) => inspectTarget({ kind: 'SPECIAL_TALISMAN', talismanId }),
      inspectHorse: (horse) => inspectTarget({ kind: 'HORSE', horse }),
      inspectMasterTreasure: (treasure, slotId) =>
        inspectTarget({ kind: 'MASTER_TREASURE', treasure, slotId }),
      inspectBuilding: (buildingId) => inspectTarget({ kind: 'BUILDING', buildingId }),
      inspectGeneric: (payload) => inspectTarget({ kind: 'GENERIC', ...payload }),
      popInspect,
      closeInspect,
      stack,
      save,
      onSelectHeroInRoster,
    }),
    [inspectTarget, popInspect, closeInspect, stack, save, onSelectHeroInRoster]
  );

  return (
    <DetailInspectContext.Provider value={value}>{children}</DetailInspectContext.Provider>
  );
};

export function useDetailInspect(): DetailInspectActions {
  return useContext(DetailInspectContext);
}
