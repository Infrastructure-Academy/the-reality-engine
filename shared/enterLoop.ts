/**
 * Phase 01 loop records. Plain player words only.
 * The field and the halls stay where they are; this is the phone loop.
 */

export type SavedPlace = {
  mode: string;
  label: string;
  href: string;
  detail: string;
};

export type LastEarn = {
  xp: number;
  card: string;
  relay: string;
};

export const SAVED_PLACE_KEY = "tre_saved_place";
export const LAST_EARN_KEY = "tre_last_earn";

function isPlace(value: unknown): value is SavedPlace {
  if (!value || typeof value !== "object") return false;
  const place = value as SavedPlace;
  return typeof place.mode === "string"
    && typeof place.label === "string"
    && typeof place.href === "string"
    && place.href.startsWith("/")
    && typeof place.detail === "string";
}

function isEarn(value: unknown): value is LastEarn {
  if (!value || typeof value !== "object") return false;
  const earn = value as LastEarn;
  return typeof earn.xp === "number"
    && Number.isFinite(earn.xp)
    && earn.xp >= 0
    && typeof earn.card === "string"
    && typeof earn.relay === "string";
}

export function readSavedPlace(raw: string | null | undefined): SavedPlace | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    return isPlace(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function readLastEarn(raw: string | null | undefined): LastEarn | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    return isEarn(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
