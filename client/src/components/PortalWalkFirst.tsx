import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { FILM_SRC } from "@shared/exhibitionPortal";
import { WALK_PATH, presentZone } from "@shared/hallPlan";
import { EXHIBITION_PLATE_TYPE } from "@/components/ExplorerVideo";
import { QuestDoorLinks } from "@/components/QuestDoorLinks";
import type { HallWalkHandle } from "@/walk/mountHallWalk";

const CONTROLS = [
  ["forward", "Forward"],
  ["back", "Back"],
  ["left", "Left"],
  ["right", "Right"],
  ["lookLeft", "Turn left"],
  ["lookRight", "Turn right"],
] as const;

type Sound = "idle" | "on" | "blocked";

let walkModule: Promise<typeof import("@/walk/mountHallWalk")> | null = null;

function loadWalk() {
  walkModule ??= import("@/walk/mountHallWalk");
  return walkModule;
}

/**
 * The live twelve-hall walk, on the portal's first screen.
 * Same mount, same film, same recorded voice as /portal/walk.
 * A cold visit does not start that voice.
 * A tap on “Hear the recorded voice” does.
 * Holding a move control walks. It does not start the recorded voice.
 */
export function PortalWalkFirst({ focusedExhibition = false }: { focusedExhibition?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const filmRef = useRef<HTMLVideoElement | null>(null);
  const handleRef = useRef<HallWalkHandle | null>(null);
  const [failed, setFailed] = useState(false);
  const [sound, setSound] = useState<Sound>("idle");
  const wayIn = presentZone("corridor").title;

  const startVoice = useCallback(() => {
    const handle = handleRef.current;
    const film = filmRef.current;
    if (handle) {
      void handle.hear().then((ok) => setSound(ok ? "on" : "blocked"));
      return;
    }
    if (!film) {
      setSound("blocked");
      return;
    }
    // The walk chunk may still be loading. Start the voice on this tap,
    // and tell the mount not to call play() again once it arrives.
    film.dataset.walkGesture = "on";
    film.muted = false;
    film.removeAttribute("muted");
    film.volume = 1;
    const pending = film.play();
    void Promise.resolve(pending)
      .then(() => setSound(!film.paused && !film.muted ? "on" : "blocked"))
      .catch(() => {
        film.muted = true;
        const again = film.play();
        void Promise.resolve(again).then(() => setSound("blocked")).catch(() => setSound("blocked"));
      });
  }, []);

  useLayoutEffect(() => {
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.preload = "auto";
    video.muted = true;
    video.src = FILM_SRC;
    video.dataset.testid = "hall-walk-film";
    video.setAttribute("aria-hidden", "true");
    video.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;top:0";
    document.body.appendChild(video);
    filmRef.current = video;
    return () => {
      video.pause();
      video.remove();
      if (filmRef.current === video) filmRef.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancel = false;
    let handle: HallWalkHandle | null = null;
    void loadWalk()
      .then(({ mountHallWalk }) => {
        if (cancel) return;
        const film = filmRef.current ?? undefined;
        try {
          handle = mountHallWalk(canvas, () => undefined, { film });
        } catch {
          setFailed(true);
          return;
        }
        handleRef.current = handle;
      })
      .catch(() => {
        if (!cancel) setFailed(true);
      });
    return () => {
      cancel = true;
      handle?.stop();
      handleRef.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let start: { x: number; y: number; id: number } | null = null;
    const down = (event: PointerEvent) => {
      start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    };
    const up = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = null;
      if (dx * dx + dy * dy > 100) return;
      startVoice();
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerup", up);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerup", up);
    };
  }, [startVoice]);

  const unlockPicture = useCallback(() => {
    const film = filmRef.current;
    if (!film || !film.paused) return;
    if (film.dataset.walkGesture === "on" || !film.muted) return;
    film.muted = true;
    void film.play().catch(() => undefined);
  }, []);

  const press = (control: (typeof CONTROLS)[number][0], down: boolean) => {
    handleRef.current?.hold(control, down);
    if (down) unlockPicture();
  };

  return (
    <section
      data-testid="portal-walk-first"
      data-sound={sound}
      aria-label={wayIn}
      className="portal-walk-first flex flex-col bg-[#071422] text-amber-50"
    >
      {!focusedExhibition ? (
        <>
          <div className="flex shrink-0 items-center px-1">
            <Link
              href="/"
              className="inline-flex touch-manipulation items-center py-0 font-heading text-sm leading-tight text-[#f6e7c1] underline decoration-[#e2c78a]/50 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              Back to the landing
            </Link>
          </div>
          <QuestDoorLinks testId="portal-door-links" />
        </>
      ) : null}
      {failed ? (
        <p className="min-h-0 flex-1 px-3 py-6 text-amber-50" style={EXHIBITION_PLATE_TYPE} data-testid="portal-walk-fallback">
          This browser did not start the 3D walk. The halls are still on this page once WebGL is available.
        </p>
      ) : (
        <div className="relative min-h-0 w-full flex-1">
          <canvas ref={canvasRef} data-testid="portal-walk-canvas" className="absolute inset-0 h-full w-full" />
          <div className="portal-stage-frame pointer-events-none absolute inset-0" aria-hidden="true" />
        </div>
      )}
      <div className="grid shrink-0 grid-cols-3 gap-2 px-2 pb-2 pt-2">
        {CONTROLS.map(([control, label]) => (
          <button
            key={control}
            type="button"
            data-testid={`portal-walk-${control}`}
            className="portal-gold-control portal-move-control min-h-12 touch-manipulation rounded-xl px-1"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              press(control, true);
            }}
            onPointerUp={() => press(control, false)}
            onPointerCancel={() => press(control, false)}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          data-testid="portal-hear-voice"
          data-sound={sound}
          aria-pressed={sound === "on"}
          onClick={() => startVoice()}
          className="portal-gold-control portal-gold-control-primary col-span-3 min-h-12 touch-manipulation rounded-xl px-2"
          style={EXHIBITION_PLATE_TYPE}
        >
          {sound === "on"
            ? "The recorded voice is playing."
            : sound === "blocked"
              ? "Tap again to hear the recorded voice"
              : "Hear the recorded voice"}
        </button>
        <Link
          href={WALK_PATH}
          data-testid="portal-enter-halls"
          onPointerDown={() => {
            void import("@/pages/HallWalk");
          }}
          className="portal-gold-control portal-gold-control-primary col-span-3 inline-flex min-h-12 touch-manipulation items-center justify-center rounded-xl px-3 text-center"
          style={EXHIBITION_PLATE_TYPE}
        >
          Enter the twelve halls
        </Link>
      </div>
    </section>
  );
}
