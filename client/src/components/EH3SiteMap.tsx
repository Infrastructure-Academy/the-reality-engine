import { useEffect, useState, type CSSProperties } from "react";
import {
  DESTINATIONS,
  HALLS,
  TELEPORT_ORDER,
  type EH3TeleportState,
  type EH3WalkState,
  locationLabel,
  mapProject,
} from "@/eh3/horseshoePlan";

export type { EH3WalkState, EH3TeleportState };

type EH3SiteMapProps = {
  walkState: EH3WalkState;
  onTeleport: (state: EH3TeleportState) => void;
  planSignal?: number;
};

const markerFor = (state: EH3WalkState): { left: string; top: string } => {
  if (state === "AISLE") return mapProject(0, -14);
  if (state === "EGRESS") return mapProject(-21.4, 10);
  if (state.startsWith("HALL_")) {
    const hall = HALLS.find((item) => item.state === state);
    if (hall) {
      const radius = 17;
      return mapProject(Math.sin(hall.phi) * radius, -Math.cos(hall.phi) * radius);
    }
  }
  const known = state as EH3TeleportState;
  const place = DESTINATIONS[known];
  return place ? mapProject(place.x, place.z) : mapProject(0, 0);
};

function arcPoints(radius: number, phi0: number, phi1: number, steps: number) {
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const phi = phi0 + ((phi1 - phi0) * i) / steps;
    points.push(`${Math.sin(phi) * radius} ${-Math.cos(phi) * radius}`);
  }
  return points;
}

function PlanDrawing({ detailed = false }: { detailed?: boolean }) {
  const hallPath = HALLS.map((_, index) => {
    const phi0 = -Math.PI / 2 + (index * Math.PI) / 12;
    const phi1 = phi0 + Math.PI / 12;
    const outer = arcPoints(21, phi0, phi1, 3);
    const inner = arcPoints(14.2, phi1, phi0, 3);
    return `M ${outer.join(" L ")} L ${inner.join(" L ")} Z`;
  }).join(" ");
  const courtPath = `M ${arcPoints(8.3, -Math.PI / 2, Math.PI / 2, 18).join(" L ")} Z`;
  const aislePath = `M ${arcPoints(11.4, -Math.PI / 2, Math.PI / 2, 18).join(" L ")}`;

  return (
    <svg viewBox="-24 -23 48 40" className="h-full w-full" role="img" aria-label="Horseshoe plan of Block A and Block B">
      <rect x="-21.2" y="8.7" width="42.4" height="2.5" fill="#10202a" stroke="#e1c76d" strokeOpacity="0.7" />
      <rect x="-20.8" y="2.1" width="9.9" height="6" fill="#0c1a24" stroke="#d7ece8" strokeOpacity="0.8" />
      <rect x="-10.1" y="2.1" width="7.3" height="6" fill="#0c1a24" stroke="#d7ece8" strokeOpacity="0.8" />
      <rect x="-1.9" y="2.1" width="3.8" height="6" fill="#1a140c" stroke="#e1c76d" />
      <rect x="2.8" y="2.1" width="7.3" height="6" fill="#0c1a24" stroke="#d7ece8" strokeOpacity="0.8" />
      <rect x="10.9" y="2.1" width="9.9" height="6" fill="#0c1a24" stroke="#d7ece8" strokeOpacity="0.8" />
      <path d={courtPath} fill="#102028" stroke="#e1c76d" strokeOpacity="0.85" />
      <path d={aislePath} fill="none" stroke="#d7ece8" strokeOpacity="0.55" />
      <path d={hallPath} fill="#102833" stroke="#e1c76d" strokeOpacity="0.55" />
      {HALLS.map((hall) => {
        const x = Math.sin(hall.phi) * 7.1;
        const z = -Math.cos(hall.phi) * 7.1;
        return <line key={hall.id} x1="0" y1="0" x2={x} y2={z} stroke="#e1c76d" strokeOpacity="0.8" strokeWidth="0.12" />;
      })}
      <circle cx="0" cy="0" r="1.05" fill="#f0d48a" />
      <rect x="-0.5" y="0.38" width="1" height="0.9" fill="#e1c76d" />
      {detailed && (
        <>
          <text x="-15.8" y="5.4" textAnchor="middle" fill="#f6e7b4" fontSize="1.15">13</text>
          <text x="-6.4" y="5.4" textAnchor="middle" fill="#f6e7b4" fontSize="1.15">14</text>
          <text x="6.4" y="5.4" textAnchor="middle" fill="#f6e7b4" fontSize="1.15">15</text>
          <text x="15.8" y="5.4" textAnchor="middle" fill="#f6e7b4" fontSize="1.15">17</text>
          {HALLS.map((hall) => (
            <text
              key={hall.id}
              x={Math.sin(hall.phi) * 18.4}
              y={-Math.cos(hall.phi) * 18.4}
              textAnchor="middle"
              fill="#f6e7b4"
              fontSize="1.2"
            >
              {hall.index}
            </text>
          ))}
        </>
      )}
    </svg>
  );
}

const hitStyle = (left: string, top: string, size: number): CSSProperties => ({
  left,
  top,
  width: size,
  height: size,
  transform: "translate(-50%, -50%)",
});

export function EH3SiteMap({ walkState, onTeleport, planSignal = 0 }: EH3SiteMapProps) {
  const [open, setOpen] = useState(false);
  const label = locationLabel(walkState);
  const marker = markerFor(walkState);

  useEffect(() => {
    if (planSignal > 0) setOpen(true);
  }, [planSignal]);

  return (
    <>
      <div
        className="pointer-events-auto absolute right-2 top-[4.25rem] z-20 w-[100px] rounded-2xl border border-[#d6b45e]/45 bg-[#050912]/82 p-1.5 text-left shadow-[0_8px_30px_rgba(0,0,0,.28)] sm:right-4 sm:top-[7.25rem] sm:w-[140px] sm:p-2 md:top-32 md:w-[156px]"
        aria-label={`Site map. Current location: ${label}`}
        data-testid="eh3-site-map"
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mb-1 flex w-full items-center justify-between gap-1 text-left"
          aria-label={`Open court plan. Current location: ${label}`}
        >
          <span className="font-mono text-[8px] uppercase tracking-[.16em] text-[#e1c76d]">Site map</span>
        </button>
        <div className="relative block aspect-[48/40] overflow-hidden rounded-lg border border-white/10 bg-[#071522]">
          <div className="pointer-events-none absolute inset-0">
            <PlanDrawing />
          </div>
          {TELEPORT_ORDER.filter((state) => !state.startsWith("HALL_")).map((state) => {
            const place = DESTINATIONS[state];
            const point = mapProject(place.x, place.z);
            return (
              <button
                key={state}
                type="button"
                onClick={() => onTeleport(state)}
                className="absolute rounded-full focus:outline-none focus:ring-1 focus:ring-[#fff2af]"
                style={hitStyle(point.left, point.top, 18)}
                aria-label={`Go to ${locationLabel(state)}`}
                title={locationLabel(state)}
              />
            );
          })}
          <span
            className="pointer-events-none absolute rounded-full border border-[#fff2af] bg-[#f0d37a] shadow-[0_0_0_3px_rgba(240,211,122,.18)]"
            style={hitStyle(marker.left, marker.top, 8)}
            aria-hidden="true"
          />
        </div>
        <span className="mt-1 block font-mono text-[7px] uppercase leading-3 tracking-[.12em] text-[#b6c1c6]">Tap a room · open for names</span>
      </div>

      {open && (
        <div className="fixed inset-0 z-30 overflow-y-auto bg-[#050912]/95 p-3 pb-28 text-[#f4eedc] md:p-8" role="dialog" aria-label="Court plan">
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[.28em] text-[#e1c76d]">Block A and Block B</p>
                <h2 className="font-serif text-2xl text-[#fff7df]">Court plan</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-11 rounded-full border border-white/25 px-4 font-mono text-[10px] uppercase tracking-widest"
              >
                Close plan
              </button>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#f1d579]">You are in {label}</p>
            <div className="aspect-[48/40] w-full rounded-2xl border border-[#d6b45e]/35 bg-[#071522] p-2">
              <PlanDrawing detailed />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {TELEPORT_ORDER.map((state) => (
                <button
                  key={state}
                  type="button"
                  onClick={() => {
                    onTeleport(state);
                    setOpen(false);
                  }}
                  className={`min-h-11 rounded-xl border px-3 text-left font-mono text-[10px] uppercase tracking-wide ${
                    walkState === state
                      ? "border-[#f0d37a] bg-[#e7c66b] text-[#11131a]"
                      : "border-white/15 bg-black/30 text-[#f6e7b4]"
                  }`}
                >
                  {locationLabel(state)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
