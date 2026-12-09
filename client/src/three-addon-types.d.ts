declare module "three/addons/loaders/GLTFLoader.js" {
  import { Group } from "three";

  export class GLTFLoader {
    load(
      url: string,
      onLoad: (asset: { scene: Group }) => void,
      onProgress?: (event: ProgressEvent<EventTarget>) => void,
      onError?: (error: unknown) => void,
    ): void;
  }
}
