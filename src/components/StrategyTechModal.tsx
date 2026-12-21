import React from 'react';
import { GameSaveState } from '../types/game';
import { HanmalTechTreeBoard } from './HanmalTechTreeBoard';

interface StrategyTechModalProps {
  save: GameSaveState;
  compact?: boolean;
  onResearchTech: (techId: string) => string;
  onAssignTechOfficer?: (slotIndex: 0 | 1, heroId: string | null) => string;
  onUpgradeGukgiBenefit?: (optionId: import('../types/game').GukgiBenefitOptionId) => string;
  onClose: () => void;
}

export const StrategyTechModal: React.FC<StrategyTechModalProps> = ({
  save,
  compact = false,
  onResearchTech,
  onAssignTechOfficer,
  onUpgradeGukgiBenefit,
  onClose,
}) => (
  <HanmalTechTreeBoard
    testId="strategy-tech-modal"
    headerTitle="군주의 길 · 패도 기술(技術)"
    initialTab="GUKGI2"
    gold={save.gold}
    fame={save.fame}
    wood={save.wood}
    iron={save.iron}
    stone={save.stone}
    buildings={save.buildings}
    strategyTechLevels={save.strategyTechLevels ?? {}}
    strategyTechOfficers={save.strategyTechOfficers ?? [null, null]}
    roster={save.roster}
    nationalPolicyId={save.nationalPolicyId}
    monarchHeroId={save.monarchHeroId}
    chancellorHeroId={save.chancellorHeroId}
    citadelCouncilStrategistId={save.citadelCouncilStrategistId}
    specialRegiments={save.specialRegiments}
    strategicFlags={save.strategicFlags}
    warArts={save.warArts}
    commandSeals={save.commandSeals}
    masterTreasures={save.masterTreasures}
    gukgiBenefitLevels={save.gukgiBenefitLevels}
    compact={compact}
    onResearchTech={onResearchTech}
    onAssignTechOfficer={onAssignTechOfficer}
    onUpgradeGukgiBenefit={onUpgradeGukgiBenefit}
    onClose={onClose}
  />
);
