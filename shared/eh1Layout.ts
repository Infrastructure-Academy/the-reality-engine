/**
 * Walkable plan for EH1 halls 1 and 2.
 * Fire is a cave. A passage on the east side joins it to the Tree hall.
 * Distances are metres. The camera sits at eye height.
 */

export const EYE_HEIGHT = 1.62;

export const FIRE = { x: 0, z: 0, walkRadius: 7.2, pitRadius: 2.48 };
export const PASSAGE = { x0: 6.05, x1: 12.2, z0: -1.32, z1: 1.32 };
export const TREE_ROOM = { x0: 12.2, x1: 27.6, z0: -6.55, z1: 6.55 };
export const TREE = { x: 19.6, z: 0, trunk: 1.12 };

export type HallId = "fire" | "tree";

export type Eh1Body = {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
  hall: HallId;
};

export type Bed = { x: number; z: number; w: number; d: number };
export type Specimen = { x: number; z: number; kind: "bark" | "seed" };
export type Figure = { x: number; z: number; yaw: number; hall: HallId; variant: number };

export function yawToward(x: number, z: number, tx: number, tz: number): number {
  return Math.atan2(-(tx - x), -(tz - z));
}

export const FIRE_SPAWN: Eh1Body = {
  x: -0.45,
  z: 6.15,
  yaw: -0.16,
  pitch: -0.03,
  hall: "fire",
};

export const TREE_SPAWN: Eh1Body = {
  x: 13.55,
  z: 1.85,
  yaw: yawToward(13.55, 1.85, TREE.x, TREE.z),
  pitch: -0.08,
  hall: "tree",
};

export const BEDS: Bed[] = [
  { x: 16.3, z: -3.55, w: 2.6, d: 1.45 },
  { x: 16.5, z: 3.15, w: 2.5, d: 1.4 },
  { x: 22.4, z: -4.6, w: 3.0, d: 1.55 },
  { x: 23.0, z: 4.35, w: 2.8, d: 1.45 },
  { x: 25.4, z: -1.8, w: 2.2, d: 1.35 },
];

export const SPECIMENS: Specimen[] = [
  { x: 15.05, z: -1.15, kind: "bark" },
  { x: 14.85, z: -0.55, kind: "seed" },
  { x: 22.2, z: 1.85, kind: "bark" },
  { x: 24.2, z: -2.55, kind: "seed" },
];

function fireFigure(ang: number, r: number, variant: number): Figure {
  const x = FIRE.x + Math.cos(ang) * r;
  const z = FIRE.z + Math.sin(ang) * r;
  return { x, z, yaw: yawToward(x, z, FIRE.x, FIRE.z), hall: "fire", variant };
}

export const FIGURES: Figure[] = [
  fireFigure(1.18, 5.2, 8),
  fireFigure(2.12, 5.28, 9),
  fireFigure(2.55, 3.95, 1),
  fireFigure(3.15, 4.15, 2),
  fireFigure(3.7, 3.85, 3),
  fireFigure(4.25, 4.2, 4),
  fireFigure(4.85, 3.9, 5),
  fireFigure(5.45, 4.15, 6),
  fireFigure(0.72, 4.35, 7),
  { x: 15.8, z: -1.15, yaw: yawToward(15.8, -1.15, TREE.x, TREE.z), hall: "tree", variant: 2 },
  { x: 21.2, z: 3.35, yaw: yawToward(21.2, 3.35, TREE.x, TREE.z), hall: "tree", variant: 4 },
  { x: 23.8, z: -1.85, yaw: yawToward(23.8, -1.85, TREE.x, TREE.z), hall: "tree", variant: 6 },
];

const FIGURE_RADIUS = 0.34;
const SPECIMEN_HALF = { x: 0.48, z: 0.42 };

export function hallAt(x: number, z: number): HallId {
  return x >= TREE_ROOM.x0 - 0.02 ? "tree" : "fire";
}

export function insideEh1(x: number, z: number): boolean {
  const dx = x - FIRE.x;
  const dz = z - FIRE.z;
  if (dx * dx + dz * dz <= FIRE.walkRadius * FIRE.walkRadius) return true;
  if (x >= PASSAGE.x0 && x <= PASSAGE.x1 && z >= PASSAGE.z0 && z <= PASSAGE.z1) return true;
  if (x >= TREE_ROOM.x0 && x <= TREE_ROOM.x1 && z >= TREE_ROOM.z0 && z <= TREE_ROOM.z1) return true;
  return false;
}

export function blockedEh1(x: number, z: number): boolean {
  if (!insideEh1(x, z)) return true;
  const pdx = x - FIRE.x;
  const pdz = z - FIRE.z;
  if (pdx * pdx + pdz * pdz < FIRE.pitRadius * FIRE.pitRadius) return true;
  const tdx = x - TREE.x;
  const tdz = z - TREE.z;
  if (tdx * tdx + tdz * tdz < TREE.trunk * TREE.trunk) return true;
  for (const figure of FIGURES) {
    const fx = x - figure.x;
    const fz = z - figure.z;
    if (fx * fx + fz * fz < FIGURE_RADIUS * FIGURE_RADIUS) return true;
  }
  for (const box of SPECIMENS) {
    if (Math.abs(x - box.x) < SPECIMEN_HALF.x && Math.abs(z - box.z) < SPECIMEN_HALF.z) return true;
  }
  for (const bed of BEDS) {
    if (Math.abs(x - bed.x) < bed.w / 2 + 0.22 && Math.abs(z - bed.z) < bed.d / 2 + 0.22) return true;
  }
  return false;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** One walking step. Yaw 0 looks along -Z. Negative yaw turns to the right. */
export function stepEh1(
  body: Eh1Body,
  move: { forward: number; strafe: number },
  dt: number,
  yawDelta = 0,
  pitchDelta = 0,
): Eh1Body {
  const yaw = body.yaw + yawDelta;
  const pitch = clamp(body.pitch + pitchDelta, -0.85, 0.6);
  const step = Math.min(Math.max(dt, 0), 0.05);
  const forward = clamp(move.forward, -1, 1);
  const strafe = clamp(move.strafe, -1, 1);
  const speed = 2.45 * step;
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  const rx = Math.cos(yaw);
  const rz = -Math.sin(yaw);
  let x = body.x + (fx * forward + rx * strafe) * speed;
  let z = body.z;
  if (blockedEh1(x, z)) x = body.x;
  z = body.z + (fz * forward + rz * strafe) * speed;
  if (blockedEh1(x, z)) z = body.z;
  return { x, z, yaw, pitch, hall: hallAt(x, z) };
}

export function spawnFor(hall: HallId): Eh1Body {
  const spawn = hall === "tree" ? TREE_SPAWN : FIRE_SPAWN;
  return { ...spawn };
}
