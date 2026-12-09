/**
 * Playback of the floor-plan solids. The same list is exported as
 * client/public/walk/floor-plan.gltf. Stone, torchlight, and the
 * coloured doors follow FILM-0201. The film file is the wrapper.
 */

import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  HemisphereLight,
  FogExp2,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  VideoTexture,
  WebGLRenderer,
  type Material,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { FILM_SRC } from "@shared/exhibitionPortal";
import {
  applyLook,
  buildWorld,
  introAudio,
  introClip,
  planSolids,
  spawnBody,
  stepWalk,
  zoneBounds,
  type WalkBody,
} from "@shared/hallPlan";
import { FIRE_AMBIENCE_UNDER_STORY } from "@/lib/fireDoorAudio";
import { FIRE_AMBIENCE_BED_ID, FIRE_STORY_BED_ID, pauseFireBed } from "@/lib/firePlayback";
import { beginHallStoryFromGesture, hallStoryElement } from "@/lib/hallStory";
import { declareStoryPlayback } from "@/lib/storyAudio";
import { EH2_SPATIAL_MODEL } from "@shared/eh2SpatialModel";

export type FireBranchId = "physical" | "biological" | "digital" | "social" | "consciousness";

export type HallWalkChange = {
  zoneId: string;
  notice: string | null;
  discoveryId?: FireBranchId;
  relayId?: number;
  controlledRoomId?: string;
  waypointId?: string;
  thresholdId?: string;
  routeClass?: "primary" | "shortcut" | "recovery" | "accessible";
};

export type HallWalkHandle = {
  stop: () => void;
  /** Starts the recorded voice. Resolves true only when that voice is actually audible. */
  hear: () => Promise<boolean>;
  hold: (control: "forward" | "back" | "left" | "right" | "lookLeft" | "lookRight", down: boolean) => void;
  look: (dx: number, dy: number) => void;
  stick: (x: number, y: number) => void;
  enterRelay: (relay: number) => void;
};

export type HallWalkOptions = {
  /** Film element already in the document. A tap may have started it. Do not play() again. */
  film?: HTMLVideoElement;
};

const EH2_RELAY_ZONE_IDS = ["fire", "tree", "river", "horse", "roads", "ships", "loom", "rail", "engine", "aaa-triad", "orbit", "human-nodes"] as const;

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function mixHex(hex: string, toward: [number, number, number], amount: number): string {
  const [r, g, b] = parseHex(hex);
  const channel = (from: number, to: number) => Math.round(from + (to - from) * amount);
  const byte = (value: number) => value.toString(16).padStart(2, "0");
  return `#${byte(channel(r, toward[0]))}${byte(channel(g, toward[1]))}${byte(channel(b, toward[2]))}`;
}

/** Navy gallery stone with the plate's gold ruling. The hall tint stays in the mix. */
function galleryTexture(hex: string, ceiling = false): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const pen = canvas.getContext("2d");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(0.22, 0.22);
  if (!pen) return texture;
  const navy: [number, number, number] = ceiling ? [6, 12, 24] : [10, 22, 42];
  pen.fillStyle = mixHex(hex, navy, ceiling ? 0.88 : 0.62);
  pen.fillRect(0, 0, 128, 128);
  pen.fillStyle = mixHex(hex, [226, 199, 138], 0.35);
  for (let i = 0; i < 16; i += 1) {
    pen.globalAlpha = ceiling ? 0.04 : 0.09;
    pen.fillRect((i * 29) % 118, (i * 19) % 118, 16, 9);
  }
  pen.globalAlpha = 1;
  pen.strokeStyle = ceiling ? "rgba(226, 199, 138, 0.28)" : "rgba(226, 199, 138, 0.78)";
  pen.lineWidth = 2;
  pen.strokeRect(1.5, 1.5, 61, 61);
  pen.strokeRect(65.5, 1.5, 61, 61);
  pen.strokeRect(1.5, 65.5, 61, 61);
  pen.strokeRect(65.5, 65.5, 61, 61);
  pen.lineWidth = 1;
  pen.strokeStyle = ceiling ? "rgba(226, 199, 138, 0.16)" : "rgba(226, 199, 138, 0.4)";
  pen.strokeRect(8, 8, 48, 48);
  pen.strokeRect(72, 8, 48, 48);
  pen.strokeRect(8, 72, 48, 48);
  pen.strokeRect(72, 72, 48, 48);
  return texture;
}

function plaqueTexture(title: string, body: string, accent = "#e2c78a"): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 384;
  const context = canvas.getContext("2d");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  if (!context) return texture;
  context.fillStyle = "#071422";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = accent;
  context.lineWidth = 5;
  context.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
  context.fillStyle = accent;
  context.font = "600 26px sans-serif";
  context.letterSpacing = "4px";
  context.fillText("RELAY 01 · FIRE", 38, 58);
  context.fillStyle = "#fff1c8";
  context.font = "600 42px Georgia, serif";
  context.fillText(title, 38, 118);
  context.fillStyle = "#d7c9a7";
  context.font = "26px sans-serif";
  const words = body.split(" ");
  let line = "";
  let y = 174;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > 680) {
      context.fillText(line, 38, y);
      line = word;
      y += 38;
    } else line = next;
  }
  if (line) context.fillText(line, 38, y);
  return texture;
}

function relayPillarTexture(relay: number, title: string, when: string, accent = "#e2c78a"): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const context = canvas.getContext("2d");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  if (!context) return texture;
  context.fillStyle = "#071422";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = accent;
  context.lineWidth = 7;
  context.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
  context.fillStyle = accent;
  context.font = "600 24px sans-serif";
  context.fillText(`RELAY ${String(relay).padStart(2, "0")}`, 42, 72);
  context.fillStyle = "#fff1c8";
  context.font = "600 42px Georgia, serif";
  context.fillText(title, 42, 145);
  context.fillStyle = "#d7c9a7";
  context.font = "24px sans-serif";
  context.fillText(when, 42, 190);
  context.fillStyle = accent;
  context.fillRect(42, 232, 428, 2);
  context.fillStyle = "#d7c9a7";
  context.font = "22px sans-serif";
  context.fillText("APPROACH TO SELECT", 42, 290);
  context.fillText("THEN ENTER THE ZONE", 42, 326);
  return texture;
}

const SUPPLIED_RELAY_CARD_SOURCES = [
  "82f11f50-0df7-40c1-9018-fe3738f8aff2_31060bf7.jpg", // Fire
  "9c0c3bf6-f497-44f9-8fa8-3ba3d885dcb5_00fb5a5f.jpg", // Tree
  "relay_r03_river_cropped_7b101d85.jpg", // River
  "relay_r04_horse_cropped_14bc4a46.jpg", // Horse
  "b6cf56b4-b863-4c78-a9df-4a3c0f986245_8bb56926.jpg", // Roads
  "11ea3068-ea4e-4f9b-823b-cf46daaf04b1_bb23fd77.jpg", // Ships
  "60191938-25d6-4330-b9d0-5b2dd26d2811_9e3229c9.jpg", // Loom
  "c2b8c9cc-68f5-48a8-8a52-4b739a7d9bd6_12311993.jpg", // Rail
  "43e264f2-fdaa-467f-9a91-318382426e48_d91cc38c.jpg", // Engine
  "a02b3156-e2a1-48c9-820d-fcab560dcaff_80549d93.jpg", // AAA Triad
  "c47969d6-e1e7-4237-8498-71d42a2da5d1_1fdae64f.jpg", // Orbit
  "e9cfd1b1-98e9-4ad9-bab6-266e99cac609_8b673dc7.jpg", // Human Nodes
] as const;

function suppliedRelayCardTexture(relay: number, fallback: CanvasTexture): CanvasTexture {
  const file = SUPPLIED_RELAY_CARD_SOURCES[relay - 1];
  if (!file) return fallback;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const context = canvas.getContext("2d");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  if (!context) return fallback;
  context.fillStyle = "#071422";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.onload = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    texture.needsUpdate = true;
  };
  image.src = `https://www.infrastructure-academy.com/manus-storage/${file}`;
  return texture;
}

function controlledContext(zoneId: string): { controlledRoomId: string; waypointId: string; thresholdId?: string; routeClass: HallWalkChange["routeClass"] } {
  const relayIndex = EH2_RELAY_ZONE_IDS.indexOf(zoneId as (typeof EH2_RELAY_ZONE_IDS)[number]);
  const relayMatch = relayIndex >= 0 ? EH2_SPATIAL_MODEL.relayMappings[relayIndex] : undefined;
  if (relayMatch) {
    const relayNumber = relayMatch.relay_id.slice(1);
    return { controlledRoomId: relayMatch.room_id, waypointId: `WP-R${relayNumber}`, thresholdId: relayMatch.threshold_id, routeClass: "primary" };
  }
  const known: Record<string, { controlledRoomId: string; waypointId: string; thresholdId?: string; routeClass: HallWalkChange["routeClass"] }> = {
    corridor: { controlledRoomId: "ARR-01", waypointId: "WP-00", routeClass: "primary" },
    vault: { controlledRoomId: "ARR-02", waypointId: "WP-01", thresholdId: "TH-ARR-01", routeClass: "primary" },
    entrance: { controlledRoomId: "HST-00", waypointId: "WP-03", thresholdId: "TH-HST-00", routeClass: "primary" },
    "plate-relay": { controlledRoomId: "HST-00", waypointId: "WP-03", thresholdId: "TH-HST-00", routeClass: "primary" },
    "big-data": { controlledRoomId: "MED-01", waypointId: "WP-EXIT", routeClass: "shortcut" },
    "upload-north": { controlledRoomId: "MED-01", waypointId: "WP-EXIT", routeClass: "shortcut" },
    "upload-south": { controlledRoomId: "MED-01", waypointId: "WP-EXIT", routeClass: "shortcut" },
    "gift-shop": { controlledRoomId: "BOS-01", waypointId: "WP-EXIT", routeClass: "shortcut" },
    "closing-torus": { controlledRoomId: "CIR-01", waypointId: "WP-EXIT", thresholdId: "TH-EXIT-01", routeClass: "primary" },
  };
  return known[zoneId] ?? { controlledRoomId: "CIR-01", waypointId: "WP-EXIT", routeClass: "primary" };
}

function bed(id: string): HTMLAudioElement | null {
  const node = document.getElementById(id);
  return node instanceof HTMLAudioElement ? node : null;
}

function makeVideo(src: string, testId: string): HTMLVideoElement {
  const video = document.createElement("video");
  if (src) video.src = src;
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.preload = "auto";
  video.crossOrigin = "anonymous";
  video.dataset.testid = testId;
  video.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none";
  document.body.appendChild(video);
  return video;
}

export function mountHallWalk(
  canvas: HTMLCanvasElement,
  onChange: (change: HallWalkChange) => void,
  options?: HallWalkOptions,
): HallWalkHandle {
  const world = buildWorld();
  let body: WalkBody = spawnBody(world);
  if (new URLSearchParams(window.location.search).get("relay") === "1") {
    body = { x: 25, z: 23, yaw: 0, pitch: 0, notice: null, zoneId: "fire" };
  }
  const scene = new Scene();
  scene.background = new Color(0x071422);
  scene.fog = new FogExp2(0x0c1c33, 0.0036);
  scene.add(new HemisphereLight(0xd5e0f0, 0x1a140c, 0.9));

  const textureCache = new Map<string, CanvasTexture>();
  const textureFor = (hex: string, ceiling = false) => {
    const key = `${ceiling ? "c" : "f"}:${hex.toLowerCase()}`;
    const cached = textureCache.get(key);
    if (cached) return cached;
    const texture = galleryTexture(hex, ceiling);
    textureCache.set(key, texture);
    return texture;
  };
  const groups = new Map<string, BufferGeometry[]>();
  for (const solid of planSolids(world)) {
    const sx = Math.max(0.05, solid.max[0] - solid.min[0]);
    const sy = Math.max(0.05, solid.max[1] - solid.min[1]);
    const sz = Math.max(0.05, solid.max[2] - solid.min[2]);
    const geo = new BoxGeometry(sx, sy, sz);
    geo.translate(
      (solid.min[0] + solid.max[0]) / 2,
      (solid.min[1] + solid.max[1]) / 2,
      (solid.min[2] + solid.max[2]) / 2,
    );
    const list = groups.get(solid.color) ?? [];
    list.push(geo);
    groups.set(solid.color, list);
  }
  const materials: Material[] = [];
  for (const [color, geos] of Array.from(groups.entries())) {
    const merged = mergeGeometries(geos, false);
    geos.forEach((geo) => geo.dispose());
    if (!merged) continue;
    const ceiling = color.toLowerCase() === "#4a4036";
    const wall = color.toLowerCase() === "#b7a28a";
    const material = new MeshLambertMaterial({
      color: "#ffffff",
      map: textureFor(wall ? "#9aabbf" : color, ceiling),
    });
    materials.push(material);
    scene.add(new Mesh(merged, material));
  }

  const { x: hx, z: hz, r } = world.holodeck;
  const drum = new Mesh(
    new CylinderGeometry(r, r, 0.35, 28),
    new MeshLambertMaterial({ color: "#ffffff", map: textureFor("#2a3348") }),
  );
  drum.position.set(hx, 0.42, hz);
  scene.add(drum);
  materials.push(drum.material);

  const guide = new Mesh(new BoxGeometry(3.2, 6.2, 2.2), new MeshLambertMaterial({ color: "#14243c" }));
  guide.position.set(74, 3.4, -84);
  const head = new Mesh(new SphereGeometry(0.95, 12, 10), new MeshLambertMaterial({ color: "#f0e2cc" }));
  head.position.set(74, 7.2, -84);
  const beard = new Mesh(new BoxGeometry(1.1, 1.4, 0.5), new MeshLambertMaterial({ color: "#f7f4ef" }));
  beard.position.set(74, 6.3, -83.2);
  const hat = new Mesh(new ConeGeometry(1.15, 2.1, 8), new MeshLambertMaterial({ color: "#e2c78a" }));
  hat.position.set(74, 8.8, -84);
  const armL = new Mesh(new BoxGeometry(3.4, 0.55, 0.55), new MeshLambertMaterial({ color: "#1a314c" }));
  armL.position.set(70.2, 5.6, -84);
  armL.rotation.z = 0.5;
  const armR = new Mesh(new BoxGeometry(3.4, 0.55, 0.55), new MeshLambertMaterial({ color: "#1a314c" }));
  armR.position.set(77.8, 5.6, -84);
  armR.rotation.z = -0.5;
  scene.add(guide, head, beard, hat, armL, armR);

  const frameMat = new MeshBasicMaterial({ color: 0xe2c78a });
  materials.push(frameMat);
  const doorColors: Record<string, number> = {
    "door-red": 0xff2a2a,
    "door-purple": 0xb44cff,
    "door-blue": 0x3aa0ff,
    "door-green": 0x39ff6a,
  };
  for (const [id, color] of Object.entries(doorColors)) {
    const bounds = zoneBounds(world, id);
    if (!bounds) continue;
    const x = (bounds.x0 + bounds.x1) / 2;
    const z = (bounds.z0 + bounds.z1) / 2;
    const trim = new Mesh(new BoxGeometry(1.7, 8.7, 6.6), frameMat);
    trim.position.set(x, 4.2, z);
    const slabMat = new MeshBasicMaterial({ color, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const slab = new Mesh(new BoxGeometry(1.15, 7.5, 5.5), slabMat);
    slab.position.set(x, 4.2, z);
    materials.push(slabMat);
    scene.add(trim, slab);
  }
  // La Menara arrival: a monumental, navy-and-gold art-deco simulator gate.
  // This is deliberately built from live Three.js geometry rather than a flat
  // image: the visitor can approach, look around, and walk through it.
  const portalZ = -50;
  const gateNavy = new MeshLambertMaterial({ color: "#071426", emissive: 0x020611, emissiveIntensity: 0.42 });
  const gateEdge = new MeshBasicMaterial({ color: 0xe2c78a });
  const gateGlow = new MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.82 });
  const voidMat = new MeshLambertMaterial({ color: "#02050b", emissive: 0x010207, emissiveIntensity: 0.6 });
  materials.push(voidMat);
  materials.push(gateNavy, gateEdge, gateGlow);
  const gateBack = new Mesh(new BoxGeometry(16.8, 10.6, 0.7), gateNavy);
  gateBack.position.set(60, 4.55, portalZ + 0.3);
  gateBack.visible = false;
  scene.add(gateBack);
  const gateBars = [
    [16.8, 0.18, 0.12, 60, 9.6], [16.8, 0.12, 0.12, 60, 9.15], [16.8, 0.12, 0.12, 60, 0.25],
    [0.2, 9.35, 0.12, 51.8, 4.9], [0.2, 9.35, 0.12, 68.2, 4.9],
  ] as const;
  for (const [sx, sy, sz, x, y] of gateBars) {
    const bar = new Mesh(new BoxGeometry(sx, sy, sz), gateEdge);
    bar.position.set(x, y, portalZ - 0.12);
    scene.add(bar);
  }
  const gateText = (title: string, subtitle: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1400; canvas.height = 220;
    const ctx = canvas.getContext("2d");
    const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace;
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.textAlign = "center";
      ctx.fillStyle = "#e2c78a"; ctx.font = "600 52px Georgia, serif"; ctx.fillText(title, 700, 84);
      ctx.fillStyle = "#f7e8bb"; ctx.font = "26px sans-serif"; ctx.letterSpacing = "8px"; ctx.fillText(subtitle, 700, 145);
      ctx.strokeStyle = "#e2c78a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(260, 177); ctx.lineTo(1140, 177); ctx.stroke();
    }
    return texture;
  };
  const gateTitle = new Mesh(new PlaneGeometry(12.5, 2.0), new MeshBasicMaterial({ map: gateText("LA MENARA", "EXHIBITION SIMULATOR") }));
  gateTitle.position.set(60, 8.0, portalZ - 0.22); scene.add(gateTitle); materials.push(gateTitle.material);
  for (const centreX of [56.6, 63.4]) {
    const voidDoor = new Mesh(new BoxGeometry(5.0, 7.3, 0.38), voidMat);
    voidDoor.position.set(centreX, 3.6, portalZ - 0.1); scene.add(voidDoor);
    const outerArch = new Mesh(new TorusGeometry(2.6, 0.26, 12, 48, Math.PI), gateEdge);
    outerArch.position.set(centreX, 1.15, portalZ - 0.42); scene.add(outerArch);
    const innerArch = new Mesh(new TorusGeometry(2.27, 0.09, 10, 48, Math.PI), gateGlow);
    innerArch.position.set(centreX, 1.15, portalZ - 0.48); scene.add(innerArch);
    for (const side of [-1, 1]) {
      const jamb = new Mesh(new BoxGeometry(0.52, 2.65, 0.42), gateEdge);
      jamb.position.set(centreX + side * 2.6, 1.28, portalZ - 0.42); scene.add(jamb);
    }
    const roomLight = new PointLight(0x66cfee, 1.8, 18, 2);
    roomLight.position.set(centreX, 3.2, portalZ - 3.8); scene.add(roomLight);
    for (const offset of [-1.3, 0, 1.3]) {
      const screen = new Mesh(new BoxGeometry(0.78, 0.52, 0.04), new MeshBasicMaterial({ color: 0x5ab6c8 }));
      screen.position.set(centreX + offset, 4.2 + Math.abs(offset) * 0.25, portalZ - 4.1); scene.add(screen);
    }
  }
  voidMat.visible = false;
  // Art-deco circuit traces make the gate read as an exhibition simulator,
  // while the reflective ruling gives the visitor a strong approach line.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i += 1) {
      const trace = new Mesh(new BoxGeometry(0.06, 2.8 + i * 0.25, 0.05), gateGlow);
      trace.position.set(60 + side * (5.0 + i * 0.58), 2.0 + i * 0.34, portalZ - 0.47); scene.add(trace);
      const node = new Mesh(new SphereGeometry(0.11, 8, 6), gateGlow);
      node.position.set(60 + side * (5.0 + i * 0.58), 3.45 + i * 0.34, portalZ - 0.53); scene.add(node);
    }
  }
  for (let x = 48; x <= 72; x += 2) {
    const line = new Mesh(new BoxGeometry(0.035, 0.025, 18), new MeshBasicMaterial({ color: 0x9c7a3c, transparent: true, opacity: 0.68 }));
    line.position.set(x, 0.06, portalZ - 8); scene.add(line);
  }
  for (let z = portalZ - 17; z <= portalZ + 3; z += 2) {
    const line = new Mesh(new BoxGeometry(24, 0.025, 0.035), new MeshBasicMaterial({ color: 0x9c7a3c, transparent: true, opacity: 0.68 }));
    line.position.set(60, 0.06, z); scene.add(line);
  }
  const gateLight = new PointLight(0xffbd68, 2.8, 30, 2);
  gateLight.position.set(60, 4.5, portalZ - 3.5); scene.add(gateLight);
  // The generated gate is the quality path. Keep the deterministic geometry
  // behind it as a resilient fallback if storage is unavailable on a device.
  const generatedGate = new Group();
  generatedGate.visible = false;
  scene.add(generatedGate);
  new GLTFLoader().load(
    "/manus-storage/public/la-menara-arrival-gate_4ac50ed2.glb",
    (asset: { scene: Group }) => {
      const model = asset.scene;
      const extent = { minX: Infinity, minY: Infinity, minZ: Infinity, maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity };
      (model as any).traverse((node: any) => {
        if (!node.isMesh || !node.geometry?.computeBoundingBox) return;
        node.geometry.computeBoundingBox();
        const box = node.geometry.boundingBox;
        if (!box) return;
        extent.minX = Math.min(extent.minX, box.min.x); extent.minY = Math.min(extent.minY, box.min.y); extent.minZ = Math.min(extent.minZ, box.min.z);
        extent.maxX = Math.max(extent.maxX, box.max.x); extent.maxY = Math.max(extent.maxY, box.max.y); extent.maxZ = Math.max(extent.maxZ, box.max.z);
      });
      const maxSize = Math.max(extent.maxX - extent.minX, extent.maxY - extent.minY, extent.maxZ - extent.minZ);
      if (Number.isFinite(maxSize) && maxSize > 0) model.scale.setScalar(16 / maxSize);
      model.position.set(60, 0.02 - extent.minY * model.scale.y, portalZ - 0.65);
      generatedGate.add(model);
      // Archived for later inspection; this generated result is not shown
      // until it passes a visual gate-quality check.
      generatedGate.visible = false;
    },
    undefined,
    () => { generatedGate.visible = false; },
  );
  const arrivalBackdropCanvas = document.createElement("canvas");
  arrivalBackdropCanvas.width = 1600; arrivalBackdropCanvas.height = 900;
  const arrivalBackdropTexture = new CanvasTexture(arrivalBackdropCanvas);
  arrivalBackdropTexture.colorSpace = SRGBColorSpace;
  const arrivalBackdropImage = new Image();
  arrivalBackdropImage.crossOrigin = "anonymous";
  arrivalBackdropImage.onload = () => {
    const context = arrivalBackdropCanvas.getContext("2d");
    if (!context) return;
    context.drawImage(arrivalBackdropImage, 0, 0, arrivalBackdropCanvas.width, arrivalBackdropCanvas.height);
    arrivalBackdropTexture.needsUpdate = true;
  };
  arrivalBackdropImage.src = "/manus-storage/public/la-menara-arrival-environment_a97b5b72.jpg";
  const arrivalBackdrop = new Mesh(
    new PlaneGeometry(16.4, 9.2),
    new MeshBasicMaterial({ map: arrivalBackdropTexture, transparent: true, opacity: 0.92, depthWrite: false }),
  );
  arrivalBackdrop.position.set(60, 4.65, portalZ + 0.8);
  arrivalBackdrop.rotation.y = Math.PI;
  scene.add(arrivalBackdrop);

  for (const z of [-164, -142, -122]) {
    for (const x of [50.2, 61.8]) {
      const torch = new Mesh(new ConeGeometry(0.28, 0.9, 6), new MeshBasicMaterial({ color: 0xffc56a }));
      torch.position.set(x, 5.2, z);
      scene.add(torch);
    }
  }
  const niche = new MeshLambertMaterial({ color: "#102033" });
  materials.push(niche);
  for (const z of [-160, -140, -120]) {
    for (const x of [49.3, 62.7]) {
      const trim = new Mesh(new BoxGeometry(0.46, 6.6, 7.6), frameMat);
      trim.position.set(x, 5, z);
      const recess = new Mesh(new BoxGeometry(0.52, 5.8, 6.7), niche);
      recess.position.set(x, 5, z);
      scene.add(trim, recess);
    }
  }

  const pit = new Mesh(new CylinderGeometry(4.4, 4.8, 1.1, 16), new MeshLambertMaterial({ color: "#c4a574" }));
  pit.position.set(25, 0.85, 23);
  const flames = [0, 1, 2].map((index) => {
    const flame = new Mesh(
      new ConeGeometry(1.35 - index * 0.28, 3.4, 8),
      new MeshBasicMaterial({ color: index === 2 ? 0xfff1b0 : 0xff4a10 }),
    );
    flame.position.set(25 + (index - 1) * 0.7, 2.2 + index * 0.45, 23);
    return flame;
  });
  scene.add(pit, ...flames);
  const fireLight = new PointLight(0xff6a20, 2.4, 36, 2);
  fireLight.position.set(25, 3.2, 23);
  scene.add(fireLight);

  // Relay 1 is an inhabited chamber, not an empty map cell. The floor plan
  // remains collision logic; these authored objects are what the visitor sees.
  const stoneMaterial = new MeshLambertMaterial({ color: "#80684e" });
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    const stone = new Mesh(new SphereGeometry(1.2 + (index % 3) * 0.18, 8, 6), stoneMaterial);
    stone.position.set(25 + Math.cos(angle) * 6.4, 0.9, 23 + Math.sin(angle) * 6.4);
    stone.scale.y = 0.55;
    scene.add(stone);
  }
  materials.push(stoneMaterial);

  const fireBranches: { id: FireBranchId; title: string; x: number; z: number; color: number }[] = [
    { id: "physical", title: "PHYSICAL WEB", x: 10, z: 23, color: 0xe2c78a },
    { id: "biological", title: "BIOLOGICAL WEB", x: 25, z: 8, color: 0x75c878 },
    { id: "digital", title: "DIGITAL WEB", x: 40, z: 23, color: 0x5ab6c8 },
    { id: "social", title: "SOCIAL WEB", x: 25, z: 38, color: 0xd87b45 },
    { id: "consciousness", title: "CONSCIOUSNESS WEB", x: 40, z: 8, color: 0xb58be6 },
  ];
  const branchMaterial = new MeshLambertMaterial({ color: 0xffffff, emissive: 0x111111 });
  materials.push(branchMaterial);
  for (const branch of fireBranches) {
    const ring = new Mesh(new TorusGeometry(1.5, 0.12, 8, 24), new MeshBasicMaterial({ color: branch.color }));
    ring.position.set(branch.x, 0.55, branch.z);
    ring.rotation.x = Math.PI / 2;
    const pillar = new Mesh(new CylinderGeometry(0.18, 0.28, 2.2, 8), new MeshBasicMaterial({ color: branch.color }));
    pillar.position.set(branch.x, 1.25, branch.z);
    const marker = new Mesh(new SphereGeometry(0.38, 10, 8), new MeshBasicMaterial({ color: branch.color }));
    marker.position.set(branch.x, 2.55, branch.z);
    const branchPlaque = new Mesh(
      new PlaneGeometry(7.4, 2.15),
      new MeshBasicMaterial({ map: plaqueTexture(branch.title, "Approach to open this web and trace Fire into later relays.", `#${branch.color.toString(16).padStart(6, "0")}`) }),
    );
    branchPlaque.position.set(branch.x, 4.0, branch.z + (branch.z < 20 ? -2.8 : 2.8));
    branchPlaque.rotation.y = branch.z < 20 ? 0 : Math.PI;
    scene.add(ring, pillar, marker, branchPlaque);
    materials.push(ring.material, pillar.material, marker.material, branchPlaque.material);
  }

  const fireStations = [
    { title: "ENERGY", body: "Controlled heat changes what a human body can do. Fire is stored work made visible.", x: 3.1, z: 11, side: "left" },
    { title: "FOOD", body: "Cooking makes calories safer and easier to use. More usable energy changes settlement and time.", x: 46.9, z: 11, side: "right" },
    { title: "PROTECTION", body: "Light and heat extend the safe day. The fire becomes a boundary against darkness and cold.", x: 3.1, z: 35, side: "left" },
    { title: "CRAFT", body: "Heat transforms clay, stone, pigment, and metal. Fire becomes a workshop for new materials.", x: 46.9, z: 35, side: "right" },
  ] as const;
  for (const station of fireStations) {
    const stationTexture = plaqueTexture(station.title, station.body, station.title === "FOOD" ? "#f2b35d" : "#e2c78a");
    const stationMesh = new Mesh(new PlaneGeometry(8.5, 4.25), new MeshBasicMaterial({ map: stationTexture }));
    stationMesh.position.set(station.x, 5.2, station.z);
    stationMesh.rotation.y = station.side === "left" ? Math.PI / 2 : -Math.PI / 2;
    scene.add(stationMesh);
    materials.push(stationMesh.material);
  }

  const caveArt = new Mesh(new PlaneGeometry(15, 7.2), new MeshBasicMaterial({ map: plaqueTexture("RITUAL · SIGNAL · MEMORY", "The flame gathers people. Shared light becomes story, warning, ceremony, and collective memory.", "#d87b45") }));
  caveArt.position.set(25, 5.1, 43.4);
  caveArt.rotation.y = Math.PI;
  scene.add(caveArt);
  materials.push(caveArt.material);

  const fireThreshold = new Mesh(new PlaneGeometry(11, 2.6), new MeshBasicMaterial({ map: plaqueTexture("THE FIRST INFRASTRUCTURE", "Enter the chamber. Observe what changes when energy can be carried, shared, and controlled.") }));
  fireThreshold.position.set(56, 3.6, 23);
  fireThreshold.rotation.y = -Math.PI / 2;
  scene.add(fireThreshold);
  materials.push(fireThreshold.material);

  const relayPillars = [
    [1, "FIRE", "10,000 BCE · The First Spark", 0xff9f43],
    [2, "TREE", "8,000 BCE · Agriculture and Settlement", 0x75c878],
    [3, "RIVER", "5,000 BCE · Water Engineering", 0x5ab6c8],
    [4, "HORSE", "4,000 BCE · Domestication and Mobility", 0xd1b46a],
    [5, "ROADS", "3,000 BCE · Connecting Civilisations", 0xd87b45],
    [6, "SHIPS", "2,000 BCE · Maritime Engineering", 0x9aa6b2],
    [7, "LOOM", "1,000 BCE · Pattern and Programme", 0xb58be6],
    [8, "RAIL", "1825 CE · The Iron Network", 0x7da8c8],
    [9, "ENGINE", "1769 CE · Power Amplification", 0xc47c5c],
    [10, "AAA TRIAD", "1903 CE · Actual · Augmented · Avatar", 0xd07088],
    [11, "ORBIT", "1957 CE · Beyond the Atmosphere", 0x7488d8],
    [12, "HUMAN NODES", "2024 CE · The Living Network", 0xe2c78a],
  ] as const;
  const relayCentre = { x: 60, z: -26 };
  const relayDeck = new Mesh(new CylinderGeometry(7.2, 8.2, 0.55, 32), new MeshLambertMaterial({ color: "#182944" }));
  relayDeck.position.set(relayCentre.x, 0.45, relayCentre.z);
  const relayGlobe = new Mesh(new SphereGeometry(4.25, 24, 16), new MeshBasicMaterial({ color: 0xe2c78a, wireframe: true, transparent: true, opacity: 0.82 }));
  relayGlobe.position.set(relayCentre.x, 4.5, relayCentre.z);
  const relayOrbit = new Mesh(new TorusGeometry(6.1, 0.12, 8, 48), new MeshBasicMaterial({ color: 0xe2c78a }));
  relayOrbit.position.set(relayCentre.x, 4.5, relayCentre.z);
  relayOrbit.rotation.x = Math.PI / 2;
  // The supplied still places the learner/guide at the handoff point in front
  // of the planetary host. Keep this figure in the world, not in the HUD.
  const guideMaterial = new MeshLambertMaterial({ color: "#8ad9e8", emissive: 0x18465a, emissiveIntensity: 0.7 });
  const guideBody = new Mesh(new CylinderGeometry(0.42, 0.7, 1.8, 10), guideMaterial);
  guideBody.position.set(relayCentre.x, 1.65, relayCentre.z + 7.2);
  const guideHead = new Mesh(new SphereGeometry(0.45, 12, 10), guideMaterial);
  guideHead.position.set(relayCentre.x, 2.9, relayCentre.z + 7.2);
  const guideArmLeft = new Mesh(new BoxGeometry(2.0, 0.18, 0.18), guideMaterial);
  guideArmLeft.position.set(relayCentre.x - 0.85, 2.15, relayCentre.z + 7.2);
  guideArmLeft.rotation.z = -0.28;
  const guideArmRight = new Mesh(new BoxGeometry(2.0, 0.18, 0.18), guideMaterial);
  guideArmRight.position.set(relayCentre.x + 0.85, 2.15, relayCentre.z + 7.2);
  guideArmRight.rotation.z = 0.28;
  const handoff = new Mesh(new CylinderGeometry(0.9, 1.05, 2.2, 12), new MeshBasicMaterial({ color: 0x111d2d }));
  handoff.position.set(relayCentre.x, 1.1, relayCentre.z + 7.2);
  scene.add(relayDeck, relayGlobe, relayOrbit, guideBody, guideHead, guideArmLeft, guideArmRight, handoff);
  materials.push(relayDeck.material, relayGlobe.material, relayOrbit.material, guideMaterial, handoff.material);
  relayPillars.forEach(([relay, title, when, color], index) => {
    const angle = -Math.PI / 2 + (index / relayPillars.length) * Math.PI * 2;
    const x = relayCentre.x + Math.cos(angle) * 28;
    const z = relayCentre.z + Math.sin(angle) * 17;
    const pillar = new Mesh(new CylinderGeometry(1.25, 1.55, 8.5, 10), new MeshLambertMaterial({ color: "#253754", emissive: color, emissiveIntensity: relay === 1 ? 0.35 : 0.08 }));
    pillar.position.set(x, 4.25, z);
    const cap = new Mesh(new CylinderGeometry(1.65, 1.65, 0.35, 10), new MeshBasicMaterial({ color }));
    cap.position.set(x, 8.6, z);
    const fallbackCard = relayPillarTexture(relay, title, when, `#${color.toString(16).padStart(6, "0")}`);
    const label = new Mesh(new PlaneGeometry(5.6, 8.2), new MeshBasicMaterial({ map: suppliedRelayCardTexture(relay, fallbackCard) }));
    label.position.set(x, 5.2, z);
    label.lookAt(relayCentre.x, 5.2, relayCentre.z);
    scene.add(pillar, cap, label);
    materials.push(pillar.material, cap.material, label.material);
  });

  const playerLight = new PointLight(0xffd7a0, 2.2, 70, 2);
  scene.add(playerLight);
  for (const torch of [
    [56, 5, -150],
    [56, 5, -110],
    [60, 5, -75],
    [59, 5, 40],
  ] as const) {
    const light = new PointLight(0xff8a3a, 1.6, 48, 2);
    light.position.set(torch[0], torch[1], torch[2]);
    scene.add(light);
  }

  const givenFilm = options?.film;
  const externalFilm = givenFilm instanceof HTMLVideoElement;
  const film = externalFilm ? givenFilm : makeVideo(FILM_SRC, "hall-walk-film");
  // Cold arrival stays muted. A tap that already started the voice sets walkGesture.
  if (film.dataset.walkGesture !== "on") film.muted = true;
  const filmTexture = new VideoTexture(film);
  filmTexture.colorSpace = SRGBColorSpace;
  const filmScreen = new Mesh(new PlaneGeometry(10, 5.6), new MeshBasicMaterial({ map: filmTexture }));
  filmScreen.position.set(46, 6.4, -68);
  filmScreen.rotation.y = Math.PI;
  const filmBars = [
    new Mesh(new BoxGeometry(10.7, 0.16, 0.12), frameMat),
    new Mesh(new BoxGeometry(10.7, 0.16, 0.12), frameMat),
    new Mesh(new BoxGeometry(0.16, 5.9, 0.12), frameMat),
    new Mesh(new BoxGeometry(0.16, 5.9, 0.12), frameMat),
  ];
  filmBars[0].position.set(46, 9.28, -68.16);
  filmBars[1].position.set(46, 3.52, -68.16);
  filmBars[2].position.set(40.7, 6.4, -68.16);
  filmBars[3].position.set(51.3, 6.4, -68.16);
  scene.add(filmScreen, ...filmBars);

  const hallVideo = makeVideo("", "hall-walk-hall-film");
  hallVideo.muted = false;
  const hallTexture = new VideoTexture(hallVideo);
  hallTexture.colorSpace = SRGBColorSpace;
  const hallScreen = new Mesh(new PlaneGeometry(12, 6.75), new MeshBasicMaterial({ map: hallTexture }));
  hallScreen.visible = false;
  scene.add(hallScreen);

  const camera = new PerspectiveCamera(72, 1, 0.08, 420);
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "default" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x071422);

  const hold = { forward: 0, back: 0, left: 0, right: 0, lookLeft: 0, lookRight: 0 };
  const stick = { x: 0, y: 0 };
  const keys = new Set<string>();
  let lastZone = "";
  let lastNotice: string | null = null;
  let lastDiscovery: FireBranchId | undefined;
  let lastRelay: number | undefined;
  const discovered = new Set<FireBranchId>();
  let last = performance.now();
  let frame = 0;
  let stopped = false;

  const placeScreen = (id: string) => {
    const bounds = zoneBounds(world, id);
    if (!bounds) return;
    const midZ = (bounds.z0 + bounds.z1) / 2;
    const west = (bounds.x0 + bounds.x1) / 2 < 80;
    hallScreen.position.set(west ? bounds.x0 + 1.2 : bounds.x1 - 1.2, 6, midZ);
    hallScreen.rotation.y = west ? Math.PI / 2 : -Math.PI / 2;
    hallScreen.visible = true;
  };

  const syncMedia = (id: string) => {
    const wrapper = id === "corridor" || id === "vault";
    if (wrapper) {
      // A tap that already called play() must not be followed by another one.
      if (film.dataset.walkGesture !== "on" && film.paused) void film.play().catch(() => undefined);
    } else {
      film.pause();
    }
    if (id !== "fire") pauseFireBed();
    if (id === "fire") {
      hallStoryElement()?.pause();
      const story = bed(FIRE_STORY_BED_ID);
      const ambience = bed(FIRE_AMBIENCE_BED_ID);
      if (story && (story.paused || story.ended)) {
        if (story.ended) story.currentTime = 0;
        void story.play().catch(() => undefined);
      }
      if (ambience) {
        ambience.volume = FIRE_AMBIENCE_UNDER_STORY;
        if (ambience.paused) void ambience.play().catch(() => undefined);
      }
    } else {
      const audio = introAudio(id);
      if (audio) void beginHallStoryFromGesture(audio.src).catch(() => undefined);
      else hallStoryElement()?.pause();
    }
    const clip = introClip(id);
    if (!clip) {
      hallVideo.pause();
      hallScreen.visible = false;
      return;
    }
    const absolute = new URL(clip.src, window.location.href).href;
    if (hallVideo.src !== absolute) {
      hallVideo.src = clip.src;
    }
    placeScreen(id);
    void hallVideo.play().catch(() => undefined);
  };

  const publish = () => {
    const nearest = body.zoneId === "fire"
      ? fireBranches.find((branch) => Math.hypot(body.x - branch.x, body.z - branch.z) < 5)?.id
      : undefined;
    const discoveryId = nearest && !discovered.has(nearest) ? nearest : undefined;
    const relayId = body.zoneId === "entrance" ? 1 : undefined;
    if (body.zoneId === lastZone && body.notice === lastNotice && discoveryId === lastDiscovery && relayId === lastRelay) return;
    lastZone = body.zoneId;
    lastNotice = body.notice;
    if (discoveryId) discovered.add(discoveryId);
    lastDiscovery = discoveryId;
    lastRelay = relayId;
    const controlled = controlledContext(body.zoneId);
    canvas.dataset.eh2RoomId = controlled.controlledRoomId;
    canvas.dataset.eh2WaypointId = controlled.waypointId;
    if (controlled.thresholdId) canvas.dataset.eh2ThresholdId = controlled.thresholdId;
    onChange({ zoneId: body.zoneId, notice: body.notice, discoveryId, relayId, ...controlled });
    syncMedia(body.zoneId);
  };

  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 500 ? 1.25 : 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const onKey = (event: KeyboardEvent) => {
    if (event.type === "keydown") keys.add(event.code);
    else keys.delete(event.code);
  };
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);

  const tick = (now: number) => {
    if (stopped) return;
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const keyForward = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
    const keyStrafe = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
    const forward = Math.max(-1, Math.min(1, hold.forward - hold.back + stick.y + keyForward));
    const strafe = Math.max(-1, Math.min(1, hold.right - hold.left + stick.x + keyStrafe));
    const yawRate = (hold.lookRight - hold.lookLeft + (keys.has("KeyE") ? 1 : 0) - (keys.has("KeyQ") ? 1 : 0)) * 1.7;
    body = applyLook(body, yawRate * dt, 0);
    body = stepWalk(body, { forward, strafe }, dt, world);
    const lookX = body.x + Math.sin(body.yaw) * Math.cos(body.pitch);
    const lookY = 5.45 + Math.sin(body.pitch);
    const lookZ = body.z + Math.cos(body.yaw) * Math.cos(body.pitch);
    camera.position.set(body.x, 5.45, body.z);
    camera.lookAt(lookX, lookY, lookZ);
    playerLight.position.set(body.x, 5.2, body.z);
    const flicker = 0.75 + Math.sin(now * 0.011) * 0.22 + Math.sin(now * 0.027) * 0.12;
    fireLight.intensity = body.zoneId === "fire" ? 1.4 + flicker * 2.2 : 0.35;
    flames.forEach((flame, index) => {
      flame.scale.y = 0.75 + flicker * (0.45 + index * 0.08);
    });
    if (film.readyState >= 2) filmTexture.needsUpdate = true;
    if (hallVideo.readyState >= 2) hallTexture.needsUpdate = true;
    renderer.render(scene, camera);
    canvas.dataset.x = body.x.toFixed(1);
    canvas.dataset.z = body.z.toFixed(1);
    publish();
  };
  publish();
  frame = requestAnimationFrame(tick);
  if (film.dataset.walkGesture !== "on") void film.play().catch(() => undefined);

  return {
    stop: () => {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      film.pause();
      hallVideo.pause();
      pauseFireBed();
      hallStoryElement()?.pause();
      if (!externalFilm) film.remove();
      hallVideo.remove();
      renderer.dispose();
      materials.forEach((material) => material.dispose());
      textureCache.forEach((item) => item.dispose());
      filmTexture.dispose();
      hallTexture.dispose();
    },
    hear: () => {
      declareStoryPlayback();
      const id = body.zoneId;
      let audible: Promise<boolean> = Promise.resolve(id !== "corridor" && id !== "vault");
      if (id === "corridor" || id === "vault") {
        if (!film.paused && !film.muted) {
          audible = Promise.resolve(true);
        } else {
          film.muted = false;
          film.removeAttribute("muted");
          film.volume = 1;
          const pending = film.play();
          audible = Promise.resolve(pending)
            .then(() => !film.paused && !film.muted)
            .catch(() => {
              film.muted = true;
              return Promise.resolve(film.play()).then(() => false).catch(() => false);
            });
        }
      }
      if (id === "fire") {
        const story = bed(FIRE_STORY_BED_ID);
        const ambience = bed(FIRE_AMBIENCE_BED_ID);
        if (story) {
          if (story.ended) story.currentTime = 0;
          void story.play().catch(() => undefined);
        }
        if (ambience) {
          ambience.volume = FIRE_AMBIENCE_UNDER_STORY;
          void ambience.play().catch(() => undefined);
        }
      } else {
        const audio = introAudio(id);
        if (audio) void beginHallStoryFromGesture(audio.src).catch(() => undefined);
      }
      const clip = introClip(id);
      if (clip) {
        hallVideo.muted = false;
        void hallVideo.play().catch(() => undefined);
      }
      return audible;
    },
    hold: (control, down) => {
      hold[control] = down ? 1 : 0;
    },
    look: (dx, dy) => {
      body = applyLook(body, -dx * 0.005, -dy * 0.004);
    },
    stick: (x, y) => {
      stick.x = x;
      stick.y = y;
    },
    enterRelay: (relay) => {
      if (relay !== 1) return;
      body = { x: 25, z: 23, yaw: 0, pitch: 0, notice: "Relay 01 selected. Entering Fire Zone.", zoneId: "fire" };
      publish();
    },
  };
}
