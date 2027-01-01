/**
 * Walkable plan for the EH3 horseshoe.
 *
 * Shared programme from the 16 December 2026 plates: Block A arrival rooms
 * 13, 14, 15 and 17 with the concourse return loop; Block B halls 1–12
 * around CR-01; the planetary core; hub-and-spoke lines; the presenter
 * podium; the standing gap; and the DPM control gate. There is no room 16.
 *
 * The two sheets both numbered A-101 disagree on pillar geometry, pillar
 * labels and dimension strings. Neither sheet is treated as governing, and
 * no third pillar arrangement is drawn. Hub-and-spoke lines run from the
 * planetary core toward halls 1–12 and stop inside the court. Foot-inch
 * strings from those sheets are not used; these metres are a playable
 * reading of the shared order only.
 *
 * Rotunda columns below are the domed-court colonnade from the 16 December
 * interior. They are not those A-101 pillar markers, and they do not settle
 * the pillar conflict.
 */

export type Point = { x: number; z: number };

export type EH3WalkState =
  | "EXT_01"
  | "UPLOAD_01"
  | "DPM_GATE"
  | "PODIUM"
  | "PLANETARY_CORE"
  | "ZERO_COURT"
  | "AISLE"
  | "HALL_01"
  | "HALL_02"
  | "HALL_03"
  | "HALL_04"
  | "HALL_05"
  | "HALL_06"
  | "HALL_07"
  | "HALL_08"
  | "HALL_09"
  | "HALL_10"
  | "HALL_11"
  | "HALL_12"
  | "FIELD_01"
  | "CAFE_01"
  | "CONCOURSE"
  | "EGRESS";

export type EH3TeleportState = Exclude<EH3WalkState, "AISLE" | "EGRESS">;

export type HallDef = {
  index: number;
  id: string;
  name: string;
  state: EH3TeleportState;
  phi: number;
};

const SPAN = Math.PI / 12;

export const PLAYER_RADIUS = 0.22;

export const RADII = {
  coreBlock: 1.2,
  courtOuter: 8.35,
  aisleInner: 9.25,
  aisleOuter: 13.2,
  hallInner: 14.15,
  hallOuter: 19.85,
  porchOuter: 22.05,
  courtDoor: 0.15,
  hallDoor: 0.095,
  egressDoor: 0.05,
  spokeInner: 1.9,
  spokeOuter: 7.15,
} as const;

const HALL_NAMES = [
  "Fire",
  "Tree",
  "River",
  "Horse",
  "Roads",
  "Ships",
  "Loom",
  "Rail",
  "Engine",
  "AAA Triad",
  "Orbit",
  "Human Nodes",
] as const;

export const HALLS: readonly HallDef[] = HALL_NAMES.map((name, index) => {
  const phi = -Math.PI / 2 + (index + 0.5) * SPAN;
  const id = String(index + 1).padStart(2, "0");
  return {
    index: index + 1,
    id,
    name,
    state: `HALL_${id}` as EH3TeleportState,
    phi,
  };
});

type Rect = { x0: number; x1: number; z0: number; z1: number };

export const ROOMS: Record<"ext" | "upload" | "field" | "cafe", Rect> = {
  ext: { x0: -20.75, x1: -10.95, z0: 2.15, z1: 8.05 },
  upload: { x0: -10.05, x1: -2.78, z0: 2.15, z1: 8.05 },
  field: { x0: 2.78, x1: 10.05, z0: 2.15, z1: 8.05 },
  cafe: { x0: 10.95, x1: 20.75, z0: 2.15, z1: 8.05 },
};

export const GATE: Rect = { x0: -1.9, x1: 1.9, z0: -0.45, z1: 11.2 };
export const CONCOURSE: Rect = { x0: -20.7, x1: 20.7, z0: 8.75, z1: 11.15 };
export const PODIUM: Rect = { x0: -0.5, x1: 0.5, z0: 0.38, z1: 1.28 };

/** Door and porch openings that bridge walls. Order is not spatial authority. */
export const OPENINGS: readonly Rect[] = [
  { x0: -11.35, x1: -9.7, z0: 5.15, z1: 7.45 },
  { x0: -3.15, x1: -1.55, z0: 2.22, z1: 8.0 },
  { x0: 1.55, x1: 3.15, z0: 4.7, z1: 7.2 },
  { x0: 9.7, x1: 11.35, z0: 5.15, z1: 7.45 },
  { x0: -18.2, x1: -13.6, z0: 7.75, z1: 9.05 },
  { x0: -8.4, x1: -4.4, z0: 7.75, z1: 9.05 },
  { x0: 4.4, x1: 8.4, z0: 7.75, z1: 9.05 },
  { x0: 13.4, x1: 18.2, z0: 7.75, z1: 9.05 },
  { x0: -22.45, x1: -20.55, z0: 9.15, z1: 10.75 },
  { x0: 20.55, x1: 22.45, z0: 9.15, z1: 10.75 },
];

export function arcPoint(phi: number, radius: number): Point {
  return { x: Math.sin(phi) * radius, z: -Math.cos(phi) * radius };
}

/** Shaft clearance for the domed-court colonnade. Not an A-101 pillar size. */
export const ROTUNDA_COLUMN_RADIUS = 0.32;

/**
 * Even ring of columns inside the court, from the west diameter to the east.
 * This is the rotunda interior. It is not a reading of either A-101 pillar sheet.
 */
export const ROTUNDA_COLUMNS: readonly Point[] = Array.from({ length: 13 }, (_, index) =>
  arcPoint(-Math.PI / 2 + index * SPAN, 7.05),
);

function hitsRotundaColumn(x: number, z: number): boolean {
  return ROTUNDA_COLUMNS.some((column) => Math.hypot(x - column.x, z - column.z) < ROTUNDA_COLUMN_RADIUS);
}

export function polar(x: number, z: number): { r: number; phi: number } {
  return { r: Math.hypot(x, -z), phi: Math.atan2(x, -z) };
}

function inRect(x: number, z: number, rect: Rect): boolean {
  return x >= rect.x0 && x <= rect.x1 && z >= rect.z0 && z <= rect.z1;
}

function facingHall(phi: number, half: number): number | null {
  for (const hall of HALLS) {
    if (Math.abs(phi - hall.phi) <= half) return hall.index;
  }
  return null;
}

function inRadialWall(phi: number, r: number): boolean {
  if (r < RADII.hallInner || r > RADII.hallOuter) return false;
  const fromWest = phi + Math.PI / 2;
  const nearest = Math.round(fromWest / SPAN);
  if (nearest <= 0 || nearest >= 12) return false;
  const boundary = -Math.PI / 2 + nearest * SPAN;
  return Math.abs(phi - boundary) < 0.18 / Math.max(r, 1);
}

export function isWalkable(x: number, z: number): boolean {
  if (inRect(x, z, PODIUM)) return false;
  if (Math.hypot(x, z) < RADII.coreBlock) return false;
  if (hitsRotundaColumn(x, z)) return false;
  if (OPENINGS.some((rect) => inRect(x, z, rect))) return true;
  if (Object.values(ROOMS).some((rect) => inRect(x, z, rect))) return true;
  if (inRect(x, z, GATE)) return true;
  if (inRect(x, z, CONCOURSE)) return true;

  const { r, phi } = polar(x, z);
  if (phi < -Math.PI / 2 - 0.02 || phi > Math.PI / 2 + 0.02) return false;

  if (r <= RADII.courtOuter && r >= RADII.coreBlock && Math.abs(phi) <= Math.PI / 2 - 0.02) return true;
  if (r > RADII.courtOuter && r < RADII.aisleInner && facingHall(phi, RADII.courtDoor) !== null) return true;
  if (r >= RADII.aisleInner && r <= RADII.aisleOuter && Math.abs(phi) <= Math.PI / 2 - 0.04) return true;
  if (r > RADII.aisleOuter && r < RADII.hallInner && facingHall(phi, RADII.hallDoor) !== null) return true;
  if (
    r >= RADII.hallInner &&
    r <= RADII.hallOuter &&
    Math.abs(phi) <= Math.PI / 2 - 0.03 &&
    !inRadialWall(phi, r)
  ) {
    return true;
  }
  if (r > RADII.hallOuter && r <= RADII.porchOuter && facingHall(phi, RADII.egressDoor) !== null) return true;
  return false;
}

export function canStand(x: number, z: number, radius = PLAYER_RADIUS): boolean {
  return [
    [0, 0],
    [radius, 0],
    [-radius, 0],
    [0, radius],
    [0, -radius],
  ].every(([dx, dz]) => isWalkable(x + dx, z + dz));
}

export function zoneAt(x: number, z: number): EH3WalkState {
  const { r, phi } = polar(x, z);
  if (r > RADII.hallOuter && r <= RADII.porchOuter && facingHall(phi, RADII.egressDoor) !== null) return "EGRESS";
  if (OPENINGS.slice(8).some((rect) => inRect(x, z, rect))) return "EGRESS";

  if (r >= RADII.hallInner && r <= RADII.hallOuter && Math.abs(phi) <= Math.PI / 2) {
    const hall = HALLS.find((item) => Math.abs(phi - item.phi) <= SPAN / 2);
    if (hall) return hall.state;
  }
  if (r > RADII.aisleOuter && r < RADII.hallInner && facingHall(phi, RADII.hallDoor) !== null) {
    const hall = HALLS.find((item) => Math.abs(item.phi - phi) <= RADII.hallDoor);
    if (hall) return hall.state;
  }
  if (r >= RADII.aisleInner && r <= RADII.aisleOuter && Math.abs(phi) <= Math.PI / 2) return "AISLE";
  if (r > RADII.courtOuter && r < RADII.aisleInner && facingHall(phi, RADII.courtDoor) !== null) return "AISLE";

  if (Math.hypot(x, z - 0.82) < 1.9 && x <= 0.15 && z < 1.85 && z > 0.15) return "PODIUM";
  if (r < 3.35 && r >= RADII.coreBlock && Math.abs(phi) < Math.PI / 2) return "PLANETARY_CORE";
  if (r <= RADII.courtOuter && Math.abs(phi) <= Math.PI / 2) return "ZERO_COURT";

  if (inRect(x, z, ROOMS.ext)) return "EXT_01";
  if (inRect(x, z, ROOMS.upload)) {
    // South-east of Upload-01, looking through the DPM control gate toward the court.
    if (x >= -9.35 && z >= 5.7) return "DPM_GATE";
    return "UPLOAD_01";
  }
  if (inRect(x, z, ROOMS.field)) return "FIELD_01";
  if (inRect(x, z, ROOMS.cafe)) return "CAFE_01";
  if (inRect(x, z, CONCOURSE)) return "CONCOURSE";
  if (z >= 7.75 && z < CONCOURSE.z0) {
    if (x <= -10.5) return "EXT_01";
    if (x < -2) return "UPLOAD_01";
    if (x >= 10.5) return "CAFE_01";
    if (x > 2) return "FIELD_01";
  }
  if (inRect(x, z, GATE) || (Math.abs(x) <= 2.1 && z > -0.5 && z < 2.2)) return z < 7.15 ? "ZERO_COURT" : "DPM_GATE";
  if (z >= CONCOURSE.z0) return "CONCOURSE";
  return "ZERO_COURT";
}

export function locationLabel(state: EH3WalkState): string {
  switch (state) {
    case "EXT_01":
      return "13 EXT-01 Arrival";
    case "UPLOAD_01":
      return "14 UPLOAD-01 Orientation";
    case "DPM_GATE":
      return "DPM control gate";
    case "PODIUM":
      return "Presenter podium";
    case "PLANETARY_CORE":
      return "Planetary core";
    case "ZERO_COURT":
      return "CR-01 Zero Court";
    case "AISLE":
      return "Visitor aisle";
    case "FIELD_01":
      return "15 FIELD-01 Shared Matrix";
    case "CAFE_01":
      return "17 CAFE-01 Completion";
    case "CONCOURSE":
      return "Block A concourse";
    case "EGRESS":
      return "Egress";
    default: {
      const hall = HALLS.find((item) => item.state === state);
      return hall ? `Hall ${hall.index} · ${hall.name}` : "EH3";
    }
  }
}

export function locationHint(state: EH3WalkState): string {
  switch (state) {
    case "EXT_01":
      return "13 EXT-01 Arrival. Orientation is the next room.";
    case "UPLOAD_01":
      return "14 UPLOAD-01 Orientation. Map, purpose and route.";
    case "DPM_GATE":
      return "DPM control gate. The zero court is ahead.";
    case "PODIUM":
      return "Presenter podium, and the gap for a person to stand.";
    case "PLANETARY_CORE":
      return "Planetary core, central hub. Spoke lines run toward the twelve halls.";
    case "ZERO_COURT":
      return "CR-01 Planetary Engine / Zero Court.";
    case "AISLE":
      return "Curved visitor aisle. Halls 1 to 12 continue in order.";
    case "FIELD_01":
      return "15 FIELD-01 Shared Matrix.";
    case "CAFE_01":
      return "17 CAFE-01 Completion.";
    case "CONCOURSE":
      return "Block A concourse. Wayfinding and the accessible return loop.";
    case "EGRESS":
      return "Egress. The concourse is the accessible return.";
    default: {
      const hall = HALLS.find((item) => item.state === state);
      if (!hall) return "EH3 horseshoe.";
      if (hall.index === 12) return "Hall 12 · Human Nodes. The concourse returns to the field and completion.";
      return `Hall ${hall.index} · ${hall.name}. The horseshoe continues in order.`;
    }
  }
}

export type Destination = Point & { yaw: number; state: EH3TeleportState };

export const DESTINATIONS: Record<EH3TeleportState, Destination> = {
  EXT_01: { state: "EXT_01", x: -15.8, z: 6.3, yaw: 0 },
  UPLOAD_01: { state: "UPLOAD_01", x: -6.85, z: 3.95, yaw: 0.15 },
  // Inside Upload-01, looking across the orientation hall through the DPM control gate toward the globe.
  DPM_GATE: { state: "DPM_GATE", x: -6.55, z: 7.48, yaw: -0.3 },
  PODIUM: { state: "PODIUM", x: -1.5, z: 1.62, yaw: 0 },
  PLANETARY_CORE: { state: "PLANETARY_CORE", x: 2.15, z: -2.15, yaw: Math.atan2(-2.15, 2.15) },
  // South approach, looking north across the court floor, well, globe, colonnade and dome.
  ZERO_COURT: { state: "ZERO_COURT", x: 0.02, z: 3.48, yaw: 0.0 },
  HALL_01: destinationForHall(0),
  HALL_02: destinationForHall(1),
  HALL_03: destinationForHall(2),
  HALL_04: destinationForHall(3),
  HALL_05: destinationForHall(4),
  HALL_06: destinationForHall(5),
  HALL_07: destinationForHall(6),
  HALL_08: destinationForHall(7),
  HALL_09: destinationForHall(8),
  HALL_10: destinationForHall(9),
  HALL_11: destinationForHall(10),
  HALL_12: destinationForHall(11),
  FIELD_01: { state: "FIELD_01", x: 6.4, z: 6.3, yaw: 0 },
  CAFE_01: { state: "CAFE_01", x: 15.8, z: 6.3, yaw: -Math.PI / 2 },
  CONCOURSE: { state: "CONCOURSE", x: 0, z: 10, yaw: Math.PI / 2 },
};

function destinationForHall(index: number): Destination {
  const hall = HALLS[index];
  const point = arcPoint(hall.phi, index === 0 ? 14.88 : 16.7);
  // Camera yaw is not the walk vector. Hall 01 looks out across the fire pit.
  const yaw = index === 0 ? -hall.phi : hall.phi;
  return { state: hall.state, x: point.x, z: point.z, yaw };
}

export const SPOKES: readonly { hall: number; inner: Point; outer: Point }[] = HALLS.map((hall) => ({
  hall: hall.index,
  inner: arcPoint(hall.phi, RADII.spokeInner),
  outer: arcPoint(hall.phi, RADII.spokeOuter),
}));

export function guidedRoute(): Point[] {
  const points: Point[] = [
    { x: -15.8, z: 6.3 },
    { x: -6.4, z: 6.3 },
    { x: 1.55, z: 6.3 },
    { x: 1.55, z: 2.3 },
    { x: 1.55, z: 1.62 },
    { x: -1.5, z: 1.62 },
    { x: -1.5, z: 0.9 },
    { x: -1.55, z: -1.8 },
    { x: -2.6, z: -2.2 },
    { x: 0.4, z: -3.3 },
  ];
  for (const hall of HALLS) {
    points.push(
      arcPoint(hall.phi, 6.5),
      arcPoint(hall.phi, 11.2),
      arcPoint(hall.phi, 16.7),
      arcPoint(hall.phi, 11.2),
      arcPoint(hall.phi, 6.5),
    );
  }
  points.push(
    { x: 1.55, z: -1.3 },
    { x: 1.55, z: 2.3 },
    { x: 1.55, z: 6.3 },
    { x: 0, z: 10 },
    { x: -16.2, z: 10 },
    { x: 16.2, z: 10 },
    { x: 6.4, z: 10 },
    { x: 6.4, z: 8.45 },
    { x: 6.4, z: 6.3 },
    { x: 15.8, z: 6.3 },
  );
  return points;
}

export function segmentClear(from: Point, to: Point, step = 0.25): boolean {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const length = Math.hypot(dx, dz);
  const count = Math.max(1, Math.ceil(length / step));
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    if (!canStand(from.x + dx * t, from.z + dz * t)) return false;
  }
  return true;
}

export function mapProject(x: number, z: number): { left: string; top: string } {
  const left = ((x + 24) / 48) * 100;
  const top = ((z + 23) / 40) * 100;
  return { left: `${left}%`, top: `${top}%` };
}

export const TELEPORT_ORDER: readonly EH3TeleportState[] = [
  "EXT_01",
  "UPLOAD_01",
  "DPM_GATE",
  "PODIUM",
  "PLANETARY_CORE",
  "ZERO_COURT",
  ...HALLS.map((hall) => hall.state),
  "FIELD_01",
  "CAFE_01",
  "CONCOURSE",
];
