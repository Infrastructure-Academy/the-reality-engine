import { RELAYS } from "@shared/gameData";
import {
  LAST_EARN_KEY,
  SAVED_PLACE_KEY,
  readLastEarn,
  readSavedPlace,
  type LastEarn,
  type SavedPlace,
} from "@shared/enterLoop";
import { PROGRESS_EVENT } from "@shared/playerProgress";

export function ensureGuestId(): string {
  let id = localStorage.getItem("tre_guest_id");
  if (!id) {
    id = "g_" + Math.random().toString(36).slice(2, 12);
    localStorage.setItem("tre_guest_id", id);
  }
  return id;
}

function notify() {
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

export function rememberEnterPlace(place: SavedPlace) {
  ensureGuestId();
  localStorage.setItem(SAVED_PLACE_KEY, JSON.stringify(place));
  notify();
}

export function rememberEarn(earn: LastEarn) {
  ensureGuestId();
  localStorage.setItem(LAST_EARN_KEY, JSON.stringify(earn));
  const place = readSavedPlace(localStorage.getItem(SAVED_PLACE_KEY));
  if (place) {
    localStorage.setItem(SAVED_PLACE_KEY, JSON.stringify({
      ...place,
      detail: `${earn.relay} · ${earn.xp.toLocaleString("en-GB")} XP`,
    }));
  }
  notify();
}

export function loadEnterPlace(): SavedPlace | null {
  try {
    return readSavedPlace(localStorage.getItem(SAVED_PLACE_KEY));
  } catch {
    return null;
  }
}

export function loadLastEarn(): LastEarn | null {
  try {
    return readLastEarn(localStorage.getItem(LAST_EARN_KEY));
  } catch {
    return null;
  }
}

export function relayPlayerName(relayNumber: number): string {
  return RELAYS.find((relay) => relay.number === relayNumber)?.name ?? "Fire";
}
