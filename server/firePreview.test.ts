import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  FIRE_PREVIEW_PORTRAIT_URL,
  FIRE_PREVIEW_WIDE_URL,
  firePreviewPoster,
  firePreviewUrl,
} from "@/lib/firePreview";
import { FIRE_STORY_AUDIO_URL } from "@/lib/storyAudio";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const file = (path: string) => new URL(`../${path}`, import.meta.url);

describe("fire preview videos", () => {
  it("chooses the phone cut for a tall viewport and the wide cut otherwise", () => {
    expect(firePreviewUrl(true)).toBe("/manus-storage/public/fire-preview-9x16_4236fca9.mp4");
    expect(firePreviewUrl(false)).toBe("/manus-storage/public/fire-preview-16x9_f48c565f.mp4");
    expect(firePreviewPoster(true)).toBe("/video/fire-preview-9x16.jpg");
    expect(firePreviewPoster(false)).toBe("/video/fire-preview-16x9.jpg");
    expect(FIRE_PREVIEW_PORTRAIT_URL).toBe("/manus-storage/public/fire-preview-9x16_4236fca9.mp4");
    expect(FIRE_PREVIEW_WIDE_URL).toBe("/manus-storage/public/fire-preview-16x9_f48c565f.mp4");
  });

  it("keeps both cuts in persistent storage and leaves the Fire story mp3 in place", () => {
    const story = file("client/public/audio/relay-1-fire-en.mp3");
    const publishedStory = file("docs/audio/relay-1-fire-en.mp3");
    expect(existsSync(story)).toBe(true);
    expect(existsSync(publishedStory)).toBe(true);
    expect(statSync(story).size).toBeGreaterThan(10_000);
    expect(FIRE_STORY_AUDIO_URL).toBe("/audio/fire-cards/volume-1-briefing.mp3");
    expect(FIRE_STORY_AUDIO_URL).not.toBe("/audio/relay-1-fire-en.mp3");
  });

  it("offers one user-controlled player on the Fire relay and does not autoplay", () => {
    const player = source("client/src/components/FirePreviewPlayer.tsx");
    expect(player).toContain("controls");
    expect(player).toContain("playsInline");
    expect(player).toContain('data-testid="fire-preview-video"');
    expect(player).not.toMatch(/autoPlay|autoplay/);
    expect(player).not.toContain(".play(");

    const relay = source("client/src/pages/ExplorerRelay.tsx");
    expect(relay).toContain("const fireDoor = relayValid && relayNum === 1;");
    expect(relay).toContain("<FirePit");
    expect(relay).not.toContain("FirePreviewPlayer");
    expect(relay).toContain("StoryPlayBar");

    const bar = source("client/src/components/StoryPlayBar.tsx");
    expect(bar).not.toMatch(/autoPlay|autoplay/);
    expect(bar).toContain('data-testid="story-play"');

    const home = source("client/src/components/GameModeGates.tsx");
    expect(home).not.toContain("fire-preview");
    const spinner = source("client/src/pages/RelaySpinner.tsx");
    expect(spinner).not.toContain("FirePreviewPlayer");
  });
});
