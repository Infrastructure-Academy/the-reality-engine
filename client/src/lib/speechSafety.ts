/**
 * Central boundary for browser speech.
 * Only short, authored, human-readable prose may reach Web Speech.
 */

const INTERNAL_MARKERS = [
  /<\/?[a-z][^>]*>/i,          // XML/HTML/SSML
  /\b(?:xmlns|prosody|voice|speak|break|xml\s+version|voice\s+name)\b/i,
  /https?:\/\//i,
  /\b(?:json|typescript|javascript|tsx|jsx|html|css|source\s+code|implementation\s+note|locale|metadata|api\s+endpoint)\b/i,
  /[{}[\]<>]=?|=>|===|!==|&&|\|\||;\s*$/,
  /(?:^|\s)[a-z]{2,3}[-_][A-Z]{2,4}(?:\s|$)/, // locale tags such as en-GB
];

/** Return safe authored prose, or null when the input looks like internal text. */
export function safeSpeechText(value: unknown, maxLength = 900): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim();
  if (!text || text.length > maxLength) return null;
  if (INTERNAL_MARKERS.some((pattern) => pattern.test(text))) return null;
  // A spoken line should contain letters, not a serialized object or formula.
  const letters = (text.match(/[A-Za-zÀ-ÿ]/g) ?? []).length;
  if (letters < 3 || letters / Math.max(text.length, 1) < 0.35) return null;
  return text;
}

export function isEnglishVoice(voice: Pick<SpeechSynthesisVoice, "lang"> | null | undefined): boolean {
  return Boolean(voice?.lang && voice.lang.toLowerCase().startsWith("en"));
}
