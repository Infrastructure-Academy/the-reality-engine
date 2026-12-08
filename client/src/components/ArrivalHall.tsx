import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ARRIVAL_FILM_LINE, ARRIVAL_HALL_LINE, ARRIVAL_HALL_TITLE } from "@shared/arrivalHall";
import { EXHIBITION_OPENING_TYPE } from "@/components/ExplorerVideo";
import {
  beginPortalTeaserFromGesture,
  setPortalTeaserSlot,
  silencePortalTeaser,
  subscribePortalTeaserFace,
  unmutePortalTeaser,
  type TeaserFace,
} from "@/lib/portalTeaser";

/**
 * Start of the exhibition visit. The 72-second landing film plays here.
 * The molten well is not this room.
 */
export function ArrivalHall({ lead }: { lead?: ReactNode }) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [face, setFace] = useState<TeaserFace>("pending");
  const [silenced, setSilenced] = useState(false);

  function hearTeaser() {
    void beginPortalTeaserFromGesture();
  }

  useLayoutEffect(() => {
    setPortalTeaserSlot(slotRef.current);
    return () => setPortalTeaserSlot(null);
  }, []);

  useEffect(() => subscribePortalTeaserFace((next) => {
    setFace(next);
    setSilenced(next !== "audible");
  }), []);

  return (
    <header id="arrival" data-testid="portal-arrival" aria-label={ARRIVAL_HALL_TITLE} className="px-1 pt-1">
      <h1 className="text-amber-50" style={EXHIBITION_OPENING_TYPE}>{ARRIVAL_HALL_TITLE}</h1>
      {lead}
      <p className="text-amber-50" style={EXHIBITION_OPENING_TYPE} data-testid="portal-arrival-line">
        {ARRIVAL_HALL_LINE}
      </p>
      <p className="text-amber-100" style={EXHIBITION_OPENING_TYPE} data-testid="portal-arrival-film">
        {ARRIVAL_FILM_LINE}
      </p>
      <p className="text-amber-50" style={EXHIBITION_OPENING_TYPE} data-testid="portal-arrival-exhibition">
        The landing film plays the whole exhibition. Halls 1 to 12, connected, on a loop. The Fractal Connector is that connection, not a thirteenth hall beside them.
      </p>
      {face === "audible" ? (
        <button
          type="button"
          data-testid="portal-hear-teaser"
          data-playing="true"
          onClick={() => silencePortalTeaser()}
          aria-label="Silence the film"
          className="relative z-20 block w-full touch-manipulation bg-transparent px-0 text-left text-amber-50 underline decoration-amber-200/50 underline-offset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          style={EXHIBITION_OPENING_TYPE}
        >
          Sound
        </button>
      ) : face === "picture" ? (
        <button
          type="button"
          data-testid="portal-hear-teaser"
          data-playing="true"
          onClick={() => {
            void unmutePortalTeaser();
          }}
          aria-label="Hear the film"
          className="relative z-20 block w-full touch-manipulation bg-transparent px-0 text-left text-amber-50 underline decoration-amber-200/50 underline-offset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          style={EXHIBITION_OPENING_TYPE}
        >
          Hear
        </button>
      ) : (
        <button
          type="button"
          data-testid="portal-hear-teaser"
          onClick={() => hearTeaser()}
          className="relative z-20 block w-full touch-manipulation bg-transparent px-0 text-left text-amber-50 underline decoration-amber-200/50 underline-offset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          style={EXHIBITION_OPENING_TYPE}
        >
          Tap to hear the film
        </button>
      )}
      <div className="relative z-0 mt-1 overflow-hidden rounded-2xl border border-amber-200/35 bg-[#070b16]">
        <div className="relative">
          <div ref={slotRef} data-testid="portal-teaser-slot" />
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
                    void unmutePortalTeaser();
                    return;
                  }
                  silencePortalTeaser();
                }}
                aria-label={silenced ? "Hear the film" : "Silence the film"}
                className="inline-flex h-11 min-w-11 touch-manipulation items-center justify-center rounded-full border border-amber-200/40 bg-black/50 px-3 font-heading text-xs text-amber-50"
              >
                {silenced ? "Hear" : "Sound"}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
