import React, { useEffect, useRef } from 'react';
import { BattleUnit, TerrainType } from '../types/game';
import { renderPuyangMinimapBase } from './PuyangCanvasRenderer';
import {
  PUYANG_SPAWN_GRID_COLS,
  PUYANG_SPAWN_GRID_ROWS,
  PuyangMapMeta,
} from './puyangMapData';

interface BattlePuyangMinimapProps {
  meta: PuyangMapMeta;
  tiles: TerrainType[][];
  units: BattleUnit[];
  battleTitle: string;
  selectedUid: string | null;
  /** Real-time camera viewport normalized to [0..1] in 2400×1800 world space */
  viewportRect?: {
    xPct: number;
    yPct: number;
    wPct: number;
    hPct: number;
  } | null;
  /** Red 6×3 spawn outlines stay visible only while remaining > 0 */
  allySpawnRemaining?: number;
  enemySpawnRemaining?: number;
  onJumpToNormalized?: (normX: number, normY: number) => void;
  onToggleCollapse?: () => void;
}

const MM_W = 110;
const MM_H = 82;

/**
 * Fixed 110×82px antique-bronze tactical minimap matching IMG_8931 & IMG_8934:
 * - Pre-baked bitmap from the exact 2400×1800 Puyang painted terrain
 * - Yellow squares marking strategic citadels (성채)
 * - Red 6×3 spawn zone outlines while spawnRemaining > 0
 * - Live ally (cyan) & enemy (red/gold) unit pips
 * - Bright green camera viewport rectangle (#22C55E) synced with world pan/zoom
 * - Instant touch/pointer click & drag jump to any world coordinate
 */
export const BattlePuyangMinimap: React.FC<BattlePuyangMinimapProps> = React.memo(({
  meta,
  units,
  battleTitle,
  selectedUid,
  viewportRect,
  allySpawnRemaining = 0,
  enemySpawnRemaining = 0,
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
    return trimmed.length <= 6 ? trimmed : trimmed.slice(0, 6);
  }, [battleTitle]);

  const drawSpawnGrid = (rect: { x: number; y: number; w: number; h: number }, keyPrefix: string) => {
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
            fill="rgba(239, 68, 68, 0.14)"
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
      className="select-none rounded-[4px] border-2 border-[#7E6338] bg-gradient-to-b from-[#4E3D26] via-[#3B2E1C] to-[#261D12] p-[2px] shadow-[0_6px_18px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(246,214,148,0.32)]"
      style={{ width: `${MM_W + 8}px` }}
    >
      <div
        className="relative rounded-[2px] overflow-hidden border border-[#221A10] bg-[#4B5E26]"
        style={{ width: `${MM_W}px`, height: `${MM_H}px` }}
      >
        {/* Crisp pre-baked 110×82 terrain canvas */}
        <canvas
          ref={baseCanvasRef}
          width={MM_W}
          height={MM_H}
          className="block w-[110px] h-[82px]"
        />

        {/* Interactive SVG overlay: fortresses, spawn borders, unit pips, green viewport rect */}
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
          {/* Red 6×3 spawn zone outlines while remaining > 0 */}
          {enemySpawnRemaining > 0 && drawSpawnGrid(meta.enemySpawnRect, 'pm_es')}
          {allySpawnRemaining > 0 && drawSpawnGrid(meta.allySpawnRect, 'pm_as')}

          {/* Fortress yellow square markers */}
          {meta.fortresses.map((f) => {
            const fx = ((f.x + f.w / 2) / meta.worldW) * MM_W;
            const fy = ((f.y + f.h / 2) / meta.worldH) * MM_H;
            const size = f.isPrimaryNorth ? 5.2 : 4.2;
            return (
              <rect
                key={f.id}
                x={fx - size / 2}
                y={fy - size / 2}
                width={size}
                height={size}
                fill="#FACC15"
                stroke="#451A03"
                strokeWidth="0.7"
              />
            );
          })}

          {/* Live unit pips */}
          {units.map((u) => {
            if (u.hp <= 0) return null;
            const cx = ((u.x + 0.5) / meta.cols) * MM_W;
            const cy = ((u.y + 0.5) / meta.rows) * MM_H;
            const isSel = u.uid === selectedUid;
            const r = isSel ? 2.5 : u.isBoss ? 2.2 : 1.6;
            return (
              <circle
                key={`pm_u_${u.uid}`}
                cx={cx}
                cy={cy}
                r={r}
                fill={u.team === 'ALLY' ? '#38BDF8' : u.isBoss ? '#FDE047' : '#EF4444'}
                stroke={isSel ? '#FFFFFF' : '#111317'}
                strokeWidth={isSel ? 0.75 : 0.4}
              />
            );
          })}

          {/* Bright green camera viewport rectangle */}
          {viewportRect && (
            <rect
              x={viewportRect.xPct * MM_W}
              y={viewportRect.yPct * MM_H}
              width={Math.max(8, Math.min(MM_W, viewportRect.wPct * MM_W))}
              height={Math.max(6, Math.min(MM_H, viewportRect.hPct * MM_H))}
              fill="rgba(34, 197, 94, 0.08)"
              stroke="#22C55E"
              strokeWidth="1.5"
            />
          )}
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

      {/* Bottom ornate title plaque */}
      <div className="pt-[2px] pb-[0.5px] text-center leading-none">
        <span
          className="font-display text-[10px] font-bold tracking-[0.16em] text-[#F2D591]"
          style={{ textShadow: '0 1px 2px #000' }}
        >
          {shortTitle}
        </span>
      </div>
    </div>
  );
});
