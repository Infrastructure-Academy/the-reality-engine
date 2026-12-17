import * as THREE from "three";
import {
  CONCOURSE,
  GATE,
  HALLS,
  OPENINGS,
  PODIUM,
  RADII,
  ROOMS,
  ROTUNDA_COLUMNS,
  SPOKES,
  arcPoint,
} from "./horseshoePlan";

const SPAN = Math.PI / 12;

const ACCENTS = [
  0xff6a1a, 0x3d8f55, 0x3aa0c8, 0xc4a574, 0xd7d2c4, 0x8eb4c9,
  0xc98452, 0xb9c0c6, 0xe0a24a, 0x7d8cff, 0x9ad7ff, 0xf0d7b0,
];

const DOME_RADIUS = 7.7;
const DOME_SQUASH = 0.46;
const DOME_SPRING = 3.55;

export type HorseshoeRig = {
  update: (time: number) => void;
};

function sectorShape(inner: number, outer: number, phi0: number, phi1: number, steps = 10) {
  const shape = new THREE.Shape();
  const at = (radius: number, phi: number) => new THREE.Vector2(Math.sin(phi) * radius, Math.cos(phi) * radius);
  const outerStart = at(outer, phi0);
  shape.moveTo(outerStart.x, outerStart.y);
  for (let i = 1; i <= steps; i++) {
    const phi = phi0 + ((phi1 - phi0) * i) / steps;
    const point = at(outer, phi);
    shape.lineTo(point.x, point.y);
  }
  for (let i = steps; i >= 0; i--) {
    const phi = phi0 + ((phi1 - phi0) * i) / steps;
    const point = at(inner, phi);
    shape.lineTo(point.x, point.y);
  }
  shape.closePath();
  return shape;
}

function layFlat(shape: THREE.Shape, y: number, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.receiveShadow = true;
  return mesh;
}

function fitLine(ctx: CanvasRenderingContext2D, line: string, maxWidth: number, size: number, weight: string) {
  let next = size;
  ctx.font = `${weight} ${next}px Georgia, 'Times New Roman', serif`;
  while (next > 18 && ctx.measureText(line).width > maxWidth) {
    next -= 2;
    ctx.font = `${weight} ${next}px Georgia, 'Times New Roman', serif`;
  }
}

function plaque(lines: string[], width = 2.6) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.Mesh(new THREE.PlaneGeometry(width, width * 0.35));
  ctx.fillStyle = "rgba(8, 12, 18, 0.92)";
  ctx.fillRect(0, 0, 1024, 360);
  ctx.strokeStyle = "#e4c56a";
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 988, 324);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, index) => {
    const size = index === 0 ? 58 : 36;
    fitLine(ctx, line, 940, size, index === 0 ? "600" : "500");
    ctx.fillStyle = index === 0 ? "#f6e7b4" : "#d7ece8";
    const y = lines.length === 1 ? 180 : 128 + index * 100;
    ctx.fillText(line, 512, y);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width * (360 / 1024)),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true }),
  );
  return mesh;
}

function floorWords(line: string, width: number, depth: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth));
  if (!ctx) return mesh;
  ctx.clearRect(0, 0, 2048, 256);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f0d48a";
  fitLine(ctx, line, 1960, 92, "600");
  ctx.fillText(line, 1024, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  mesh.material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  return mesh;
}

/** Lay canvas-up along the visitor's look direction so the line reads upright. */
function placeFloorText(mesh: THREE.Object3D, x: number, z: number, facingYaw: number) {
  const ahead = new THREE.Vector3(Math.sin(facingYaw), 0, -Math.cos(facingYaw));
  const normal = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(ahead, normal).normalize();
  mesh.position.set(x, 0.045, z);
  mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, ahead, normal));
}

function earthTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const ocean = ctx.createLinearGradient(0, 0, 0, 256);
  ocean.addColorStop(0, "#24180e");
  ocean.addColorStop(0.5, "#4a3014");
  ocean.addColorStop(1, "#1a100a");
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "#f0d48a";
  const blob = (x: number, y: number, rx: number, ry: number, rot: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  blob(118, 108, 28, 52, 0.35);
  blob(146, 168, 18, 28, 0.15);
  blob(248, 96, 78, 34, -0.25);
  blob(292, 148, 30, 42, 0.2);
  blob(390, 168, 26, 16, 0.15);
  ctx.strokeStyle = "rgba(90, 50, 10, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(512, 128);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function screenTexture(title: string, caption: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 432;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  ctx.fillStyle = "#071422";
  ctx.fillRect(0, 0, 768, 432);
  ctx.strokeStyle = "#e1c76d";
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 736, 400);
  ctx.fillStyle = "#f6e7b4";
  ctx.font = "600 42px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "left";
  ctx.fillText(title, 48, 78);
  ctx.strokeStyle = "#e1c76d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(250, 250, 110, Math.PI, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const phi = Math.PI + ((i + 0.5) * Math.PI) / 12;
    ctx.beginPath();
    ctx.moveTo(250 + Math.cos(phi) * 70, 250 + Math.sin(phi) * 70);
    ctx.lineTo(250 + Math.cos(phi) * 110, 250 + Math.sin(phi) * 110);
    ctx.stroke();
  }
  ctx.fillStyle = "#9ad7ff";
  ctx.beginPath();
  ctx.arc(250, 250, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d7ece8";
  ctx.font = "24px 'Courier New', monospace";
  ctx.fillText(caption, 400, 250);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addArcWall(
  scene: THREE.Scene,
  radius: number,
  phi0: number,
  phi1: number,
  height: number,
  thickness: number,
  material: THREE.Material,
  gaps: { phi: number; half: number }[] = [],
) {
  const steps = Math.max(2, Math.ceil(Math.abs(phi1 - phi0) * radius / 1.35));
  for (let i = 0; i < steps; i++) {
    const a0 = phi0 + ((phi1 - phi0) * i) / steps;
    const a1 = phi0 + ((phi1 - phi0) * (i + 1)) / steps;
    const mid = (a0 + a1) / 2;
    if (gaps.some((gap) => Math.abs(mid - gap.phi) < gap.half)) continue;
    const length = radius * Math.abs(a1 - a0) + 0.06;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(length, height, thickness), material);
    const point = arcPoint(mid, radius);
    mesh.position.set(point.x, height / 2, point.z);
    mesh.rotation.y = Math.PI - mid;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
}

function addRadialWall(
  scene: THREE.Scene,
  phi: number,
  r0: number,
  r1: number,
  height: number,
  material: THREE.Material,
) {
  const length = Math.abs(r1 - r0);
  const mid = (r0 + r1) / 2;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, height, length), material);
  const point = arcPoint(phi, mid);
  mesh.position.set(point.x, height / 2, point.z);
  mesh.rotation.y = Math.PI - phi;
  mesh.castShadow = true;
  scene.add(mesh);
}

function addBox(
  scene: THREE.Scene,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  height: number,
  material: THREE.Material,
  y = height / 2,
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(Math.max(0.08, x1 - x0), height, Math.max(0.08, z1 - z0)),
    material,
  );
  mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function strut(from: THREE.Vector3, to: THREE.Vector3, radius: number, material: THREE.Material) {
  const direction = new THREE.Vector3().subVectors(to, from);
  const length = direction.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, Math.max(length, 0.05), 6), material);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

function addColumn(scene: THREE.Scene, x: number, z: number, stone: THREE.Material, gold: THREE.Material, goldBright: THREE.Material) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 3.15, 14), stone);
  shaft.position.y = 1.78;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.18, 14), gold);
  base.position.y = 0.09;
  const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.22, 14), goldBright);
  capital.position.y = 3.42;
  const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.48), gold);
  abacus.position.y = 3.56;
  group.add(shaft, base, capital, abacus);
  scene.add(group);
}

function addDoorArch(
  scene: THREE.Scene,
  phi: number,
  radius: number,
  opening: number,
  height: number,
  stone: THREE.Material,
  gold: THREE.Material,
  label: string | null,
) {
  const group = new THREE.Group();
  const point = arcPoint(phi, radius);
  group.position.set(point.x, 0, point.z);
  group.rotation.y = Math.PI - phi;
  const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.16, height, 0.36), stone);
  jamb.position.set(-opening / 2, height / 2, 0);
  const jambRight = jamb.clone();
  jambRight.position.x = opening / 2;
  const crown = new THREE.Mesh(new THREE.TorusGeometry(opening / 2, 0.055, 8, 24, Math.PI), gold);
  crown.rotation.z = Math.PI;
  crown.position.set(0, height, 0);
  group.add(jamb, jambRight, crown);
  if (label) {
    const sign = plaque([label], 2.15);
    sign.position.set(0, height + 0.55, 0.2);
    sign.rotation.y = Math.PI;
    group.add(sign);
    const columnMaterial = stone;
    [-1, 1].forEach((side) => {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, height, 10), columnMaterial);
      column.position.set(side * (opening / 2 + 0.28), height / 2, 0.05);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.14, 10), gold);
      cap.position.set(column.position.x, height + 0.02, 0.05);
      group.add(column, cap);
    });
  }
  scene.add(group);
}

function addHallProp(
  scene: THREE.Scene,
  index: number,
  phi: number,
  accent: THREE.MeshStandardMaterial,
  metal: THREE.Material,
) {
  if (index === 0) return;
  const point = arcPoint(phi, 18.45);
  const group = new THREE.Group();
  group.position.set(point.x, 0, point.z);
  const piece = (geometry: THREE.BufferGeometry, y: number, material: THREE.Material = accent) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };
  if (index === 1) {
    piece(new THREE.CylinderGeometry(0.16, 0.28, 2.4, 10), 1.2);
    const canopy = piece(new THREE.SphereGeometry(0.95, 16, 12), 2.55);
    canopy.scale.y = 0.72;
  } else if (index === 2) {
    const river = piece(new THREE.TorusGeometry(0.85, 0.08, 8, 24, Math.PI * 1.4), 0.9);
    river.rotation.x = Math.PI / 2.4;
    river.rotation.z = 0.4;
  } else if (index === 3) {
    piece(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 8), 0.75);
    const rail = piece(new THREE.BoxGeometry(1.6, 0.08, 0.08), 1.35, metal);
    rail.position.z = 0.35;
    const post = piece(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 8), 0.75);
    post.position.z = 0.7;
  } else if (index === 4) {
    piece(new THREE.BoxGeometry(2.2, 0.04, 0.12), 0.08, metal);
    piece(new THREE.BoxGeometry(0.12, 0.04, 2.2), 0.1, metal);
  } else if (index === 5) {
    const hull = piece(new THREE.TorusGeometry(0.72, 0.06, 8, 20, Math.PI), 1.05, metal);
    hull.rotation.y = Math.PI / 2;
  } else if (index === 6) {
    for (let i = 0; i < 6; i++) {
      const warp = piece(new THREE.BoxGeometry(0.04, 1.8, 0.04), 1.3);
      warp.position.x = -0.55 + i * 0.22;
    }
  } else if (index === 7) {
    piece(new THREE.BoxGeometry(0.08, 0.06, 2.4), 0.12, metal).position.x = -0.28;
    piece(new THREE.BoxGeometry(0.08, 0.06, 2.4), 0.12, metal).position.x = 0.28;
  } else if (index === 8) {
    piece(new THREE.CylinderGeometry(0.38, 0.38, 1.1, 16), 0.7, metal);
    const ring = piece(new THREE.TorusGeometry(0.62, 0.06, 8, 20), 0.7);
    ring.rotation.y = Math.PI / 2;
  } else if (index === 9) {
    const spots: [number, number, number][] = [[0, 1.5, 0], [-0.48, 0.7, 0], [0.48, 0.7, 0]];
    spots.forEach(([x, y]) => {
      const node = piece(new THREE.SphereGeometry(0.22, 14, 12), y);
      node.position.set(x, y, 0);
    });
  } else if (index === 10) {
    const ring = piece(new THREE.TorusGeometry(0.85, 0.045, 8, 28), 1.35);
    ring.rotation.x = Math.PI / 2.6;
    const inner = piece(new THREE.TorusGeometry(0.45, 0.035, 8, 24), 1.35);
    inner.rotation.x = Math.PI / 2;
  } else {
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const node = piece(new THREE.SphereGeometry(0.12, 10, 8), 1.15);
      node.position.set(Math.cos(angle) * 0.7, 1.15, Math.sin(angle) * 0.7);
    }
  }
  scene.add(group);
}

function addFireHall(
  scene: THREE.Scene,
  phi: number,
  stone: THREE.Material,
  gold: THREE.Material,
  glass: THREE.Material,
) {
  const center = arcPoint(phi, 17.15);
  const group = new THREE.Group();
  group.position.set(center.x, 0, center.z);
  const inward = new THREE.Vector3(-center.x, 0, -center.z).normalize();
  group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), inward);

  const gap = 1.2;
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.05, 3.55, 32, 1, true, gap / 2, Math.PI * 2 - gap),
    stone,
  );
  drum.position.y = 1.78;
  group.add(drum);

  const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.92, 0.42, 20), stone);
  pit.position.y = 0.21;
  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.58, 0.2, 18),
    new THREE.MeshStandardMaterial({ color: 0x2a120c, roughness: 0.9, emissive: 0x6a240c, emissiveIntensity: 0.6 }),
  );
  inner.position.y = 0.38;
  group.add(pit, inner);
  [-0.22, 0.16].forEach((x, index) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.7, 8), stone);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = index * 0.6;
    log.position.set(x, 0.48, index === 0 ? -0.08 : 0.1);
    group.add(log);
  });

  const flames: THREE.Group[] = [];
  const flameMaterial = new THREE.MeshStandardMaterial({
    color: 0xffb15a,
    emissive: 0xff5a12,
    emissiveIntensity: 1.4,
    roughness: 0.4,
  });
  [[0, 0, 0.95], [-0.18, 0.1, 0.62], [0.16, -0.08, 0.7]].forEach(([x, z, height]) => {
    const flame = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.12 + height * 0.08, height, 10), flameMaterial);
    cone.position.y = height / 2;
    flame.add(cone);
    flame.position.set(x, 0.5, z);
    flames.push(flame);
    group.add(flame);
  });

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.045, 8, 40),
    new THREE.MeshStandardMaterial({ color: 0xf0d48a, emissive: 0xffb03a, emissiveIntensity: 1.1, metalness: 0.6, roughness: 0.25 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 3.35;
  group.add(ring);

  const caseSpots = [0.9, 1.5, 2.2, 4.0, 4.7, 5.3];
  caseSpots.forEach((angle) => {
    const display = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.15, 0.28), gold);
    frame.position.y = 0.85;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.06), glass);
    pane.position.y = 0.95;
    pane.position.z = 0.12;
    display.add(frame, pane);
    display.position.set(Math.sin(angle) * 1.55, 0, Math.cos(angle) * 1.55);
    display.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(-Math.sin(angle), 0, -Math.cos(angle)),
    );
    group.add(display);
  });

  const title = plaque(["HALL 01 — FIRE", "PYROTECHNOLOGY & THE FIRST HARNESS"], 2.5);
  title.position.set(0, 2.2, -1.72);
  group.add(title);
  const floor = floorWords("HALL 01 — FIRE", 2.4, 0.42);
  floor.position.set(0, 0.05, 0.35);
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  scene.add(group);
  const light = new THREE.PointLight(0xff7a2a, 3.4, 8, 2);
  light.position.set(center.x, 1.4, center.z);
  scene.add(light);
  return { flames, light };
}

function buildDome(scene: THREE.Scene, stone: THREE.Material, gold: THREE.Material, goldBright: THREE.Material) {
  const dome = new THREE.Group();
  dome.position.y = DOME_SPRING;
  dome.scale.y = DOME_SQUASH;
  const domeStone = (stone as THREE.MeshStandardMaterial).clone();
  domeStone.color = new THREE.Color(0x161310);
  domeStone.side = THREE.BackSide;
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(DOME_RADIUS, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2),
    domeStone,
  );
  dome.add(shell);

  const onShell = (lat: number, phi: number) => {
    const radius = DOME_RADIUS - 0.16;
    return new THREE.Vector3(
      Math.cos(phi) * Math.cos(lat) * radius,
      Math.sin(lat) * radius,
      Math.sin(phi) * Math.cos(lat) * radius,
    );
  };
  [0.28, 0.55, 0.82, 1.08].forEach((lat) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.cos(lat) * (DOME_RADIUS - 0.16), 0.035, 8, 64), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = Math.sin(lat) * (DOME_RADIUS - 0.16);
    dome.add(ring);
  });
  for (let meridian = 0; meridian < 16; meridian++) {
    const phi = (meridian / 16) * Math.PI * 2;
    let previous = onShell(0.12, phi);
    for (let step = 1; step <= 5; step++) {
      const next = onShell(0.12 + step * 0.22, phi);
      dome.add(strut(previous, next, 0.025, gold));
      previous = next;
    }
  }
  const oculus = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 8, 32), goldBright);
  oculus.rotation.x = Math.PI / 2;
  oculus.position.y = DOME_RADIUS - 0.35;
  dome.add(oculus);
  scene.add(dome);
}

export function buildHorseshoe(scene: THREE.Scene): HorseshoeRig {
  const courtFloor = new THREE.MeshStandardMaterial({ color: 0x14110e, roughness: 0.16, metalness: 0.62 });
  const aisleFloor = new THREE.MeshStandardMaterial({ color: 0x1c1916, roughness: 0.38, metalness: 0.28 });
  const hallFloor = new THREE.MeshStandardMaterial({ color: 0x231c18, roughness: 0.5, metalness: 0.16 });
  const blockFloor = new THREE.MeshStandardMaterial({ color: 0x101a28, roughness: 0.42, metalness: 0.22 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x3a342e, roughness: 0.78, metalness: 0.08 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x142033, roughness: 0.48, metalness: 0.18 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xb08948, emissive: 0x3a2410, emissiveIntensity: 0.35, metalness: 0.72, roughness: 0.32 });
  const goldBright = new THREE.MeshStandardMaterial({ color: 0xe1c56a, emissive: 0x7a4e12, emissiveIntensity: 0.7, metalness: 0.7, roughness: 0.28 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x0c1218, roughness: 0.9, metalness: 0.05, side: THREE.DoubleSide });
  const glass = new THREE.MeshStandardMaterial({
    color: 0xd5ebe4,
    roughness: 0.05,
    metalness: 0.05,
    transparent: true,
    opacity: 0.28,
  });

  const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: 0x07090e, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  scene.add(ground);

  scene.add(layFlat(sectorShape(0, RADII.courtOuter, -Math.PI / 2, Math.PI / 2, 28), 0.01, courtFloor));
  scene.add(layFlat(sectorShape(RADII.aisleInner, RADII.aisleOuter, -Math.PI / 2, Math.PI / 2, 32), 0.012, aisleFloor));
  HALLS.forEach((hall, index) => {
    const phi0 = -Math.PI / 2 + index * SPAN;
    scene.add(layFlat(sectorShape(RADII.hallInner, RADII.hallOuter, phi0 + 0.02, phi0 + SPAN - 0.02, 6), 0.02, hallFloor));
  });

  const roomFloors: [number, number, number, number, THREE.Material][] = [
    [ROOMS.ext.x0, ROOMS.ext.x1, ROOMS.ext.z0, ROOMS.ext.z1, blockFloor],
    [ROOMS.upload.x0, ROOMS.upload.x1, ROOMS.upload.z0, ROOMS.upload.z1, blockFloor],
    [GATE.x0, GATE.x1, 2.15, ROOMS.ext.z1, courtFloor],
    [ROOMS.field.x0, ROOMS.field.x1, ROOMS.field.z0, ROOMS.field.z1, blockFloor],
    [ROOMS.cafe.x0, ROOMS.cafe.x1, ROOMS.cafe.z0, ROOMS.cafe.z1, blockFloor],
    [CONCOURSE.x0, CONCOURSE.x1, CONCOURSE.z0, CONCOURSE.z1, blockFloor],
  ];
  roomFloors.forEach(([x0, x1, z0, z1, material]) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((x0 + x1) / 2, 0.02, (z0 + z1) / 2);
    mesh.receiveShadow = true;
    scene.add(mesh);
  });

  const gaps = HALLS.map((hall) => hall.phi);
  const wallH = 5.2;
  addArcWall(scene, 20.2, -Math.PI / 2, Math.PI / 2, wallH, 0.38, stone, gaps.map((phi) => ({ phi, half: RADII.egressDoor + 0.01 })));
  addArcWall(scene, (RADII.courtOuter + RADII.aisleInner) / 2, -Math.PI / 2, Math.PI / 2, wallH, RADII.aisleInner - RADII.courtOuter, stone, gaps.map((phi) => ({ phi, half: RADII.courtDoor })));
  addArcWall(scene, (RADII.aisleOuter + RADII.hallInner) / 2, -Math.PI / 2, Math.PI / 2, wallH, RADII.hallInner - RADII.aisleOuter, stone, gaps.map((phi) => ({ phi, half: RADII.hallDoor })));
  addArcWall(scene, RADII.courtOuter - 0.05, -Math.PI / 2, Math.PI / 2, 0.08, 0.1, gold, []);
  for (let boundary = 1; boundary < 12; boundary++) {
    addRadialWall(scene, -Math.PI / 2 + boundary * SPAN, RADII.hallInner, RADII.hallOuter, wallH, stone);
  }
  addRadialWall(scene, -Math.PI / 2, RADII.aisleInner, 18.3, wallH, stone);
  addRadialWall(scene, Math.PI / 2, RADII.aisleInner, 18.3, wallH, stone);

  HALLS.forEach((hall, index) => {
    scene.add(layFlat(sectorShape(RADII.hallInner + 0.2, RADII.hallOuter - 0.3, hall.phi - SPAN / 2 + 0.04, hall.phi + SPAN / 2 - 0.04, 4), 5.35, ceilingMat));
    const porchFloor = new THREE.Mesh(new THREE.CircleGeometry(0.72, 10), hallFloor);
    porchFloor.rotation.x = -Math.PI / 2;
    const porch = arcPoint(hall.phi, 21.15);
    porchFloor.position.set(porch.x, 0.02, porch.z);
    scene.add(porchFloor);
    const egress = plaque(["EGRESS"], 1.15);
    egress.position.set(porch.x, 2.1, porch.z);
    egress.rotation.y = -hall.phi;
    scene.add(egress);
    const featured = index >= 4 && index <= 7;
    addDoorArch(
      scene,
      hall.phi,
      (RADII.courtOuter + RADII.aisleInner) / 2,
      featured ? 2.35 : 1.7,
      featured ? 3.25 : 2.7,
      stone,
      goldBright,
      featured ? `HALL ${hall.index}` : null,
    );
  });

  const blockH = 4.35;
  addBox(scene, -21.15, -2.05, 1.7, 2.15, blockH, navy);
  addBox(scene, 2.05, 21.15, 1.7, 2.15, blockH, navy);
  addBox(scene, -21.15, -20.75, 2.15, 8.05, blockH, navy);
  addBox(scene, 20.75, 21.15, 2.15, 8.05, blockH, navy);
  const southWalls: [number, number][] = [
    [-21.05, -18.2],
    [-13.6, -8.4],
    [-4.4, -1.95],
    [1.95, 4.4],
    [8.4, 13.4],
    [18.2, 21.05],
  ];
  southWalls.forEach(([x0, x1]) => addBox(scene, x0, x1, 8.05, 8.75, blockH, navy));
  addBox(scene, -10.95, -10.05, 2.15, 5.15, blockH, navy);
  addBox(scene, -10.95, -10.05, 7.45, 8.05, blockH, navy);
  addBox(scene, -2.78, -1.9, 2.15, 4.7, blockH, navy);
  addBox(scene, -2.78, -1.9, 7.2, 8.05, blockH, navy);
  addBox(scene, 1.9, 2.78, 2.15, 4.7, blockH, navy);
  addBox(scene, 1.9, 2.78, 7.2, 8.05, blockH, navy);
  addBox(scene, 10.05, 10.95, 2.15, 5.15, blockH, navy);
  addBox(scene, 10.05, 10.95, 7.45, 8.05, blockH, navy);
  addBox(scene, -21.05, 21.05, 11.15, 11.5, 3.2, navy);
  addBox(scene, -21.1, -20.7, 8.75, 9.15, 3.2, navy);
  addBox(scene, -21.1, -20.7, 10.75, 11.15, 3.2, navy);
  addBox(scene, 20.7, 21.1, 8.75, 9.15, 3.2, navy);
  addBox(scene, 20.7, 21.1, 10.75, 11.15, 3.2, navy);
  addBox(scene, CONCOURSE.x0, CONCOURSE.x1, 4.55, CONCOURSE.z1, 0.12, ceilingMat, 4.45);
  addBox(scene, ROOMS.upload.x0 + 0.08, ROOMS.upload.x1 - 0.08, ROOMS.upload.z0 + 0.08, ROOMS.upload.z1 - 0.08, 0.08, ceilingMat, 3.9);

  buildDome(scene, stone, gold, goldBright);
  // Architectural colonnade of the rotunda. The A-101 pillar sheets still disagree,
  // so those pillar markers are not placed.
  ROTUNDA_COLUMNS.forEach((column) => addColumn(scene, column.x, column.z, stone, gold, goldBright));

  const arch = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.15, 0.36), gold);
  post.position.set(-2.2, 1.58, 0);
  const postRight = post.clone();
  postRight.position.x = 2.2;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.16, 0.36), goldBright);
  lintel.position.set(0, 3.2, 0);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.07, 8, 28, Math.PI), goldBright);
  crown.rotation.z = Math.PI;
  crown.position.set(0, 3.2, 0);
  arch.add(post, postRight, lintel, crown);
  arch.position.set(0, 0, 2.12);
  scene.add(arch);
  const gateSign = plaque(["DPM CONTROL GATE"], 2.15);
  gateSign.position.set(0, 2.72, 2.28);
  scene.add(gateSign);

  const map = earthTexture();
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.86, 48, 32),
    new THREE.MeshBasicMaterial({ map }),
  );
  globe.position.set(0, 2.45, 0);
  scene.add(globe);
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.02, 32, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffc56a,
      transparent: true,
      opacity: 0.05,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.copy(globe.position);
  scene.add(glow);
  for (let cable = 0; cable < 3; cable++) {
    const angle = (cable / 3) * Math.PI * 2;
    const from = new THREE.Vector3(Math.cos(angle) * 0.18, 3.28, Math.sin(angle) * 0.18);
    const to = new THREE.Vector3(Math.cos(angle) * 0.28, 6.55, Math.sin(angle) * 0.28);
    scene.add(strut(from, to, 0.012, goldBright));
  }

  const voidFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.98, 32),
    new THREE.MeshBasicMaterial({ color: 0x070402 }),
  );
  voidFace.rotation.x = -Math.PI / 2;
  voidFace.position.y = 0.03;
  scene.add(voidFace);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.06, 8, 40), gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.08;
  scene.add(rim);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.035, 8, 40), goldBright);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.92;
  scene.add(rail);
  for (let postIndex = 0; postIndex < 12; postIndex++) {
    const angle = (postIndex / 12) * Math.PI * 2;
    const baluster = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.84, 6), gold);
    baluster.position.set(Math.cos(angle) * 1.18, 0.5, Math.sin(angle) * 1.18);
    scene.add(baluster);
  }

  // Spokes only. Neither A-101 sheet is used to place pillar markers.
  SPOKES.forEach((spoke) => {
    const dx = spoke.outer.x - spoke.inner.x;
    const dz = spoke.outer.z - spoke.inner.z;
    const length = Math.hypot(dx, dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, length), goldBright);
    mesh.position.set((spoke.inner.x + spoke.outer.x) / 2, 0.04, (spoke.inner.z + spoke.outer.z) / 2);
    mesh.rotation.y = Math.atan2(dx, dz);
    scene.add(mesh);
  });
  const inlay = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.03, 8, 48), gold);
  inlay.rotation.x = Math.PI / 2;
  inlay.position.y = 0.04;
  scene.add(inlay);

  const console = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.72), gold);
  plinth.position.set(0.28, 0.08, 0);
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.72, 0.46), goldBright);
  desk.position.x = 0.28;
  desk.position.y = 0.52;
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.36, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x12343c, emissive: 0x14555c, emissiveIntensity: 0.7, roughness: 0.3 }),
  );
  screen.position.set(0.28, 0.98, -0.12);
  screen.rotation.x = -0.45;
  console.add(plinth, desk, screen);
  console.position.set(0, 0, 0.82);
  scene.add(console);
  const podiumSign = plaque(["PRESENTER CONSOLE"], 1.8);
  podiumSign.position.set(1.15, 1.45, 0.82);
  podiumSign.rotation.y = -Math.PI / 2;
  scene.add(podiumSign);
  const gap = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.48, 24),
    new THREE.MeshBasicMaterial({ color: 0xf0d48a, side: THREE.DoubleSide }),
  );
  gap.rotation.x = -Math.PI / 2;
  gap.position.set(-1.5, 0.07, 0.9);
  scene.add(gap);

  const wayfinding = floorWords("UPLOAD-01 ORIENTATION  →  WAYFINDING", 6.8, 0.62);
  placeFloorText(wayfinding, 0, 1.9, 0);
  scene.add(wayfinding);
  const concourseHere = floorWords("BLOCK A CONCOURSE", 5.2, 0.58);
  placeFloorText(concourseHere, 0, 1.15, 0);
  scene.add(concourseHere);
  const concourseLoop = floorWords("BLOCK A CONCOURSE", 6.2, 0.5);
  placeFloorText(concourseLoop, 0, 9.95, Math.PI);
  scene.add(concourseLoop);

  const blockSigns: [string, string, number][] = [
    ["13  EXT-01", "ARRIVAL / ENTRY", -15.8],
    ["14  UPLOAD-01 ORIENTATION", "MAP  ·  PURPOSE  ·  ROUTE", -6.4],
    ["15  FIELD-01", "SHARED MATRIX", 6.4],
    ["17  CAFE-01", "COMPLETION", 15.8],
  ];
  blockSigns.forEach(([title, subtitle, x]) => {
    const sign = plaque([title, subtitle], title.includes("UPLOAD") ? 3.1 : 2.6);
    sign.position.set(x, title.includes("UPLOAD") ? 3.15 : 2.35, 2.45);
    scene.add(sign);
  });
  const uploadFrieze = plaque(["14 UPLOAD-01 ORIENTATION"], 3.2);
  uploadFrieze.position.set(-6.4, 2.55, 7.7);
  uploadFrieze.rotation.y = Math.PI;
  scene.add(uploadFrieze);

  const concourseSign = plaque(["CONCOURSE", "WAYFINDING  ·  RETURN LOOP"], 3.1);
  concourseSign.position.set(0, 1.8, 10.55);
  concourseSign.rotation.y = Math.PI;
  scene.add(concourseSign);

  for (let x = -16; x <= 16; x += 4) {
    const chevron = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 3), goldBright);
    chevron.rotation.z = -Math.PI / 2;
    chevron.position.set(x, 0.08, 10);
    scene.add(chevron);
  }

  [-8.5, -4.55].forEach((x, index) => {
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.1, 24), gold);
    table.position.set(x, 0.78, index === 0 ? 3.7 : 4.15);
    const top = new THREE.Mesh(
      new THREE.CircleGeometry(0.64, 24),
      new THREE.MeshStandardMaterial({
        map: screenTexture(index === 0 ? "ROUTE" : "MAP", index === 0 ? "PURPOSE" : "TWELVE HALLS"),
        emissive: 0x14555c,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      }),
    );
    top.rotation.x = -Math.PI / 2;
    top.position.set(table.position.x, 0.84, table.position.z);
    scene.add(table, top);
  });

  const northScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 1.2),
    new THREE.MeshStandardMaterial({
      map: screenTexture("14 UPLOAD-01", "ORIENTATION"),
      emissive: 0x0e3a44,
      emissiveIntensity: 0.55,
      roughness: 0.4,
    }),
  );
  northScreen.position.set(-6.4, 1.55, 2.32);
  const westScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 1.05),
    new THREE.MeshStandardMaterial({
      map: screenTexture("WAYFINDING", "TO THE CONCOURSE"),
      emissive: 0x0e3a44,
      emissiveIntensity: 0.55,
      roughness: 0.4,
    }),
  );
  westScreen.position.set(-9.85, 2.15, 5.4);
  westScreen.rotation.y = Math.PI / 2;
  scene.add(northScreen, westScreen);
  addBox(scene, -9.2, -3.6, 2.2, 2.32, 0.08, gold, 0.55);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x9ad7ff, emissive: 0x1d6d88, emissiveIntensity: 0.8 }),
      );
      node.position.set(4.6 + col * 0.9, 1.05, 4.3 + row * 0.85);
      scene.add(node);
    }
  }

  addBox(scene, 17.6, 20.2, 3.1, 4.0, 1.05, navy, 0.52);
  addBox(scene, 13.2, 14.6, 6.5, 7.5, 0.72, gold, 0.36);
  addBox(scene, 16.2, 17.5, 6.4, 7.4, 0.72, gold, 0.36);

  const fire = addFireHall(scene, HALLS[0].phi, stone, gold, glass);
  HALLS.forEach((hall, index) => {
    const accent = new THREE.MeshStandardMaterial({
      color: ACCENTS[index],
      emissive: ACCENTS[index],
      emissiveIntensity: 0.35,
      roughness: 0.42,
      metalness: 0.18,
    });
    addHallProp(scene, index, hall.phi, accent, gold);
    const signPoint = arcPoint(hall.phi, 15.2);
    const sign = plaque([`${hall.id}  ${hall.name.toUpperCase()}`, `HALL ${hall.index}`], 2.15);
    sign.position.set(signPoint.x, 2.15, signPoint.z);
    sign.rotation.y = -hall.phi;
    scene.add(sign);
    const light = new THREE.PointLight(ACCENTS[index], index === 0 ? 0 : 0.8, 6, 2);
    const at = arcPoint(hall.phi, 17.4);
    light.position.set(at.x, 2.4, at.z);
    scene.add(light);
  });

  OPENINGS.slice(8).forEach((opening) => {
    const sign = plaque(["EGRESS"], 1.05);
    sign.position.set((opening.x0 + opening.x1) / 2, 1.8, (opening.z0 + opening.z1) / 2);
    sign.rotation.y = opening.x0 < 0 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(sign);
  });

  scene.add(new THREE.HemisphereLight(0x9aafc2, 0x24180f, 0.7));
  const fill = new THREE.DirectionalLight(0xd5e4f2, 0.45);
  fill.position.set(-4, 16, 8);
  scene.add(fill);
  const globeLight = new THREE.PointLight(0xffc56a, 7.5, 18, 2);
  globeLight.position.set(0, 2.5, 0);
  scene.add(globeLight);
  const oculusLight = new THREE.PointLight(0xffe1a8, 5.5, 24, 2);
  oculusLight.position.set(0, 6.4, 0);
  scene.add(oculusLight);
  [-1.05, -0.35, 0.45, 1.15].forEach((phi) => {
    const point = arcPoint(phi, 5.4);
    const uplight = new THREE.PointLight(0xe7c27a, 1.1, 8, 2);
    uplight.position.set(point.x, 2.8, point.z);
    scene.add(uplight);
  });
  const gateLight = new THREE.PointLight(0xf0d48a, 2.4, 12, 2);
  gateLight.position.set(0, 3.1, 4.4);
  scene.add(gateLight);
  const uploadLight = new THREE.PointLight(0x9ad7ff, 1.6, 8, 2);
  uploadLight.position.set(-6.4, 2.8, 5.2);
  scene.add(uploadLight);

  return {
    update(time: number) {
      globe.rotation.y = time * 0.18;
      glow.rotation.y = time * 0.18;
      fire.flames.forEach((flame, index) => {
        const flicker = 0.78 + Math.sin(time * (5.5 + index) + index * 1.7) * 0.22;
        flame.scale.y = flicker;
      });
      fire.light.intensity = 2.8 + Math.sin(time * 8.5) * 0.9;
    },
  };
}
