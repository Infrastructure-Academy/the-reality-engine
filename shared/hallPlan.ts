/**
 * First-person twin of the issued 50,000 sq ft plate.
 * Room names on the plate stay as drawn. Walk titles come from the
 * 28 March 2026 manuscript (shared/laMenara.ts) and are not merged
 * with the v31 Relay Coverage Map.
 * Feet. +x east, +z south, y up. The dungeon wrapper sits north of the entrance.
 */

import { LA_MENARA_PROLOGUE, LA_MENARA_RELAYS, LA_MENARA_TORUS } from "./laMenara";
import { V6_FIRE, V6_TREE, v6ClipById, v6ClipSrc, v6HallClip } from "./exhibitionPortal";

export const WALK_PATH = "/portal/walk";

export const FIRE_BRIEFING_SRC = "/audio/fire-cards/volume-1-briefing.mp3";
export const FIRE_CRACKLE_SRC = "/audio/fire-ambience.mp3";

/** Held Sonia readings. Same files as the live hall stories. */
export const HALL_STORY_FILE: Record<string, string> = {
  tree: "02_the-living-machine.mp3",
  river: "03_the-liquid-highway.mp3",
  horse: "04_the-steering-revolution.mp3",
  roads: "05_the-path-that-connected-everything.mp3",
  ships: "06_the-vessel-that-made-the-world-one.mp3",
  loom: "07_the-machine-that-wove-civilisation.mp3",
  rail: "08_the-iron-horse-that-standardised-time.mp3",
  engine: "09_the-machine-that-multiplied-muscle.mp3",
  "aaa-triad": "10_automobiles-aviation-airwaves.mp3",
  orbit: "11_satellites-space-stations-planetary-infrastructure.mp3",
  "human-nodes": "12_robots-ai-biosynthetics-quantum.mp3",
};

/**
 * Held V6 clips whose plaques were not recut onto an official hall.
 * Playback keeps the plaque text and does not rename the hall.
 */
const HELD_INTRO: Record<string, string> = {
  horse: "04_stone_wheel",
  ships: "05_forge",
  loom: "07_gunpowder",
  engine: "09_steel",
};

/** v31 Relay Coverage Map, Name and Date columns. Not walk titles. */
export const COVERAGE_MAP: Record<string, { name: string; when: string }> = {
  fire: { name: "The First Spark of Intent", when: "pre-10,000 BCE" },
  tree: { name: "The First Canopy", when: "pre-10,000 BCE" },
  river: { name: "Cradles of Continuity", when: "8,000 BCE" },
  horse: { name: "Outrider and Engine of Mobility", when: "4,000 BCE" },
  roads: { name: "Infrastructure of Velocity", when: "500 BCE" },
  ships: { name: "Oceans as Superhighways", when: "500 CE" },
  loom: { name: "The Binary Birth", when: "1780 CE" },
  rail: { name: "The Iron Pulse", when: "1830 CE" },
  engine: { name: "The Relentless Fire", when: "1850 CE" },
  "aaa-triad": { name: "Automobile, Aviation & Airwaves", when: "1900 CE" },
  orbit: { name: "The Celestial Relay", when: "1960 CE" },
  "human-nodes": { name: "The Biological Relay", when: "2000 CE" },
};

const DOT = " · ";

export function epithetOf(sunTzu: string): string {
  const at = sunTzu.lastIndexOf(DOT);
  if (at < 0) throw new Error("manuscript line has no epithet");
  return sunTzu.slice(at + DOT.length);
}

export function walkLabel(row: { mark: string; name: string; sunTzu: string; page: number }): string {
  return `${row.mark} ${row.name} — ${epithetOf(row.sunTzu)} — p.${row.page}`;
}

export function prologueLabel(): string {
  return `${LA_MENARA_PROLOGUE.title} — p.${LA_MENARA_PROLOGUE.page}`;
}

export function walkHallLabels(): string[] {
  return LA_MENARA_RELAYS.map((relay) => walkLabel(relay));
}

export type IntroClip = { src: string; plaque: string };

export function introClip(zoneId: string): IntroClip | null {
  if (zoneId === "fire") return { src: v6ClipSrc(V6_FIRE.file), plaque: V6_FIRE.label };
  if (zoneId === "tree") return { src: v6ClipSrc(V6_TREE.file), plaque: V6_TREE.label };
  const placed = v6HallClip(zoneId);
  if (placed) return { src: v6ClipSrc(placed.file), plaque: placed.label };
  const held = HELD_INTRO[zoneId] ? v6ClipById(HELD_INTRO[zoneId]) : null;
  if (held) return { src: v6ClipSrc(held.file), plaque: held.label };
  if (zoneId === "closing-torus") {
    const close = v6HallClip("fractal-connector");
    if (close) return { src: v6ClipSrc(close.file), plaque: close.label };
  }
  return null;
}

export function introAudio(zoneId: string): { src: string; ambience: string | null } | null {
  if (zoneId === "fire") return { src: FIRE_BRIEFING_SRC, ambience: FIRE_CRACKLE_SRC };
  const file = HALL_STORY_FILE[zoneId];
  if (!file) return null;
  return { src: `/audio/hall-stories/${file}`, ambience: null };
}

export type ZoneKind = "hall" | "spine" | "arrival" | "redirect" | "support" | "closing" | "prologue" | "passage";

export type Zone = { id: string; kind: ZoneKind; plate: string | null };

export type Solid = {
  name: string;
  min: [number, number, number];
  max: [number, number, number];
  color: string;
};

export type World = {
  cell: number;
  originX: number;
  originZ: number;
  cols: number;
  rows: number;
  open: Uint8Array;
  zoneOf: Uint16Array;
  zones: Zone[];
  spawn: { x: number; z: number; yaw: number };
  vaultReturn: { x: number; z: number; yaw: number };
  holodeck: { x: number; z: number; r: number };
};

export type WalkBody = {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
  notice: string | null;
  zoneId: string;
};

export type WalkMove = { forward: number; strafe: number };

const CELL = 2;
const HALL_W = 50;
const HALL_D = 46;
const SPEED = 22;
const REDIRECT_NOTICE = "That door returns you to the vault. Nothing is taken away.";

const WEST: { id: string; kind: ZoneKind; plate: string }[] = [
  { id: "fire", kind: "hall", plate: "FIRE - HALLS" },
  { id: "tree", kind: "hall", plate: "TREE - HALLS" },
  { id: "river", kind: "hall", plate: "RIVER HALLS" },
  { id: "horse", kind: "hall", plate: "HORSE HALLS" },
  { id: "roads", kind: "hall", plate: "ROADS HALLS" },
  { id: "ships", kind: "hall", plate: "SHIPS HALLS" },
  { id: "rail", kind: "hall", plate: "RAIL - HALLS" },
];

const EAST: { id: string; kind: ZoneKind; plate: string }[] = [
  { id: "plate-relay", kind: "support", plate: "RELAY HALLS" },
  { id: "loom", kind: "hall", plate: "LOOM - HALLS" },
  { id: "engine", kind: "hall", plate: "ENGINE - HALLS" },
  { id: "aaa-triad", kind: "hall", plate: "AAA TRIAD - HALLS" },
  { id: "orbit", kind: "hall", plate: "ORBIT - HALLS" },
  { id: "human-nodes", kind: "hall", plate: "HUMAN NODES" },
  { id: "closing-torus", kind: "closing", plate: "FRACTAL CONNECTOR" },
];

const FLOOR_TINT: Record<string, string> = {
  fire: "#c4622a",
  tree: "#3d8a62",
  river: "#3a7eaa",
  horse: "#c49a62",
  roads: "#8a9098",
  ships: "#3a8a98",
  rail: "#c46a62",
  loom: "#8a74c4",
  engine: "#d08840",
  "aaa-triad": "#d07088",
  orbit: "#6a78c8",
  "human-nodes": "#d0b060",
  "plate-relay": "#8a7d70",
  "closing-torus": "#d0a050",
  entrance: "#a89478",
  vault: "#9a8b78",
  corridor: "#8d7d68",
  spine: "#8a7a66",
  holodeck: "#6a7898",
  "big-data": "#607088",
  "upload-north": "#8a847c",
  "upload-south": "#8a847c",
  "gift-shop": "#a89078",
};

export const PLAN_AREAS: { id: string; plate: string; sqft: number }[] = [
  { id: "entrance", plate: "ENTRANCE PORTAL", sqft: 5000 },
  ...WEST.map((room) => ({ id: room.id, plate: room.plate, sqft: HALL_W * HALL_D })),
  ...EAST.map((room) => ({ id: room.id, plate: room.plate, sqft: HALL_W * HALL_D })),
  { id: "holodeck", plate: "HOLODECK CHAMBER", sqft: 5000 },
  { id: "big-data", plate: "BIG DATA WALL", sqft: 3000 },
  { id: "upload-north", plate: "UPLOAD ROOM", sqft: 2000 },
  { id: "upload-south", plate: "UPLOAD ROOM", sqft: 2000 },
  { id: "gift-shop", plate: "GIFT SHOP & CAFÉ", sqft: 5000 },
];

type Paint = { id: string; kind: ZoneKind; plate: string | null; x0: number; x1: number; z0: number; z1: number };

function hallWalkable(index: number, west: boolean): Paint {
  const room = west ? WEST[index] : EAST[index];
  const x0 = west ? 0 : 68;
  const z0 = index * HALL_D;
  return {
    id: room.id,
    kind: room.kind,
    plate: room.plate,
    x0: x0 + 1.6,
    x1: x0 + HALL_W - 1.6,
    z0: z0 + 1.6,
    z1: z0 + HALL_D - 1.6,
  };
}

function hallDoor(index: number, west: boolean): Paint {
  const room = west ? WEST[index] : EAST[index];
  const zc = index * HALL_D + HALL_D / 2;
  return {
    id: room.id,
    kind: room.kind,
    plate: room.plate,
    x0: west ? 46 : 62,
    x1: west ? 56 : 74,
    z0: zc - 5,
    z1: zc + 5,
  };
}

function paints(): Paint[] {
  const list: Paint[] = [];
  const passage = (x0: number, x1: number, z0: number, z1: number): Paint => ({
    id: "passage",
    kind: "passage",
    plate: null,
    x0,
    x1,
    z0,
    z1,
  });
  list.push(passage(52, 68, -64, 8));
  list.push(passage(110, 176, 106, 124));
  list.push(passage(150, 470, 104, 124));
  list.push(passage(246, 266, 88, 116));
  list.push(passage(316, 336, 84, 116));
  list.push(passage(246, 266, 114, 140));
  list.push(passage(388, 408, 96, 128));

  list.push({ id: "spine", kind: "spine", plate: null, x0: 51.6, x1: 66.4, z0: 1.6, z1: 7 * HALL_D - 1.6 });
  list.push({ id: "corridor", kind: "arrival", plate: null, x0: 48, x1: 64, z0: -178, z1: -100 });
  list.push({ id: "vault", kind: "arrival", plate: null, x0: 24, x1: 104, z0: -108, z1: -52 });
  list.push({ id: "entrance", kind: "prologue", plate: "ENTRANCE PORTAL", x0: 19.6, x1: 116.4, z0: -50.4, z1: -3.6 });

  for (let index = 0; index < 7; index += 1) {
    list.push(hallWalkable(index, true));
    list.push(hallDoor(index, true));
    list.push(hallWalkable(index, false));
    list.push(hallDoor(index, false));
  }

  list.push({ id: "big-data", kind: "support", plate: "BIG DATA WALL", x0: 231.6, x1: 288.4, z0: 49.6, z1: 96.4 });
  list.push({ id: "upload-north", kind: "support", plate: "UPLOAD ROOM", x0: 305.6, x1: 352.4, z0: 53.6, z1: 90.4 });
  list.push({ id: "upload-south", kind: "support", plate: "UPLOAD ROOM", x0: 237.6, x1: 284.4, z0: 129.6, z1: 166.4 });
  list.push({ id: "gift-shop", kind: "support", plate: "GIFT SHOP & CAFÉ", x0: 361.6, x1: 458.4, z0: 57.6, z1: 104.4 });

  list.push({ id: "door-red", kind: "redirect", plate: null, x0: 4, x1: 30, z0: -102, z1: -88 });
  list.push({ id: "door-purple", kind: "redirect", plate: null, x0: 4, x1: 30, z0: -86, z1: -72 });
  list.push({ id: "door-blue", kind: "redirect", plate: null, x0: 98, x1: 126, z0: -102, z1: -88 });
  list.push({ id: "door-green", kind: "redirect", plate: null, x0: 98, x1: 126, z0: -86, z1: -72 });
  return list;
}

function ensureZone(zones: Zone[], key: Map<string, number>, paint: Paint): number {
  const existing = key.get(paint.id);
  if (existing) return existing;
  const index = zones.length;
  zones.push({ id: paint.id, kind: paint.kind, plate: paint.plate });
  key.set(paint.id, index);
  return index;
}

export function buildWorld(): World {
  const originX = -20;
  const originZ = -200;
  const cols = Math.ceil((500 - originX) / CELL);
  const rows = Math.ceil((380 - originZ) / CELL);
  const zones: Zone[] = [{ id: "void", kind: "passage", plate: null }];
  const key = new Map<string, number>([["void", 0]]);
  const open = new Uint8Array(cols * rows);
  const zoneOf = new Uint16Array(cols * rows);
  const world: World = {
    cell: CELL,
    originX,
    originZ,
    cols,
    rows,
    open,
    zoneOf,
    zones,
    spawn: { x: 56, z: -150, yaw: 0 },
    vaultReturn: { x: 64, z: -96, yaw: 0 },
    holodeck: { x: 200, z: 115, r: Math.sqrt(5000 / Math.PI) },
  };

  const mark = (index: number, zoneIndex: number) => {
    if (index < 0 || index >= open.length) return;
    open[index] = 1;
    zoneOf[index] = zoneIndex;
  };

  for (const paint of paints()) {
    const zoneIndex = ensureZone(zones, key, paint);
    const ix0 = Math.max(0, Math.floor((paint.x0 - originX) / CELL));
    const ix1 = Math.min(cols - 1, Math.floor((paint.x1 - originX) / CELL));
    const iz0 = Math.max(0, Math.floor((paint.z0 - originZ) / CELL));
    const iz1 = Math.min(rows - 1, Math.floor((paint.z1 - originZ) / CELL));
    for (let iz = iz0; iz <= iz1; iz += 1) {
      for (let ix = ix0; ix <= ix1; ix += 1) {
        const cx = originX + (ix + 0.5) * CELL;
        const cz = originZ + (iz + 0.5) * CELL;
        if (cx < paint.x0 || cx >= paint.x1 || cz < paint.z0 || cz >= paint.z1) continue;
        mark(iz * cols + ix, zoneIndex);
      }
    }
  }

  const holodeckIndex = ensureZone(zones, key, {
    id: "holodeck",
    kind: "support",
    plate: "HOLODECK CHAMBER",
    x0: 0,
    x1: 0,
    z0: 0,
    z1: 0,
  });
  const { x: hx, z: hz, r } = world.holodeck;
  const ix0 = Math.max(0, Math.floor((hx - r - originX) / CELL));
  const ix1 = Math.min(cols - 1, Math.floor((hx + r - originX) / CELL));
  const iz0 = Math.max(0, Math.floor((hz - r - originZ) / CELL));
  const iz1 = Math.min(rows - 1, Math.floor((hz + r - originZ) / CELL));
  for (let iz = iz0; iz <= iz1; iz += 1) {
    for (let ix = ix0; ix <= ix1; ix += 1) {
      const cx = originX + (ix + 0.5) * CELL;
      const cz = originZ + (iz + 0.5) * CELL;
      if ((cx - hx) ** 2 + (cz - hz) ** 2 > r * r) continue;
      mark(iz * cols + ix, holodeckIndex);
    }
  }

  return world;
}

export function cellAt(world: World, x: number, z: number): number | null {
  const ix = Math.floor((x - world.originX) / world.cell);
  const iz = Math.floor((z - world.originZ) / world.cell);
  if (ix < 0 || iz < 0 || ix >= world.cols || iz >= world.rows) return null;
  return iz * world.cols + ix;
}

export function zoneAt(world: World, x: number, z: number): Zone | null {
  const index = cellAt(world, x, z);
  if (index === null || !world.open[index]) return null;
  return world.zones[world.zoneOf[index]] ?? null;
}

export function reachableZoneIds(world: World): Set<string> {
  const start = cellAt(world, world.spawn.x, world.spawn.z);
  const found = new Set<string>();
  if (start === null || !world.open[start]) return found;
  const seen = new Uint8Array(world.open.length);
  const stack = [start];
  seen[start] = 1;
  while (stack.length > 0) {
    const index = stack.pop() as number;
    const zone = world.zones[world.zoneOf[index]];
    if (!zone || zone.kind === "redirect") continue;
    found.add(zone.id);
    const ix = index % world.cols;
    const iz = Math.floor(index / world.cols);
    const next = [index + 1, index - 1, index + world.cols, index - world.cols];
    const stepX = [1, -1, 0, 0];
    for (let n = 0; n < next.length; n += 1) {
      const ni = next[n];
      if (ni < 0 || ni >= world.open.length || seen[ni] || !world.open[ni]) continue;
      const nx = ni % world.cols;
      const nz = Math.floor(ni / world.cols);
      if (Math.abs(nx - ix) + Math.abs(nz - iz) !== 1) continue;
      if (stepX[n] !== 0 && nx !== ix + stepX[n]) continue;
      seen[ni] = 1;
      stack.push(ni);
    }
  }
  return found;
}

function bounced(world: World): WalkBody {
  const back = world.vaultReturn;
  return {
    x: back.x,
    z: back.z,
    yaw: back.yaw,
    pitch: 0,
    notice: REDIRECT_NOTICE,
    zoneId: zoneAt(world, back.x, back.z)?.id ?? "vault",
  };
}

export function stepWalk(body: WalkBody, move: WalkMove, dt: number, world: World): WalkBody {
  const here = zoneAt(world, body.x, body.z);
  if (here?.kind === "redirect") return bounced(world);
  const forward = Math.max(-1, Math.min(1, move.forward));
  const strafe = Math.max(-1, Math.min(1, move.strafe));
  const dist = SPEED * Math.max(0, dt);
  const fx = Math.sin(body.yaw) * forward - Math.cos(body.yaw) * strafe;
  const fz = Math.cos(body.yaw) * forward + Math.sin(body.yaw) * strafe;
  let x = body.x + fx * dist;
  let z = body.z + fz * dist;
  if (!zoneAt(world, x, body.z)) x = body.x;
  if (!zoneAt(world, x, z)) z = body.z;
  const zone = zoneAt(world, x, z);
  if (zone?.kind === "redirect") return bounced(world);
  return {
    x,
    z,
    yaw: body.yaw,
    pitch: body.pitch,
    notice: null,
    zoneId: zone?.id ?? body.zoneId,
  };
}

export function applyLook(body: WalkBody, yawDelta: number, pitchDelta: number): WalkBody {
  const pitch = Math.max(-1.05, Math.min(1.05, body.pitch + pitchDelta));
  return { ...body, yaw: body.yaw + yawDelta, pitch };
}

/**
 * Yaw rate for Turn left, Turn right, Q, and E.
 * Facing +Z (yaw 0), screen-left is +X and screen-right is −X.
 * Positive yaw turns toward +X, so Turn left is positive and Turn right is negative.
 * Drag look is separate: a pointer move to the right already passes a negative yaw delta.
 */
export function turnYawRate(input: {
  lookLeft: number;
  lookRight: number;
  keyQ: boolean;
  keyE: boolean;
}): number {
  const left = input.lookLeft + (input.keyQ ? 1 : 0);
  const right = input.lookRight + (input.keyE ? 1 : 0);
  return (left - right) * 1.7;
}

export function spawnBody(world: World): WalkBody {
  return {
    x: world.spawn.x,
    z: world.spawn.z,
    yaw: world.spawn.yaw,
    pitch: 0,
    notice: null,
    zoneId: zoneAt(world, world.spawn.x, world.spawn.z)?.id ?? "corridor",
  };
}

export function presentZone(id: string): { title: string; detail: string; plate: string | null; page: number | null } {
  const relay = LA_MENARA_RELAYS.find((row) => row.id === id);
  if (relay) {
    return {
      title: walkLabel(relay),
      detail: "Recorded hall. The line below is the issued plate, unamended.",
      plate: PLAN_AREAS.find((room) => room.id === id)?.plate ?? null,
      page: relay.page,
    };
  }
  if (id === "closing-torus") {
    return {
      title: walkLabel(LA_MENARA_TORUS),
      detail: "Closing chapter. It connects halls 1 to 12. It is not a thirteenth hall. The planet remains the zero.",
      plate: "FRACTAL CONNECTOR",
      page: LA_MENARA_TORUS.page,
    };
  }
  if (id === "entrance") {
    return {
      title: prologueLabel(),
      detail: "The planet remains the zero.",
      plate: "ENTRANCE PORTAL",
      page: LA_MENARA_PROLOGUE.page,
    };
  }
  if (id === "corridor" || id === "vault") {
    return {
      title: "FILM-0201 · Video 2 — Dungeon Crawl",
      detail: "The way in. Ages 10–12. 24 seconds. Fire is the first hall, on the west side of the spine.",
      plate: null,
      page: null,
    };
  }
  if (id.startsWith("door-")) {
    return {
      title: "FILM-0201 · Video 2 — Dungeon Crawl",
      detail: REDIRECT_NOTICE,
      plate: null,
      page: null,
    };
  }
  if (id === "spine" || id === "passage") {
    return {
      title: "The twelve halls, connected",
      detail: "This way joins the halls. The Fractal Connector is that connection, not a thirteenth hall. The planet remains the zero.",
      plate: null,
      page: LA_MENARA_TORUS.page,
    };
  }
  const plate = PLAN_AREAS.find((room) => room.id === id)?.plate ?? null;
  if (plate) {
    return {
      title: `Issued plate: ${plate}`,
      detail: "This room is on the plan. The twelve halls are back along the spine. Nothing is taken away.",
      plate,
      page: null,
    };
  }
  return {
    title: "On the floor",
    detail: "The twelve halls open from the spine. Nothing is taken away.",
    plate: null,
    page: null,
  };
}

function floorColor(id: string): string {
  return FLOOR_TINT[id] ?? "#3a3228";
}

export function planSolids(world: World): Solid[] {
  const solids: Solid[] = [];
  const used = new Uint8Array(world.open.length);
  for (let iz = 0; iz < world.rows; iz += 1) {
    for (let ix = 0; ix < world.cols; ix += 1) {
      const index = iz * world.cols + ix;
      if (!world.open[index] || used[index]) continue;
      const zoneIndex = world.zoneOf[index];
      let x1 = ix + 1;
      while (
        x1 < world.cols &&
        world.open[iz * world.cols + x1] &&
        world.zoneOf[iz * world.cols + x1] === zoneIndex &&
        !used[iz * world.cols + x1]
      ) {
        x1 += 1;
      }
      let z1 = iz + 1;
      let blocked = false;
      while (z1 < world.rows && !blocked) {
        for (let x = ix; x < x1; x += 1) {
          const cursor = z1 * world.cols + x;
          if (!world.open[cursor] || world.zoneOf[cursor] !== zoneIndex || used[cursor]) {
            blocked = true;
            break;
          }
        }
        if (!blocked) z1 += 1;
      }
      for (let z = iz; z < z1; z += 1) {
        for (let x = ix; x < x1; x += 1) used[z * world.cols + x] = 1;
      }
      const id = world.zones[zoneIndex]?.id ?? "floor";
      const minX = world.originX + ix * world.cell;
      const maxX = world.originX + x1 * world.cell;
      const minZ = world.originZ + iz * world.cell;
      const maxZ = world.originZ + z1 * world.cell;
      solids.push({ name: `room-${id}`, min: [minX, 0, minZ], max: [maxX, 0.4, maxZ], color: floorColor(id) });
      solids.push({ name: `ceiling-${id}`, min: [minX, 12.55, minZ], max: [maxX, 13.15, maxZ], color: "#4a4036" });
    }
  }

  const pushWall = (x0: number, x1: number, z0: number, z1: number) => {
    if (x1 - x0 < 0.2 && z1 - z0 < 0.2) return;
    solids.push({ name: "wall", min: [x0, 0, z0], max: [x1, 12.5, z1], color: "#b7a28a" });
  };

  for (let ix = 0; ix <= world.cols; ix += 1) {
    let start: number | null = null;
    const flush = (end: number) => {
      if (start === null) return;
      const x = world.originX + ix * world.cell;
      pushWall(x - 0.45, x + 0.45, world.originZ + start * world.cell, world.originZ + end * world.cell);
      start = null;
    };
    for (let iz = 0; iz <= world.rows; iz += 1) {
      const left = ix > 0 && iz < world.rows ? world.open[iz * world.cols + (ix - 1)] : 0;
      const right = ix < world.cols && iz < world.rows ? world.open[iz * world.cols + ix] : 0;
      if (left !== right && iz < world.rows) {
        if (start === null) start = iz;
      } else if (start !== null) flush(iz);
    }
  }

  for (let iz = 0; iz <= world.rows; iz += 1) {
    let start: number | null = null;
    const flush = (end: number) => {
      if (start === null) return;
      const z = world.originZ + iz * world.cell;
      pushWall(world.originX + start * world.cell, world.originX + end * world.cell, z - 0.45, z + 0.45);
      start = null;
    };
    for (let ix = 0; ix <= world.cols; ix += 1) {
      const south = iz > 0 && ix < world.cols ? world.open[(iz - 1) * world.cols + ix] : 0;
      const north = iz < world.rows && ix < world.cols ? world.open[iz * world.cols + ix] : 0;
      if (south !== north && ix < world.cols) {
        if (start === null) start = ix;
      } else if (start !== null) flush(ix);
    }
  }

  return solids;
}

export function zoneBounds(world: World, id: string): { x0: number; x1: number; z0: number; z1: number } | null {
  let x0 = Infinity;
  let x1 = -Infinity;
  let z0 = Infinity;
  let z1 = -Infinity;
  let any = false;
  for (let index = 0; index < world.open.length; index += 1) {
    if (!world.open[index]) continue;
    if (world.zones[world.zoneOf[index]]?.id !== id) continue;
    const ix = index % world.cols;
    const iz = Math.floor(index / world.cols);
    const cx = world.originX + (ix + 0.5) * world.cell;
    const cz = world.originZ + (iz + 0.5) * world.cell;
    x0 = Math.min(x0, cx);
    x1 = Math.max(x1, cx);
    z0 = Math.min(z0, cz);
    z1 = Math.max(z1, cz);
    any = true;
  }
  if (!any) return null;
  return { x0, x1, z0, z1 };
}
