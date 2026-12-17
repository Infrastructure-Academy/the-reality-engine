import { describe, expect, it } from "vitest";
import {
  CONCOURSE,
  DESTINATIONS,
  HALLS,
  RADII,
  ROOMS,
  ROTUNDA_COLUMNS,
  SPOKES,
  TELEPORT_ORDER,
  canStand,
  guidedRoute,
  isWalkable,
  locationLabel,
  polar,
  segmentClear,
  zoneAt,
} from "../client/src/eh3/horseshoePlan";

describe("EH3 horseshoe plan", () => {
  it("keeps halls 1 to 12 in the shared order and does not invent room 16", () => {
    expect(HALLS.map((hall) => `${hall.index} ${hall.name}`)).toEqual([
      "1 Fire",
      "2 Tree",
      "3 River",
      "4 Horse",
      "5 Roads",
      "6 Ships",
      "7 Loom",
      "8 Rail",
      "9 Engine",
      "10 AAA Triad",
      "11 Orbit",
      "12 Human Nodes",
    ]);
    expect(TELEPORT_ORDER.join(" ")).not.toMatch(/16|HALL_16/);
    expect(locationLabel("CAFE_01")).toMatch(/17 CAFE-01/);
    expect(locationLabel("FIELD_01")).not.toMatch(/16/);
  });

  it("places Fire at the lower left of the curve and Human Nodes at the lower right", () => {
    const centers = HALLS.map((hall) => polar(
      Math.sin(hall.phi) * 17,
      -Math.cos(hall.phi) * 17,
    ));
    const xs = HALLS.map((hall) => Math.sin(hall.phi));
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
    expect(HALLS[0].phi).toBeLessThan(-Math.PI / 3);
    expect(HALLS[11].phi).toBeGreaterThan(Math.PI / 3);
    expect(centers[5].phi).toBeLessThan(0);
    expect(centers[6].phi).toBeGreaterThan(0);
    expect(Math.abs(centers[5].phi)).toBeLessThan(Math.PI / 6);
    expect(Math.abs(centers[6].phi)).toBeLessThan(Math.PI / 6);
  });

  it("orders Block A as arrival, orientation, gate, field and completion", () => {
    expect(ROOMS.ext.x1).toBeLessThan(ROOMS.upload.x0);
    expect(ROOMS.upload.x1).toBeLessThan(0);
    expect(ROOMS.field.x0).toBeGreaterThan(0);
    expect(ROOMS.field.x1).toBeLessThan(ROOMS.cafe.x0);
    expect(ROOMS.ext.z0).toBeGreaterThan(0);
    expect(CONCOURSE.z0).toBeGreaterThan(ROOMS.ext.z1 - 0.4);
  });

  it("draws twelve spokes inside the court and does not place pillar markers", () => {
    expect(SPOKES).toHaveLength(12);
    for (const spoke of SPOKES) {
      for (const end of [spoke.inner, spoke.outer]) {
        const { r } = polar(end.x, end.z);
        expect(r).toBeLessThan(RADII.courtOuter);
        expect(end.z).toBeLessThan(ROOMS.ext.z0);
      }
    }
    const labels = TELEPORT_ORDER.map((state) => locationLabel(state)).join(" | ");
    expect(labels).not.toMatch(/pillar/i);
    expect(labels).not.toMatch(/\b16\b/);
    expect(ROTUNDA_COLUMNS).toHaveLength(13);
    for (const column of ROTUNDA_COLUMNS) {
      const { r, phi } = polar(column.x, column.z);
      expect(r).toBeLessThan(RADII.courtOuter);
      expect(Math.abs(phi)).toBeLessThanOrEqual(Math.PI / 2 + 1e-6);
    }
  });

  it("keeps the guided route on walkable floor from arrival to completion", () => {
    const route = guidedRoute();
    expect(route.length).toBeGreaterThan(HALLS.length);
    route.forEach((point, index) => {
      expect(canStand(point.x, point.z), `waypoint ${index} (${point.x}, ${point.z})`).toBe(true);
    });
    for (let i = 1; i < route.length; i++) {
      expect(segmentClear(route[i - 1], route[i]), `segment ${i - 1} -> ${i}`).toBe(true);
    }
    expect(zoneAt(route[0].x, route[0].z)).toBe("EXT_01");
    expect(zoneAt(route[route.length - 1].x, route[route.length - 1].z)).toBe("CAFE_01");
  });

  it("lets a visitor stand at every named destination", () => {
    for (const state of TELEPORT_ORDER) {
      const place = DESTINATIONS[state];
      expect(canStand(place.x, place.z), state).toBe(true);
      expect(zoneAt(place.x, place.z), state).toBe(state);
    }
    expect(isWalkable(0, 0)).toBe(false);
    expect(isWalkable(0, 0.8)).toBe(false);
    expect(canStand(-1.5, 0.9)).toBe(true);
    expect(isWalkable(-10.5, 3.2)).toBe(false);
  });
});
