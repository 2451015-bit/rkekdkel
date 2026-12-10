import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ArrowUpRight,
  Coins,
  Compass,
  Eye,
  HeartHandshake,
  Link2,
  Maximize2,
  Shield,
  Sparkles,
  Swords,
  Wheat,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CASTLE_BUILDINGS,
  CITADEL_AFFAIRS,
  CITADEL_BUILDING_GOVERNANCE,
  HERO_TEMPLATES,
} from '../data/gameData';
import {
  BuildingId,
  CitadelAffairId,
  CitadelCivicActionId,
  CitadelPolicyId,
  HeroInstance,
} from '../types/game';
import {
  CitadelGovernanceOptions,
  getBuildingOfficerSynergy,
  getBuildingUpgradeCost,
  getCitadelAffairYields,
} from '../utils/combatMath';
import {
  buildCitadel3DScene,
  CITADEL_3D_POSITIONS,
  CITADEL_SEASON_THEMES,
  Citadel3DSceneHandles,
} from '../utils/citadel3dBuilder';
import { HeroPortrait } from './HeroPortrait';

interface CitadelTownDioramaProps {
  buildings: Record<BuildingId, number>;
  citadelAssignments: Partial<Record<BuildingId, string>>;
  roster: Record<string, HeroInstance>;
  citadelPolicy: CitadelPolicyId;
  selectedBuildingId: BuildingId;
  buildingFilter: 'ALL' | 'CIV' | 'MILITARY' | 'SUPPLY';
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  season: 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';
  seasonLabel: string;
  publicOrder: number;
  popularSupport: number;
  activeAdjacencyIds: Set<string>;
  govOptions: CitadelGovernanceOptions;
  citadelAffairsUsed: Partial<Record<CitadelAffairId, boolean>>;
  citadelTaxLevyUsedToday: boolean;
  citadelReliefUsedToday: boolean;
  citadelDefenseDoneToday: boolean;
  onSelectBuilding: (id: BuildingId) => void;
  onUpgradeBuilding: (id: BuildingId) => void;
  onPerformCitadelAffair?: (affairId: CitadelAffairId) => string;
  onPerformCitadelCivicAction?: (actionId: CitadelCivicActionId) => string;
  onStartCitadelDefense?: () => void;
  onTownActionFeedback: (msg: string) => void;
  compact?: boolean;
}

const TARGET_LOOK_AT = new THREE.Vector3(0, 0.5, 1.5);
const BASE_3D_OFFSET = new THREE.Vector3(0, 38.5, 48.0);
const BASE_2D_OFFSET = new THREE.Vector3(0, 62.0, 10.5);
const BASE_3D_DISTANCE = BASE_3D_OFFSET.length();
const _projVec = new THREE.Vector3();
const _walkerNext = new THREE.Vector3();
const _walkerTarget = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();

export const CitadelTownDiorama: React.FC<CitadelTownDioramaProps> = ({
  buildings,
  citadelAssignments,
  roster,
  citadelPolicy,
  selectedBuildingId,
  buildingFilter,
  gold,
  wood,
  iron,
  stone,
  season,
  seasonLabel,
  publicOrder,
  popularSupport,
  activeAdjacencyIds,
  govOptions,
  citadelAffairsUsed,
  citadelTaxLevyUsedToday,
  citadelReliefUsedToday,
  citadelDefenseDoneToday,
  onSelectBuilding,
  onUpgradeBuilding,
  onPerformCitadelAffair,
  onPerformCitadelCivicAction,
  onStartCitadelDefense,
  onTownActionFeedback,
  compact = false,
}) => {
  const [cameraPerspective, setCameraPerspective] = useState<'3D' | '2D'>('3D');
  const [showSynergyLines, setShowSynergyLines] = useState(true);
  const [zoomScale, setZoomScale] = useState<number>(compact ? 0.92 : 1);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredBuilding, setHoveredBuilding] = useState<BuildingId | null>(null);

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const badgeRefs = useRef<Partial<Record<BuildingId, HTMLDivElement | null>>>({});

  const handlesRef = useRef<Citadel3DSceneHandles | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const camTransitionRef = useRef<{
    active: boolean;
    desiredPos: THREE.Vector3;
  }>({
    active: false,
    desiredPos: BASE_3D_OFFSET.clone().add(TARGET_LOOK_AT),
  });
  const onSelectRef = useRef(onSelectBuilding);
  onSelectRef.current = onSelectBuilding;

  const theme = CITADEL_SEASON_THEMES[season];
  const buildingList = useMemo(() => Object.values(CASTLE_BUILDINGS), []);

  const totalBuilt = useMemo(
    () => buildingList.filter((b) => (buildings[b.id] ?? 0) > 0).length,
    [buildingList, buildings]
  );

  const harvestYields = useMemo(
    () => getCitadelAffairYields(buildings, 'HARVEST_SUPPLY', govOptions),
    [buildings, govOptions]
  );

  // Initialize / Rebuild Three.js WebGL Stage when season changes
  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('3D WebGL 렌더링 컨텍스트를 생성할 수 없습니다.');
      return;
    }

    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /swiftshader|llvmpipe/i.test(rendererStr);

    const width = Math.max(320, mountEl.clientWidth || 800);
    const height = Math.max(260, mountEl.clientHeight || 500);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);
    setWebglError(null);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme.skyColor);
    scene.fog = new THREE.FogExp2(theme.fogColor, 0.0085);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.52;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.5, 240);
    const initOffset = cameraPerspective === '3D' ? BASE_3D_OFFSET : BASE_2D_OFFSET;
    camera.position.copy(TARGET_LOOK_AT).addScaledVector(initOffset, 1 / zoomScale);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(TARGET_LOOK_AT);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 20;
    controls.maxDistance = 76;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI * 0.43;
    controls.panSpeed = 0.75;
    controls.rotateSpeed = 0.75;
    controls.update();
    controlsRef.current = controls;

    // Cancel scripted camera preset/zoom animation immediately when user grabs or scrolls
    const onControlStart = () => {
      camTransitionRef.current.active = false;
    };
    const onControlEnd = () => {
      const dist = camera.position.distanceTo(controls.target);
      const nextScale = Math.min(1.45, Math.max(0.7, Number((BASE_3D_DISTANCE / dist).toFixed(2))));
      setZoomScale(nextScale);
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Classic Three Kingdoms Late-Afternoon Sun + Cool Sky Bounce + Warm Rim
    const hemiLight = new THREE.HemisphereLight(
      theme.hemiSky,
      theme.hemiGround,
      theme.hemiIntensity
    );
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(theme.sunColor, theme.sunIntensity);
    dirLight.position.set(42, 58, 36);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(isSoftwareGl ? 1024 : 2048, isSoftwareGl ? 1024 : 2048);
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 150;
    dirLight.shadow.camera.left = -42;
    dirLight.shadow.camera.right = 42;
    dirLight.shadow.camera.top = 42;
    dirLight.shadow.camera.bottom = -42;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.normalBias = 0.03;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x88adc9, 0.45);
    fillLight.position.set(-36, 26, -32);
    scene.add(fillLight);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const handles = buildCitadel3DScene(season, maxAniso);
    handlesRef.current = handles;
    scene.add(handles.root);

    handles.rebuildBuildings(buildings, selectedBuildingId, buildingFilter);
    handles.updateSynergyLines(showSynergyLines, activeAdjacencyIds, selectedBuildingId);

    // Raycaster for 3D Building Selection & Hover
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const pickBuildingAt = (clientX: number, clientY: number): BuildingId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const targets = Array.from(handles.buildingGroups.values());
      const hits = raycaster.intersectObjects(targets, true);
      for (const h of hits) {
        const bid = h.object.userData?.buildingId as BuildingId | undefined;
        if (bid) return bid;
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist >= 6) return;
      const picked = pickBuildingAt(e.clientX, e.clientY);
      if (picked) {
        onSelectRef.current(picked);
      }
    };
    const handlePointerMove = (e: PointerEvent) => {
      const picked = pickBuildingAt(e.clientX, e.clientY);
      setHoveredBuilding((prev) => (prev === picked ? prev : picked));
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    // ResizeObserver for crisp responsive fitting (desktop + mobile)
    const resizeObserver = new ResizeObserver(() => {
      const w = mountEl.clientWidth;
      const h = mountEl.clientHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(mountEl);

    // WebGL Context Loss Recovery
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D 그래픽 컨텍스트가 일시 중단되었습니다. 복구 중입니다...');
    };
    const handleContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Continuous Animation Loop (zero per-frame heap allocations)
    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const projectNameplates = () => {
      const w = mountEl.clientWidth;
      const h = mountEl.clientHeight;
      if (w <= 0 || h <= 0) return;

      for (const b of buildingList) {
        const badgeEl = badgeRefs.current[b.id];
        if (!badgeEl) continue;
        const anchor = CITADEL_3D_POSITIONS[b.id];
        _projVec.set(anchor.x, anchor.labelHeight, anchor.z);
        _projVec.project(camera);

        if (_projVec.z > 1) {
          badgeEl.style.opacity = '0';
          continue;
        }
        const sx = (_projVec.x * 0.5 + 0.5) * w;
        const sy = (-_projVec.y * 0.5 + 0.5) * h;
        const clampedX = Math.max(54, Math.min(w - 54, sx));
        const clampedY = Math.max(52, Math.min(h - 14, sy));
        badgeEl.style.opacity = '1';
        badgeEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Smooth damped camera preset / zoom transition
      if (camTransitionRef.current.active) {
        const dp = camTransitionRef.current.desiredPos;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, dp.x, 7, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, dp.y, 7, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, dp.z, 7, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, TARGET_LOOK_AT.x, 7, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, TARGET_LOOK_AT.y, 7, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, TARGET_LOOK_AT.z, 7, dt);
        if (camera.position.distanceTo(dp) < 0.08) {
          camTransitionRef.current.active = false;
        }
      }
      controls.update();

      // Animate rotating windmill blades, waterwheel & factory gear
      for (const r of handles.animatedRotors) {
        if (r.axis === 'x') r.object.rotation.x += r.speed * dt;
        else if (r.axis === 'y') r.object.rotation.y += r.speed * dt;
        else r.object.rotation.z += r.speed * dt;
      }

      // Animate fluttering faction banners
      for (const b of handles.animatedBanners) {
        b.mesh.rotation.y = Math.sin(elapsed * 3.4 + b.phase) * 0.24;
      }

      // Animate forge & factory chimney smoke puffs
      for (const sp of handles.animatedSmoke) {
        sp.phase = (sp.phase + dt * sp.speed) % 1;
        sp.mesh.position.set(
          sp.origin.x + sp.phase * sp.driftX + Math.sin(elapsed * 2 + sp.phase * 6) * 0.12,
          sp.origin.y + sp.phase * 2.4,
          sp.origin.z
        );
        const s = 0.75 + sp.phase * 1.15;
        sp.mesh.scale.setScalar(s);
      }

      // Animate patrolling soldiers & townsfolk along road waypoints
      for (const w of handles.animatedWalkers) {
        const pts = w.waypoints;
        if (pts.length < 2) continue;
        w.phase = (w.phase + (dt * w.speed) / 28) % 1;
        const scaled = w.phase * pts.length;
        const idx = Math.floor(scaled) % pts.length;
        const nextIdx = (idx + 1) % pts.length;
        const t = scaled - Math.floor(scaled);
        _walkerTarget.copy(pts[nextIdx]);
        _walkerNext.lerpVectors(pts[idx], _walkerTarget, t);
        w.group.position.copy(_walkerNext);
        w.group.lookAt(_walkerTarget.x, w.group.position.y, _walkerTarget.z);
        const stride = Math.sin(elapsed * 9.5 + idx) * 0.42;
        w.leftLeg.rotation.x = stride;
        w.rightLeg.rotation.x = -stride;
      }

      // Animate grain barge gently gliding along moat
      handles.bargeGroup.position.x = -20 + ((elapsed * 1.1) % 42);
      handles.bargeGroup.position.y = 0.1 + Math.sin(elapsed * 2.2) * 0.04;

      // Pulse selection ring subtly
      const pulse = 1 + Math.sin(elapsed * 3.4) * 0.035;
      const baseRingScale = selectedBuildingId === 'grand_citadel' ? 1.35 : 0.95;
      handles.selectionRing.scale.setScalar(baseRingScale * pulse);

      // Gentle seasonal particles drift
      const posAttr = handles.seasonParticles.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        let py = posAttr.getY(i) - dt * (season === 'WINTER' ? 1.15 : 0.65);
        let px = posAttr.getX(i) + Math.sin(elapsed + i) * dt * 0.35;
        if (py < 0.6) py = 14.5;
        if (px > 32) px = -32;
        if (px < -32) px = 32;
        posAttr.setXY(i, px, py);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
      projectNameplates();

      if (isSoftwareGl) {
        const glCtx = renderer.getContext();
        const sync = (glCtx as WebGL2RenderingContext).fenceSync?.(
          (glCtx as WebGL2RenderingContext).SYNC_GPU_COMMANDS_COMPLETE,
          0
        );
        if (sync) (glCtx as WebGL2RenderingContext).deleteSync(sync);
        rafId = window.setTimeout(() => {
          if (!disposed) requestAnimationFrame(tick);
        }, 90);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      handles.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      handlesRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      mountEl.innerHTML = '';
    };
    // Rebuild 3D world only when season changes; building/selection/synergy updates run via lightweight effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [season]);

  // Update 3D buildings cleanly when levels or filter change
  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;
    h.rebuildBuildings(buildings, selectedBuildingId, buildingFilter);
  }, [buildings, buildingFilter, selectedBuildingId]);

  // Update selection ring immediately when selectedBuildingId changes
  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;
    h.updateSelectionRing(selectedBuildingId);
  }, [selectedBuildingId]);

  // Update glowing 3D synergy arc lines when toggle / active links / selection change
  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;
    h.updateSynergyLines(showSynergyLines, activeAdjacencyIds, selectedBuildingId);
  }, [showSynergyLines, activeAdjacencyIds, selectedBuildingId]);

  // Smooth Camera Preset & Zoom Button Controls
  const triggerCameraMove = (perspective: '3D' | '2D', nextZoom: number) => {
    const baseOff = perspective === '3D' ? BASE_3D_OFFSET : BASE_2D_OFFSET;
    _desiredCamPos.copy(TARGET_LOOK_AT).addScaledVector(baseOff, 1 / nextZoom);
    camTransitionRef.current.desiredPos.copy(_desiredCamPos);
    camTransitionRef.current.active = true;
  };

  const handleTogglePerspective = () => {
    const next: '3D' | '2D' = cameraPerspective === '3D' ? '2D' : '3D';
    setCameraPerspective(next);
    triggerCameraMove(next, zoomScale);
  };

  const handleSetZoom = (nextZoom: number) => {
    const clamped = Math.min(1.45, Math.max(0.7, Number(nextZoom.toFixed(2))));
    setZoomScale(clamped);
    triggerCameraMove(cameraPerspective, clamped);
  };

  return (
    <div className="space-y-3">
      {/* Camera & Town Atmosphere Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#11151C] border border-[#2C3442] px-3 py-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-[#F5D689] whitespace-nowrap">
            삼국 내성 3D 전경 ({totalBuilt}/{Object.keys(CASTLE_BUILDINGS).length} 시설 가동)
          </span>
          <span aria-hidden="true" className="text-[#525B6B]">·</span>
          <span className="text-[#C6CBD4] font-medium whitespace-nowrap">
            {seasonLabel} · {theme.particleLabel}
          </span>
          <span aria-hidden="true" className="hidden @md:inline text-[#525B6B]">·</span>
          <span className="hidden @md:inline font-mono-num tabular-nums text-[#8AC4FF] whitespace-nowrap">
            치안 {publicOrder} / 민심 {popularSupport}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="town-camera-toggle"
            onClick={handleTogglePerspective}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              cameraPerspective === '3D'
                ? 'bg-[#2C2113] border-[#D4A853] text-[#F5D689]'
                : 'bg-[#181D26] border-[#303846] text-[#B7C0CE] hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{cameraPerspective === '3D' ? '3D 입체 각도' : '2D 평면 조감'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSynergyLines((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              showSynergyLines
                ? 'bg-[#182721] border-[#4CA97E]/70 text-[#86EFAC]'
                : 'bg-[#181D26] border-[#303846] text-[#9EA4B0] hover:text-white'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>시너지 연결선</span>
          </button>

          <div className="inline-flex items-center rounded-md border border-[#303846] bg-[#161B23] p-0.5">
            <button
              type="button"
              aria-label="치소 축소"
              onClick={() => handleSetZoom(zoomScale - 0.15)}
              className="p-1.5 rounded text-[#B7C0CE] hover:text-white hover:bg-[#232A36] cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="치소 기본 배율"
              onClick={() => handleSetZoom(1)}
              className="px-2 py-1 text-[11px] font-mono-num tabular-nums text-[#E2E8F0] hover:text-[#F5D689] cursor-pointer whitespace-nowrap"
            >
              {Math.round(zoomScale * 100)}%
            </button>
            <button
              type="button"
              aria-label="치소 확대"
              onClick={() => handleSetZoom(zoomScale + 0.15)}
              className="p-1.5 rounded text-[#B7C0CE] hover:text-white hover:bg-[#232A36] cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="화면 맞춤"
              onClick={() => handleSetZoom(compact ? 0.85 : 1)}
              className="p-1.5 rounded text-[#B7C0CE] hover:text-white hover:bg-[#232A36] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Three.js Interactive 3D Castle Stage */}
      <div
        ref={stageWrapRef}
        data-testid="citadel-town-diorama"
        className="relative w-full aspect-[16/10] min-h-[380px] sm:min-h-[450px] overflow-hidden rounded-xl border border-[#4D3E2B] bg-[#1B1E24] shadow-[inset_0_0_32px_rgba(0,0,0,0.45)]"
      >
        {/* Isolated Empty WebGL Canvas Mount */}
        <div
          ref={mountRef}
          className={`absolute inset-0 w-full h-full ${
            hoveredBuilding ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {webglError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#14171D] text-center p-6 gap-2">
            <p className="text-sm font-bold text-[#F5D689]">{webglError}</p>
            <p className="text-xs text-[#9EA4B0]">
              목록 보기 전환 버튼을 사용하거나 브라우저 하드웨어 가속을 확인해 주세요.
            </p>
          </div>
        )}

        {/* Projected 2D HTML Building Nameplates & Officer Medallions */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
          {buildingList.map((b) => {
            const gov = CITADEL_BUILDING_GOVERNANCE[b.id];
            const lv = buildings[b.id] ?? 0;
            const isSelected = selectedBuildingId === b.id;
            const isDimmed =
              buildingFilter === 'CIV'
                ? !b.isCivilizationFacility
                : buildingFilter !== 'ALL' && b.category !== buildingFilter;
            const assignedHid = citadelAssignments[b.id];
            const assignedHero = assignedHid ? roster[assignedHid] : undefined;
            const assignedTpl = assignedHid ? HERO_TEMPLATES[assignedHid] : undefined;
            const synergy = getBuildingOfficerSynergy(b.id, assignedHero);
            const canUpgradeNow = (() => {
              if (lv >= b.maxLevel) return false;
              const c = getBuildingUpgradeCost(b.id, lv, { buildings, policyId: citadelPolicy });
              return gold >= c.gold && wood >= c.wood && iron >= c.iron && stone >= c.stone;
            })();

            return (
              <div
                key={b.id}
                ref={(el) => {
                  badgeRefs.current[b.id] = el;
                }}
                style={{ left: 0, top: 0, opacity: 0 }}
                className={`absolute will-change-transform flex flex-col items-center gap-0.5 ${
                  isSelected ? 'z-30' : hoveredBuilding === b.id ? 'z-25' : 'z-10'
                } ${isDimmed ? 'opacity-35' : ''}`}
              >
                {assignedTpl && (
                  <div className="pointer-events-none flex items-center gap-1 rounded-full bg-[#13171F]/95 border border-[#D4A853] pr-1.5 shadow-md">
                    <HeroPortrait
                      src={assignedTpl.portraitUrl}
                      name={assignedTpl.name}
                      size="xs"
                      className="!w-4 !h-4 rounded-full"
                    />
                    <span className="text-[9px] font-bold text-[#75D488] font-mono-num whitespace-nowrap">
                      +{synergy.efficiencyPct}%
                    </span>
                  </div>
                )}

                <div className="pointer-events-auto flex items-center gap-1">
                  <button
                    type="button"
                    data-testid={`town-building-${b.id}`}
                    onClick={() => onSelectBuilding(b.id)}
                    title={`${b.name} (${gov.hanja}) 클릭 선택`}
                    className={`px-2 py-0.5 rounded-md border shadow-md flex items-center gap-1.5 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D689] ${
                      isSelected
                        ? 'bg-[#2C2012] border-[#F5D689] text-[#FFF1C4]'
                        : lv === 0
                        ? 'bg-[#12161D]/92 border-[#4A5568] text-[#B7C0CE] hover:border-[#D4A853]'
                        : 'bg-[#141922]/94 border-[#5C4C35] text-[#F3EFE8] hover:border-[#D4A853]'
                    }`}
                  >
                    <span className="text-[10px] font-bold whitespace-nowrap">
                      {b.name.split(' · ')[0]}
                    </span>
                    <span
                      className={`text-[9.5px] font-mono-num tabular-nums font-bold whitespace-nowrap ${
                        lv >= b.maxLevel
                          ? 'text-[#F5B041]'
                          : lv === 0
                          ? 'text-[#94A3B8]'
                          : 'text-[#F5D689]'
                      }`}
                    >
                      {lv === 0 ? '예정지' : `Lv.${lv}`}
                    </span>
                  </button>

                  {canUpgradeNow && (
                    <button
                      type="button"
                      aria-label={`${b.name} ${lv === 0 ? '즉시 건설' : '즉시 증축'}`}
                      onClick={() => {
                        onSelectBuilding(b.id);
                        onUpgradeBuilding(b.id);
                      }}
                      title={lv === 0 ? '즉시 건설' : '즉시 증축'}
                      className="px-1 py-0.5 rounded bg-[#2E8B6E] hover:bg-[#38A885] border border-[#6EE7B7]/60 text-[9.5px] font-bold text-white inline-flex items-center shadow-md cursor-pointer"
                    >
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Subtle Bottom-Left Camera Controls Hint */}
        <div className="pointer-events-none absolute bottom-2 left-2.5 z-10 px-2 py-0.5 rounded bg-[#0E1117]/80 border border-[#323A49] text-[10px] text-[#B7C0CE]">
          드래그 회전 · 휠 확대/축소 · 건물 클릭 선택
        </div>
      </div>

      {/* RTK14-Style Quick Inner-Court & Agriculture Command Strip */}
      <div
        data-testid="citadel-town-quick-actions"
        className="rounded-xl bg-[#13171F] border border-[#303847] p-3 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-[#F5D689]">
            <Wheat className="w-4 h-4 text-[#E5B85C]" />
            <span>성내 내실 · 농사 · 순찰 즉시 집행</span>
          </div>
          <span className="text-[11px] font-mono-num text-[#8E96A4]">
            금일 둔전 예상 수확: 목 +{harvestYields.wood} · 철 +{harvestYields.iron} · 석 +{harvestYields.stone}
          </span>
        </div>

        <div className="grid grid-cols-2 @md:grid-cols-3 @xl:grid-cols-6 gap-2">
          {CITADEL_AFFAIRS.map((affair) => {
            const done = Boolean(citadelAffairsUsed[affair.id]);
            const yields = getCitadelAffairYields(buildings, affair.id, govOptions);
            const canAfford = !done && gold >= yields.goldCost;
            const shortName =
              affair.id === 'HARVEST_SUPPLY'
                ? '둔전 농사 수확'
                : affair.id === 'TAX_PATROL'
                ? '순찰 · 징세'
                : '삼군 연무 검열';
            const icon =
              affair.id === 'HARVEST_SUPPLY' ? (
                <Wheat className="w-3.5 h-3.5 text-[#75D488]" />
              ) : affair.id === 'TAX_PATROL' ? (
                <Coins className="w-3.5 h-3.5 text-[#F5D689]" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#8AC4FF]" />
              );

            return (
              <button
                key={affair.id}
                type="button"
                disabled={!canAfford || !onPerformCitadelAffair}
                onClick={() => {
                  if (!onPerformCitadelAffair) return;
                  onTownActionFeedback(onPerformCitadelAffair(affair.id));
                }}
                className={`min-h-[44px] px-2.5 py-2 rounded-lg border text-left flex flex-col justify-center gap-0.5 transition-colors whitespace-nowrap ${
                  done
                    ? 'bg-[#11141A] border-[#252B36] text-[#6B7280] cursor-not-allowed'
                    : canAfford
                    ? 'bg-[#1A202B] hover:bg-[#232B3A] border-[#445066] text-[#F3EFE8] cursor-pointer'
                    : 'bg-[#151820] border-[#2A303B] text-[#78808F] cursor-not-allowed'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-bold truncate">
                  {icon}
                  <span className="truncate">{shortName}</span>
                </span>
                <span className="text-[10px] font-mono-num text-[#9EA4B0]">
                  {done ? '금일 완료' : yields.goldCost > 0 ? `은화 ${yields.goldCost}` : '즉시 무료 집행'}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            disabled={citadelTaxLevyUsedToday || !onPerformCitadelCivicAction}
            onClick={() => {
              if (!onPerformCitadelCivicAction) return;
              onTownActionFeedback(onPerformCitadelCivicAction('TAX_LEVY'));
            }}
            className={`min-h-[44px] px-2.5 py-2 rounded-lg border text-left flex flex-col justify-center gap-0.5 transition-colors whitespace-nowrap ${
              citadelTaxLevyUsedToday
                ? 'bg-[#11141A] border-[#252B36] text-[#6B7280] cursor-not-allowed'
                : 'bg-[#261B16] hover:bg-[#33241D] border-[#8C5230] text-[#FDE2C8] cursor-pointer'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-bold">
              <Compass className="w-3.5 h-3.5 text-[#F5B041]" />
              <span>긴급 징수</span>
            </span>
            <span className="text-[10px] font-mono-num text-[#E0A97B]">
              {citadelTaxLevyUsedToday ? '금일 완료' : '은화 확보 · 치안↓'}
            </span>
          </button>

          <button
            type="button"
            disabled={citadelReliefUsedToday || wood < 35 || gold < 120 || !onPerformCitadelCivicAction}
            onClick={() => {
              if (!onPerformCitadelCivicAction) return;
              onTownActionFeedback(onPerformCitadelCivicAction('GRAIN_RELIEF'));
            }}
            className={`min-h-[44px] px-2.5 py-2 rounded-lg border text-left flex flex-col justify-center gap-0.5 transition-colors whitespace-nowrap ${
              citadelReliefUsedToday
                ? 'bg-[#11141A] border-[#252B36] text-[#6B7280] cursor-not-allowed'
                : wood >= 35 && gold >= 120
                ? 'bg-[#152820] hover:bg-[#1D362B] border-[#3E7D5E] text-[#CFFAE2] cursor-pointer'
                : 'bg-[#151820] border-[#2A303B] text-[#78808F] cursor-not-allowed'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-bold">
              <HeartHandshake className="w-3.5 h-3.5 text-[#5ED098]" />
              <span>개창 민심 진휼</span>
            </span>
            <span className="text-[10px] font-mono-num text-[#87D9AF]">
              {citadelReliefUsedToday ? '금일 완료' : '목35·은120 → 민심+12'}
            </span>
          </button>

          <button
            type="button"
            disabled={citadelDefenseDoneToday || !onStartCitadelDefense}
            onClick={() => onStartCitadelDefense?.()}
            className={`min-h-[44px] px-2.5 py-2 rounded-lg border text-left flex flex-col justify-center gap-0.5 transition-colors whitespace-nowrap ${
              citadelDefenseDoneToday
                ? 'bg-[#11141A] border-[#252B36] text-[#6B7280] cursor-not-allowed'
                : 'bg-[#2A1919] hover:bg-[#3A2222] border-[#C94B3A] text-[#FFD8D2] cursor-pointer'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-bold">
              {citadelDefenseDoneToday ? (
                <Shield className="w-3.5 h-3.5 text-[#65D16E]" />
              ) : (
                <Swords className="w-3.5 h-3.5 text-[#F87171]" />
              )}
              <span>치소 외곽 방어</span>
            </span>
            <span className="text-[10px] font-mono-num text-[#F3B0A7]">
              {citadelDefenseDoneToday ? '금일 방어 완료' : '성벽 요격전 출격'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
