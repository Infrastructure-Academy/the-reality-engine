import { useCallback, useEffect, useRef, useState } from "react";
import type { StoryPassage } from "@/lib/storyLocale";
import {
  browserStorySynth,
  isSpeechSynthesisAvailable,
  StorytellerEngine,
  type StoryPhase,
} from "@/lib/storyteller";

export type { StoryPhase };
export { useStoryLocale } from "@/hooks/useStoryLocale";

/**
 * Listen / pause / stop for one relay script.
 * Speech starts only from listen(). Changing relay or language stops it.
 * Unmount cancels any utterance still in the browser queue.
 */
export function useStoryteller(passages: readonly StoryPassage[], scriptKey: string) {
  const [phase, setPhase] = useState<StoryPhase>("idle");
  const [available] = useState(isSpeechSynthesisAvailable);
  const passagesRef = useRef(passages);
  passagesRef.current = passages;
  const engineRef = useRef<StorytellerEngine | null>(null);

  useEffect(() => {
    const synth = browserStorySynth();
    if (!synth) return;
    const engine = new StorytellerEngine(synth, () => passagesRef.current, setPhase);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.stop();
  }, [scriptKey]);

  const listen = useCallback(() => engineRef.current?.listen(), []);
  const pause = useCallback(() => engineRef.current?.pause(), []);
  const resume = useCallback(() => engineRef.current?.resume(), []);
  const stop = useCallback(() => engineRef.current?.stop(), []);

  return { phase, available, listen, pause, resume, stop };
}
