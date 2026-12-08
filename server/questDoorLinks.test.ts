import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { QUEST_DONATE_URL, QUEST_FREE_PLAY_LINE } from "../shared/questDoorLinks";

const source = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

const TWELVE_HALLS =
  "The twelve halls open. The Fractal Connector is the epilogue. The planet remains the zero.";

const CHROME = [
  "shared/questDoorLinks.ts",
  "client/src/components/QuestDoorLinks.tsx",
  "client/src/components/PortalWalkFirst.tsx",
  "client/src/pages/HallWalk.tsx",
  "client/src/pages/ExplorerRelay.tsx",
  "client/src/pages/ExhibitionPortal.tsx",
];

describe("quest door free play and donate", () => {
  it("keeps donate on the published page, labels the top line Download Explore Decide, and does not open enrolment or a charge", () => {
    expect(QUEST_DONATE_URL).toBe("https://infrastructure-academy.com/donate.html");
    expect(QUEST_FREE_PLAY_LINE).toBe("Download Explore Decide");
    const door = [
      source("shared/questDoorLinks.ts"),
      source("client/src/components/QuestDoorLinks.tsx"),
    ].join("\n");
    expect(door).toContain("QUEST_DONATE_URL");
    expect(door).toContain("QUEST_FREE_PLAY_LINE");
    expect(door).toContain("Download Explore Decide");
    expect(door).toContain("Donate");
    const links = source("client/src/components/QuestDoorLinks.tsx");
    expect(links.indexOf("QUEST_FREE_PLAY_LINE")).toBeGreaterThan(-1);
    expect(links.indexOf("QUEST_FREE_PLAY_LINE")).toBeLessThan(links.indexOf("Donate"));
    expect(links.match(/<a\b/g)).toHaveLength(1);
    expect(links).toContain("href={QUEST_DONATE_URL}");
    expect(links).not.toContain("href={QUEST_PAY_TO_PLAY_URL}");
    expect(door).not.toMatch(/sign[\s-]?in/i);
    expect(door).not.toMatch(/\/login/i);
    expect(door).not.toMatch(/buy\.stripe\.com/i);
    expect(door).not.toMatch(/checkout\.stripe\.com/i);
    expect(door).not.toMatch(/payment[_-]?link/i);
    expect(door).not.toMatch(/1950/);
    expect(door).not.toMatch(/sk_(live|test)_/);
    expect(door).not.toMatch(/pk_(live|test)_/);
    expect(door).not.toMatch(/manus\.space/i);
    expect(source("client/src/components/QuestDoorLinks.tsx")).toContain("EXHIBITION_PLATE_TYPE");
    expect(source("client/src/components/QuestDoorLinks.tsx")).not.toContain("portal-move-control");
    expect(source("client/src/components/QuestDoorLinks.tsx")).not.toMatch(/text-(xs|sm|\[10px\])/);
    expect(source("client/src/components/ExplorerVideo.tsx")).toContain('fontSize: "20pt"');
    for (const file of CHROME) {
      const text = source(file);
      expect(text).not.toMatch(/pay to play/i);
      expect(text).not.toContain("stripe-live-payment");
    }
  });

  it("shows the free-play line above donate on the portal door, the walk, and the halls, and leaves play free", () => {
    const portal = source("client/src/pages/ExhibitionPortal.tsx");
    const walkFirst = source("client/src/components/PortalWalkFirst.tsx");
    const walk = source("client/src/pages/HallWalk.tsx");
    const hall = source("client/src/pages/ExplorerRelay.tsx");
    expect(portal).toContain(TWELVE_HALLS);
    expect(portal).toContain("<PortalWalkFirst");
    expect(walkFirst).toContain('<QuestDoorLinks testId="portal-door-links" />');
    expect(walk).toContain('<QuestDoorLinks testId="hall-walk-door-links" />');
    expect(hall).toContain('<QuestDoorLinks testId="hall-door-links" />');
    expect(walkFirst).toContain('data-testid="portal-enter-halls"');
    expect(walkFirst).toContain("href={WALK_PATH}");
    expect(walkFirst).toContain("Enter the twelve halls");
    expect(source("client/src/components/QuestDoorLinks.tsx")).not.toContain("hidden");
    expect(source("client/src/components/QuestDoorLinks.tsx")).not.toContain("sr-only");
  });
});
