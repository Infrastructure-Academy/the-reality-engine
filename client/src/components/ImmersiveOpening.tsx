import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Headphones, Volume2, VolumeX, Sparkles } from "lucide-react";
import { davidSpeak, getVoiceEnabled, isSpeechAvailable, setVoiceEnabled } from "@/hooks/useDavidVoice";

const PROGRESS_KEY = "tre_immersive_opening_step";
const ROLE_KEY = "tre_immersive_opening_role";

type Role = "builder" | "weaver" | "witness";

type Scene = {
  eyebrow: string;
  title: string;
  body: string;
  david: string;
  action?: string;
};

const roles: Array<{ id: Role; label: string; description: string; colour: string }> = [
  { id: "builder", label: "The Builder", description: "You look for what can be made to endure.", colour: "#f59e0b" },
  { id: "weaver", label: "The Weaver", description: "You look for the hidden connections between systems.", colour: "#22d3ee" },
  { id: "witness", label: "The Witness", description: "You look carefully before deciding what matters.", colour: "#c084fc" },
];

const scenes: Scene[] = [
  {
    eyebrow: "DAVID / CONNECTION ESTABLISHED",
    title: "You are not entering a menu.",
    body: "You are entering a living record of what humans built to survive, connect and become more than they were.",
    david: "My name is DAVID. I will not give you a lecture. I will give you a place to begin.",
    action: "Wake the first relay",
  },
  {
    eyebrow: "THE FIRST RELAY / FIRE",
    title: "Before the road, before the city, there was a controlled flame.",
    body: "Every later relay depends on this one. Your first task is simple: decide what you are looking for.",
    david: "Choose your stance. There is no correct answer. Your choice changes how I guide you.",
    action: "Choose your stance",
  },
  {
    eyebrow: "FIRE / FIRST SIGNAL",
    title: "A small light is holding the dark open.",
    body: "You have found the first signal. This is how the odyssey works: notice, choose, connect, remember.",
    david: "You have made your first discovery. I will keep the thread while you learn to weave it yourself.",
    action: "Enter the Fire relay",
  },
];

function readNumber(key: string) {
  if (typeof window === "undefined") return 0;
  const value = Number(window.localStorage.getItem(key));
  return Number.isFinite(value) ? value : 0;
}

export function ImmersiveOpening() {
  const [step, setStep] = useState(() => Math.min(readNumber(PROGRESS_KEY), 3));
  const [role, setRole] = useState<Role | null>(() => {
    if (typeof window === "undefined") return null;
    return (window.localStorage.getItem(ROLE_KEY) as Role | null) || null;
  });
  const [voiceOn, setVoiceOn] = useState(() => getVoiceEnabled());
  const [hasSpoken, setHasSpoken] = useState(false);

  const scene = scenes[Math.min(step, scenes.length - 1)];
  const selectedRole = useMemo(() => roles.find((item) => item.id === role), [role]);

  useEffect(() => {
    window.localStorage.setItem(PROGRESS_KEY, String(step));
    if (role) window.localStorage.setItem(ROLE_KEY, role);
  }, [role, step]);

  useEffect(() => {
    if (!hasSpoken && voiceOn) {
      davidSpeak(scene.david, { rate: 0.86, pitch: 0.85 });
      setHasSpoken(true);
    }
  }, [hasSpoken, voiceOn, scene.david]);

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    setVoiceEnabled(next);
    if (next) davidSpeak(scene.david, { rate: 0.86, pitch: 0.85 });
  };

  const advance = () => {
    setHasSpoken(false);
    if (step < 3) setStep(step + 1);
  };

  return (
    <section className="relative z-10 overflow-hidden border-y border-amber-300/15 bg-[#05070d]">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-amber-500/10 blur-[100px]" />
        <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
      </div>

      <div className="container relative grid min-h-[620px] max-w-6xl items-center gap-10 py-12 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
        <div>
          <div className="mb-8 flex items-center justify-between gap-4 text-[10px] font-mono uppercase tracking-[0.25em] text-amber-300/70">
            <span>AN INFRASTRUCTURE ODYSSEY / EPISODE 1</span>
            <button
              type="button"
              onClick={toggleVoice}
              disabled={!isSpeechAvailable()}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-300/25 px-3 py-2 tracking-[0.12em] text-amber-200 transition hover:border-amber-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-40"
              aria-label={voiceOn ? "Turn DAVID voice off" : "Turn DAVID voice on"}
            >
              {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              DAVID {voiceOn ? "VOICE ON" : "VOICE"}
            </button>
          </div>

          <p className="mb-4 text-xs font-heading uppercase tracking-[0.35em] text-cyan-300/70">{scene.eyebrow}</p>
          <h1 className="max-w-2xl font-heading text-4xl font-semibold leading-[1.05] tracking-wide text-amber-100 sm:text-6xl">
            {scene.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">{scene.body}</p>

          <div className="mt-8 rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.04] p-5 shadow-[0_0_40px_rgba(34,211,238,.08)]">
            <div className="mb-2 flex items-center gap-2 text-xs font-heading uppercase tracking-[0.2em] text-cyan-200">
              <Sparkles className="h-4 w-4" /> DAVID
            </div>
            <p className="text-base leading-relaxed text-cyan-50/90">“{scene.david}”</p>
          </div>

          {step === 1 && (
            <div className="mt-6 grid gap-3 sm:grid-cols-3" aria-label="Choose your stance">
              {roles.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setRole(item.id); setHasSpoken(false); setStep(2); }}
                  className={`min-h-24 rounded-xl border p-4 text-left transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${role === item.id ? "border-amber-200 bg-amber-200/10" : "border-white/10 bg-white/[0.03]"}`}
                >
                  <span className="block font-heading text-sm" style={{ color: item.colour }}>{item.label}</span>
                  <span className="mt-2 block text-xs leading-relaxed text-slate-400">{item.description}</span>
                </button>
              ))}
            </div>
          )}

          {step !== 1 && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {step < 3 ? (
                <button
                  type="button"
                  onClick={advance}
                  className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-amber-300/60 bg-amber-300/10 px-6 py-3 font-heading text-sm uppercase tracking-[0.18em] text-amber-100 shadow-[0_0_28px_rgba(245,158,11,.14)] transition hover:border-amber-200 hover:bg-amber-200/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  {scene.action} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </button>
              ) : (
                <Link href="/explore/1" className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-amber-300/60 bg-amber-300/10 px-6 py-3 font-heading text-sm uppercase tracking-[0.18em] text-amber-100 shadow-[0_0_28px_rgba(245,158,11,.14)] transition hover:border-amber-200 hover:bg-amber-200/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
                  Enter the Fire relay <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
              )}
              {selectedRole && <span className="text-xs text-slate-400">Stance recorded: <span className="text-amber-200">{selectedRole.label}</span></span>}
            </div>
          )}
        </div>

        <div className="relative min-h-[390px] rounded-[2rem] border border-amber-200/20 bg-black/30 p-5 shadow-[0_0_80px_rgba(245,158,11,.08)]">
          <div className="absolute inset-5 rounded-[1.5rem] border border-dashed border-amber-200/20" />
          <div className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/10 blur-2xl" />
          <div className="absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-amber-200/60 bg-gradient-to-br from-amber-200/80 via-amber-500/40 to-transparent shadow-[0_0_45px_rgba(245,158,11,.4)]">
            <span className="text-5xl" aria-hidden="true">🔥</span>
          </div>
          <div className="absolute left-9 top-9 text-[9px] font-mono uppercase tracking-[0.25em] text-amber-200/60">RELAY 01 / SIGNAL</div>
          <div className="absolute bottom-9 left-9 right-9 flex items-end justify-between gap-5 text-xs font-mono text-slate-400">
            <span>DISCOVERY STATE<br /><strong className="text-amber-200">{step >= 3 ? "FOUND" : "WAITING"}</strong></span>
            <span className="text-right">XP THREAD<br /><strong className="text-cyan-200">{step >= 3 ? "+10,000" : "—"}</strong></span>
          </div>
          <div className="absolute bottom-9 right-9 hidden text-[9px] font-mono uppercase tracking-[0.2em] text-amber-200/50 sm:block">{step + 1} / 4 MOVES</div>
        </div>
      </div>

      <div className="container relative max-w-6xl pb-8 text-xs text-slate-500">
        <div className="flex items-center gap-2" aria-label={`Opening progress ${step + 1} of 4`}>
          {[0, 1, 2, 3].map((item) => <span key={item} className={`h-1.5 flex-1 rounded-full transition-colors ${item <= step ? "bg-amber-300" : "bg-white/10"}`} />)}
        </div>
        <p className="mt-3 flex items-center gap-2"><Headphones className="h-3.5 w-3.5" /> DAVID is available by text or voice. Your opening progress is saved on this device.</p>
      </div>
    </section>
  );
}
