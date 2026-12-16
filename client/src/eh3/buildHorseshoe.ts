import * as THREE from "three";
import {
  CONCOURSE,
  GATE,
  HALLS,
  OPENINGS,
  PODIUM,
  RADII,
  ROOMS,
  SPOKES,
  arcPoint,
} from "./horseshoePlan";

const SPAN = Math.PI / 12;

const ACCENTS = [
  0xff6a1a, 0x3d8f55, 0x3aa0c8, 0xc4a574, 0xd7d2c4, 0x8eb4c9,
  0xc98452, 0xb9c0c6, 0xe0a24a, 0x7d8cff, 0x9ad7ff, 0xf0d7b0,
];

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

function plaque(lines: string[], width = 2.6) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 280;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.Mesh(new THREE.PlaneGeometry(width, width * 0.44));
  ctx.fillStyle = "rgba(6,12,20,0.94)";
  ctx.fillRect(0, 0, 640, 280);
  ctx.strokeStyle = "#e4c56a";
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 612, 252);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, index) => {
    ctx.fillStyle = index === 0 ? "#f6e7b4" : "#d7ece8";
    ctx.font = index === 0 ? "600 42px Georgia, 'Times New Roman', serif" : "26px 'Courier New', monospace";
    const y = lines.length === 1 ? 140 : 100 + index * 70;
    ctx.fillText(line, 320, y);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width * (280 / 640)),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true }),
  );
  return mesh;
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

function addHallProp(scene: THREE.Scene, index: number, phi: number, accent: THREE.MeshStandardMaterial, metal: THREE.Material) {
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
  if (index === 0) {
    piece(new THREE.CylinderGeometry(0.62, 0.78, 0.32, 18), 0.16, metal);
    piece(new THREE.ConeGeometry(0.3, 0.95, 12), 0.85);
  } else if (index === 1) {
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
    spots.forEach(([x, y, z]) => {
      const node = piece(new THREE.SphereGeometry(0.22, 14, 12), y);
      node.position.set(x, y, z);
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
  const light = new THREE.PointLight(ACCENTS[index], 1.4, 7, 2);
  light.position.set(point.x, 2.4, point.z);
  scene.add(light);
}

export function buildHorseshoe(scene: THREE.Scene) {
  const courtFloor = new THREE.MeshStandardMaterial({ color: 0x4a555c, roughness: 0.45, metalness: 0.22 });
  const aisleFloor = new THREE.MeshStandardMaterial({ color: 0x526068, roughness: 0.46, metalness: 0.18 });
  const hallFloor = new THREE.MeshStandardMaterial({ color: 0x3e4c56, roughness: 0.55, metalness: 0.1 });
  const blockFloor = new THREE.MeshStandardMaterial({ color: 0x46545c, roughness: 0.5, metalness: 0.14 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x3c5c72, roughness: 0.55, metalness: 0.12 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xb08948, emissive: 0x3a2410, emissiveIntensity: 0.35, metalness: 0.72, roughness: 0.32 });
  const goldBright = new THREE.MeshStandardMaterial({ color: 0xe1c56a, emissive: 0x7a4e12, emissiveIntensity: 0.7, metalness: 0.7, roughness: 0.28 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x0c1218, roughness: 0.9, metalness: 0.05, side: THREE.DoubleSide });

  const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: 0x10161c, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  scene.add(ground);

  scene.add(layFlat(sectorShape(0, RADII.courtOuter, -Math.PI / 2, Math.PI / 2, 28), 0.01, courtFloor));
  scene.add(layFlat(sectorShape(RADII.aisleInner, RADII.aisleOuter, -Math.PI / 2, Math.PI / 2, 32), 0.012, aisleFloor));
  HALLS.forEach((hall, index) => {
    const phi0 = -Math.PI / 2 + index * SPAN;
    scene.add(layFlat(sectorShape(RADII.hallInner, RADII.hallOuter, phi0 + 0.02, phi0 + SPAN - 0.02, 6), 0.02, hallFloor));
  });

  const roomFloors: [number, number, number, number][] = [
    [ROOMS.ext.x0, ROOMS.ext.x1, ROOMS.ext.z0, ROOMS.ext.z1],
    [ROOMS.upload.x0, ROOMS.upload.x1, ROOMS.upload.z0, ROOMS.upload.z1],
    [GATE.x0, GATE.x1, 2.15, ROOMS.ext.z1],
    [ROOMS.field.x0, ROOMS.field.x1, ROOMS.field.z0, ROOMS.field.z1],
    [ROOMS.cafe.x0, ROOMS.cafe.x1, ROOMS.cafe.z0, ROOMS.cafe.z1],
    [CONCOURSE.x0, CONCOURSE.x1, CONCOURSE.z0, CONCOURSE.z1],
  ];
  roomFloors.forEach(([x0, x1, z0, z1]) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), blockFloor);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((x0 + x1) / 2, 0.02, (z0 + z1) / 2);
    mesh.receiveShadow = true;
    scene.add(mesh);
  });

  const gaps = HALLS.map((hall) => hall.phi);
  const wallH = 5.2;
  addArcWall(scene, 20.2, -Math.PI / 2, Math.PI / 2, wallH, 0.38, navy, gaps.map((phi) => ({ phi, half: RADII.egressDoor + 0.01 })));
  addArcWall(scene, (RADII.courtOuter + RADII.aisleInner) / 2, -Math.PI / 2, Math.PI / 2, wallH, RADII.aisleInner - RADII.courtOuter, navy, gaps.map((phi) => ({ phi, half: RADII.courtDoor })));
  addArcWall(scene, (RADII.aisleOuter + RADII.hallInner) / 2, -Math.PI / 2, Math.PI / 2, wallH, RADII.hallInner - RADII.aisleOuter, navy, gaps.map((phi) => ({ phi, half: RADII.hallDoor })));
  addArcWall(scene, RADII.courtOuter - 0.05, -Math.PI / 2, Math.PI / 2, 0.14, 0.12, gold, []);
  for (let boundary = 1; boundary < 12; boundary++) {
    addRadialWall(scene, -Math.PI / 2 + boundary * SPAN, RADII.hallInner, RADII.hallOuter, wallH, navy);
  }
  addRadialWall(scene, -Math.PI / 2, RADII.aisleInner, 18.3, wallH, navy);
  addRadialWall(scene, Math.PI / 2, RADII.aisleInner, 18.3, wallH, navy);

  HALLS.forEach((hall) => {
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

  const arch = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.5, 0.42), gold);
  post.position.set(-2.05, 1.75, 0);
  const postRight = post.clone();
  postRight.position.x = 2.05;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 0.42), goldBright);
  lintel.position.set(0, 3.5, 0);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.08, 8, 28, Math.PI), goldBright);
  crown.rotation.z = Math.PI;
  crown.position.set(0, 3.5, 0);
  arch.add(post, postRight, lintel, crown);
  arch.position.set(0, 0, 2.02);
  scene.add(arch);
  const gateSign = plaque(["DPM CONTROL GATE"], 2.05);
  gateSign.position.set(0, 4.05, 2.05);
  scene.add(gateSign);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 36, 24),
    new THREE.MeshStandardMaterial({ color: 0xf0d48a, emissive: 0xc56a12, emissiveIntensity: 0.9, metalness: 0.62, roughness: 0.22 }),
  );
  core.position.set(0, 2.15, 0);
  core.castShadow = true;
  scene.add(core);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.9, 0.7, 20), gold);
  plinth.position.set(0, 0.35, 0);
  scene.add(plinth);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.045, 8, 48), goldBright);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.08;
  scene.add(halo);
  const coreSign = plaque(["PLANETARY CORE", "CENTRAL HUB"], 1.7);
  coreSign.position.set(0, 4.15, -1.35);
  scene.add(coreSign);

  // Spokes only. Pillar columns and the Block A circle row are not drawn:
  // the two A-101 sheets disagree, and neither is treated as governing.
  SPOKES.forEach((spoke) => {
    const dx = spoke.outer.x - spoke.inner.x;
    const dz = spoke.outer.z - spoke.inner.z;
    const length = Math.hypot(dx, dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.025, length), goldBright);
    mesh.position.set((spoke.inner.x + spoke.outer.x) / 2, 0.06, (spoke.inner.z + spoke.outer.z) / 2);
    mesh.rotation.y = Math.atan2(dx, dz);
    scene.add(mesh);
  });
  const spokeSign = plaque(["HUB AND SPOKE"], 2.1);
  spokeSign.position.set(0, 1.55, -3.15);
  spokeSign.rotation.y = Math.PI;
  scene.add(spokeSign);

  addBox(scene, PODIUM.x0, PODIUM.x1, PODIUM.z0, PODIUM.z1, 0.22, gold, 0.11);
  const lectern = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.32), goldBright);
  lectern.position.set(0, 0.74, 0.82);
  scene.add(lectern);
  const podiumSign = plaque(["PRESENTER PODIUM", "CONTROL STAND"], 2.2);
  podiumSign.position.set(0.95, 1.7, 0.82);
  podiumSign.rotation.y = -Math.PI / 2;
  scene.add(podiumSign);
  const gap = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.48, 24),
    new THREE.MeshBasicMaterial({ color: 0xf0d48a, side: THREE.DoubleSide }),
  );
  gap.rotation.x = -Math.PI / 2;
  gap.position.set(-1.5, 0.07, 0.9);
  scene.add(gap);
  const gapSign = plaque(["GAP FOR A PERSON", "TO STAND"], 1.8);
  gapSign.position.set(-1.5, 1.45, 0.35);
  scene.add(gapSign);

  const blockSigns: [string, string, number][] = [
    ["13  EXT-01", "ARRIVAL / ENTRY", -15.8],
    ["14  UPLOAD-01", "ORIENTATION", -6.4],
    ["15  FIELD-01", "SHARED MATRIX", 6.4],
    ["17  CAFE-01", "COMPLETION", 15.8],
  ];
  blockSigns.forEach(([title, subtitle, x]) => {
    const sign = plaque([title, subtitle]);
    sign.position.set(x, 2.35, 2.4);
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

  const table = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 24), gold);
  table.position.set(-6.4, 0.78, 5.4);
  scene.add(table);
  const tableTop = new THREE.Mesh(
    new THREE.CircleGeometry(1.05, 24),
    new THREE.MeshStandardMaterial({ color: 0x12343c, emissive: 0x14555c, emissiveIntensity: 0.45, roughness: 0.4 }),
  );
  tableTop.rotation.x = -Math.PI / 2;
  tableTop.position.set(-6.4, 0.86, 5.4);
  scene.add(tableTop);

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

  HALLS.forEach((hall, index) => {
    const accent = new THREE.MeshStandardMaterial({
      color: ACCENTS[index],
      emissive: ACCENTS[index],
      emissiveIntensity: 0.45,
      roughness: 0.42,
      metalness: 0.18,
    });
    addHallProp(scene, index, hall.phi, accent, gold);
    const signPoint = arcPoint(hall.phi, 14.45);
    const sign = plaque([`${hall.id}  ${hall.name.toUpperCase()}`, `HALL ${hall.index}`], 2.15);
    sign.position.set(signPoint.x, 2.45, signPoint.z);
    sign.rotation.y = -hall.phi;
    scene.add(sign);
  });

  OPENINGS.slice(8).forEach((opening) => {
    const sign = plaque(["EGRESS"], 1.05);
    sign.position.set((opening.x0 + opening.x1) / 2, 1.8, (opening.z0 + opening.z1) / 2);
    sign.rotation.y = opening.x0 < 0 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(sign);
  });

  scene.add(new THREE.HemisphereLight(0xf2f7f8, 0x2a241c, 2.6));
  const fill = new THREE.DirectionalLight(0xfff6e4, 2.4);
  fill.position.set(-6, 18, 12);
  scene.add(fill);
  const coreLight = new THREE.PointLight(0xffd59a, 28, 32, 2);
  coreLight.position.set(0, 4.6, 0);
  scene.add(coreLight);
  const gateLight = new THREE.PointLight(0xf0d48a, 14, 18, 2);
  gateLight.position.set(0, 3.4, 4.2);
  scene.add(gateLight);
  [[-15.8, 5.2], [-6.4, 5.2], [6.4, 5.2], [15.8, 5.4], [0, 10]].forEach(([x, z]) => {
    const light = new THREE.PointLight(0xd7ebe8, 8, 11, 2);
    light.position.set(x, 3.2, z);
    scene.add(light);
  });

  return { core };
}
