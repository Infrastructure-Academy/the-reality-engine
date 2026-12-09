import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SpotLight,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";

/**
 * EH1 walk for hall 1 Fire and hall 2 Tree.
 * Own geometry and own procedural materials. The outline sets ambience only.
 * Nigel's films and outline pictures are not placed in this scene.
 */

function canvasTexture(
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  repeat = 1,
): CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  return texture;
}

function rockTexture(base: string): CanvasTexture {
  return canvasTexture((ctx, size) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    const image = ctx.getImageData(0, 0, size, size);
    const data = image.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = (Math.random() - 0.5) * 42;
      data[i] = Math.max(0, Math.min(255, data[i] + n));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n * 0.75));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n * 0.5));
    }
    ctx.putImageData(image, 0, 0);
  }, 2);
}

function caveArtTexture(): CanvasTexture {
  return canvasTexture((ctx, size) => {
    const wash = ctx.createLinearGradient(0, 0, 0, size);
    wash.addColorStop(0, "#d08a42");
    wash.addColorStop(0.5, "#b56a2e");
    wash.addColorStop(1, "#7a441c");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "rgba(46, 20, 8, 0.72)";

    const animal = (x: number, y: number, s: number, flip = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flip * s, s);
      ctx.beginPath();
      ctx.ellipse(0, 0, 78, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(70, -18, 24, 16, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(86, -28);
      ctx.lineTo(104, -62);
      ctx.lineTo(92, -26);
      ctx.fill();
      ctx.fillRect(-46, 20, 11, 52);
      ctx.fillRect(-12, 22, 11, 54);
      ctx.fillRect(26, 20, 11, 50);
      ctx.fillRect(52, 16, 10, 46);
      ctx.restore();
    };
    const hunter = (x: number, y: number, s: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.arc(0, -36, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-7, -26, 14, 40);
      ctx.beginPath();
      ctx.moveTo(-7, 10);
      ctx.lineTo(-26, 54);
      ctx.lineTo(-14, 54);
      ctx.lineTo(0, 18);
      ctx.lineTo(18, 56);
      ctx.lineTo(30, 52);
      ctx.lineTo(8, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(46, 20, 8, 0.85)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(10, -14);
      ctx.lineTo(58, -52);
      ctx.stroke();
      ctx.restore();
    };
    animal(250, 300, 1.35, 1);
    animal(680, 360, 1.7, -1);
    animal(460, 640, 1.15, 1);
    hunter(150, 620, 1.5);
    hunter(840, 560, 1.25);
    hunter(540, 170, 1.05);
    ctx.fillStyle = "rgba(62, 24, 8, 0.5)";
    for (let i = 0; i < 12; i++) {
      const x = 90 + (i % 6) * 150;
      const y = i < 6 ? 90 : 900;
      ctx.beginPath();
      ctx.ellipse(x, y, 14, 20, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function leafTexture(): CanvasTexture {
  return canvasTexture((ctx, size) => {
    ctx.fillStyle = "#163d22";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const g = 80 + Math.random() * 130;
      ctx.fillStyle = `rgba(${18 + Math.random() * 36}, ${g}, ${36 + Math.random() * 40}, ${0.35 + Math.random() * 0.45})`;
      ctx.beginPath();
      ctx.ellipse(x, y, 10 + Math.random() * 18, 4 + Math.random() * 8, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 2);
}

function barkTexture(): CanvasTexture {
  return canvasTexture((ctx, size) => {
    ctx.fillStyle = "#4a301c";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 80; i++) {
      ctx.strokeStyle = i % 2 ? "rgba(24, 12, 6, 0.6)" : "rgba(130, 86, 46, 0.4)";
      ctx.lineWidth = 2 + Math.random() * 7;
      ctx.beginPath();
      const x = Math.random() * size;
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 18, size * 0.35, x - 20, size * 0.65, x + 6, size);
      ctx.stroke();
    }
  });
}

function stoneRingTexture(): CanvasTexture {
  return canvasTexture((ctx, size) => {
    ctx.fillStyle = "#6d6258";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "rgba(20, 16, 12, 0.35)";
    for (let y = 40; y < size; y += 70) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + 8);
      ctx.stroke();
    }
  }, 2);
}

type Rect = { minX: number; maxX: number; minZ: number; maxZ: number };

const FIRE: Rect = { minX: -15.2, maxX: -1.2, minZ: -8.2, maxZ: 8.2 };
const PASS: Rect = { minX: -1.6, maxX: 5.2, minZ: -1.7, maxZ: 1.7 };
const TREE: Rect = { minX: 4.6, maxX: 20.2, minZ: -8.4, maxZ: 8.4 };

function inside(r: Rect, x: number, z: number, inset: number): boolean {
  return x >= r.minX + inset && x <= r.maxX - inset && z >= r.minZ + inset && z <= r.maxZ - inset;
}

function walkable(x: number, z: number): boolean {
  return inside(FIRE, x, z, 0.55) || inside(PASS, x, z, 0.35) || inside(TREE, x, z, 0.55);
}

export function Eh1ImmersiveHall() {
  const hostRef = useRef<HTMLDivElement>(null);
  const hallRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new Scene();
    scene.background = new Color(0x140c08);
    scene.fog = new Fog(0x3a2216, 28, 80);

    const camera = new PerspectiveCamera(64, 1, 0.08, 140);
    const renderer = new WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.55;
    renderer.outputColorSpace = SRGBColorSpace;
    host.appendChild(renderer.domElement);
    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "none";

    const rock = rockTexture("#7a5134");
    const darkRock = rockTexture("#3c281c");
    const art = caveArtTexture();
    const leaves = leafTexture();
    const bark = barkTexture();
    const ringTex = stoneRingTexture();

    const caveMat = new MeshStandardMaterial({ map: rock, color: 0xe0b27a, roughness: 0.88, metalness: 0.02 });
    const floorMat = new MeshStandardMaterial({ map: darkRock, color: 0x8a6848, roughness: 0.78, metalness: 0.08 });
    const artMat = new MeshStandardMaterial({ map: art, roughness: 0.86, metalness: 0 });
    const stoneMat = new MeshStandardMaterial({ map: ringTex, color: 0xb0a494, roughness: 0.82 });
    const barkMat = new MeshStandardMaterial({ map: bark, color: 0x8a6240, roughness: 0.9 });
    const leafMat = new MeshStandardMaterial({
      map: leaves,
      color: 0x7dcc86,
      emissive: 0x145c32,
      emissiveIntensity: 0.35,
      roughness: 0.7,
    });
    const bedMat = new MeshStandardMaterial({ color: 0x2f5a32, roughness: 0.95 });
    const pathMat = new MeshStandardMaterial({ map: darkRock, color: 0x9a8a72, roughness: 0.7 });

    const world = new Group();
    scene.add(world);

    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      material: MeshStandardMaterial,
      shadow = true,
    ) => {
      const mesh = new Mesh(new BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = shadow;
      mesh.receiveShadow = shadow;
      world.add(mesh);
      return mesh;
    };

    // Fire hall shell. Centre about x = -8.
    addBox(16.4, 0.18, 18.4, -8, -0.09, 0, floorMat);
    addBox(16.4, 7.2, 0.4, -8, 3.6, -9.1, caveMat);
    addBox(16.4, 7.2, 0.4, -8, 3.6, 9.1, caveMat);
    addBox(0.4, 7.2, 18.4, -16.1, 3.6, 0, caveMat);
    // east wall of fire, with a doorway gap to the passage
    addBox(0.4, 7.2, 7.2, -0.15, 3.6, -5.4, caveMat);
    addBox(0.4, 7.2, 7.2, -0.15, 3.6, 5.4, caveMat);
    addBox(0.4, 2.4, 3.8, -0.15, 6.0, 0, caveMat);
    addBox(16.8, 0.35, 18.8, -8, 7.3, 0, caveMat);

    // cave-art panels on the far and side walls
    const artBack = new Mesh(new PlaneGeometry(10.5, 4.6), artMat);
    artBack.position.set(-8.2, 3.1, -8.85);
    world.add(artBack);
    const artLeft = new Mesh(new PlaneGeometry(12, 4.4), artMat);
    artLeft.position.set(-15.85, 3.0, 0.4);
    artLeft.rotation.y = Math.PI / 2;
    world.add(artLeft);

    // recessed circular ceiling
    const ceilingRing = new Mesh(new CylinderGeometry(3.4, 3.4, 0.25, 48), caveMat);
    ceilingRing.position.set(-8, 7.05, 0);
    world.add(ceilingRing);

    // stone fire pit
    const pit = new Mesh(new CylinderGeometry(2.15, 2.35, 0.55, 48), stoneMat);
    pit.position.set(-8, 0.28, 0);
    pit.castShadow = true;
    pit.receiveShadow = true;
    world.add(pit);
    const pitInner = new Mesh(
      new CylinderGeometry(1.35, 1.35, 0.12, 36),
      new MeshStandardMaterial({ color: 0x1a0c06, roughness: 1 }),
    );
    pitInner.position.set(-8, 0.52, 0);
    world.add(pitInner);

    const logMat = new MeshStandardMaterial({ map: bark, color: 0x3a2414, roughness: 0.95 });
    for (let i = 0; i < 5; i++) {
      const log = new Mesh(new CylinderGeometry(0.12, 0.16, 1.5, 8), logMat);
      log.rotation.z = Math.PI / 2;
      log.rotation.y = (i / 5) * Math.PI;
      log.position.set(-8, 0.62, 0);
      world.add(log);
    }

    const flames: { mesh: Mesh; phase: number; base: number }[] = [];
    const flameMat = new MeshBasicMaterial({
      color: 0xff9a32,
      transparent: true,
      opacity: 0.88,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const flameCore = new MeshBasicMaterial({
      color: 0xffe2a0,
      transparent: true,
      opacity: 0.8,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    for (let i = 0; i < 9; i++) {
      const flame = new Mesh(new ConeGeometry(0.22 + (i % 3) * 0.08, 1.1 + (i % 4) * 0.28, 8), i % 2 ? flameCore : flameMat);
      const ang = (i / 9) * Math.PI * 2;
      flame.position.set(-8 + Math.cos(ang) * 0.45, 1.15, Math.sin(ang) * 0.45);
      world.add(flame);
      flames.push({ mesh: flame, phase: i * 0.7, base: flame.scale.y });
    }

    const fireLight = new PointLight(0xff8a32, 18, 22, 1.6);
    fireLight.position.set(-8, 1.8, 0);
    fireLight.castShadow = true;
    world.add(fireLight);
    const ember = new PointLight(0xff5a12, 8, 10, 2);
    ember.position.set(-8, 0.8, 0);
    world.add(ember);

    // visitors as simple standing figures around the pit, own silhouettes
    const visitorMat = new MeshStandardMaterial({ color: 0x2a211c, roughness: 0.8 });
    const shirtMat = new MeshStandardMaterial({ color: 0xd8d2c8, roughness: 0.7 });
    const placeVisitor = (x: number, z: number, shirt: number) => {
      const body = new Mesh(new CylinderGeometry(0.18, 0.22, 1.15, 10), shirt === 1 ? shirtMat : visitorMat);
      body.position.set(x, 0.75, z);
      body.castShadow = true;
      world.add(body);
      const head = new Mesh(new SphereGeometry(0.16, 12, 10), new MeshStandardMaterial({ color: 0xc4a484, roughness: 0.6 }));
      head.position.set(x, 1.48, z);
      world.add(head);
    };
    placeVisitor(-10.4, 2.4, 1);
    placeVisitor(-5.6, 2.6, 0);
    placeVisitor(-9.6, -2.8, 0);
    placeVisitor(-6.2, -2.5, 1);

    scene.add(new AmbientLight(0x6a4030, 0.45));
    const warm = new DirectionalLight(0xffc48a, 0.35);
    warm.position.set(-4, 8, 4);
    scene.add(warm);

    // passage
    addBox(6.6, 0.16, 4.2, 1.8, -0.08, 0, floorMat);
    addBox(6.6, 4.6, 0.3, 1.8, 2.3, -2.15, caveMat);
    addBox(6.6, 4.6, 0.3, 1.8, 2.3, 2.15, caveMat);
    addBox(6.6, 0.3, 4.4, 1.8, 4.7, 0, caveMat);

    // Tree hall. Centre about x = 12.5
    const treeFloor = new MeshStandardMaterial({ map: darkRock, color: 0x6e6558, roughness: 0.85 });
    addBox(16.6, 0.18, 18.6, 12.5, -0.09, 0, treeFloor);
    const treeWall = new MeshStandardMaterial({ color: 0x6d7a62, roughness: 0.86 });
    addBox(16.6, 8.4, 0.35, 12.5, 4.2, -9.2, treeWall);
    addBox(16.6, 8.4, 0.35, 12.5, 4.2, 9.2, treeWall);
    addBox(0.35, 8.4, 18.6, 20.7, 4.2, 0, treeWall);
    addBox(0.35, 8.4, 7.3, 4.3, 4.2, -5.5, treeWall);
    addBox(0.35, 8.4, 7.3, 4.3, 4.2, 5.5, treeWall);
    addBox(0.35, 2.6, 3.8, 4.3, 7.1, 0, treeWall);

    // glass-like canopy ceiling, green glow
    const canopyCeil = new Mesh(
      new PlaneGeometry(16, 18),
      new MeshStandardMaterial({
        map: leaves,
        color: 0x9be7a8,
        emissive: 0x1d6b38,
        emissiveIntensity: 0.55,
        roughness: 0.45,
        side: DoubleSide,
      }),
    );
    canopyCeil.rotation.x = Math.PI / 2;
    canopyCeil.position.set(12.5, 8.3, 0);
    world.add(canopyCeil);

    // central tree
    const trunk = new Mesh(new CylinderGeometry(0.55, 0.95, 5.2, 14), barkMat);
    trunk.position.set(12.5, 2.6, 0);
    trunk.castShadow = true;
    world.add(trunk);
    for (let i = 0; i < 7; i++) {
      const branch = new Mesh(new CylinderGeometry(0.08, 0.18, 2.6, 7), barkMat);
      const ang = (i / 7) * Math.PI * 2;
      branch.position.set(12.5 + Math.cos(ang) * 1.1, 4.6, Math.sin(ang) * 1.1);
      branch.rotation.z = Math.cos(ang) * 0.9;
      branch.rotation.x = Math.sin(ang) * 0.9;
      world.add(branch);
    }
    const canopyBlobs: Mesh[] = [];
    const blobSpots = [
      [0, 6.6, 0, 3.2],
      [1.8, 6.1, 0.6, 2.2],
      [-1.7, 6.2, -0.5, 2.3],
      [0.6, 6.0, -1.8, 2.0],
      [-0.4, 6.3, 1.9, 2.1],
      [2.2, 5.5, -1.4, 1.6],
    ];
    for (const [dx, y, dz, r] of blobSpots) {
      const blob = new Mesh(new SphereGeometry(r, 18, 14), leafMat);
      blob.position.set(12.5 + dx, y, dz);
      blob.castShadow = true;
      world.add(blob);
      canopyBlobs.push(blob);
    }

    // planting beds
    const soil = new MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 });
    const bed = (x: number, z: number, w: number, d: number) => {
      addBox(w, 0.35, d, x, 0.18, z, soil, false);
      addBox(w * 0.86, 0.22, d * 0.8, x, 0.42, z, bedMat, false);
    };
    bed(8.2, -6.2, 4.2, 2.2);
    bed(16.8, -6.2, 4.4, 2.2);
    bed(8.2, 6.3, 4.0, 2.2);
    bed(17.0, 6.2, 4.6, 2.2);

    // specimen cases
    const caseMat = new MeshStandardMaterial({ color: 0xcfd6d2, roughness: 0.25, metalness: 0.15, transparent: true, opacity: 0.35 });
    const specimen = (x: number, z: number) => {
      addBox(1.4, 0.7, 1.1, x, 0.35, z, stoneMat, false);
      const glass = new Mesh(new BoxGeometry(1.2, 1.1, 0.9), caseMat);
      glass.position.set(x, 1.2, z);
      world.add(glass);
      const plant = new Mesh(new SphereGeometry(0.28, 10, 8), leafMat);
      plant.position.set(x, 1.05, z);
      world.add(plant);
    };
    specimen(7.4, -3.4);
    specimen(17.6, 3.2);

    const path = new Mesh(new PlaneGeometry(2.2, 14), pathMat);
    path.rotation.x = -Math.PI / 2;
    path.position.set(12.5, 0.02, 0);
    path.receiveShadow = true;
    world.add(path);

    const canopyLight = new SpotLight(0xe8ffe8, 40, 36, 0.95, 0.45, 1.1);
    canopyLight.position.set(12.5, 8, 0);
    canopyLight.target.position.set(12.5, 0, 0);
    scene.add(canopyLight);
    scene.add(canopyLight.target);
    const greenFill = new PointLight(0xc8ffd4, 28, 30, 1.2);
    greenFill.position.set(12.5, 5.5, 0);
    world.add(greenFill);
    const treeAmbient = new AmbientLight(0xd7f0dc, 0.85);
    scene.add(treeAmbient);

    // start inside hall 1 Fire, looking at the pit
    const body = { x: -8, z: 6.2, yaw: Math.PI };
    const params = new URLSearchParams(window.location.search);
    if (params.get("hall") === "tree") {
      body.x = 12.5;
      body.z = 6.4;
      body.yaw = Math.PI;
    }
    let pitch = -0.06;
    const keys = new Set<string>();
    const hold = { forward: 0, back: 0, left: 0, right: 0 };

    const setHallLabel = () => {
      const label = hallRef.current;
      if (!label) return;
      label.textContent = body.x < 2 ? "Hall 1 · Fire" : "Hall 2 · Tree";
    };

    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      body.yaw -= dx * 0.005;
      pitch = Math.max(-0.7, Math.min(0.45, pitch - dy * 0.004));
    };
    const onUp = () => {
      dragging = false;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    const onKey = (event: KeyboardEvent) => {
      if (event.type === "keydown") keys.add(event.code);
      else keys.delete(event.code);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);

    const pad = host.parentElement?.querySelectorAll<HTMLButtonElement>("[data-walk]");
    const padDown = (event: Event) => {
      const key = (event.currentTarget as HTMLButtonElement).dataset.walk;
      if (key === "forward" || key === "back" || key === "left" || key === "right") hold[key] = 1;
    };
    const padUp = (event: Event) => {
      const key = (event.currentTarget as HTMLButtonElement).dataset.walk;
      if (key === "forward" || key === "back" || key === "left" || key === "right") hold[key] = 0;
    };
    pad?.forEach((button) => {
      button.addEventListener("pointerdown", padDown);
      button.addEventListener("pointerup", padUp);
      button.addEventListener("pointerleave", padUp);
    });

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const forward =
        hold.forward - hold.back + (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
      const strafe =
        hold.right - hold.left + (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
      const speed = 3.2;
      const nx = body.x + (Math.sin(body.yaw) * forward + Math.cos(body.yaw) * strafe) * speed * dt;
      const nz = body.z + (Math.cos(body.yaw) * forward - Math.sin(body.yaw) * strafe) * speed * dt;
      if (walkable(nx, body.z)) body.x = nx;
      if (walkable(body.x, nz)) body.z = nz;

      camera.position.set(body.x, 1.62, body.z);
      const lx = body.x + Math.sin(body.yaw) * Math.cos(pitch);
      const ly = 1.62 + Math.sin(pitch);
      const lz = body.z + Math.cos(body.yaw) * Math.cos(pitch);
      camera.lookAt(lx, ly, lz);

      const t = now / 1000;
      flames.forEach((flame, i) => {
        const s = 0.75 + Math.sin(t * 9 + flame.phase) * 0.18 + Math.sin(t * 15 + i) * 0.08;
        flame.mesh.scale.set(0.8 + Math.sin(t * 11 + i) * 0.12, s * 1.35, 0.8 + Math.cos(t * 8 + i) * 0.12);
      });
      fireLight.intensity = 16 + Math.sin(t * 8) * 3;
      setHallLabel();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      pad?.forEach((button) => {
        button.removeEventListener("pointerdown", padDown);
        button.removeEventListener("pointerup", padUp);
        button.removeEventListener("pointerleave", padUp);
      });
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <div className="eh1-immersive-hall" style={{ position: "relative", width: "100%", height: "100%" }}>
      <div ref={hostRef} style={{ position: "absolute", inset: 0 }} />
      <p
        style={{
          position: "absolute",
          top: 10,
          left: 0,
          right: 0,
          margin: 0,
          textAlign: "center",
          color: "#f3e6c4",
          fontSize: 15,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          pointerEvents: "none",
          textShadow: "0 1px 8px rgba(0,0,0,0.7)",
        }}
      >
        Download Explore Decide
      </p>
      <p
        ref={hallRef}
        style={{
          position: "absolute",
          top: 32,
          left: 0,
          right: 0,
          margin: 0,
          textAlign: "center",
          color: "#f7d7a1",
          fontSize: 13,
          letterSpacing: "0.08em",
          pointerEvents: "none",
          textShadow: "0 1px 6px rgba(0,0,0,0.8)",
        }}
      >
        Hall 1 · Fire
      </p>
      <div
        style={{
          position: "absolute",
          left: 12,
          bottom: 14,
          display: "grid",
          gridTemplateColumns: "44px 44px 44px",
          gridTemplateRows: "44px 44px",
          gap: 6,
          zIndex: 2,
        }}
      >
        <span />
        <button type="button" data-walk="forward" aria-label="Walk forward" style={padStyle}>
          ▲
        </button>
        <span />
        <button type="button" data-walk="left" aria-label="Step left" style={padStyle}>
          ◀
        </button>
        <button type="button" data-walk="back" aria-label="Walk back" style={padStyle}>
          ▼
        </button>
        <button type="button" data-walk="right" aria-label="Step right" style={padStyle}>
          ▶
        </button>
      </div>
    </div>
  );
}

const padStyle = {
  width: 44,
  height: 44,
  borderRadius: 10,
  border: "1px solid rgba(255,255,255,0.35)",
  background: "rgba(8,6,4,0.45)",
  color: "#f4efe6",
  fontSize: 16,
} as const;
