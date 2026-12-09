/** Local types for the walk. The pages build does not typecheck three's own sources. */
declare module "three" {
  class Node {
    constructor(...args: any[]);
    [key: string]: any;
  }
  export class Scene extends Node {}
  export class Color extends Node {}
  export class FogExp2 extends Node {}
  export class HemisphereLight extends Node {}
  export class PointLight extends Node {}
  export class Mesh extends Node {}
  export class BoxGeometry extends Node {}
  export class BufferGeometry extends Node {}
  export class ConeGeometry extends Node {}
  export class CylinderGeometry extends Node {}
  export class SphereGeometry extends Node {}
  export class PlaneGeometry extends Node {}
  export class MeshLambertMaterial extends Node {}
  export class MeshBasicMaterial extends Node {}
  export class CanvasTexture extends Node {}
  export class VideoTexture extends Node {}
  export class PerspectiveCamera extends Node {}
  export class WebGLRenderer extends Node {}
  export class Material extends Node {}
  export const SRGBColorSpace: string;
  export const RepeatWrapping: number;

  export class Fog extends Node {}
  export class Group extends Node {}
  export class AmbientLight extends Node {}
  export class DirectionalLight extends Node {}
  export class SpotLight extends Node {}
  export class MeshStandardMaterial extends Node {}
  export class Vector2 extends Node {}
  export class PMREMGenerator extends Node {
    fromScene(...args: any[]): { texture: any };
    dispose(): void;
  }
  export const ACESFilmicToneMapping: number;
  export const AdditiveBlending: number;
  export const DoubleSide: number;
  export const PCFSoftShadowMap: number;
}


declare module "three/addons/utils/BufferGeometryUtils.js" {
  import type { BufferGeometry } from "three";
  export function mergeGeometries(geometries: BufferGeometry[], useGroups?: boolean): BufferGeometry | null;
}

declare module "three/examples/jsm/environments/RoomEnvironment.js" {
  export class RoomEnvironment {
    constructor();
  }
}
