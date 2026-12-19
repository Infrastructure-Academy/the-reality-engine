/** Local types for the walk. The pages build does not typecheck three's own sources. */
declare module "three" {
  class Node {
    constructor(...args: any[]);
    dispose(): void;
    [key: string]: any;
  }
  export class Scene extends Node {}
  export class Color extends Node {}
  export class Fog extends Node {}
  export class FogExp2 extends Node {}
  export class AmbientLight extends Node {}
  export class HemisphereLight extends Node {}
  export class DirectionalLight extends Node {}
  export class PointLight extends Node {}
  export class SpotLight extends Node {}
  export class Mesh extends Node {}
  export class InstancedMesh extends Node {}
  export class Group extends Node {}
  export class Points extends Node {}
  export class Sprite extends Node {}
  export class Object3D extends Node {}
  export class BufferGeometry extends Node {}
  export class BufferAttribute extends Node {}
  export class BoxGeometry extends BufferGeometry {}
  export class ConeGeometry extends BufferGeometry {}
  export class CylinderGeometry extends BufferGeometry {}
  export class SphereGeometry extends BufferGeometry {}
  export class IcosahedronGeometry extends BufferGeometry {}
  export class PlaneGeometry extends BufferGeometry {}
  export class CircleGeometry extends BufferGeometry {}
  export class RingGeometry extends BufferGeometry {}
  export class Shape extends Node {}
  export class ShapeGeometry extends BufferGeometry {}
  export class TorusGeometry extends BufferGeometry {}
  export class MeshLambertMaterial extends Node {}
  export class MeshBasicMaterial extends Node {}
  export class MeshStandardMaterial extends Node {}
  export class ShaderMaterial extends Node {}
  export class PointsMaterial extends Node {}
  export class SpriteMaterial extends Node {}
  export class CanvasTexture extends Node {}
  export class VideoTexture extends Node {}
  export class PerspectiveCamera extends Node {}
  export class WebGLRenderer extends Node {}
  export class Material extends Node {}
  export class Vector2 extends Node {}
  export class Vector3 extends Node {}
  export class Matrix4 extends Node {}
  export class Quaternion extends Node {}
  export const SRGBColorSpace: string;
  export const NoColorSpace: string;
  export const RepeatWrapping: number;
  export const ClampToEdgeWrapping: number;
  export const DoubleSide: number;
  export const BackSide: number;
  export const AdditiveBlending: number;
  export const ACESFilmicToneMapping: number;
  export const PCFSoftShadowMap: number;
}

declare module "three/addons/utils/BufferGeometryUtils.js" {
  import type { BufferGeometry } from "three";
  export function mergeGeometries(geometries: BufferGeometry[], useGroups?: boolean): BufferGeometry | null;
}
