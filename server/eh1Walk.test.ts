import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  EYE_HEIGHT,
  FIRE,
  FIRE_SPAWN,
  TREE_ROOM,
  TREE_SPAWN,
  blockedEh1,
  hallAt,
  spawnFor,
  stepEh1,
  yawToward,
} from "../shared/eh1Layout";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("EH1 fire and tree walk", () => {
  it("stands at eye height and can walk from the fire cave into the tree hall", () => {
    expect(EYE_HEIGHT).toBeGreaterThan(1.5);
    expect(EYE_HEIGHT).toBeLessThan(1.75);
    expect(blockedEh1(FIRE.x, FIRE.z)).toBe(true);
    expect(blockedEh1(FIRE_SPAWN.x, FIRE_SPAWN.z)).toBe(false);
    expect(hallAt(FIRE_SPAWN.x, FIRE_SPAWN.z)).toBe("fire");
    expect(hallAt(TREE_SPAWN.x, TREE_SPAWN.z)).toBe("tree");
    expect(blockedEh1(TREE_SPAWN.x, TREE_SPAWN.z)).toBe(false);

    const waypoints = [
      [2.4, 4.4],
      [4.8, 2.6],
      [6.4, 0.45],
      [9.4, 0],
      [13.1, 0.35],
      [TREE_SPAWN.x, TREE_SPAWN.z],
    ];
    let body = spawnFor("fire");
    for (const [tx, tz] of waypoints) {
      for (let step = 0; step < 240; step += 1) {
        const dx = tx - body.x;
        const dz = tz - body.z;
        if (dx * dx + dz * dz < 0.08) break;
        const aim = yawToward(body.x, body.z, tx, tz);
        let diff = aim - body.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        body = stepEh1(body, { forward: 1, strafe: 0 }, 0.05, diff * 0.45, 0);
      }
    }
    expect(body.hall).toBe("tree");
    expect(body.x).toBeGreaterThan(TREE_ROOM.x0);
    expect(blockedEh1(body.x, body.z)).toBe(false);
  });

  it("keeps EH1 as the exhibition walk and leaves EH2 on its own route", () => {
    const app = source("client/src/App.tsx");
    const page = source("client/src/pages/Eh1Walk.tsx");
    const scene = source("client/src/walk/eh1Scene.ts");
    const tabs = source("client/src/components/BottomTabBar.tsx");
    expect(app).toContain('path={"/portal"} component={Eh1Walk}');
    expect(app).toContain('path={"/portal/eh2"} component={ManusExhibition}');
    expect(page).toContain("Download Explore Decide");
    expect(page).not.toContain("EPISODE_ONE");
    expect(page).not.toContain("Fractal Connector");
    expect(page).not.toContain("QuestDoorLinks");
    expect(page).not.toContain("ICardsGallery");
    expect(page).not.toContain("PlanetOpening");
    expect(scene).toContain("MeshStandardMaterial");
    expect(scene).toContain("EYE_HEIGHT");
    expect(scene).not.toContain("VideoTexture");
    expect(scene).not.toMatch(/\.mp4|image13|image17|image11/);
    expect(tabs).toContain('tab.labelKey !== "tab.board"');
    expect(tabs).toContain('labelKey: "tab.eh2"');
    expect(tabs).toContain('{ path: "/eh3", labelKey: "tab.eh3", icon: Library }');
    expect(tabs).not.toContain("explore/prologue");
    expect(app).toContain('<BottomTabBar />');
    expect(source("client/src/i18n/en.ts")).toContain('"tab.exhibition": "EH1"');
  });
});
