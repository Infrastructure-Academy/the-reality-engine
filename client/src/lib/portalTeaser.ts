import { TEASER_SRC } from "@shared/exhibitionPortal";
import { normaliseQuestPath } from "@shared/questPaths";
import { declareStoryPlayback } from "@/lib/storyAudio";

/** One element for the life of the app, so the opening tap can start the teaser. */
export const PORTAL_TEASER_ID = "portal-teaser-bed";

export type TeaserFace = "pending" | "audible" | "picture" | "blocked";

let gestureAttempt: Promise<boolean> | null = null;
/** True after a real tap has already called play(). A cold visit stays false. */
let gestureSeen = false;
let slot: HTMLElement | null = null;
const faceListeners = new Set<(face: TeaserFace) => void>();
let faceNow: TeaserFace = "pending";
const slotListeners = new Set<(node: HTMLElement | null) => void>();

function video(): HTMLVideoElement | null {
  if (typeof document === "undefined") return null;
  const existing = document.getElementById(PORTAL_TEASER_ID);
  return existing instanceof HTMLVideoElement ? existing : null;
}

export function setPortalTeaserSlot(node: HTMLElement | null): void {
  slot = node;
  slotListeners.forEach((listener) => listener(node));
}

export function subscribePortalTeaserSlot(listener: (node: HTMLElement | null) => void): () => void {
  slotListeners.add(listener);
  listener(slot);
  return () => slotListeners.delete(listener);
}

function notify(face: TeaserFace): void {
  faceNow = face;
  faceListeners.forEach((listener) => listener(face));
}

export function subscribePortalTeaserFace(listener: (face: TeaserFace) => void): () => void {
  faceListeners.add(listener);
  listener(faceNow);
  return () => faceListeners.delete(listener);
}

function audible(node: HTMLVideoElement): boolean {
  return !node.paused && !node.muted;
}

function arm(node: HTMLVideoElement): void {
  node.loop = true;
  node.playsInline = true;
  node.setAttribute("playsinline", "");
  node.setAttribute("webkit-playsinline", "");
  if (node.ended) node.currentTime = 0;
}

/** A presented frame, not merely a play() call. currentTime advances only once a frame is out. */
function whenFrame(node: HTMLVideoElement): Promise<boolean> {
  if (!node.paused && node.currentTime > 0) return Promise.resolve(true);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      node.removeEventListener("timeupdate", onTick);
      node.removeEventListener("playing", onTick);
      resolve(ok);
    };
    const onTick = () => {
      if (!node.paused && node.currentTime > 0) finish(true);
    };
    node.addEventListener("timeupdate", onTick);
    node.addEventListener("playing", onTick);
    window.setTimeout(() => finish(!node.paused && node.currentTime > 0), 4000);
  });
}

/** Picture moving is a playing state, including when the browser withheld sound. */
function mark(node: HTMLVideoElement): boolean {
  if (node.paused || node.currentTime <= 0) {
    notify("blocked");
    return false;
  }
  notify(node.muted ? "picture" : "audible");
  return true;
}

function playMuted(node: HTMLVideoElement): Promise<void> {
  node.muted = true;
  return Promise.resolve(node.play()).then(() => undefined);
}

async function settle(node: HTMLVideoElement): Promise<boolean> {
  const framed = await whenFrame(node);
  if (!framed) {
    notify("blocked");
    return false;
  }
  return mark(node);
}

function track(done: Promise<boolean>): Promise<boolean> {
  gestureAttempt = done;
  void done.finally(() => {
    if (gestureAttempt === done) gestureAttempt = null;
  });
  return done;
}

/**
 * Start FILM-0126 in the same tap that opens /portal.
 * A later effect must not call play() again: that second call is outside the
 * gesture and iPhone Safari answers it by muting the film.
 */
export function beginPortalTeaserFromGesture(): Promise<boolean> {
  const node = video();
  gestureSeen = true;
  if (!node) return Promise.resolve(false);
  declareStoryPlayback();
  if (audible(node)) {
    notify("audible");
    return Promise.resolve(true);
  }
  // A second event from the same tap must not start another play().
  // That second call was unmuting again and aborting the fallback.
  if (gestureAttempt) return gestureAttempt;
  // Picture is already moving. Leave it muted until a Hear tap asks for sound.
  if (!node.paused) {
    notify("picture");
    return Promise.resolve(true);
  }
  arm(node);
  // Unmuted play() first, on this call. play() itself fetches. load() would abort it.
  // The label stays "Tap to hear the film" until a frame is actually presented.
  node.muted = false;
  const unmuted = node.play();
  const done = Promise.resolve(unmuted)
    .then(() => (audible(node) ? undefined : playMuted(node).catch(() => undefined)))
    .catch(() => playMuted(node).catch(() => undefined))
    .then(() => settle(node));
  return track(done);
}

/** Silence a film that is already playing. The picture keeps moving. */
export function silencePortalTeaser(): void {
  const node = video();
  if (!node) return;
  node.muted = true;
  notify(node.paused ? "blocked" : "picture");
}

/** A later Hear tap, after the picture is already moving. Same unmuted-then-muted order. */
export function unmutePortalTeaser(): Promise<boolean> {
  const node = video();
  gestureSeen = true;
  if (!node) return Promise.resolve(false);
  declareStoryPlayback();
  if (audible(node)) {
    notify("audible");
    return Promise.resolve(true);
  }
  if (gestureAttempt) return gestureAttempt;
  arm(node);
  node.muted = false;
  const unmuted = node.play();
  const done = Promise.resolve(unmuted)
    .then(() => (audible(node) ? undefined : playMuted(node).catch(() => undefined)))
    .catch(() => playMuted(node).catch(() => undefined))
    .then(() => settle(node));
  return track(done);
}

/**
 * Arrival. Reuses the gesture play() when one is already in flight.
 * A later effect must not call play() again on a cold visit: that would pull
 * the whole teaser before the tap and stall the first screen.
 * Returns true when nothing more should call play(). Returns false when a
 * door tap already tried audible play and the muted fallback is still owed.
 */
export function claimPortalArrival(): Promise<boolean> {
  const node = video();
  if (!node) return Promise.resolve(false);
  if (audible(node)) {
    notify("audible");
    return Promise.resolve(true);
  }
  if (gestureAttempt) return gestureAttempt;
  if (gestureSeen) return Promise.resolve(false);
  notify("blocked");
  return Promise.resolve(true);
}

/** Muted fallback after a tap whose audible play() was blocked. */
export function keepPictureMoving(): void {
  const node = video();
  if (!node || audible(node)) return;
  if (!node.paused) {
    notify("picture");
    return;
  }
  node.muted = true;
  node.loop = true;
  const pending = node.play();
  const settled = pending ?? Promise.resolve();
  void Promise.resolve(settled).then(() => mark(node)).catch(() => notify("blocked"));
}

export function pausePortalTeaser(): void {
  video()?.pause();
  gestureAttempt = null;
  gestureSeen = false;
}

export function portalTeaserSrc(): string {
  return TEASER_SRC;
}

/** True when an anchor is the in-app door to the portal, not the epilogue. /portal/ is the same door. */
export function isPortalDoorHref(href: string | null): boolean {
  if (!href) return false;
  const path = normaliseQuestPath(href);
  return path === "/portal" || path === "/portal/eh2" || path.startsWith("/portal?") || path.startsWith("/portal#");
}
