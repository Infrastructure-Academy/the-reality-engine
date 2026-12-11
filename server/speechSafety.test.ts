import { describe, expect, it } from "vitest";
import { isEnglishVoice, safeSpeechText } from "@/lib/speechSafety";
import { PROLOGUE_SCENES } from "@shared/prologueScenes";

describe("central speech safety", () => {
  it("keeps authored English prose", () => {
    expect(safeSpeechText("Timber Frame. Interlocking wooden beams form a structural skeleton.")).toContain("Timber Frame");
  });

  it("rejects SSML, source metadata, URLs, and locale tags", () => {
    expect(safeSpeechText('<speak><prosody lang="en-GB">Timber Frame</prosody></speak>')).toBeNull();
    expect(safeSpeechText("xmlns equals http://www.w3.org/2001/10/synthesis")).toBeNull();
    expect(safeSpeechText("Open https://example.com for the source")).toBeNull();
    expect(safeSpeechText("Internal implementation note: JSON metadata en-GB")).toBeNull();
  });

  it("accepts only English voices at the browser boundary", () => {
    expect(isEnglishVoice({ lang: "en-GB" })).toBe(true);
    expect(isEnglishVoice({ lang: "nl-NL" })).toBe(false);
    expect(isEnglishVoice(null)).toBe(false);
  });

  it("keeps all six Prologue lines as clean authored English", () => {
    expect(PROLOGUE_SCENES).toHaveLength(6);
    for (const scene of PROLOGUE_SCENES) {
      expect(safeSpeechText(scene.davidLine)).toBe(scene.davidLine);
      expect(scene.davidLine).not.toMatch(/xmlns|prosody|<\/|lang\s*=/i);
    }
  });
});
