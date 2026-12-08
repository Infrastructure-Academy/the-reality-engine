import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LA_MENARA_RELAYS, LA_MENARA_TORUS } from "../shared/laMenara";
import { HALL_STORY_AUDIO, FIRE_STORY_AUDIO_URL } from "../client/src/lib/storyAudio";
import { FIRE_AMBIENCE_URL } from "../client/src/lib/fireDoorAudio";
import { floorPlanGltf } from "../shared/hallGltf";
import {
  COVERAGE_MAP,
  FIRE_BRIEFING_SRC,
  FIRE_CRACKLE_SRC,
  HALL_STORY_FILE,
  PLAN_AREAS,
  WALK_PATH,
  buildWorld,
  introAudio,
  introClip,
  planSolids,
  presentZone,
  prologueLabel,
  reachableZoneIds,
  applyLook,
  spawnBody,
  stepWalk,
  turnYawRate,
  walkHallLabels,
  walkLabel,
  zoneAt,
} from "../shared/hallPlan";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("twelve-hall walk", () => {
  it("uses the printed manuscript titles and keeps the coverage map beside them", () => {
    expect(walkHallLabels()).toEqual([
      "R01 The Remarkable Fire — The Spark That Lit Civilisation — p.10",
      "R02 The Remarkable Tree — The Living Machine — p.29",
      "R03 The Remarkable River — The First Highway — p.45",
      "R04 The Remarkable Horse — The Steering Revolution — p.65",
      "R05 The Remarkable Roads — The Path That Connected Everything — p.88",
      "R06 The Remarkable Ships — The Vessel That Made the World One — p.109",
      "R07 The Remarkable Loom — The Machine That Wove Civilisation — p.131",
      "R08 The Remarkable Rail — The Iron Horse That Standardised Time — p.153",
      "R09 The Remarkable Engine — The Machine That Multiplied Muscle — p.172",
      "R10 The Remarkable AAA Triad — Automobiles, Aviation, Airwaves — p.191",
      "R11 The Remarkable Orbit — Satellites, Space Stations, Planetary Infrastructure — p.210",
      "R12 The Remarkable Human Nodes — Robots, AI, Biosynthetics, Quantum — p.225",
    ]);
    expect(prologueLabel()).toBe("Prologue: The Planetary Engine — p.5");
    expect(walkLabel(LA_MENARA_TORUS)).toBe("R13 The Remarkable Torus — The Infinite Loop — p.240");
    expect(LA_MENARA_RELAYS).toHaveLength(12);
    for (const relay of LA_MENARA_RELAYS) {
      const label = walkLabel(relay);
      expect(label).not.toContain(COVERAGE_MAP[relay.id].name);
      expect(label).not.toContain(COVERAGE_MAP[relay.id].when);
      expect(label).not.toBe(COVERAGE_MAP[relay.id].name);
    }
    expect(walkHallLabels().join("\n")).not.toContain("The Remarkable Torus");
  });

  it("plays the recorded briefing and the held hall stories, not a browser voice", () => {
    expect(FIRE_BRIEFING_SRC).toBe(FIRE_STORY_AUDIO_URL);
    expect(FIRE_BRIEFING_SRC).toBe("/audio/fire-cards/volume-1-briefing.mp3");
    expect(FIRE_CRACKLE_SRC).toBe(FIRE_AMBIENCE_URL);
    expect(introAudio("fire")).toEqual({ src: FIRE_BRIEFING_SRC, ambience: FIRE_CRACKLE_SRC });
    for (const row of HALL_STORY_AUDIO) {
      const relay = LA_MENARA_RELAYS[row.relay - 1];
      expect(HALL_STORY_FILE[relay.id]).toBe(row.file);
      expect(introAudio(relay.id)?.src).toBe(`/audio/hall-stories/${row.file}`);
    }
    expect(introClip("fire")?.src).toBe("/portal/v6-exhibition/01_fire.mp4");
    expect(introClip("horse")?.plaque).toBe("Stone and wheel (provisional)");
    expect(introClip("roads")?.plaque).toBe("RELAY 6: ROAD - 2000 BC");
    expect(introClip("closing-torus")?.plaque).toBe("Episode 1 Complete / N+T=D");
    expect(introClip("plate-relay")).toBeNull();
    const files = ["shared/hallPlan.ts", "client/src/pages/HallWalk.tsx", "client/src/walk/mountHallWalk.ts"];
    for (const file of files) {
      expect(source(file)).not.toContain("speechSynthesis");
      expect(source(file)).not.toContain("Minneapolis");
      expect(source(file)).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    }
  });

  it("opens every hall from the dungeon without a dead end, and wrong doors only return you", () => {
    const world = buildWorld();
    expect(zoneAt(world, world.spawn.x, world.spawn.z)?.id).toBe("corridor");
    expect(zoneAt(world, world.vaultReturn.x, world.vaultReturn.z)?.kind).not.toBe("redirect");
    const reached = reachableZoneIds(world);
    for (const relay of LA_MENARA_RELAYS) expect(reached.has(relay.id)).toBe(true);
    expect(reached.has("closing-torus")).toBe(true);
    expect(reached.has("entrance")).toBe(true);
    expect(reached.has("holodeck")).toBe(true);
    expect(reached.has("gift-shop")).toBe(true);
    expect(reached.has("big-data")).toBe(true);
    expect(reached.has("upload-north")).toBe(true);
    expect(reached.has("upload-south")).toBe(true);
    expect(reached.has("plate-relay")).toBe(true);
    for (const room of PLAN_AREAS) {
      if (room.id === "holodeck") expect(room.sqft).toBe(5000);
      else expect(room.sqft % 100).toBe(0);
    }
    expect(PLAN_AREAS.find((room) => room.id === "fire")?.sqft).toBe(2300);
    expect(presentZone("fire").title.startsWith("R01")).toBe(true);
    expect(presentZone("fire").plate).toBe("FIRE - HALLS");
    expect(presentZone("closing-torus").title).not.toContain("thirteenth hall");
    expect(presentZone("closing-torus").detail).toContain("not a thirteenth hall");

    const inside = stepWalk({ x: 12, z: -94, yaw: 0, pitch: 0, notice: null, zoneId: "door-red" }, { forward: 0, strafe: 0 }, 0.016, world);
    expect(inside.notice).toContain("Nothing is taken away");
    expect(zoneAt(world, inside.x, inside.z)?.kind).not.toBe("redirect");

    let body = spawnBody(world);
    for (let step = 0; step < 800 && body.zoneId !== "fire"; step += 1) {
      const move = body.z < 22 ? { forward: 1, strafe: 0 } : { forward: 0.15, strafe: 1 };
      body = stepWalk(body, move, 0.1, world);
    }
    expect(body.zoneId).toBe("fire");
    expect(body.notice).toBeNull();
  });

  it("exports a glTF twin and is linked from the public doors", () => {
    const solids = planSolids(buildWorld());
    expect(solids.some((solid) => solid.name === "room-fire")).toBe(true);
    expect(solids.some((solid) => solid.name === "wall")).toBe(true);
    const gltf = floorPlanGltf(solids);
    expect(gltf.asset).toMatchObject({ version: "2.0" });
    const nodes = gltf.nodes as { name: string }[];
    expect(nodes.some((node) => node.name === "room-fire")).toBe(true);
    expect(nodes).toHaveLength(solids.length);
    const onDisk = JSON.parse(source("client/public/walk/floor-plan.gltf"));
    const diskNames = (onDisk.nodes as { name: string }[]).map((node) => node.name).sort();
    expect(diskNames).toEqual(nodes.map((node) => node.name).sort());
    const file = source("client/public/walk/floor-plan.gltf");
    expect(createHash("sha256").update(file).digest("hex")).toBe(
      createHash("sha256").update(JSON.stringify(gltf)).digest("hex"),
    );

    expect(WALK_PATH).toBe("/portal/walk");
    expect(source("client/src/App.tsx")).toContain('path={"/portal/walk"}');
    const portal = source("client/src/pages/ExhibitionPortal.tsx");
    const walkFirst = source("client/src/components/PortalWalkFirst.tsx");
    expect(portal).toContain("<PortalWalkFirst");
    expect(walkFirst).toContain('data-testid="portal-walk-first"');
    expect(portal.indexOf("<PortalWalkFirst")).toBeLessThan(portal.indexOf('data-testid="portal-manuscript"'));
    expect(portal.indexOf('data-testid="portal-manuscript"')).toBeLessThan(portal.indexOf('data-testid="portal-cut-line"'));
    expect(portal).toContain("The twelve halls open. The Fractal Connector is the epilogue. The planet remains the zero.");
    expect(walkFirst).toContain('data-testid="portal-enter-halls"');
    expect(walkFirst).toContain('data-testid="portal-hear-voice"');
    expect(walkFirst).toContain("Hear the recorded voice");
    expect(walkFirst).toContain("It does not start the recorded voice");
    expect(walkFirst).not.toContain("if (down) startVoice()");
    expect(walkFirst).toContain("mountHallWalk");
    expect(walkFirst).not.toContain("new WebGLRenderer");
    expect(walkFirst).not.toContain("ExhibitionWalk");
    expect(portal).toContain('data-testid="portal-hear-film"');
    expect(portal).toContain('data-testid="portal-manuscript"');
    expect(portal).not.toContain("ExhibitionWalk");
    expect(source("client/src/pages/Home.tsx")).toContain('data-testid="home-enter-halls"');
    expect(source("client/src/components/DoorFilmBay.tsx")).toContain('data-testid="door-enter-halls"');
    expect(source("client/src/pages/HallWalk.tsx")).toContain("EXHIBITION_PLATE_TYPE");
    expect(source("client/src/pages/HallWalk.tsx")).not.toContain("max-h-[32vh]");
    expect(source("client/src/pages/HallWalk.tsx")).not.toContain("overflow-y-auto");
    expect(source("client/src/pages/HallWalk.tsx")).toContain('data-testid="hall-walk-plate"');
    expect(source("client/src/pages/HallWalk.tsx")).toContain('data-testid="hall-walk-detail"');
    expect(source("client/src/components/ExplorerVideo.tsx")).toContain('fontSize: "20pt"');
  });

  it("keeps forward, back, left, and right on their labels when facing along the corridor", () => {
    const world = buildWorld();
    const still = spawnBody(world);
    const forward = stepWalk(still, { forward: 1, strafe: 0 }, 0.05, world);
    const back = stepWalk(still, { forward: -1, strafe: 0 }, 0.05, world);
    const left = stepWalk(still, { forward: 0, strafe: -1 }, 0.05, world);
    const right = stepWalk(still, { forward: 0, strafe: 1 }, 0.05, world);
    expect(still.yaw).toBe(0);
    expect(forward.z).toBeGreaterThan(still.z);
    expect(forward.x).toBeCloseTo(still.x);
    expect(back.z).toBeLessThan(still.z);
    expect(back.x).toBeCloseTo(still.x);
    // Facing +Z, screen-left is +X and screen-right is −X.
    expect(left.x).toBeGreaterThan(still.x);
    expect(left.z).toBeCloseTo(still.z);
    expect(right.x).toBeLessThan(still.x);
    expect(right.z).toBeCloseTo(still.z);
  });

  it("turns left toward screen-left and right toward screen-right", () => {
    const world = buildWorld();
    const still = spawnBody(world);
    const leftRate = turnYawRate({ lookLeft: 1, lookRight: 0, keyQ: false, keyE: false });
    const rightRate = turnYawRate({ lookLeft: 0, lookRight: 1, keyQ: false, keyE: false });
    expect(leftRate).toBeGreaterThan(0);
    expect(rightRate).toBeLessThan(0);
    expect(turnYawRate({ lookLeft: 0, lookRight: 0, keyQ: true, keyE: false })).toBe(leftRate);
    expect(turnYawRate({ lookLeft: 0, lookRight: 0, keyQ: false, keyE: true })).toBe(rightRate);

    const afterLeft = stepWalk(applyLook(still, leftRate * 0.25, 0), { forward: 1, strafe: 0 }, 0.1, world);
    const afterRight = stepWalk(applyLook(still, rightRate * 0.25, 0), { forward: 1, strafe: 0 }, 0.1, world);
    expect(afterLeft.x).toBeGreaterThan(still.x);
    expect(afterRight.x).toBeLessThan(still.x);
    expect(afterLeft.z).toBeGreaterThan(still.z);
    expect(afterRight.z).toBeGreaterThan(still.z);

    const mount = source("client/src/walk/mountHallWalk.ts");
    expect(mount).toContain("turnYawRate");
    expect(mount).not.toMatch(/lookRight\s*-\s*lookLeft/);
    expect(mount).toContain("applyLook(body, -dx * 0.005, -dy * 0.004)");
  });

  it("lays the movement keys out so each pair sits on its own side", () => {
    const order = [
      '["lookLeft", "Turn left"]',
      '["forward", "Forward"]',
      '["lookRight", "Turn right"]',
      '["left", "Left"]',
      '["back", "Back"]',
      '["right", "Right"]',
    ];
    for (const file of ["client/src/components/PortalWalkFirst.tsx", "client/src/pages/HallWalk.tsx"]) {
      const text = source(file);
      let at = -1;
      for (const label of order) {
        const next = text.indexOf(label);
        expect(next, `${file} ${label}`).toBeGreaterThan(at);
        at = next;
      }
    }
  });
});
