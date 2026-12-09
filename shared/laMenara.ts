/**
 * La Menara — The Remarkable Relays, as received 28 March 2026.
 * 254 letter pages. This is the manuscript the exhibition calls on.
 * Titles and page numbers are the printed contents. They are not recut.
 * Shorter Academy files already live elsewhere. They are earlier cuts.
 */

/** Public Academy file. The exhibit calls on this URL. */
export const LA_MENARA_PUBLIC_SRC =
  "https://infrastructure-academy.com/site-media/assets/La_Menara_The_Remarkable_Relays_Complete_Compendium_28_March_2026.pdf";

/** Same-origin copy of that exact file. Not a different cut. */
export const LA_MENARA_SRC = "/manus-storage/public/la-menara-28-march-2026_25c90401.pdf";
export const LA_MENARA_SAME_ORIGIN_NOTE = "Same-origin copy of this manuscript.";
export const LA_MENARA_SHA256 = "efcd63a46cb0bffa5eafe669d6a2e2f3fa5f868878b3b05baae1e31003f39d6a";
export const LA_MENARA_BYTES = 18337766;
export const LA_MENARA_PAGES = 254;

/** Cover, as printed. */
export const LA_MENARA_TITLE =
  "La Menara — The Remarkable Relays, The Complete Compendium, Episode 1: Calories to Consciousness, From Planetary Engine to The Torus.";

export const LA_MENARA_PROLOGUE = {
  title: "Prologue: The Planetary Engine",
  page: 5,
} as const;

export type ManuscriptRelay = {
  id: string;
  mark: string;
  name: string;
  sunTzu: string;
  page: number;
};

/** Contents, pages 8–9, held as printed. */
export const LA_MENARA_RELAYS: readonly ManuscriptRelay[] = [
  { id: "fire", mark: "R01", name: "The Remarkable Fire", sunTzu: "Sun Tzu Ch1 · The Spark That Lit Civilisation", page: 10 },
  { id: "tree", mark: "R02", name: "The Remarkable Tree", sunTzu: "Sun Tzu Ch2 · The Living Machine", page: 29 },
  { id: "river", mark: "R03", name: "The Remarkable River", sunTzu: "Sun Tzu Ch3 · The First Highway", page: 45 },
  { id: "horse", mark: "R04", name: "The Remarkable Horse", sunTzu: "Sun Tzu Ch4 · The Steering Revolution", page: 65 },
  { id: "roads", mark: "R05", name: "The Remarkable Roads", sunTzu: "Sun Tzu Ch5 · The Path That Connected Everything", page: 88 },
  { id: "ships", mark: "R06", name: "The Remarkable Ships", sunTzu: "Sun Tzu Ch6 · The Vessel That Made the World One", page: 109 },
  { id: "loom", mark: "R07", name: "The Remarkable Loom", sunTzu: "Sun Tzu Ch7 · The Machine That Wove Civilisation", page: 131 },
  { id: "rail", mark: "R08", name: "The Remarkable Rail", sunTzu: "Sun Tzu Ch8 · The Iron Horse That Standardised Time", page: 153 },
  { id: "engine", mark: "R09", name: "The Remarkable Engine", sunTzu: "Sun Tzu Ch9 · The Machine That Multiplied Muscle", page: 172 },
  { id: "aaa-triad", mark: "R10", name: "The Remarkable AAA Triad", sunTzu: "Sun Tzu Ch10 · Automobiles, Aviation, Airwaves", page: 191 },
  { id: "orbit", mark: "R11", name: "The Remarkable Orbit", sunTzu: "Sun Tzu Ch11 · Satellites, Space Stations, Planetary Infrastructure", page: 210 },
  { id: "human-nodes", mark: "R12", name: "The Remarkable Human Nodes", sunTzu: "Sun Tzu Ch12 · Robots, AI, Biosynthetics, Quantum", page: 225 },
];

/** Closing chapter of the manuscript. Not an extra exhibition hall. */
export const LA_MENARA_TORUS = {
  mark: "R13",
  name: "The Remarkable Torus",
  sunTzu: "Sun Tzu Ch13 · The Infinite Loop",
  page: 240,
} as const;

export function laMenaraPageHref(page: number): string {
  return `${LA_MENARA_PUBLIC_SRC}#page=${page}`;
}

/**
 * Already live on the Academy host. Earlier cuts.
 * Not the 254-page manuscript, and not substitutes for it.
 */
export const EARLIER_CUTS = [
  {
    id: "library-v19",
    label: "Library Volume 1, The Perspective, labelled v19 — 28 March 2026",
    note: "Earlier cut. Not this manuscript.",
    href: "https://infrastructure-academy.com/site-media/vendor/QttOOWwlAatbCHqc.pdf",
  },
  {
    id: "timeline-27-march",
    label: "Timeline download, Complete Compendium, created 27 March 2026",
    note: "Earlier cut. Not this manuscript.",
    href: "https://d2xsxph8kpxj0f.cloudfront.net/310419663030220481/kUQZAex2uPvgKcHnt7bmh3/La_Menara_Complete_Compendium_59a44ee7.pdf",
  },
  {
    id: "cultural-entries",
    label: "Per-relay cultural-significance entries",
    note: "Earlier cut. Not this manuscript.",
    href: "https://infrastructure-academy.com/pages/la-menara.html",
  },
] as const;
