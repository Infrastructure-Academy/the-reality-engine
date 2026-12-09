/**
 * EH1 halls 1 and 2, modelled in Three.js.
 * Stone, fire, foliage, and visitors are generated here.
 * Outline photographs and films are not used as textures.
 */

import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  BoxGeometry,
  CircleGeometry,
  ClampToEdgeWrapping,
  Color,
  CylinderGeometry,
  DoubleSide,
  Fog,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Quaternion,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SpotLight,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  BEDS,
  EYE_HEIGHT,
  FIGURES,
  SPECIMENS,
  TREE,
  TREE_ROOM,
  spawnFor,
  stepEh1,
  type Eh1Body,
  type HallId,
} from "@shared/eh1Layout";

export type Eh1Handle = {
  stop: () => void;
  hold: (control: "forward" | "back" | "left" | "right" | "lookLeft" | "lookRight", down: boolean) => void;
  look: (dx: number, dy: number) => void;
  stick: (x: number, y: number) => void;
};

const FLAME_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FLAME_FRAG = `
uniform float uTime;
varying vec2 vUv;
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
void main() {
  vec2 uv = vUv;
  float rise = uv.y * 3.2 - uTime * 1.7;
  float n = noise(vec2(uv.x * 3.4, rise));
  n += 0.55 * noise(vec2(uv.x * 7.0 + uTime * 0.4, rise * 1.8));
  n += 0.25 * noise(vec2(uv.x * 15.0 - uTime, rise * 3.0));
  float side = smoothstep(0.0, 0.22, uv.x) * smoothstep(1.0, 0.78, uv.x);
  float tongue = smoothstep(0.28, 0.72, n);
  float tip = smoothstep(1.05, 0.15, uv.y + (n - 0.5) * 0.45);
  float alpha = tongue * side * tip;
  vec3 hot = vec3(1.0, 0.93, 0.62);
  vec3 mid = vec3(1.0, 0.46, 0.08);
  vec3 edge = vec3(0.55, 0.05, 0.01);
  vec3 col = mix(edge, mid, smoothstep(0.0, 0.45, uv.y));
  col = mix(col, hot, smoothstep(0.55, 0.95, n) * (1.0 - uv.y));
  if (alpha < 0.04) discard;
  gl_FragColor = vec4(col * vec3(1.0, 0.82, 0.45), alpha * 0.62);
}
`;

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number): number {
  let f = 0;
  let a = 0.5;
  let px = x;
  let py = y;
  for (let i = 0; i < 4; i += 1) {
    f += a * valueNoise(px, py);
    px = px * 2.03 + 1.7;
    py = py * 2.03 + 9.2;
    a *= 0.5;
  }
  return f;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Maps = { map: CanvasTexture; normal: CanvasTexture; rough: CanvasTexture };

function finishTexture(texture: CanvasTexture, color: boolean, repeat: number): void {
  texture.colorSpace = color ? SRGBColorSpace : NoColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.needsUpdate = true;
}

function mapsFromHeight(canvas: HTMLCanvasElement, height: Float32Array, repeat: number, relief: number): Maps {
  const size = canvas.width;
  const normalCanvas = document.createElement("canvas");
  normalCanvas.width = size;
  normalCanvas.height = size;
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const nctx = normalCanvas.getContext("2d");
  const rctx = roughCanvas.getContext("2d");
  if (!nctx || !rctx) throw new Error("Could not draw a surface map.");
  const normalImg = nctx.createImageData(size, size);
  const roughImg = rctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;
      const dx = height[y * size + xp] - height[y * size + xm];
      const dy = height[yp * size + x] - height[ym * size + x];
      let nx = -dx * relief;
      let ny = -dy * relief;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;
      const i = (y * size + x) * 4;
      normalImg.data[i] = (nx * 0.5 + 0.5) * 255;
      normalImg.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      normalImg.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      normalImg.data[i + 3] = 255;
      const rough = clampByte(210 - height[y * size + x] * 90);
      roughImg.data[i] = rough;
      roughImg.data[i + 1] = rough;
      roughImg.data[i + 2] = rough;
      roughImg.data[i + 3] = 255;
    }
  }
  nctx.putImageData(normalImg, 0, 0);
  rctx.putImageData(roughImg, 0, 0);
  const map = new CanvasTexture(canvas);
  const normal = new CanvasTexture(normalCanvas);
  const rough = new CanvasTexture(roughCanvas);
  finishTexture(map, true, repeat);
  finishTexture(normal, false, repeat);
  finishTexture(rough, false, repeat);
  return { map, normal, rough };
}

function stoneMaps(size: number, tint: [number, number, number], cracks: boolean, repeat: number): Maps {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw stone.");
  const image = ctx.createImageData(size, size);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const v = y / size;
      const h = fbm(u * 6.4, v * 6.4) * 0.65 + fbm(u * 17.0, v * 15.0) * 0.35;
      const pit = fbm(u * 28.0 + 4.0, v * 28.0);
      const shade = 0.62 + h * 0.42 - (pit > 0.78 ? 0.16 : 0);
      const i = (y * size + x) * 4;
      image.data[i] = clampByte(tint[0] * shade);
      image.data[i + 1] = clampByte(tint[1] * shade);
      image.data[i + 2] = clampByte(tint[2] * shade);
      image.data[i + 3] = 255;
      height[y * size + x] = h * 0.45 + (cracks ? pit * 0.12 : 0);
    }
  }
  ctx.putImageData(image, 0, 0);
  return mapsFromHeight(canvas, height, repeat, 1.15);
}

function barkMaps(): Maps {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw bark.");
  const image = ctx.createImageData(size, size);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const v = y / size;
      const ridge = Math.abs(Math.sin(u * 46 + fbm(u * 3, v * 8) * 5));
      const pore = fbm(u * 18, v * 6);
      const lichen = fbm(u * 3 + 4, v * 3) > 0.72 ? 1 : 0;
      const h = ridge * 0.65 + pore * 0.25;
      const i = (y * size + x) * 4;
      image.data[i] = clampByte(78 + ridge * 50 - (1 - pore) * 20 + lichen * 10);
      image.data[i + 1] = clampByte(48 + ridge * 28 + lichen * 28);
      image.data[i + 2] = clampByte(28 + ridge * 12 + lichen * 14);
      image.data[i + 3] = 255;
      height[y * size + x] = h;
    }
  }
  ctx.putImageData(image, 0, 0);
  return mapsFromHeight(canvas, height, 1, 3.4);
}

function leafTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw a leaf.");
  ctx.clearRect(0, 0, 128, 160);
  ctx.translate(64, 80);
  ctx.fillStyle = "#6eae45";
  ctx.beginPath();
  ctx.moveTo(0, -70);
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18;
    const y = -70 + t * 140;
    const serr = i % 2 === 0 ? 28 : 22;
    const width = Math.sin(t * Math.PI) * serr;
    ctx.lineTo(width, y);
  }
  for (let i = 18; i >= 0; i -= 1) {
    const t = i / 18;
    const y = -70 + t * 140;
    const serr = i % 2 === 0 ? 28 : 22;
    const width = Math.sin(t * Math.PI) * serr;
    ctx.lineTo(-width, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#f4ffe2";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(0, -62);
  ctx.stroke();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function glowTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw the fire glow.");
  const glow = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  glow.addColorStop(0, "rgba(255,244,210,1)");
  glow.addColorStop(0.25, "rgba(255,170,60,0.85)");
  glow.addColorStop(0.6, "rgba(255,80,10,0.25)");
  glow.addColorStop(1, "rgba(255,40,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function labelTexture(text: string): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not letter a specimen.");
  ctx.fillStyle = "#3a2c1c";
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = "#c8a15a";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 80);
  ctx.fillStyle = "#f6e7c4";
  ctx.font = "600 40px Palatino, Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 50);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function paintPanel(kind: 1 | 2 | 3): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not paint the cave wall.");
  const ground = ctx.createLinearGradient(0, 0, 0, 576);
  ground.addColorStop(0, "#6d5844");
  ground.addColorStop(0.5, "#8a6a4c");
  ground.addColorStop(1, "#5c4636");
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, 1024, 576);
  ctx.save();
  ctx.translate(512, 300);
  ctx.scale(1.85, 1.85);
  ctx.translate(-512, -300);
  for (let i = 0; i < 1800; i += 1) {
    const x = (i * 97) % 1024;
    const y = (i * 53) % 576;
    ctx.fillStyle = i % 3 === 0 ? "rgba(40,24,16,0.18)" : "rgba(230,200,150,0.08)";
    ctx.fillRect(x, y, 3 + (i % 5), 2);
  }
  const ochre = "#9a3d22";
  const charcoal = "#241910";
  const clay = "#d7c09a";
  const animals = kind === 1 ? charcoal : kind === 2 ? ochre : charcoal;
  const ox = (x: number, y: number, s: number, flip: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip, 1);
    ctx.fillStyle = animals;
    ctx.beginPath();
    ctx.ellipse(0, 0, 78 * s, 36 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(78 * s, -8 * s, 26 * s, 18 * s, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5 * s;
    ctx.strokeStyle = animals;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(86 * s, -22 * s);
    ctx.quadraticCurveTo(120 * s, -70 * s, 70 * s, -48 * s);
    ctx.moveTo(70 * s, -18 * s);
    ctx.quadraticCurveTo(40 * s, -66 * s, 96 * s, -40 * s);
    ctx.stroke();
    for (const lx of [-40, -14, 18, 42]) {
      ctx.fillRect(lx * s, 22 * s, 9 * s, 40 * s);
    }
    ctx.beginPath();
    ctx.moveTo(-70 * s, -8 * s);
    ctx.quadraticCurveTo(-110 * s, -20 * s, -96 * s, 8 * s);
    ctx.stroke();
    ctx.restore();
  };
  const deer = (x: number, y: number, s: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = kind === 3 ? ochre : clay;
    ctx.beginPath();
    ctx.ellipse(0, 0, 48 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(46 * s, -16 * s, 12 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(48 * s, -24 * s);
    ctx.lineTo(40 * s, -48 * s);
    ctx.moveTo(48 * s, -24 * s);
    ctx.lineTo(62 * s, -46 * s);
    ctx.stroke();
    for (const lx of [-24, -6, 12, 26]) ctx.fillRect(lx * s, 12 * s, 5 * s, 28 * s);
    ctx.restore();
  };
  const hunter = (x: number, y: number, s: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4 * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, -48 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-6 * s, -40 * s, 12 * s, 30 * s);
    ctx.beginPath();
    ctx.moveTo(-2 * s, -8 * s);
    ctx.lineTo(-16 * s, 28 * s);
    ctx.moveTo(2 * s, -8 * s);
    ctx.lineTo(14 * s, 26 * s);
    ctx.moveTo(-4 * s, -30 * s);
    ctx.lineTo(-28 * s, -8 * s);
    ctx.moveTo(4 * s, -28 * s);
    ctx.lineTo(46 * s, -52 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(46 * s, -52 * s);
    ctx.lineTo(62 * s, -46 * s);
    ctx.stroke();
    ctx.restore();
  };
  const hand = (x: number, y: number, s: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, 12 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 4; i += 1) {
      ctx.save();
      ctx.translate(-14 * s + i * 9 * s, -6 * s);
      ctx.rotate((i - 1.5) * 0.12);
      ctx.fillRect(-3 * s, -28 * s, 7 * s, 30 * s);
      ctx.beginPath();
      ctx.arc(0, -28 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(-16 * s, 8 * s);
    ctx.rotate(0.9);
    ctx.fillRect(-3 * s, -18 * s, 6 * s, 18 * s);
    ctx.restore();
    ctx.restore();
  };
  if (kind === 1) {
    ox(250, 280, 1.15, 1);
    ox(620, 300, 1.35, -1);
    deer(470, 250, 0.8);
    hunter(400, 360, 1.3, charcoal);
    hunter(780, 340, 1.05, ochre);
    hand(120, 150, 1.4, ochre);
    hand(860, 160, 1.2, clay);
    hand(940, 420, 1, ochre);
  } else if (kind === 2) {
    ox(200, 310, 0.9, 1);
    deer(420, 260, 1.2);
    deer(680, 280, 1);
    hunter(300, 340, 1.15, charcoal);
    hunter(860, 360, 1.25, charcoal);
    hand(140, 140, 1.5, clay);
    hand(520, 150, 1.1, ochre);
    hand(760, 430, 1.2, ochre);
  } else {
    deer(180, 280, 1.15);
    deer(400, 250, 0.95);
    ox(700, 310, 1.2, -1);
    hunter(520, 370, 1.2, ochre);
    hand(90, 160, 1.3, ochre);
    hand(300, 140, 1.1, clay);
    hand(900, 180, 1.4, ochre);
    hand(820, 430, 1, clay);
  }
  ctx.restore();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

function woodlandTexture(seed: number): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not paint the tree hall.");
  const rng = mulberry32(seed);
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, "#1c3d32");
  sky.addColorStop(0.55, "#3e6a3a");
  sky.addColorStop(1, "#1a2414");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 400);
  ctx.fillStyle = "#24301c";
  ctx.fillRect(0, 280, 640, 120);
  for (let i = 0; i < 7; i += 1) {
    const x = 40 + i * 90 + rng() * 20;
    ctx.fillStyle = "#142016";
    ctx.fillRect(x, 180, 14, 140);
    ctx.fillStyle = i % 2 ? "#2f6b34" : "#3e8a40";
    ctx.beginPath();
    ctx.arc(x + 7, 170, 48 + rng() * 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8dbe55";
    ctx.beginPath();
    ctx.arc(x + 16, 150, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function standard(maps: Maps, roughness: number): MeshStandardMaterial {
  return new MeshStandardMaterial({
    map: maps.map,
    normalMap: maps.normal,
    roughnessMap: maps.rough,
    roughness,
    metalness: 0.04,
    normalScale: new Vector2(1, 1),
  });
}

export function mountEh1(
  canvas: HTMLCanvasElement,
  onHall: (hall: HallId) => void,
  reducedMotion: boolean,
): Eh1Handle {
  const params = new URLSearchParams(window.location.search);
  let body: Eh1Body = spawnFor(params.get("hall") === "tree" ? "tree" : "fire");

  const scene = new Scene();
  scene.background = new Color(0x100c09);
  scene.fog = new Fog(0x140e0b, 16, 38);
  scene.add(new AmbientLight(0x2a1c14, 0.18));

  const caveMaps = stoneMaps(512, [168, 146, 118], true, 2.2);
  const floorMaps = stoneMaps(512, [96, 84, 70], true, 2.2);
  const flagMaps = stoneMaps(256, [128, 116, 96], false, 1);
  const soilMaps = stoneMaps(256, [78, 58, 36], false, 1);
  const bark = barkMaps();
  const wallMat = standard(caveMaps, 0.94);
  wallMat.side = DoubleSide;
  const floorMat = standard(floorMaps, 0.42);
  floorMat.color = new Color(0xb9a28c);
  const flagMat = standard(flagMaps, 0.72);
  const soilMat = standard(soilMaps, 0.96);
  const barkMat = standard(bark, 0.9);
  barkMat.color = new Color(0xc8a07a);

  const disposables: { dispose: () => void }[] = [wallMat, floorMat, flagMat, soilMat, barkMat];

  const add = (mesh: Mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };

  const caveGeo = new CylinderGeometry(7.7, 8.05, 6.7, 48, 10, true, Math.PI / 2 + 0.4, Math.PI * 2 - 0.8);
  const cavePos = caveGeo.attributes.position;
  for (let i = 0; i < cavePos.count; i += 1) {
    const x = cavePos.getX(i);
    const y = cavePos.getY(i);
    const z = cavePos.getZ(i);
    const len = Math.hypot(x, z) || 1;
    const n = fbm(x * 0.33 + 1.2, y * 0.38) + 0.4 * fbm(z * 0.8, y * 0.7);
    const push = (n - 0.32) * 0.7;
    cavePos.setX(i, (x / len) * (len + push));
    cavePos.setZ(i, (z / len) * (len + push));
  }
  const caveIndex = caveGeo.index;
  if (caveIndex) {
    for (let i = 0; i < caveIndex.count; i += 3) {
      const a = caveIndex.getX(i);
      const c = caveIndex.getX(i + 2);
      caveIndex.setX(i, c);
      caveIndex.setX(i + 2, a);
    }
  }
  caveGeo.computeVertexNormals();
  const caveWall = add(new Mesh(caveGeo, wallMat));
  caveWall.position.y = 3.35;

  const caveFloor = add(new Mesh(new CircleGeometry(8.05, 48), floorMat));
  caveFloor.rotation.x = -Math.PI / 2;
  caveFloor.position.y = 0;
  caveFloor.receiveShadow = true;
  caveFloor.castShadow = false;

  const soffit = new Mesh(new RingGeometry(3.15, 8.15, 56), wallMat);
  soffit.rotation.x = Math.PI / 2;
  soffit.position.y = 6.55;
  soffit.receiveShadow = true;
  scene.add(soffit);
  for (let i = 0; i < 4; i += 1) {
    const ring = add(new Mesh(new TorusGeometry(3.25 - i * 0.38, 0.07, 8, 56), wallMat));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 6.62 + i * 0.28;
  }
  const oculus = new Mesh(
    new CircleGeometry(2.15, 36),
    new MeshStandardMaterial({ color: 0x6a3a22, emissive: 0xffb060, emissiveIntensity: 0.85, roughness: 0.55 }),
  );
  oculus.rotation.x = Math.PI / 2;
  oculus.position.y = 7.7;
  scene.add(oculus);

  const recessLight = new PointLight(0xffb27a, 6, 8, 2);
  recessLight.position.set(0, 7.1, 0);
  scene.add(recessLight);

  const artMat = (kind: 1 | 2 | 3) => {
    const map = paintPanel(kind);
    disposables.push(map);
    return new MeshStandardMaterial({ map, roughness: 0.78, metalness: 0.02 });
  };
  const placeArt = (kind: 1 | 2 | 3, angle: number) => {
    const radius = 6.45;
    const art = add(new Mesh(new PlaneGeometry(6.2, 3.35), artMat(kind)));
    art.position.set(Math.cos(angle) * radius, 2.45, Math.sin(angle) * radius);
    art.rotation.y = Math.atan2(-Math.cos(angle), -Math.sin(angle));
    const spot = new SpotLight(0xffc49a, 28, 14, 0.7, 0.5, 1.4);
    spot.position.set(Math.cos(angle) * 3.2, 4.3, Math.sin(angle) * 3.2);
    spot.target.position.copy(art.position);
    scene.add(spot);
    scene.add(spot.target);
  };
  placeArt(1, -Math.PI / 2);
  placeArt(2, Math.PI);
  placeArt(3, -0.95);

  const pitWall = add(new Mesh(new CylinderGeometry(2.58, 2.7, 0.86, 40, 1, true), wallMat));
  pitWall.position.y = 0.43;
  const pitLip = add(new Mesh(new RingGeometry(2.16, 2.64, 40), wallMat));
  pitLip.rotation.x = -Math.PI / 2;
  pitLip.position.y = 0.86;
  const pitFloor = new Mesh(
    new CircleGeometry(2.14, 32),
    new MeshStandardMaterial({ color: 0x1a0c08, emissive: 0x6a220c, emissiveIntensity: 0.6, roughness: 0.9 }),
  );
  pitFloor.rotation.x = -Math.PI / 2;
  pitFloor.position.y = 0.2;
  pitFloor.receiveShadow = true;
  scene.add(pitFloor);
  const rimMat = new MeshStandardMaterial({
    color: 0x5a3018,
    emissive: 0xff6a1c,
    emissiveIntensity: 2.4,
    roughness: 0.42,
    metalness: 0.08,
  });
  const rim = add(new Mesh(new TorusGeometry(2.28, 0.055, 10, 48), rimMat));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.9;
  const rimGlow = new Mesh(
    new RingGeometry(2.05, 2.42, 40),
    new MeshBasicMaterial({ color: 0xff6a22, transparent: true, opacity: 0.45, blending: AdditiveBlending, depthWrite: false }),
  );
  rimGlow.rotation.x = -Math.PI / 2;
  rimGlow.position.y = 0.91;
  scene.add(rimGlow);

  const coalMat = new MeshStandardMaterial({
    color: 0x2a100c,
    emissive: 0xff4d12,
    emissiveIntensity: 1.8,
    roughness: 0.55,
  });
  for (let i = 0; i < 16; i += 1) {
    const coal = new Mesh(new IcosahedronGeometry(0.1 + (i % 4) * 0.025, 0), coalMat);
    const a = i * 1.7;
    const r = 0.25 + (i % 5) * 0.18;
    coal.position.set(Math.cos(a) * r, 0.3 + (i % 3) * 0.04, Math.sin(a) * r);
    coal.castShadow = true;
    scene.add(coal);
  }
  for (let i = 0; i < 7; i += 1) {
    const log = new Mesh(new CylinderGeometry(0.08, 0.11, 1.2, 6), barkMat);
    const a = (i / 7) * Math.PI;
    const dir = new Vector3(Math.cos(a), 0.18, Math.sin(a)).normalize();
    log.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir));
    log.position.set(Math.cos(a) * 0.2, 0.48, Math.sin(a) * 0.2);
    log.castShadow = true;
    scene.add(log);
  }

  const flameMat = new ShaderMaterial({
    uniforms: { uTime: { value: 0.8 } },
    vertexShader: FLAME_VERT,
    fragmentShader: FLAME_FRAG,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  });
  disposables.push(flameMat);
  const flames = new Group();
  for (let i = 0; i < 18; i += 1) {
    const h = 0.85 + (i % 5) * 0.28;
    const w = 0.36 + (i % 4) * 0.12;
    const sheet = new Mesh(new PlaneGeometry(w, h), flameMat);
    const a = i * 1.17;
    const radial = 0.2 + (i % 6) * 0.22;
    sheet.position.set(Math.cos(a) * radial, h * 0.5 + 0.55, Math.sin(a) * radial);
    sheet.rotation.y = a;
    sheet.rotation.z = i % 2 === 0 ? 0.05 : -0.05;
    flames.add(sheet);
  }
  scene.add(flames);

  const glowMap = glowTexture();
  disposables.push(glowMap);
  const glowMat = new SpriteMaterial({
    map: glowMap,
    color: 0xff7a2a,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    opacity: 0.28,
  });
  const glow = new Sprite(glowMat);
  glow.position.set(0, 1.15, 0);
  glow.scale.set(2.2, 1.5, 1);
  scene.add(glow);
  const core = new Sprite(glowMat.clone());
  core.position.set(0, 0.85, 0);
  core.scale.set(0.9, 0.7, 1);
  core.material.opacity = 0.45;
  scene.add(core);

  const floorGlow = new Mesh(
    new CircleGeometry(3.5, 40),
    new MeshBasicMaterial({ color: 0xff6418, transparent: true, opacity: 0.1, blending: AdditiveBlending, depthWrite: false }),
  );
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.y = 0.025;
  scene.add(floorGlow);

  const emberCount = 48;
  const emberPos = new Float32Array(emberCount * 3);
  const embers = Array.from({ length: emberCount }, (_, i) => ({
    x: Math.cos(i) * (0.2 + (i % 6) * 0.12),
    y: 0.8 + (i % 8) * 0.15,
    z: Math.sin(i * 1.7) * (0.2 + (i % 5) * 0.1),
    v: 0.35 + (i % 5) * 0.08,
  }));
  const emberGeo = new BufferGeometry();
  emberGeo.setAttribute("position", new BufferAttribute(emberPos, 3));
  const emberMat = new PointsMaterial({
    color: 0xffb15a,
    size: 0.045,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: AdditiveBlending,
    sizeAttenuation: true,
  });
  scene.add(new Points(emberGeo, emberMat));

  const fireLight = new PointLight(0xff7a32, 36, 18, 2);
  fireLight.position.set(0, 1.35, 0);
  fireLight.castShadow = false;
  scene.add(fireLight);
  const fireFill = new PointLight(0xffb080, 6, 10, 2);
  fireFill.position.set(0, 2.4, 0);
  scene.add(fireFill);

  const passageLength = 6.4;
  const passageX = 6.25;
  const passageH = 4.15;
  const passageZ = 1.58;
  const passageWall = (z: number) => {
    const mesh = add(new Mesh(new PlaneGeometry(passageLength, passageH, 8, 4), wallMat));
    const geo = mesh.geometry as BufferGeometry;
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) pos.setZ(i, (fbm(pos.getX(i), pos.getY(i)) - 0.4) * 0.18);
    geo.computeVertexNormals();
    mesh.position.set(passageX + passageLength / 2, passageH / 2, z);
    mesh.rotation.y = z > 0 ? Math.PI : 0;
    return mesh;
  };
  passageWall(passageZ);
  passageWall(-passageZ);
  const passageCeil = add(new Mesh(new PlaneGeometry(passageLength, 3.3), wallMat));
  passageCeil.rotation.x = Math.PI / 2;
  passageCeil.position.set(passageX + passageLength / 2, passageH, 0);
  const passageFloor = add(new Mesh(new PlaneGeometry(passageLength, 3.15), floorMat));
  passageFloor.rotation.x = -Math.PI / 2;
  passageFloor.position.set(passageX + passageLength / 2, 0.02, 0);
  passageFloor.castShadow = false;
  const passageWarm = new PointLight(0xff9955, 4, 7, 2);
  passageWarm.position.set(7.2, 2.2, 0);
  scene.add(passageWarm);
  const passageGreen = new PointLight(0x9dffb8, 7, 9, 2);
  passageGreen.position.set(12.6, 2.4, 0);
  scene.add(passageGreen);

  const roomX0 = TREE_ROOM.x0;
  const roomX1 = TREE_ROOM.x1 + 0.15;
  const roomZ = 6.7;
  const roomH = 7.15;
  const roomFloor = add(new Mesh(new PlaneGeometry(roomX1 - roomX0, roomZ * 2), floorMat));
  roomFloor.rotation.x = -Math.PI / 2;
  roomFloor.position.set((roomX0 + roomX1) / 2, 0.02, 0);
  roomFloor.castShadow = false;
  const roomCeilMat = new MeshStandardMaterial({ color: 0x142016, roughness: 0.95, metalness: 0, side: DoubleSide });
  const roomCeil = new Mesh(new PlaneGeometry(roomX1 - roomX0, roomZ * 2), roomCeilMat);
  roomCeil.rotation.x = Math.PI / 2;
  roomCeil.position.set((roomX0 + roomX1) / 2, roomH, 0);
  roomCeil.receiveShadow = true;
  scene.add(roomCeil);
  const sideWall = (z: number) => {
    const mesh = add(new Mesh(new PlaneGeometry(roomX1 - roomX0, roomH), wallMat));
    mesh.position.set((roomX0 + roomX1) / 2, roomH / 2, z);
    mesh.rotation.y = z > 0 ? Math.PI : 0;
  };
  sideWall(roomZ);
  sideWall(-roomZ);
  const endWall = add(new Mesh(new PlaneGeometry(roomZ * 2, roomH), wallMat));
  endWall.position.set(roomX1, roomH / 2, 0);
  endWall.rotation.y = -Math.PI / 2;
  const pier = (z: number, width: number) => {
    const mesh = add(new Mesh(new PlaneGeometry(width, roomH), wallMat));
    mesh.position.set(roomX0, roomH / 2, z);
    mesh.rotation.y = Math.PI / 2;
  };
  pier(-4.15, 5.1);
  pier(4.15, 5.1);
  const lintel = add(new Mesh(new PlaneGeometry(3.2, roomH - passageH), wallMat));
  lintel.position.set(roomX0, (passageH + roomH) / 2, 0);
  lintel.rotation.y = Math.PI / 2;

  const treeSpot = new SpotLight(0xdfffe8, 90, 22, 1.15, 0.45, 1.2);
  treeSpot.position.set(TREE.x, 6.85, TREE.z);
  treeSpot.target.position.set(TREE.x, 1.2, TREE.z);
  scene.add(treeSpot);
  scene.add(treeSpot.target);
  const canopyLamps = [
    { x: 1.4, y: 4.6, z: 0.4, color: 0xb8ff9a, intensity: 14 },
    { x: -1.6, y: 4.8, z: 1.1, color: 0xffe3a6, intensity: 10 },
    { x: 0.4, y: 5.2, z: -1.5, color: 0x8dffc2, intensity: 12 },
    { x: 0, y: 3.4, z: 0, color: 0xe7ffd2, intensity: 16 },
    { x: 2.4, y: 3.2, z: -0.8, color: 0x9dffb0, intensity: 9 },
    { x: -2.2, y: 3.1, z: 1.4, color: 0xc6ffb0, intensity: 9 },
  ];
  for (const lamp of canopyLamps) {
    const light = new PointLight(lamp.color, lamp.intensity, 6.5, 2);
    light.position.set(TREE.x + lamp.x, lamp.y, TREE.z + lamp.z);
    scene.add(light);
  }

  const rng = mulberry32(20261209);
  type Seg = { x: number; y: number; z: number; dx: number; dy: number; dz: number; len: number; r0: number; r1: number };
  const segs: Seg[] = [];
  const leafPoints: { x: number; y: number; z: number; s: number; led: boolean }[] = [];
  const pushSeg = (x: number, y: number, z: number, dx: number, dy: number, dz: number, len: number, r0: number, r1: number) => {
    const mag = Math.hypot(dx, dy, dz) || 1;
    const dir = { dx: dx / mag, dy: dy / mag, dz: dz / mag };
    segs.push({ x, y, z, ...dir, len, r0, r1 });
    return { x: x + dir.dx * len, y: y + dir.dy * len, z: z + dir.dz * len };
  };
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    pushSeg(Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15, Math.cos(a), 0.22, Math.sin(a), 1.25, 0.32, 0.07);
  }
  let tip = pushSeg(0, 0, 0, 0.05, 1, 0.02, 1.35, 0.74, 0.58);
  tip = pushSeg(tip.x, tip.y, tip.z, -0.04, 1, 0.05, 1.2, 0.58, 0.44);
  const crown = pushSeg(tip.x, tip.y, tip.z, 0.02, 1, -0.03, 0.75, 0.44, 0.28);
  const branch = (x: number, y: number, z: number, dx: number, dy: number, dz: number, len: number, rad: number, depth: number) => {
    const end = pushSeg(x, y, z, dx, dy, dz, len, rad, Math.max(0.025, rad * 0.56));
    if (depth <= 0) {
      for (let k = 0; k < 6; k += 1) {
        leafPoints.push({
          x: end.x + (rng() - 0.5) * 0.7,
          y: end.y + (rng() - 0.35) * 0.45,
          z: end.z + (rng() - 0.5) * 0.7,
          s: 0.7 + rng() * 0.75,
          led: rng() < 0.18,
        });
      }
      return;
    }
    const children = depth > 2 ? 3 : 2;
    for (let i = 0; i < children; i += 1) {
      const spin = rng() * Math.PI * 2;
      const out = 0.75 + rng() * 0.55;
      const up = 0.28 + rng() * 0.65;
      const reach = Math.hypot(end.x, end.z) || 1;
      branch(
        end.x,
        end.y,
        end.z,
        (end.x / reach) * out + Math.cos(spin) * 0.4,
        up,
        (end.z / reach) * out + Math.sin(spin) * 0.4,
        len * (0.62 + rng() * 0.12),
        rad * 0.58,
        depth - 1,
      );
    }
  };
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    branch(crown.x, crown.y, crown.z, Math.cos(a) * 1.15, 0.78, Math.sin(a) * 1.15, 1.65, 0.16, 3);
  }
  const branchGeos: BufferGeometry[] = [];
  const up = new Vector3(0, 1, 0);
  for (const seg of segs) {
    const geo = new CylinderGeometry(Math.max(0.02, seg.r1), seg.r0, seg.len, 6, 1);
    geo.translate(0, seg.len / 2, 0);
    const dir = new Vector3(seg.dx, seg.dy, seg.dz);
    const q = new Quaternion().setFromUnitVectors(up, dir);
    geo.applyMatrix4(new Matrix4().compose(new Vector3(seg.x, seg.y, seg.z), q, new Vector3(1, 1, 1)));
    branchGeos.push(geo);
  }
  const merged = mergeGeometries(branchGeos, false);
  branchGeos.forEach((geo) => geo.dispose());
  if (merged) {
    const trunk = add(new Mesh(merged, barkMat));
    trunk.position.set(TREE.x, 0, TREE.z);
  }

  const leafMap = leafTexture();
  disposables.push(leafMap);
  const leafMat = new MeshStandardMaterial({
    map: leafMap,
    alphaTest: 0.35,
    roughness: 0.45,
    metalness: 0,
    side: DoubleSide,
    color: 0xffffff,
  });
  const ledMat = new MeshBasicMaterial({
    map: leafMap,
    color: 0xf4ffd8,
    transparent: true,
    alphaTest: 0.35,
    side: DoubleSide,
  });
  const foliage = leafPoints.filter((leaf) => !leaf.led);
  const leds = leafPoints.filter((leaf) => leaf.led);
  const dummy = new Object3D();
  const plantLeaves = (points: typeof foliage, material: MeshStandardMaterial | MeshBasicMaterial, crossed: number) => {
    const mesh = new InstancedMesh(new PlaneGeometry(0.52, 0.72), material, points.length * crossed);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    let n = 0;
    for (const leaf of points) {
      for (let c = 0; c < crossed; c += 1) {
        dummy.position.set(TREE.x + leaf.x, leaf.y, TREE.z + leaf.z);
        dummy.rotation.set(0.35 + rng() * 0.9, rng() * Math.PI + c, (rng() - 0.5) * 0.5);
        dummy.scale.setScalar(leaf.s);
        dummy.updateMatrix();
        mesh.setMatrixAt(n, dummy.matrix);
        if (material === ledMat) mesh.setColorAt(n, new Color(0.95, 1, 0.62));
        else mesh.setColorAt(n, new Color(0.18 + rng() * 0.28, 0.32 + rng() * 0.38, 0.08 + rng() * 0.08));
        n += 1;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);
    return mesh;
  };
  const shell: { x: number; y: number; z: number; s: number; led: boolean }[] = [];
  for (let i = 0; i < 360; i += 1) {
    const a = rng() * Math.PI * 2;
    const elev = rng();
    const rad = 1.2 + rng() * 3.8;
    const lift = Math.sin(elev * Math.PI * 0.55);
    shell.push({
      x: Math.cos(a) * rad * (0.45 + lift),
      y: 2.7 + lift * 3.3,
      z: Math.sin(a) * rad * (0.45 + lift),
      s: 0.55 + rng() * 0.55,
      led: rng() < 0.08,
    });
  }
  plantLeaves(foliage, leafMat, 2);
  plantLeaves(leds, ledMat, 2);
  plantLeaves(shell.filter((leaf) => !leaf.led), leafMat, 2);
  plantLeaves(shell.filter((leaf) => leaf.led), ledMat, 2);
  const bulbColours = [0xd8ff9a, 0xffe7a8, 0xffffff, 0x9dffc4];
  const bulbs = [...leds.filter((_, index) => index % 2 === 0), ...shell.filter((leaf) => leaf.led).slice(0, 36)];
  bulbs.forEach((leaf, index) => {
    const bulb = new Mesh(new SphereGeometry(0.055, 8, 6), new MeshBasicMaterial({ color: bulbColours[index % bulbColours.length] }));
    bulb.position.set(TREE.x + leaf.x, leaf.y, TREE.z + leaf.z);
    scene.add(bulb);
  });
  const treeFill = new PointLight(0xd7ffe6, 28, 18, 2);
  treeFill.position.set(TREE.x, 4.4, TREE.z);
  scene.add(treeFill);

  const bedPlants: { x: number; y: number; z: number }[] = [];
  for (const bed of BEDS) {
    const soil = add(new Mesh(new PlaneGeometry(bed.w, bed.d), soilMat));
    soil.rotation.x = -Math.PI / 2;
    soil.position.set(bed.x, 0.06, bed.z);
    soil.castShadow = false;
    const curb = (width: number, depth: number, px: number, pz: number) => {
      const rail = new Mesh(new BoxGeometry(width, 0.16, depth), wallMat);
      rail.position.set(bed.x + px, 0.1, bed.z + pz);
      rail.castShadow = true;
      rail.receiveShadow = true;
      scene.add(rail);
    };
    curb(bed.w, 0.08, 0, bed.d / 2);
    curb(bed.w, 0.08, 0, -bed.d / 2);
    curb(0.08, bed.d, bed.w / 2, 0);
    curb(0.08, bed.d, -bed.w / 2, 0);
    const cols = 4;
    const rows = 3;
    for (let cx = 0; cx < cols; cx += 1) {
      for (let rz = 0; rz < rows; rz += 1) {
        bedPlants.push({
          x: bed.x - bed.w * 0.32 + (cx / (cols - 1)) * bed.w * 0.64,
          y: 0.16,
          z: bed.z - bed.d * 0.28 + (rz / (rows - 1)) * bed.d * 0.56,
        });
      }
    }
  }
  const stemGeo = new CylinderGeometry(0.012, 0.016, 0.22, 4);
  const stems = new InstancedMesh(stemGeo, new MeshStandardMaterial({ color: 0x3d6a32, roughness: 0.7 }), bedPlants.length);
  const sprout = new InstancedMesh(new PlaneGeometry(0.16, 0.2), leafMat, bedPlants.length * 3);
  bedPlants.forEach((plant, index) => {
    dummy.position.set(plant.x, plant.y, plant.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    stems.setMatrixAt(index, dummy.matrix);
    for (let k = 0; k < 3; k += 1) {
      dummy.position.set(plant.x, 0.3, plant.z);
      dummy.rotation.set(0.5, index + k * 1.2, 0.3);
      dummy.scale.setScalar(1.35);
      dummy.updateMatrix();
      sprout.setMatrixAt(index * 3 + k, dummy.matrix);
      sprout.setColorAt(index * 3 + k, new Color(0.45, 0.75, 0.3));
    }
  });
  stems.instanceMatrix.needsUpdate = true;
  sprout.instanceMatrix.needsUpdate = true;
  if (sprout.instanceColor) sprout.instanceColor.needsUpdate = true;
  scene.add(stems);
  scene.add(sprout);

  const path = [
    [12.5, 0.05],
    [13.5, 0.55],
    [14.6, 1.45],
    [15.8, 2.05],
    [17.1, 1.7],
    [18.4, 0.85],
    [19.6, 0.15],
    [20.9, -0.55],
    [22.4, -0.15],
    [23.8, 0.45],
    [25.4, 0.15],
  ];
  path.forEach((point, index) => {
    const stone = new Mesh(new PlaneGeometry(0.72, 0.5), flagMat);
    stone.rotation.x = -Math.PI / 2;
    stone.rotation.z = (index % 5) * 0.18;
    stone.position.set(point[0], 0.045, point[1]);
    stone.receiveShadow = true;
    scene.add(stone);
    if (index % 2 === 0) {
      const lamp = new Mesh(
        new CylinderGeometry(0.05, 0.05, 0.02, 8),
        new MeshBasicMaterial({ color: index % 4 === 0 ? 0xffe1a0 : 0x9dffb4 }),
      );
      lamp.position.set(point[0], 0.06, point[1] + 0.38);
      scene.add(lamp);
    }
  });

  const glassMat = new MeshStandardMaterial({
    color: 0xe7f6ee,
    transparent: true,
    opacity: 0.16,
    roughness: 0.06,
    metalness: 0.05,
  });
  const brass = new MeshStandardMaterial({ color: 0x8a6a32, roughness: 0.4, metalness: 0.35 });
  for (const specimen of SPECIMENS) {
    const plinth = add(new Mesh(new CylinderGeometry(0.34, 0.38, 0.72, 8), wallMat));
    plinth.position.set(specimen.x, 0.36, specimen.z);
    if (specimen.kind === "bark") {
      const chunk = add(new Mesh(new CylinderGeometry(0.1, 0.14, 0.28, 6), barkMat));
      chunk.position.set(specimen.x, 1.05, specimen.z);
      chunk.rotation.z = 0.4;
    } else {
      for (let s = 0; s < 7; s += 1) {
        const seed = new Mesh(
          new SphereGeometry(0.025 + (s % 3) * 0.012, 8, 6),
          new MeshStandardMaterial({ color: s % 2 ? 0xc4a06a : 0x6b4a28, roughness: 0.55 }),
        );
        seed.position.set(specimen.x + ((s % 3) - 1) * 0.05, 1.0 + (s % 2) * 0.03, specimen.z + ((s % 4) - 1.5) * 0.035);
        scene.add(seed);
      }
    }
    const caseGeo = new PlaneGeometry(0.42, 0.46);
    for (const face of [
      [0, 0.22, 0.21, 0],
      [0, 0.22, -0.21, Math.PI],
      [0.21, 0.22, 0, -Math.PI / 2],
      [-0.21, 0.22, 0, Math.PI / 2],
    ] as const) {
      const pane = new Mesh(caseGeo, glassMat);
      pane.position.set(specimen.x + face[0], 0.95 + face[1], specimen.z + face[2]);
      pane.rotation.y = face[3];
      scene.add(pane);
    }
    const plate = new Mesh(new PlaneGeometry(0.46, 0.09), new MeshBasicMaterial({ map: labelTexture(specimen.kind === "bark" ? "Bark specimen" : "Seed specimen") }));
    plate.position.set(specimen.x - 0.4, 0.78, specimen.z);
    plate.rotation.y = -Math.PI / 2;
    scene.add(plate);
    const rail = new Mesh(new CylinderGeometry(0.012, 0.012, 0.5, 4), brass);
    rail.position.set(specimen.x + 0.2, 1.05, specimen.z + 0.2);
    scene.add(rail);
  }

  const pictures = [
    { x: 18.2, z: -6.55, seed: 11 },
    { x: 23.4, z: -6.55, seed: 29 },
  ];
  for (const picture of pictures) {
    const painting = new Mesh(
      new PlaneGeometry(1.5, 0.95),
      new MeshStandardMaterial({ map: woodlandTexture(picture.seed), roughness: 0.6 }),
    );
    painting.position.set(picture.x, 2.4, picture.z);
    scene.add(painting);
    const frameMat = new MeshStandardMaterial({ color: 0x4a3422, roughness: 0.6 });
    const frame = new Mesh(new PlaneGeometry(1.7, 1.12), frameMat);
    frame.position.set(picture.x, 2.4, picture.z - 0.02);
    scene.add(frame);
  }

  const wallLeaves: { x: number; y: number; z: number }[] = [];
  for (let ix = 0; ix < 14; ix += 1) {
    for (let iy = 0; iy < 10; iy += 1) {
      wallLeaves.push({
        x: 17.2 + ix * 0.55 + (iy % 2) * 0.15,
        y: 0.5 + iy * 0.48,
        z: 6.52,
      });
    }
  }
  const living = new InstancedMesh(new PlaneGeometry(0.42, 0.5), leafMat, wallLeaves.length);
  wallLeaves.forEach((leaf, index) => {
    dummy.position.set(leaf.x, leaf.y, leaf.z);
    dummy.rotation.set(0, Math.PI, (index % 5) * 0.1);
    dummy.scale.setScalar(0.85 + (index % 4) * 0.08);
    dummy.updateMatrix();
    living.setMatrixAt(index, dummy.matrix);
    living.setColorAt(index, new Color(0.3, 0.55 + (index % 5) * 0.08, 0.28));
  });
  living.instanceMatrix.needsUpdate = true;
  if (living.instanceColor) living.instanceColor.needsUpdate = true;
  scene.add(living);

  const skinTones = [0xc68642, 0x8d5524, 0xe0ac69, 0xf1c27d, 0x6a3b22, 0x3d2618];
  const hairTones = [0x1a120e, 0x3b2a20, 0x111111, 0x5c4030, 0x241c16];
  const clothTones = [0x1b2430, 0x2c241c, 0x3a2428, 0x1a2218, 0x243044, 0x3d3224, 0x14181e, 0x2a2118];
  const skinMat = skinTones.map((color) => new MeshStandardMaterial({ color, roughness: 0.62 }));
  const hairMat = hairTones.map((color) => new MeshStandardMaterial({ color, roughness: 0.75 }));
  const clothMat = clothTones.map((color) => new MeshStandardMaterial({ color, roughness: 0.88 }));
  const shoeMat = new MeshStandardMaterial({ color: 0x161616, roughness: 0.7 });
  const torsoGeo = new CylinderGeometry(0.16, 0.15, 0.46, 8);
  const hipGeo = new CylinderGeometry(0.14, 0.13, 0.16, 8);
  const legGeo = new CylinderGeometry(0.05, 0.045, 0.7, 6);
  const armGeo = new CylinderGeometry(0.038, 0.032, 0.5, 6);
  const headGeo = new SphereGeometry(0.11, 10, 8);
  const hairGeo = new SphereGeometry(0.116, 10, 8, 0, Math.PI * 2, 0, 1.4);
  const shoeGeo = new CylinderGeometry(0.05, 0.045, 0.08, 6);
  for (const figure of FIGURES) {
    const group = new Group();
    const cloth = clothMat[figure.variant % clothMat.length];
    const skin = skinMat[figure.variant % skinMat.length];
    const hair = hairMat[figure.variant % hairMat.length];
    const part = (geo: BufferGeometry, material: MeshStandardMaterial, x: number, y: number, z: number, rotX = 0) => {
      const mesh = new Mesh(geo, material);
      mesh.position.set(x, y, z);
      mesh.rotation.x = rotX;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };
    part(shoeGeo, shoeMat, -0.09, 0.05, 0.02);
    part(shoeGeo, shoeMat, 0.09, 0.05, 0.02);
    part(legGeo, cloth, -0.09, 0.42, 0);
    part(legGeo, cloth, 0.09, 0.42, 0);
    part(hipGeo, cloth, 0, 0.84, 0);
    part(torsoGeo, cloth, 0, 1.16, 0);
    if (figure.variant % 2 === 0) {
      const coat = part(new CylinderGeometry(0.18, 0.16, 0.62, 8), cloth, 0, 1.02, 0);
      coat.scale.z = 0.82;
    }
    part(armGeo, cloth, -0.24, 1.16, 0, 0.18 + (figure.variant % 3) * 0.08);
    part(armGeo, cloth, 0.24, 1.16, 0, -0.12);
    part(headGeo, skin, 0, 1.52, 0);
    const hairMesh = part(hairGeo, hair, 0, 1.57, 0.02);
    hairMesh.rotation.x = 0.2;
    group.position.set(figure.x, 0, figure.z);
    group.rotation.y = figure.yaw;
    const scale = 0.94 + (figure.variant % 5) * 0.025;
    group.scale.setScalar(scale);
    scene.add(group);
  }

  const camera = new PerspectiveCamera(74, 1, 0.08, 80);
  camera.rotation.order = "YXZ";
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x100c09);

  const hold = { forward: false, back: false, left: false, right: false, lookLeft: false, lookRight: false };
  const stick = { x: 0, y: 0 };
  let lookDx = 0;
  let lookDy = 0;
  let stopped = false;
  let last = performance.now();
  let reported = body.hall;

  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.fov = height >= width ? 74 : 58;
    camera.updateProjectionMatrix();
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const frame = (now: number) => {
    if (stopped) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = reducedMotion ? 0.8 : now / 1000;
    flameMat.uniforms.uTime.value = time;
    if (!reducedMotion) {
      fireLight.intensity = 20 + Math.sin(time * 11) * 3.2 + Math.sin(time * 23) * 1.4;
      glow.scale.set(2.15 + Math.sin(time * 9) * 0.08, 1.45 + Math.sin(time * 7) * 0.05, 1);
      embers.forEach((ember, index) => {
        ember.y += ember.v * dt;
        ember.x += Math.sin(time * 2 + index) * dt * 0.05;
        if (ember.y > 2.5) ember.y = 0.7;
        emberPos[index * 3] = ember.x;
        emberPos[index * 3 + 1] = ember.y;
        emberPos[index * 3 + 2] = ember.z;
      });
      emberGeo.attributes.position.needsUpdate = true;
    }
    const forward = (hold.forward ? 1 : 0) - (hold.back ? 1 : 0) + stick.y;
    const strafe = (hold.right ? 1 : 0) - (hold.left ? 1 : 0) + stick.x;
    const yawDelta = ((hold.lookLeft ? 1 : 0) - (hold.lookRight ? 1 : 0)) * 1.55 * dt - lookDx * 0.005;
    const pitchDelta = lookDy * 0.0035;
    lookDx = 0;
    lookDy = 0;
    body = stepEh1(body, { forward, strafe }, dt, yawDelta, pitchDelta);
    camera.position.set(body.x, EYE_HEIGHT, body.z);
    camera.rotation.y = body.yaw;
    camera.rotation.x = body.pitch;
    if (body.hall !== reported) {
      reported = body.hall;
      onHall(body.hall);
    }
    renderer.render(scene, camera);
    if (canvas.dataset.ready !== "1") canvas.dataset.ready = "1";
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  onHall(body.hall);

  return {
    stop: () => {
      stopped = true;
      observer.disconnect();
      renderer.dispose();
      disposables.forEach((item) => item.dispose());
    },
    hold: (control, down) => {
      hold[control] = down;
    },
    look: (dx, dy) => {
      lookDx += dx;
      lookDy += dy;
    },
    stick: (x, y) => {
      stick.x = x;
      stick.y = y;
    },
  };
}
