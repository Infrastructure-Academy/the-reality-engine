import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { davidSpeak, getVoiceEnabled, toggleVoiceEnabled } from "@/hooks/useDavidVoice";

const WELCOME =
  "Welcome to the exhibition. I am DAVID, your host. Begin at the zero, enter the halls in sequence, and let each infrastructure reveal what it made possible.";

export function ExhibitionDavidHost() {
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  useEffect(() => {
    setVoiceEnabled(getVoiceEnabled());
    const onVoiceChange = (event: Event) => {
      setVoiceEnabled(Boolean((event as CustomEvent<boolean>).detail));
    };
    window.addEventListener("tre-voice-change", onVoiceChange);
    return () => window.removeEventListener("tre-voice-change", onVoiceChange);
  }, []);

  function handleVoice() {
    const enabled = toggleVoiceEnabled();
    setVoiceEnabled(enabled);
    if (enabled) davidSpeak(WELCOME, { rate: 0.86, pitch: 0.84 });
  }

  return (
    <section
      data-testid="exhibition-david-host"
      aria-labelledby="exhibition-david-title"
      className="mx-3 mb-4 rounded-2xl border border-cyan-200/35 bg-[linear-gradient(135deg,rgba(8,25,35,0.96),rgba(22,13,8,0.96))] p-4 shadow-[0_0_30px_rgba(39,190,210,0.08)] sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-[0.28em] text-cyan-200/70">EH2 · DAVID HOST</p>
          <h1 id="exhibition-david-title" className="mt-1 font-heading text-xl text-amber-50 sm:text-2xl">
            Enter the living exhibition
          </h1>
        </div>
        <button
          type="button"
          data-testid="exhibition-david-voice"
          aria-pressed={voiceEnabled}
          onClick={handleVoice}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-cyan-200/55 px-3 text-xs font-heading tracking-wide text-cyan-100 transition active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
        >
          {voiceEnabled ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
          {voiceEnabled ? "DAVID VOICE ON" : "HEAR DAVID"}
        </button>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-amber-50/90 sm:text-base">{WELCOME}</p>
      <div className="mt-3 grid gap-2 text-xs text-cyan-100/75 sm:grid-cols-3">
        <p><span className="text-amber-200">01</span> Start at the zero.</p>
        <p><span className="text-amber-200">02</span> Enter a relay hall.</p>
        <p><span className="text-amber-200">03</span> Follow the thread.</p>
      </div>
    </section>
  );
}
