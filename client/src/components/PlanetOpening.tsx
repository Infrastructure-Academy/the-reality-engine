import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { CLOSE_PATH, FIRE_HALL_PATH, type HallCard } from "@shared/exhibitionPortal";
import { FirePit } from "@/components/FirePit";
import { EXHIBITION_PLATE_TYPE } from "@/components/ExplorerVideo";
import { beginHallStoryForPath } from "@/lib/hallStory";
import { beginFireBedFromGesture } from "@/lib/firePlayback";
import { beginPortalTeaserFromGesture, pausePortalTeaser, setPortalTeaserSlot, subscribePortalTeaserFace, type TeaserFace } from "@/lib/portalTeaser";

/**
 * Episode 1 opening. The teaser plays the whole exhibition as you arrive:
 * halls 1 to 12, connected. Not a thirteenth hall beside them.
 * No planet is drawn. The zero sits below and holds up the thirteen hall buttons.
 * Solar system, smoulder, settled earth, then the control panel.
 */

const SMOULDER_AT = 4.6;
const SETTLED_AT = 13.2;
const PILLAR_AT = 19.4;
const STAGGER = 0.48;
const RISE_FOR = 1.15;
const DONE_AT = PILLAR_AT + 12 * STAGGER + RISE_FOR + 0.45;

type Beat = "solar" | "smoulder" | "settled" | "pillars";

function beatAt(time: number): Beat {
  if (time < SMOULDER_AT) return "solar";
  if (time < SETTLED_AT) return "smoulder";
  if (time < PILLAR_AT) return "settled";
  return "pillars";
}

function phaseAt(time: number): number {
  const beat = beatAt(time);
  if (beat === "solar") return 0;
  if (beat === "smoulder") return 1;
  if (beat === "settled") return 2;
  return 3;
}

function riseAt(time: number, index: number): number {
  if (time < PILLAR_AT) return 0;
  const start = PILLAR_AT + index * STAGGER;
  return Math.max(0, Math.min(1, (time - start) / RISE_FOR));
}

function risenCount(time: number): number {
  let count = 0;
  for (let index = 0; index < 13; index += 1) {
    if (riseAt(time, index) > 0.04) count += 1;
  }
  return count;
}

const BEAT_LINE: Record<Beat, string> = {
  solar: "The teaser plays the whole exhibition as you arrive. Halls 1 to 12, connected, on a loop. The Fractal Connector is that connection, not a thirteenth hall beside them.",
  smoulder: "A smouldering planet, slowly becoming settled earth. The zero is below.",
  settled: "Settled earth. Fire is harnessed, some 12,000 years ago.",
  pillars: "The thirteen rise from the zero. They are the control panel.",
};

const WASH: Record<Beat, string> = {
  solar: "bg-transparent",
  smoulder: "bg-[radial-gradient(circle_at_50%_80%,rgba(255,120,30,0.38),rgba(40,8,0,0.28)_55%,transparent_78%)]",
  settled: "bg-[radial-gradient(circle_at_50%_78%,rgba(80,140,90,0.22),transparent_70%)]",
  pillars: "bg-gradient-to-t from-[#050912] via-[#050912]/55 to-transparent",
};

function HallMark({
  hall,
  onReturn,
}: {
  hall: HallCard;
  onReturn: (id: string) => void;
}) {
  const className =
    "flex h-full min-h-16 w-full flex-col items-center justify-center rounded-md border border-amber-200/70 bg-[#102033] px-0.5 py-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200";
  const label = `${hall.number}. ${hall.name}. ${hall.plate}. ${hall.href === CLOSE_PATH ? "Opens the epilogue." : hall.href ? "Opens the live hall." : "Returns you to the floor."}`;
  const body = (
    <>
      <span className="font-heading text-sm leading-none text-amber-50">{hall.number}</span>
      <span className="mt-1 block px-0.5 font-heading text-[10px] leading-tight text-amber-50">{hall.name}</span>
    </>
  );
  if (hall.href) {
    return (
      <Link
        href={hall.href}
        data-testid={`portal-pillar-${hall.id}`}
        aria-label={label}
        className={className}
        onClick={() => {
          if (hall.href === FIRE_HALL_PATH) beginFireBedFromGesture();
          else beginHallStoryForPath(hall.href);
        }}
      >
        {body}
      </Link>
    );
  }
  return (
    <button type="button" data-testid={`portal-pillar-${hall.id}`} aria-label={label} className={className} onClick={() => onReturn(hall.id)}>
      {body}
    </button>
  );
}

function HallSlot({
  hall,
  index,
  height,
  shaftRefs,
  onReturn,
}: {
  hall: HallCard;
  index: number;
  height: number;
  shaftRefs: { current: (HTMLDivElement | null)[] };
  onReturn: (id: string) => void;
}) {
  return (
    <div
      ref={(node) => {
        shaftRefs.current[index] = node;
      }}
      className="w-[4.6rem] shrink-0 touch-pan-x"
      style={{ height }}
    >
      <HallMark hall={hall} onReturn={onReturn} />
    </div>
  );
}

export function PlanetOpening({
  reduced,
  run,
  halls,
  onPhase,
  onRisen,
  onReset,
  onReturn,
  lead,
  dock,
  below,
}: {
  reduced: boolean;
  run: number;
  halls: readonly HallCard[];
  onPhase: (phase: number) => void;
  onRisen: (count: number) => void;
  onReset: () => void;
  onReturn: (id: string) => void;
  /** Printed episode line, painted on the fire. */
  lead?: ReactNode;
  /** Public way into the twelve halls. Sits under the fire, on the first screen. */
  dock?: ReactNode;
  /** Manuscript, plate, and halls. Sits above the arrival film. */
  below?: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const shaftWrapRef = useRef<HTMLDivElement>(null);
  const zeroRef = useRef<HTMLButtonElement>(null);
  const shaftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const slotRef = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState<Beat>(reduced ? "pillars" : "solar");
  const [arrived, setArrived] = useState(reduced);
  const [face, setFace] = useState<TeaserFace>("pending");
  const [silenced, setSilenced] = useState(false);

  useLayoutEffect(() => {
    setPortalTeaserSlot(slotRef.current);
    return () => setPortalTeaserSlot(null);
  }, []);

  useEffect(() => subscribePortalTeaserFace((next) => {
    setFace(next);
    if (next === "audible") setSilenced(false);
  }), []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get("beat");
    const forcedTime =
      forced === "smoulder" ? 8.8 : forced === "settled" ? 16.2 : forced === "pillars" ? 22.4 : forced === "end" ? DONE_AT : forced === "solar" ? 2.2 : null;
    let frame = 0;
    let last = performance.now();
    const clock = { time: reduced ? DONE_AT : forcedTime ?? 0 };
    let lastPhase = -1;
    let lastRisen = -1;
    let lastBeat: Beat | "" = "";
    let announced = reduced;

    const applyDom = () => {
      const nextBeat = beatAt(clock.time);
      const phase = phaseAt(clock.time);
      const risen = reduced || clock.time >= DONE_AT ? halls.length : risenCount(clock.time);
      const root = rootRef.current;
      const done = reduced || clock.time >= DONE_AT;
      if (root) {
        root.dataset.beat = nextBeat;
        root.dataset.risen = String(risen);
        root.dataset.settled = done ? "true" : "false";
      }
      if (nextBeat !== lastBeat) {
        lastBeat = nextBeat;
        setBeat(nextBeat);
      }
      if (done && !announced) {
        announced = true;
        setArrived(true);
      }
      if (shaftWrapRef.current) {
        shaftWrapRef.current.style.opacity = "1";
        shaftWrapRef.current.style.pointerEvents = "auto";
        const row = shaftWrapRef.current.querySelector("[data-testid='portal-hall-row']");
        if (row instanceof HTMLElement) row.style.pointerEvents = "auto";
      }
      if (zeroRef.current) {
        const marked = nextBeat !== "solar";
        zeroRef.current.dataset.face = marked ? "marked" : "quiet";
        zeroRef.current.style.opacity = "1";
      }
      if (phase !== lastPhase) {
        lastPhase = phase;
        onPhase(phase);
      }
      if (risen !== lastRisen) {
        lastRisen = risen;
        onRisen(risen);
      }
      shaftRefs.current.forEach((shaft) => {
        if (!shaft) return;
        shaft.style.transform = "translateY(0)";
        shaft.style.opacity = "1";
        shaft.style.pointerEvents = "auto";
      });
    };

    const paint = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduced && forcedTime === null) clock.time += dt;
      applyDom();
      if (!reduced && forcedTime === null) frame = requestAnimationFrame(paint);
    };

    if (reduced || forcedTime !== null) {
      paint(performance.now());
    } else {
      frame = requestAnimationFrame(paint);
    }
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [reduced, run, halls.length, onPhase, onRisen]);

  return (
    <div ref={rootRef} data-testid="portal-planet-sequence" data-beat={beat} data-settled={arrived ? "true" : "false"}>
      <div
        data-testid="portal-fire"
        onPointerDown={() => {
          pausePortalTeaser();
          const attempt = beginFireBedFromGesture();
          void attempt.story.catch(() => undefined);
          void attempt.ambience.catch(() => undefined);
        }}
      >
        <div className="relative">
          <FirePit caption="" frameClassName="block h-[200px] w-full bg-[#140c08]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-[#050912] via-[#050912]/80 to-transparent px-3 pb-8 pt-2">
            {lead}
          </div>
        </div>
        <p className="bg-[#140c08] px-3 py-1 text-center text-amber-50" style={EXHIBITION_PLATE_TYPE}>
          Hear the fire
        </p>
        {dock ? <div className="bg-[#140c08] px-3 pb-3">{dock}</div> : null}
      </div>
      <div ref={shaftWrapRef} className="min-w-0 px-2 pt-3">
        <div
          data-testid="portal-hall-row"
          className="w-full min-w-0 touch-pan-x overflow-x-auto overscroll-x-contain pb-1"
        >
          <div className="flex w-max items-end gap-1 pe-2">
            {halls.map((hall, index) => (
              <HallSlot
                key={hall.id}
                hall={hall}
                index={index}
                height={76}
                shaftRefs={shaftRefs}
                onReturn={onReturn}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="flex justify-center py-3">
        <button
          ref={zeroRef}
          type="button"
          data-testid="portal-zero"
          data-face="quiet"
          onClick={onReset}
          aria-label="0. The planet. Planetary Engine. Boundary-condition reset to explore."
          className="flex min-h-16 min-w-16 touch-manipulation flex-col items-center justify-center rounded-full border border-amber-100/50 bg-[#07111c] px-4 font-heading text-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
        >
          <span className="text-2xl leading-none">0</span>
          <span className="mt-0.5 text-[10px] tracking-wide">Planetary Engine</span>
        </button>
      </div>
      {below}
      <div className="overflow-hidden rounded-2xl border border-amber-200/35 bg-[#070b16]">
        <div className="relative">
          <div ref={slotRef} data-testid="portal-teaser-slot" />
          <div className={`pointer-events-none absolute inset-0 ${WASH[beat]}`} data-testid="portal-wash" />
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-[#070b16] to-transparent px-3 pb-2 pt-8">
            <p className="min-w-0 flex-1 text-left font-heading text-sm leading-snug text-amber-50">
              The whole exhibition
              <span className="mt-0.5 block text-xs font-normal text-amber-100/80">Halls 1 to 12, connected. Not a thirteenth hall beside them.</span>
            </p>
            {face !== "blocked" ? (
              <button
                type="button"
                onClick={() => {
                  const node = document.getElementById("portal-teaser-bed");
                  if (!(node instanceof HTMLVideoElement)) return;
                  if (node.muted || node.paused) {
                    setSilenced(false);
                    void beginPortalTeaserFromGesture();
                    return;
                  }
                  node.muted = true;
                  setSilenced(true);
                }}
                aria-label={silenced ? "Hear the film" : "Silence the film"}
                className="inline-flex h-11 min-w-11 touch-manipulation items-center justify-center rounded-full border border-amber-200/40 bg-black/50 px-3 font-heading text-xs text-amber-50"
              >
                {silenced ? "Hear" : "Sound"}
              </button>
            ) : null}
          </div>
          {face === "blocked" ? (
            <button
              type="button"
              onPointerDown={() => {
                void beginPortalTeaserFromGesture();
              }}
              onClick={() => {
                void beginPortalTeaserFromGesture();
              }}
              className="absolute inset-x-3 top-3 min-h-12 touch-manipulation rounded-xl border border-amber-200/50 bg-[#070b16]/80 px-3 font-heading text-sm text-amber-50"
            >
              Tap to hear the film
            </button>
          ) : null}
        </div>
      </div>
      <p data-testid="portal-beat" className="mt-2 text-center text-sm leading-snug text-amber-50">
        {BEAT_LINE[beat]}
      </p>
    </div>
  );
}
