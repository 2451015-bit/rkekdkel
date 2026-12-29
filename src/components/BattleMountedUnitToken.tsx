import React from 'react';
import { BattleUnit, FormationId } from '../types/game';
import { BattleSquadSprite, TokenTerrainSummary } from './BattleSquadSprite';

export type { TokenTerrainSummary };

interface BattleMountedUnitTokenProps {
  unit: BattleUnit;
  formationId: FormationId;
  isSelected: boolean;
  isCriticalLow: boolean;
  isAttackable: boolean;
  hasActed: boolean;
  isDenseBoard: boolean;
  isVeryDenseBoard: boolean;
  militiaHp: number;
  isMilitiaLineage: boolean;
  unitAnimClass?: string;
  terrainSummary?: TokenTerrainSummary | null;
  suppressOverlayLabel?: boolean;
}

/**
 * Fully delegates to the crisp classic 2.5D pixel-art soldier-cluster sprite (BattleSquadSprite).
 * Circular medallion tokens and mounted single-rider icons have been completely removed.
 */
export const BattleMountedUnitToken: React.FC<BattleMountedUnitTokenProps> = React.memo((props) => {
  return <BattleSquadSprite {...props} />;
});
