import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { EXHIBITION_PLATE_TYPE } from "@/components/ExplorerVideo";
import { laMenaraPageHref } from "@shared/laMenara";
import { presentZone } from "@shared/hallPlan";
import { mountHallWalk, type HallWalkHandle } from "@/walk/mountHallWalk";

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
      className="fixed inset-0 z-[80] flex flex-col bg-[#07060a] text-amber-50"
      style={{ touchAction: "none" }}
    >
      <header className="flex shrink-0 items-start gap-2 overflow-visible px-2 pb-3 pt-[max(0.35rem,env(safe-area-inset-top))]">
        <Link
          href="/portal"
          data-testid="hall-walk-back"
          className="mt-1 inline-flex min-h-11 shrink-0 items-center rounded-lg border border-amber-200/50 px-2 text-amber-50"
        >
          Back
        </Link>
        <div className="min-w-0 flex-1">
          <h1 data-testid="hall-walk-label" className="text-amber-50" style={{ ...EXHIBITION_PLATE_TYPE, overflowWrap: "break-word" }}>
            {face.title}
          </h1>
          <p data-testid="hall-walk-detail" className="text-amber-100" style={{ ...EXHIBITION_PLATE_TYPE, overflowWrap: "break-word" }}>
            {notice ?? face.detail}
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
        </div>
      </header>
      {failed ? (
        <p className="px-3 py-6 text-amber-50" style={EXHIBITION_PLATE_TYPE} data-testid="hall-walk-fallback">
          This browser did not start the 3D walk. The halls are still on this page once WebGL is available.
        </p>
      ) : (
        <canvas ref={canvasRef} data-testid="hall-walk-canvas" className="min-h-0 w-full flex-1" />
      )}
      <div className="grid grid-cols-3 gap-2 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {CONTROLS.map(([control, label]) => (
          <button
            key={control}
            type="button"
            data-testid={`hall-walk-${control}`}
            className="min-h-12 touch-manipulation rounded-xl border border-amber-200/50 bg-[#1a140f] px-2 text-amber-50"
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
          className="col-span-3 min-h-12 touch-manipulation rounded-xl border border-amber-200 bg-amber-300/15 px-2 text-amber-50"
          style={EXHIBITION_PLATE_TYPE}
          onClick={() => handleRef.current?.hear()}
        >
          Hear the recorded voice
        </button>
      </div>
    </div>
  );
}
