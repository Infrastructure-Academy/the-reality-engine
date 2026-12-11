import { ArrowLeft, ExternalLink, Play, Radio, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

const clips = [
  {
    id: "DCD02B28",
    title: "Invitation / Hyper-learning Hook",
    file: "gemini_generated_video_DCD02B28.MP4",
    src: "/manus-storage/public/gemini_generated_video_DCD02B28_cebb512f.MP4",
    role: "Opening invitation · route primer",
    note: "English narration, bicycle/derailleur, 12-relay, mission-control, schematic and network-rider sequence.",
    tag: "AUTHORED VISION",
  },
  {
    id: "B3359187",
    title: "Systems-stack Atmosphere",
    file: "gemini_generated_video_B3359187.MP4",
    src: "/manus-storage/public/gemini_generated_video_B3359187_bd4015ad.MP4",
    role: "Atmosphere bed · systems context",
    note: "Counterforce, DAVID Reality Engine, DPM, operational coupling and Infrastructure Ghost Odyssey training layer.",
    tag: "AUTHORED VISION",
  },
  {
    id: "KnnJ6",
    title: "Orbital Formation",
    file: "KnnJ6.MP4",
    src: "/manus-storage/public/KnnJ6_c0b0226d.MP4",
    role: "Orbit / planetary systems cut",
    note: "Space and aircraft formations over Earth. Retained as supplied, including its generative artefacts.",
    tag: "SKUNKWORKS",
  },
  {
    id: "qxMuc",
    title: "Cockpit Threshold",
    file: "qxMuc.MP4",
    src: "/manus-storage/public/qxMuc_0eee3c40.MP4",
    role: "Arrival-to-operation transition",
    note: "Spacecraft cockpit sequence for the first-person operational threshold.",
    tag: "SKUNKWORKS",
  },
  {
    id: "6fb46f90",
    title: "Networked Cockpit",
    file: "6fb46f90-a5a5-48a8-a1b7-78dc1a14c098.MP4",
    src: "/manus-storage/public/6fb46f90-a5a5-48a8-a1b7-78dc1a14c098_5b86dd89.MP4",
    role: "DPM / network interface cut",
    note: "Networked cockpit instrumentation and connected operational view.",
    tag: "SKUNKWORKS",
  },
  {
    id: "BlN6C",
    title: "Surplus Flow Dynamics",
    file: "BlN6C.MP4",
    src: "/manus-storage/public/BlN6C_284c6916.MP4",
    role: "Control-room systems cut",
    note: "Surplus flow dynamics map and mission-control visual language.",
    tag: "SKUNKWORKS",
  },
  {
    id: "50707",
    title: "Golden Avatar / Earth",
    file: "50707b7a-0c3f-47c1-8553-bb1e282c0d91.MP4",
    src: "/manus-storage/public/50707b7a-0c3f-47c1-8553-bb1e282c0d91_33ffa458.MP4",
    role: "David identity / closing emblem",
    note: "Golden avatar and geometric iAAi symbol above Earth; preserves the human–AI coupling signature.",
    tag: "SKUNKWORKS",
  },
] as const;

export default function EH3CollateralReel() {
  return (
    <main className="min-h-screen bg-[#02050b] text-[#f4eedc]">
      <header className="sticky top-0 z-20 border-b border-[#d6b45e]/20 bg-[#02050b]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/eh3" className="rounded-full border border-white/15 p-2 text-[#f1d579] transition hover:border-[#f1d579]" aria-label="Back to EH3">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[.3em] text-[#e1c76d]">AN INFRASTRUCTURE ODYSSEY · EH3</p>
              <h1 className="truncate font-serif text-xl text-[#fff7df] sm:text-3xl">Skunkworks Collateral Reel</h1>
            </div>
          </div>
          <span className="hidden shrink-0 items-center gap-2 rounded-full border border-[#e1c76d]/40 bg-[#e1c76d]/10 px-3 py-2 font-mono text-[9px] uppercase tracking-widest text-[#f1d579] sm:flex"><Radio className="h-3 w-3" /> Living experiment</span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-8 sm:pt-14">
        <div className="max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-[.3em] text-[#d6b45e]">THE WORKING RECORD · NOT A POLISHED STOCK LIBRARY</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight text-[#fff7df] sm:text-6xl">Use the artefacts.</h2>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#b6c1c6] sm:text-base">These clips are preserved as supplied. Generative seams, AI fingerprints and rough edges are part of the authentic iAAi skunkworks record: fast, safe, progressive prototyping before fit is found. No clip has been falsely presented as final film.</p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-[#d6b45e]/25 bg-[#07101a]/75 p-4 text-xs text-[#c9d2d5]">
          <ShieldCheck className="h-4 w-4 text-[#e1c76d]" />
          <span>7 reviewed clips · source filenames retained · public project media storage · future cuts remain editable from the original masters</span>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {clips.map((clip, index) => (
            <article key={clip.id} className="overflow-hidden rounded-2xl border border-white/10 bg-[#07101a] shadow-2xl shadow-black/30 transition hover:border-[#e1c76d]/50">
              <div className="relative bg-black">
                <video className="aspect-video w-full object-cover" src={clip.src} controls playsInline preload="metadata" aria-label={clip.title} />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-black/40 bg-black/70 px-2 py-1 font-mono text-[9px] uppercase tracking-widest text-[#f1d579]"><Play className="h-3 w-3" /> {String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[.2em] text-[#d6b45e]">{clip.tag}</p>
                    <h3 className="mt-1 font-serif text-xl text-[#fff7df]">{clip.title}</h3>
                  </div>
                  <a href={clip.src} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 p-2 text-[#c9d2d5] hover:border-[#f1d579] hover:text-[#f1d579]" aria-label={`Open ${clip.title} media file`}><ExternalLink className="h-4 w-4" /></a>
                </div>
                <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-[#c9d2d5]">{clip.role}</p>
                <p className="mt-2 text-sm leading-6 text-[#8e9ca3]">{clip.note}</p>
                <p className="mt-4 truncate border-t border-white/10 pt-3 font-mono text-[9px] text-[#6f7d84]">SOURCE · {clip.file}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
