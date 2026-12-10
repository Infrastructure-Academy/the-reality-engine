import { describe, expect, it } from "vitest";
import { isEnglishVoice, safeSpeechText } from "@/lib/speechSafety";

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
});
