import * as THREE from 'three';
import { CASTLE_BUILDINGS, CITADEL_ADJACENCY_LINKS } from '../data/gameData';
import { BuildingId } from '../types/game';

export type CitadelSeason = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';

export interface SeasonVisualTheme {
  skyColor: number;
  fogColor: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  foliageMain: number;
  foliageAlt: number;
  cropMain: number;
  cropAlt: number;
  earthBase: string;
  earthAlt: string;
  grassBase: string;
  mountainColor: number;
  waterColor: number;
  snowCap: boolean;
  particleColor: number;
  particleLabel: string;
}

export const CITADEL_SEASON_THEMES: Record<CitadelSeason, SeasonVisualTheme> = {
  SPRING: {
    skyColor: 0x34424f,
    fogColor: 0x4c5659,
    sunColor: 0xffe8c4,
    sunIntensity: 2.2,
    hemiSky: 0xdbe5ef,
    hemiGround: 0x5c4b34,
    hemiIntensity: 0.62,
    foliageMain: 0x415932,
    foliageAlt: 0xb06e7d,
    cropMain: 0x67803f,
    cropAlt: 0x809949,
    earthBase: '#876f4e',
    earthAlt: '#705b3e',
    grassBase: '#525e39',
    mountainColor: 0x484f45,
    waterColor: 0x2f5a6d,
    snowCap: false,
    particleColor: 0xefc0cf,
    particleLabel: '춘풍 화우',
  },
  SUMMER: {
    skyColor: 0x314454,
    fogColor: 0x485856,
    sunColor: 0xffeed2,
    sunIntensity: 2.3,
    hemiSky: 0xd5e3ec,
    hemiGround: 0x5a4c33,
    hemiIntensity: 0.66,
    foliageMain: 0x38522d,
    foliageAlt: 0x4c6b3b,
    cropMain: 0x527537,
    cropAlt: 0x6d8e43,
    earthBase: '#886e4c',
    earthAlt: '#6f593b',
    grassBase: '#4b5a34',
    mountainColor: 0x404b40,
    waterColor: 0x2a5c72,
    snowCap: false,
    particleColor: 0xb7e4b4,
    particleLabel: '녹음 청풍',
  },
  AUTUMN: {
    skyColor: 0x493b37,
    fogColor: 0x635043,
    sunColor: 0xffdfad,
    sunIntensity: 2.1,
    hemiSky: 0xf2dfc2,
    hemiGround: 0x614b34,
    hemiIntensity: 0.65,
    foliageMain: 0x99582a,
    foliageAlt: 0xc88732,
    cropMain: 0xc49539,
    cropAlt: 0xd9ad4e,
    earthBase: '#8e714c',
    earthAlt: '#795e3d',
    grassBase: '#6c623d',
    mountainColor: 0x594a3d,
    waterColor: 0x355769,
    snowCap: false,
    particleColor: 0xeda042,
    particleLabel: '풍년 추수',
  },
  WINTER: {
    skyColor: 0x2f3b49,
    fogColor: 0x4b5766,
    sunColor: 0xedf2fa,
    sunIntensity: 1.85,
    hemiSky: 0xd5e2f2,
    hemiGround: 0x545963,
    hemiIntensity: 0.72,
    foliageMain: 0x48565b,
    foliageAlt: 0xbec9d6,
    cropMain: 0x7d7c70,
    cropAlt: 0xa4acb5,
    earthBase: '#7c746a',
    earthAlt: '#6c645b',
    grassBase: '#646b66',
    mountainColor: 0x4b535e,
    waterColor: 0x2c4a5e,
    snowCap: true,
    particleColor: 0xeaf0f8,
    particleLabel: '동설 야경',
  },
};

export interface BuildingWorldAnchor {
  x: number;
  z: number;
  labelHeight: number;
}

export const CITADEL_3D_POSITIONS: Record<BuildingId, BuildingWorldAnchor> = {
  grand_citadel: { x: 0, z: -15.5, labelHeight: 6.8 },
  war_academy: { x: -18.5, z: -9.5, labelHeight: 5.2 },
  imperial_forge: { x: 18.5, z: -9.5, labelHeight: 5.2 },
  cathedral: { x: -8.6, z: -3.2, labelHeight: 5.0 },
  war_shrine: { x: 8.6, z: -3.2, labelHeight: 5.0 },
  book_hall: { x: -20.5, z: 3.4, labelHeight: 5.6 },
  merchant_guild: { x: 20.5, z: 3.4, labelHeight: 4.9 },
  granary_mill: { x: -9.2, z: 6.2, labelHeight: 4.6 },
  royal_stable: { x: 9.2, z: 6.2, labelHeight: 4.7 },
  windmill: { x: -21.2, z: 14.6, labelHeight: 5.9 },
  apothecary_hall: { x: -9.8, z: 15.6, labelHeight: 4.6 },
  shadow_pavilion: { x: 0, z: 16.0, labelHeight: 5.4 },
  stone_quarry: { x: 10.6, z: 15.6, labelHeight: 4.6 },
  iron_mine: { x: 21.2, z: 14.6, labelHeight: 4.9 },
};

export interface AnimatedWalker {
  group: THREE.Group;
  waypoints: THREE.Vector3[];
  speed: number;
  phase: number;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
}

export interface AnimatedSmokePuff {
  mesh: THREE.Mesh;
  origin: THREE.Vector3;
  phase: number;
  speed: number;
  driftX: number;
}

export interface Citadel3DSceneHandles {
  root: THREE.Group;
  buildingGroups: Map<BuildingId, THREE.Group>;
  selectionRing: THREE.Mesh;
  synergyGroup: THREE.Group;
  animatedRotors: Array<{ object: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number }>;
  animatedBanners: Array<{ mesh: THREE.Mesh; phase: number }>;
  animatedSmoke: AnimatedSmokePuff[];
  animatedWalkers: AnimatedWalker[];
  bargeGroup: THREE.Group;
  seasonParticles: THREE.Points;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
  rebuildBuildings: (
    buildings: Record<BuildingId, number>,
    selectedId: BuildingId,
    buildingFilter: 'ALL' | 'CIV' | 'MILITARY' | 'SUPPLY'
  ) => void;
  updateSynergyLines: (
    show: boolean,
    activeAdjacencyIds: Set<string>,
    selectedId: BuildingId
  ) => void;
  updateSelectionRing: (selectedId: BuildingId) => void;
  dispose: () => void;
}

function makeSeededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createLoessGroundTexture(theme: SeasonVisualTheme, maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(4211);

  ctx.fillStyle = theme.earthBase;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle dusty olive turf patches & loess soil mottling
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 12 + rand() * 38;
    const pick = rand();
    ctx.fillStyle = pick < 0.42 ? theme.earthAlt : pick < 0.78 ? theme.grassBase : theme.earthBase;
    ctx.globalAlpha = 0.16 + rand() * 0.18;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine sand pebbles & earthy grain
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.fillStyle = rand() > 0.5 ? '#5c4b35' : '#b29b76';
    ctx.globalAlpha = 0.18;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createStoneWallTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(9137);

  ctx.fillStyle = '#6f695f';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 24;
    const cols = 4;
    const colW = 256 / cols;
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset;
      const by = r * rowH;
      const shade = 92 + Math.floor(rand() * 26);
      const warm = Math.floor(shade * 0.94);
      const cool = Math.floor(shade * 0.85);
      ctx.fillStyle = `rgb(${shade}, ${warm}, ${cool})`;
      ctx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);

      ctx.strokeStyle = 'rgba(42, 37, 32, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 1, by + 1, colW - 2, rowH - 2);
    }
  }

  // Earthy weathering gradient near base
  const grad = ctx.createLinearGradient(0, 160, 0, 256);
  grad.addColorStop(0, 'rgba(62,52,38,0)');
  grad.addColorStop(1, 'rgba(54,44,31,0.45)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 160, 256, 96);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createCobbleRoadTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(3104);

  ctx.fillStyle = '#5c5347';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 6;
  const w = 256 / cols;
  const h = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * w + ((r % 2) * w) * 0.35;
      const y = r * h;
      const v = 114 + Math.floor(rand() * 24);
      ctx.fillStyle = `rgb(${v}, ${v - 7}, ${v - 16})`;
      ctx.fillRect((x % 256) + 2, y + 2, w - 4, h - 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createRoofTileTexture(baseHex: string, darkHex: string, maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  // Vertical tile ridges
  for (let x = 0; x < 128; x += 8) {
    ctx.fillStyle = darkHex;
    ctx.fillRect(x, 0, 2.5, 128);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + 3, 0, 2, 128);
  }
  // Horizontal overlap steps
  for (let y = 0; y < 128; y += 16) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, y, 128, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createWaterTexture(theme: SeasonVisualTheme, maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const base = '#' + theme.waterColor.toString(16).padStart(6, '0');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 128);

  const rand = makeSeededRandom(7731);
  for (let i = 0; i < 65; i++) {
    ctx.strokeStyle = 'rgba(210, 238, 248, 0.16)';
    ctx.lineWidth = 1.5;
    const x = rand() * 230;
    const y = rand() * 128;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 12, y - 3, x + 26, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function buildCitadel3DScene(
  season: CitadelSeason,
  maxAniso: number
): Citadel3DSceneHandles {
  const theme = CITADEL_SEASON_THEMES[season];
  const root = new THREE.Group();
  const buildingGroups = new Map<BuildingId, THREE.Group>();
  const animatedRotors: Array<{ object: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number }> = [];
  const animatedBanners: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const animatedSmoke: AnimatedSmokePuff[] = [];
  const animatedWalkers: AnimatedWalker[] = [];

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // Shared Procedural Textures
  const groundTex = trackTex(createLoessGroundTexture(theme, maxAniso));
  const stoneWallTex = trackTex(createStoneWallTexture(maxAniso));
  const cobbleTex = trackTex(createCobbleRoadTexture(maxAniso));
  const slateRoofTex = trackTex(createRoofTileTexture('#3f4856', '#252b34', maxAniso));
  const crimsonRoofTex = trackTex(createRoofTileTexture('#7e2d25', '#4f1813', maxAniso));
  const goldRoofTex = trackTex(createRoofTileTexture('#b88935', '#7d591c', maxAniso));
  const azureRoofTex = trackTex(createRoofTileTexture('#395f78', '#223b4d', maxAniso));
  const waterTex = trackTex(createWaterTexture(theme, maxAniso));

  // Shared Materials (cached across city for lean draw calls)
  const matGround = trackMat(
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.94, metalness: 0.02 })
  );
  const matStone = trackMat(
    new THREE.MeshStandardMaterial({ map: stoneWallTex, roughness: 0.88, metalness: 0.04 })
  );
  const matStoneTrim = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x877e6f, roughness: 0.84, metalness: 0.05 })
  );
  const matCobble = trackMat(
    new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.85, metalness: 0.05 })
  );
  const matDirtAlley = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x866d4a, roughness: 0.95, metalness: 0.0 })
  );
  const matPlaster = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcfc1a6, roughness: 0.88, metalness: 0.02 })
  );
  const matPlasterDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb2a286, roughness: 0.89, metalness: 0.02 })
  );
  const matWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6f4c2f, roughness: 0.82, metalness: 0.04 })
  );
  const matWoodLight = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa67a4b, roughness: 0.78, metalness: 0.04 })
  );
  const matCrimsonWall = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8d2b24, roughness: 0.68, metalness: 0.08 })
  );
  const matRoofSlate = trackMat(
    new THREE.MeshStandardMaterial({ map: slateRoofTex, roughness: 0.64, metalness: 0.14 })
  );
  const matRoofCrimson = trackMat(
    new THREE.MeshStandardMaterial({ map: crimsonRoofTex, roughness: 0.58, metalness: 0.18 })
  );
  const matRoofGold = trackMat(
    new THREE.MeshStandardMaterial({ map: goldRoofTex, roughness: 0.42, metalness: 0.45 })
  );
  const matRoofAzure = trackMat(
    new THREE.MeshStandardMaterial({ map: azureRoofTex, roughness: 0.58, metalness: 0.18 })
  );
  const matGoldTrim = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9ad55, roughness: 0.36, metalness: 0.62 })
  );
  const matDarkPortal = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x171411, roughness: 0.92 })
  );
  const matIron = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x454b54, roughness: 0.52, metalness: 0.68 })
  );
  const matWarmGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffb84d,
      emissive: 0xff8c24,
      emissiveIntensity: 1.35,
      roughness: 0.4,
    })
  );
  const matSmoke = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd4d9df,
      roughness: 0.95,
      transparent: true,
      opacity: 0.48,
    })
  );
  const matBannerRed = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb82921,
      roughness: 0.72,
      side: THREE.DoubleSide,
    })
  );
  const matBannerGold = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8a33c,
      roughness: 0.62,
      side: THREE.DoubleSide,
    })
  );
  const matSnow = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6edf5, roughness: 0.78, metalness: 0.02 })
  );

  // =========================================================
  // 1. VALLEY TERRAIN, DISTANT MOUNTAINS, MOAT RIVER & BRIDGE
  // =========================================================
  const terrainMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(180, 170)), matGround);
  terrainMesh.rotation.x = -Math.PI / 2;
  terrainMesh.receiveShadow = true;
  root.add(terrainMesh);

  // Raised City Foundation Terrace inside outer walls
  const cityFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(55.4, 0.35, 45.4)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x8b7454, roughness: 0.92 }))
  );
  cityFloor.position.set(0, 0.17, -1);
  cityFloor.receiveShadow = true;
  root.add(cityFloor);

  // Inner Citadel Raised Plaza (around Grand Citadel & Inner Wards)
  const innerPlaza = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(33, 0.32, 16.5)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x99876e, roughness: 0.88 }))
  );
  innerPlaza.position.set(0, 0.34, -12.6);
  innerPlaza.receiveShadow = true;
  root.add(innerPlaza);

  // Distant Mountain Ring (north & flanks so world never ends in empty void)
  const mountainMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: theme.mountainColor,
      roughness: 0.94,
      flatShading: true,
    })
  );
  const mRand = makeSeededRandom(821);
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    // Concentrate taller peaks to the north (z < 0) and gentle hills elsewhere
    const northWeight = Math.sin(angle) < 0 ? 1.35 : 0.75;
    const dist = 62 + mRand() * 20;
    const mx = Math.cos(angle) * dist;
    const mz = Math.sin(angle) * dist - 4;
    const height = (8 + mRand() * 14) * northWeight;
    const radius = 9 + mRand() * 8;
    const peak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(radius, height, 6)), mountainMat);
    peak.position.set(mx, height * 0.45, mz);
    peak.rotation.y = mRand() * Math.PI;
    peak.receiveShadow = true;
    root.add(peak);

    if (theme.snowCap && height > 12) {
      const cap = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(radius * 0.42, height * 0.38, 6)),
        matSnow
      );
      cap.position.set(mx, height * 0.75, mz);
      cap.rotation.y = peak.rotation.y;
      root.add(cap);
    }
  }

  // Southern Moat / Canal River & Embankments
  const moatMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: waterTex,
      roughness: 0.22,
      metalness: 0.25,
    })
  );
  const moatWater = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(175, 0.16, 7.2)), moatMat);
  moatWater.position.set(0, 0.08, 29.2);
  moatWater.receiveShadow = true;
  root.add(moatWater);

  // Stone Moat Embankment Walls
  const bankN = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(175, 0.45, 0.7)), matStoneTrim);
  bankN.position.set(0, 0.2, 25.5);
  bankN.receiveShadow = true;
  root.add(bankN);
  const bankS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(175, 0.45, 0.7)), matStoneTrim);
  bankS.position.set(0, 0.2, 32.9);
  bankS.receiveShadow = true;
  root.add(bankS);

  // Stone Arch Bridge over Southern Moat (aligned with South Gate)
  const bridgeDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.8, 0.65, 9.2)), matStone);
  bridgeDeck.position.set(0, 0.48, 29.2);
  bridgeDeck.castShadow = true;
  bridgeDeck.receiveShadow = true;
  root.add(bridgeDeck);
  for (const side of [-2.75, 2.75]) {
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.35, 0.75, 9.2)), matStoneTrim);
    rail.position.set(side, 0.95, 29.2);
    rail.castShadow = true;
    root.add(rail);
  }

  // Animated Grain Barge on the Moat
  const bargeGroup = new THREE.Group();
  const hull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.55, 1.45)), matWood);
  hull.position.y = 0.3;
  hull.castShadow = true;
  bargeGroup.add(hull);
  const cargo = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.65, 1.05)), matWoodLight);
  cargo.position.set(-0.3, 0.85, 0);
  cargo.castShadow = true;
  bargeGroup.add(cargo);
  const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 2.1, 6)), matWoodLight);
  mast.position.set(0.9, 1.4, 0);
  bargeGroup.add(mast);
  const bargeFlag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.9, 0.55)), matBannerGold);
  bargeFlag.position.set(1.38, 2.1, 0);
  bargeGroup.add(bargeFlag);
  animatedBanners.push({ mesh: bargeFlag, phase: 0.7 });
  bargeGroup.position.set(-14, 0.1, 29.2);
  root.add(bargeGroup);

  // =========================================================
  // 2. PAVED STONE AVENUES, ALLEYWAYS & AGRICULTURAL PADDIES
  // =========================================================
  // Main Central Stone Avenue (from bridge across South Gate up to Grand Citadel)
  const mainAve = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 0.12, 46.5)), matCobble);
  mainAve.position.set(0, 0.36, 4.0);
  mainAve.receiveShadow = true;
  root.add(mainAve);

  // East-West Cross Avenue
  const crossAve = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(50, 0.11, 3.2)), matCobble);
  crossAve.position.set(0, 0.35, 1.6);
  crossAve.receiveShadow = true;
  root.add(crossAve);

  // Lower Outer Avenue (linking farm, windmill, quarry, mine)
  const southAve = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(46, 0.1, 2.2)), matDirtAlley);
  southAve.position.set(0, 0.34, 11.2);
  southAve.receiveShadow = true;
  root.add(southAve);

  // Branching Dirt Alleys to all 13 building plots
  const addAlleySegment = (x1: number, z1: number, x2: number, z2: number, w = 1.45) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) return;
    const seg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.08, len)), matDirtAlley);
    seg.position.set((x1 + x2) / 2, 0.35, (z1 + z2) / 2);
    seg.rotation.y = Math.atan2(dx, dz);
    seg.receiveShadow = true;
    root.add(seg);
  };
  addAlleySegment(-18.5, -9.5, -18.5, 1.6);
  addAlleySegment(18.5, -9.5, 18.5, 1.6);
  addAlleySegment(-20.5, 3.4, -20.5, 14.6);
  addAlleySegment(20.5, 3.4, 20.5, 14.6);
  addAlleySegment(-9.5, 1.6, -9.5, 15.6);
  addAlleySegment(9.5, 1.6, 9.5, 15.6);
  addAlleySegment(-8.6, -3.2, 8.6, -3.2);

  // Irrigated Farmland & Terraced Paddies (southwest & west-central farms)
  const paddySoilMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c4b32, roughness: 0.95 }));
  const cropMatA = trackMat(new THREE.MeshStandardMaterial({ color: theme.cropMain, roughness: 0.9 }));
  const cropMatB = trackMat(new THREE.MeshStandardMaterial({ color: theme.cropAlt, roughness: 0.9 }));
  const farmZones = [
    { x: -16.8, z: 10.6, w: 7.4, d: 4.8 },
    { x: -15.4, z: 18.2, w: 6.4, d: 4.2 },
    { x: -24.0, z: 9.8, w: 4.8, d: 5.0 },
  ];
  for (const fz of farmZones) {
    const plot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fz.w, 0.12, fz.d)), paddySoilMat);
    plot.position.set(fz.x, 0.36, fz.z);
    plot.receiveShadow = true;
    root.add(plot);

    const rows = 4;
    for (let r = 0; r < rows; r++) {
      const zOff = -fz.d * 0.35 + (r / (rows - 1)) * fz.d * 0.7;
      const strip = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(fz.w * 0.84, 0.24, 0.45)),
        r % 2 === 0 ? cropMatA : cropMatB
      );
      strip.position.set(fz.x, 0.48, fz.z + zOff);
      strip.castShadow = true;
      strip.receiveShadow = true;
      root.add(strip);
    }
  }

  // =========================================================
  // 3. DOUBLE FORTRESS WALLS, BARBICAN GATE & WATCHTOWERS
  // =========================================================
  const buildEaveRoof = (
    w: number,
    d: number,
    h: number,
    mat: THREE.Material,
    goldTrim = false
  ): THREE.Group => {
    const g = new THREE.Group();
    const upper = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(Math.max(w, d) * 0.66, h, 4)), mat);
    upper.rotation.y = Math.PI / 4;
    upper.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    upper.position.y = h * 0.5;
    upper.castShadow = true;
    upper.receiveShadow = true;
    g.add(upper);

    // Ridge beam
    const ridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w * 0.48, h * 0.14, d * 0.12)),
      goldTrim ? matGoldTrim : matStoneTrim
    );
    ridge.position.y = h * 0.92;
    ridge.castShadow = true;
    g.add(ridge);

    if (theme.snowCap) {
      const snowCap = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(Math.max(w, d) * 0.56, h * 0.65, 4)),
        matSnow
      );
      snowCap.rotation.y = Math.PI / 4;
      snowCap.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
      snowCap.position.y = h * 0.58;
      g.add(snowCap);
    }
    return g;
  };

  const addWallSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    height: number,
    thickness: number,
    withCrenellations: boolean
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const wall = new THREE.Group();
    wall.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    wall.rotation.y = angle;

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(thickness, height, len)), matStone);
    body.position.y = height / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    wall.add(body);

    const cap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(thickness + 0.25, 0.25, len)),
      matStoneTrim
    );
    cap.position.y = height + 0.05;
    cap.receiveShadow = true;
    wall.add(cap);

    if (withCrenellations) {
      const step = 1.75;
      const count = Math.floor(len / step);
      for (let i = 0; i < count; i++) {
        const mz = -len / 2 + step * 0.5 + i * step;
        const merlon = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.32, 0.55, 0.85)),
          matStoneTrim
        );
        merlon.position.set(thickness * 0.42, height + 0.42, mz);
        merlon.castShadow = true;
        wall.add(merlon);
      }
    }

    root.add(wall);
  };

  // Outer Perimeter Fortress Walls (leaving gap for South Gate & North/East/West gates)
  const outerMinX = -28;
  const outerMaxX = 28;
  const outerMinZ = -24;
  const outerMaxZ = 22;

  // North Wall
  addWallSegment(outerMinX, outerMinZ, outerMaxX, outerMinZ, 3.6, 1.9, true);
  // West Wall
  addWallSegment(outerMinX, outerMinZ, outerMinX, outerMaxZ, 3.6, 1.9, true);
  // East Wall
  addWallSegment(outerMaxX, outerMinZ, outerMaxX, outerMaxZ, 3.6, 1.9, true);
  // South Wall (split around South Barbican Gate x: -4.2..4.2)
  addWallSegment(outerMinX, outerMaxZ, -4.2, outerMaxZ, 3.6, 1.9, true);
  addWallSegment(4.2, outerMaxZ, outerMaxX, outerMaxZ, 3.6, 1.9, true);

  // 4 Corner Watchtowers (각루)
  const corners = [
    { x: outerMinX, z: outerMinZ },
    { x: outerMaxX, z: outerMinZ },
    { x: outerMinX, z: outerMaxZ },
    { x: outerMaxX, z: outerMaxZ },
  ];
  for (let i = 0; i < corners.length; i++) {
    const c = corners[i];
    const tower = new THREE.Group();
    tower.position.set(c.x, 0, c.z);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 4.4, 3.8)), matStone);
    plinth.position.y = 2.2;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    tower.add(plinth);

    const chamber = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.9, 1.9, 2.9)), matCrimsonWall);
    chamber.position.y = 5.3;
    chamber.castShadow = true;
    tower.add(chamber);

    const roof = buildEaveRoof(4.4, 4.4, 1.9, matRoofSlate);
    roof.position.y = 6.2;
    tower.add(roof);

    // Watchtower Flagpole
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 2.3, 6)), matGoldTrim);
    pole.position.set(0, 8.6, 0);
    tower.add(pole);
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.1, 0.6)), matBannerRed);
    flag.position.set(0.58, 9.2, 0);
    tower.add(flag);
    animatedBanners.push({ mesh: flag, phase: i * 1.3 });

    root.add(tower);
  }

  // Grand Double Barbican South Gate (이중 옹성 남문)
  const southGate = new THREE.Group();
  southGate.position.set(0, 0, outerMaxZ);
  for (const px of [-3.1, 3.1]) {
    const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 4.6, 3.2)), matStone);
    pier.position.set(px, 2.3, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    southGate.add(pier);
  }
  const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.8, 1.5, 3.2)), matStone);
  lintel.position.set(0, 3.9, 0);
  lintel.castShadow = true;
  southGate.add(lintel);

  const gateTunnel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 3.1, 3.3)), matDarkPortal);
  gateTunnel.position.set(0, 1.55, 0);
  southGate.add(gateTunnel);

  // Two-tier Gate Pavilion above South Gate (proportioned so inner citadel remains clear)
  const gateHall1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.4, 1.6, 2.3)), matCrimsonWall);
  gateHall1.position.set(0, 5.2, 0);
  gateHall1.castShadow = true;
  southGate.add(gateHall1);

  const gateRoof1 = buildEaveRoof(8.4, 3.8, 1.25, matRoofCrimson, true);
  gateRoof1.position.set(0, 5.9, 0);
  southGate.add(gateRoof1);

  const gateHall2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.0, 1.1, 1.7)), matCrimsonWall);
  gateHall2.position.set(0, 6.95, 0);
  gateHall2.castShadow = true;
  southGate.add(gateHall2);

  const gateRoof2 = buildEaveRoof(5.6, 2.9, 1.2, matRoofGold, true);
  gateRoof2.position.set(0, 7.45, 0);
  southGate.add(gateRoof2);

  // Barbican Outer Enclosing Wall protruding south (옹성)
  const barbWallL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 3.2, 3.2)), matStone);
  barbWallL.position.set(-4.3, 1.6, 2.6);
  barbWallL.castShadow = true;
  southGate.add(barbWallL);
  const barbWallR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 3.2, 3.2)), matStone);
  barbWallR.position.set(4.3, 1.6, 2.6);
  barbWallR.castShadow = true;
  southGate.add(barbWallR);
  const barbFrontL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.5, 3.2, 1.1)), matStone);
  barbFrontL.position.set(-3.1, 1.6, 4.0);
  barbFrontL.castShadow = true;
  southGate.add(barbFrontL);
  const barbFrontR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.5, 3.2, 1.1)), matStone);
  barbFrontR.position.set(3.1, 1.6, 4.0);
  barbFrontR.castShadow = true;
  southGate.add(barbFrontR);

  // Gate Twin Red Banners
  for (const bx of [-3.6, 3.6]) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 2.5, 6)), matGoldTrim);
    pole.position.set(bx, 8.2, 1.4);
    southGate.add(pole);
    const fl = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.15, 0.65)), matBannerRed);
    fl.position.set(bx + 0.6, 9.0, 1.4);
    southGate.add(fl);
    animatedBanners.push({ mesh: fl, phase: bx });
  }
  root.add(southGate);

  // Inner Citadel Separating Wall & Inner Gate (내성 성벽 & 내성문 around z = -5.6)
  addWallSegment(-16.5, -5.6, -2.8, -5.6, 2.0, 1.0, true);
  addWallSegment(2.8, -5.6, 16.5, -5.6, 2.0, 1.0, true);
  addWallSegment(-16.5, -20.5, -16.5, -5.6, 2.0, 1.0, false);
  addWallSegment(16.5, -20.5, 16.5, -5.6, 2.0, 1.0, false);

  const innerGate = new THREE.Group();
  innerGate.position.set(0, 0.35, -5.6);
  for (const px of [-2.1, 2.1]) {
    const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 2.4, 1.5)), matStone);
    p.position.set(px, 1.2, 0);
    p.castShadow = true;
    innerGate.add(p);
  }
  const innerLintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.8, 1.6)), matCrimsonWall);
  innerLintel.position.set(0, 2.6, 0);
  innerLintel.castShadow = true;
  innerGate.add(innerLintel);
  const innerGateRoof = buildEaveRoof(6.6, 2.8, 1.3, matRoofCrimson, true);
  innerGateRoof.position.set(0, 3.0, 0);
  innerGate.add(innerGateRoof);
  root.add(innerGate);

  // =========================================================
  // 4. DENSE URBAN DETAIL: CIVILIAN HOUSES, TREES, PROPS
  // =========================================================
  // Instanced Civilian Houses (민가 44채) in residential & market wards
  const houseSlots: Array<{ x: number; z: number; rot: number; scale: number }> = [
    // West Mid District
    { x: -15.2, z: -2.0, rot: 0, scale: 1.0 },
    { x: -19.8, z: -2.2, rot: Math.PI / 2, scale: 0.95 },
    { x: -24.2, z: -1.8, rot: 0, scale: 0.92 },
    { x: -14.8, z: 3.8, rot: Math.PI / 2, scale: 1.05 },
    { x: -16.0, z: 6.8, rot: 0, scale: 0.9 },
    { x: -24.8, z: 5.8, rot: Math.PI / 2, scale: 0.9 },
    // East Mid District
    { x: 15.2, z: -2.0, rot: 0, scale: 1.0 },
    { x: 19.8, z: -2.2, rot: Math.PI / 2, scale: 0.96 },
    { x: 24.4, z: -1.6, rot: 0, scale: 0.92 },
    { x: 14.8, z: 4.0, rot: Math.PI / 2, scale: 1.02 },
    { x: 15.6, z: 7.4, rot: 0, scale: 0.95 },
    { x: 24.6, z: 6.4, rot: Math.PI / 2, scale: 0.92 },
    // South Market Quarters flanking Main Avenue
    { x: -4.8, z: 9.8, rot: Math.PI / 2, scale: 0.98 },
    { x: -4.8, z: 13.4, rot: Math.PI / 2, scale: 1.02 },
    { x: -4.8, z: 17.6, rot: Math.PI / 2, scale: 0.95 },
    { x: 4.8, z: 9.8, rot: Math.PI / 2, scale: 1.0 },
    { x: 4.8, z: 13.6, rot: Math.PI / 2, scale: 0.96 },
    { x: 4.8, z: 17.8, rot: Math.PI / 2, scale: 0.98 },
    // East Quarry/Mine Worker Houses
    { x: 15.2, z: 11.4, rot: 0, scale: 0.9 },
    { x: 15.6, z: 18.6, rot: Math.PI / 2, scale: 0.92 },
    { x: 24.6, z: 10.6, rot: 0, scale: 0.88 },
    // Inner Courtyard Official Quarters
    { x: -13.0, z: -14.2, rot: Math.PI / 2, scale: 1.0 },
    { x: -13.0, z: -18.0, rot: Math.PI / 2, scale: 0.96 },
    { x: 13.0, z: -14.2, rot: Math.PI / 2, scale: 1.0 },
    { x: 13.0, z: -18.0, rot: Math.PI / 2, scale: 0.96 },
    { x: -24.2, z: -14.5, rot: 0, scale: 0.92 },
    { x: 24.2, z: -14.5, rot: 0, scale: 0.92 },
    { x: -24.0, z: -19.5, rot: Math.PI / 2, scale: 0.9 },
    { x: 24.0, z: -19.5, rot: Math.PI / 2, scale: 0.9 },
    // Extra South Wall Barracks / Shops
    { x: -16.8, z: 2.0, rot: 0, scale: 0.88 },
    { x: 16.8, z: 2.0, rot: 0, scale: 0.88 },
    { x: -4.8, z: -1.4, rot: Math.PI / 2, scale: 0.92 },
    { x: 4.8, z: -1.4, rot: Math.PI / 2, scale: 0.92 },
    { x: -14.6, z: 13.6, rot: 0, scale: 0.86 },
    { x: 14.6, z: 14.2, rot: 0, scale: 0.86 },
  ];

  const houseWallGeo = trackGeo(new THREE.BoxGeometry(2.2, 1.35, 1.7));
  const houseRoofGeo = trackGeo(new THREE.ConeGeometry(1.78, 1.05, 4));
  const houseWallsInst = new THREE.InstancedMesh(houseWallGeo, matPlaster, houseSlots.length);
  const houseRoofsInst = new THREE.InstancedMesh(houseRoofGeo, matRoofSlate, houseSlots.length);
  houseWallsInst.castShadow = true;
  houseWallsInst.receiveShadow = true;
  houseRoofsInst.castShadow = true;
  houseRoofsInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  houseSlots.forEach((h, i) => {
    dummy.position.set(h.x, 0.35 + 0.675 * h.scale, h.z);
    dummy.rotation.set(0, h.rot, 0);
    dummy.scale.setScalar(h.scale);
    dummy.updateMatrix();
    houseWallsInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(h.x, 0.35 + 1.65 * h.scale, h.z);
    dummy.rotation.set(0, h.rot + Math.PI / 4, 0);
    dummy.scale.set(h.scale * 1.05, h.scale, h.scale * 0.86);
    dummy.updateMatrix();
    houseRoofsInst.setMatrixAt(i, dummy.matrix);
  });
  houseWallsInst.instanceMatrix.needsUpdate = true;
  houseRoofsInst.instanceMatrix.needsUpdate = true;
  houseWallsInst.computeBoundingSphere();
  houseRoofsInst.computeBoundingSphere();
  root.add(houseWallsInst);
  root.add(houseRoofsInst);

  // Instanced Pine & Broadleaf Trees (around roads, gardens, outer hills & riverbanks)
  const treeRand = makeSeededRandom(5591);
  const treeCoords: Array<{ x: number; z: number; s: number; isBlossom: boolean }> = [
    // Avenue & Courtyard Pines
    { x: -3.2, z: 7.4, s: 1.0, isBlossom: false },
    { x: 3.2, z: 7.4, s: 1.0, isBlossom: false },
    { x: -3.2, z: 16.5, s: 0.95, isBlossom: true },
    { x: 3.2, z: 16.5, s: 0.95, isBlossom: true },
    { x: -13.2, z: -7.6, s: 1.08, isBlossom: true },
    { x: 13.2, z: -7.6, s: 1.08, isBlossom: true },
    { x: -6.2, z: -19.2, s: 1.15, isBlossom: false },
    { x: 6.2, z: -19.2, s: 1.15, isBlossom: false },
    { x: -24.5, z: -6.0, s: 1.05, isBlossom: false },
    { x: 24.5, z: -6.0, s: 1.05, isBlossom: false },
    { x: -25.0, z: 18.5, s: 1.1, isBlossom: false },
    { x: 25.0, z: 18.5, s: 1.1, isBlossom: false },
    { x: -14.5, z: 20.2, s: 0.95, isBlossom: true },
    { x: 14.5, z: 20.2, s: 0.95, isBlossom: true },
  ];
  // Outer forest clusters around moat and perimeter
  for (let i = 0; i < 48; i++) {
    const side = i % 4;
    let tx = 0;
    let tz = 0;
    if (side === 0) {
      tx = -34 - treeRand() * 14;
      tz = -24 + treeRand() * 48;
    } else if (side === 1) {
      tx = 34 + treeRand() * 14;
      tz = -24 + treeRand() * 48;
    } else if (side === 2) {
      tx = -34 + treeRand() * 68;
      tz = -28 - treeRand() * 14;
    } else {
      tx = -34 + treeRand() * 68;
      tz = 35.5 + treeRand() * 9;
      if (Math.abs(tx) < 5.2) tx += tx < 0 ? -6 : 6;
    }
    treeCoords.push({
      x: tx,
      z: tz,
      s: 0.9 + treeRand() * 0.65,
      isBlossom: i % 5 === 0,
    });
  }

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 1.35, 6));
  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(0.95, 1));
  const foliageMainMat = trackMat(
    new THREE.MeshStandardMaterial({ color: theme.foliageMain, roughness: 0.88 })
  );
  const foliageAltMat = trackMat(
    new THREE.MeshStandardMaterial({ color: theme.foliageAlt, roughness: 0.84 })
  );

  const trunkInst = new THREE.InstancedMesh(trunkGeo, matWood, treeCoords.length);
  const mainTrees = treeCoords.filter((t) => !t.isBlossom);
  const altTrees = treeCoords.filter((t) => t.isBlossom);
  const crownMainInst = new THREE.InstancedMesh(crownGeo, foliageMainMat, mainTrees.length);
  const crownAltInst = new THREE.InstancedMesh(crownGeo, foliageAltMat, Math.max(1, altTrees.length));
  trunkInst.castShadow = true;
  crownMainInst.castShadow = true;
  crownAltInst.castShadow = true;

  treeCoords.forEach((t, idx) => {
    const baseY = Math.abs(t.x) < 28 && t.z > -24 && t.z < 22 ? 0.35 : 0;
    dummy.position.set(t.x, baseY + 0.65 * t.s, t.z);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.setScalar(t.s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
  });
  mainTrees.forEach((t, idx) => {
    const baseY = Math.abs(t.x) < 28 && t.z > -24 && t.z < 22 ? 0.35 : 0;
    dummy.position.set(t.x, baseY + 1.75 * t.s, t.z);
    dummy.rotation.set(0, idx, 0);
    dummy.scale.set(t.s * 1.1, t.s * 1.25, t.s * 1.1);
    dummy.updateMatrix();
    crownMainInst.setMatrixAt(idx, dummy.matrix);
  });
  altTrees.forEach((t, idx) => {
    const baseY = Math.abs(t.x) < 28 && t.z > -24 && t.z < 22 ? 0.35 : 0;
    dummy.position.set(t.x, baseY + 1.72 * t.s, t.z);
    dummy.rotation.set(0, idx, 0);
    dummy.scale.set(t.s * 1.12, t.s * 1.15, t.s * 1.12);
    dummy.updateMatrix();
    crownAltInst.setMatrixAt(idx, dummy.matrix);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  crownMainInst.instanceMatrix.needsUpdate = true;
  crownAltInst.instanceMatrix.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownMainInst.computeBoundingSphere();
  crownAltInst.computeBoundingSphere();
  root.add(trunkInst);
  root.add(crownMainInst);
  if (altTrees.length > 0) root.add(crownAltInst);

  // Market Carts, Stone Wells & Courtyard Lanterns
  const addWell = (x: number, z: number) => {
    const well = new THREE.Group();
    well.position.set(x, 0.35, z);
    const rim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.62, 0.55, 10)), matStoneTrim);
    rim.position.y = 0.28;
    rim.castShadow = true;
    well.add(rim);
    const waterDisc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.4, 0.4, 0.45, 10)), moatMat);
    waterDisc.position.y = 0.25;
    well.add(waterDisc);
    for (const sx of [-0.45, 0.45]) {
      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 1.0, 0.08)), matWood);
      post.position.set(sx, 0.75, 0);
      well.add(post);
    }
    const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.75, 0.45, 4)), matRoofSlate);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.38;
    well.add(roof);
    root.add(well);
  };
  addWell(-5.5, 4.2);
  addWell(5.5, 11.4);
  addWell(-17.4, 3.8);

  const addSupplyCart = (x: number, z: number, rotY: number) => {
    const cart = new THREE.Group();
    cart.position.set(x, 0.35, z);
    cart.rotation.y = rotY;
    const bed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 0.28, 0.85)), matWoodLight);
    bed.position.y = 0.42;
    bed.castShadow = true;
    cart.add(bed);
    const crate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.42, 0.65)), matPlasterDark);
    crate.position.set(-0.15, 0.72, 0);
    crate.castShadow = true;
    cart.add(crate);
    for (const wx of [-0.45, 0.45]) {
      for (const wz of [-0.46, 0.46]) {
        const wheel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 8)), matWood);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.24, wz);
        cart.add(wheel);
      }
    }
    root.add(cart);
  };
  addSupplyCart(2.6, 13.8, 0.2);
  addSupplyCart(-2.5, 4.0, -0.35);
  addSupplyCart(14.5, 9.2, 1.1);

  // =========================================================
  // 5. ANIMATED PATROLLING SOLDIERS & WALKING TOWNSFOLK
  // =========================================================
  const createWalker = (
    waypoints: THREE.Vector3[],
    speed: number,
    phase: number,
    isSoldier: boolean,
    tunicHex: number
  ) => {
    const g = new THREE.Group();
    const tunicMat = trackMat(new THREE.MeshStandardMaterial({ color: tunicHex, roughness: 0.78 }));
    const headMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdfb992, roughness: 0.85 }));

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.42, 0.22)), tunicMat);
    body.position.y = 0.48;
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 8, 6)), headMat);
    head.position.y = 0.82;
    g.add(head);

    const leftLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.28, 0.12)), matIron);
    leftLeg.position.set(-0.08, 0.14, 0);
    g.add(leftLeg);

    const rightLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.28, 0.12)), matIron);
    rightLeg.position.set(0.08, 0.14, 0);
    g.add(rightLeg);

    if (isSoldier) {
      const helmet = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.16, 0.14, 6)), matIron);
      helmet.position.y = 0.93;
      g.add(helmet);
      const spear = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 1.25, 5)), matWoodLight);
      spear.position.set(0.22, 0.72, 0.04);
      g.add(spear);
    } else {
      const hat = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.22, 0.11, 8)), matWoodLight);
      hat.position.y = 0.92;
      g.add(hat);
    }

    g.position.copy(waypoints[0]);
    root.add(g);
    animatedWalkers.push({ group: g, waypoints, speed, phase, leftLeg, rightLeg });
  };

  // Patrolling Soldiers along Inner Plaza, Main Avenue & South Gate
  createWalker(
    [
      new THREE.Vector3(-12, 0.5, -7.2),
      new THREE.Vector3(12, 0.5, -7.2),
      new THREE.Vector3(12, 0.5, -9.8),
      new THREE.Vector3(-12, 0.5, -9.8),
    ],
    2.2,
    0,
    true,
    0xa82820
  );
  createWalker(
    [
      new THREE.Vector3(-1.3, 0.4, 24.5),
      new THREE.Vector3(-1.3, 0.4, -4.5),
      new THREE.Vector3(1.3, 0.4, -4.5),
      new THREE.Vector3(1.3, 0.4, 24.5),
    ],
    2.5,
    0.45,
    true,
    0xa82820
  );
  createWalker(
    [
      new THREE.Vector3(6.2, 0.5, -13.2),
      new THREE.Vector3(9.4, 0.5, -13.2),
      new THREE.Vector3(9.4, 0.5, -16.8),
      new THREE.Vector3(6.2, 0.5, -16.8),
    ],
    1.8,
    0.2,
    true,
    0xb53428
  );

  // Walking Townsfolk & Peasants across wards & markets
  const citizenLoops: Array<{ pts: THREE.Vector3[]; color: number; speed: number; phase: number }> = [
    {
      pts: [
        new THREE.Vector3(-16, 0.4, 1.6),
        new THREE.Vector3(16, 0.4, 1.6),
        new THREE.Vector3(16, 0.4, 3.0),
        new THREE.Vector3(-16, 0.4, 3.0),
      ],
      color: 0x456982,
      speed: 1.5,
      phase: 0.1,
    },
    {
      pts: [
        new THREE.Vector3(14, 0.4, 2.2),
        new THREE.Vector3(-14, 0.4, 2.2),
        new THREE.Vector3(-14, 0.4, 11.2),
        new THREE.Vector3(14, 0.4, 11.2),
      ],
      color: 0x7a6544,
      speed: 1.35,
      phase: 0.55,
    },
    {
      pts: [
        new THREE.Vector3(-13.5, 0.4, 11.2),
        new THREE.Vector3(-13.5, 0.4, 17.5),
        new THREE.Vector3(-19.5, 0.4, 17.5),
        new THREE.Vector3(-19.5, 0.4, 11.2),
      ],
      color: 0x5c7556,
      speed: 1.15,
      phase: 0.3,
    },
    {
      pts: [
        new THREE.Vector3(4.5, 0.4, 7.5),
        new THREE.Vector3(14.5, 0.4, 7.5),
        new THREE.Vector3(14.5, 0.4, 11.2),
        new THREE.Vector3(4.5, 0.4, 11.2),
      ],
      color: 0x8f5b3a,
      speed: 1.3,
      phase: 0.8,
    },
  ];
  for (const cl of citizenLoops) {
    createWalker(cl.pts, cl.speed, cl.phase, false, cl.color);
  }

  // =========================================================
  // 6. SELECTION RING & SYNERGY ARCS CONTAINER
  // =========================================================
  const selectionRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(3.5, 4.15, 36)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf5d689,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    )
  );
  selectionRing.rotation.x = -Math.PI / 2;
  selectionRing.position.y = 0.52;
  root.add(selectionRing);

  const synergyGroup = new THREE.Group();
  root.add(synergyGroup);

  // =========================================================
  // 7. 13 INTERACTIVE MULTI-PART 3D FACILITY BUILDER
  // =========================================================
  const buildFacilityGroup = (
    id: BuildingId,
    level: number,
    isDimmed: boolean
  ): THREE.Group => {
    const g = new THREE.Group();
    const anchor = CITADEL_3D_POSITIONS[id];
    const baseElevation = id === 'grand_citadel' || id === 'war_academy' || id === 'imperial_forge' ? 0.5 : 0.35;
    g.position.set(anchor.x, baseElevation, anchor.z);

    // Invisible click hitbox so selecting even small lv.0 plots or tall spires is forgiving
    const hitboxSize = id === 'grand_citadel' ? 9.5 : 6.4;
    const hitbox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(hitboxSize, 6.2, hitboxSize)),
      trackMat(
        new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      )
    );
    hitbox.position.y = 2.9;
    hitbox.userData.buildingId = id;
    g.add(hitbox);

    const tier = level === 0 ? 0 : level >= 5 ? 3 : level >= 3 ? 2 : 1;
    const roofByTier =
      tier === 3
        ? matRoofGold
        : id === 'cathedral'
        ? matRoofAzure
        : id === 'grand_citadel' || id === 'war_shrine' || id === 'merchant_guild'
        ? matRoofCrimson
        : matRoofSlate;

    const addShadowAndTag = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          child.userData.buildingId = id;
        }
      });
    };

    // Level 0: Construction Site (wooden stakes, lumber pile, crate, survey flag)
    if (tier === 0) {
      const plotPad = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.2, 0.14, 4.6)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0x6f5b41, roughness: 0.96 }))
      );
      plotPad.position.y = 0.07;
      g.add(plotPad);

      for (const sx of [-2.2, 2.2]) {
        for (const sz of [-1.9, 1.9]) {
          const stake = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 6)), matWood);
          stake.position.set(sx, 0.45, sz);
          g.add(stake);
        }
      }
      for (let l = 0; l < 3; l++) {
        const log = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 7)), matWoodLight);
        log.rotation.z = Math.PI / 2;
        log.position.set(-0.5, 0.25 + (l === 2 ? 0.24 : 0), l === 2 ? 0.16 : l * 0.34);
        g.add(log);
      }
      const crate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, 0.65, 0.85)), matPlasterDark);
      crate.position.set(1.2, 0.42, 0.7);
      g.add(crate);

      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 1.9, 6)), matWoodLight);
      pole.position.set(1.5, 1.0, -1.0);
      g.add(pole);
      const surveyFlag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.8, 0.45)), matBannerGold);
      surveyFlag.position.set(1.9, 1.65, -1.0);
      g.add(surveyFlag);
      animatedBanners.push({ mesh: surveyFlag, phase: anchor.x });

      addShadowAndTag(g);
      return g;
    }

    switch (id) {
      case 'grand_citadel': {
        // Raised Two-Step Stone Imperial Dais + Stairs
        const dais1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.8, 0.65, 7.6)), matStone);
        dais1.position.y = 0.32;
        g.add(dais1);
        const dais2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.8, 0.55, 5.8)), matStoneTrim);
        dais2.position.y = 0.92;
        g.add(dais2);
        const stairs = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.65, 1.6)), matStoneTrim);
        stairs.position.set(0, 0.36, 4.1);
        g.add(stairs);

        // Main Audience Hall
        const hall1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 2.3, 4.4)), matCrimsonWall);
        hall1.position.y = 2.35;
        g.add(hall1);

        // Gold Front Pillars
        for (const px of [-2.8, -1.4, 1.4, 2.8]) {
          const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 2.3, 8)), matGoldTrim);
          col.position.set(px, 2.35, 2.25);
          g.add(col);
        }
        const gate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 1.6, 0.25)), matDarkPortal);
        gate.position.set(0, 2.0, 2.2);
        g.add(gate);

        const roof1 = buildEaveRoof(9.8, 6.6, 1.75, tier >= 2 ? matRoofCrimson : matRoofSlate, true);
        roof1.position.y = 3.45;
        g.add(roof1);

        // Tier 2+: Second Palace Story
        const hall2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 1.65, 3.1)), matCrimsonWall);
        hall2.position.y = 5.1;
        g.add(hall2);
        const roof2 = buildEaveRoof(6.8, 4.6, 1.6, tier >= 2 ? matRoofGold : matRoofCrimson, true);
        roof2.position.y = 5.85;
        g.add(roof2);

        // Tier 3 (Lv.5+): Third Imperial Crown Spire + Side Wing Galleries
        if (tier >= 3) {
          const hall3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 1.25, 2.0)), matCrimsonWall);
          hall3.position.y = 7.35;
          g.add(hall3);
          const roof3 = buildEaveRoof(4.4, 3.2, 1.45, matRoofGold, true);
          roof3.position.y = 7.9;
          g.add(roof3);
          const finial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.12, 1.0, 6)), matGoldTrim);
          finial.position.y = 9.4;
          g.add(finial);
        }

        // Twin Courtyard Braziers & Fluttering Imperial Flags
        for (const fx of [-4.6, 4.6]) {
          const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 6)), matGoldTrim);
          pole.position.set(fx, 2.6, 3.2);
          g.add(pole);
          const fl = new THREE.Mesh(
            trackGeo(new THREE.PlaneGeometry(1.3, 0.72)),
            fx < 0 ? matBannerRed : matBannerGold
          );
          fl.position.set(fx + 0.66, 4.2, 3.2);
          g.add(fl);
          animatedBanners.push({ mesh: fl, phase: fx });

          const brazier = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.2, 0.65, 8)), matIron);
          brazier.position.set(fx * 0.55, 0.95, 3.8);
          g.add(brazier);
          const ember = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 6, 6)), matWarmGlow);
          ember.position.set(fx * 0.55, 1.32, 3.8);
          g.add(ember);
        }

        // Adjacent Drillground (연무장) to East with Training Dummies & Targets
        const drillGround = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.1, 4.8)), matDirtAlley);
        drillGround.position.set(7.8, 0.05, 0.8);
        g.add(drillGround);
        for (let d = 0; d < 3; d++) {
          const dummyPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 1.25, 6)), matWoodLight);
          dummyPost.position.set(6.4 + d * 1.3, 0.65, 2.2);
          g.add(dummyPost);
          const cross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.12, 0.12)), matWoodLight);
          cross.position.set(6.4 + d * 1.3, 0.95, 2.2);
          g.add(cross);
        }
        break;
      }

      case 'windmill': {
        // Stone Foundation & Irrigation Flume
        const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.1, 2.4, 0.5, 10)), matStone);
        base.position.y = 0.25;
        g.add(base);

        // Tapered Windmill Tower
        const towerH = tier >= 3 ? 4.4 : tier === 2 ? 3.8 : 3.3;
        const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.65, towerH, 10)), matPlaster);
        body.position.y = 0.5 + towerH * 0.5;
        g.add(body);

        const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 1.15, 0.25)), matWood);
        door.position.set(0, 1.05, 1.55);
        g.add(door);

        const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.55, 1.45, 10)), roofByTier);
        cap.position.y = 0.5 + towerH + 0.65;
        g.add(cap);

        // Rotating 4-Blade Windmill Rotor
        const rotor = new THREE.Group();
        rotor.position.set(0, 0.5 + towerH - 0.55, 1.25);
        const hub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.45, 8)), matGoldTrim);
        hub.rotation.x = Math.PI / 2;
        rotor.add(hub);

        for (let b = 0; b < 4; b++) {
          const armPivot = new THREE.Group();
          armPivot.rotation.z = (b * Math.PI) / 2;
          const spar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.65, 0.1)), matWood);
          spar.position.y = 1.32;
          armPivot.add(spar);
          const sail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 2.0, 0.05)), matPlaster);
          sail.position.set(0.38, 1.45, 0.04);
          armPivot.add(sail);
          rotor.add(armPivot);
        }
        g.add(rotor);
        animatedRotors.push({ object: rotor, axis: 'z', speed: 0.72 });

        if (tier >= 2) {
          const shed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 1.2, 1.6)), matPlasterDark);
          shed.position.set(2.0, 0.7, 0.2);
          g.add(shed);
          const shedRoof = buildEaveRoof(2.3, 2.0, 0.8, roofByTier);
          shedRoof.position.set(2.0, 1.3, 0.2);
          g.add(shedRoof);
        }
        break;
      }

      case 'granary_mill': {
        const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.35, 4.4)), matStone);
        pad.position.y = 0.18;
        g.add(pad);

        // Millhouse
        const house = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.7, 1.75, 2.4)), matPlaster);
        house.position.set(-0.7, 1.2, 0);
        g.add(house);
        const houseRoof = buildEaveRoof(3.5, 3.1, 1.25, tier >= 3 ? matRoofGold : matRoofCrimson);
        houseRoof.position.set(-0.7, 2.08, 0);
        g.add(houseRoof);

        // Rotating Side Waterwheel (물레방아)
        const wheel = new THREE.Group();
        wheel.position.set(-2.25, 1.0, 0);
        const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.75, 0.09, 6, 14)), matWood);
        rim.rotation.y = Math.PI / 2;
        wheel.add(rim);
        for (let p = 0; p < 6; p++) {
          const paddle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 1.45, 0.08)), matWoodLight);
          paddle.rotation.x = (p * Math.PI) / 6;
          wheel.add(paddle);
        }
        g.add(wheel);
        animatedRotors.push({ object: wheel, axis: 'x', speed: 0.95 });

        // Circular Grain Silo(s) + Farm Timber & Hay Plots
        const siloCount = tier >= 3 ? 2 : 1;
        for (let s = 0; s < siloCount; s++) {
          const sx = 1.65;
          const sz = s === 0 ? -0.55 : 1.05;
          const silo = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.85, 0.9, 1.85, 12)), matPlasterDark);
          silo.position.set(sx, 1.25, sz);
          g.add(silo);
          const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.08, 0.95, 12)), matRoofGold);
          cone.position.set(sx, 2.6, sz);
          g.add(cone);
        }
        // Timber log stack & golden grain bags
        for (let l = 0; l < 2; l++) {
          const log = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 1.4, 7)), matWood);
          log.rotation.z = Math.PI / 2;
          log.position.set(-0.7, 0.48, 1.6 + l * 0.34);
          g.add(log);
        }
        break;
      }

      case 'imperial_forge': {
        const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.8, 0.38, 4.8)), matStone);
        pad.position.y = 0.19;
        g.add(pad);

        const wall = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(4.0, tier >= 2 ? 2.2 : 1.8, 3.0)),
          matPlasterDark
        );
        wall.position.set(0, 0.38 + (tier >= 2 ? 1.1 : 0.9), -0.2);
        g.add(wall);
        const roof = buildEaveRoof(4.9, 3.9, 1.4, roofByTier, tier >= 2);
        roof.position.set(0, 0.38 + (tier >= 2 ? 2.2 : 1.8), -0.2);
        g.add(roof);

        // Glowing Furnace Arch
        const furnaceGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.88, 0.3)), matWarmGlow);
        furnaceGlow.position.set(-0.75, 0.98, 1.32);
        g.add(furnaceGlow);

        // Twin Smokestacks + Rising Smoke
        const stackCount = tier >= 2 ? 2 : 1;
        for (let st = 0; st < stackCount; st++) {
          const sx = st === 0 ? 1.4 : -1.4;
          const stackH = 3.3;
          const stack = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.36, stackH, 8)), matIron);
          stack.position.set(sx, 0.38 + stackH * 0.5, -1.0);
          g.add(stack);

          for (let p = 0; p < 3; p++) {
            const puff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.26, 6, 6)), matSmoke);
            const origin = new THREE.Vector3(anchor.x + sx, baseElevation + stackH + 0.58, anchor.z - 1.0);
            puff.position.copy(origin);
            root.add(puff);
            animatedSmoke.push({
              mesh: puff,
              origin,
              phase: p * 0.33 + st * 0.17,
              speed: 0.42,
              driftX: 0.35,
            });
          }
        }

        // Rotating Bronze Cogwheel + Forge Anvil (Unified 병기창 + 공방)
        const gear = new THREE.Group();
        gear.position.set(1.05, 1.5, 1.42);
        const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.52, 0.11, 6, 12)), matGoldTrim);
        gear.add(ring);
        const bar1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 0.14, 0.1)), matGoldTrim);
        const bar2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 1.25, 0.1)), matGoldTrim);
        gear.add(bar1, bar2);
        g.add(gear);
        animatedRotors.push({ object: gear, axis: 'z', speed: -0.65 });

        const anvil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.45, 0.44)), matIron);
        anvil.position.set(-1.35, 0.58, 1.75);
        g.add(anvil);
        break;
      }

      case 'war_academy':
      case 'book_hall': {
        const isLib = id === 'book_hall';
        const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.4, 0.4, 4.4)), matStone);
        pad.position.y = 0.2;
        g.add(pad);

        const f1 = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(3.6, 1.85, 2.9)),
          isLib ? matPlaster : matCrimsonWall
        );
        f1.position.y = 1.3;
        g.add(f1);
        const r1 = buildEaveRoof(4.8, 4.0, 1.15, isLib ? matRoofAzure : roofByTier);
        r1.position.y = 2.2;
        g.add(r1);

        if (tier >= 2 || isLib) {
          const f2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.5, 1.45, 2.1)), matPlaster);
          f2.position.y = 3.2;
          g.add(f2);
          const r2 = buildEaveRoof(3.6, 3.0, 1.25, tier >= 3 ? matRoofGold : matRoofAzure, true);
          r2.position.y = 3.9;
          g.add(r2);
        }

        if (tier >= 3 && isLib) {
          const f3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.7, 1.1, 1.5)), matCrimsonWall);
          f3.position.y = 4.95;
          g.add(f3);
          const r3 = buildEaveRoof(2.6, 2.2, 1.1, matRoofGold, true);
          r3.position.y = 5.45;
          g.add(r3);
        }

        // Warm Study Lantern Window
        const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.9, 0.2)), matWarmGlow);
        win.position.set(0, 1.2, 1.48);
        g.add(win);
        break;
      }

      case 'cathedral':
      case 'war_shrine': {
        const isShrine = id === 'war_shrine';
        const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.2, 0.45, 4.4)), matStoneTrim);
        pad.position.y = 0.22;
        g.add(pad);

        const body = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(3.3, 2.1, 2.7)),
          isShrine ? matCrimsonWall : matPlaster
        );
        body.position.y = 1.5;
        g.add(body);
        const roof = buildEaveRoof(4.3, 3.6, 1.3, isShrine ? matRoofCrimson : matRoofAzure, true);
        roof.position.y = 2.55;
        g.add(roof);

        if (isShrine) {
          // Bronze Incense Cauldron & Torii-like Courtyard Pillars
          const cauldron = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.24, 0.55, 8)), matGoldTrim);
          cauldron.position.set(0, 0.72, 1.8);
          g.add(cauldron);
          const gateL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 2.1, 6)), matCrimsonWall);
          gateL.position.set(-1.1, 1.35, 1.9);
          const gateR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 2.1, 6)), matCrimsonWall);
          gateR.position.set(1.1, 1.35, 1.9);
          const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.22, 0.25)), matGoldTrim);
          beam.position.set(0, 2.35, 1.9);
          g.add(gateL, gateR, beam);
        } else {
          // Sanctuary Spire Tower
          const spireBase = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(1.4, tier >= 2 ? 2.4 : 1.7, 1.4)),
            matPlaster
          );
          spireBase.position.set(0, 3.4, -0.2);
          g.add(spireBase);
          const spireTop = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.95, 1.65, 6)), matRoofGold);
          spireTop.position.set(0, 4.95, -0.2);
          g.add(spireTop);
        }
        break;
      }

      case 'royal_stable': {
        const pad = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(5.6, 0.25, 4.4)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x6d5a3b, roughness: 0.94 }))
        );
        pad.position.y = 0.12;
        g.add(pad);

        // Timber Stable Barn
        const barn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 1.7, 2.2)), matWoodLight);
        barn.position.set(-0.7, 1.05, -0.5);
        g.add(barn);
        const barnRoof = buildEaveRoof(4.0, 2.9, 1.15, tier >= 3 ? matRoofGold : matRoofCrimson, tier >= 2);
        barnRoof.position.set(-0.7, 1.9, -0.5);
        g.add(barnRoof);

        // Fenced Paddock + Steed Silhouette
        const fenceMat = matWood;
        const railF = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.12, 0.12)), fenceMat);
        railF.position.set(0.7, 0.65, 1.8);
        const railR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.12, 2.2)), fenceMat);
        railR.position.set(2.35, 0.65, 0.7);
        g.add(railF, railR);

        const horseBody = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.1, 0.58, 0.45)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x9b3b24, roughness: 0.72 }))
        );
        horseBody.position.set(1.3, 0.78, 0.8);
        const horseNeck = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.32, 0.55, 0.3)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x9b3b24, roughness: 0.72 }))
        );
        horseNeck.position.set(0.82, 1.12, 0.8);
        horseNeck.rotation.z = 0.32;
        g.add(horseBody, horseNeck);
        break;
      }

      case 'apothecary_hall': {
        const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.2, 0.3, 4.2)), matStone);
        pad.position.y = 0.15;
        g.add(pad);

        const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1, 1.85, 2.5)), matPlaster);
        hall.position.set(-0.4, 1.22, -0.2);
        g.add(hall);
        const roof = buildEaveRoof(4.1, 3.3, 1.25, tier >= 3 ? matRoofGold : matRoofAzure, true);
        roof.position.set(-0.4, 2.15, -0.2);
        g.add(roof);

        // Medicinal Herb Plot & Jade Mortar
        const herbBed = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.6, 0.25, 2.0)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x2d6e4e, roughness: 0.88 }))
        );
        herbBed.position.set(1.65, 0.38, 0.3);
        const cauldron = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.28, 0.55, 8)), matGoldTrim);
        cauldron.position.set(-0.4, 0.6, 1.45);
        g.add(herbBed, cauldron);
        break;
      }

      case 'shadow_pavilion': {
        const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.0, 0.35, 4.4)), matStoneTrim);
        pad.position.y = 0.18;
        g.add(pad);

        const tower = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(2.5, tier >= 2 ? 3.2 : 2.5, 2.5)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x2a2f3d, roughness: 0.78 }))
        );
        tower.position.y = (tier >= 2 ? 1.8 : 1.45);
        g.add(tower);
        const roof1 = buildEaveRoof(3.7, 3.7, 1.25, matRoofSlate, true);
        roof1.position.y = tier >= 2 ? 3.35 : 2.65;
        g.add(roof1);

        if (tier >= 2) {
          const upper = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(1.5, 1.15, 1.5)),
            trackMat(new THREE.MeshStandardMaterial({ color: 0x1e222e, roughness: 0.78 }))
          );
          upper.position.y = 4.4;
          g.add(upper);
          const roof2 = buildEaveRoof(2.5, 2.5, 1.05, tier >= 3 ? matRoofGold : matRoofCrimson, true);
          roof2.position.y = 4.95;
          g.add(roof2);
        }
        const lantern = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 7, 7)), matWarmGlow);
        lantern.position.set(0, 1.5, 1.38);
        g.add(lantern);
        break;
      }

      case 'merchant_guild': {
        const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.4, 0.32, 4.4)), matStone);
        pad.position.y = 0.16;
        g.add(pad);

        const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, tier >= 2 ? 2.4 : 1.9, 2.6)), matPlasterDark);
        hall.position.y = tier >= 2 ? 1.52 : 1.25;
        g.add(hall);
        const roof = buildEaveRoof(4.6, 3.5, 1.35, matRoofCrimson, tier >= 3);
        roof.position.y = tier >= 2 ? 2.72 : 2.2;
        g.add(roof);

        // Bazaar Market Awning & Golden Lanterns
        const awning = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(3.4, 0.14, 1.2)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 }))
        );
        awning.position.set(0, 1.48, 1.7);
        awning.rotation.x = 0.24;
        g.add(awning);

        for (const lx of [-1.1, 1.1]) {
          const lantern = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 7, 7)), matWarmGlow);
          lantern.position.set(lx, 1.22, 2.1);
          g.add(lantern);
        }
        const crate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.55, 0.7)), matGoldTrim);
        crate.position.set(1.5, 0.55, 1.65);
        g.add(crate);
        break;
      }

      case 'stone_quarry': {
        const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.25, 4.6)), matStoneTrim);
        pad.position.y = 0.12;
        g.add(pad);

        // Stepped Granite Cliff Outcrops
        const cliff1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 2.2, 2.3)), matStone);
        cliff1.position.set(-0.8, 1.3, -0.7);
        g.add(cliff1);
        const cliff2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 3.1 + tier * 0.35, 1.7)), matStoneTrim);
        cliff2.position.set(-1.2, 1.8, -0.9);
        g.add(cliff2);

        // Timber Boom Crane + Suspended Cut Stone Block
        const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.15, 3.6, 6)), matWood);
        mast.position.set(1.6, 1.9, 0.6);
        g.add(mast);
        const boom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.16, 0.16)), matWoodLight);
        boom.position.set(0.7, 3.3, 0.6);
        boom.rotation.z = 0.28;
        g.add(boom);
        const block = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, 0.75, 0.85)), matPlasterDark);
        block.position.set(0.3, 1.4, 0.6);
        g.add(block);
        break;
      }

      case 'iron_mine': {
        const pad = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(5.6, 0.25, 4.6)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x454549, roughness: 0.94 }))
        );
        pad.position.y = 0.12;
        g.add(pad);

        // Rocky Ore Ridge
        const mound = new THREE.Mesh(
          trackGeo(new THREE.ConeGeometry(2.75, 3.4 + tier * 0.3, 7)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x4d5159, roughness: 0.92, flatShading: true }))
        );
        mound.position.set(0, 1.75, -0.4);
        g.add(mound);

        // Timber-Framed Mine Entrance + Lantern Glow
        const frameL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.5, 0.6)), matWood);
        frameL.position.set(-0.75, 0.9, 1.35);
        const frameR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.5, 0.6)), matWood);
        frameR.position.set(0.75, 0.9, 1.35);
        const frameTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.28, 0.65)), matWood);
        frameTop.position.set(0, 1.68, 1.35);
        const tunnel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 1.35, 0.55)), matDarkPortal);
        tunnel.position.set(0, 0.85, 1.3);
        const lantern = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 6, 6)), matWarmGlow);
        lantern.position.set(0, 1.35, 1.52);
        g.add(frameL, frameR, frameTop, tunnel, lantern);

        // Iron Ore Cart on Rails
        const cart = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.55, 0.72)), matIron);
        cart.position.set(-1.1, 0.52, 1.85);
        g.add(cart);
        break;
      }
    }

    if (isDimmed) {
      g.traverse((c) => {
        if ((c as THREE.Mesh).isMesh && (c as THREE.Mesh).material) {
          const m = (c as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (m.opacity > 0.01) {
            // Subtle dim via scale tint without mutating shared material
          }
        }
      });
      g.scale.setScalar(0.92);
    }

    addShadowAndTag(g);
    return g;
  };

  const rebuildBuildings = (
    buildings: Record<BuildingId, number>,
    selectedId: BuildingId,
    buildingFilter: 'ALL' | 'CIV' | 'MILITARY' | 'SUPPLY'
  ) => {
    // Clear existing facility meshes & smoke puffs
    for (const grp of buildingGroups.values()) {
      root.remove(grp);
    }
    buildingGroups.clear();

    for (const sp of animatedSmoke) {
      root.remove(sp.mesh);
    }
    animatedSmoke.length = 0;

    // Preserve non-building rotors/banners (bridge barge, walls, corner towers)
    for (let i = animatedRotors.length - 1; i >= 0; i--) {
      const r = animatedRotors[i];
      let p: THREE.Object3D | null = r.object;
      let isWallOrEnv = false;
      while (p) {
        if (p === bargeGroup) isWallOrEnv = true;
        p = p.parent;
      }
      if (!isWallOrEnv) animatedRotors.splice(i, 1);
    }

    const list = Object.values(CASTLE_BUILDINGS);
    for (const b of list) {
      const lv = buildings[b.id] ?? 0;
      const isDimmed =
        buildingFilter === 'CIV'
          ? !b.isCivilizationFacility
          : buildingFilter !== 'ALL' && b.category !== buildingFilter;
      const grp = buildFacilityGroup(b.id, lv, isDimmed);
      buildingGroups.set(b.id, grp);
      root.add(grp);
    }

    updateSelectionRing(selectedId);
  };

  const updateSelectionRing = (selectedId: BuildingId) => {
    const pos = CITADEL_3D_POSITIONS[selectedId];
    const baseY = selectedId === 'grand_citadel' || selectedId === 'war_academy' || selectedId === 'imperial_forge' ? 0.56 : 0.42;
    selectionRing.position.set(pos.x, baseY, pos.z);
    selectionRing.scale.setScalar(selectedId === 'grand_citadel' ? 1.35 : 0.95);
  };

  const updateSynergyLines = (
    show: boolean,
    activeAdjacencyIds: Set<string>,
    selectedId: BuildingId
  ) => {
    while (synergyGroup.children.length > 0) {
      const child = synergyGroup.children[0] as THREE.Mesh;
      synergyGroup.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material && !Array.isArray(child.material)) child.material.dispose();
    }

    if (!show) return;

    for (const link of CITADEL_ADJACENCY_LINKS) {
      const pA = CITADEL_3D_POSITIONS[link.pair[0]];
      const pB = CITADEL_3D_POSITIONS[link.pair[1]];
      const isActive = activeAdjacencyIds.has(link.id);
      const touchesSel = link.pair.includes(selectedId);

      const start = new THREE.Vector3(pA.x, 2.1, pA.z);
      const end = new THREE.Vector3(pB.x, 2.1, pB.z);
      const mid = new THREE.Vector3(
        (pA.x + pB.x) * 0.5,
        isActive ? 6.6 : 5.2,
        (pA.z + pB.z) * 0.5
      );
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeo = new THREE.TubeGeometry(curve, 20, isActive ? 0.14 : 0.09, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: isActive ? 0xf5d689 : touchesSel ? 0x7cc3f7 : 0x64748b,
        transparent: true,
        opacity: isActive ? 0.82 : touchesSel ? 0.56 : 0.25,
      });
      const arc = new THREE.Mesh(tubeGeo, tubeMat);
      synergyGroup.add(arc);
    }
  };

  // =========================================================
  // 8. SEASONAL FLOATING PARTICLES (Blossom / Fireflies / Leaves / Snow)
  // =========================================================
  const particleCount = 110;
  const ptPositions = new Float32Array(particleCount * 3);
  const ptRand = makeSeededRandom(3309);
  for (let i = 0; i < particleCount; i++) {
    ptPositions[i * 3] = (ptRand() - 0.5) * 62;
    ptPositions[i * 3 + 1] = 2 + ptRand() * 14;
    ptPositions[i * 3 + 2] = (ptRand() - 0.5) * 52;
  }
  const ptGeo = trackGeo(new THREE.BufferGeometry());
  ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPositions, 3));
  const ptMat = trackMat(
    new THREE.PointsMaterial({
      color: theme.particleColor,
      size: season === 'WINTER' ? 0.36 : 0.42,
      transparent: true,
      opacity: 0.72,
    })
  );
  const seasonParticles = new THREE.Points(ptGeo, ptMat);
  root.add(seasonParticles);

  const dispose = () => {
    while (synergyGroup.children.length > 0) {
      const ch = synergyGroup.children[0] as THREE.Mesh;
      synergyGroup.remove(ch);
      ch.geometry?.dispose();
      if (ch.material && !Array.isArray(ch.material)) ch.material.dispose();
    }
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return {
    root,
    buildingGroups,
    selectionRing,
    synergyGroup,
    animatedRotors,
    animatedBanners,
    animatedSmoke,
    animatedWalkers,
    bargeGroup,
    seasonParticles,
    disposables: { geometries, materials, textures },
    rebuildBuildings,
    updateSynergyLines,
    updateSelectionRing,
    dispose,
  };
}
