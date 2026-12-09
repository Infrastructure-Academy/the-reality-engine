import { useEffect, useMemo, useState } from "react";

const relays = [
  ["01", "Fire"], ["02", "Tree"], ["03", "River"], ["04", "Horse"],
  ["05", "Roads"], ["06", "Ships"], ["07", "Loom"], ["08", "Rail"],
  ["09", "Engine"], ["10", "AAA Triad"], ["11", "Orbit"], ["12", "Human Nodes"],
] as const;

const STORAGE_KEY = "eh3-standalone-progress-v01";

type Progress = { selectedRelay: string | null; completedRelays: string[]; lastVisitedAt: string | null };

const initialProgress: Progress = { selectedRelay: null, completedRelays: [], lastVisitedAt: null };

export default function EH3Standalone() {
  const [progress, setProgress] = useState<Progress>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? { ...initialProgress, ...JSON.parse(saved) } : initialProgress;
    } catch {
      return initialProgress;
    }
  });
  const selected = useMemo(() => relays.find(([id]) => id === progress.selectedRelay), [progress.selectedRelay]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  const selectRelay = (id: string) => {
    setProgress((current) => ({ ...current, selectedRelay: id, lastVisitedAt: new Date().toISOString() }));
  };

  const markComplete = () => {
    if (!progress.selectedRelay) return;
    setProgress((current) => ({
      ...current,
      completedRelays: current.completedRelays.includes(current.selectedRelay!)
        ? current.completedRelays
        : [...current.completedRelays, current.selectedRelay!],
      lastVisitedAt: new Date().toISOString(),
    }));
  };

  return (
    <main className="min-h-screen bg-[#05080d] text-[#f4eedc] selection:bg-amber-300 selection:text-slate-950">
      <header className="border-b border-amber-100/10 px-5 py-4 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-amber-300/70">EH3 / standalone Guided Learning Platform</p>
            <h1 className="mt-1 font-serif text-2xl tracking-wide md:text-4xl">An Infrastructure Odyssey</h1>
          </div>
          <div className="text-right font-mono text-[10px] uppercase tracking-widest text-slate-400">
            <div>Earthbound Foundations</div>
            <div>{progress.completedRelays.length} / 12 relays returned</div>
          </div>
        </div>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-85px)] max-w-7xl gap-6 px-5 py-6 md:grid-cols-[1fr_340px] md:px-10">
        <div className="relative overflow-hidden rounded-[2rem] border border-amber-200/20 bg-[radial-gradient(circle_at_50%_44%,rgba(194,145,42,.18),transparent_30%),linear-gradient(145deg,#101a24,#05080d_65%)] p-5 md:p-10">
          <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:48px_48px]" />
          <div className="relative flex h-full min-h-[620px] flex-col items-center justify-center">
            <div className="mb-10 text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-200/70">Selection court / host-zero</p>
              <p className="mt-2 max-w-md text-sm text-slate-300">Arrive at the host. Choose a labelled relay doorway. The app remembers where you return.</p>
            </div>
            <div className="relative grid aspect-square w-[min(74vw,520px)] place-items-center rounded-full border border-amber-200/20 bg-black/20 shadow-[0_0_100px_rgba(216,164,55,.12)]">
              <div className="absolute inset-[15%] rounded-full border border-amber-300/40" />
              <div className="z-10 grid h-36 w-36 place-items-center rounded-full border border-amber-200/60 bg-amber-200/10 text-center shadow-[0_0_50px_rgba(225,173,62,.22)]">
                <div><div className="font-serif text-xl text-amber-100">PLANETARY</div><div className="font-mono text-[10px] tracking-[0.25em] text-amber-300">ENGINE / ZERO</div></div>
              </div>
              {relays.map(([id, name], index) => {
                const angle = (index / relays.length) * Math.PI * 2 - Math.PI / 2;
                const style = { left: `${50 + Math.cos(angle) * 41}%`, top: `${50 + Math.sin(angle) * 41}%` };
                const isSelected = progress.selectedRelay === id;
                const isComplete = progress.completedRelays.includes(id);
                return (
                  <button key={id} type="button" onClick={() => selectRelay(id)} style={style} className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2 py-2 text-center transition focus:outline-none focus:ring-2 focus:ring-amber-300 ${isSelected ? "scale-110 border-amber-200 bg-amber-200 text-slate-950" : "border-amber-100/30 bg-slate-950/80 text-amber-100 hover:border-amber-200/80"}`} aria-label={`Select Relay ${id} ${name}`}>
                    <span className="block font-mono text-[9px] font-bold">P{id}</span><span className="block max-w-16 text-[9px] leading-tight">{name}</span>{isComplete && <span className="block text-[8px] text-emerald-300">RETURNED</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="flex flex-col rounded-[2rem] border border-slate-700/70 bg-slate-950/70 p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-300/70">Core selection</p>
          <h2 className="mt-3 font-serif text-3xl">{selected ? `Relay ${selected[0]}` : "Choose a doorway"}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">{selected ? `${selected[1]} is selected. The next app state will enter its room and reveal the five Web branches.` : "This is the product’s first action. No menu replaces the exhibition court."}</p>
          <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-900/70 p-4 font-mono text-[11px] text-slate-300">
            <div className="flex justify-between"><span>PORTAL</span><span>{selected ? `P${selected[0]}` : "—"}</span></div>
            <div className="mt-2 flex justify-between"><span>THRESHOLD</span><span>{selected ? `TH-P${selected[0]}` : "—"}</span></div>
            <div className="mt-2 flex justify-between"><span>RETURN STATE</span><span>{progress.lastVisitedAt ? "SAVED" : "NEW"}</span></div>
          </div>
          <div className="mt-auto pt-8">
            <button type="button" onClick={markComplete} disabled={!selected} className="w-full rounded-full border border-amber-200/50 bg-amber-200 px-5 py-3 font-mono text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-30">Return from relay</button>
            <p className="mt-4 text-center text-[11px] leading-5 text-slate-500">Progress is saved on this device so a returning player resumes at the selected relay.</p>
          </div>
        </aside>
      </section>
    </main>
  );
}
