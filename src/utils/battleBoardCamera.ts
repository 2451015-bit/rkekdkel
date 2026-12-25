export const DEFAULT_BATTLE_ZOOM = 0.45;
export const INITIAL_TACTICAL_ZOOM = 0.45;
export const INITIAL_COMPACT_ZOOM = 0.45;
export const MIN_BATTLE_ZOOM = 0.45;
export const MAX_BATTLE_ZOOM = 2.2;
export const BATTLE_ZOOM_STEP = 0.15;

export interface BattleBoardLayoutInput {
  vpW: number;
  vpH: number;
  cols: number;
  rows: number;
  zoom: number;
  compact: boolean;
  panX: number;
  panY: number;
}

export interface BattleBoardLayoutResult {
  ready: boolean;
  zoom: number;
  layoutW: number;
  layoutH: number;
  renderScale: number;
  visualW: number;
  visualH: number;
  minPanX: number;
  maxPanX: number;
  minPanY: number;
  maxPanY: number;
  panX: number;
  panY: number;
}

export function clampBattleZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return DEFAULT_BATTLE_ZOOM;
  return Math.max(MIN_BATTLE_ZOOM, Math.min(MAX_BATTLE_ZOOM, Number(zoom.toFixed(2))));
}

export function computeBattleBoardLayout(input: BattleBoardLayoutInput): BattleBoardLayoutResult {
  const safeZoom = clampBattleZoom(input.zoom);
  const vpW = Math.max(0, Math.floor(input.vpW));
  const vpH = Math.max(0, Math.floor(input.vpH));
  const cols = Math.max(1, Math.floor(input.cols));
  const rows = Math.max(1, Math.floor(input.rows));

  if (vpW <= 0 || vpH <= 0) {
    return {
      ready: false,
      zoom: safeZoom,
      layoutW: 0,
      layoutH: 0,
      renderScale: 1,
      visualW: 0,
      visualH: 0,
      minPanX: 0,
      maxPanX: 0,
      minPanY: 0,
      maxPanY: 0,
      panX: 0,
      panY: 0,
    };
  }

  const minCellW = input.compact ? 38 : 52;
  const minCellH = input.compact ? 27 : 40;
  const zoomFactor = safeZoom / DEFAULT_BATTLE_ZOOM;

  const targetW = vpW * zoomFactor;
  const targetH = vpH * zoomFactor;
  const minBoardW = cols * minCellW;
  const minBoardH = rows * minCellH;

  const renderScale = Math.min(1, targetW / minBoardW, targetH / minBoardH);
  const layoutW = Math.round(Math.max(minBoardW, targetW / renderScale));
  const layoutH = Math.round(Math.max(minBoardH, targetH / renderScale));
  const visualW = layoutW * renderScale;
  const visualH = layoutH * renderScale;

  const minPanX = Math.min(0, Math.floor(vpW - visualW));
  const maxPanX = 0;
  const minPanY = Math.min(0, Math.floor(vpH - visualH));
  const maxPanY = 0;

  const panX = Math.max(minPanX, Math.min(maxPanX, Number.isFinite(input.panX) ? input.panX : 0));
  const panY = Math.max(minPanY, Math.min(maxPanY, Number.isFinite(input.panY) ? input.panY : 0));

  return {
    ready: true,
    zoom: safeZoom,
    layoutW,
    layoutH,
    renderScale,
    visualW,
    visualH,
    minPanX,
    maxPanX,
    minPanY,
    maxPanY,
    panX,
    panY,
  };
}

export function transformPointerDeltaToBoardLocal(
  dClientX: number,
  dClientY: number,
  isStageRotated: boolean
): { dx: number; dy: number } {
  if (!isStageRotated) {
    return { dx: dClientX, dy: dClientY };
  }
  // Parent stage uses `transform: rotate(90deg)`:
  // physical +clientY maps along local +X, physical -clientX maps along local +Y.
  return { dx: dClientY, dy: -dClientX };
}
