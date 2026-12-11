/**
 * DAVID Voice Narration — Web Speech API text-to-speech
 * Provides a narrator voice for key discovery moments.
 * Separate toggle from sound effects (voice vs SFX).
 * Persisted to localStorage.
 * Yields while the relay storyteller is speaking, so a discovery bark cannot cut the story.
 */

import { storytellerOwnsSpeech } from "@/lib/storyteller";
import { isEnglishVoice, safeSpeechText } from "@/lib/speechSafety";

// ─── Global Voice State ───
const VOICE_KEY = "tre_voice_enabled";
const VOICE_PROFILE_KEY = "tre_david_voice_profile";

export type DavidVoiceProfileId = "technical" | "guide" | "reflective" | "experimental" | "accessibility";

export type DavidVoiceProfile = {
  id: DavidVoiceProfileId;
  label: string;
  purpose: string;
  rate: number;
  pitch: number;
};

export const DAVID_VOICE_PROFILES: readonly DavidVoiceProfile[] = [
  { id: "technical", label: "David 1 · Technical", purpose: "Measured civil-engineering briefing", rate: 0.88, pitch: 0.98 },
  { id: "guide", label: "David 2 · Guide", purpose: "Warm route and orientation", rate: 0.98, pitch: 1.05 },
  { id: "reflective", label: "David 3 · Reflective", purpose: "Slower historical explanation", rate: 0.84, pitch: 1.08 },
  { id: "experimental", label: "David 4 · Experimental", purpose: "Fast beta test voice", rate: 1.08, pitch: 1.0 },
  { id: "accessibility", label: "David 5 · Accessibility", purpose: "Clear, slower playback", rate: 0.76, pitch: 1.1 },
];

let _voiceEnabled: boolean | null = null;

function isVoiceEnabled(): boolean {
  if (_voiceEnabled === null) {
    if (typeof localStorage !== "undefined") {
      // Default to OFF — user opts in
      _voiceEnabled = localStorage.getItem(VOICE_KEY) === "true";
    } else {
      _voiceEnabled = false;
    }
  }
  return _voiceEnabled;
}

export function getVoiceEnabled(): boolean {
  return isVoiceEnabled();
}

function readVoiceProfile(): DavidVoiceProfileId {
  if (typeof localStorage === "undefined") return "technical";
  const stored = localStorage.getItem(VOICE_PROFILE_KEY) as DavidVoiceProfileId | null;
  return DAVID_VOICE_PROFILES.some((profile) => profile.id === stored) ? stored! : "technical";
}

export function getVoiceProfile(): DavidVoiceProfileId {
  return readVoiceProfile();
}

export function getVoiceProfileDefinition(id = readVoiceProfile()): DavidVoiceProfile {
  return DAVID_VOICE_PROFILES.find((profile) => profile.id === id) ?? DAVID_VOICE_PROFILES[0];
}

export function setVoiceProfile(profile: DavidVoiceProfileId) {
  const next = DAVID_VOICE_PROFILES.some((item) => item.id === profile) ? profile : "technical";
  if (typeof localStorage !== "undefined") localStorage.setItem(VOICE_PROFILE_KEY, next);
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("tre-voice-profile-change", { detail: next }));
}

export function setVoiceEnabled(enabled: boolean) {
  _voiceEnabled = enabled;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(VOICE_KEY, enabled ? "true" : "false");
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("tre-voice-change", { detail: enabled }));
  }
}

export function toggleVoiceEnabled(): boolean {
  const next = !isVoiceEnabled();
  setVoiceEnabled(next);
  return next;
}

// ─── Speech Synthesis ───

let _preferredVoice: SpeechSynthesisVoice | null = null;
let _voicesLoaded = false;

/**
 * Find the best DAVID-like voice:
 * Prefer a warm, natural British English narrator voice. Avoid the very low
 * pitch/system fallback combination that can sound synthetic on iOS.
 * Falls back to any English voice, then default.
 */
function findBestVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;

  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  // Priority list of voice name patterns (deep, authoritative, male)
  const preferred = [
    // Apple/iOS and macOS voices
    /daniel/i,
    /oliver/i,
    /alex/i,
    // Google voices (Chrome)
    /google uk english male/i,
    /google us english/i,
    // Microsoft voices (Edge)
    /microsoft ryan/i,
    /microsoft guy/i,
    /microsoft mark/i,
    /microsoft david/i,
    // Generic English male
    /english.*male/i,
    /male.*english/i,
  ];

  for (const pattern of preferred) {
    const match = voices.find(v => pattern.test(v.name));
    if (match) return match;
  }

  // Fallback: any en-GB or en-US voice
  const enGB = voices.find(v => v.lang.startsWith("en-GB"));
  if (enGB) return enGB;

  const enUS = voices.find(v => v.lang.startsWith("en-US"));
  if (enUS) return enUS;

  // Last resort: any English voice. Never a German or other language voice.
  const anyEn = voices.find(v => v.lang.toLowerCase().startsWith("en"));
  if (anyEn) return anyEn;

  return null;
}

function getVoice(): SpeechSynthesisVoice | null {
  if (_preferredVoice) return _preferredVoice;
  _preferredVoice = findBestVoice();
  return _preferredVoice;
}

// Listen for voices to load (some browsers load async)
if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => {
    _preferredVoice = null; // Reset to re-evaluate
    _voicesLoaded = true;
  };
}

/**
 * Speak text as DAVID narrator.
 * Automatically skips if voice is disabled or speech synthesis unavailable.
 */
export function davidSpeak(text: string, options?: {
  rate?: number;
  pitch?: number;
  volume?: number;
  onEnd?: () => void;
}) {
  const safeText = safeSpeechText(text);
  if (!safeText) return;
  if (!isVoiceEnabled()) return;
  if (storytellerOwnsSpeech()) return;
  if (typeof window === "undefined" || !window.speechSynthesis) return;

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const voices = window.speechSynthesis.getVoices();
  const voice = getVoice();
  const englishReady = voices.length === 0 || voices.some((item) => item.lang.toLowerCase().startsWith("en"));
  // iOS can return an empty list before its system voices finish loading.
  // In that state, let Safari use the requested English locale. Once voices
  // are available, reject the call unless the selected voice is English.
  if (!englishReady || (voices.length > 0 && !isEnglishVoice(voice))) return;

  const utterance = new SpeechSynthesisUtterance(safeText);
  if (voice && isEnglishVoice(voice)) utterance.voice = voice;

  const profile = getVoiceProfileDefinition();

  // Profiles are an explicit beta parameter of the same DAVID avatar. Keep
  // pitch away from the low synthetic range that can sound robotic on iPhone.
  utterance.rate = Math.max(options?.rate ?? profile.rate, 0.72);
  utterance.pitch = Math.max(options?.pitch ?? profile.pitch, 0.95);
  utterance.volume = options?.volume ?? 0.9;
  utterance.lang = "en-GB";

  if (options?.onEnd) {
    utterance.onend = options.onEnd;
  }

  window.speechSynthesis.speak(utterance);
}

/**
 * Stop any ongoing DAVID narration.
 */
export function davidStop() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
}

/**
 * Check if speech synthesis is available in this browser.
 */
export function isSpeechAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

// ─── Pre-built narration lines for discovery moments ───

export function narrateDiscovery(inventionName: string, relayName: string) {
  const lines = [
    `${inventionName}. A pivotal discovery in the ${relayName} relay.`,
    `You've uncovered ${inventionName}. The ${relayName} story deepens.`,
    `${inventionName} revealed. Another thread in the ${relayName} web.`,
    `Excellent. ${inventionName}. The infrastructure of ${relayName} grows clearer.`,
    `${inventionName}. Every discovery builds the pattern.`,
  ];
  const line = lines[Math.floor(Math.random() * lines.length)];
  davidSpeak(line);
}

export function narrateRelayIntro(relayName: string, era: string) {
  davidSpeak(
    `Welcome to Relay ${relayName}. Era: ${era}. Tap to discover the inventions that shaped this chapter of civilisation.`,
    { rate: 0.85 }
  );
}

export function narrateRelayComplete(relayName: string) {
  davidSpeak(
    `Outstanding. Relay ${relayName} is complete. Every invention discovered. The pattern grows stronger.`,
    { rate: 0.85 }
  );
}

/**
 * Unique DAVID narration for each relay summary card.
 * Each relay gets a bespoke spoken line reflecting its civilisational significance.
 * Called when the RelaySummaryCard appears between relay transitions.
 */
const RELAY_SUMMARY_NARRATIONS: Record<number, string[]> = {
  1: [
    "Fire. The eternal constant. Without this relay, none of the others exist. You've touched the foundation of all infrastructure.",
    "From the first controlled flame came warmth, cooking, and community. Fire is where the human story begins.",
  ],
  2: [
    "The Tree relay. Living foundations that gave us shelter, tools, and the first permanent structures. Roots run deep.",
    "Trees taught humanity to build upward. From timber frames to paper, the living foundation shaped civilisation.",
  ],
  3: [
    "Rivers. The cradles of continuity. Every great civilisation began beside water. Mesopotamia, the Indus, the Nile.",
    "Where rivers flow, cities grow. You've traced the waterways that connected the ancient world.",
  ],
  4: [
    "The Horse. Velocity of intent. Suddenly, distance collapsed. Empires could communicate, trade, and conquer.",
    "Before the horse, the world was walking pace. After it, the steppe nomads rewrote the map of power.",
  ],
  5: [
    "Roads. The arteries of intent. Rome didn't just build roads — it built the concept of connection as infrastructure.",
    "Every road is a promise that two places matter enough to link. The Romans understood this better than anyone.",
  ],
  6: [
    "Ships. The master weaver's reach. When sails caught wind, continents stopped being separate worlds.",
    "The age of sail connected every coastline on Earth. Trade, culture, and ideas flowed across oceans.",
  ],
  7: [
    "The Loom. The binary birth. Jacquard's punch cards didn't just weave fabric — they wove the logic of computing.",
    "From silk threads to silicon threads. The loom is where the digital age was born, centuries before anyone knew it.",
  ],
  8: [
    "Rail. Standardising the continental rhythm. For the first time, clocks had to agree. Time zones exist because of trains.",
    "Steel rails stitched nations together. The railway didn't just move goods — it synchronised civilisation.",
  ],
  9: [
    "The Engine. The internal revolution. Combustion gave every individual the power of a hundred horses.",
    "When the engine roared to life, it wasn't just mechanics — it was personal freedom, mechanised.",
  ],
  10: [
    "The Triple Convergence. Aviation, automobile, and assembly. Three technologies that compressed the twentieth century.",
    "Flight, the production line, and the motor car. Together they made the modern world inevitable.",
  ],
  11: [
    "Orbit. The programmable frontier. Satellites, the internet, GPS. The invisible infrastructure you use every second.",
    "From Sputnik to starlink. The orbital relay is the infrastructure you can't see but can't live without.",
  ],
  12: [
    "Human Nodes. The torus metaphor. You are the infrastructure now. Consciousness is the final relay.",
    "The twelfth relay is you. Every human node in the network carries the weight of twelve thousand years.",
  ],
};

export function narrateRelaySummary(relayNumber: number, inventionsFound: number, totalInventions: number) {
  const lines = RELAY_SUMMARY_NARRATIONS[relayNumber];
  if (!lines || lines.length === 0) return;
  const line = lines[Math.floor(Math.random() * lines.length)];
  
  // Add a performance comment if they found everything
  const suffix = inventionsFound >= totalInventions
    ? " Perfect discovery. Every invention accounted for."
    : inventionsFound > totalInventions * 0.7
    ? " Strong work. Most of the relay's secrets are yours."
    : "";
  
  davidSpeak(line + suffix, { rate: 0.85, pitch: 0.85 });
}

export function narrateBadgeEarned(badgeName: string) {
  davidSpeak(
    `Achievement unlocked. ${badgeName}. Your journey through the infrastructure odyssey is recognised.`,
    { rate: 0.85, pitch: 0.9 }
  );
}
