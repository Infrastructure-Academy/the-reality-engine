/**
 * Playback of the floor-plan solids. The same list is exported as
 * client/public/walk/floor-plan.gltf. Stone, torchlight, and the
 * coloured doors follow FILM-0201. The film file is the wrapper.
 */

import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  HemisphereLight,
  FogExp2,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  VideoTexture,
  WebGLRenderer,
  type Material,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { FILM_SRC } from "@shared/exhibitionPortal";
import {
  applyLook,
  buildWorld,
  introAudio,
  introClip,
  planSolids,
  spawnBody,
  stepWalk,
  zoneBounds,
  type WalkBody,
} from "@shared/hallPlan";
import { FIRE_AMBIENCE_UNDER_STORY } from "@/lib/fireDoorAudio";
import { FIRE_AMBIENCE_BED_ID, FIRE_STORY_BED_ID, pauseFireBed } from "@/lib/firePlayback";
import { beginHallStoryFromGesture, hallStoryElement } from "@/lib/hallStory";
import { declareStoryPlayback } from "@/lib/storyAudio";

export type HallWalkHandle = {
  stop: () => void;
  /** Starts the recorded voice. Resolves true only when that voice is actually audible. */
  hear: () => Promise<boolean>;
  hold: (control: "forward" | "back" | "left" | "right" | "lookLeft" | "lookRight", down: boolean) => void;
  look: (dx: number, dy: number) => void;
  stick: (x: number, y: number) => void;
};

export type HallWalkOptions = {
  /** Film element already in the document. A tap may have started it. Do not play() again. */
  film?: HTMLVideoElement;
};

type Change = { zoneId: string; notice: string | null };

function stoneTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const pen = canvas.getContext("2d");
  if (!pen) return new CanvasTexture(canvas);
  pen.fillStyle = "#d9cbb8";
  pen.fillRect(0, 0, 64, 64);
  pen.strokeStyle = "rgba(20,12,8,0.55)";
  pen.lineWidth = 2;
  pen.strokeRect(1, 1, 30, 30);
  pen.strokeRect(32, 1, 31, 30);
  pen.strokeRect(1, 32, 30, 31);
  pen.strokeRect(32, 32, 31, 31);
  for (let i = 0; i < 28; i += 1) {
    pen.fillStyle = `rgba(40,24,12,${0.15 + (i % 5) * 0.05})`;
    pen.fillRect((i * 17) % 60, (i * 13) % 60, 7, 5);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(0.35, 0.35);
  return texture;
}

function bed(id: string): HTMLAudioElement | null {
  const node = document.getElementById(id);
  return node instanceof HTMLAudioElement ? node : null;
}

function makeVideo(src: string, testId: string): HTMLVideoElement {
  const video = document.createElement("video");
  if (src) video.src = src;
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.preload = "auto";
  video.crossOrigin = "anonymous";
  video.dataset.testid = testId;
  video.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none";
  document.body.appendChild(video);
  return video;
}

export function mountHallWalk(
  canvas: HTMLCanvasElement,
  onChange: (change: Change) => void,
  options?: HallWalkOptions,
): HallWalkHandle {
  const world = buildWorld();
  let body: WalkBody = spawnBody(world);
  const scene = new Scene();
  scene.background = new Color(0x07060a);
  scene.fog = new FogExp2(0x1a120e, 0.0045);
  scene.add(new HemisphereLight(0xffe2c4, 0x3a2414, 1.15));

  const texture = stoneTexture();
  const groups = new Map<string, BufferGeometry[]>();
  for (const solid of planSolids(world)) {
    const sx = Math.max(0.05, solid.max[0] - solid.min[0]);
    const sy = Math.max(0.05, solid.max[1] - solid.min[1]);
    const sz = Math.max(0.05, solid.max[2] - solid.min[2]);
    const geo = new BoxGeometry(sx, sy, sz);
    geo.translate(
      (solid.min[0] + solid.max[0]) / 2,
      (solid.min[1] + solid.max[1]) / 2,
      (solid.min[2] + solid.max[2]) / 2,
    );
    const list = groups.get(solid.color) ?? [];
    list.push(geo);
    groups.set(solid.color, list);
  }
  const materials: Material[] = [];
  for (const [color, geos] of Array.from(groups.entries())) {
    const merged = mergeGeometries(geos, false);
    geos.forEach((geo) => geo.dispose());
    if (!merged) continue;
    const material = new MeshLambertMaterial({ color, map: texture });
    materials.push(material);
    scene.add(new Mesh(merged, material));
  }

  const { x: hx, z: hz, r } = world.holodeck;
  const drum = new Mesh(
    new CylinderGeometry(r, r, 0.35, 28),
    new MeshLambertMaterial({ color: "#2a3348", map: texture }),
  );
  drum.position.set(hx, 0.42, hz);
  scene.add(drum);
  materials.push(drum.material);

  const guide = new Mesh(new BoxGeometry(3.2, 6.2, 2.2), new MeshLambertMaterial({ color: "#6a4424" }));
  guide.position.set(74, 3.4, -84);
  const head = new Mesh(new SphereGeometry(0.95, 12, 10), new MeshLambertMaterial({ color: "#f0e2cc" }));
  head.position.set(74, 7.2, -84);
  const beard = new Mesh(new BoxGeometry(1.1, 1.4, 0.5), new MeshLambertMaterial({ color: "#f7f4ef" }));
  beard.position.set(74, 6.3, -83.2);
  const hat = new Mesh(new ConeGeometry(1.15, 2.1, 8), new MeshLambertMaterial({ color: "#7a5a28" }));
  hat.position.set(74, 8.8, -84);
  const armL = new Mesh(new BoxGeometry(3.4, 0.55, 0.55), new MeshLambertMaterial({ color: "#6a4424" }));
  armL.position.set(70.2, 5.6, -84);
  armL.rotation.z = 0.5;
  const armR = new Mesh(new BoxGeometry(3.4, 0.55, 0.55), new MeshLambertMaterial({ color: "#6a4424" }));
  armR.position.set(77.8, 5.6, -84);
  armR.rotation.z = -0.5;
  scene.add(guide, head, beard, hat, armL, armR);

  const doorColors: Record<string, number> = {
    "door-red": 0xff2a2a,
    "door-purple": 0xb44cff,
    "door-blue": 0x3aa0ff,
    "door-green": 0x39ff6a,
  };
  for (const [id, color] of Object.entries(doorColors)) {
    const bounds = zoneBounds(world, id);
    if (!bounds) continue;
    const slab = new Mesh(new BoxGeometry(1.2, 8, 6), new MeshBasicMaterial({ color }));
    slab.position.set((bounds.x0 + bounds.x1) / 2, 4.2, (bounds.z0 + bounds.z1) / 2);
    scene.add(slab);
  }
  const frameMat = new MeshBasicMaterial({ color: 0x39fff2 });
  const leftPost = new Mesh(new BoxGeometry(0.7, 9, 0.7), frameMat);
  leftPost.position.set(54.4, 4.5, -56);
  const rightPost = new Mesh(new BoxGeometry(0.7, 9, 0.7), frameMat);
  rightPost.position.set(65.6, 4.5, -56);
  const lintel = new Mesh(new BoxGeometry(12, 0.7, 0.7), frameMat);
  lintel.position.set(60, 8.8, -56);
  scene.add(leftPost, rightPost, lintel);

  for (const z of [-164, -142, -122]) {
    for (const x of [50.2, 61.8]) {
      const torch = new Mesh(new ConeGeometry(0.28, 0.9, 6), new MeshBasicMaterial({ color: 0xffa040 }));
      torch.position.set(x, 5.2, z);
      scene.add(torch);
    }
  }
  for (const z of [-160, -140, -120]) {
    const cyan = new Mesh(new BoxGeometry(0.2, 5, 6), new MeshBasicMaterial({ color: 0x35fff0 }));
    cyan.position.set(49.3, 5, z);
    const green = new Mesh(new BoxGeometry(0.2, 5, 6), new MeshBasicMaterial({ color: 0x39ff6a }));
    green.position.set(62.7, 5, z);
    scene.add(cyan, green);
  }

  const pit = new Mesh(new CylinderGeometry(4.4, 4.8, 1.1, 16), new MeshLambertMaterial({ color: "#6a4830" }));
  pit.position.set(25, 0.85, 23);
  const flames = [0, 1, 2].map((index) => {
    const flame = new Mesh(
      new ConeGeometry(1.35 - index * 0.28, 3.4, 8),
      new MeshBasicMaterial({ color: index === 2 ? 0xfff1b0 : 0xff4a10 }),
    );
    flame.position.set(25 + (index - 1) * 0.7, 2.2 + index * 0.45, 23);
    return flame;
  });
  scene.add(pit, ...flames);
  const fireLight = new PointLight(0xff6a20, 2.4, 36, 2);
  fireLight.position.set(25, 3.2, 23);
  scene.add(fireLight);
  const playerLight = new PointLight(0xffc080, 2.8, 70, 2);
  scene.add(playerLight);
  for (const torch of [
    [56, 5, -150],
    [56, 5, -110],
    [60, 5, -75],
    [59, 5, 40],
  ] as const) {
    const light = new PointLight(0xff8a3a, 1.6, 48, 2);
    light.position.set(torch[0], torch[1], torch[2]);
    scene.add(light);
  }

  const givenFilm = options?.film;
  const externalFilm = givenFilm instanceof HTMLVideoElement;
  const film = externalFilm ? givenFilm : makeVideo(FILM_SRC, "hall-walk-film");
  // Cold arrival stays muted. A tap that already started the voice sets walkGesture.
  if (film.dataset.walkGesture !== "on") film.muted = true;
  const filmTexture = new VideoTexture(film);
  filmTexture.colorSpace = SRGBColorSpace;
  const filmScreen = new Mesh(new PlaneGeometry(10, 5.6), new MeshBasicMaterial({ map: filmTexture }));
  filmScreen.position.set(46, 6.4, -68);
  filmScreen.rotation.y = Math.PI;
  scene.add(filmScreen);

  const hallVideo = makeVideo("", "hall-walk-hall-film");
  hallVideo.muted = false;
  const hallTexture = new VideoTexture(hallVideo);
  hallTexture.colorSpace = SRGBColorSpace;
  const hallScreen = new Mesh(new PlaneGeometry(12, 6.75), new MeshBasicMaterial({ map: hallTexture }));
  hallScreen.visible = false;
  scene.add(hallScreen);

  const camera = new PerspectiveCamera(72, 1, 0.08, 420);
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "default" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x07060a);

  const hold = { forward: 0, back: 0, left: 0, right: 0, lookLeft: 0, lookRight: 0 };
  const stick = { x: 0, y: 0 };
  const keys = new Set<string>();
  let lastZone = "";
  let lastNotice: string | null = null;
  let last = performance.now();
  let frame = 0;
  let stopped = false;

  const placeScreen = (id: string) => {
    const bounds = zoneBounds(world, id);
    if (!bounds) return;
    const midZ = (bounds.z0 + bounds.z1) / 2;
    const west = (bounds.x0 + bounds.x1) / 2 < 80;
    hallScreen.position.set(west ? bounds.x0 + 1.2 : bounds.x1 - 1.2, 6, midZ);
    hallScreen.rotation.y = west ? Math.PI / 2 : -Math.PI / 2;
    hallScreen.visible = true;
  };

  const syncMedia = (id: string) => {
    const wrapper = id === "corridor" || id === "vault";
    if (wrapper) {
      // A tap that already called play() must not be followed by another one.
      if (film.dataset.walkGesture !== "on" && film.paused) void film.play().catch(() => undefined);
    } else {
      film.pause();
    }
    if (id !== "fire") pauseFireBed();
    if (id === "fire") {
      hallStoryElement()?.pause();
      const story = bed(FIRE_STORY_BED_ID);
      const ambience = bed(FIRE_AMBIENCE_BED_ID);
      if (story && (story.paused || story.ended)) {
        if (story.ended) story.currentTime = 0;
        void story.play().catch(() => undefined);
      }
      if (ambience) {
        ambience.volume = FIRE_AMBIENCE_UNDER_STORY;
        if (ambience.paused) void ambience.play().catch(() => undefined);
      }
    } else {
      const audio = introAudio(id);
      if (audio) void beginHallStoryFromGesture(audio.src).catch(() => undefined);
      else hallStoryElement()?.pause();
    }
    const clip = introClip(id);
    if (!clip) {
      hallVideo.pause();
      hallScreen.visible = false;
      return;
    }
    const absolute = new URL(clip.src, window.location.href).href;
    if (hallVideo.src !== absolute) {
      hallVideo.src = clip.src;
    }
    placeScreen(id);
    void hallVideo.play().catch(() => undefined);
  };

  const publish = () => {
    if (body.zoneId === lastZone && body.notice === lastNotice) return;
    lastZone = body.zoneId;
    lastNotice = body.notice;
    onChange({ zoneId: body.zoneId, notice: body.notice });
    syncMedia(body.zoneId);
  };

  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 500 ? 1.25 : 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const onKey = (event: KeyboardEvent) => {
    if (event.type === "keydown") keys.add(event.code);
    else keys.delete(event.code);
  };
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);

  const tick = (now: number) => {
    if (stopped) return;
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const keyForward = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
    const keyStrafe = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
    const forward = Math.max(-1, Math.min(1, hold.forward - hold.back + stick.y + keyForward));
    const strafe = Math.max(-1, Math.min(1, hold.right - hold.left + stick.x + keyStrafe));
    const yawRate = (hold.lookRight - hold.lookLeft + (keys.has("KeyE") ? 1 : 0) - (keys.has("KeyQ") ? 1 : 0)) * 1.7;
    body = applyLook(body, yawRate * dt, 0);
    body = stepWalk(body, { forward, strafe }, dt, world);
    const lookX = body.x + Math.sin(body.yaw) * Math.cos(body.pitch);
    const lookY = 5.45 + Math.sin(body.pitch);
    const lookZ = body.z + Math.cos(body.yaw) * Math.cos(body.pitch);
    camera.position.set(body.x, 5.45, body.z);
    camera.lookAt(lookX, lookY, lookZ);
    playerLight.position.set(body.x, 5.2, body.z);
    const flicker = 0.75 + Math.sin(now * 0.011) * 0.22 + Math.sin(now * 0.027) * 0.12;
    fireLight.intensity = body.zoneId === "fire" ? 1.4 + flicker * 2.2 : 0.35;
    flames.forEach((flame, index) => {
      flame.scale.y = 0.75 + flicker * (0.45 + index * 0.08);
    });
    if (film.readyState >= 2) filmTexture.needsUpdate = true;
    if (hallVideo.readyState >= 2) hallTexture.needsUpdate = true;
    renderer.render(scene, camera);
    canvas.dataset.x = body.x.toFixed(1);
    canvas.dataset.z = body.z.toFixed(1);
    publish();
  };
  publish();
  frame = requestAnimationFrame(tick);
  if (film.dataset.walkGesture !== "on") void film.play().catch(() => undefined);

  return {
    stop: () => {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      film.pause();
      hallVideo.pause();
      pauseFireBed();
      hallStoryElement()?.pause();
      if (!externalFilm) film.remove();
      hallVideo.remove();
      renderer.dispose();
      materials.forEach((material) => material.dispose());
      texture.dispose();
      filmTexture.dispose();
      hallTexture.dispose();
    },
    hear: () => {
      declareStoryPlayback();
      const id = body.zoneId;
      let audible: Promise<boolean> = Promise.resolve(id !== "corridor" && id !== "vault");
      if (id === "corridor" || id === "vault") {
        if (!film.paused && !film.muted) {
          audible = Promise.resolve(true);
        } else {
          film.muted = false;
          film.removeAttribute("muted");
          film.volume = 1;
          const pending = film.play();
          audible = Promise.resolve(pending)
            .then(() => !film.paused && !film.muted)
            .catch(() => {
              film.muted = true;
              return Promise.resolve(film.play()).then(() => false).catch(() => false);
            });
        }
      }
      if (id === "fire") {
        const story = bed(FIRE_STORY_BED_ID);
        const ambience = bed(FIRE_AMBIENCE_BED_ID);
        if (story) {
          if (story.ended) story.currentTime = 0;
          void story.play().catch(() => undefined);
        }
        if (ambience) {
          ambience.volume = FIRE_AMBIENCE_UNDER_STORY;
          void ambience.play().catch(() => undefined);
        }
      } else {
        const audio = introAudio(id);
        if (audio) void beginHallStoryFromGesture(audio.src).catch(() => undefined);
      }
      const clip = introClip(id);
      if (clip) {
        hallVideo.muted = false;
        void hallVideo.play().catch(() => undefined);
      }
      return audible;
    },
    hold: (control, down) => {
      hold[control] = down ? 1 : 0;
    },
    look: (dx, dy) => {
      body = applyLook(body, -dx * 0.005, -dy * 0.004);
    },
    stick: (x, y) => {
      stick.x = x;
      stick.y = y;
    },
  };
}
