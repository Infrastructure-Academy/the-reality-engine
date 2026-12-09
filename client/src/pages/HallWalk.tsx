import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { EXHIBITION_PLATE_TYPE } from "@/components/ExplorerVideo";
import { QuestDoorLinks } from "@/components/QuestDoorLinks";
import { laMenaraPageHref } from "@shared/laMenara";
import { presentZone } from "@shared/hallPlan";
import { mountHallWalk, type HallWalkHandle } from "@/walk/mountHallWalk";

function heldLine(text: string) {
  const token = "Ages 10–12";
  const at = text.indexOf(token);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="whitespace-nowrap">{token}</span>
      {text.slice(at + token.length)}
    </>
  );
}

const CONTROLS = [
  ["forward", "Forward"],
  ["back", "Back"],
  ["left", "Left"],
  ["right", "Right"],
  ["lookLeft", "Turn left"],
  ["lookRight", "Turn right"],
] as const;

export default function HallWalk() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<HallWalkHandle | null>(null);
  const [zoneId, setZoneId] = useState("corridor");
  const [notice, setNotice] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const face = presentZone(zoneId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let handle: HallWalkHandle;
    try {
      handle = mountHallWalk(canvas, (change) => {
        setZoneId(change.zoneId);
        setNotice(change.notice);
      });
    } catch {
      setFailed(true);
      return;
    }
    handleRef.current = handle;
    const onPointer = () => handle.hear();
    canvas.addEventListener("pointerdown", onPointer);
    return () => {
      canvas.removeEventListener("pointerdown", onPointer);
      handle.stop();
      handleRef.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let drag: { x: number; y: number; id: number; mode: "stick" | "look" } | null = null;
    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      drag = {
        x: event.clientX,
        y: event.clientY,
        id: event.pointerId,
        mode: event.clientX - rect.left < rect.width / 2 ? "stick" : "look",
      };
      canvas.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const handle = handleRef.current;
      if (!handle) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (drag.mode === "look") {
        handle.look(dx, dy);
        drag.x = event.clientX;
        drag.y = event.clientY;
        return;
      }
      handle.stick(Math.max(-1, Math.min(1, dx / 56)), Math.max(-1, Math.min(1, -dy / 56)));
    };
    const up = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      handleRef.current?.stick(0, 0);
      drag = null;
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, []);

  const press = (control: (typeof CONTROLS)[number][0], down: boolean) => {
    handleRef.current?.hold(control, down);
    if (down) handleRef.current?.hear();
  };

  return (
    <div
      data-testid="hall-walk"
      data-zone={zoneId}
      className="fixed inset-0 z-[80] flex flex-col bg-[#071422] text-amber-50"
      style={{ touchAction: "none" }}
    >
      <div className="shrink-0 pt-[env(safe-area-inset-top,0px)]">
        <QuestDoorLinks testId="hall-walk-door-links" />
      </div>
      <header className="flex shrink-0 flex-col items-stretch gap-1 overflow-visible px-2 pb-2 pt-1 min-[480px]:flex-row min-[480px]:items-start min-[480px]:gap-2 min-[480px]:pb-3">
        <Link
          href="/portal"
          data-testid="hall-walk-back"
          className="portal-gold-control mt-1 inline-flex min-h-11 shrink-0 items-center self-start rounded-lg px-2"
        >
          Arrival hall
        </Link>
        <div className="min-w-0 flex-1">
          <h1 data-testid="hall-walk-label" className="text-amber-50" style={{ ...EXHIBITION_PLATE_TYPE, overflowWrap: "break-word" }}>
            {face.title}
          </h1>
          <p data-testid="hall-walk-detail" className="text-amber-100" style={{ ...EXHIBITION_PLATE_TYPE, overflowWrap: "break-word" }}>
            {heldLine(notice ?? face.detail)}
          </p>
          {face.plate ? (
            <p data-testid="hall-walk-plate" className="text-amber-200/90" style={{ ...EXHIBITION_PLATE_TYPE, overflowWrap: "break-word" }}>
              {`Issued plate: ${face.plate}`}
            </p>
          ) : null}
          {face.page ? (
            <a
              href={laMenaraPageHref(face.page)}
              data-testid="hall-walk-manuscript"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-50 underline decoration-amber-200/50 underline-offset-4"
              style={EXHIBITION_PLATE_TYPE}
            >
              {`Manuscript p.${face.page}`}
            </a>
          ) : null}
          {zoneId === "fire" ? (
            <div
              data-testid="fire-sensory-status"
              className="mt-2 max-w-3xl rounded-lg border border-orange-200/30 bg-orange-950/30 px-2 py-1 text-[11px] leading-snug text-orange-100"
            >
              <span className="font-semibold uppercase tracking-[0.12em]">Fire sensory relay</span>
              <span className="block">Sight: animated flame and cave-art film. Sound: Fire briefing and crackle bed. DAVID cue: fire is the foundation of every later relay.</span>
              <span className="block text-orange-200/80">Touch, woodsmoke, and the 28°C warm-zone target are described and hardware-ready only; this browser cannot provide physical heat, scent, or texture.</span>
            </div>
          ) : null}
        </div>
      </header>
      {failed ? (
        <p className="px-3 py-6 text-amber-50" style={EXHIBITION_PLATE_TYPE} data-testid="hall-walk-fallback">
          This browser did not start the 3D walk. The halls are still on this page once WebGL is available.
        </p>
      ) : (
        <div className="relative min-h-0 w-full flex-1">
          <canvas ref={canvasRef} data-testid="hall-walk-canvas" className="absolute inset-0 h-full w-full" />
          <div className="portal-stage-frame pointer-events-none absolute inset-0" aria-hidden="true" />
        </div>
      )}
      <div className="grid grid-cols-3 gap-2 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {CONTROLS.map(([control, label]) => (
          <button
            key={control}
            type="button"
            data-testid={`hall-walk-${control}`}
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
          data-testid="hall-walk-hear"
          className="portal-gold-control portal-gold-control-primary col-span-3 min-h-12 touch-manipulation rounded-xl px-2"
          style={EXHIBITION_PLATE_TYPE}
          onClick={() => handleRef.current?.hear()}
        >
          Hear the recorded voice
        </button>
      </div>
    </div>
  );
}
