import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ARRIVAL_DETAIL,
  ARRIVAL_FILM_LINE,
  ARRIVAL_HALL_LINE,
  ARRIVAL_HALL_TITLE,
  ARRIVAL_ZONE_IDS,
  WELL_UNDER_RELAYS,
  isArrivalZone,
} from "../shared/arrivalHall";
import { RECEIVED_ZERO } from "../shared/exhibitionPortal";
import { buildWorld, presentZone, spawnBody } from "../shared/hallPlan";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("arrival hall is the episode 1 start", () => {
  it("names the existing arrival zones and does not draw a second map", () => {
    expect(ARRIVAL_ZONE_IDS).toEqual(["corridor", "vault"]);
    expect(isArrivalZone("corridor")).toBe(true);
    expect(isArrivalZone("vault")).toBe(true);
    expect(isArrivalZone("fire")).toBe(false);
    expect(isArrivalZone("entrance")).toBe(false);
    const world = buildWorld();
    const ids = world.zones.map((zone) => zone.id);
    expect(ids).not.toContain("arrival-hall");
    expect(ids.filter((id) => id === "corridor")).toHaveLength(1);
    expect(ids.filter((id) => id === "vault")).toHaveLength(1);
    const body = spawnBody(world);
    expect(body.zoneId).toBe("corridor");
    expect(body.yaw).toBe(0);
    expect(world.spawn).toEqual({ x: 56, z: -150, yaw: 0 });
    expect(presentZone("corridor")).toMatchObject({ title: ARRIVAL_HALL_TITLE, plate: null, page: null });
    expect(presentZone("corridor").detail).toBe(ARRIVAL_DETAIL);
    expect(presentZone("fire").title.startsWith("R01")).toBe(true);
  });

  it("keeps the landing film in the arrival hall and the well under the relays", () => {
    expect(ARRIVAL_HALL_LINE).toContain("oriented toward Relays 1–12");
    expect(ARRIVAL_HALL_LINE).toContain("not the arrival");
    expect(ARRIVAL_FILM_LINE).toContain("72-second landing film");
    expect(ARRIVAL_FILM_LINE).toContain("Arrival hall");
    expect(WELL_UNDER_RELAYS).toContain("under the relays");
    expect(WELL_UNDER_RELAYS).toContain("Smouldering");
    expect(WELL_UNDER_RELAYS).not.toMatch(/smoldering/);
    expect(ARRIVAL_DETAIL).not.toMatch(/smoldering/);
    expect(RECEIVED_ZERO).toBe(
      "The planet is the zero (0). Without it there would be no our reality or the contest. It is the substrate from which the 13 rise, in episodes 1–3, spiralling upward, a boundary-condition reset to explore.",
    );

    const arrival = source("client/src/components/ArrivalHall.tsx");
    const opening = source("client/src/components/PlanetOpening.tsx");
    const portal = source("client/src/pages/ExhibitionPortal.tsx");
    expect(arrival).toContain('data-testid="portal-teaser-slot"');
    expect(arrival).toContain('id="arrival"');
    expect(opening).not.toContain("portal-teaser-slot");
    expect(opening).toContain('data-testid="portal-well"');
    expect(opening).toContain("smouldering");
    expect(opening.indexOf('data-testid="portal-hall-row"')).toBeLessThan(opening.indexOf('data-testid="portal-well"'));
    expect(portal.indexOf("<ArrivalHall")).toBeLessThan(portal.indexOf("<PlanetOpening"));
    expect(portal).not.toContain("Download Explore Decide");
    expect(portal).not.toMatch(/href="\/explore"/);
    expect(portal).not.toMatch(/href=\{"\/explore"\}/);
  });

  it("stops the explore and portal loop from landing on an unlinked manuscript", () => {
    const portal = source("client/src/pages/ExhibitionPortal.tsx");
    const bay = source("client/src/components/DoorFilmBay.tsx");
    const home = source("client/src/pages/Home.tsx");
    const walk = source("client/src/pages/HallWalk.tsx");
    const walkFirst = source("client/src/components/PortalWalkFirst.tsx");
    expect(bay).toContain("<ICardsGalleryEnter />");
    expect(bay).not.toContain("Arrival hall");
    expect(bay).not.toContain("Planet at zero");
    expect(home).toContain("<PlayEnter");
    expect(home).not.toContain("Arrival hall");
    expect(home).not.toContain("Planet at zero");
    const arrivalHall = source("client/src/components/ArrivalHall.tsx");
    expect(arrivalHall).not.toContain("<PlayPathwayChooser />");
    expect(arrivalHall).not.toContain("<WatchBeforeYouPlay />");
    expect(arrivalHall).not.toContain("<ICardsGalleryEnter />");
    expect(source("client/src/components/PlayEnter.tsx")).toContain("Play the pots. Collect the iCards.");
    expect(walk).toContain('href="/portal"');
    expect(walk).toContain("Arrival hall");
    expect(walk).not.toMatch(/href="\/explore"/);
    expect(walkFirst).not.toMatch(/href="\/explore"/);
    expect(portal.indexOf('data-testid="portal-manuscript-relays"')).toBeLessThan(portal.indexOf('data-testid="portal-manuscript"'));
    expect(portal).toContain('data-testid="portal-torus-epilogue"');
    expect(portal).toContain("href={CLOSE_PATH}");
    expect(portal).toContain("portal-manuscript-prologue");
    const prologueAt = portal.indexOf("portal-manuscript-prologue");
    const wellNote = portal.indexOf("The prologue names the well");
    expect(wellNote).toBeGreaterThan(-1);
    expect(wellNote).toBeLessThan(prologueAt);
    expect(portal.slice(0, portal.indexOf("<PlanetOpening"))).not.toContain("portal-manuscript");
  });
});
