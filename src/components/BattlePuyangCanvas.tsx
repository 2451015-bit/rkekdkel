import React, { useEffect, useRef } from 'react';
import {
  getOrCreatePuyangTerrainCanvas,
  renderPuyangFortresses,
  renderPuyangSpawnZone,
} from './PuyangCanvasRenderer';
import { PuyangMapMeta } from './puyangMapData';

interface BattlePuyangCanvasProps {
  meta: PuyangMapMeta;
  /** World-space pixel coordinate of the viewport's top-left corner */
  camX: number;
  camY: number;
  /** Current world-to-screen zoom factor (1.0 = 1:1 world pixel) */
  zoom: number;
  /** Viewport size in CSS pixels */
  vpW: number;
  vpH: number;
  /** Pending unspawned ally count; zone stays visible while >=1, fades out 0.3s at 0 */
  allySpawnRemaining: number;
  /** Pending unspawned enemy count; zone stays visible while >=1, fades out 0.3s at 0 */
  enemySpawnRemaining: number;
}

const FADE_DURATION_MS = 300;

/**
 * DPR-aware viewport-only Canvas2D renderer for the 2400×1800 Puyang battlefield.
 * Enforces exact draw order:
 *   1. Offscreen-cached Terrain (cropped strictly to current camera viewport)
 *   2. 6×3 Red Semi-Transparent Respawn Borders (fade out over 0.3s once spawnRemaining hits 0, then removed)
 *   3. Quarter-view 3D Fortresses / Citadels
 * (Units & Effects layer cleanly above at aligned world→screen coordinates.)
 */
export const BattlePuyangCanvas: React.FC<BattlePuyangCanvasProps> = React.memo(({
  meta,
  camX,
  camY,
  zoom,
  vpW,
  vpH,
  allySpawnRemaining,
  enemySpawnRemaining,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const allyFadeStartRef = useRef<number | null>(allySpawnRemaining > 0 ? null : 0);
  const enemyFadeStartRef = useRef<number | null>(enemySpawnRemaining > 0 ? null : 0);
  const rafRef = useRef<number | null>(null);

  // Track fade transitions when spawnRemaining hits 0
  useEffect(() => {
    if (allySpawnRemaining > 0) {
      allyFadeStartRef.current = null;
    } else if (allyFadeStartRef.current === null) {
      allyFadeStartRef.current = performance.now();
    }
  }, [allySpawnRemaining]);

  useEffect(() => {
    if (enemySpawnRemaining > 0) {
      enemyFadeStartRef.current = null;
    } else if (enemyFadeStartRef.current === null) {
      enemyFadeStartRef.current = performance.now();
    }
  }, [enemySpawnRemaining]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || vpW <= 0 || vpH <= 0 || zoom <= 0) return;

    const dpr = Math.max(1, Math.min(2.5, window.devicePixelRatio || 1));
    const targetW = Math.round(vpW * dpr);
    const targetH = Math.round(vpH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const terrainCanvas = getOrCreatePuyangTerrainCanvas(meta);

    const drawFrame = (now: number) => {
      // Compute live fade opacity for each 6×3 spawn zone
      const getOpacity = (remaining: number, fadeStart: number | null): { alpha: number; animating: boolean } => {
        if (remaining > 0) return { alpha: 1, animating: false };
        if (fadeStart === null || fadeStart === 0) return { alpha: 0, animating: false };
        const elapsed = now - fadeStart;
        if (elapsed >= FADE_DURATION_MS) return { alpha: 0, animating: false };
        return { alpha: Math.max(0, 1 - elapsed / FADE_DURATION_MS), animating: true };
      };

      const allyState = getOpacity(allySpawnRemaining, allyFadeStartRef.current);
      const enemyState = getOpacity(enemySpawnRemaining, enemyFadeStartRef.current);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vpW, vpH);

      // Fill background with deep olive tone (never blank black if clamped)
      ctx.fillStyle = '#4B5E26';
      ctx.fillRect(0, 0, vpW, vpH);

      // LAYER 1: Viewport-cropped draw from cached 2400×1800 terrain canvas
      const srcX = Math.max(0, camX);
      const srcY = Math.max(0, camY);
      const srcW = Math.min(meta.worldW - srcX, vpW / zoom + (camX < 0 ? camX / zoom : 0));
      const srcH = Math.min(meta.worldH - srcY, vpH / zoom + (camY < 0 ? camY / zoom : 0));
      const dstX = (srcX - camX) * zoom;
      const dstY = (srcY - camY) * zoom;
      const dstW = srcW * zoom;
      const dstH = srcH * zoom;

      if (srcW > 0 && srcH > 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(terrainCanvas, srcX, srcY, srcW, srcH, dstX, dstY, dstW, dstH);
      }

      // Apply world-to-screen camera transform for Layers 2 & 3
      ctx.translate(-camX * zoom, -camY * zoom);
      ctx.scale(zoom, zoom);

      // LAYER 2: 6×3 Red Semi-Transparent Respawn Borders (ONLY when remaining>0 or fading out)
      if (enemyState.alpha > 0.01) {
        renderPuyangSpawnZone(ctx, meta.enemySpawnRect, enemyState.alpha);
      }
      if (allyState.alpha > 0.01) {
        renderPuyangSpawnZone(ctx, meta.allySpawnRect, allyState.alpha);
      }

      // LAYER 3: Quarter-view 3D Walled Citadels (navy/crimson tiled roofs, walls, gates)
      renderPuyangFortresses(ctx, meta.fortresses);

      ctx.restore();

      if (allyState.animating || enemyState.animating) {
        rafRef.current = requestAnimationFrame(drawFrame);
      } else {
        rafRef.current = null;
      }
    };

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    drawFrame(performance.now());

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [meta, camX, camY, zoom, vpW, vpH, allySpawnRemaining, enemySpawnRemaining]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="puyang-terrain-canvas"
      data-ally-spawn-remaining={allySpawnRemaining}
      data-enemy-spawn-remaining={enemySpawnRemaining}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 block w-full h-full"
      style={{ zIndex: 0 }}
    />
  );
});
