import React, { useEffect, useRef } from 'react';
import {
  getOrCreatePuyangTerrainCanvas,
  renderPuyangFortresses,
  renderPuyangSpawnZone,
} from './PuyangCanvasRenderer';
import { PuyangMapMeta, WorldRect } from './puyangMapData';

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
  /** Pending unspawned enemy Wave 1 count; zone stays visible while >=1, fades out 0.3s at 0 */
  enemySpawnRemaining: number;
  /** Optional random Wave 2 reinforcement 6×3 outer spawn rect & countdown */
  wave2SpawnRect?: WorldRect | null;
  wave2SpawnRemaining?: number;
}

const FADE_DURATION_MS = 300;

/**
 * DPR-aware viewport-only Canvas2D renderer for the 2400×1800 classic 2.5D Puyang battlefield.
 * Draw order:
 *   1. Offscreen-baked painterly terrain (imageSmoothingEnabled = true, high quality)
 *   2. Active 6×3 red semi-transparent spawn borders (auto fade-out 0.3s when remaining hits 0)
 *   3. Strictly TWO quarter-view 3D faction citadels (Ally top-left, Enemy bottom-right)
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
  wave2SpawnRect = null,
  wave2SpawnRemaining = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const allyFadeStartRef = useRef<number | null>(allySpawnRemaining > 0 ? null : 0);
  const enemyFadeStartRef = useRef<number | null>(enemySpawnRemaining > 0 ? null : 0);
  const wave2FadeStartRef = useRef<number | null>(wave2SpawnRemaining > 0 ? null : 0);
  const rafRef = useRef<number | null>(null);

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
    if (wave2SpawnRemaining > 0) {
      wave2FadeStartRef.current = null;
    } else if (wave2FadeStartRef.current === null) {
      wave2FadeStartRef.current = performance.now();
    }
  }, [wave2SpawnRemaining]);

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
      const getOpacity = (remaining: number, fadeStart: number | null): { alpha: number; animating: boolean } => {
        if (remaining > 0) return { alpha: 1, animating: false };
        if (fadeStart === null || fadeStart === 0) return { alpha: 0, animating: false };
        const elapsed = now - fadeStart;
        if (elapsed >= FADE_DURATION_MS) return { alpha: 0, animating: false };
        return { alpha: Math.max(0, 1 - elapsed / FADE_DURATION_MS), animating: true };
      };

      const allyState = getOpacity(allySpawnRemaining, allyFadeStartRef.current);
      const enemyState = getOpacity(enemySpawnRemaining, enemyFadeStartRef.current);
      const wave2State = wave2SpawnRect
        ? getOpacity(wave2SpawnRemaining, wave2FadeStartRef.current)
        : { alpha: 0, animating: false };

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vpW, vpH);

      // Muted deep olive backdrop fill so clamped edges never flash black
      ctx.fillStyle = '#38461C';
      ctx.fillRect(0, 0, vpW, vpH);

      // LAYER 1: Crisp viewport-cropped blit from cached 2400×1800 pixel-art terrain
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

      // LAYER 2: Active 6×3 red semi-transparent spawn borders (auto fade-out over 0.3s)
      if (enemyState.alpha > 0.01) {
        renderPuyangSpawnZone(ctx, meta.enemySpawnRect, enemyState.alpha);
      }
      if (allyState.alpha > 0.01) {
        renderPuyangSpawnZone(ctx, meta.allySpawnRect, allyState.alpha);
      }
      if (wave2SpawnRect && wave2State.alpha > 0.01) {
        renderPuyangSpawnZone(ctx, wave2SpawnRect, wave2State.alpha);
      }

      // LAYER 3: Strictly TWO quarter-view 3D walled citadels (Ally top-left, Enemy bottom-right)
      renderPuyangFortresses(ctx, meta.fortresses);

      ctx.restore();

      if (allyState.animating || enemyState.animating || wave2State.animating) {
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
  }, [meta, camX, camY, zoom, vpW, vpH, allySpawnRemaining, enemySpawnRemaining, wave2SpawnRect, wave2SpawnRemaining]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="puyang-terrain-canvas"
      data-ally-spawn-remaining={allySpawnRemaining}
      data-enemy-spawn-remaining={enemySpawnRemaining}
      data-wave2-spawn-remaining={wave2SpawnRemaining}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 block w-full h-full"
      style={{ zIndex: 0, imageRendering: 'auto' }}
    />
  );
});
