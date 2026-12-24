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

const DOME_RADIUS = 8.15;
const DOME_SQUASH = 0.52;
const DOME_SPRING = 4.15;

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

function canvasTexture(draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function plaque(lines: string[], width = 2.6) {
  const texture = canvasTexture((ctx) => {
    ctx.fillStyle = "rgba(10, 16, 28, 0.94)";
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
  }, 1024, 360);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, width * (360 / 1024)),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true }),
  );
}

function lintelSign(line: string, width: number) {
  const texture = canvasTexture((ctx) => {
    ctx.fillStyle = "#121820";
    ctx.fillRect(0, 0, 1024, 180);
    ctx.strokeStyle = "#e4c56a";
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 1000, 156);
    ctx.fillStyle = "#f6e7b4";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fitLine(ctx, line, 940, 72, "600");
    ctx.fillText(line, 512, 96);
  }, 1024, 180);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, width * 0.18),
    new THREE.MeshBasicMaterial({ map: texture }),
  );
}

function floorWords(line: string, width: number, depth: number) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth));
  const texture = canvasTexture((ctx) => {
    ctx.clearRect(0, 0, 2048, 256);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f0d48a";
    fitLine(ctx, line, 1960, 92, "600");
    ctx.fillText(line, 1024, 128);
  }, 2048, 256);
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

function paintContinent(
  ctx: CanvasRenderingContext2D,
  points: [number, number][],
  fill: string,
) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "rgba(90, 50, 8, 0.85)";
  ctx.lineWidth = 3;
  ctx.stroke();
}

function earthTexture() {
  return canvasTexture((ctx, width, height) => {
    const ocean = ctx.createLinearGradient(0, 0, 0, height);
    ocean.addColorStop(0, "#241806");
    ocean.addColorStop(0.5, "#5c3a0c");
    ocean.addColorStop(1, "#1a1004");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, width, height);
    const land = "#ffe7a0";
    const landDeep = "#f0c45a";
    // Equirectangular gold Earth. Continents are drawn for the court globe, not pasted from a plate.
  paintContinent(ctx, [[90, 140], [170, 110], [230, 150], [250, 230], [210, 310], [150, 330], [100, 280], [80, 200]], land);
  paintContinent(ctx, [[160, 320], [220, 340], [245, 420], [200, 490], [155, 450], [145, 370]], landDeep);
  paintContinent(ctx, [[455, 90], [520, 78], [555, 125], [530, 175], [470, 180], [440, 130]], land);
  paintContinent(ctx, [[470, 175], [555, 168], [590, 240], [560, 340], [500, 385], [455, 320], [445, 230]], landDeep);
  paintContinent(ctx, [[560, 100], [700, 85], [820, 120], [860, 180], [800, 240], [680, 250], [590, 200]], land);
  paintContinent(ctx, [[720, 250], [800, 255], [820, 320], [760, 350], [710, 310]], landDeep);
  paintContinent(ctx, [[830, 340], [910, 330], [930, 380], [870, 410], [820, 385]], land);
    paintContinent(ctx, [[40, 40], [980, 40], [980, 78], [40, 78]], "#f7e2a0");
    ctx.fillStyle = "rgba(255, 236, 180, 0.55)";
    for (let i = 0; i < 80; i++) {
      const x = (i * 97) % width;
      const y = 90 + ((i * 53) % 300);
      ctx.fillRect(x, y, 2, 2);
    }
  }, 1024, 512);
}

function flameTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.clearRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(width * 0.5, height * 0.72, 8, width * 0.5, height * 0.55, width * 0.42);
    glow.addColorStop(0, "rgba(255, 244, 190, 0.95)");
    glow.addColorStop(0.28, "rgba(255, 168, 48, 0.9)");
    glow.addColorStop(0.62, "rgba(255, 78, 12, 0.55)");
    glow.addColorStop(1, "rgba(80, 10, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(width * 0.5, height * 0.04);
    ctx.bezierCurveTo(width * 0.78, height * 0.28, width * 0.86, height * 0.62, width * 0.5, height * 0.96);
    ctx.bezierCurveTo(width * 0.14, height * 0.62, width * 0.22, height * 0.28, width * 0.5, height * 0.04);
    ctx.fill();
  }, 256, 384);
}

function diagramTexture(kind: "route" | "map" | "civilisation" | "purpose") {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = "#071422";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#d4b45e";
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, width - 32, height - 32);
    ctx.fillStyle = "#f6e7b4";
    ctx.font = "600 36px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "left";
    const title = kind === "route" ? "TEN INFRASTRUCTURE RELAYS OF CIVILISATION"
      : kind === "map" ? "NAVIGATION · ROUTE MAP"
      : kind === "purpose" ? "WAYFINDING · ROUTE & PURPOSE"
      : "BLOCK A CONCOURSE";
    ctx.fillText(title, 40, 64);
    ctx.strokeStyle = "#7ec8e3";
    ctx.lineWidth = 3;
    if (kind === "map" || kind === "route") {
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.58, 120, Math.PI, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const phi = Math.PI + ((i + 0.5) * Math.PI) / 12;
        ctx.beginPath();
        ctx.moveTo(width * 0.5 + Math.cos(phi) * 70, height * 0.58 + Math.sin(phi) * 70);
        ctx.lineTo(width * 0.5 + Math.cos(phi) * 120, height * 0.58 + Math.sin(phi) * 120);
        ctx.stroke();
      }
      ctx.fillStyle = "#f0d48a";
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.58, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (let i = 0; i < 5; i++) {
        ctx.strokeRect(48, 100 + i * 52, width - 96, 36);
      }
    }
  }, 1024, 640);
}

function hallPanelTexture(kind: "hearth" | "flame" | "tools") {
  return canvasTexture((ctx, width, height) => {
    const wash = ctx.createLinearGradient(0, 0, 0, height);
    wash.addColorStop(0, "#3a2416");
    wash.addColorStop(1, "#1a100c");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#e0b45a";
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, width - 36, height - 36);
    ctx.fillStyle = "#f3d48a";
    ctx.font = "600 42px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    const title = kind === "hearth" ? "THE HEARTH" : kind === "flame" ? "CONTROLLED FIRE" : "FIRST TOOLS";
    ctx.fillText(title, width / 2, 80);
    if (kind === "flame") {
      const glow = ctx.createRadialGradient(width / 2, height * 0.62, 10, width / 2, height * 0.55, 160);
      glow.addColorStop(0, "rgba(255, 230, 150, 0.95)");
      glow.addColorStop(0.4, "rgba(255, 120, 30, 0.8)");
      glow.addColorStop(1, "rgba(80, 20, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(width / 2, height * 0.28);
      ctx.bezierCurveTo(width * 0.68, height * 0.48, width * 0.66, height * 0.78, width / 2, height * 0.86);
      ctx.bezierCurveTo(width * 0.34, height * 0.78, width * 0.32, height * 0.48, width / 2, height * 0.28);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#f0d48a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(width / 2, height * 0.58, 90, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#c98452";
      ctx.fillRect(width / 2 - 70, height * 0.62, 140, 28);
    }
  }, 768, 512);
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
  const columnStone = (stone as THREE.MeshStandardMaterial).clone();
  columnStone.color = new THREE.Color(0x3d4a60);
  columnStone.emissive = new THREE.Color(0x1a2230);
  columnStone.emissiveIntensity = 0.25;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.85, 18), columnStone);
  shaft.position.y = 2.12;
  const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 3.7, 18), columnStone);
  flute.position.y = 2.12;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.22, 16), gold);
  base.position.y = 0.11;
  const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.3, 0.28, 16), goldBright);
  capital.position.y = 4.12;
  const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.62), gold);
  abacus.position.y = 4.3;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 18), goldBright);
  band.rotation.x = Math.PI / 2;
  band.position.y = 3.55;
  group.add(shaft, flute, base, capital, abacus, band);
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
  const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.2, height, 0.42), stone);
  jamb.position.set(-opening / 2, height / 2, 0);
  const jambRight = jamb.clone();
  jambRight.position.x = opening / 2;
  const crown = new THREE.Mesh(new THREE.TorusGeometry(opening / 2, 0.07, 8, 28, Math.PI), gold);
  crown.rotation.z = Math.PI;
  crown.position.set(0, height, 0);
  const inner = new THREE.Mesh(
    new THREE.CircleGeometry(opening / 2 - 0.04, 20, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x1a140c }),
  );
  inner.position.set(0, height, -0.04);
  group.add(jamb, jambRight, crown, inner);
  if (label) {
    const sign = lintelSign(label, Math.min(2.4, opening + 0.4));
    sign.position.set(0, height + 0.42, 0.18);
    group.add(sign);
    [-1, 1].forEach((side) => {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, height, 12), stone);
      column.position.set(side * (opening / 2 + 0.32), height / 2, 0.08);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.16, 12), gold);
      cap.position.set(column.position.x, height + 0.04, 0.08);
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
  navy: THREE.Material,
) {
  const center = arcPoint(phi, 17.15);
  const group = new THREE.Group();
  group.position.set(center.x, 0, center.z);
  const inward = new THREE.Vector3(-center.x, 0, -center.z).normalize();
  group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), inward);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(2.55, 40),
    new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.42, metalness: 0.18 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.03;
  group.add(floor);

  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(2.62, 2.62, 3.7, 40, 1, true),
    navy,
  );
  drum.position.y = 1.85;
  group.add(drum);
  const vault = new THREE.Mesh(
    new THREE.SphereGeometry(2.62, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    navy,
  );
  vault.scale.y = 0.42;
  vault.position.y = 3.55;
  group.add(vault);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(2.48, 0.035, 6, 20, Math.PI), gold);
    rib.rotation.y = angle;
    rib.position.y = 3.55;
    group.add(rib);
  }

  const pitStone = new THREE.MeshStandardMaterial({ color: 0x4a433c, roughness: 0.86, metalness: 0.06 });
  const pit = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.38, 28), pitStone);
  pit.position.y = 0.2;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.08, 8, 32), pitStone);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.4;
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.95, 0.16, 24),
    new THREE.MeshStandardMaterial({ color: 0x2a221c, roughness: 0.92, emissive: 0x4a220c, emissiveIntensity: 0.35 }),
  );
  bowl.position.y = 0.4;
  group.add(pit, lip, bowl);

  const logMat = new THREE.MeshStandardMaterial({ color: 0x3a2416, roughness: 0.9 });
  [[-0.28, 0.1, 0.4], [0.22, -0.12, -0.5], [0.02, 0.26, 1.1]].forEach(([x, z, rot]) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.85, 8), logMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = rot;
    log.position.set(x, 0.5, z);
    group.add(log);
  });

  const flameMap = flameTexture();
  const flames: THREE.Mesh[] = [];
  const flameMat = new THREE.MeshBasicMaterial({
    map: flameMap,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  [[0, 0, 1.15, 1.35], [-0.22, 0.12, 0.72, 0.95], [0.2, -0.1, 0.78, 1.05], [0.08, 0.18, 0.55, 0.8]].forEach(([x, z, w, h]) => {
    const flame = new THREE.Mesh(new THREE.PlaneGeometry(w, h), flameMat);
    flame.position.set(x, 0.52 + h / 2, z);
    flames.push(flame);
    group.add(flame);
    const cross = flame.clone();
    cross.rotation.y = Math.PI / 2;
    flames.push(cross);
    group.add(cross);
  });

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.07, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0xf0d48a, emissive: 0xffb03a, emissiveIntensity: 1.35, metalness: 0.55, roughness: 0.22 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 3.28;
  group.add(ring);
  const ringInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.035, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0xffe1a0, emissive: 0xffc56a, emissiveIntensity: 1.1, metalness: 0.4, roughness: 0.25 }),
  );
  ringInner.rotation.x = Math.PI / 2;
  ringInner.position.y = 3.28;
  group.add(ringInner);

  const rail = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.025, 8, 36), gold);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.72;
  group.add(rail);

  const panels: ["hearth" | "flame" | "tools", number][] = [
    ["hearth", 0.55],
    ["flame", 1.7],
    ["tools", 2.85],
    ["hearth", 4.0],
    ["flame", 5.15],
  ];
  panels.forEach(([kind, angle]) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.78),
      new THREE.MeshStandardMaterial({
        map: hallPanelTexture(kind),
        emissive: 0x4a2810,
        emissiveIntensity: 0.35,
        roughness: 0.45,
      }),
    );
    panel.position.set(Math.sin(angle) * 2.48, 1.7, Math.cos(angle) * 2.48);
    panel.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(-Math.sin(angle), 0, -Math.cos(angle)),
    );
    group.add(panel);
  });

  const caseSpots = [0.95, 1.55, 2.25, 3.9, 4.55, 5.2];
  caseSpots.forEach((angle) => {
    const display = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.32), gold);
    frame.position.y = 0.72;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.04), glass);
    pane.position.set(0, 0.82, 0.16);
    const relic = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xc4a574, roughness: 0.55 }),
    );
    relic.position.set(0, 0.78, 0.02);
    display.add(frame, pane, relic);
    display.position.set(Math.sin(angle) * 2.05, 0, Math.cos(angle) * 2.05);
    display.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(-Math.sin(angle), 0, -Math.cos(angle)),
    );
    group.add(display);
  });

  const title = lintelSign("HALL 01 — FIRE", 2.3);
  title.position.set(0, 2.48, -2.2);
  title.material.side = THREE.DoubleSide;
  group.add(title);
  const subtitle = plaque(["PYROTECHNOLOGY & THE FIRST HARNESS"], 2.3);
  subtitle.position.set(0, 2.22, -2.27);
  group.add(subtitle);
  const floorLabel = floorWords("HALL 01 — FIRE", 2.6, 0.42);
  floorLabel.position.set(0, 0.05, 1.55);
  floorLabel.rotation.x = -Math.PI / 2;
  group.add(floorLabel);

  scene.add(group);
  const light = new THREE.PointLight(0xff8a32, 6.2, 10, 2);
  light.position.set(center.x, 1.35, center.z);
  scene.add(light);
  const fill = new THREE.PointLight(0xffc27a, 2.4, 8, 2);
  fill.position.set(center.x, 3.1, center.z);
  scene.add(fill);
  return { flames, light };
}

function buildDome(scene: THREE.Scene, stone: THREE.Material, gold: THREE.Material, goldBright: THREE.Material) {
  const dome = new THREE.Group();
  dome.position.y = DOME_SPRING;
  dome.scale.y = DOME_SQUASH;
  const domeStone = (stone as THREE.MeshStandardMaterial).clone();
  domeStone.color = new THREE.Color(0x3a465c);
  domeStone.emissive = new THREE.Color(0x1c2433);
  domeStone.emissiveIntensity = 0.35;
  domeStone.side = THREE.BackSide;
  domeStone.roughness = 0.72;
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(DOME_RADIUS, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2),
    domeStone,
  );
  dome.add(shell);

  const coffer = new THREE.MeshStandardMaterial({ color: 0x2a3548, roughness: 0.78, metalness: 0.08, emissive: 0x141c28, emissiveIntensity: 0.3 });
  const onShell = (lat: number, phi: number, inset = 0.18) => {
    const radius = DOME_RADIUS - inset;
    return new THREE.Vector3(
      Math.cos(phi) * Math.cos(lat) * radius,
      Math.sin(lat) * radius,
      Math.sin(phi) * Math.cos(lat) * radius,
    );
  };
  [0.22, 0.46, 0.7, 0.94].forEach((lat, band) => {
    const ringR = Math.cos(lat) * (DOME_RADIUS - 0.2);
    const count = 16 + band * 4;
    for (let i = 0; i < count; i++) {
      const phi = (i / count) * Math.PI * 2;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.34), coffer);
      const point = onShell(lat, phi, 0.22);
      panel.position.copy(point);
      panel.lookAt(0, point.y, 0);
      dome.add(panel);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.04, 8, 72), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = Math.sin(lat) * (DOME_RADIUS - 0.16);
    dome.add(ring);
  });
  for (let meridian = 0; meridian < 20; meridian++) {
    const phi = (meridian / 20) * Math.PI * 2;
    let previous = onShell(0.1, phi);
    for (let step = 1; step <= 6; step++) {
      const next = onShell(0.1 + step * 0.2, phi);
      dome.add(strut(previous, next, 0.028, gold));
      previous = next;
    }
  }
  const oculus = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 10, 36), goldBright);
  oculus.rotation.x = Math.PI / 2;
  oculus.position.y = DOME_RADIUS - 0.28;
  dome.add(oculus);
  const oculusGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.78, 28),
    new THREE.MeshBasicMaterial({ color: 0xffe7b0 }),
  );
  oculusGlow.rotation.x = Math.PI / 2;
  oculusGlow.position.y = DOME_RADIUS - 0.22;
  dome.add(oculusGlow);
  scene.add(dome);

  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(DOME_RADIUS - 0.05, DOME_RADIUS + 0.05, 0.55, 48, 1, true),
    stone,
  );
  drum.position.y = DOME_SPRING - 0.2;
  scene.add(drum);
}

function addInteractiveTable(scene: THREE.Scene, x: number, z: number, kind: "route" | "map", gold: THREE.Material) {
  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.82, 0.12, 28), gold);
  table.position.set(x, 0.78, z);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.72, 12), gold);
  stem.position.set(x, 0.36, z);
  const top = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 28),
    new THREE.MeshStandardMaterial({
      map: diagramTexture(kind),
      emissive: 0x14555c,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    }),
  );
  top.rotation.x = -Math.PI / 2;
  top.position.set(x, 0.85, z);
  scene.add(table, stem, top);
}

export function buildHorseshoe(scene: THREE.Scene): HorseshoeRig {
  const courtFloor = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.18, metalness: 0.55 });
  const aisleFloor = new THREE.MeshStandardMaterial({ color: 0x1c1916, roughness: 0.38, metalness: 0.28 });
  const hallFloor = new THREE.MeshStandardMaterial({ color: 0x231c18, roughness: 0.5, metalness: 0.16 });
  const blockFloor = new THREE.MeshStandardMaterial({ color: 0x152033, roughness: 0.28, metalness: 0.32 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x2a3344, roughness: 0.7, metalness: 0.1 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x1a2740, roughness: 0.5, metalness: 0.16 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xb08948, emissive: 0x3a2410, emissiveIntensity: 0.4, metalness: 0.72, roughness: 0.32 });
  const goldBright = new THREE.MeshStandardMaterial({ color: 0xe1c56a, emissive: 0x7a4e12, emissiveIntensity: 0.75, metalness: 0.7, roughness: 0.28 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x121820, roughness: 0.9, metalness: 0.05, side: THREE.DoubleSide });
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
    addDoorArch(
      scene,
      hall.phi,
      (RADII.courtOuter + RADII.aisleInner) / 2,
      2.15,
      3.15,
      stone,
      goldBright,
      `HALL ${hall.index}`,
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
  addBox(scene, -2.78, -1.9, 2.15, 3.55, blockH, navy);
  addBox(scene, -2.78, -1.9, 7.55, 8.05, blockH, navy);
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
  addBox(scene, ROOMS.upload.x0, ROOMS.upload.x1, ROOMS.upload.z0, ROOMS.upload.z0 + 0.08, 0.06, goldBright, 3.72);
  addBox(scene, ROOMS.upload.x0, ROOMS.upload.x0 + 0.08, ROOMS.upload.z0, ROOMS.upload.z1, 0.06, goldBright, 3.72);

  buildDome(scene, stone, gold, goldBright);
  // Architectural colonnade of the rotunda. The A-101 pillar sheets still disagree,
  // so those pillar markers are not placed.
  ROTUNDA_COLUMNS.forEach((column) => addColumn(scene, column.x, column.z, stone, gold, goldBright));
  const entablature = new THREE.Mesh(new THREE.TorusGeometry(7.05, 0.08, 8, 48, Math.PI), gold);
  entablature.rotation.x = Math.PI / 2;
  entablature.rotation.z = Math.PI;
  entablature.position.y = 4.38;
  scene.add(entablature);

  const arch = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.55, 0.48), gold);
  post.position.set(-2.35, 1.78, 0);
  const postRight = post.clone();
  postRight.position.x = 2.35;
  const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.55, 0.56), navy);
  jamb.position.set(-2.62, 1.78, 0);
  const jambRight = jamb.clone();
  jambRight.position.x = 2.62;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.42, 0.52), goldBright);
  lintel.position.set(0, 3.72, 0);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(2.28, 0.1, 10, 32, Math.PI), goldBright);
  crown.rotation.z = Math.PI;
  crown.position.set(0, 3.55, 0);
  const gateTitle = lintelSign("DPM CONTROL GATE", 3.4);
  gateTitle.position.set(0, 3.72, 0.28);
  arch.add(post, postRight, jamb, jambRight, lintel, crown, gateTitle);
  arch.position.set(0, 0, 2.12);
  scene.add(arch);

  const map = earthTexture();
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 64, 40),
    new THREE.MeshBasicMaterial({ map }),
  );
  globe.position.set(0, 2.62, 0);
  scene.add(globe);
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.08, 32, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffc56a,
      transparent: true,
      opacity: 0.07,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.copy(globe.position);
  scene.add(glow);
  const orbitA = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.016, 8, 64),
    new THREE.MeshStandardMaterial({ color: 0xf0d48a, emissive: 0xffc56a, emissiveIntensity: 1.1, metalness: 0.4, roughness: 0.25 }),
  );
  orbitA.rotation.x = 1.15;
  orbitA.rotation.y = 0.35;
  orbitA.position.copy(globe.position);
  const orbitB = orbitA.clone();
  orbitB.rotation.x = 1.35;
  orbitB.rotation.y = -0.7;
  scene.add(orbitA, orbitB);
  for (let cable = 0; cable < 3; cable++) {
    const angle = (cable / 3) * Math.PI * 2;
    const from = new THREE.Vector3(Math.cos(angle) * 0.16, 3.45, Math.sin(angle) * 0.16);
    const to = new THREE.Vector3(Math.cos(angle) * 0.22, 7.15, Math.sin(angle) * 0.22);
    scene.add(strut(from, to, 0.012, goldBright));
  }

  const voidFace = new THREE.Mesh(
    new THREE.CircleGeometry(1.28, 36),
    new THREE.MeshBasicMaterial({ color: 0x120c08 }),
  );
  voidFace.rotation.x = -Math.PI / 2;
  voidFace.position.y = 0.03;
  scene.add(voidFace);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.07, 8, 40), gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.08;
  scene.add(rim);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.035, 8, 40), goldBright);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.92;
  scene.add(rail);
  for (let postIndex = 0; postIndex < 16; postIndex++) {
    const angle = (postIndex / 16) * Math.PI * 2;
    const baluster = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.84, 6), gold);
    baluster.position.set(Math.cos(angle) * 1.52, 0.5, Math.sin(angle) * 1.52);
    scene.add(baluster);
  }

  // Spokes only. Neither A-101 sheet is used to place pillar markers.
  SPOKES.forEach((spoke) => {
    const dx = spoke.outer.x - spoke.inner.x;
    const dz = spoke.outer.z - spoke.inner.z;
    const length = Math.hypot(dx, dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, length), goldBright);
    mesh.position.set((spoke.inner.x + spoke.outer.x) / 2, 0.04, (spoke.inner.z + spoke.outer.z) / 2);
    mesh.rotation.y = Math.atan2(dx, dz);
    scene.add(mesh);
  });
  const inlay = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.035, 8, 48), gold);
  inlay.rotation.x = Math.PI / 2;
  inlay.position.y = 0.04;
  scene.add(inlay);
  const outerInlay = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.03, 8, 56), gold);
  outerInlay.rotation.x = Math.PI / 2;
  outerInlay.position.y = 0.04;
  scene.add(outerInlay);

  const console = new THREE.Group();
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.72, 0.7), navy);
  desk.position.y = 0.4;
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.08, 0.82), gold);
  deskTop.position.y = 0.8;
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.42, 0.04),
    new THREE.MeshStandardMaterial({
      map: diagramTexture("map"),
      emissive: 0x14555c,
      emissiveIntensity: 0.7,
      roughness: 0.3,
    }),
  );
  screen.position.set(0, 1.08, -0.18);
  screen.rotation.x = -0.45;
  console.add(desk, deskTop, screen);
  console.position.set(0, 0, 1.22);
  scene.add(console);
  const gap = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.48, 24),
    new THREE.MeshBasicMaterial({ color: 0xf0d48a, side: THREE.DoubleSide }),
  );
  gap.rotation.x = -Math.PI / 2;
  gap.position.set(-1.5, 0.07, 0.9);
  scene.add(gap);

  const wayfinding = floorWords("UPLOAD-01 ORIENTATION  →  WAYFINDING", 6.8, 0.62);
  placeFloorText(wayfinding, 0.2, 5.55, 0.2);
  scene.add(wayfinding);
  const concourseHere = floorWords("BLOCK A CONCOURSE", 5.2, 0.58);
  placeFloorText(concourseHere, 0.15, 4.85, 0.2);
  scene.add(concourseHere);
  const concourseLoop = floorWords("BLOCK A CONCOURSE", 6.2, 0.5);
  placeFloorText(concourseLoop, 0, 9.95, Math.PI);
  scene.add(concourseLoop);

  const uploadWallSign = lintelSign("14  UPLOAD-01 ORIENTATION", 3.4);
  uploadWallSign.position.set(-9.85, 3.15, 5.4);
  uploadWallSign.rotation.y = Math.PI / 2;
  scene.add(uploadWallSign);
  const blockSigns: [string, string, number][] = [
    ["13  EXT-01", "ARRIVAL / ENTRY", -15.8],
    ["15  FIELD-01", "SHARED MATRIX", 6.4],
    ["17  CAFE-01", "COMPLETION", 15.8],
  ];
  blockSigns.forEach(([title, subtitle, x]) => {
    const sign = plaque([title, subtitle], 2.6);
    sign.position.set(x, 2.35, 2.45);
    scene.add(sign);
  });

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

  addInteractiveTable(scene, -8.35, 4.55, "map", gold);
  addInteractiveTable(scene, -5.15, 5.35, "route", gold);

  const screens: [number, number, number, number, "route" | "map" | "civilisation" | "purpose"][] = [
    [-9.82, 2.05, 3.55, Math.PI / 2, "map"],
    [-9.82, 2.05, 6.55, Math.PI / 2, "purpose"],
    [-7.7, 2.15, 2.28, 0, "route"],
    [-4.55, 2.15, 2.28, 0, "civilisation"],
  ];
  screens.forEach(([x, y, z, rot, kind]) => {
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 1.28),
      new THREE.MeshStandardMaterial({
        map: diagramTexture(kind),
        emissive: 0x0e3a44,
        emissiveIntensity: 0.7,
        roughness: 0.35,
      }),
    );
    screen.position.set(x, y, z);
    screen.rotation.y = rot;
    scene.add(screen);
  });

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

  const fire = addFireHall(scene, HALLS[0].phi, stone, gold, glass, navy);
  HALLS.forEach((hall, index) => {
    const accent = new THREE.MeshStandardMaterial({
      color: ACCENTS[index],
      emissive: ACCENTS[index],
      emissiveIntensity: 0.35,
      roughness: 0.42,
      metalness: 0.18,
    });
    addHallProp(scene, index, hall.phi, accent, gold);
    if (index !== 0) {
      const signPoint = arcPoint(hall.phi, 15.2);
      const sign = plaque([`${hall.id}  ${hall.name.toUpperCase()}`, `HALL ${hall.index}`], 2.15);
      sign.position.set(signPoint.x, 2.15, signPoint.z);
      sign.rotation.y = -hall.phi;
      scene.add(sign);
    }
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

  scene.add(new THREE.HemisphereLight(0xc5d4e4, 0x3a2a18, 1.05));
  scene.add(new THREE.AmbientLight(0x8a7a62, 0.28));
  const fill = new THREE.DirectionalLight(0xffe6c4, 0.7);
  fill.position.set(-4, 16, 8);
  scene.add(fill);
  const globeLight = new THREE.PointLight(0xffc56a, 10, 20, 2);
  globeLight.position.set(0, 2.8, 0);
  scene.add(globeLight);
  const oculusLight = new THREE.PointLight(0xffe1a8, 8, 26, 2);
  oculusLight.position.set(0, 6.8, 0);
  scene.add(oculusLight);
  [-1.2, -0.6, 0, 0.6, 1.2].forEach((phi) => {
    const point = arcPoint(phi, 5.6);
    const uplight = new THREE.PointLight(0xe7c27a, 1.6, 9, 2);
    uplight.position.set(point.x, 3.2, point.z);
    scene.add(uplight);
  });
  const gateLight = new THREE.PointLight(0xf0d48a, 3.2, 14, 2);
  gateLight.position.set(0, 3.4, 4.2);
  scene.add(gateLight);
  const uploadLight = new THREE.PointLight(0xb9d7ff, 2.4, 10, 2);
  uploadLight.position.set(-6.4, 3.1, 5.2);
  scene.add(uploadLight);
  const uploadWarm = new THREE.PointLight(0xf0d48a, 1.8, 9, 2);
  uploadWarm.position.set(-7.2, 2.6, 4.2);
  scene.add(uploadWarm);

  return {
    update(time: number) {
      globe.rotation.y = time * 0.12;
      glow.rotation.y = time * 0.12;
      orbitA.rotation.z = time * 0.18;
      orbitB.rotation.z = -time * 0.14;
      fire.flames.forEach((flame, index) => {
        const flicker = 0.86 + Math.sin(time * (6.2 + index) + index * 1.4) * 0.16;
        flame.scale.y = flicker;
        flame.scale.x = 0.92 + Math.sin(time * (5.1 + index * 0.4)) * 0.08;
      });
      fire.light.intensity = 5.2 + Math.sin(time * 8.5) * 1.1;
    },
  };
}
