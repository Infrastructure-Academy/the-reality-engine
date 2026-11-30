/**
 * glTF 2.0 of the same solids the walk draws.
 * Units are feet, matching the plate twin.
 */

import type { Solid } from "./hallPlan";

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    Number.parseInt(value.slice(0, 2), 16) / 255,
    Number.parseInt(value.slice(2, 4), 16) / 255,
    Number.parseInt(value.slice(4, 6), 16) / 255,
  ];
}

function appendBox(positions: number[], normals: number[], min: number[], max: number[]): void {
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  const faces: { n: number[]; v: number[][] }[] = [
    { n: [0, 1, 0], v: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]] },
    { n: [0, -1, 0], v: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]] },
    { n: [1, 0, 0], v: [[x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [x1, y0, z0]] },
    { n: [-1, 0, 0], v: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]] },
    { n: [0, 0, 1], v: [[x0, y0, z1], [x0, y1, z1], [x1, y1, z1], [x1, y0, z1]] },
    { n: [0, 0, -1], v: [[x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z0]] },
  ];
  for (const face of faces) {
    for (const vertex of face.v) {
      positions.push(vertex[0], vertex[1], vertex[2]);
      normals.push(face.n[0], face.n[1], face.n[2]);
    }
  }
}

const LOCAL_INDICES = (() => {
  const indices: number[] = [];
  for (let face = 0; face < 6; face += 1) {
    const base = face * 4;
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return indices;
})();

export function floorPlanGltf(solids: Solid[]): Record<string, unknown> {
  const positions: number[] = [];
  const normals: number[] = [];
  const chunks: { name: string; color: string; min: number[]; max: number[] }[] = [];
  for (const solid of solids) {
    appendBox(positions, normals, solid.min, solid.max);
    chunks.push({ name: solid.name, color: solid.color, min: [...solid.min], max: [...solid.max] });
  }

  const posBytes = new Uint8Array(new Float32Array(positions).buffer);
  const normBytes = new Uint8Array(new Float32Array(normals).buffer);
  const indexList = chunks.flatMap(() => LOCAL_INDICES);
  const indexBytes = new Uint8Array(new Uint16Array(indexList).buffer);
  const pad = (size: number) => (4 - (size % 4)) % 4;
  const buffer = new Uint8Array(posBytes.length + pad(posBytes.length) + normBytes.length + pad(normBytes.length) + indexBytes.length);
  let cursor = 0;
  const posOffset = cursor;
  buffer.set(posBytes, cursor);
  cursor += posBytes.length + pad(posBytes.length);
  const normOffset = cursor;
  buffer.set(normBytes, cursor);
  cursor += normBytes.length + pad(normBytes.length);
  const indexOffset = cursor;
  buffer.set(indexBytes, cursor);

  const bufferViews = [
    { buffer: 0, byteOffset: posOffset, byteLength: posBytes.length, target: 34962 },
    { buffer: 0, byteOffset: normOffset, byteLength: normBytes.length, target: 34962 },
    { buffer: 0, byteOffset: indexOffset, byteLength: indexBytes.length, target: 34963 },
  ];

  const accessors: Record<string, unknown>[] = [];
  const meshes: Record<string, unknown>[] = [];
  const nodes: Record<string, unknown>[] = [];
  const materials: Record<string, unknown>[] = [];
  const materialOf = new Map<string, number>();

  let indexCursor = 0;
  chunks.forEach((chunk, chunkIndex) => {
    let material = materialOf.get(chunk.color);
    if (material === undefined) {
      material = materials.length;
      materialOf.set(chunk.color, material);
      const [r, g, b] = hexToRgb(chunk.color);
      materials.push({
        name: chunk.color,
        pbrMetallicRoughness: { baseColorFactor: [r, g, b, 1], metallicFactor: 0, roughnessFactor: 1 },
      });
    }
    const posAccessor = accessors.length;
    accessors.push({
      bufferView: 0,
      byteOffset: chunkIndex * 24 * 3 * 4,
      componentType: 5126,
      count: 24,
      type: "VEC3",
      min: chunk.min,
      max: chunk.max,
    });
    const normAccessor = accessors.length;
    accessors.push({
      bufferView: 1,
      byteOffset: chunkIndex * 24 * 3 * 4,
      componentType: 5126,
      count: 24,
      type: "VEC3",
    });
    const indexAccessor = accessors.length;
    accessors.push({
      bufferView: 2,
      byteOffset: indexCursor * 2,
      componentType: 5123,
      count: LOCAL_INDICES.length,
      type: "SCALAR",
    });
    indexCursor += LOCAL_INDICES.length;
    meshes.push({
      primitives: [{ attributes: { POSITION: posAccessor, NORMAL: normAccessor }, indices: indexAccessor, material }],
    });
    nodes.push({ name: chunk.name, mesh: chunkIndex });
  });

  let binary = "";
  for (let i = 0; i < buffer.length; i += 1) binary += String.fromCharCode(buffer[i]);

  return {
    asset: { version: "2.0", generator: "hall-plan" },
    scene: 0,
    scenes: [{ nodes: nodes.map((_, index) => index) }],
    nodes,
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: buffer.length, uri: `data:application/octet-stream;base64,${btoa(binary)}` }],
  };
}
