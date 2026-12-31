import React, { useEffect, useRef } from 'react';
import { BattleUnit, TerrainType } from '../types/game';
import { renderPuyangMinimapBase } from './PuyangCanvasRenderer';
import {
  PUYANG_SPAWN_GRID_COLS,
  PUYANG_SPAWN_GRID_ROWS,
  PuyangMapMeta,
  WorldRect,
} from './puyangMapData';

interface BattlePuyangMinimapProps {
  meta: PuyangMapMeta;
  tiles: TerrainType[][];
  units: BattleUnit[];
  battleTitle: string;
  selectedUid: string | null;
  /** Real-time camera viewport normalized to [0..1] in 1800×1320 world space */
  viewportRect?: {
    xPct: number;
    yPct: number;
    wPct: number;
    hPct: number;
  } | null;
  /** Red 6×3 spawn outlines stay visible only while remaining > 0 */
  allySpawnRemaining?: number;
  enemySpawnRemaining?: number;
  wave2SpawnRect?: WorldRect | null;
  wave2SpawnRemaining?: number;
  /** Optional turn / remaining days label rendered cleanly on bottom plaque */
  daysRemainingText?: string;
  onJumpToNormalized?: (normX: number, normY: number) => void;
  onToggleCollapse?: () => void;
}

const MM_W = 110;
const MM_H = 82;

/**
 * Fixed 110×82px classic antique-bronze tactical minimap matching the reference screenshot:
 * - Pre-baked bitmap from the 1800×1320 Puyang pixel-art terrain
 * - STRICTLY 2 diagonal citadels (Ally blue-gold square top-left, Enemy crimson-gold square bottom-right)
 * - Active red 6×3 spawn outlines while remaining > 0 (including Wave 2 reinforcement zone)
 * - Live ally (navy-cyan) & enemy (crimson/gold) unit pips
 * - Bright green camera viewport rectangle (#22C55E) synced with world pan/zoom
 */
export const BattlePuyangMinimap: React.FC<BattlePuyangMinimapProps> = React.memo(({
  meta,
  units,
  battleTitle,
  selectedUid,
  viewportRect,
  allySpawnRemaining = 0,
  enemySpawnRemaining = 0,
  wave2SpawnRect = null,
  wave2SpawnRemaining = 0,
  daysRemainingText,
  onJumpToNormalized,
  onToggleCollapse,
}) => {
  const baseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const c = baseCanvasRef.current;
    if (!c) return;
    renderPuyangMinimapBase(c, meta);
  }, [meta]);

  const jumpFromEvent = React.useCallback(
    (e: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>) => {
      if (!onJumpToNormalized) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const normY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      onJumpToNormalized(normX, normY);
    },
    [onJumpToNormalized]
  );

  const shortTitle = React.useMemo(() => {
    if (!battleTitle) return '복양';
    const trimmed = battleTitle.trim();
    return trimmed.length <= 5 ? trimmed : trimmed.slice(0, 5);
  }, [battleTitle]);

  const drawSpawnGrid = (rect: WorldRect, keyPrefix: string) => {
    const sx = (rect.x / meta.worldW) * MM_W;
    const sy = (rect.y / meta.worldH) * MM_H;
    const sw = (rect.w / meta.worldW) * MM_W;
    const sh = (rect.h / meta.worldH) * MM_H;
    const cw = sw / PUYANG_SPAWN_GRID_COLS;
    const ch = sh / PUYANG_SPAWN_GRID_ROWS;
    const nodes: React.ReactNode[] = [];
    for (let r = 0; r < PUYANG_SPAWN_GRID_ROWS; r++) {
      for (let c = 0; c < PUYANG_SPAWN_GRID_COLS; c++) {
        nodes.push(
          <rect
            key={`${keyPrefix}_${r}_${c}`}
            x={sx + c * cw}
            y={sy + r * ch}
            width={cw}
            height={ch}
            fill="rgba(239, 68, 68, 0.2)"
            stroke="#FF5A36"
            strokeWidth="0.6"
          />
        );
      }
    }
    return nodes;
  };

  return (
    <div
      data-testid="battle-puyang-minimap"
      className="select-none rounded-[4px] border-2 border-[#7E6338] bg-gradient-to-b from-[#453520] via-[#312516] to-[#1F170E] p-[2px] shadow-[0_6px_18px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(246,214,148,0.28)]"
      style={{ width: `${MM_W + 8}px` }}
    >
      <div
        className="relative rounded-[2px] overflow-hidden border border-[#221A10] bg-[#36441C]"
        style={{ width: `${MM_W}px`, height: `${MM_H}px` }}
      >
        <canvas
          ref={baseCanvasRef}
          width={MM_W}
          height={MM_H}
          className="block w-[110px] h-[82px]"
          style={{ imageRendering: 'auto' }}
        />

        <svg
          viewBox={`0 0 ${MM_W} ${MM_H}`}
          role="img"
          aria-label={`${shortTitle} 전장 미니맵`}
          onPointerDown={(e) => {
            e.stopPropagation();
            draggingRef.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            jumpFromEvent(e);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            e.stopPropagation();
            jumpFromEvent(e);
          }}
          onPointerUp={(e) => {
            draggingRef.current = false;
            e.currentTarget.releasePointerCapture?.(e.pointerId);
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
          className="absolute inset-0 w-full h-full cursor-pointer touch-none"
        >
          {/* Active red 6×3 spawn grids */}
          {allySpawnRemaining > 0 && drawSpawnGrid(meta.allySpawnRect, 'pm_as')}
          {enemySpawnRemaining > 0 && drawSpawnGrid(meta.enemySpawnRect, 'pm_es')}
          {wave2SpawnRect && wave2SpawnRemaining > 0 && drawSpawnGrid(wave2SpawnRect, 'pm_w2')}

          {/* Strictly TWO faction citadels */}
          {meta.fortresses.map((f) => {
            const fx = ((f.x + f.w / 2) / meta.worldW) * MM_W;
            const fy = ((f.y + f.h / 2) / meta.worldH) * MM_H;
            const size = 6.2;
            const isAllyCit = f.faction === 'ALLY';
            return (
              <rect
                key={f.id}
                x={fx - size / 2}
                y={fy - size / 2}
                width={size}
                height={size}
                fill={isAllyCit ? '#3B82F6' : '#DC2626'}
                stroke="#FACC15"
                strokeWidth="0.9"
              >
                <title>{isAllyCit ? '아군 본성' : '적군 본성'}</title>
              </rect>
            );
          })}

          {/* Live unit pips */}
          {units.map((u) => {
            if (u.hp <= 0) return null;
            const cx = ((u.x + 0.5) / meta.cols) * MM_W;
            const cy = ((u.y + 0.5) / meta.rows) * MM_H;
            const isSel = u.uid === selectedUid;
            const r = isSel ? 2.6 : u.isBoss ? 2.2 : 1.7;
            return (
              <circle
                key={`pm_u_${u.uid}`}
                cx={cx}
                cy={cy}
                r={r}
                fill={u.team === 'ALLY' ? '#60A5FA' : u.isBoss ? '#FDE047' : '#EF4444'}
                stroke={isSel ? '#FFFFFF' : '#0B0B0D'}
                strokeWidth={isSel ? 0.8 : 0.45}
              >
                <title>{`${u.name} (${u.hp.toLocaleString()})`}</title>
              </circle>
            );
          })}

          {/* Bright green live camera viewport rectangle strictly clamped to minimap bounds */}
          {viewportRect && (() => {
            const rw = Math.max(8, Math.min(MM_W, viewportRect.wPct * MM_W));
            const rh = Math.max(6, Math.min(MM_H, viewportRect.hPct * MM_H));
            const rx = Math.max(0, Math.min(MM_W - rw, viewportRect.xPct * MM_W));
            const ry = Math.max(0, Math.min(MM_H - rh, viewportRect.yPct * MM_H));
            return (
              <rect
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill="rgba(34, 197, 94, 0.08)"
                stroke="#22C55E"
                strokeWidth="1.6"
              />
            );
          })()}
        </svg>

        {onToggleCollapse && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapse();
            }}
            title="미니맵 숨기기"
            aria-label="미니맵 숨기기"
            className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#241B11]/90 border border-[#B28C4B] text-[8px] font-bold text-[#F6E2BA] hover:bg-[#3A2D1C] flex items-center justify-center cursor-pointer leading-none"
          >
            ×
          </button>
        )}
      </div>

      {/* Bottom ornate plaque matching screenshot: region name + remaining days */}
      <div className="pt-[2px] pb-[0.5px] px-1 flex items-center justify-between gap-1 leading-none">
        <span
          className="font-display text-[9.5px] font-bold tracking-[0.06em] text-[#F2D591] truncate"
          style={{ textShadow: '0 1px 2px #000' }}
        >
          {shortTitle}
        </span>
        {daysRemainingText && (
          <span
            className="font-mono-num text-[9px] font-bold text-[#FDE68A] shrink-0"
            style={{ textShadow: '0 1px 2px #000' }}
          >
            {daysRemainingText}
          </span>
        )}
      </div>
    </div>
  );
});
