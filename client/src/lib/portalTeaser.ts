import { TEASER_SRC } from "@shared/exhibitionPortal";
import { normaliseQuestPath } from "@shared/questPaths";
import { declareStoryPlayback } from "@/lib/storyAudio";

/** One element for the life of the app, so the opening tap can start the teaser. */
export const PORTAL_TEASER_ID = "portal-teaser-bed";

export type TeaserFace = "pending" | "audible" | "blocked";

let gestureAttempt: Promise<boolean> | null = null;
/** True after a real tap has already called play(). A cold visit stays false. */
let gestureSeen = false;
/** Ignores the click that follows the pointerdown of the same tap. */
let tapLock = 0;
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
  if (audible(node)) return Promise.resolve(true);
  // A second event from the same tap must not start another play().
  // That second call was unmuting again and aborting the fallback.
  if (gestureAttempt) return gestureAttempt;
  if (Date.now() - tapLock < 800) return Promise.resolve(false);
  tapLock = Date.now();
  node.loop = true;
  node.playsInline = true;
  node.setAttribute("playsinline", "");
  node.setAttribute("webkit-playsinline", "");
  if (node.ended) node.currentTime = 0;
  if (node.networkState === HTMLMediaElement.NETWORK_EMPTY) node.load();

  const start = (muted: boolean) => {
    node.muted = muted;
    const pending = node.play();
    return pending ?? Promise.resolve();
  };

  const done = start(false)
    .then(() => audible(node))
    .catch(() => false)
    .then((sound) => {
      if (sound) {
        notify("audible");
        return true;
      }
      return start(true)
        .then(() => {
          notify(audible(node) ? "audible" : "blocked");
          return audible(node);
        })
        .catch(() => {
          notify("blocked");
          return false;
        });
    });
  gestureAttempt = done;
  void done.finally(() => {
    if (gestureAttempt === done) gestureAttempt = null;
  });
  return done;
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
  node.muted = true;
  node.loop = true;
  const pending = node.play();
  if (pending) pending.catch(() => undefined);
  notify("blocked");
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
  return path === "/portal" || path.startsWith("/portal?") || path.startsWith("/portal#");
}
