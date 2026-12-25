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

const DOME_RADIUS = 8.2;
const DOME_SQUASH = 0.62;
const DOME_SPRING = 4.55;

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
  while (next > 16 && ctx.measureText(line).width > maxWidth) {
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
  texture.anisotropy = 8;
  return texture;
}

function stoneFloorTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = "#2c313a";
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 3200; i++) {
      const x = (i * 73) % width;
      const y = (i * 41) % height;
      const shade = 38 + (i * 17) % 36;
      ctx.fillStyle = `rgba(${shade + 6}, ${shade + 8}, ${shade + 14}, 0.35)`;
      ctx.fillRect(x, y, 3 + (i % 6), 2 + (i % 4));
    }
    ctx.strokeStyle = "rgba(196, 164, 92, 0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (height / 18) * i);
      ctx.lineTo(width, (height / 18) * i + 8);
      ctx.stroke();
    }
  }, 1024, 1024);
}

function cofferTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = "#6a6258";
    ctx.fillRect(0, 0, width, height);
    const cols = 18;
    const rows = 8;
    const cw = width / cols;
    const ch = height / rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        const y = row * ch;
        ctx.fillStyle = "#4a443c";
        ctx.fillRect(x + 7, y + 7, cw - 14, ch - 14);
        ctx.fillStyle = "#5c564c";
        ctx.fillRect(x + 14, y + 14, cw - 28, ch - 28);
        ctx.strokeStyle = "#d4b46a";
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 5, y + 5, cw - 10, ch - 10);
        ctx.strokeStyle = "rgba(255, 226, 160, 0.45)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 12, y + 12, cw - 24, ch - 24);
      }
    }
  }, 1536, 768);
}

function fluteTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = "#1b2433";
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 16; i++) {
      const x = (i / 16) * width;
      const groove = ctx.createLinearGradient(x, 0, x + width / 16, 0);
      groove.addColorStop(0, "#121826");
      groove.addColorStop(0.45, "#2a3548");
      groove.addColorStop(1, "#151c2a");
      ctx.fillStyle = groove;
      ctx.fillRect(x, 0, width / 16, height);
    }
  }, 256, 512);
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

function wallPlaque(lines: string[], width: number, height: number) {
  const texture = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#10151c";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#d4b45e";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = "#f3e2b0";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    lines.forEach((line, index) => {
      fitLine(ctx, line, w - 80, index === 0 ? 54 : 34, index === 0 ? "700" : "500");
      ctx.fillText(line, 40, 70 + index * 70);
    });
  }, 1024, 420);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture }),
  );
}

function floorWords(line: string, width: number, depth: number) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth));
  const texture = canvasTexture((ctx) => {
    ctx.clearRect(0, 0, 2048, 256);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffe7a8";
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 8;
    fitLine(ctx, line, 1960, 100, "700");
    ctx.fillText(line, 1024, 128);
  }, 2048, 256);
  mesh.material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  return mesh;
}

function placeFloorText(mesh: THREE.Object3D, x: number, z: number, facingYaw: number) {
  const ahead = new THREE.Vector3(Math.sin(facingYaw), 0, -Math.cos(facingYaw));
  const normal = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(ahead, normal).normalize();
  mesh.position.set(x, 0.045, z);
  mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, ahead, normal));
}

function paintContinent(ctx: CanvasRenderingContext2D, points: [number, number][], fill: string) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "rgba(120, 72, 12, 0.7)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function earthTexture() {
  return canvasTexture((ctx, width, height) => {
    const ocean = ctx.createLinearGradient(0, 0, 0, height);
    ocean.addColorStop(0, "#7a4a10");
    ocean.addColorStop(0.5, "#a86a18");
    ocean.addColorStop(1, "#6a3c0c");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, width, height);
    const land = "#fff4cc";
    const landDeep = "#f0c86a";
    const sx = width / 1024;
    const sy = height / 512;
    const scale = (points: [number, number][]) => points.map(([x, y]) => [x * sx, y * sy] as [number, number]);
    paintContinent(ctx, scale([[150, 150], [250, 110], [340, 140], [370, 210], [330, 290], [250, 330], [170, 300], [130, 230]]), land);
    paintContinent(ctx, scale([[250, 330], [310, 350], [340, 430], [300, 500], [240, 470], [220, 390]]), landDeep);
    paintContinent(ctx, scale([[470, 120], [560, 100], [610, 150], [580, 210], [500, 220], [450, 170]]), land);
    paintContinent(ctx, scale([[500, 220], [590, 210], [640, 280], [610, 390], [540, 450], [480, 390], [460, 300]]), landDeep);
    paintContinent(ctx, scale([[620, 120], [760, 100], [900, 140], [960, 210], [900, 280], [760, 300], [640, 250], [600, 180]]), land);
    paintContinent(ctx, scale([[780, 300], [870, 310], [900, 370], [840, 410], [770, 370]]), landDeep);
    paintContinent(ctx, scale([[880, 390], [960, 380], [990, 430], [930, 470], [870, 440]]), land);
    paintContinent(ctx, scale([[40, 470], [980, 470], [980, 500], [40, 500]]), "#fff6d4");
    ctx.strokeStyle = "rgba(255, 236, 180, 0.28)";
    ctx.lineWidth = 2;
    for (let i = 1; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (height / 8) * i);
      ctx.lineTo(width, (height / 8) * i);
      ctx.stroke();
    }
    for (let i = 1; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo((width / 16) * i, 0);
      ctx.lineTo((width / 16) * i, height);
      ctx.stroke();
    }
  }, 2048, 1024);
}

function flameTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.clearRect(0, 0, width, height);
    const tongues: [number, number, number][] = [
      [0.5, 0.08, 0.22],
      [0.34, 0.28, 0.16],
      [0.66, 0.24, 0.15],
      [0.42, 0.18, 0.12],
      [0.58, 0.16, 0.12],
    ];
    tongues.forEach(([cx, tip, spread]) => {
      const glow = ctx.createRadialGradient(width * cx, height * 0.82, 4, width * cx, height * 0.55, width * spread * 1.8);
      glow.addColorStop(0, "rgba(255, 252, 230, 0.98)");
      glow.addColorStop(0.25, "rgba(255, 196, 70, 0.92)");
      glow.addColorStop(0.6, "rgba(255, 96, 18, 0.62)");
      glow.addColorStop(1, "rgba(90, 16, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(width * cx, height * tip);
      ctx.bezierCurveTo(width * (cx + spread), height * 0.38, width * (cx + spread * 0.8), height * 0.78, width * cx, height * 0.98);
      ctx.bezierCurveTo(width * (cx - spread * 0.8), height * 0.78, width * (cx - spread), height * 0.38, width * cx, height * tip);
      ctx.fill();
    });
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
    ctx.font = "600 34px Georgia, 'Times New Roman', serif";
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
      ctx.arc(width * 0.5, height * 0.58, 130, Math.PI, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const phi = Math.PI + ((i + 0.5) * Math.PI) / 12;
        ctx.beginPath();
        ctx.moveTo(width * 0.5 + Math.cos(phi) * 70, height * 0.58 + Math.sin(phi) * 70);
        ctx.lineTo(width * 0.5 + Math.cos(phi) * 130, height * 0.58 + Math.sin(phi) * 130);
        ctx.stroke();
      }
      ctx.fillStyle = "#f0d48a";
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.58, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (let i = 0; i < 5; i++) ctx.strokeRect(48, 100 + i * 52, width - 96, 36);
    }
  }, 1024, 640);
}

function hallPanelTexture(kind: "hearth" | "flame" | "tools") {
  return canvasTexture((ctx, width, height) => {
    const wash = ctx.createLinearGradient(0, 0, 0, height);
    wash.addColorStop(0, "#4a2c16");
    wash.addColorStop(1, "#1c100a");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#e0b45a";
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, width - 36, height - 36);
    ctx.fillStyle = "#f3d48a";
    ctx.font = "600 42px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    const title = kind === "hearth" ? "THE HEARTH" : kind === "flame" ? "CONTROLLED FIRE" : "FIRST TOOLS";
    ctx.fillText(title, width / 2, 78);
    if (kind === "flame") {
      const glow = ctx.createRadialGradient(width / 2, height * 0.62, 10, width / 2, height * 0.55, 170);
      glow.addColorStop(0, "rgba(255, 230, 150, 0.95)");
      glow.addColorStop(0.4, "rgba(255, 120, 30, 0.8)");
      glow.addColorStop(1, "rgba(80, 20, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(width / 2, height * 0.26);
      ctx.bezierCurveTo(width * 0.7, height * 0.48, width * 0.66, height * 0.8, width / 2, height * 0.88);
      ctx.bezierCurveTo(width * 0.34, height * 0.8, width * 0.3, height * 0.48, width / 2, height * 0.26);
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

function addVisitor(scene: THREE.Scene, x: number, z: number, yaw: number, coat: number) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = yaw;
  const cloth = new THREE.MeshStandardMaterial({ color: coat, roughness: 0.72, metalness: 0.04 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xc4a07a, roughness: 0.62 });
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.78, 8), cloth);
  legs.position.y = 0.39;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.62, 10), cloth);
  torso.position.y = 1.05;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), skin);
  head.position.y = 1.5;
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.52, 6), cloth);
  armL.position.set(-0.2, 1.02, 0);
  armL.rotation.z = 0.18;
  const armR = armL.clone();
  armR.position.x = 0.2;
  armR.rotation.z = -0.18;
  group.add(legs, torso, head, armL, armR);
  scene.add(group);
}

function addColumn(scene: THREE.Scene, x: number, z: number, stone: THREE.Material, gold: THREE.Material, goldBright: THREE.Material) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const fluteMap = fluteTexture();
  fluteMap.wrapS = THREE.RepeatWrapping;
  fluteMap.wrapT = THREE.RepeatWrapping;
  const columnStone = new THREE.MeshStandardMaterial({
    map: fluteMap,
    color: 0x6e7684,
    roughness: 0.42,
    metalness: 0.08,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 4.2, 32), columnStone);
  shaft.position.y = 2.38;
  group.add(shaft);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, 0.26, 24), gold);
  base.position.y = 0.13;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.12, 0.78), gold);
  plinth.position.y = 0.06;
  const lowerBand = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 28), goldBright);
  lowerBand.rotation.x = Math.PI / 2;
  lowerBand.position.y = 0.42;
  const midBand = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 28), goldBright);
  midBand.rotation.x = Math.PI / 2;
  midBand.position.y = 2.35;
  const upperBand = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.038, 8, 28), goldBright);
  upperBand.rotation.x = Math.PI / 2;
  upperBand.position.y = 4.22;
  const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.3, 0.32, 20), goldBright);
  capital.position.y = 4.52;
  const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, 0.74), gold);
  abacus.position.y = 4.74;
  group.add(base, plinth, lowerBand, midBand, upperBand, capital, abacus);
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
  const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.22, height, 0.46), stone);
  jamb.position.set(-opening / 2, height / 2, 0);
  const jambRight = jamb.clone();
  jambRight.position.x = opening / 2;
  const crown = new THREE.Mesh(new THREE.TorusGeometry(opening / 2, 0.08, 8, 28, Math.PI), gold);
  crown.rotation.z = Math.PI;
  crown.position.set(0, height, 0);
  const inner = new THREE.Mesh(
    new THREE.CircleGeometry(opening / 2 - 0.04, 20, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x2a1c10 }),
  );
  inner.position.set(0, height, -0.04);
  group.add(jamb, jambRight, crown, inner);
  if (label) {
    const sign = lintelSign(label, Math.min(2.2, opening + 0.3));
    sign.position.set(0, height + 0.38, 0.18);
    group.add(sign);
    [-1, 1].forEach((side) => {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, height, 12), stone);
      column.position.set(side * (opening / 2 + 0.3), height / 2, 0.08);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.14, 12), gold);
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

function addDisplayCase(
  parent: THREE.Object3D,
  angle: number,
  radius: number,
  gold: THREE.Material,
  glass: THREE.Material,
  artefact: THREE.Material,
) {
  const display = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.78, 0.46), gold);
  plinth.position.y = 0.39;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.15, 0.08), gold);
  frame.position.set(0, 1.38, -0.2);
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.08, 0.4), glass);
  cabinet.position.y = 1.36;
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.3), gold);
  shelf.position.y = 1.18;
  const relic = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), artefact);
  relic.position.set(-0.12, 1.32, 0);
  const relicB = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.2, 8), artefact);
  relicB.position.set(0.16, 1.32, 0.02);
  const relicC = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.1), artefact);
  relicC.position.set(0.02, 1.55, 0);
  display.add(plinth, frame, cabinet, shelf, relic, relicB, relicC);
  display.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
  display.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(-Math.sin(angle), 0, -Math.cos(angle)),
  );
  parent.add(display);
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

  const hallStone = new THREE.MeshStandardMaterial({
    color: 0x6a6258,
    roughness: 0.78,
    metalness: 0.04,
    side: THREE.BackSide,
  });
  const hallStoneFront = hallStone.clone();
  hallStoneFront.side = THREE.DoubleSide;

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(2.18, 56),
    new THREE.MeshStandardMaterial({ color: 0x4a453e, roughness: 0.34, metalness: 0.08 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.03;
  group.add(floor);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.22, 2.22, 3.7, 56, 1, true), hallStone);
  drum.position.y = 1.85;
  group.add(drum);
  const vault = new THREE.Mesh(
    new THREE.SphereGeometry(2.22, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    hallStone,
  );
  vault.scale.y = 0.52;
  vault.position.y = 3.55;
  group.add(vault);

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.045, 6, 24, Math.PI), gold);
    rib.rotation.y = angle;
    rib.position.y = 3.55;
    group.add(rib);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.4, 0.24), hallStoneFront);
    pier.position.set(Math.sin(angle) * 2.1, 1.7, Math.cos(angle) * 2.1);
    pier.rotation.y = angle;
    group.add(pier);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 18, Math.PI), gold);
    arch.position.set(Math.sin(angle) * 2.05, 2.55, Math.cos(angle) * 2.05);
    arch.rotation.y = angle + Math.PI / 2;
    group.add(arch);
  }

  const pitStone = new THREE.MeshStandardMaterial({ color: 0x7a7268, roughness: 0.9, metalness: 0.03 });
  const step = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.58, 0.16, 40), pitStone);
  step.position.y = 0.09;
  const pit = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.22, 0.38, 36), pitStone);
  pit.position.y = 0.3;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.09, 8, 40), pitStone);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.5;
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.94, 0.14, 28),
    new THREE.MeshStandardMaterial({ color: 0x2a221c, roughness: 0.92, emissive: 0x8a320c, emissiveIntensity: 0.7 }),
  );
  bowl.position.y = 0.48;
  group.add(step, pit, lip, bowl);

  const logMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.88, emissive: 0x6a2208, emissiveIntensity: 0.35 });
  const ember = new THREE.MeshStandardMaterial({ color: 0xff7a22, emissive: 0xff5a10, emissiveIntensity: 1.4, roughness: 0.6 });
  [[-0.28, 0.08, 0.4], [0.24, -0.14, -0.55], [0.02, 0.28, 1.15], [-0.08, -0.22, 0.2], [0.18, 0.16, 2.1]].forEach(([x, z, rot]) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.98, 10), logMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = rot;
    log.position.set(x, 0.6, z);
    group.add(log);
  });
  for (let i = 0; i < 8; i++) {
    const coal = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), ember);
    coal.position.set(Math.cos(i) * 0.28, 0.54, Math.sin(i * 1.7) * 0.24);
    group.add(coal);
  }

  const flameMap = flameTexture();
  const flames: THREE.Mesh[] = [];
  const flameMat = new THREE.MeshBasicMaterial({
    map: flameMap,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  [[0, 0, 0.95, 1.35], [-0.22, 0.12, 0.62, 1.05], [0.2, -0.1, 0.66, 1.1], [0.06, 0.2, 0.48, 0.86], [-0.1, -0.16, 0.44, 0.8]].forEach(([x, z, w, h]) => {
    const flame = new THREE.Mesh(new THREE.PlaneGeometry(w, h), flameMat);
    flame.position.set(x, 0.62 + h / 2, z);
    flames.push(flame);
    group.add(flame);
    const cross = flame.clone();
    cross.rotation.y = Math.PI / 2;
    flames.push(cross);
    group.add(cross);
  });

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.11, 14, 56),
    new THREE.MeshStandardMaterial({ color: 0xe0bc72, emissive: 0xffc56a, emissiveIntensity: 1.7, metalness: 0.55, roughness: 0.24 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 3.22;
  group.add(ring);
  const ringGlow = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.2, 10, 48),
    new THREE.MeshBasicMaterial({ color: 0xffd089, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  ringGlow.rotation.x = Math.PI / 2;
  ringGlow.position.y = 3.22;
  group.add(ringGlow);
  const ringInner = new THREE.Mesh(
    new THREE.CircleGeometry(1.22, 40),
    new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0.18 }),
  );
  ringInner.rotation.x = Math.PI / 2;
  ringInner.position.y = 3.2;
  group.add(ringInner);

  const rail = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.032, 8, 48),
    new THREE.MeshStandardMaterial({ color: 0xd4b06a, metalness: 0.62, roughness: 0.28, emissive: 0x6a4814, emissiveIntensity: 0.35 }),
  );
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.82;
  group.add(rail);
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.74, 8), gold);
    post.position.set(Math.cos(angle) * 1.78, 0.44, Math.sin(angle) * 1.78);
    group.add(post);
  }

  const panels: ["hearth" | "flame" | "tools", number][] = [
    ["hearth", 0.7],
    ["flame", 1.85],
    ["tools", 3.05],
    ["hearth", 4.25],
    ["flame", 5.35],
  ];
  panels.forEach(([kind, angle]) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.05, 0.72),
      new THREE.MeshStandardMaterial({
        map: hallPanelTexture(kind),
        emissive: 0x4a2810,
        emissiveIntensity: 0.4,
        roughness: 0.45,
      }),
    );
    panel.position.set(Math.sin(angle) * 2.08, 1.85, Math.cos(angle) * 2.08);
    panel.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(-Math.sin(angle), 0, -Math.cos(angle)),
    );
    group.add(panel);
  });

  const artefact = new THREE.MeshStandardMaterial({ color: 0xc4a574, roughness: 0.5 });
  [0.35, 1.15, 2.05, 3.55, 4.45, 5.25].forEach((angle) => addDisplayCase(group, angle, 1.92, gold, glass, artefact));

  const title = wallPlaque(["HALL 01 — FIRE", "PYROTECHNOLOGY & THE FIRST HARNESS"], 1.7, 0.58);
  title.position.set(-1.25, 2.15, -1.55);
  title.rotation.y = 0.7;
  group.add(title);

  const floorLabel = floorWords("HALL 01 — FIRE", 2.2, 0.42);
  floorLabel.position.set(-0.15, 0.07, 1.55);
  floorLabel.rotation.x = -Math.PI / 2;
  group.add(floorLabel);

  scene.add(group);

  const visitorA = arcPoint(phi + 0.12, 17.85);
  const visitorB = arcPoint(phi - 0.11, 17.7);
  addVisitor(scene, visitorA.x, visitorA.z, phi + 0.8, 0x3a4558);
  addVisitor(scene, visitorB.x, visitorB.z, phi - 0.6, 0x6a4a32);

  const light = new THREE.PointLight(0xff8a32, 8.4, 12, 2);
  light.position.set(center.x, 1.45, center.z);
  scene.add(light);
  const fill = new THREE.PointLight(0xffd7a0, 3.2, 10, 2);
  fill.position.set(center.x, 3.05, center.z);
  scene.add(fill);
  return { flames, light };
}

function buildDome(scene: THREE.Scene, stone: THREE.Material, gold: THREE.Material, goldBright: THREE.Material) {
  const dome = new THREE.Group();
  dome.position.y = DOME_SPRING;
  dome.scale.y = DOME_SQUASH;
  const cofferMap = cofferTexture();
  cofferMap.wrapS = THREE.RepeatWrapping;
  cofferMap.wrapT = THREE.ClampToEdgeWrapping;
  const domeStone = new THREE.MeshStandardMaterial({
    map: cofferMap,
    color: 0xe4dccb,
    emissive: 0x2a2418,
    emissiveIntensity: 0.12,
    side: THREE.BackSide,
    roughness: 0.62,
    metalness: 0.04,
  });
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(DOME_RADIUS, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2),
    domeStone,
  );
  dome.add(shell);

  const onShell = (lat: number, phi: number, inset = 0.18) => {
    const radius = DOME_RADIUS - inset;
    return new THREE.Vector3(
      Math.cos(phi) * Math.cos(lat) * radius,
      Math.sin(lat) * radius,
      Math.sin(phi) * Math.cos(lat) * radius,
    );
  };
  [0.18, 0.38, 0.58, 0.78, 0.98].forEach((lat) => {
    const ringR = Math.cos(lat) * (DOME_RADIUS - 0.2);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.04, 8, 80), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = Math.sin(lat) * (DOME_RADIUS - 0.16);
    dome.add(ring);
  });
  for (let meridian = 0; meridian < 24; meridian++) {
    const phi = (meridian / 24) * Math.PI * 2;
    let previous = onShell(0.08, phi);
    for (let step = 1; step <= 7; step++) {
      const next = onShell(0.08 + step * 0.16, phi);
      dome.add(strut(previous, next, 0.026, gold));
      previous = next;
    }
  }

  const oculus = new THREE.Group();
  oculus.position.y = DOME_RADIUS - 0.22;
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.07, 10, 40), goldBright);
  oculusRing.rotation.x = Math.PI / 2;
  oculus.add(oculusRing);
  for (let i = 0; i < 8; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.035, 0.035), goldBright);
    bar.rotation.y = (i / 8) * Math.PI;
    oculus.add(bar);
  }
  [0.38, 0.7].forEach((radius) => {
    const inner = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.025, 8, 28), goldBright);
    inner.rotation.x = Math.PI / 2;
    oculus.add(inner);
  });
  const oculusGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.0, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0.55 }),
  );
  oculusGlow.rotation.x = Math.PI / 2;
  oculusGlow.position.y = 0.04;
  oculus.add(oculusGlow);
  dome.add(oculus);
  scene.add(dome);

  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(DOME_RADIUS - 0.05, DOME_RADIUS + 0.08, 0.62, 56, 1, true),
    stone,
  );
  drum.position.y = DOME_SPRING - 0.22;
  scene.add(drum);
}

function addInteractiveTable(scene: THREE.Scene, x: number, z: number, kind: "route" | "map", gold: THREE.Material, navy: THREE.Material) {
  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.86, 0.1, 28), navy);
  table.position.set(x, 0.78, z);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.72, 12), gold);
  stem.position.set(x, 0.36, z);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.03, 8, 28), gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(x, 0.84, z);
  const top = new THREE.Mesh(
    new THREE.CircleGeometry(0.74, 28),
    new THREE.MeshStandardMaterial({
      map: diagramTexture(kind),
      emissive: 0x14555c,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    }),
  );
  top.rotation.x = -Math.PI / 2;
  top.position.set(x, 0.85, z);
  scene.add(table, stem, rim, top);
}

function addOrientationRoom(scene: THREE.Scene, gold: THREE.Material, goldBright: THREE.Material, navy: THREE.Material) {
  const panel = new THREE.MeshStandardMaterial({ color: 0x1a2740, roughness: 0.42, metalness: 0.18 });
  addBox(scene, ROOMS.upload.x0 + 0.04, ROOMS.upload.x0 + 0.12, ROOMS.upload.z0 + 0.1, ROOMS.upload.z1 - 0.1, 3.5, panel, 1.85);
  addBox(scene, ROOMS.upload.x1 - 0.12, ROOMS.upload.x1 - 0.04, ROOMS.upload.z0 + 0.1, 3.4, 3.5, panel, 1.85);
  addBox(scene, ROOMS.upload.x0 + 0.1, ROOMS.upload.x1 - 0.1, ROOMS.upload.z0 + 0.04, ROOMS.upload.z0 + 0.12, 3.5, panel, 1.85);

  const cove = new THREE.Mesh(
    new THREE.BoxGeometry(ROOMS.upload.x1 - ROOMS.upload.x0 - 0.3, 0.06, 0.08),
    goldBright,
  );
  cove.position.set((ROOMS.upload.x0 + ROOMS.upload.x1) / 2, 3.62, ROOMS.upload.z0 + 0.22);
  scene.add(cove);

  const sign = wallPlaque(["14", "UPLOAD-01", "ORIENTATION"], 1.15, 0.85);
  sign.position.set(ROOMS.upload.x0 + 0.16, 2.85, 4.15);
  sign.rotation.y = Math.PI / 2;
  scene.add(sign);

  const screens: [number, number, number, number, "route" | "map" | "civilisation" | "purpose"][] = [
    [-9.78, 2.05, 3.35, Math.PI / 2, "map"],
    [-9.78, 2.05, 6.35, Math.PI / 2, "purpose"],
    [-7.55, 2.15, 2.32, 0, "route"],
    [-4.55, 2.15, 2.32, 0, "civilisation"],
  ];
  screens.forEach(([x, y, z, rot, kind]) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.28, 1.42, 0.08), gold);
    frame.position.set(x, y, z);
    frame.rotation.y = rot;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.12, 1.26),
      new THREE.MeshStandardMaterial({
        map: diagramTexture(kind),
        emissive: 0x0e3a44,
        emissiveIntensity: 0.75,
        roughness: 0.32,
      }),
    );
    screen.position.set(x + (rot === 0 ? 0 : 0.06), y, z + (rot === 0 ? 0.06 : 0));
    screen.rotation.y = rot;
    scene.add(frame, screen);
  });

  addInteractiveTable(scene, -8.35, 4.55, "map", gold, navy);
  addInteractiveTable(scene, -5.15, 5.35, "route", gold, navy);
  addVisitor(scene, -8.7, 4.05, 0.4, 0x2c3a52);
  addVisitor(scene, -7.85, 4.15, -0.3, 0x5a4634);
  addVisitor(scene, -5.55, 4.85, 0.2, 0x3d4a3a);
  addVisitor(scene, -4.7, 5.55, -0.8, 0x4a3a48);
}

function addDpmGate(scene: THREE.Scene, gold: THREE.Material, goldBright: THREE.Material, navy: THREE.Material) {
  const arch = new THREE.Group();
  const pier = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.55, 0.7), navy);
  pier.position.set(-2.35, 1.78, 0);
  const pierRight = pier.clone();
  pierRight.position.x = 2.35;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.62, 0.78), goldBright);
  trim.position.set(-2.02, 1.81, 0.02);
  const trimRight = trim.clone();
  trimRight.position.x = 2.02;
  const crown = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.14, 12, 40, Math.PI), goldBright);
  crown.rotation.z = Math.PI;
  crown.position.set(0, 3.52, 0.02);
  const innerCrown = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.05, 8, 36, Math.PI), gold);
  innerCrown.rotation.z = Math.PI;
  innerCrown.position.set(0, 3.52, 0.08);
  const header = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.62, 0.28), navy);
  header.position.set(0, 4.28, 0.08);
  const headerTrim = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.08, 0.32), goldBright);
  headerTrim.position.set(0, 4.62, 0.08);
  const titleTex = canvasTexture((ctx) => {
    ctx.fillStyle = "#142033";
    ctx.fillRect(0, 0, 1024, 160);
    ctx.strokeStyle = "#e4c56a";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 1004, 140);
    ctx.fillStyle = "#f6e7b4";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fitLine(ctx, "DPM CONTROL GATE", 940, 64, "700");
    ctx.fillText("DPM CONTROL GATE", 512, 84);
  }, 1024, 160);
  const title = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.46),
    new THREE.MeshBasicMaterial({ map: titleTex }),
  );
  title.position.set(0, 4.28, 0.24);
  const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.45, 0.16), navy);
  leftPanel.position.set(-3.15, 1.72, 0);
  const rightPanel = leftPanel.clone();
  rightPanel.position.x = 3.15;
  const lattice = (x: number) => {
    const group = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.8, 0.03), gold);
      bar.position.set(x, 1.7, -0.28 + i * 0.14);
      group.add(bar);
    }
    return group;
  };
  arch.add(pier, pierRight, trim, trimRight, crown, innerCrown, header, headerTrim, title, leftPanel, rightPanel, lattice(-3.15), lattice(3.15));
  arch.position.set(0, 0, 2.12);
  scene.add(arch);
}

export function buildHorseshoe(scene: THREE.Scene): HorseshoeRig {
  const floorMap = stoneFloorTexture();
  floorMap.wrapS = THREE.RepeatWrapping;
  floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 6);
  const courtFloor = new THREE.MeshStandardMaterial({ map: floorMap, color: 0xc4c0b6, roughness: 0.26, metalness: 0.05 });
  const aisleFloor = new THREE.MeshStandardMaterial({ color: 0x3a342e, roughness: 0.4, metalness: 0.06 });
  const hallFloor = new THREE.MeshStandardMaterial({ color: 0x4a433c, roughness: 0.42, metalness: 0.06 });
  const blockFloor = new THREE.MeshStandardMaterial({ map: floorMap, color: 0x8d97a8, roughness: 0.24, metalness: 0.08 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x8a8478, roughness: 0.62, metalness: 0.03 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x243552, roughness: 0.42, metalness: 0.08 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc4a15a, emissive: 0x4a3010, emissiveIntensity: 0.28, metalness: 0.45, roughness: 0.32 });
  const goldBright = new THREE.MeshStandardMaterial({ color: 0xe8cc78, emissive: 0x8a5a16, emissiveIntensity: 0.45, metalness: 0.42, roughness: 0.26 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x161c26, roughness: 0.88, metalness: 0.05, side: THREE.DoubleSide });
  const glass = new THREE.MeshStandardMaterial({
    color: 0xd5ebe4,
    roughness: 0.04,
    metalness: 0.08,
    transparent: true,
    opacity: 0.26,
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
  const entablature = new THREE.Mesh(new THREE.TorusGeometry(7.05, 0.09, 8, 56, Math.PI), gold);
  entablature.rotation.x = Math.PI / 2;
  entablature.rotation.z = Math.PI;
  entablature.position.y = 4.82;
  scene.add(entablature);

  addDpmGate(scene, gold, goldBright, navy);
  addOrientationRoom(scene, gold, goldBright, navy);

  const map = earthTexture();
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(1.28, 96, 64),
    new THREE.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: 0xffe2a0,
      emissiveIntensity: 0.62,
      roughness: 0.48,
      metalness: 0.04,
    }),
  );
  globe.position.set(0, 2.85, 0);
  scene.add(globe);
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.42, 32, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffc56a,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.copy(globe.position);
  scene.add(glow);
  const orbitA = new THREE.Mesh(
    new THREE.TorusGeometry(1.58, 0.018, 8, 72),
    new THREE.MeshStandardMaterial({ color: 0xf0d48a, emissive: 0xffc56a, emissiveIntensity: 1.2, metalness: 0.4, roughness: 0.25 }),
  );
  orbitA.rotation.x = 1.15;
  orbitA.rotation.y = 0.35;
  orbitA.position.copy(globe.position);
  const orbitB = orbitA.clone();
  orbitB.rotation.x = 1.35;
  orbitB.rotation.y = -0.7;
  const orbitC = orbitA.clone();
  orbitC.rotation.x = 0.55;
  orbitC.rotation.z = 0.4;
  scene.add(orbitA, orbitB, orbitC);

  const voidFace = new THREE.Mesh(
    new THREE.CircleGeometry(1.42, 40),
    new THREE.MeshBasicMaterial({ color: 0x1a1008 }),
  );
  voidFace.rotation.x = -Math.PI / 2;
  voidFace.position.y = 0.03;
  scene.add(voidFace);
  const wellGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.28, 32),
    new THREE.MeshBasicMaterial({ color: 0xff8a32, transparent: true, opacity: 0.35 }),
  );
  wellGlow.rotation.x = -Math.PI / 2;
  wellGlow.position.y = 0.04;
  scene.add(wellGlow);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.07, 8, 48), gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.08;
  scene.add(rim);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.03, 8, 48), goldBright);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.98;
  scene.add(rail);
  for (let postIndex = 0; postIndex < 20; postIndex++) {
    const angle = (postIndex / 20) * Math.PI * 2;
    const baluster = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), gold);
    baluster.position.set(Math.cos(angle) * 1.68, 0.52, Math.sin(angle) * 1.68);
    scene.add(baluster);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.82), glass);
    pane.position.set(Math.cos(angle + 0.15) * 1.68, 0.52, Math.sin(angle + 0.15) * 1.68);
    pane.lookAt(0, 0.52, 0);
    scene.add(pane);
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
  [2.6, 4.4, 6.3].forEach((radius) => {
    const inlay = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.028, 8, 56), gold);
    inlay.rotation.x = Math.PI / 2;
    inlay.position.y = 0.04;
    scene.add(inlay);
  });

  const consoleDesk = new THREE.Group();
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.62, 0.7), navy);
  desk.position.y = 0.34;
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.07, 0.82), gold);
  deskTop.position.y = 0.68;
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.38, 0.04),
    new THREE.MeshStandardMaterial({
      map: diagramTexture("map"),
      emissive: 0x14555c,
      emissiveIntensity: 0.75,
      roughness: 0.28,
    }),
  );
  screen.position.set(0, 0.92, 0.18);
  screen.rotation.x = -0.42;
  consoleDesk.add(desk, deskTop, screen);
  consoleDesk.position.set(0.15, 0, -4.55);
  scene.add(consoleDesk);

  [
    [-2.3, -1.4, 0.4, 0x2c384c],
    [2.2, -1.5, -0.3, 0x4a3a2c],
    [-1.8, 1.6, 2.6, 0x3a4550],
    [1.9, 1.5, -2.5, 0x5a4638],
    [-3.4, -3.2, 0.6, 0x33404a],
    [3.2, -3.0, -0.5, 0x403848],
  ].forEach(([x, z, yaw, coat]) => addVisitor(scene, x, z, yaw, coat));

  const wayfinding = floorWords("UPLOAD-01 ORIENTATION  →  WAYFINDING", 5.6, 0.62);
  placeFloorText(wayfinding, -0.55, 6.55, -0.2);
  scene.add(wayfinding);
  const concourseHere = floorWords("BLOCK A CONCOURSE  →", 4.6, 0.5);
  placeFloorText(concourseHere, -0.7, 6.05, -0.2);
  scene.add(concourseHere);
  const concourseLoop = floorWords("BLOCK A CONCOURSE", 6.2, 0.5);
  placeFloorText(concourseLoop, 0, 9.95, Math.PI);
  scene.add(concourseLoop);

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
  const hallFloorMark = floorWords("HALL 01 — FIRE", 2.1, 0.4);
  const hallMarkAt = arcPoint(HALLS[0].phi, 16.15);
  placeFloorText(hallFloorMark, hallMarkAt.x, hallMarkAt.z, -HALLS[0].phi);
  scene.add(hallFloorMark);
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

  scene.add(new THREE.HemisphereLight(0xf0e6d2, 0x6a5840, 1.55));
  scene.add(new THREE.AmbientLight(0xd8c8a8, 0.62));
  const fill = new THREE.DirectionalLight(0xffe6c4, 1.15);
  fill.position.set(-4, 16, 8);
  scene.add(fill);
  const globeLight = new THREE.PointLight(0xffc56a, 10, 22, 2);
  globeLight.position.set(0, 3.0, 0);
  scene.add(globeLight);
  const oculusLight = new THREE.PointLight(0xffe1a8, 12, 28, 2);
  oculusLight.position.set(0, 7.2, 0);
  scene.add(oculusLight);
  const courtFill = new THREE.PointLight(0xffe0b0, 6, 18, 2);
  courtFill.position.set(0, 3.8, -2.2);
  scene.add(courtFill);
  [-1.2, -0.6, 0, 0.6, 1.2].forEach((phi) => {
    const point = arcPoint(phi, 5.6);
    const uplight = new THREE.PointLight(0xe7c27a, 2.4, 12, 2);
    uplight.position.set(point.x, 3.4, point.z);
    scene.add(uplight);
  });
  [-1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35].forEach((phi) => {
    const point = arcPoint(phi, 7.6);
    const wallLight = new THREE.PointLight(0xffe2b4, 3.4, 9, 2);
    wallLight.position.set(point.x, 2.8, point.z);
    scene.add(wallLight);
  });
  const gateLight = new THREE.PointLight(0xf0d48a, 4.2, 16, 2);
  gateLight.position.set(0, 3.6, 4.4);
  scene.add(gateLight);
  const uploadLight = new THREE.PointLight(0xb9d7ff, 3.1, 12, 2);
  uploadLight.position.set(-6.4, 3.2, 5.2);
  scene.add(uploadLight);
  const uploadWarm = new THREE.PointLight(0xf0d48a, 2.4, 10, 2);
  uploadWarm.position.set(-7.2, 2.7, 4.2);
  scene.add(uploadWarm);

  return {
    update(time: number) {
      globe.rotation.y = time * 0.12;
      glow.rotation.y = time * 0.12;
      orbitA.rotation.z = time * 0.18;
      orbitB.rotation.z = -time * 0.14;
      orbitC.rotation.y = time * 0.1;
      fire.flames.forEach((flame, index) => {
        const flicker = 0.86 + Math.sin(time * (6.2 + index) + index * 1.4) * 0.16;
        flame.scale.y = flicker;
        flame.scale.x = 0.92 + Math.sin(time * (5.1 + index * 0.4)) * 0.08;
      });
      fire.light.intensity = 7.2 + Math.sin(time * 8.5) * 1.3;
    },
  };
}
