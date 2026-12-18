import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BATTLE_ZOOM,
  MIN_BATTLE_ZOOM,
  MAX_BATTLE_ZOOM,
  clampBattleZoom,
  computeBattleBoardLayout,
  transformPointerDeltaToBoardLocal,
} from './battleBoardCamera.ts';

test('default zoom starts at 45% and zoom clamps cleanly', () => {
  assert.equal(DEFAULT_BATTLE_ZOOM, 0.45);
  assert.equal(clampBattleZoom(0.2), MIN_BATTLE_ZOOM);
  assert.equal(clampBattleZoom(2.5), MAX_BATTLE_ZOOM);
  assert.equal(clampBattleZoom(Number.NaN), DEFAULT_BATTLE_ZOOM);
});

test('at 45% zoom every grid size (10x6, 12x7, 14x8, 16x9) fits 100% inside mobile landscape viewport from (0,0)', () => {
  for (const [cols, rows] of [
    [10, 6],
    [12, 7],
    [14, 8],
    [16, 9],
  ]) {
    const layout = computeBattleBoardLayout({
      vpW: 640,
      vpH: 250,
      cols,
      rows,
      zoom: DEFAULT_BATTLE_ZOOM,
      compact: true,
      panX: -120,
      panY: 80,
    });
    assert.equal(layout.ready, true);
    assert.ok(Math.abs(layout.visualW - 640) <= 2, `${cols}x${rows} visualW=${layout.visualW}`);
    assert.ok(Math.abs(layout.visualH - 250) <= 2, `${cols}x${rows} visualH=${layout.visualH}`);
    assert.equal(layout.panX, 0, `${cols}x${rows} panX locked to 0 at 45%`);
    assert.equal(layout.panY, 0, `${cols}x${rows} panY locked to 0 at 45%`);
    assert.equal(layout.minPanX, 0);
    assert.equal(layout.minPanY, 0);
  }
});

test('at 45% zoom on desktop, 16x9 board renders 1:1 edge-to-edge with zero blurry downscale', () => {
  const layout = computeBattleBoardLayout({
    vpW: 1360,
    vpH: 680,
    cols: 16,
    rows: 9,
    zoom: 0.45,
    compact: false,
    panX: 0,
    panY: 0,
  });
  assert.equal(layout.renderScale, 1);
  assert.equal(layout.layoutW, 1360);
  assert.equal(layout.layoutH, 680);
  assert.equal(layout.panX, 0);
  assert.equal(layout.panY, 0);
});

test('zooming above 45% clamps pan within exact board bounds so tiles can never vanish off-screen', () => {
  const layout = computeBattleBoardLayout({
    vpW: 640,
    vpH: 250,
    cols: 10,
    rows: 6,
    zoom: 0.9,
    compact: true,
    panX: -9999,
    panY: 9999,
  });
  assert.ok(Math.abs(layout.visualW - 1280) <= 2);
  assert.ok(Math.abs(layout.visualH - 500) <= 2);
  assert.equal(layout.panX, layout.minPanX);
  assert.equal(layout.panY, 0);
  assert.ok(layout.minPanX <= -638 && layout.minPanX >= -642);
  assert.ok(layout.minPanY <= -248 && layout.minPanY >= -252);
});

test('rotated forced-landscape stage converts screen pointer deltas into local board deltas', () => {
  // Normal unrotated stage
  assert.deepEqual(transformPointerDeltaToBoardLocal(40, -25, false), { dx: 40, dy: -25 });
  // CSS rotate(90deg) stage: screen down (+clientY) = local +X; screen left (-clientX) = local +Y
  assert.deepEqual(transformPointerDeltaToBoardLocal(-25, 40, true), { dx: 40, dy: 25 });
});
