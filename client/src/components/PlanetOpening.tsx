import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { WELL_UNDER_RELAYS } from "@shared/arrivalHall";
import { CLOSE_PATH, FIRE_HALL_PATH, type HallCard } from "@shared/exhibitionPortal";
import { FirePit } from "@/components/FirePit";
import { EXHIBITION_OPENING_TYPE } from "@/components/ExplorerVideo";
import { beginHallStoryForPath } from "@/lib/hallStory";
import { beginFireBedFromGesture } from "@/lib/firePlayback";
import { pausePortalTeaser } from "@/lib/portalTeaser";

/**
 * The molten well under the relays. Smoulder, then settled earth.
 * Not the arrival, and not the first door. The 72-second landing film
 * plays in the Arrival hall. No planet is drawn here.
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
  solar: "Under the relays. The well is quiet. It is not the arrival.",
  smoulder: "A smouldering planet, slowly becoming settled earth. The zero is below the relays.",
  settled: "Settled earth. Fire is harnessed, some 12,000 years ago. Still under the relays.",
  pillars: "The relays stand above the well. The zero is not a hall and not the arrival.",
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
    "portal-hall-medallion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200";
  const label = `${hall.number}. ${hall.name}. ${hall.plate}. ${hall.href === CLOSE_PATH ? "Opens the epilogue." : hall.href ? "Opens the live hall." : "Returns you to the floor."}`;
  const body = (
    <>
      <span className="portal-hall-medallion-num">{hall.number}</span>
      <span className="portal-hall-medallion-name">{hall.name}</span>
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
      className="portal-hall-slot shrink-0 touch-pan-x"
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
  state,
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
  /** Episode title and line. Sits on the fire, in normal flow. */
  lead?: ReactNode;
  /** Episode state, on the same row as Hear the fire. */
  state?: ReactNode;
  /** Public way into the twelve halls. Leads to the walk. */
  dock?: ReactNode;
  /** Manuscript of the well. Sits under the relays, with the well. Not the arrival. */
  below?: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const shaftWrapRef = useRef<HTMLDivElement>(null);
  const zeroRef = useRef<HTMLButtonElement>(null);
  const shaftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [beat, setBeat] = useState<Beat>(reduced ? "pillars" : "solar");
  const [arrived, setArrived] = useState(reduced);
  const [moreHalls, setMoreHalls] = useState(true);

  function syncHallPeek() {
    const row = shaftWrapRef.current?.querySelector("[data-testid='portal-hall-row']");
    if (!(row instanceof HTMLElement)) return;
    setMoreHalls(row.scrollLeft + row.clientWidth < row.scrollWidth - 4);
  }

  function revealLaterHalls() {
    const row = shaftWrapRef.current?.querySelector("[data-testid='portal-hall-row']");
    if (!(row instanceof HTMLElement)) return;
    row.scrollBy({ left: Math.max(72, row.clientWidth * 0.72), behavior: "smooth" });
  }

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
      {lead}
      <div ref={shaftWrapRef} className="flex min-w-0 items-stretch gap-1 px-1 pt-0">
        <div className="flex min-w-0 flex-1 items-stretch gap-0.5">
          <div className="min-w-0 flex-1" style={{ containerType: "inline-size" }}>
            <div
              data-testid="portal-hall-row"
              aria-label="Relays 1 to 12. Scroll sideways for later halls. The last card is the epilogue, not a thirteenth hall."
              onScroll={syncHallPeek}
              className="w-full min-w-0 touch-pan-x overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="flex w-max items-end gap-1">
                {halls.map((hall, index) => (
                  <HallSlot
                    key={hall.id}
                    hall={hall}
                    index={index}
                    height={64}
                    shaftRefs={shaftRefs}
                    onReturn={onReturn}
                  />
                ))}
              </div>
            </div>
          </div>
          {moreHalls ? (
            <button
              type="button"
              data-testid="portal-hall-more"
              aria-label="Later halls"
              onClick={revealLaterHalls}
              className="flex w-7 shrink-0 touch-manipulation items-center justify-center text-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              <span aria-hidden className="text-2xl leading-none">›</span>
            </button>
          ) : null}
        </div>
      </div>
      <section data-testid="portal-well" aria-label="Molten well, under the relays" className="px-1 pt-3">
        <p className="text-amber-50" style={EXHIBITION_OPENING_TYPE} data-testid="portal-well-line">
          {WELL_UNDER_RELAYS}
        </p>
        <div
          data-testid="portal-fire"
          className="relative mt-2 min-h-24 overflow-hidden rounded-2xl"
          onPointerDown={() => {
            pausePortalTeaser();
            const attempt = beginFireBedFromGesture();
            void attempt.story.catch(() => undefined);
            void attempt.ambience.catch(() => undefined);
          }}
        >
          <FirePit caption="" frameClassName="pointer-events-none absolute inset-0 block h-full w-full bg-[#140c08]" />
          <div className={`pointer-events-none absolute inset-0 ${WASH[beat]}`} data-testid="portal-wash" />
          <div className="relative z-10 bg-gradient-to-b from-[#050912]/88 via-[#050912]/55 to-[#140c08]/35 px-2 py-2">
            <div className="flex items-center justify-between gap-3" data-testid="portal-fire-caption">
              <div className="min-w-0">{state}</div>
              <p className="shrink-0 text-right text-amber-50" style={EXHIBITION_OPENING_TYPE}>
                Hear the fire
              </p>
            </div>
          </div>
        </div>
        <button
          ref={zeroRef}
          type="button"
          data-testid="portal-zero"
          data-face="quiet"
          onClick={onReset}
          aria-label="0. The molten well. Planetary Engine, under the relays. Not the arrival."
          className="portal-hall-medallion portal-hall-medallion-zero mt-2 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
        >
          <span className="portal-hall-medallion-num">0</span>
          <span className="portal-hall-medallion-name">Planetary Engine</span>
        </button>
        <p data-testid="portal-beat" className="mt-2 text-amber-50" style={EXHIBITION_OPENING_TYPE}>
          {BEAT_LINE[beat]}
        </p>
        {below}
      </section>
      {dock ? <div className="px-1 pt-3">{dock}</div> : null}
    </div>
  );
}
