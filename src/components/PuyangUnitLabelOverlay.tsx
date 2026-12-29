import React, { useEffect, useRef } from 'react';
import { BattleUnit } from '../types/game';
import { formatBattleShortUnitLabel } from './BattleSquadSprite';

interface PuyangUnitLabelOverlayProps {
  units: BattleUnit[];
  worldW: number;
  worldH: number;
  tileSize: number;
  selectedUid: string | null;
}

/**
 * Topmost Canvas 2D label layer (`z-[35]`, pointer-events-none) rendered strictly ABOVE
 * every tile, spear tip, war banner, and neighboring soldier sprite.
 * Draws each unit's micro HP/SP bar, max 4–5 char shortened name, and troop count
 * using crisp black `strokeText` outlines matching the original battlefield readability.
 */
export const PuyangUnitLabelOverlay: React.FC<PuyangUnitLabelOverlayProps> = React.memo(({
  units,
  worldW,
  worldH,
  tileSize,
  selectedUid,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Render at crisp 1.0x world coordinates (2400×1800) with vector-sharp strokeText
    if (canvas.width !== worldW || canvas.height !== worldH) {
      canvas.width = worldW;
      canvas.height = worldH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, worldW, worldH);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    const living = units.filter((u) => u.hp > 0);
    // Draw back-to-front by Y, selected unit last so its text stays clearest
    living.sort((a, b) => {
      if (a.uid === selectedUid) return 1;
      if (b.uid === selectedUid) return -1;
      return a.y - b.y || a.x - b.x;
    });

    for (const u of living) {
      const cx = (u.x + 0.5) * tileSize;
      const baseBottomY = (u.y + 1) * tileSize;
      const isAlly = u.team === 'ALLY';
      const hpRatio = Math.max(0, Math.min(1, u.hp / Math.max(1, u.stats.maxHp)));
      const spRatio = Math.max(0, Math.min(1, u.sp / Math.max(1, u.stats.maxSp || 100)));
      const isCritical = hpRatio <= 0.35;
      const isSelected = u.uid === selectedUid;

      // 1) Compact HP & SP bars neatly anchored beneath soldier feet
      const barW = 44;
      const barX = Math.round(cx - barW / 2);
      const hpY = Math.round(baseBottomY - 19);
      const hpColor = isAlly
        ? hpRatio > 0.35
          ? '#4ADE80'
          : '#FBBF24'
        : hpRatio > 0.35
        ? '#F87171'
        : '#F59E0B';

      ctx.fillStyle = 'rgba(5, 6, 8, 0.90)';
      ctx.fillRect(barX - 1, hpY - 1, barW + 2, 5.5);
      ctx.fillStyle = hpColor;
      ctx.fillRect(barX, hpY, Math.max(2, Math.round(barW * hpRatio)), 3.5);

      const spY = hpY + 4;
      ctx.fillStyle = 'rgba(8, 12, 18, 0.85)';
      ctx.fillRect(barX, spY, barW, 2);
      ctx.fillStyle = '#60A5FA';
      ctx.fillRect(barX, spY, Math.round(barW * spRatio), 2);

      // 2) Shortened unit name (max 4–5 chars) with bold black strokeText outline
      const shortName = formatBattleShortUnitLabel(u);
      const nameY = baseBottomY - 7;
      ctx.font = `${isSelected ? '900' : '800'} 11.5px "Noto Sans KR", sans-serif`;
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = '#050507';
      ctx.strokeText(shortName, cx, nameY);
      ctx.fillStyle = isSelected
        ? '#FEF08A'
        : isAlly
        ? '#EAF6FF'
        : u.isBoss
        ? '#FDE68A'
        : '#FFE6DC';
      ctx.fillText(shortName, cx, nameY);

      // 3) Crisp troop HP number directly below name with black strokeText outline
      const hpText = u.hp.toLocaleString();
      const hpTextY = baseBottomY + 4.5;
      ctx.font = '800 10.5px "JetBrains Mono", monospace';
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = '#050507';
      ctx.strokeText(hpText, cx, hpTextY);
      ctx.fillStyle = isCritical ? '#FF9A8B' : '#FFFDF5';
      ctx.fillText(hpText, cx, hpTextY);
    }
  }, [units, worldW, worldH, tileSize, selectedUid]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="puyang-unit-label-overlay"
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 block"
      style={{
        width: `${worldW}px`,
        height: `${worldH}px`,
        zIndex: 35,
      }}
    />
  );
});
