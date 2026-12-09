import { useEffect, useRef, useState } from "react";
import { pausePortalTeaser } from "@/lib/portalTeaser";
import { mountEh1, type Eh1Handle } from "@/walk/eh1Scene";
import type { HallId } from "@shared/eh1Layout";

const CONTROLS = [
  ["forward", "Forward"],
  ["back", "Back"],
  ["left", "Left"],
  ["right", "Right"],
  ["lookLeft", "Turn left"],
  ["lookRight", "Turn right"],
] as const;

/**
 * EH1 is the exhibition walk: hall 1 Fire joined to hall 2 Tree.
 * The visitor header is the one line below. No episode stack, no pathway
 * chooser, no intro film, no card gallery, and no connector note.
 */
export default function Eh1Walk() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<Eh1Handle | null>(null);
  const [hall, setHall] = useState<HallId>("fire");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    pausePortalTeaser();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let handle: Eh1Handle;
    try {
      handle = mountEh1(canvas, setHall, reduced);
    } catch {
      setFailed(true);
      return;
    }
    handleRef.current = handle;
    const onKey = (event: KeyboardEvent) => {
      const map: Record<string, (typeof CONTROLS)[number][0] | undefined> = {
        KeyW: "forward",
        ArrowUp: "forward",
        KeyS: "back",
        ArrowDown: "back",
        KeyA: "left",
        KeyD: "right",
        ArrowLeft: "lookLeft",
        ArrowRight: "lookRight",
        KeyQ: "lookLeft",
        KeyE: "lookRight",
      };
      const control = map[event.code];
      if (!control) return;
      event.preventDefault();
      handle.hold(control, event.type === "keydown");
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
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
        mode: event.clientX - rect.left < rect.width * 0.42 ? "stick" : "look",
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
      handle.stick(Math.max(-1, Math.min(1, dx / 64)), Math.max(-1, Math.min(1, -dy / 64)));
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
  };

  return (
    <div
      data-testid="eh1-walk"
      data-hall={hall}
      className="flex flex-col bg-[#120c09] text-[#f6e7c8]"
      style={{ height: "calc(100dvh - 36px - 4rem)" }}
    >
      <header data-testid="eh1-header" className="shrink-0 px-3 pb-1 pt-1.5 text-center">
        <p className="font-heading text-[13px] tracking-[0.18em] text-[#f6e7c8]">Download Explore Decide</p>
        <p className="sr-only" aria-live="polite" data-testid="eh1-hall">
          {hall === "tree" ? "Hall 2, Tree" : "Hall 1, Fire"}
        </p>
      </header>
      {failed ? (
        <p className="px-4 py-8 text-center text-sm" data-testid="eh1-fallback">
          This browser did not start the exhibition walk.
        </p>
      ) : (
        <div className="relative min-h-0 flex-1">
          <canvas
            ref={canvasRef}
            data-testid="eh1-canvas"
            className="absolute inset-0 h-full w-full touch-none"
            aria-label="Hall 1, Fire, joined to hall 2, Tree. Walk through the passage from the cave fire into the tree hall."
          />
        </div>
      )}
      <div className="grid shrink-0 grid-cols-3 gap-1.5 px-2 pb-2 pt-1.5">
        {CONTROLS.map(([control, label]) => (
          <button
            key={control}
            type="button"
            data-testid={`eh1-${control}`}
            className="min-h-11 touch-manipulation rounded-lg border border-[#e2c78a]/40 bg-black/45 px-1 text-[11px] tracking-wide text-[#f6e7c8]"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              press(control, true);
            }}
            onPointerUp={() => press(control, false)}
            onPointerCancel={() => press(control, false)}
            onPointerLeave={() => press(control, false)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
