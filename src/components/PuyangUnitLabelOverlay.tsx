import React, { useEffect, useRef } from 'react';
import { BattleUnit } from '../types/game';
import { formatBattleShortUnitLabel } from './BattleSquadSprite';
import { getHeroPrestigeBadge } from '../utils/battleUnitVisuals';

interface PuyangUnitLabelOverlayProps {
  units: BattleUnit[];
  worldW: number;
  worldH: number;
  tileSize: number;
  selectedUid: string | null;
  /** Optional camera viewport params for low-memory viewport-sized canvas rendering */
  camX?: number;
  camY?: number;
  zoom?: number;
  vpW?: number;
  vpH?: number;
}

/**
 * Memory-light topmost DPR Canvas 2D label layer (`z-[35]`, pointer-events-none).
 * Uses a viewport-sized canvas (instead of allocating a giant full-world bitmap),
 * skips offscreen units, and draws micro HP/SP bars, Master/Shingi tags,
 * enemy corps indicator dots, and crisp black-outlined labels.
 */
export const PuyangUnitLabelOverlay: React.FC<PuyangUnitLabelOverlayProps> = React.memo(({
  units,
  worldW,
  worldH,
  tileSize,
  selectedUid,
  camX = 0,
  camY = 0,
  zoom = 1,
  vpW,
  vpH,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const useViewportMode = typeof vpW === 'number' && typeof vpH === 'number' && vpW > 0 && vpH > 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const drawW = useViewportMode ? vpW! : worldW;
    const drawH = useViewportMode ? vpH! : worldH;
    const targetW = Math.round(drawW * (useViewportMode ? dpr : 1));
    const targetH = Math.round(drawH * (useViewportMode ? dpr : 1));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    if (useViewportMode) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, drawW, drawH);
      ctx.translate(-camX * zoom, -camY * zoom);
      ctx.scale(zoom, zoom);
    } else {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, worldW, worldH);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    const pad = tileSize * 1.4;
    const minWX = useViewportMode ? camX - pad : 0;
    const minWY = useViewportMode ? camY - pad : 0;
    const maxWX = useViewportMode ? camX + vpW! / Math.max(0.1, zoom) + pad : worldW;
    const maxWY = useViewportMode ? camY + vpH! / Math.max(0.1, zoom) + pad : worldH;

    const living = units.filter((u) => {
      if (u.hp <= 0) return false;
      if (!useViewportMode) return true;
      const ux = (u.x + 0.5) * tileSize;
      const uy = (u.y + 0.5) * tileSize;
      return ux >= minWX && ux <= maxWX && uy >= minWY && uy <= maxWY;
    });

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
      const prestige = getHeroPrestigeBadge(u.heroId, u.team);

      // 1) Compact HP & SP bars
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

      // 2) Shortened unit name + optional prestige dot (명장/신기) or enemy corps dot
      const shortName = formatBattleShortUnitLabel(u);
      const displayName = prestige ? `[${prestige.shortLabel}]${shortName}` : shortName;
      const nameY = baseBottomY - 7;
      ctx.font = `${isSelected ? '900' : '800'} 11.2px "Noto Sans KR", sans-serif`;
      if (prestige) {
        ctx.lineWidth = 4.8;
        ctx.strokeStyle = prestige.kind === 'SHINGI' ? 'rgba(45, 212, 191, 0.55)' : 'rgba(251, 191, 36, 0.55)';
        ctx.strokeText(displayName, cx, nameY);
      }
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#050507';
      ctx.strokeText(displayName, cx, nameY);
      ctx.fillStyle = isSelected
        ? '#FEF08A'
        : prestige?.kind === 'SHINGI'
        ? '#99F6E4'
        : prestige?.kind === 'MASTER'
        ? '#FDE68A'
        : isAlly
        ? '#EAF6FF'
        : u.isBoss
        ? '#FDE68A'
        : '#FFE6DC';
      ctx.fillText(displayName, cx, nameY);

      if (!isAlly && u.enemyCorpsColor) {
        const textHalfW = ctx.measureText(displayName).width / 2;
        const dotX = cx - textHalfW - 5.5;
        ctx.fillStyle = u.enemyCorpsColor;
        ctx.strokeStyle = '#050507';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(dotX, nameY, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 3) Troop HP count
      const hpText = u.hp.toLocaleString();
      const hpTextY = baseBottomY + 4.5;
      ctx.font = '800 10.2px "JetBrains Mono", monospace';
      ctx.lineWidth = 3.3;
      ctx.strokeStyle = '#050507';
      ctx.strokeText(hpText, cx, hpTextY);
      ctx.fillStyle = isCritical ? '#FF9A8B' : '#FFFDF5';
      ctx.fillText(hpText, cx, hpTextY);
    }

    ctx.restore();
  }, [units, worldW, worldH, tileSize, selectedUid, camX, camY, zoom, vpW, vpH, useViewportMode]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="puyang-unit-label-overlay"
      aria-hidden="true"
      className={
        useViewportMode
          ? 'pointer-events-none absolute inset-0 block w-full h-full'
          : 'pointer-events-none absolute top-0 left-0 block'
      }
      style={
        useViewportMode
          ? { zIndex: 35 }
          : {
              width: `${worldW}px`,
              height: `${worldH}px`,
              zIndex: 35,
            }
      }
    />
  );
});
