import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EH3SiteMap } from "@/components/EH3SiteMap";
import { DavidVoiceLab } from "@/components/DavidVoiceLab";
import { buildHorseshoe } from "@/eh3/buildHorseshoe";
import {
  DESTINATIONS,
  type EH3TeleportState,
  type EH3WalkState,
  canStand,
  guidedRoute,
  locationHint,
  locationLabel,
  zoneAt,
} from "@/eh3/horseshoePlan";
import { getVoiceProfile, setVoiceProfile, type DavidVoiceProfileId } from "@/hooks/useDavidVoice";

const WALK_KEY = "eh3-horseshoe-walk-v01";
const EYE = 1.65;

function viewPitch(state: EH3TeleportState, aspect = 1): number {
  const portrait = aspect < 0.85;
  if (state === "ZERO_COURT") return portrait ? 0.4 : 0.48;
  if (state === "DPM_GATE") return 0.04;
  if (state === "UPLOAD_01") return 0.02;
  if (state === "HALL_01") return portrait ? 0.02 : 0.04;
  return 0;
}

function viewYaw(state: EH3TeleportState, aspect: number, yaw: number): number {
  const portrait = aspect < 0.85;
  if (state === "ZERO_COURT" && portrait) return -0.02;
  if (state === "DPM_GATE" && portrait) return -0.22;
  return yaw;
}

function viewFov(state: EH3WalkState, aspect: number): number {
  const portrait = aspect < 0.85;
  if (state === "ZERO_COURT") return portrait ? 104 : 80;
  if (state === "DPM_GATE") return portrait ? 108 : 80;
  if (state === "UPLOAD_01") return portrait ? 90 : 76;
  if (state === "HALL_01") return portrait ? 84 : 72;
  return portrait ? 80 : 64;
}

type SavedWalk = {
  sceneState?: EH3WalkState;
  cameraPosition?: { x: number; y: number; z: number };
  cameraRotation?: { yaw: number; pitch: number };
  voiceProfile?: DavidVoiceProfileId;
};

function readSaved(): SavedWalk {
  try {
    const parsed = JSON.parse(localStorage.getItem(WALK_KEY) || "{}") as SavedWalk;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function EH3WalkScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [saved] = useState(readSaved);
  const [walkState, setWalkState] = useState<EH3WalkState>("EXT_01");
  const [hint, setHint] = useState(locationHint("EXT_01"));
  const [moving, setMoving] = useState(false);
  const [guided, setGuided] = useState(false);
  const [planSignal, setPlanSignal] = useState(0);
  const moveRef = useRef(false);
  const guidedRef = useRef(false);
  const teleportRef = useRef<(state: EH3TeleportState) => void>(() => {});

  useEffect(() => {
    if (saved.voiceProfile) setVoiceProfile(saved.voiceProfile);
  }, [saved.voiceProfile]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0c1016");
    scene.fog = new THREE.Fog("#12161e", 36, 96);
    const camera = new THREE.PerspectiveCamera(64, 1, 0.1, 90);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    const rig = buildHorseshoe(scene);
    const start = DESTINATIONS.EXT_01;
    const savedPosition = saved.cameraPosition;
    const startX = savedPosition && canStand(savedPosition.x, savedPosition.z) ? savedPosition.x : start.x;
    const startZ = savedPosition && canStand(savedPosition.x, savedPosition.z) ? savedPosition.z : start.z;
    camera.position.set(startX, EYE, startZ);
    let yaw = saved.cameraRotation?.yaw ?? start.yaw;
    let pitch = saved.cameraRotation?.pitch ?? 0;
    const initial = zoneAt(startX, startZ);
    setWalkState(initial);
    setHint(locationHint(initial));

    const walkStateRef = { current: initial };
    const route = guidedRoute();
    let routeIndex = 0;
    let stuck = 0;
    let raf = 0;
    let last = performance.now();
    const keys = new Set<string>();

    const applyFov = (state: EH3WalkState) => {
      const next = viewFov(state, camera.aspect);
      if (camera.fov === next) return;
      camera.fov = next;
      camera.updateProjectionMatrix();
    };

    const resize = () => {
      const width = Math.max(mount.clientWidth, 1);
      const height = Math.max(mount.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      applyFov(walkStateRef.current);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    const saveWalk = (state: EH3WalkState) => {
      const hall = state.startsWith("HALL_") ? state.slice(-2) : null;
      localStorage.setItem(WALK_KEY, JSON.stringify({
        sceneState: state,
        cameraPosition: { x: camera.position.x, y: EYE, z: camera.position.z },
        cameraRotation: { yaw, pitch },
        selectedRelay: hall,
        voiceProfile: getVoiceProfile(),
        lastVisitedAt: new Date().toISOString(),
      }));
    };

    const applyZone = (x: number, z: number) => {
      const zone = zoneAt(x, z);
      if (zone === walkStateRef.current) return;
      walkStateRef.current = zone;
      setWalkState(zone);
      setHint(locationHint(zone));
      applyFov(zone);
      saveWalk(zone);
    };

    const teleportTo = (state: EH3TeleportState) => {
      const place = DESTINATIONS[state];
      camera.position.set(place.x, EYE, place.z);
      yaw = viewYaw(state, camera.aspect, place.yaw);
      pitch = viewPitch(state, camera.aspect);
      guidedRef.current = false;
      moveRef.current = false;
      setGuided(false);
      setMoving(false);
      routeIndex = 0;
      const zone = zoneAt(place.x, place.z);
      walkStateRef.current = zone;
      setWalkState(zone);
      setHint(locationHint(zone));
      applyFov(zone);
      saveWalk(zone);
    };
    teleportRef.current = teleportTo;

    const tryStep = (nx: number, nz: number) => {
      if (canStand(nx, nz)) {
        camera.position.x = nx;
        camera.position.z = nz;
        return true;
      }
      if (canStand(nx, camera.position.z)) {
        camera.position.x = nx;
        return true;
      }
      if (canStand(camera.position.x, nz)) {
        camera.position.z = nz;
        return true;
      }
      return false;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (keys.has("a") || keys.has("arrowleft")) yaw += dt * 1.5;
      if (keys.has("d") || keys.has("arrowright")) yaw -= dt * 1.5;
      const forward = moveRef.current || keys.has("w") || keys.has("arrowup");
      const back = keys.has("s") || keys.has("arrowdown");
      if (guidedRef.current) {
        const target = route[Math.min(routeIndex, route.length - 1)];
        const dx = target.x - camera.position.x;
        const dz = target.z - camera.position.z;
        const dist = Math.hypot(dx, dz);
        if (routeIndex >= route.length - 1 && dist < 0.45) {
          guidedRef.current = false;
          setGuided(false);
        } else if (dist < 0.45) {
          routeIndex += 1;
          stuck = 0;
        } else {
          yaw = Math.atan2(dx, -dz);
          const step = Math.min(dist, dt * 3.6);
          const moved = tryStep(camera.position.x + (dx / dist) * step, camera.position.z + (dz / dist) * step);
          stuck = moved ? 0 : stuck + dt;
          if (stuck > 1.1) {
            routeIndex = Math.min(route.length - 1, routeIndex + 1);
            stuck = 0;
          }
        }
        applyZone(camera.position.x, camera.position.z);
      } else if (forward || back) {
        const dir = new THREE.Vector3(Math.sin(yaw), 0, -Math.cos(yaw));
        const step = dt * 3.2 * (back && !forward ? -1 : 1);
        tryStep(camera.position.x + dir.x * step, camera.position.z + dir.z * step);
        applyZone(camera.position.x, camera.position.z);
      }
      pitch = Math.max(-0.7, Math.min(0.7, pitch));
      camera.rotation.set(pitch, yaw, 0, "YXZ");
      rig.update(now / 1000);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };

    const down = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      keys.add(event.key.toLowerCase());
    };
    const up = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    let drag = false;
    let lastX = 0;
    let lastY = 0;
    const onPointerDown = (event: PointerEvent) => {
      drag = true;
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag) return;
      yaw -= (event.clientX - lastX) * 0.004;
      pitch = Math.max(-0.7, Math.min(0.7, pitch - (event.clientY - lastY) * 0.003));
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onPointerUp = () => {
      drag = false;
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    raf = requestAnimationFrame(tick);

    return () => {
      teleportRef.current = () => {};
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      scene.traverse((object: THREE.Object3D) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach((material) => {
          const textured = material as THREE.MeshStandardMaterial;
          textured.map?.dispose();
          material.dispose();
        });
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement);
    };
  }, [saved]);

  const label = locationLabel(walkState);

  return (
    <div className="fixed inset-0 z-20 overflow-hidden bg-[#02050b] text-[#f4eedc]" data-testid="eh3-scene">
      <div ref={mountRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-2 pt-2 sm:px-6 sm:pt-5" data-testid="eh3-header">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[8px] uppercase leading-none tracking-[.16em] text-[#e1c76d] sm:text-[9px] sm:tracking-[.32em]">EH3 · curved horseshoe</p>
            <h1 className="mt-1 font-serif text-base leading-none text-[#fff7df] sm:text-3xl sm:leading-tight">Halls 1–12</h1>
            <p className="mt-1 max-w-[10.5rem] truncate font-mono text-[10px] uppercase leading-none tracking-widest text-[#f1d579] sm:max-w-md" data-testid="eh3-location" title={label}>{label}</p>
          </div>
          <a href="/eh3/collateral" className="pointer-events-auto shrink-0 rounded-full border border-[#d6b45e]/50 bg-[#050912]/80 px-3 py-2 font-mono text-[9px] uppercase tracking-widest text-[#e1c76d]">Collateral</a>
        </div>
      </div>

      <details className="pointer-events-auto absolute left-2 top-[4.25rem] z-20 w-[min(10.25rem,calc(100%-7.75rem))] rounded-xl border border-cyan-200/20 bg-black/45 p-2 sm:top-[7.25rem] md:left-6 md:w-[min(16rem,calc(100%-18rem))]" data-testid="eh3-voice">
        <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-widest text-cyan-100">Voice lab</summary>
        <div className="mt-2 max-h-[30vh] overflow-auto">
          <DavidVoiceLab compact />
        </div>
      </details>

      <EH3SiteMap walkState={walkState} planSignal={planSignal} onTeleport={(state) => teleportRef.current(state)} />

      <div className="pointer-events-none absolute inset-x-0 bottom-[4.75rem] z-20 flex flex-col items-center gap-2 px-2 md:bottom-4">
        <p className="max-w-[22rem] rounded-full border border-[#d6b45e]/45 bg-[#050912]/84 px-3 py-2 text-center font-mono text-[10px] uppercase leading-4 tracking-widest text-[#f1d579] sm:max-w-xl" data-testid="eh3-hint">{hint}</p>
        <div className="pointer-events-auto flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              guidedRef.current = !guidedRef.current;
              setGuided(guidedRef.current);
              if (guidedRef.current) {
                moveRef.current = false;
                setMoving(false);
              }
            }}
            className={`min-h-11 rounded-full border px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest ${guided ? "border-[#f0d37a] bg-[#f0d37a] text-[#11131a]" : "border-[#f0d37a] bg-[#e7c66b] text-[#11131a]"}`}
          >
            {guided ? "Route in progress" : "Follow the route"}
          </button>
          <button
            type="button"
            onClick={() => {
              guidedRef.current = false;
              setGuided(false);
              moveRef.current = !moveRef.current;
              setMoving(moveRef.current);
            }}
            className="min-h-11 rounded-full border border-white/30 bg-[#050912]/84 px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white"
          >
            {moving ? "Walking · tap to stop" : "Tap to walk"}
          </button>
          <button
            type="button"
            onClick={() => setPlanSignal((value) => value + 1)}
            className="min-h-11 rounded-full border border-white/20 bg-[#050912]/84 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-white"
          >
            Court plan
          </button>
        </div>
      </div>
      </div>
  );
}

export default function EH3Standalone() {
  useEffect(() => {
    document.title = "An Infrastructure Odyssey · EH3";
  }, []);
  return <EH3WalkScene />;
}
