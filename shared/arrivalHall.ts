/**
 * Arrival hall — the start of Episode 1 on the live Reality Engine door.
 *
 * The floor already has this room. Corridor and vault are kind "arrival"
 * on the issued walk (shared/hallPlan.ts). This names that start.
 * It does not add a room, a coordinate, or a second map.
 *
 * Planet zero is the molten well under the relays. It is not this room.
 * The 72-second landing film (FILM-0126) plays here, not in the well.
 * Issued plates, the zero’s held sentence, and Draft 40.8 stay unamended.
 */

export const ARRIVAL_HALL_TITLE = "Arrival hall";

/** Existing walk zones that already are the arrival. Not a new room. */
export const ARRIVAL_ZONE_IDS = ["corridor", "vault"] as const;

export function isArrivalZone(id: string): boolean {
  return (ARRIVAL_ZONE_IDS as readonly string[]).includes(id);
}

export const ARRIVAL_HALL_LINE =
  "Episode 1 starts here, oriented toward Relays 1–12. Modes A–D enter from this hall. The molten well sits under the relays. It is not the arrival.";

export const ARRIVAL_FILM_LINE = "The 72-second landing film plays here, in the Arrival hall.";

export const WELL_UNDER_RELAYS =
  "The molten well is planet zero, under the relays. Smouldering rock, then settled earth. It is not where you arrive.";

export const ARRIVAL_DETAIL =
  "Episode 1 starts here, oriented toward Relays 1–12. The molten well sits under the relays. It is not this room. FILM-0201 remains the issued 24-second film. Fire is the first hall, on the west side of the spine.";
