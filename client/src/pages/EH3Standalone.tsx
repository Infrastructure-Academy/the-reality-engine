import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { EH3SiteMap } from "@/components/EH3SiteMap";
import { DavidVoiceLab } from "@/components/DavidVoiceLab";
import { getVoiceProfile, setVoiceProfile, type DavidVoiceProfileId } from "@/hooks/useDavidVoice";

const relays = [
  ["01", "Fire"], ["02", "Tree"], ["03", "River"], ["04", "Horse"],
  ["05", "Roads"], ["06", "Ships"], ["07", "Loom"], ["08", "Rail"],
  ["09", "Engine"], ["10", "AAA Triad"], ["11", "Orbit"], ["12", "Human Nodes"],
] as const;
const webs = ["Physical", "Biological", "Digital", "Social", "Consciousness"] as const;
const levels = ["Notice", "Explain", "Compare", "Integrate", "Decide"] as const;
const fireStations = [
  ["F-01", "The first spark", "10,000 BCE · controlled flame and the opening threshold"],
  ["F-02", "The living hearth", "Food, warmth, protection and the social circle"],
  ["F-03", "The transformation", "Heat, material change, craft and the forward substrate"],
  ["F-04", "The civilising risk", "Power, settlement, industry and the cost of control"],
] as const;
const STORAGE_KEY = "eh3-standalone-progress-v02";
type Progress = { arrivalSeen: boolean; selectedRelay: string | null; completedRelays: string[]; lastVisitedAt: string | null; branch: number };
const initialProgress: Progress = { arrivalSeen: false, selectedRelay: null, completedRelays: [], lastVisitedAt: null, branch: 0 };


type WalkState = "ARRIVAL_EXT01" | "ZERO_COURT" | "TREE_THRESHOLD" | "TREE_HALL";
const treeWebs = ["Physical", "Biological", "Digital", "Social", "Consciousness"] as const;

function EH3WalkScene({ onFallback }: { onFallback: () => void }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [saved] = useState(() => { try { return JSON.parse(localStorage.getItem("eh3-standalone-walk-v02") || "{}"); } catch { return {}; } });
  useEffect(() => { if (saved.voiceProfile) setVoiceProfile(saved.voiceProfile as DavidVoiceProfileId); }, [saved.voiceProfile]);
  const [walkState, setWalkState] = useState<WalkState>((saved.sceneState as WalkState) || "ARRIVAL_EXT01");
  const [selectedWeb, setSelectedWeb] = useState(() => treeWebs.indexOf(saved.selectedWeb) >= 0 ? treeWebs.indexOf(saved.selectedWeb) : 0);
  const [moving, setMoving] = useState(false);
  const [guided, setGuided] = useState(false);
  const moveRef = useRef(false);
  const guidedRef = useRef(false);
  const teleportRef = useRef<(state: WalkState) => void>(() => {});
  const [hint, setHint] = useState("Walk through the La Menara gate · the court is beyond");
  useEffect(() => { if (walkState !== "ARRIVAL_EXT01") { moveRef.current = false; setMoving(false); } }, [walkState]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#07111c");
    scene.fog = new THREE.Fog("#07111c", 18, 62);
    const camera = new THREE.PerspectiveCamera(64, mount.clientWidth / mount.clientHeight, .1, 120);
    const savedPosition = saved.cameraPosition;
    camera.position.set(savedPosition?.x ?? 0, savedPosition?.y ?? 1.65, savedPosition?.z ?? (walkState === "ARRIVAL_EXT01" ? 10 : -5));
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.shadowMap.enabled = true;
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.display = "block";
    mount.appendChild(renderer.domElement);

    const bronzeMap = new THREE.CanvasTexture((() => { const c=document.createElement("canvas"); c.width=256; c.height=256; const x=c.getContext("2d")!; x.fillStyle="#80613b"; x.fillRect(0,0,256,256); for(let i=0;i<80;i++){x.strokeStyle=`rgba(255,220,145,${Math.random()*.09})`; x.lineWidth=1; x.beginPath(); x.moveTo(0,Math.random()*256); x.lineTo(256,Math.random()*256); x.stroke();} return c; })());
    const stoneMap = new THREE.CanvasTexture((() => { const c=document.createElement("canvas"); c.width=512; c.height=512; const x=c.getContext("2d")!; x.fillStyle="#111a22"; x.fillRect(0,0,512,512); x.strokeStyle="rgba(160,178,185,.14)"; x.lineWidth=3; for(let i=0;i<=512;i+=128){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(512,i);x.stroke();} for(let i=0;i<180;i++){x.fillStyle=`rgba(210,220,220,${Math.random()*.035})`;x.fillRect(Math.random()*512,Math.random()*512,Math.random()*18+2,Math.random()*3+1);} return c; })()); stoneMap.wrapS=stoneMap.wrapT=THREE.RepeatWrapping; stoneMap.repeat.set(3,3);
    const gold = new THREE.MeshStandardMaterial({ color: 0x9c7847, map: bronzeMap, emissive: 0x2a1809, emissiveIntensity: .72, metalness: .72, roughness: .34 });
    const goldBright = new THREE.MeshStandardMaterial({ color: 0xd1a95d, map: bronzeMap, emissive: 0x743b0e, emissiveIntensity: 1.55, metalness: .76, roughness: .27 });
    const navy = new THREE.MeshStandardMaterial({ color: 0x183047, metalness: .2, roughness: .55 });
    const cyan = new THREE.MeshStandardMaterial({ color: 0x75b8bd, emissive: 0x163b40, emissiveIntensity: .7, metalness: .2, roughness: .4 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ color: 0x26343d, map: stoneMap, metalness: .3, roughness: .48 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -.02; floor.receiveShadow = true; scene.add(floor);
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ color: 0x070b10, roughness: .9, metalness: .05 })); ceiling.rotation.x = Math.PI / 2; ceiling.position.y = 7.6; scene.add(ceiling);
    for (const z of [2,-4,-10,-16,-22,-28]) { const beam = new THREE.Mesh(new THREE.BoxGeometry(13.2,.12,.2), gold); beam.position.set(0,7.05,z); scene.add(beam); }
    const galleryPanel = new THREE.MeshStandardMaterial({ color: 0x0e2634, emissive: 0x071b25, emissiveIntensity: .7, roughness: .5, metalness: .12 });
    const galleryGlow = new THREE.MeshStandardMaterial({ color: 0x86c7c8, emissive: 0x2b777b, emissiveIntensity: 1.8, roughness: .32, metalness: .18 });
    for (const z of [-5,-12,-19,-26]) { for (const x of [-6.55,6.55]) { const bay = new THREE.Mesh(new THREE.BoxGeometry(.08,3.4,3.8), galleryPanel); bay.position.set(x,2.8,z); scene.add(bay); const inset = new THREE.Mesh(new THREE.BoxGeometry(.04,1.2,2.1), galleryGlow); inset.position.set(x + (x<0?.05:-.05),3.25,z); scene.add(inset); } }
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(13.5,7, .24), galleryPanel); backWall.position.set(0,3.5,-31); scene.add(backWall);
    scene.add(new THREE.HemisphereLight(0xc9d7d8, 0x11151b, 1.75));
    const courtLight = new THREE.PointLight(0xffd89a, 8.5, 32); courtLight.position.set(0, 6.5, -13); courtLight.castShadow = true; scene.add(courtLight);
    const entranceLight = new THREE.SpotLight(0xc7e0d8, 13, 36, Math.PI / 5, .7); entranceLight.position.set(0, 6.5, 9); entranceLight.target.position.set(0, 1, -3); scene.add(entranceLight, entranceLight.target);
    const sideLight = new THREE.PointLight(0x88b9bd, 4.5, 20); sideLight.position.set(-5.8,4,-10); scene.add(sideLight); const sideLight2=sideLight.clone(); sideLight2.position.x=5.8; scene.add(sideLight2);

    const makeText = (text: string, width = 512, height = 160, color = "#f9e7a8") => {
      const c = document.createElement("canvas"); c.width = width; c.height = height; const ctx = c.getContext("2d")!;
      ctx.fillStyle = "rgba(3,10,19,.94)"; ctx.fillRect(0, 0, width, height); ctx.strokeStyle = "rgba(240,205,111,.9)"; ctx.lineWidth = 5; ctx.strokeRect(8, 8, width - 16, height - 16);
      ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "bold 30px Georgia"; ctx.fillText(text, width / 2, height / 2);
      const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(2.15, .67), new THREE.MeshBasicMaterial({ map: texture, transparent: true }));
    };
    const addArch = (x: number, z: number, scale = 1) => {
      const g = new THREE.Group(); const left = new THREE.Mesh(new THREE.BoxGeometry(.28, 5.8 * scale, .44), gold); left.position.set(x - 2.25 * scale, 2.9 * scale, z);
      const right = left.clone(); right.position.x = x + 2.25 * scale; const top = new THREE.Mesh(new THREE.TorusGeometry(2.25 * scale, .16 * scale, 12, 48, Math.PI), goldBright); top.rotation.z = Math.PI; top.position.set(x, 5.8 * scale, z); g.add(left, right, top); scene.add(g); return g;
    };
    addArch(0, 0, 1.05);
    addArch(0, -6, .86);
    for (const x of [-6.8, 6.8]) { const wall = new THREE.Mesh(new THREE.BoxGeometry(.3, 5.2, 23), navy); wall.position.set(x, 2.6, -7); scene.add(wall); }
    for (const x of [-4.9, 4.9]) { const line = new THREE.Mesh(new THREE.BoxGeometry(.08, 4.4, 18), gold); line.position.set(x, 2.2, -7); scene.add(line); }

    const orb = new THREE.Mesh(new THREE.SphereGeometry(1.45, 36, 24), new THREE.MeshStandardMaterial({ color: 0xd8b75e, emissive: 0xa85b0a, emissiveIntensity: 2.4, metalness: .68, roughness: .17 }));
    orb.position.set(0, 2.4, -13); orb.castShadow = true; scene.add(orb);
    const hostHalo = new THREE.Mesh(new THREE.TorusGeometry(3.25, .1, 10, 80), goldBright); hostHalo.rotation.x = Math.PI / 2; hostHalo.position.set(0, .12, -13); scene.add(hostHalo);
    const hostLabel = makeText("PLANETARY ENGINE · ZERO", 720, 150); hostLabel.position.set(0, 4.7, -13); scene.add(hostLabel);

    const relayGroups: THREE.Group[] = [];
    relays.forEach(([id, name], i) => {
      const angle = i * Math.PI * 2 / 12;
      const x = Math.sin(angle) * 9.2, z = -13 - Math.cos(angle) * 9.2;
      const g = new THREE.Group();
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.85, 3.9, .25), gold); door.position.y = 1.95;
      const inset = new THREE.Mesh(new THREE.BoxGeometry(1.42, 3.35, .08), navy); inset.position.set(0, 1.8, -.17);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.02, .09, 10, 32), i === 1 ? goldBright : gold); ring.rotation.x = Math.PI / 2; ring.position.y = .08;
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(2.65, .86, .22), navy); plaque.position.set(0, 4.8, 0);
      const plaqueTop = new THREE.Mesh(new THREE.BoxGeometry(2.78, .06, .28), i === 1 ? goldBright : gold); plaqueTop.position.set(0, 5.24, 0);
      const plaqueBottom = plaqueTop.clone(); plaqueBottom.position.y = 4.36;
      const card = makeText(`${id} · ${name.toUpperCase()}`, 420, 120, i === 1 ? "#fff1bd" : "#f0d98e"); card.position.set(0, 4.8, -.14); card.rotation.y = Math.PI; card.scale.set(.92, .92, .92);
      g.add(door, inset, ring, plaque, plaqueTop, plaqueBottom, card); g.position.set(x, 0, z); g.lookAt(0, 1.7, -13); scene.add(g); relayGroups.push(g);
    });
    const treeDoor = relayGroups[1]; void treeDoor;
    const treeBeacon = new THREE.PointLight(0xc4f29b, 6, 11); treeBeacon.position.set(7.5, 3, -25.2); scene.add(treeBeacon);
    const treeHall = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.85, 5.8, 20), new THREE.MeshStandardMaterial({ color: 0x315c40, emissive: 0x14351c, emissiveIntensity: 1.5, metalness: .2, roughness: .68 })); treeHall.position.set(7.5, 2.9, -29); scene.add(treeHall);
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(2.8, 24, 16), new THREE.MeshStandardMaterial({ color: 0x315c40, emissive: 0x14351c, emissiveIntensity: .7, roughness: .76 })); canopy.scale.y = .72; canopy.position.set(7.5, 5.8, -29); scene.add(canopy);
    treeHall.add(makeText("TREE HALL · FIVE WEBS", 620, 140, "#d6f3b1")); treeHall.children[0].position.set(0, 3.6, 0); treeHall.children[0].rotation.y = Math.PI;
    treeWebs.forEach((web, i) => { const a = i * Math.PI * 2 / 5; const station = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .18, 20), i === selectedWeb ? goldBright : cyan); station.position.set(7.5 + Math.sin(a) * 4.6, .12, -29 - Math.cos(a) * 4.6); scene.add(station); const label = makeText(web.toUpperCase(), 360, 100, "#d8fbff"); label.scale.set(.8, .8, .8); label.position.set(station.position.x, 1.1, station.position.z); label.rotation.y = Math.PI; scene.add(label); });
    const dust = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xf1d579, size: .085, transparent: true, opacity: .82 })); const pts = new Float32Array(420); for (let i = 0; i < 140; i++) { pts[i * 3] = (Math.random() - .5) * 28; pts[i * 3 + 1] = Math.random() * 7; pts[i * 3 + 2] = -Math.random() * 42 + 8; } dust.geometry.setAttribute("position", new THREE.BufferAttribute(pts, 3)); scene.add(dust);

    let yaw = saved.cameraRotation?.yaw ?? 0, pitch = saved.cameraRotation?.pitch ?? 0, raf = 0, last = performance.now(); const keys = new Set<string>();
    const walkStateRef = { current: walkState };
    const saveWalk = (state: WalkState) => localStorage.setItem("eh3-standalone-walk-v02", JSON.stringify({ sceneState: state, cameraPosition: { x: camera.position.x, y: camera.position.y, z: camera.position.z }, cameraRotation: { yaw, pitch }, selectedRelay: "02", selectedWeb: treeWebs[selectedWeb], learningLevel: 1, voiceProfile: getVoiceProfile(), lastVisitedAt: new Date().toISOString() }));
    const teleportTo = (state: WalkState) => {
      const destinations: Record<WalkState, [number, number, number]> = {
        ARRIVAL_EXT01: [0, 1.65, 10],
        ZERO_COURT: [0, 1.65, -5],
        TREE_THRESHOLD: [7.5, 1.65, -21.7],
        TREE_HALL: [7.5, 1.65, -27],
      };
      const [x, y, z] = destinations[state];
      camera.position.set(x, y, z);
      yaw = 0;
      pitch = 0;
      moveRef.current = false;
      guidedRef.current = false;
      setMoving(false);
      setGuided(false);
      walkStateRef.current = state;
      setWalkState(state);
      setHint(state === "ARRIVAL_EXT01" ? "Walk through the La Menara gate · the court is beyond" : state === "ZERO_COURT" ? "Planetary Engine / Zero · twelve relay doorways surround the host" : state === "TREE_THRESHOLD" ? "TREE · card identified · continue through the illuminated doorway" : "TREE HALL · choose a Web station to begin guided learning");
      saveWalk(state);
    };
    teleportRef.current = teleportTo;
    const updateState = () => { const p = camera.position; if (walkStateRef.current === "ARRIVAL_EXT01" && p.z < -2) { walkStateRef.current = "ZERO_COURT"; moveRef.current = false; setMoving(false); setWalkState("ZERO_COURT"); setHint("Planetary Engine / Zero · twelve relay doorways surround the host"); saveWalk("ZERO_COURT"); } if (walkStateRef.current === "ZERO_COURT" && Math.hypot(p.x - 7.5, p.z + 21.7) < 3) { walkStateRef.current = "TREE_THRESHOLD"; moveRef.current = false; setMoving(false); setWalkState("TREE_THRESHOLD"); setHint("TREE · card identified · continue through the illuminated doorway"); saveWalk("TREE_THRESHOLD"); } if (walkStateRef.current === "TREE_THRESHOLD" && p.z < -23) { walkStateRef.current = "TREE_HALL"; moveRef.current = false; setMoving(false); setWalkState("TREE_HALL"); setHint("TREE HALL · choose a Web station to begin guided learning"); saveWalk("TREE_HALL"); } };
    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
    const targetForState = () => walkStateRef.current === "ARRIVAL_EXT01" ? new THREE.Vector3(0, 1.65, -5) : walkStateRef.current === "ZERO_COURT" ? new THREE.Vector3(7.5, 1.65, -21.7) : new THREE.Vector3(7.5, 1.65, -23.5);
    const tick = (now: number) => { const dt = Math.min((now - last) / 1000, .05); last = now; const target = targetForState(); const auto = guidedRef.current && camera.position.distanceTo(target) > .3; const active = moveRef.current || keys.has("w") || keys.has("ArrowUp"); if (auto) { camera.position.lerp(target, Math.min(1, dt * 1.05)); yaw = Math.atan2(target.x - camera.position.x, -(target.z - camera.position.z)); updateState(); } else if (active) { const dir = new THREE.Vector3(Math.sin(yaw), 0, -Math.cos(yaw)); camera.position.addScaledVector(dir, dt * 3.1); camera.position.x = clamp(camera.position.x, -14, 14); camera.position.z = clamp(camera.position.z, -32, 12); updateState(); } dust.rotation.y += dt * .05; orb.rotation.y += dt * .25; treeBeacon.intensity = 5 + Math.sin(now / 420) * 2; camera.rotation.set(pitch, yaw, 0, "YXZ"); renderer.render(scene, camera); raf = requestAnimationFrame(tick); };
    const down = (e: KeyboardEvent) => { keys.add(e.key); if (e.key === "Escape") onFallback(); }; const up = (e: KeyboardEvent) => keys.delete(e.key); window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    let drag = false, lastX = 0, lastY = 0; const pd = (e: PointerEvent) => { drag = true; lastX = e.clientX; lastY = e.clientY; }; const pm = (e: PointerEvent) => { if (!drag) return; yaw -= (e.clientX - lastX) * .004; pitch = clamp(pitch - (e.clientY - lastY) * .003, -.8, .8); lastX = e.clientX; lastY = e.clientY; }; const pu = () => { drag = false; }; renderer.domElement.addEventListener("pointerdown", pd); renderer.domElement.addEventListener("pointermove", pm); window.addEventListener("pointerup", pu);
    const resize = () => { camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight); }; window.addEventListener("resize", resize); raf = requestAnimationFrame(tick);
    return () => { teleportRef.current = () => {}; cancelAnimationFrame(raf); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("resize", resize); renderer.domElement.removeEventListener("pointerdown", pd); renderer.domElement.removeEventListener("pointermove", pm); window.removeEventListener("pointerup", pu); renderer.dispose(); mount.removeChild(renderer.domElement); };
  }, [onFallback, saved, selectedWeb, walkState]);

  return <div className="fixed inset-0 z-20 overflow-hidden bg-[#02050b] text-[#f4eedc]"><div ref={mountRef} className="absolute inset-0"/><div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-6"><div><p className="font-mono text-[9px] uppercase tracking-[.35em] text-[#e1c76d]">AN INFRASTRUCTURE ODYSSEY · TRE GUIDED LEARNING PLATFORM</p><p className="mt-2 font-serif text-xl text-[#fff7df] sm:text-3xl">La Menara / Planetary Engine</p></div><div className="pointer-events-auto flex items-center gap-2"><a href="/eh3/collateral" className="rounded-full border border-[#d6b45e]/50 bg-[#050912]/80 px-3 py-2 font-mono text-[9px] uppercase tracking-widest text-[#e1c76d] hover:border-[#f0d37a]">Collateral reel</a><div className="rounded-full border border-[#d6b45e]/60 bg-[#050912]/75 px-3 py-2 font-mono text-[9px] uppercase tracking-widest text-[#e1c76d]">{walkState}</div></div></div><div className="pointer-events-auto absolute left-4 top-52 w-[min(23rem,calc(100vw-2rem))] sm:left-6 sm:top-28"><DavidVoiceLab compact /></div><EH3SiteMap walkState={walkState} onOpen={onFallback} onTeleport={(state) => teleportRef.current(state)} />{walkState === "TREE_HALL" && <div className="pointer-events-auto absolute left-1/2 top-20 flex -translate-x-1/2 flex-wrap justify-center gap-2 rounded-2xl border border-[#d6b45e]/40 bg-[#050912]/88 p-3"><span className="w-full text-center font-mono text-[9px] uppercase tracking-[.25em] text-[#e1c76d]">Tree Web stations</span>{treeWebs.map((web, i) => <button key={web} type="button" onClick={() => { setSelectedWeb(i); localStorage.setItem("eh3-standalone-walk-v02", JSON.stringify({ ...saved, sceneState: "TREE_HALL", selectedRelay: "02", selectedWeb: web, learningLevel: 1, voiceProfile: getVoiceProfile(), cameraPosition: saved.cameraPosition, cameraRotation: saved.cameraRotation, lastVisitedAt: new Date().toISOString() })); }} className={`rounded-full border px-3 py-2 font-mono text-[9px] uppercase tracking-widest ${selectedWeb === i ? "border-[#f0d37a] bg-[#e7c66b] text-[#11131a]" : "border-white/20 bg-black/20 text-[#f1d579]"}`}>W{i + 1} · {web}</button>)}</div>}<div className="pointer-events-none absolute inset-x-0 bottom-20 flex flex-col items-center gap-2 sm:bottom-4"><p className="rounded-full border border-[#d6b45e]/45 bg-[#050912]/84 px-4 py-2 text-center font-mono text-[10px] uppercase tracking-widest text-[#f1d579]">{hint}</p><div className="pointer-events-auto flex flex-wrap justify-center gap-2"><button type="button" onClick={() => { guidedRef.current = true; setGuided(true); }} className={`rounded-full border px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest ${guided ? "border-[#f0d37a] bg-[#f0d37a] text-[#11131a]" : "border-[#f0d37a] bg-[#e7c66b] text-[#11131a]"}`}>{guided ? "Route in progress" : "Follow the route"}</button><button type="button" onPointerDown={() => { moveRef.current = true; setMoving(true); }} onPointerUp={() => { moveRef.current = false; setMoving(false); }} onPointerCancel={() => { moveRef.current = false; setMoving(false); }} onPointerLeave={(event) => { if (event.pointerType !== "touch") { moveRef.current = false; setMoving(false); } }} onClick={() => { if (moving) { moveRef.current = false; setMoving(false); } else { moveRef.current = true; setMoving(true); } }} className="touch-none rounded-full border border-white/30 bg-[#050912]/84 px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white">{moving ? "Walking · tap to stop" : "Tap to walk"}</button><button type="button" onClick={onFallback} className="rounded-full border border-white/20 bg-[#050912]/84 px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest text-white">Court map</button></div></div><div className="pointer-events-none absolute right-4 top-24 hidden rounded-xl border border-white/10 bg-[#050912]/70 p-3 font-mono text-[9px] leading-5 text-[#b6c1c6] sm:block">Drag to look<br/>Tap to walk · tap again to stop<br/>Follow the route to reveal Tree</div></div>;
}

function FireChamber({ branch, setBranch }: { branch: number; setBranch: (index: number) => void }) {
  return (
    <div className="relative min-h-[650px] overflow-hidden rounded-[2rem] border border-orange-200/20 bg-[radial-gradient(circle_at_50%_42%,rgba(248,121,28,.30),transparent_23%),linear-gradient(180deg,#22150f,#0a0b10_70%)] p-5 md:p-8">
      <style>{`@keyframes eh3Flame {0%,100%{transform:scaleY(.86) translateY(5px) rotate(-2deg);filter:brightness(.9)}50%{transform:scaleY(1.16) translateY(-7px) rotate(3deg);filter:brightness(1.25)}} @keyframes eh3Ember {0%{transform:translateY(22px);opacity:0}35%{opacity:.9}100%{transform:translateY(-110px) translateX(12px);opacity:0}} .eh3-flame{animation:eh3Flame 1.05s ease-in-out infinite}.eh3-flame-two{animation:eh3Flame .78s ease-in-out .18s infinite reverse}.eh3-ember{animation:eh3Ember 2.4s linear infinite}`}</style>
      <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,184,92,.10)_1px,transparent_1px),linear-gradient(90deg,rgba(255,184,92,.10)_1px,transparent_1px)] [background-size:44px_44px]" />
      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-orange-200/70">FIRE ZONE / RELAY 01</p>
            <h2 className="mt-2 font-serif text-3xl text-orange-50 md:text-5xl">The First Spark</h2>
            <p className="mt-2 max-w-xl text-sm text-orange-100/70">10,000 BCE · Earthbound foundations</p>
          </div>
          <div className="rounded-full border border-orange-200/30 bg-black/30 px-3 py-2 font-mono text-[9px] uppercase tracking-widest text-orange-100">F-ROOM-01</div>
        </div>

        <div className="relative mx-auto mt-8 grid h-64 w-64 place-items-center rounded-full border border-orange-200/30 bg-black/20 shadow-[0_0_80px_rgba(255,106,0,.28)] md:h-80 md:w-80">
          <div className="absolute inset-7 rounded-full border border-orange-200/20" />
          <div className="absolute inset-14 rounded-full border border-orange-300/20" />
          <div className="relative grid h-32 w-32 place-items-center rounded-full border-4 border-orange-300/50 bg-[radial-gradient(circle,#ffe889_0%,#ff7b18_35%,#7b170d_72%,#160b08_100%)] shadow-[0_0_48px_rgba(255,120,18,.9)] md:h-40 md:w-40">
            <div className="eh3-flame absolute bottom-7 left-1/2 h-20 w-10 -translate-x-1/2 rounded-[65%_35%_55%_45%] bg-gradient-to-t from-red-700 via-orange-400 to-yellow-100 opacity-90 blur-[1px]" />
            <div className="eh3-flame-two absolute bottom-7 left-[43%] h-14 w-7 -translate-x-1/2 rounded-[45%_55%_40%_60%] bg-gradient-to-t from-orange-700 via-yellow-300 to-white opacity-90" />
            <div className="text-center"><p className="font-serif text-2xl text-yellow-50">FLAME</p><p className="font-mono text-[9px] tracking-[0.25em] text-orange-100">CENTRAL CHAMBER</p></div>
          </div>
          <span className="eh3-ember absolute left-[42%] top-[54%] h-1.5 w-1.5 rounded-full bg-yellow-100" />
          <span className="eh3-ember absolute left-[57%] top-[56%] h-1 w-1 rounded-full bg-orange-200 [animation-delay:.8s]" />
          <span className="absolute -bottom-4 rounded-full border border-orange-200/30 bg-black/70 px-3 py-1 font-mono text-[9px] uppercase tracking-widest text-orange-100">look · listen · connect</span>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {fireStations.map(([id, title, text]) => (
            <div key={id} className="rounded-2xl border border-orange-100/15 bg-black/35 p-4">
              <p className="font-mono text-[9px] tracking-[0.2em] text-orange-300">{id}</p>
              <h3 className="mt-1 font-serif text-lg text-orange-50">{title}</h3>
              <p className="mt-1 text-xs leading-5 text-slate-300">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-orange-100/15 bg-black/35 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-mono text-[10px] uppercase tracking-[0.25em] text-orange-200">Five Webs · choose a lens</p><p className="font-mono text-[10px] text-orange-100/60">{webs[branch]} / L1–L5</p></div>
          <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-5">
            {webs.map((web, index) => <button key={web} type="button" onClick={() => setBranch(index)} className={`min-h-16 rounded-xl border px-3 py-2 text-left transition ${branch === index ? "border-orange-200 bg-orange-200 text-slate-950" : "border-orange-100/15 bg-slate-950/60 text-orange-50 hover:border-orange-200/70"}`}><span className="block font-mono text-[9px]">W{index + 1}</span><span className="mt-1 block text-xs font-semibold">{web}</span></button>)}
          </div>
          <div className="mt-4 grid grid-cols-5 gap-1.5">{levels.map((level, index) => <div key={level} className={`rounded-lg border px-1 py-2 text-center text-[9px] ${index <= 1 ? "border-orange-200/40 bg-orange-100/10 text-orange-100" : "border-white/10 text-slate-500"}`}><span className="block font-mono">L{index + 1}</span><span className="mt-1 block">{level}</span></div>)}</div>
        </div>
      </div>
    </div>
  );
}

export default function EH3Standalone() {
  const [progress, setProgress] = useState<Progress>(() => {
    try { const saved = window.localStorage.getItem(STORAGE_KEY); return saved ? { ...initialProgress, ...JSON.parse(saved) } : initialProgress; }
    catch { return initialProgress; }
  });
  const [roomOpen, setRoomOpen] = useState(false);
  const selected = useMemo(() => relays.find(([id]) => id === progress.selectedRelay), [progress.selectedRelay]);
  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }, [progress]);
  useEffect(() => { document.title = "An Infrastructure Odyssey · EH3"; }, []);

  const selectRelay = (id: string) => setProgress((current) => ({ ...current, selectedRelay: id, branch: 0, lastVisitedAt: new Date().toISOString() }));
  const enterRoom = () => { if (selected) setRoomOpen(true); };
  const enterArrival = () => setProgress((current) => ({ ...current, arrivalSeen: true, lastVisitedAt: new Date().toISOString() }));
  const setBranch = (branch: number) => setProgress((current) => ({ ...current, branch, lastVisitedAt: new Date().toISOString() }));
  const returnFromRoom = () => {
    if (!progress.selectedRelay) return;
    setProgress((current) => ({ ...current, completedRelays: current.completedRelays.includes(current.selectedRelay!) ? current.completedRelays : [...current.completedRelays, current.selectedRelay!], lastVisitedAt: new Date().toISOString() }));
    setRoomOpen(false);
  };

  void roomOpen; void selected; void selectRelay; void enterRoom; void setBranch; void returnFromRoom;
  return <EH3WalkScene onFallback={enterArrival} />;
}
