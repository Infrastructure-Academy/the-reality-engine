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
const DOME_SQUASH = 0.78;
const DOME_SPRING = 4.72;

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
    ctx.fillStyle = "#1a1c22";
    ctx.fillRect(0, 0, width, height);
    const tile = 256;
    for (let y = 0; y < height; y += tile) {
      for (let x = 0; x < width; x += tile) {
        const shade = 38 + ((x * 13 + y * 7) % 10);
        ctx.fillStyle = `rgb(${shade + 8}, ${shade + 10}, ${shade + 16})`;
        ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
        const sheen = ctx.createLinearGradient(x, y + tile, x + tile, y);
        sheen.addColorStop(0, "rgba(232, 206, 140, 0.18)");
        sheen.addColorStop(0.45, "rgba(90, 96, 112, 0.08)");
        sheen.addColorStop(1, "rgba(8, 10, 14, 0.35)");
        ctx.fillStyle = sheen;
        ctx.fillRect(x + 6, y + 6, tile - 12, tile - 12);
      }
    }
    for (let i = 0; i < 5200; i++) {
      const x = (i * 73) % width;
      const y = (i * 41) % height;
      const shade = 28 + (i * 17) % 18;
      ctx.fillStyle = `rgba(${shade + 10}, ${shade + 12}, ${shade + 18}, 0.16)`;
      ctx.fillRect(x, y, 3 + (i % 6), 2 + (i % 4));
    }
    ctx.strokeStyle = "rgba(196, 162, 78, 0.16)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= width; i += tile) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }
  }, 1024, 1024);
}

function cofferTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = "#121820";
    ctx.fillRect(0, 0, width, height);
    const cols = 18;
    const rows = 8;
    const cw = width / cols;
    const ch = height / rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        const y = row * ch;
        ctx.fillStyle = "#c4a15a";
        ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
        ctx.fillStyle = "#1a2434";
        ctx.fillRect(x + 7, y + 7, cw - 14, ch - 14);
        ctx.fillStyle = "#243044";
        ctx.fillRect(x + 14, y + 14, cw - 28, ch - 28);
        const lip = ctx.createLinearGradient(x, y, x, y + ch);
        lip.addColorStop(0, "rgba(232, 196, 110, 0.42)");
        lip.addColorStop(0.28, "rgba(80, 96, 120, 0.08)");
        lip.addColorStop(1, "rgba(0, 0, 0, 0.38)");
        ctx.fillStyle = lip;
        ctx.fillRect(x + 14, y + 14, cw - 28, ch - 28);
        ctx.strokeStyle = "rgba(214, 172, 86, 0.82)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 5, y + 5, cw - 10, ch - 10);
      }
    }
  }, 2048, 1024);
}

function fluteTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = "#2a3548";
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 28; i++) {
      const x = (i / 28) * width;
      const groove = ctx.createLinearGradient(x, 0, x + width / 28, 0);
      groove.addColorStop(0, "#1a2434");
      groove.addColorStop(0.38, "#6a7a90");
      groove.addColorStop(0.62, "#3e4c62");
      groove.addColorStop(1, "#243044");
      ctx.fillStyle = groove;
      ctx.fillRect(x, 0, width / 28, height);
    }
  }, 512, 512);
}

function navyPanelTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = "#142033";
    ctx.fillRect(0, 0, width, height);
    const cols = 4;
    const rows = 3;
    const cw = width / cols;
    const ch = height / rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        const y = row * ch;
        ctx.fillStyle = "#1a2b44";
        ctx.fillRect(x + 8, y + 8, cw - 16, ch - 16);
        ctx.strokeStyle = "rgba(212, 176, 90, 0.55)";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 10, y + 10, cw - 20, ch - 20);
        ctx.strokeStyle = "rgba(212, 176, 90, 0.22)";
        ctx.beginPath();
        ctx.moveTo(x + cw / 2, y + 18);
        ctx.lineTo(x + cw - 22, y + ch / 2);
        ctx.lineTo(x + cw / 2, y + ch - 18);
        ctx.lineTo(x + 22, y + ch / 2);
        ctx.closePath();
        ctx.stroke();
      }
    }
  }, 1024, 1024);
}

function stoneWallTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = "#6a5e50";
    ctx.fillRect(0, 0, width, height);
    const course = 72;
    for (let y = 0; y < height; y += course) {
      const offset = ((y / course) % 2) * 48;
      for (let x = -48; x < width; x += 96) {
        const shade = 118 + ((x * 3 + y * 5) % 18);
        ctx.fillStyle = `rgb(${shade + 8}, ${shade + 2}, ${shade - 6})`;
        ctx.fillRect(x + offset + 2, y + 2, 92, course - 4);
      }
    }
    for (let i = 0; i < 2800; i++) {
      const x = (i * 61) % width;
      const y = (i * 37) % height;
      const shade = 96 + (i * 11) % 28;
      ctx.fillStyle = `rgba(${shade + 10}, ${shade + 4}, ${shade - 8}, 0.28)`;
      ctx.fillRect(x, y, 4 + (i % 7), 3 + (i % 5));
    }
  }, 1024, 1024);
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
  ctx.strokeStyle = "rgba(255, 226, 150, 0.85)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.shadowColor = "rgba(255, 214, 120, 0.55)";
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function earthTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.clearRect(0, 0, width, height);
    const ocean = ctx.createLinearGradient(0, 0, 0, height);
    ocean.addColorStop(0, "#b88628");
    ocean.addColorStop(0.45, "#d4a43a");
    ocean.addColorStop(1, "#9a6c1c");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 1800; i++) {
      const x = (i * 89) % width;
      const y = (i * 47) % height;
      ctx.fillStyle = `rgba(255, ${214 + (i % 30)}, 120, ${0.05 + (i % 5) * 0.014})`;
      ctx.fillRect(x, y, 3 + (i % 4), 2);
    }
    const project = (lon: number, lat: number): [number, number] => [
      ((lon + 180) / 360) * width,
      ((90 - lat) / 180) * height,
    ];
    const land = (points: [number, number][], fill: string) => {
      paintContinent(ctx, points.map(([lon, lat]) => project(lon, lat)), fill);
    };
    const gold = "#ffe9a8";
    const goldDeep = "#f0d078";
    const ice = "#fff6d8";
    land([[-168, 66], [-153, 70], [-140, 70], [-128, 71], [-105, 73], [-88, 73], [-80, 68], [-68, 62], [-64, 58], [-56, 52], [-64, 46], [-70, 42], [-74, 40], [-76, 35], [-81, 31], [-81, 25], [-90, 29], [-97, 26], [-97, 16], [-105, 20], [-110, 24], [-114, 28], [-117, 32], [-122, 36], [-124, 40], [-124, 48], [-130, 54], [-136, 58], [-148, 60], [-158, 58], [-165, 64]], gold);
    land([[-80, 9], [-77, 8], [-72, 12], [-62, 11], [-60, 8], [-52, 4], [-50, 0], [-44, -2], [-35, -5], [-35, -8], [-39, -16], [-39, -22], [-42, -23], [-48, -28], [-52, -33], [-58, -38], [-62, -40], [-65, -45], [-68, -52], [-68, -55], [-72, -52], [-74, -48], [-73, -42], [-72, -36], [-71, -30], [-71, -18], [-76, -14], [-79, -6], [-80, -2], [-79, 2]], goldDeep);
    land([[-17, 21], [-16, 15], [-16, 12], [-13, 8], [-8, 4], [-5, 5], [5, 4], [9, 4], [9, -1], [12, -6], [13, -12], [12, -17], [14, -22], [18, -29], [20, -34], [26, -34], [28, -33], [32, -29], [33, -26], [35, -22], [40, -16], [40, -10], [43, -1], [51, 12], [43, 12], [43, 11], [39, 15], [37, 18], [33, 28], [32, 31], [25, 32], [20, 32], [10, 33], [10, 37], [3, 36], [-2, 35], [-6, 35], [-9, 31], [-13, 28], [-17, 21]], gold);
    land([[-10, 36], [-9, 39], [-9, 43], [-8, 43], [-2, 43], [-1, 46], [-4, 48], [-5, 50], [1, 51], [2, 51], [4, 52], [7, 53], [8, 54], [8, 57], [10, 58], [12, 56], [12, 55], [14, 54], [19, 54], [21, 56], [24, 58], [22, 60], [21, 63], [25, 65], [28, 70], [25, 71], [20, 70], [16, 69], [12, 66], [10, 64], [5, 62], [5, 59], [8, 58], [6, 53], [4, 52], [0, 51], [-5, 50], [-5, 48], [-1, 46], [-2, 43], [-8, 44], [-9, 42], [-9, 37], [-6, 36]], goldDeep);
    land([[-24, 65], [-22, 66], [-18, 66], [-14, 65], [-13, 65], [-16, 64], [-20, 63], [-23, 64]], goldDeep);
    land([[28, 41], [32, 36], [36, 36], [36, 32], [34, 31], [32, 31], [35, 28], [34, 28], [33, 30], [35, 33], [36, 36], [40, 37], [44, 38], [48, 38], [48, 30], [50, 27], [56, 27], [57, 25], [60, 25], [62, 25], [66, 25], [68, 24], [70, 21], [72, 21], [73, 16], [77, 8], [80, 10], [80, 13], [82, 16], [80, 16], [87, 21], [89, 22], [92, 21], [92, 16], [94, 16], [98, 8], [100, 7], [102, 2], [104, 1], [109, 2], [109, 7], [105, 10], [109, 14], [109, 12], [106, 10], [109, 16], [108, 18], [106, 20], [109, 21], [110, 20], [108, 16], [109, 13], [117, 23], [120, 23], [122, 30], [122, 37], [126, 35], [128, 35], [129, 37], [128, 38], [130, 42], [132, 43], [135, 45], [140, 46], [142, 47], [142, 52], [143, 53], [142, 59], [156, 60], [163, 60], [170, 66], [180, 68], [180, 65], [170, 60], [162, 58], [160, 55], [156, 51], [142, 47], [140, 42], [135, 35], [132, 34], [128, 33], [126, 34], [122, 31], [120, 26], [118, 24], [110, 20], [109, 14], [105, 10], [100, 6], [98, 8], [97, 16], [94, 16], [92, 21], [88, 22], [80, 15], [77, 8], [73, 16], [70, 21], [66, 25], [62, 25], [57, 26], [52, 27], [48, 30], [44, 38], [40, 41], [36, 36], [32, 36], [28, 41]], gold);
    land([[68, 24], [72, 21], [73, 16], [77, 8], [80, 10], [80, 15], [82, 17], [80, 16], [87, 21], [80, 22], [73, 20], [70, 22]], goldDeep);
    land([[113, -22], [114, -28], [115, -34], [118, -35], [123, -34], [129, -32], [134, -33], [137, -35], [140, -38], [147, -38], [150, -37], [153, -28], [153, -25], [146, -19], [145, -15], [142, -11], [136, -12], [132, -12], [129, -14], [125, -14], [122, -18], [114, -20]], goldDeep);
    land([[-45, 60], [-43, 60], [-22, 70], [-20, 76], [-22, 82], [-40, 83], [-55, 82], [-68, 76], [-60, 70], [-52, 66]], ice);
    land([[-180, -72], [-120, -74], [-60, -72], [0, -70], [60, -72], [120, -74], [180, -72], [180, -90], [-180, -90]], ice);
    const cities: [number, number][] = [
      [-74, 40], [-87, 41], [-118, 34], [-122, 37], [-99, 19], [-46, -23], [-58, -34],
      [-0.1, 51], [2, 48], [13, 52], [12, 41], [-3, 40], [37, 55], [31, 30],
      [28, -26], [3, 6], [77, 28], [72, 19], [88, 22], [121, 31], [139, 35],
      [126, 37], [100, 13], [106, -6], [151, -33], [144, -37],
    ];
    const cityLights: [number, number, number][] = [
      [-74, 40, 22], [-87, 41, 16], [-118, 34, 18], [-122, 37, 14], [-99, 19, 16],
      [-46, -23, 18], [-58, -34, 14], [-0.1, 51, 20], [2, 48, 16], [13, 52, 14],
      [12, 41, 12], [-3, 40, 12], [37, 55, 16], [31, 30, 14], [28, -26, 12],
      [3, 6, 12], [77, 28, 18], [72, 19, 16], [88, 22, 14], [121, 31, 20],
      [139, 35, 22], [126, 37, 14], [100, 13, 12], [106, -6, 14], [151, -33, 14],
      [144, -37, 12], [-79, 43, 12], [-123, 49, 10], [55, 25, 12], [67, 24, 12],
      [114, 22, 14], [103, 1, 12], [-43, -22, 12], [18, 59, 8], [24, 60, 8],
    ];
    cityLights.forEach(([lon, lat, size]) => {
      const [x, y] = project(lon, lat);
      const glow = ctx.createRadialGradient(x, y, 0.6, x, y, size * 1.15);
      glow.addColorStop(0, "rgba(255, 255, 245, 1)");
      glow.addColorStop(0.16, "rgba(255, 244, 190, 0.98)");
      glow.addColorStop(0.42, "rgba(255, 214, 96, 0.62)");
      glow.addColorStop(1, "rgba(255, 180, 50, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 250, 220, 0.95)";
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.6, size * 0.12), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = "rgba(255, 214, 110, 0.28)";
    ctx.lineWidth = 1.4;
    const links: [number, number, number, number][] = [
      [-74, 40, -0.1, 51], [-0.1, 51, 37, 55], [2, 48, 31, 30], [31, 30, 77, 28],
      [77, 28, 121, 31], [121, 31, 139, 35], [-118, 34, -74, 40], [-46, -23, 3, 6],
      [28, -26, 77, 28], [151, -33, 106, -6], [-99, 19, -46, -23], [13, 52, 37, 55],
    ];
    links.forEach(([lon0, lat0, lon1, lat1]) => {
      const [x0, y0] = project(lon0, lat0);
      const [x1, y1] = project(lon1, lat1);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 28, x1, y1);
      ctx.stroke();
    });
    for (let i = 0; i < 220; i++) {
      const x = ((i * 97) % width);
      const y = 90 + ((i * 53) % (height - 180));
      const glow = ctx.createRadialGradient(x, y, 0.4, x, y, 5 + (i % 6));
      glow.addColorStop(0, "rgba(255, 244, 190, 0.7)");
      glow.addColorStop(1, "rgba(255, 190, 80, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 2048, 1024);
}

function earthMaterial(map: THREE.CanvasTexture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: map },
      glow: { value: 1.06 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D map;
      uniform float glow;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec3 tex = texture2D(map, vUv).rgb;
        float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 1.85);
        float luma = dot(tex, vec3(0.34, 0.48, 0.18));
        vec3 gold = mix(tex, vec3(1.0, 0.88, 0.5), 0.1);
        vec3 lit = gold * (0.94 + luma * 0.42) * glow;
        vec3 rim = vec3(1.0, 0.88, 0.5) * fresnel * 1.15;
        vec3 core = vec3(1.0, 0.84, 0.4) * pow(luma, 1.35) * 0.16;
        gl_FragColor = vec4(lit + rim + core, 1.0);
      }
    `,
  });
}

function darkStoneTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = "#2a2c30";
    ctx.fillRect(0, 0, width, height);
    const course = 64;
    for (let y = 0; y < height; y += course) {
      const offset = ((y / course) % 2) * 42;
      for (let x = -42; x < width; x += 84) {
        const shade = 46 + ((x * 5 + y * 3) % 16);
        ctx.fillStyle = `rgb(${shade + 6}, ${shade + 5}, ${shade + 4})`;
        ctx.fillRect(x + offset + 2, y + 2, 80, course - 4);
        ctx.strokeStyle = "rgba(18, 16, 14, 0.55)";
        ctx.strokeRect(x + offset + 2, y + 2, 80, course - 4);
      }
    }
    for (let i = 0; i < 2400; i++) {
      const x = (i * 53) % width;
      const y = (i * 29) % height;
      const shade = 38 + (i * 9) % 22;
      ctx.fillStyle = `rgba(${shade + 8}, ${shade + 6}, ${shade + 4}, 0.28)`;
      ctx.fillRect(x, y, 3 + (i % 5), 2 + (i % 4));
    }
  }, 1024, 1024);
}

function flameMaterial(seed: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      time: { value: 0 },
      seed: { value: seed },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float seed;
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
        float n = noise(vec2(uv.x * 3.4 + seed, uv.y * 2.6 - time * 1.55));
        float n2 = noise(vec2(uv.x * 7.2 - seed, uv.y * 5.4 - time * 2.35));
        float n3 = noise(vec2(uv.x * 13.0 + seed * 0.4, uv.y * 9.0 - time * 3.1));
        float sway = (n - 0.5) * 0.22 + (n2 - 0.5) * 0.08;
        float taper = 0.08 + (1.0 - uv.y) * 0.34;
        float body = 1.0 - smoothstep(0.0, taper, abs(uv.x - 0.5 + sway));
        float tip = 1.0 - smoothstep(0.18, 1.02, uv.y + n * 0.16 + n3 * 0.06);
        float flame = body * tip * (0.55 + n2 * 0.35 + n3 * 0.2);
        flame *= smoothstep(0.0, 0.08, uv.y);
        vec3 col = mix(vec3(0.95, 0.18, 0.02), vec3(1.0, 0.55, 0.08), uv.y);
        col = mix(col, vec3(1.0, 0.86, 0.32), pow(1.0 - uv.y, 1.4) * body);
        col = mix(col, vec3(1.0, 0.97, 0.82), pow(1.0 - uv.y, 3.4) * body * (0.7 + n3 * 0.3));
        gl_FragColor = vec4(col, min(1.0, flame * 1.15));
      }
    `,
  });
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
    wash.addColorStop(0, "#3a2a1c");
    wash.addColorStop(1, "#1a1410");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#d4b06a";
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, width - 32, height - 32);
    ctx.fillStyle = "#f3d48a";
    ctx.font = "600 36px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    const title = kind === "hearth" ? "THE HEARTH" : kind === "flame" ? "PYROTECHNOLOGY" : "FIRST TOOLS";
    ctx.fillText(title, width / 2, 70);
    ctx.fillStyle = "#d7c4a0";
    ctx.font = "500 22px Georgia, 'Times New Roman', serif";
    ctx.fillText(kind === "flame" ? "CONTROLLED FIRE" : "STONE  ·  BONE  ·  CLAY", width / 2, 108);
    if (kind === "flame") {
      const glow = ctx.createRadialGradient(width / 2, height * 0.64, 10, width / 2, height * 0.58, 150);
      glow.addColorStop(0, "rgba(255, 230, 150, 0.95)");
      glow.addColorStop(0.4, "rgba(255, 120, 30, 0.75)");
      glow.addColorStop(1, "rgba(80, 20, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(width / 2, height * 0.3);
      ctx.bezierCurveTo(width * 0.68, height * 0.5, width * 0.64, height * 0.82, width / 2, height * 0.9);
      ctx.bezierCurveTo(width * 0.36, height * 0.82, width * 0.32, height * 0.5, width / 2, height * 0.3);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#f0d48a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(width / 2, height * 0.6, 78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#8a8174";
      ctx.beginPath();
      ctx.ellipse(width / 2, height * 0.64, 54, 28, 0, 0, Math.PI * 2);
      ctx.fill();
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
  const cloth = new THREE.MeshStandardMaterial({ color: coat, roughness: 0.68, metalness: 0.06 });
  const trousers = new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.74, metalness: 0.04 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xc4a07a, roughness: 0.62 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x2a221c, roughness: 0.8 });
  const shoe = new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.55 });
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.78, 10), trousers);
  legL.position.set(-0.07, 0.4, 0);
  const legR = legL.clone();
  legR.position.x = 0.07;
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.2), shoe);
  shoeL.position.set(-0.07, 0.03, 0.03);
  const shoeR = shoeL.clone();
  shoeR.position.x = 0.07;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.56, 14), cloth);
  torso.position.y = 1.08;
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10), cloth);
  shoulders.scale.set(1.2, 0.5, 0.72);
  shoulders.position.y = 1.32;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.08, 8), skin);
  neck.position.y = 1.4;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), skin);
  head.position.y = 1.52;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.108, 12, 10, 0, Math.PI * 2, 0, Math.PI / 1.7), hair);
  cap.position.y = 1.545;
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.52, 8), cloth);
  armL.position.set(-0.2, 1.05, 0);
  armL.rotation.z = 0.14;
  const armR = armL.clone();
  armR.position.x = 0.2;
  armR.rotation.z = -0.14;
  group.add(legL, legR, shoeL, shoeR, torso, shoulders, neck, head, cap, armL, armR);
  scene.add(group);
}

function addColumn(scene: THREE.Scene, x: number, z: number, stone: THREE.Material, gold: THREE.Material, goldBright: THREE.Material, plaqueText?: string) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const fluteMap = fluteTexture();
  fluteMap.wrapS = THREE.RepeatWrapping;
  fluteMap.wrapT = THREE.RepeatWrapping;
  fluteMap.repeat.set(1, 2);
  const columnStone = new THREE.MeshStandardMaterial({
    map: fluteMap,
    color: 0xa8b6c8,
    roughness: 0.38,
    metalness: 0.12,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 4.55, 48), columnStone);
  shaft.position.y = 2.52;
  group.add(shaft);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.92), stone);
  plinth.position.y = 0.08;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.52, 0.26, 32), gold);
  base.position.y = 0.28;
  const lowerBand = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.048, 12, 36), goldBright);
  lowerBand.rotation.x = Math.PI / 2;
  lowerBand.position.y = 0.52;
  const midBand = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 12, 36), goldBright);
  midBand.rotation.x = Math.PI / 2;
  midBand.position.y = 2.48;
  const upperBand = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.042, 12, 36), goldBright);
  upperBand.rotation.x = Math.PI / 2;
  upperBand.position.y = 4.38;
  const echinus = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.3, 0.18, 28), goldBright);
  echinus.position.y = 4.58;
  const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.46, 0.16, 28), gold);
  capital.position.y = 4.74;
  const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.12, 0.86), goldBright);
  abacus.position.y = 4.88;
  group.add(plinth, base, lowerBand, midBand, upperBand, echinus, capital, abacus);
  if (plaqueText) {
    const plate = lintelSign(plaqueText, 0.42);
    const inward = new THREE.Vector3(-x, 0, -z).normalize();
    plate.position.set(inward.x * 0.36, 1.55, inward.z * 0.36);
    plate.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), inward);
    group.add(plate);
  }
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
  const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.28, height, 0.52), stone);
  jamb.position.set(-opening / 2, height / 2, 0);
  const jambRight = jamb.clone();
  jambRight.position.x = opening / 2;
  const crown = new THREE.Mesh(new THREE.TorusGeometry(opening / 2, 0.1, 10, 32, Math.PI), gold);
  crown.position.set(0, height, 0);
  const innerCrown = new THREE.Mesh(new THREE.TorusGeometry(opening / 2 - 0.12, 0.045, 8, 28, Math.PI), gold);
  innerCrown.position.set(0, height, 0.04);
  const recess = new THREE.Mesh(
    new THREE.CircleGeometry(opening / 2 - 0.06, 24, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x1a140c }),
  );
  recess.position.set(0, height, -0.08);
  group.add(jamb, jambRight, crown, innerCrown, recess);
  if (label) {
    const sign = lintelSign(label, Math.min(2.35, opening + 0.4));
    sign.position.set(0, height + 0.42, 0.2);
    group.add(sign);
    [-1, 1].forEach((side) => {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, height, 16), stone);
      column.position.set(side * (opening / 2 + 0.34), height / 2, 0.1);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 16), gold);
      band.rotation.x = Math.PI / 2;
      band.position.set(column.position.x, 0.42, 0.1);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.16, 14), gold);
      cap.position.set(column.position.x, height + 0.06, 0.1);
      group.add(column, band, cap);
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
  const stoneCase = new THREE.MeshStandardMaterial({ color: 0x3a342c, roughness: 0.78, metalness: 0.08 });
  const frame = new THREE.MeshStandardMaterial({ color: 0xc4a15a, metalness: 0.62, roughness: 0.28, emissive: 0x4a3010, emissiveIntensity: 0.18 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.78, 0.68), stoneCase);
  plinth.position.set(0, 0.39, -0.08);
  const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.72), frame);
  plinthCap.position.set(0, 0.8, -0.08);
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 1.52, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x2c241c, roughness: 0.72, emissive: 0x6a4018, emissiveIntensity: 0.34 }),
  );
  back.position.set(0, 1.58, -0.36);
  const glassFront = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.46, 0.02), glass);
  glassFront.position.set(0, 1.56, 0.24);
  const glassSheen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 1.38),
    new THREE.MeshBasicMaterial({ color: 0xd8f0ea, transparent: true, opacity: 0.08, depthWrite: false }),
  );
  glassSheen.position.set(0, 1.56, 0.255);
  const glassLeft = new THREE.Mesh(new THREE.BoxGeometry(0.016, 1.46, 0.58), glass);
  glassLeft.position.set(-0.63, 1.56, -0.05);
  const glassRight = glassLeft.clone();
  glassRight.position.x = 0.63;
  const glassTop = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.016, 0.6), glass);
  glassTop.position.set(0, 2.28, -0.05);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.7), stoneCase);
  cap.position.set(0, 2.34, -0.05);
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.5, 0.035), frame);
  postL.position.set(-0.64, 1.56, 0.24);
  const postR = postL.clone();
  postR.position.x = 0.64;
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.03, 0.03), frame);
  railTop.position.set(0, 2.28, 0.24);
  const railBot = railTop.clone();
  railBot.position.y = 0.84;
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.025, 0.44), stoneCase);
  shelf.position.set(0, 1.28, -0.04);
  const shelfHigh = shelf.clone();
  shelfHigh.position.y = 1.78;
  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 0.025, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc56a, emissiveIntensity: 1.7 }),
  );
  lamp.position.set(0, 2.2, -0.04);
  const handaxe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), artefact);
  handaxe.scale.set(2.1, 0.62, 0.95);
  handaxe.rotation.z = 0.35;
  handaxe.position.set(-0.28, 1.38, 0.04);
  const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.048, 0.4, 8), artefact);
  bone.rotation.z = 0.7;
  bone.position.set(0.24, 1.42, 0.04);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 12), artefact);
  pot.position.set(0.02, 1.4, 0.08);
  const flake = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11), artefact);
  flake.scale.set(1.5, 0.48, 1.05);
  flake.position.set(-0.18, 1.88, 0.04);
  const coreStone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), artefact);
  coreStone.position.set(0.22, 1.88, 0.04);
  display.add(
    plinth, plinthCap, back, glassFront, glassSheen, glassLeft, glassRight, glassTop, cap,
    postL, postR, railTop, railBot, shelf, shelfHigh, lamp,
    handaxe, bone, pot, flake, coreStone,
  );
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

  const HALL_R = 3.18;
  const wallMap = darkStoneTexture();
  wallMap.wrapS = THREE.RepeatWrapping;
  wallMap.wrapT = THREE.RepeatWrapping;
  wallMap.repeat.set(4.4, 2.4);
  const hallStone = new THREE.MeshStandardMaterial({
    map: wallMap,
    color: 0x8a847c,
    roughness: 0.78,
    metalness: 0.06,
    emissive: 0x2a1c10,
    emissiveIntensity: 0.16,
    side: THREE.BackSide,
  });
  const hallStoneFront = hallStone.clone();
  hallStoneFront.side = THREE.DoubleSide;
  const floorMap = stoneFloorTexture();
  floorMap.wrapS = THREE.RepeatWrapping;
  floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(2.4, 2.4);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(HALL_R - 0.04, 72),
    new THREE.MeshStandardMaterial({
      map: floorMap,
      color: 0x4a4e56,
      roughness: 0.16,
      metalness: 0.22,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.03;
  group.add(floor);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(HALL_R, HALL_R, 4.35, 72, 1, true), hallStone);
  drum.position.y = 2.18;
  group.add(drum);
  const vault = new THREE.Mesh(
    new THREE.SphereGeometry(HALL_R, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
    hallStone,
  );
  vault.scale.y = 0.48;
  vault.position.y = 4.22;
  group.add(vault);

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(HALL_R - 0.16, 0.042, 8, 32, Math.PI), gold);
    rib.rotation.y = angle;
    rib.position.y = 4.22;
    group.add(rib);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.05, 0.34), hallStoneFront);
    pier.position.set(Math.sin(angle) * (HALL_R - 0.16), 2.02, Math.cos(angle) * (HALL_R - 0.16));
    pier.rotation.y = angle;
    group.add(pier);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.07, 8, 24, Math.PI), hallStoneFront);
    arch.position.set(Math.sin(angle) * (HALL_R - 0.2), 2.72, Math.cos(angle) * (HALL_R - 0.2));
    arch.rotation.y = angle;
    group.add(arch);
    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.022, 6, 24, Math.PI), gold);
    archTrim.position.copy(arch.position);
    archTrim.rotation.y = angle;
    group.add(archTrim);
    const cove = new THREE.Mesh(
      new THREE.TorusGeometry(HALL_R - 0.24, 0.03, 6, 22, Math.PI / 6),
      new THREE.MeshStandardMaterial({ color: 0xe8c878, emissive: 0xffc56a, emissiveIntensity: 1.05, metalness: 0.4, roughness: 0.28 }),
    );
    cove.rotation.x = Math.PI / 2;
    cove.rotation.z = angle;
    cove.position.y = 3.88;
    group.add(cove);
  }

  const pitMap = stoneWallTexture();
  pitMap.wrapS = THREE.RepeatWrapping;
  pitMap.wrapT = THREE.RepeatWrapping;
  pitMap.repeat.set(2.2, 1.4);
  const pitStone = new THREE.MeshStandardMaterial({ map: pitMap, color: 0x6a6258, roughness: 0.96, metalness: 0.02 });
  const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.08, 2.24, 0.16, 64), pitStone);
  dais.position.y = 0.09;
  const step = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.92, 0.18, 56), pitStone);
  step.position.y = 0.25;
  const pit = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.4, 0.28, 48), pitStone);
  pit.position.y = 0.46;
  group.add(dais, step, pit);
  const rimStone = new THREE.MeshStandardMaterial({ map: pitMap, color: 0x7a7268, roughness: 0.94, metalness: 0.03 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.14, 12, 56), rimStone);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.64;
  const rimUpper = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.1, 10, 48), rimStone);
  rimUpper.rotation.x = Math.PI / 2;
  rimUpper.position.y = 0.78;
  group.add(rim, rimUpper);
  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2;
    const block = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13 + (i % 3) * 0.012, 0.15, 0.18 + (i % 2) * 0.03, 7),
      new THREE.MeshStandardMaterial({
        map: pitMap,
        color: i % 2 ? 0x7a7268 : 0x5e584f,
        roughness: 0.96,
        metalness: 0.02,
      }),
    );
    block.position.set(Math.cos(angle) * 1.28, 0.72, Math.sin(angle) * 1.28);
    block.rotation.y = -angle + (i % 3) * 0.08;
    group.add(block);
  }
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.96, 1.12, 0.16, 32),
    new THREE.MeshStandardMaterial({ color: 0x1c120c, roughness: 0.94, emissive: 0x6a2808, emissiveIntensity: 0.55 }),
  );
  bowl.position.y = 0.7;
  const underglow = new THREE.Mesh(
    new THREE.TorusGeometry(1.92, 0.028, 8, 48),
    new THREE.MeshStandardMaterial({ color: 0xffc56a, emissive: 0xffb24a, emissiveIntensity: 1.15, metalness: 0.3, roughness: 0.3 }),
  );
  underglow.rotation.x = Math.PI / 2;
  underglow.position.y = 0.04;
  group.add(bowl, underglow);

  const barkMap = canvasTexture((ctx, width, height) => {
    ctx.fillStyle = "#3a2416";
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 80; i++) {
      ctx.strokeStyle = `rgba(${28 + (i % 20)}, ${16 + (i % 10)}, 8, 0.55)`;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, (i / 80) * height);
      ctx.bezierCurveTo(width * 0.3, (i / 80) * height + 8, width * 0.7, (i / 80) * height - 6, width, (i / 80) * height);
      ctx.stroke();
    }
  }, 256, 256);
  barkMap.wrapS = THREE.RepeatWrapping;
  barkMap.wrapT = THREE.RepeatWrapping;
  const logMat = new THREE.MeshStandardMaterial({ map: barkMap, color: 0x6a4428, roughness: 0.92, emissive: 0x4a1808, emissiveIntensity: 0.28 });
  const charMat = new THREE.MeshStandardMaterial({ color: 0x1a120e, roughness: 0.96, emissive: 0x5a1c08, emissiveIntensity: 0.42 });
  const ember = new THREE.MeshStandardMaterial({ color: 0xff7a22, emissive: 0xff5a10, emissiveIntensity: 1.45, roughness: 0.5 });
  [
    [-0.42, 0.12, 0.28, 1.42, 0.86],
    [0.38, -0.18, -0.62, 1.36, 0.84],
    [0.02, 0.36, 1.08, 1.48, 0.9],
    [-0.16, -0.34, 0.12, 1.3, 0.82],
    [0.28, 0.2, 2.12, 1.38, 0.92],
    [-0.26, 0.04, 1.68, 1.32, 0.86],
    [0.12, -0.06, 0.78, 1.18, 0.98],
    [-0.08, 0.08, 2.48, 1.05, 1.04],
    [0.2, -0.24, 1.38, 0.98, 1.0],
    [-0.3, -0.1, 0.95, 1.12, 1.08],
    [0.08, 0.22, 1.85, 1.08, 1.12],
  ].forEach(([x, z, rot, len, y], index) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, len, 14), index % 2 ? charMat : logMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = rot;
    log.position.set(x, y, z);
    group.add(log);
    const glowEnd = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), ember);
    glowEnd.position.set(x + Math.cos(rot) * len * 0.42, y, z + Math.sin(rot) * len * 0.42);
    glowEnd.lookAt(glowEnd.position.x + Math.cos(rot), y, glowEnd.position.z + Math.sin(rot));
    group.add(glowEnd);
  });
  for (let i = 0; i < 18; i++) {
    const coal = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), ember);
    coal.position.set(Math.cos(i * 0.9) * 0.4, 0.74, Math.sin(i * 1.5) * 0.36);
    group.add(coal);
  }

  const flames: THREE.ShaderMaterial[] = [];
  [
    [0.0, 0.0, 0.78, 1.55, 0.1],
    [-0.22, 0.1, 0.56, 1.22, 0.8],
    [0.24, -0.08, 0.58, 1.28, 1.6],
    [0.06, 0.22, 0.48, 1.08, 2.2],
    [-0.16, -0.18, 0.52, 1.14, 2.9],
    [0.18, 0.08, 0.44, 0.98, 3.5],
    [-0.04, -0.02, 0.64, 1.38, 4.1],
    [0.12, -0.22, 0.42, 0.9, 4.8],
    [-0.2, 0.2, 0.44, 0.96, 5.4],
    [0.02, 0.12, 0.38, 0.84, 6.0],
    [-0.1, -0.1, 0.4, 0.92, 6.6],
    [0.28, 0.16, 0.36, 0.8, 7.2],
  ].forEach(([x, z, w, h, seed], index) => {
    const material = flameMaterial(seed);
    flames.push(material);
    for (let card = 0; card < 3; card++) {
      const flame = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
      flame.position.set(x, 0.82 + h * 0.42, z);
      flame.rotation.y = (card / 3) * Math.PI + index * 0.2;
      flame.rotation.z = ((index % 5) - 2) * 0.04;
      group.add(flame);
    }
  });
  const smokeMat = new THREE.MeshBasicMaterial({
    color: 0x6a5a4a,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  [[0.04, 0.02, 1.55], [-0.12, 0.1, 1.72], [0.14, -0.08, 1.64]].forEach(([x, z, y], index) => {
    const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.22 + index * 0.05, 10, 8), smokeMat);
    smoke.scale.set(1.1, 1.6, 0.9);
    smoke.position.set(x, y, z);
    group.add(smoke);
  });
  const emberBed = new THREE.Mesh(
    new THREE.CircleGeometry(0.72, 24),
    new THREE.MeshBasicMaterial({ color: 0xff7a22, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  emberBed.rotation.x = -Math.PI / 2;
  emberBed.position.y = 0.76;
  group.add(emberBed);

  const brass = new THREE.MeshStandardMaterial({ color: 0xc4964a, emissive: 0xa86a1c, emissiveIntensity: 0.42, metalness: 0.86, roughness: 0.24 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.15, 18, 72), brass);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 3.48;
  group.add(ring);
  const ringInner = new THREE.Mesh(
    new THREE.TorusGeometry(1.66, 0.045, 12, 64),
    new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc56a, emissiveIntensity: 1.15, metalness: 0.4, roughness: 0.22 }),
  );
  ringInner.rotation.x = Math.PI / 2;
  ringInner.position.y = 3.48;
  group.add(ringInner);
  const ringLip = new THREE.Mesh(
    new THREE.TorusGeometry(1.92, 0.04, 10, 64),
    new THREE.MeshStandardMaterial({ color: 0xd4aa58, emissive: 0x8a5a18, emissiveIntensity: 0.32, metalness: 0.72, roughness: 0.26 }),
  );
  ringLip.rotation.x = Math.PI / 2;
  ringLip.position.y = 3.34;
  group.add(ringLip);
  const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 8), gold);
  hanger.position.y = 4.12;
  group.add(hanger);

  const rail = new THREE.Mesh(
    new THREE.TorusGeometry(2.28, 0.032, 8, 56),
    new THREE.MeshStandardMaterial({ color: 0xd4b06a, metalness: 0.7, roughness: 0.24, emissive: 0x6a4814, emissiveIntensity: 0.18 }),
  );
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.92;
  group.add(rail);
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.84, 8), gold);
    post.position.set(Math.cos(angle) * 2.28, 0.5, Math.sin(angle) * 2.28);
    group.add(post);
  }

  const panels: ["hearth" | "flame" | "tools", number][] = [
    ["hearth", 0.72],
    ["flame", 1.85],
    ["tools", 3.05],
    ["hearth", 4.25],
    ["flame", 5.35],
  ];
  panels.forEach(([kind, angle]) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.22, 0.84),
      new THREE.MeshStandardMaterial({
        map: hallPanelTexture(kind),
        emissive: 0x3a2410,
        emissiveIntensity: 0.48,
        roughness: 0.4,
      }),
    );
    panel.position.set(Math.sin(angle) * (HALL_R - 0.18), 2.15, Math.cos(angle) * (HALL_R - 0.18));
    panel.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(-Math.sin(angle), 0, -Math.cos(angle)),
    );
    group.add(panel);
  });

  const artefact = new THREE.MeshStandardMaterial({ color: 0xd2c6b4, roughness: 0.46, metalness: 0.08, emissive: 0x3a2a18, emissiveIntensity: 0.18 });
  [0.55, 1.35, 2.15, 3.85, 4.55, 5.25].forEach((angle) => addDisplayCase(group, angle, HALL_R - 0.42, gold, glass, artefact));

  const title = wallPlaque(["HALL 01 — FIRE", "PYROTECHNOLOGY & THE FIRST HARNESS"], 2.15, 0.7);
  title.position.set(-1.85, 2.55, -2.42);
  title.rotation.y = 0.72;
  group.add(title);

  const floorLabel = floorWords("HALL 01 — FIRE", 2.7, 0.42);
  floorLabel.position.set(-0.15, 0.07, 2.42);
  floorLabel.rotation.x = -Math.PI / 2;
  group.add(floorLabel);
  const floorSub = floorWords("PHASE 1: NATURAL FORCES (MAGIC / SCIENCE)", 3.05, 0.28);
  floorSub.position.set(-0.15, 0.07, 2.72);
  floorSub.rotation.x = -Math.PI / 2;
  group.add(floorSub);

  scene.add(group);

  const visitorA = arcPoint(phi + 0.1, 16.35);
  const visitorB = arcPoint(phi - 0.12, 16.55);
  const visitorC = arcPoint(phi + 0.14, 17.55);
  const visitorD = arcPoint(phi - 0.08, 17.7);
  addVisitor(scene, visitorA.x, visitorA.z, phi + 0.8, 0x2c3848);
  addVisitor(scene, visitorB.x, visitorB.z, phi - 0.6, 0x4a3a2c);
  addVisitor(scene, visitorC.x, visitorC.z, phi + 1.4, 0x243040);
  addVisitor(scene, visitorD.x, visitorD.z, phi - 1.1, 0x3a3228);

  const light = new THREE.PointLight(0xff8a32, 9.4, 14, 2);
  light.position.set(center.x, 1.45, center.z);
  scene.add(light);
  const fill = new THREE.PointLight(0xffc888, 14, 18, 2);
  fill.position.set(center.x, 3.15, center.z);
  scene.add(fill);
  const wallWash = new THREE.PointLight(0xf0d2a4, 10, 16, 2);
  wallWash.position.set(center.x, 2.45, center.z);
  scene.add(wallWash);
  const caseLight = new THREE.PointLight(0xffe8c8, 12, 10, 2);
  caseLight.position.set(center.x, 2.2, center.z);
  scene.add(caseLight);
  return { flames, light };
}

function buildDome(scene: THREE.Scene, stone: THREE.Material, gold: THREE.Material, goldBright: THREE.Material) {
  const dome = new THREE.Group();
  dome.position.y = DOME_SPRING;
  dome.scale.y = DOME_SQUASH;
  const cofferMap = cofferTexture();
  cofferMap.wrapS = THREE.RepeatWrapping;
  cofferMap.wrapT = THREE.ClampToEdgeWrapping;
  cofferMap.repeat.set(1.6, 1.1);
  const domeStone = new THREE.MeshStandardMaterial({
    map: cofferMap,
    color: 0xc8d0dc,
    emissive: 0x2a2418,
    emissiveIntensity: 0.22,
    side: THREE.BackSide,
    roughness: 0.52,
    metalness: 0.1,
  });
  const cofferRecess = new THREE.MeshStandardMaterial({ color: 0x1a2434, roughness: 0.62, metalness: 0.08 });
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(DOME_RADIUS, 80, 40, 0, Math.PI * 2, 0, Math.PI / 2),
    domeStone,
  );
  dome.add(shell);

  const onShell = (lat: number, phi: number, inset = 0.16) => {
    const radius = DOME_RADIUS - inset;
    return new THREE.Vector3(
      Math.cos(phi) * Math.cos(lat) * radius,
      Math.sin(lat) * radius,
      Math.sin(phi) * Math.cos(lat) * radius,
    );
  };
  const ribMat = new THREE.MeshStandardMaterial({ color: 0xc4a15a, roughness: 0.36, metalness: 0.42, emissive: 0x6a4814, emissiveIntensity: 0.22 });
  [0.16, 0.3, 0.44, 0.58, 0.72, 0.84].forEach((lat) => {
    const ringR = Math.cos(lat) * (DOME_RADIUS - 0.18);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.028, 8, 96), ribMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = Math.sin(lat) * (DOME_RADIUS - 0.14);
    dome.add(ring);
  });
  for (let meridian = 0; meridian < 24; meridian++) {
    const phi = (meridian / 24) * Math.PI * 2;
    let previous = onShell(0.08, phi, 0.2);
    for (let step = 1; step <= 9; step++) {
      const next = onShell(0.08 + step * 0.09, phi, 0.2);
      dome.add(strut(previous, next, 0.018, ribMat));
      previous = next;
    }
  }
  for (let band = 0; band < 6; band++) {
    const lat = 0.16 + band * 0.11;
    const count = 18 + band * 2;
    for (let i = 0; i < count; i++) {
      const phi = (i / count) * Math.PI * 2 + band * 0.08;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.42), cofferRecess);
      panel.position.copy(onShell(lat, phi, 0.28));
      panel.lookAt(0, panel.position.y, 0);
      dome.add(panel);
    }
  }

  const oculus = new THREE.Group();
  oculus.position.y = DOME_RADIUS - 0.18;
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.1, 12, 72), goldBright);
  oculusRing.rotation.x = Math.PI / 2;
  oculus.add(oculusRing);
  for (let i = 0; i < 24; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(4.62, 0.028, 0.028), goldBright);
    bar.rotation.y = (i / 24) * Math.PI;
    oculus.add(bar);
  }
  [0.45, 0.9, 1.35, 1.8].forEach((radius) => {
    const inner = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.02, 8, 56), goldBright);
    inner.rotation.x = Math.PI / 2;
    oculus.add(inner);
  });
  const oculusGlow = new THREE.Mesh(
    new THREE.CircleGeometry(2.28, 40),
    new THREE.MeshBasicMaterial({ color: 0xfff1d0, transparent: true, opacity: 0.32 }),
  );
  oculusGlow.rotation.x = Math.PI / 2;
  oculusGlow.position.y = 0.05;
  oculus.add(oculusGlow);
  dome.add(oculus);
  scene.add(dome);

  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(DOME_RADIUS - 0.05, DOME_RADIUS + 0.08, 0.62, 56, 1, true),
    stone,
  );
  drum.position.y = DOME_SPRING - 0.22;
  scene.add(drum);
  const springCove = new THREE.Mesh(new THREE.TorusGeometry(DOME_RADIUS - 0.2, 0.035, 8, 64), goldBright);
  springCove.rotation.x = Math.PI / 2;
  springCove.position.y = DOME_SPRING + 0.08;
  scene.add(springCove);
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
  const wallMap = darkStoneTexture();
  wallMap.wrapS = THREE.RepeatWrapping;
  wallMap.wrapT = THREE.RepeatWrapping;
  wallMap.repeat.set(2.6, 1.8);
  const panel = new THREE.MeshStandardMaterial({
    map: wallMap,
    color: 0x9aabbc,
    roughness: 0.72,
    metalness: 0.06,
  });
  addBox(scene, ROOMS.upload.x0 + 0.04, ROOMS.upload.x0 + 0.16, ROOMS.upload.z0 + 0.1, ROOMS.upload.z1 - 0.1, 3.72, panel, 1.92);
  addBox(scene, ROOMS.upload.x1 - 0.16, ROOMS.upload.x1 - 0.04, ROOMS.upload.z0 + 0.1, 3.4, 3.72, panel, 1.92);
  addBox(scene, ROOMS.upload.x0 + 0.1, ROOMS.upload.x1 - 0.1, ROOMS.upload.z0 + 0.04, ROOMS.upload.z0 + 0.16, 3.72, panel, 1.92);
  addBox(scene, ROOMS.upload.x0 + 0.1, ROOMS.upload.x1 - 0.1, ROOMS.upload.z1 - 0.16, ROOMS.upload.z1 - 0.04, 3.72, panel, 1.92);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(ROOMS.upload.x1 - ROOMS.upload.x0 - 0.3, 0.1, ROOMS.upload.z1 - ROOMS.upload.z0 - 0.3),
    new THREE.MeshStandardMaterial({ color: 0x121820, roughness: 0.82 }),
  );
  ceiling.position.set((ROOMS.upload.x0 + ROOMS.upload.x1) / 2, 3.86, (ROOMS.upload.z0 + ROOMS.upload.z1) / 2);
  scene.add(ceiling);
  for (let i = 0; i < 4; i++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(ROOMS.upload.x1 - ROOMS.upload.x0 - 0.5, 0.08, 0.1), gold);
    beam.position.set((ROOMS.upload.x0 + ROOMS.upload.x1) / 2, 3.74, ROOMS.upload.z0 + 1.1 + i * 1.45);
    scene.add(beam);
  }

  const cove = new THREE.Mesh(
    new THREE.BoxGeometry(ROOMS.upload.x1 - ROOMS.upload.x0 - 0.28, 0.06, 0.1),
    goldBright,
  );
  cove.position.set((ROOMS.upload.x0 + ROOMS.upload.x1) / 2, 3.62, ROOMS.upload.z0 + 0.28);
  scene.add(cove);
  const coveWest = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.06, ROOMS.upload.z1 - ROOMS.upload.z0 - 0.28),
    goldBright,
  );
  coveWest.position.set(ROOMS.upload.x0 + 0.26, 3.62, (ROOMS.upload.z0 + ROOMS.upload.z1) / 2);
  scene.add(coveWest);
  const goldBand = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.08, ROOMS.upload.z1 - ROOMS.upload.z0 - 0.4),
    goldBright,
  );
  goldBand.position.set(ROOMS.upload.x0 + 0.2, 1.12, (ROOMS.upload.z0 + ROOMS.upload.z1) / 2);
  scene.add(goldBand);

  const sign = wallPlaque(["14  UPLOAD-01", "ORIENTATION"], 2.15, 1.02);
  sign.position.set(ROOMS.upload.x0 + 0.22, 2.55, 5.55);
  sign.rotation.y = Math.PI / 2;
  scene.add(sign);
  const northSign = wallPlaque(["14  UPLOAD-01", "ORIENTATION"], 2.35, 0.78);
  northSign.position.set(-6.85, 3.28, 2.38);
  scene.add(northSign);

  const screens: [number, number, number, number, number, number, "route" | "map" | "civilisation" | "purpose"][] = [
    [-9.76, 2.18, 3.35, Math.PI / 2, 2.55, 1.62, "map"],
    [-9.76, 2.18, 6.25, Math.PI / 2, 2.55, 1.62, "purpose"],
    [-7.55, 2.22, 2.34, 0, 2.7, 1.68, "route"],
    [-4.55, 2.22, 2.34, 0, 2.55, 1.62, "civilisation"],
    [-7.35, 2.16, 7.82, Math.PI, 2.45, 1.52, "purpose"],
    [-4.85, 2.16, 7.82, Math.PI, 2.25, 1.42, "route"],
  ];
  screens.forEach(([x, y, z, rot, w, h, kind]) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.08), gold);
    frame.position.set(x, y, z);
    frame.rotation.y = rot;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({
        map: diagramTexture(kind),
        emissive: 0x0e3a44,
        emissiveIntensity: 0.82,
        roughness: 0.28,
      }),
    );
    const face = rot === 0 ? [0, 0.07] : rot === Math.PI ? [0, -0.07] : rot === Math.PI / 2 ? [0.07, 0] : [-0.07, 0];
    screen.position.set(x + face[0], y, z + face[1]);
    screen.rotation.y = rot;
    scene.add(frame, screen);
  });

  const sconce = (x: number, z: number, yaw: number) => {
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.42, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc56a, emissiveIntensity: 1.2 }),
    );
    lamp.position.set(x, 2.15, z);
    lamp.rotation.y = yaw;
    scene.add(lamp);
  };
  sconce(-9.82, 4.8, Math.PI / 2);
  sconce(-6.05, 2.28, 0);

  addInteractiveTable(scene, -7.55, 4.15, "map", gold, navy);
  addInteractiveTable(scene, -5.35, 3.85, "route", gold, navy);
  addVisitor(scene, -8.55, 4.55, 0.55, 0x2c3a52);
  addVisitor(scene, -7.85, 4.85, 0.35, 0x3a3228);
  addVisitor(scene, -7.15, 5.35, 0.2, 0x2a3840);
  addVisitor(scene, -6.35, 5.55, -0.15, 0x3a3040);
  addVisitor(scene, -5.55, 5.15, -0.45, 0x243040);
  addVisitor(scene, -8.15, 6.35, 0.85, 0x2c3848);
  addVisitor(scene, -4.85, 6.45, -1.05, 0x3a3228);
  addVisitor(scene, -6.95, 6.75, 0.25, 0x33404a);
  const uploadFloor = floorWords("UPLOAD-01 ORIENTATION    WAYFINDING", 4.6, 0.36);
  placeFloorText(uploadFloor, -6.4, 7.55, 0.1);
  scene.add(uploadFloor);
}

function addDpmGate(scene: THREE.Scene, gold: THREE.Material, goldBright: THREE.Material, navy: THREE.Material) {
  const wallMap = darkStoneTexture();
  wallMap.wrapS = THREE.RepeatWrapping;
  wallMap.wrapT = THREE.RepeatWrapping;
  wallMap.repeat.set(1.6, 2.2);
  const gateStone = new THREE.MeshStandardMaterial({ map: wallMap, color: 0x9aabbc, roughness: 0.68, metalness: 0.08 });
  const arch = new THREE.Group();
  const pier = new THREE.Mesh(new THREE.BoxGeometry(0.92, 3.92, 1.05), gateStone);
  pier.position.set(-2.58, 1.96, 0);
  const pierRight = pier.clone();
  pierRight.position.x = 2.58;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.02, 1.12), goldBright);
  trim.position.set(-2.12, 2.01, 0.04);
  const trimRight = trim.clone();
  trimRight.position.x = 2.12;
  const crown = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.12, 12, 52, Math.PI), goldBright);
  crown.position.set(0, 3.72, 0.04);
  const innerCrown = new THREE.Mesh(new THREE.TorusGeometry(1.96, 0.06, 10, 44, Math.PI), gold);
  innerCrown.position.set(0, 3.72, 0.1);
  const header = new THREE.Mesh(new THREE.BoxGeometry(6.15, 0.78, 0.42), gateStone);
  header.position.set(0, 4.52, 0.1);
  const headerTrim = new THREE.Mesh(new THREE.BoxGeometry(5.98, 0.08, 0.38), goldBright);
  headerTrim.position.set(0, 4.84, 0.1);
  const headerBase = new THREE.Mesh(new THREE.BoxGeometry(5.98, 0.06, 0.38), goldBright);
  headerBase.position.set(0, 4.1, 0.1);
  const titleTex = canvasTexture((ctx) => {
    ctx.fillStyle = "#101a2c";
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
    new THREE.PlaneGeometry(3.6, 0.48),
    new THREE.MeshBasicMaterial({ map: titleTex }),
  );
  title.position.set(0, 4.42, 0.28);
  const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 3.82, 0.28), gateStone);
  leftPanel.position.set(-3.52, 1.91, 0);
  const rightPanel = leftPanel.clone();
  rightPanel.position.x = 3.52;
  const panelTrim = (x: number) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 3.68, 0.04), gold);
    frame.position.set(x, 1.8, 0.1);
    return frame;
  };
  const lattice = (x: number) => {
    const group = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.028, 2.9, 0.028), gold);
      bar.position.set(x, 1.75, -0.3 + i * 0.12);
      group.add(bar);
    }
    for (let i = 0; i < 5; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.7), gold);
      bar.position.set(x, 0.7 + i * 0.55, 0);
      group.add(bar);
    }
    return group;
  };
  arch.add(
    pier, pierRight, trim, trimRight, crown, innerCrown, header, headerTrim, headerBase, title,
    leftPanel, rightPanel, panelTrim(-3.38), panelTrim(3.38), lattice(-3.38), lattice(3.38),
  );
  // South arch sits on the concourse approach so the orientation room can see the court.
  arch.position.set(0, 0, 8.55);
  scene.add(arch);

  // Upload-01 opens east through a labelled DPM arch on the globe sightline.
  const side = new THREE.Group();
  const sidePier = new THREE.Mesh(new THREE.BoxGeometry(0.78, 3.55, 1.05), gateStone);
  sidePier.position.set(-2.42, 1.78, 0);
  const sidePierRight = sidePier.clone();
  sidePierRight.position.x = 2.42;
  const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.62, 1.12), goldBright);
  sideTrim.position.set(-2.02, 1.81, 0.06);
  const sideTrimRight = sideTrim.clone();
  sideTrimRight.position.x = 2.02;
  const sideCrown = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.15, 12, 52, Math.PI), goldBright);
  sideCrown.position.set(0, 3.18, 0.06);
  const sideInner = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.055, 10, 40, Math.PI), gold);
  sideInner.position.set(0, 3.14, 0.12);
  const sideHeader = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.62, 0.46), gateStone);
  sideHeader.position.set(0, 3.38, 0.1);
  const sideHeaderTrim = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.07, 0.4), goldBright);
  sideHeaderTrim.position.set(0, 3.66, 0.1);
  const sideTitle = new THREE.Mesh(
    new THREE.PlaneGeometry(3.15, 0.4),
    new THREE.MeshBasicMaterial({ map: titleTex }),
  );
  sideTitle.position.set(0, 3.36, 0.34);
  side.add(sidePier, sidePierRight, sideTrim, sideTrimRight, sideCrown, sideInner, sideHeader, sideHeaderTrim, sideTitle);
  side.position.set(-2.22, 0, 5.15);
  side.rotation.y = -Math.PI / 2;
  scene.add(side);
}

export function buildHorseshoe(scene: THREE.Scene): HorseshoeRig {
  const floorMap = stoneFloorTexture();
  floorMap.wrapS = THREE.RepeatWrapping;
  floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(2.2, 2.2);
  const wallMap = stoneWallTexture();
  wallMap.wrapS = THREE.RepeatWrapping;
  wallMap.wrapT = THREE.RepeatWrapping;
  wallMap.repeat.set(3, 2);
  const courtFloor = new THREE.MeshStandardMaterial({
    map: floorMap,
    color: 0x3e4450,
    roughness: 0.1,
    metalness: 0.32,
  });
  const aisleFloor = new THREE.MeshStandardMaterial({ map: floorMap, color: 0x5a6270, roughness: 0.12, metalness: 0.24 });
  const hallFloor = new THREE.MeshStandardMaterial({ map: floorMap, color: 0x4a4e56, roughness: 0.16, metalness: 0.22 });
  const blockFloor = new THREE.MeshStandardMaterial({
    map: floorMap,
    color: 0x5c6472,
    roughness: 0.1,
    metalness: 0.26,
  });
  const navyMap = navyPanelTexture();
  navyMap.wrapS = THREE.RepeatWrapping;
  navyMap.wrapT = THREE.RepeatWrapping;
  navyMap.repeat.set(3, 1.6);
  const stone = new THREE.MeshStandardMaterial({ map: navyMap, color: 0x8aa0bc, roughness: 0.5, metalness: 0.12 });
  const navy = new THREE.MeshStandardMaterial({ map: navyMap, color: 0x7a90b0, roughness: 0.42, metalness: 0.14 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc4a15a, emissive: 0x4a3010, emissiveIntensity: 0.28, metalness: 0.55, roughness: 0.28 });
  const goldBright = new THREE.MeshStandardMaterial({ color: 0xe8cc78, emissive: 0x8a5a16, emissiveIntensity: 0.5, metalness: 0.52, roughness: 0.22 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x161c26, roughness: 0.88, metalness: 0.05, side: THREE.DoubleSide });
  const glass = new THREE.MeshStandardMaterial({
    color: 0xe8f4ee,
    roughness: 0.06,
    metalness: 0.04,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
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
      `HALL ${hall.id}  ${hall.name.toUpperCase()}`,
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
  addBox(scene, -2.78, -1.9, 2.15, 2.22, blockH, navy);
  addBox(scene, -2.78, -1.9, 8.0, 8.05, blockH, navy);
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
  ROTUNDA_COLUMNS.forEach((column, index) => {
    const plaque = index === 0 || index === ROTUNDA_COLUMNS.length - 1
      ? undefined
      : String(index).padStart(2, "0");
    addColumn(scene, column.x, column.z, stone, gold, goldBright, plaque);
  });
  const entablature = new THREE.Mesh(
    new THREE.TorusGeometry(7.05, 0.035, 8, 72),
    new THREE.MeshStandardMaterial({ color: 0x3a3328, roughness: 0.5, metalness: 0.18 }),
  );
  entablature.rotation.x = Math.PI / 2;
  entablature.position.y = 4.82;
  scene.add(entablature);
  const corniceGold = new THREE.Mesh(new THREE.TorusGeometry(7.05, 0.012, 6, 72), goldBright);
  corniceGold.rotation.x = Math.PI / 2;
  corniceGold.position.y = 4.88;
  scene.add(corniceGold);

  addDpmGate(scene, gold, goldBright, navy);
  addOrientationRoom(scene, gold, goldBright, navy);

  const map = earthTexture();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.86, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0xffd27a }),
  );
  core.position.set(0, 3.12, 0);
  scene.add(core);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(1.34, 96, 64),
    earthMaterial(map),
  );
  globe.position.set(0, 3.12, 0);
  globe.rotation.y = 0.55;
  scene.add(globe);
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 48, 32),
    new THREE.MeshBasicMaterial({
      color: 0xffd27a,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.copy(globe.position);
  scene.add(glow);
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.72, 36, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffc56a,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  atmosphere.position.copy(globe.position);
  scene.add(atmosphere);
  const rimGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.42, 48, 32),
    new THREE.MeshBasicMaterial({
      color: 0xffe7b0,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    }),
  );
  rimGlow.position.copy(globe.position);
  scene.add(rimGlow);
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(1.9, 32, 20),
    new THREE.MeshBasicMaterial({
      color: 0xffb84a,
      transparent: true,
      opacity: 0.06,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    }),
  );
  corona.position.copy(globe.position);
  scene.add(corona);
  const orbitA = new THREE.Mesh(
    new THREE.TorusGeometry(1.62, 0.01, 8, 80),
    new THREE.MeshStandardMaterial({ color: 0xf6e0a0, emissive: 0xffd27a, emissiveIntensity: 1.35, metalness: 0.35, roughness: 0.22 }),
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
    new THREE.MeshBasicMaterial({ color: 0x120c08 }),
  );
  voidFace.rotation.x = -Math.PI / 2;
  voidFace.position.y = 0.03;
  scene.add(voidFace);
  const wellGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.28, 32),
    new THREE.MeshBasicMaterial({ color: 0xffb24a, transparent: true, opacity: 0.42 }),
  );
  wellGlow.rotation.x = -Math.PI / 2;
  wellGlow.position.y = 0.04;
  scene.add(wellGlow);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.52, 0.07, 8, 48),
    new THREE.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.45, metalness: 0.2 }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.08;
  scene.add(rim);
  const rimGold = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.018, 8, 48), goldBright);
  rimGold.rotation.x = Math.PI / 2;
  rimGold.position.y = 0.14;
  scene.add(rimGold);
  const rail = new THREE.Mesh(
    new THREE.TorusGeometry(1.68, 0.022, 8, 48),
    new THREE.MeshStandardMaterial({ color: 0xc4a15a, metalness: 0.7, roughness: 0.28 }),
  );
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.98;
  scene.add(rail);
  for (let postIndex = 0; postIndex < 20; postIndex++) {
    const angle = (postIndex / 20) * Math.PI * 2;
    const baluster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.9, 6),
      new THREE.MeshStandardMaterial({ color: 0x8a7040, metalness: 0.55, roughness: 0.35 }),
    );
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
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.018, length), goldBright);
    mesh.position.set((spoke.inner.x + spoke.outer.x) / 2, 0.04, (spoke.inner.z + spoke.outer.z) / 2);
    mesh.rotation.y = Math.atan2(dx, dz);
    scene.add(mesh);
  });
  [2.6, 4.4, 6.3].forEach((radius) => {
    const inlay = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.028, 8, 72), goldBright);
    inlay.rotation.x = Math.PI / 2;
    inlay.position.y = 0.04;
    scene.add(inlay);
  });

  const consoleDesk = new THREE.Group();
  const deskNavy = new THREE.MeshStandardMaterial({ color: 0x141c28, roughness: 0.38, metalness: 0.22 });
  const desk = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.46, 0.72, 32, 1, false, Math.PI * 0.12, Math.PI * 0.76), deskNavy);
  desk.position.y = 0.37;
  const deskTop = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.52, 0.07, 32, 1, false, Math.PI * 0.12, Math.PI * 0.76), deskNavy);
  deskTop.position.y = 0.76;
  const deskRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.46, 0.028, 8, 36, Math.PI * 0.76),
    goldBright,
  );
  deskRim.rotation.x = Math.PI / 2;
  deskRim.rotation.z = Math.PI * 0.12;
  deskRim.position.y = 0.8;
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.42, 0.04),
    new THREE.MeshStandardMaterial({
      map: diagramTexture("map"),
      emissive: 0x14555c,
      emissiveIntensity: 0.9,
      roughness: 0.24,
    }),
  );
  screen.position.set(0, 0.98, 0.16);
  screen.rotation.x = -0.62;
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc56a, emissiveIntensity: 1.5 }),
  );
  lamp.position.set(0, 1.22, -0.06);
  consoleDesk.add(desk, deskTop, deskRim, screen, lamp);
  consoleDesk.position.set(-0.08, 0, 2.62);
  consoleDesk.rotation.y = Math.PI;
  scene.add(consoleDesk);

  [
    [-2.3, -1.4, 0.4, 0x2c384c],
    [2.2, -1.5, -0.3, 0x4a3a2c],
    [-1.8, 1.6, 2.6, 0x3a4550],
    [1.9, 1.5, -2.5, 0x5a4638],
    [-3.4, -3.2, 0.6, 0x33404a],
    [3.2, -3.0, -0.5, 0x403848],
    [-2.7, 2.55, 0.15, 0x2a3444],
    [2.55, 2.4, -0.2, 0x3c3228],
    [-4.15, 0.55, 0.85, 0x243040],
    [4.05, 0.35, -0.9, 0x3a3040],
    [-1.15, 4.55, 0.05, 0x2c3848],
    [1.35, 4.7, -0.12, 0x403428],
    [-5.1, -1.8, 0.7, 0x33404a],
    [5.0, -1.6, -0.65, 0x3a3228],
  ].forEach(([x, z, yaw, coat]) => addVisitor(scene, x, z, yaw, coat));

  const wayfinding = floorWords("UPLOAD-01 ORIENTATION    WAYFINDING", 5.8, 0.42);
  placeFloorText(wayfinding, -0.15, 8.72, 0.02);
  scene.add(wayfinding);
  const concourseHere = floorWords("BLOCK A CONCOURSE  →", 4.8, 0.42);
  placeFloorText(concourseHere, -0.2, 8.28, 0.02);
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
  const hallStoneMap = darkStoneTexture();
  hallStoneMap.wrapS = THREE.RepeatWrapping;
  hallStoneMap.wrapT = THREE.RepeatWrapping;
  hallStoneMap.repeat.set(3.2, 2.2);
  const hall01Stone = new THREE.MeshStandardMaterial({
    map: hallStoneMap,
    color: 0x8a847c,
    roughness: 0.8,
    metalness: 0.05,
  });
  const hall01Phi0 = -Math.PI / 2;
  const hall01Phi1 = -Math.PI / 2 + SPAN;
  [hall01Phi0 + 0.02, hall01Phi1 - 0.02].forEach((phi) => {
    const length = RADII.hallOuter - RADII.hallInner - 0.3;
    const mid = (RADII.hallInner + RADII.hallOuter) / 2;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.6, length), hall01Stone);
    const point = arcPoint(phi, mid);
    panel.position.set(point.x, 2.3, point.z);
    panel.rotation.y = Math.PI - phi;
    scene.add(panel);
  });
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

  scene.add(new THREE.HemisphereLight(0xf0e2c8, 0x2a241c, 1.22));
  scene.add(new THREE.AmbientLight(0xb0a090, 0.48));
  const fill = new THREE.DirectionalLight(0xffe6c4, 0.42);
  fill.position.set(-4, 16, 8);
  scene.add(fill);
  const globeLight = new THREE.PointLight(0xffd27a, 3.4, 14, 2);
  globeLight.position.set(0, 3.12, 0);
  scene.add(globeLight);
  const oculusLight = new THREE.PointLight(0xffe8b8, 5.5, 26, 2);
  oculusLight.position.set(0, 8.1, 0);
  scene.add(oculusLight);
  const domeWash = new THREE.PointLight(0xffe6c0, 10, 22, 2);
  domeWash.position.set(0, 6.2, -1.2);
  scene.add(domeWash);
  const courtFill = new THREE.PointLight(0xffe0b0, 11, 24, 2);
  courtFill.position.set(0, 3.8, 1.4);
  scene.add(courtFill);
  const courtSouth = new THREE.PointLight(0xffe6c4, 10, 22, 2);
  courtSouth.position.set(0, 3.6, 3.4);
  scene.add(courtSouth);
  const gateCourtLight = new THREE.PointLight(0xffe2b8, 12, 18, 2);
  gateCourtLight.position.set(-0.6, 3.3, 4.6);
  scene.add(gateCourtLight);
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
  const gateLight = new THREE.PointLight(0xf0d48a, 12, 22, 2);
  gateLight.position.set(-0.2, 3.5, 1.6);
  scene.add(gateLight);
  const uploadLight = new THREE.PointLight(0xffe6c4, 14, 18, 2);
  uploadLight.position.set(-6.4, 3.2, 5.2);
  scene.add(uploadLight);
  const uploadWarm = new THREE.PointLight(0xf0d48a, 11.2, 16, 2);
  uploadWarm.position.set(-7.2, 2.7, 4.2);
  scene.add(uploadWarm);
  const uploadFill = new THREE.PointLight(0xffe0b8, 10.4, 16, 2);
  uploadFill.position.set(-4.2, 2.6, 5.8);
  scene.add(uploadFill);
  const gateRoomLight = new THREE.PointLight(0xf3e0b0, 5.2, 12, 2);
  gateRoomLight.position.set(-2.4, 2.8, 5.6);
  scene.add(gateRoomLight);

  return {
    update(time: number) {
      globe.rotation.y = 0.55 + time * 0.12;
      glow.rotation.y = time * 0.12;
      atmosphere.rotation.y = time * 0.12;
      rimGlow.rotation.y = time * 0.12;
      corona.rotation.y = -time * 0.08;
      orbitA.rotation.z = time * 0.18;
      orbitB.rotation.z = -time * 0.14;
      orbitC.rotation.y = time * 0.1;
      fire.flames.forEach((flame) => {
        flame.uniforms.time.value = time;
      });
      fire.light.intensity = 8.4 + Math.sin(time * 8.5) * 1.6;
    },
  };
}
