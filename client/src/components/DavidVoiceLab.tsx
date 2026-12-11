import { useEffect, useMemo, useState } from "react";
import {
  DAVID_VOICE_PROFILES,
  davidSpeak,
  getVoiceEnabled,
  getVoiceProfile,
  isSpeechAvailable,
  setVoiceEnabled,
  setVoiceProfile,
  type DavidVoiceProfileId,
} from "@/hooks/useDavidVoice";

const FEEDBACK_KEY = "tre_david_voice_feedback";

export function DavidVoiceLab({ compact = false }: { compact?: boolean }) {
  const [enabled, setEnabled] = useState(getVoiceEnabled());
  const [profileId, setProfileId] = useState<DavidVoiceProfileId>(getVoiceProfile());
  const [feedback, setFeedback] = useState<string | null>(null);
  const profile = useMemo(
    () => DAVID_VOICE_PROFILES.find((item) => item.id === profileId) ?? DAVID_VOICE_PROFILES[0],
    [profileId],
  );

  useEffect(() => {
    const onVoice = (event: Event) => setEnabled(Boolean((event as CustomEvent<boolean>).detail));
    const onProfile = (event: Event) => setProfileId((event as CustomEvent<DavidVoiceProfileId>).detail);
    window.addEventListener("tre-voice-change", onVoice);
    window.addEventListener("tre-voice-profile-change", onProfile);
    return () => {
      window.removeEventListener("tre-voice-change", onVoice);
      window.removeEventListener("tre-voice-profile-change", onProfile);
    };
  }, []);

  if (!isSpeechAvailable()) return null;

  const chooseProfile = (next: DavidVoiceProfileId) => {
    setVoiceProfile(next);
    setProfileId(next);
    if (enabled) davidSpeak(`This is ${DAVID_VOICE_PROFILES.find((item) => item.id === next)?.label ?? "the selected David profile"}. ${DAVID_VOICE_PROFILES.find((item) => item.id === next)?.purpose ?? "Beta voice test."}`, { rate: 0.9 });
  };

  const chooseFeedback = (value: string) => {
    setFeedback(value);
    try {
      const prior = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || "[]");
      const entries = Array.isArray(prior) ? prior : [];
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify([...entries, { profile: profileId, feedback: value, at: new Date().toISOString() }]));
    } catch {
      // A feedback control must never interrupt the exhibition.
    }
  };

  return (
    <section
      aria-labelledby="david-voice-lab-title"
      data-testid="david-voice-lab"
      className={compact
        ? "rounded-xl border border-cyan-200/20 bg-black/35 p-3"
        : "rounded-2xl border border-cyan-200/25 bg-[#07131c]/90 p-4 shadow-[0_0_28px_rgba(39,190,210,.08)]"}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[.28em] text-cyan-200/70">Living experiment · beta</p>
          <h2 id="david-voice-lab-title" className="mt-1 font-heading text-base text-amber-50">DAVID Voice Lab</h2>
        </div>
        <button
          type="button"
          aria-pressed={enabled}
          onClick={() => { const next = !enabled; setVoiceEnabled(next); setEnabled(next); if (next) davidSpeak("DAVID voice is ready. Select a profile to test this living experiment.", { rate: 0.88 }); }}
          className="min-h-10 rounded-lg border border-amber-200/50 px-3 text-[10px] font-mono uppercase tracking-widest text-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
        >
          {enabled ? "DAVID VOICE ON" : "HEAR DAVID"}
        </button>
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-300">One David avatar, several experimental voice profiles. Your route and learning progress stay the same when you change voice.</p>
      <label className="mt-3 block text-[10px] font-mono uppercase tracking-widest text-cyan-100/70" htmlFor="david-voice-profile">Voice profile</label>
      <select
        id="david-voice-profile"
        value={profileId}
        onChange={(event) => chooseProfile(event.target.value as DavidVoiceProfileId)}
        className="mt-1 min-h-11 w-full rounded-lg border border-cyan-100/30 bg-[#0b202c] px-3 text-xs text-amber-50 outline-none focus:ring-2 focus:ring-amber-200"
      >
        {DAVID_VOICE_PROFILES.map((item) => <option key={item.id} value={item.id}>{item.label} — {item.purpose}</option>)}
      </select>
      <p className="mt-2 text-[11px] text-cyan-100/65">Current test: <span className="text-amber-100">{profile.purpose}</span></p>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Voice feedback">
        {["Helpful", "Too robotic", "Too slow", "Not clear"].map((value) => (
          <button key={value} type="button" onClick={() => chooseFeedback(value)} className={`min-h-9 rounded-full border px-3 text-[10px] font-mono uppercase tracking-wider ${feedback === value ? "border-amber-200 bg-amber-200 text-slate-950" : "border-white/20 text-slate-200 hover:border-amber-200/70"}`}>{value}</button>
        ))}
      </div>
      <p className="mt-2 text-[10px] text-slate-400">Beta feedback is stored locally for this test session.</p>
    </section>
  );
}
