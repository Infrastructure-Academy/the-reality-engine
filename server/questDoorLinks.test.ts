import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { QUEST_DONATE_URL, QUEST_PAY_TO_PLAY_URL } from "../shared/questDoorLinks";

const source = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

const TWELVE_HALLS =
  "The twelve halls open. The Fractal Connector is the epilogue. The planet remains the zero.";

describe("quest door donate and pay to play", () => {
  it("uses the published donate page and the enrolment page, and does not invent a charge", () => {
    expect(QUEST_DONATE_URL).toBe("https://infrastructure-academy.com/donate.html");
    expect(QUEST_PAY_TO_PLAY_URL).toBe("https://infrastructure-academy.com/pages/stripe-live-payment.html");
    const door = [
      source("shared/questDoorLinks.ts"),
      source("client/src/components/QuestDoorLinks.tsx"),
    ].join("\n");
    expect(door).toContain("QUEST_DONATE_URL");
    expect(door).toContain("QUEST_PAY_TO_PLAY_URL");
    expect(door).toContain("Pay to play");
    expect(door).toContain("Donate");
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
  });

  it("shows the two links on the portal door, the walk, and the halls, and leaves play free", () => {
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
