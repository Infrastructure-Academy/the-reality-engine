import type { CSSProperties } from "react";

export const eh3Relays = [
  ["01", "Fire"],
  ["02", "Tree"],
  ["03", "River"],
  ["04", "Horse"],
  ["05", "Roads"],
  ["06", "Ships"],
  ["07", "Loom"],
  ["08", "Rail"],
  ["09", "Engine"],
  ["10", "AAA Triad"],
  ["11", "Orbit"],
  ["12", "Human Nodes"],
] as const;

export type EH3WalkState =
  | "ARRIVAL_EXT01"
  | "ZERO_COURT"
  | "TREE_THRESHOLD"
  | "TREE_HALL";

type LocatorPoint = {
  left: string;
  top: string;
};

export type EH3SiteMapProps = {
  walkState: EH3WalkState;
  onOpen: () => void;
  onTeleport: (state: EH3WalkState) => void;
};

const locationLabels: Record<EH3WalkState, string> = {
  ARRIVAL_EXT01: "Arrival gate",
  ZERO_COURT: "Zero court",
  TREE_THRESHOLD: "Tree threshold",
  TREE_HALL: "Tree Hall",
};

const locatorPoints: Record<EH3WalkState, LocatorPoint> = {
  ARRIVAL_EXT01: { left: "50%", top: "86%" },
  ZERO_COURT: { left: "50%", top: "51%" },
  TREE_THRESHOLD: { left: "72%", top: "34%" },
  TREE_HALL: { left: "72%", top: "18%" },
};

const markerStyle = (point: LocatorPoint): CSSProperties => ({
  left: point.left,
  top: point.top,
  width: 7,
  height: 7,
  transform: "translate(-50%, -50%)",
});

const zoneStyle = (point: LocatorPoint, width: string, height: string): CSSProperties => ({
  left: point.left,
  top: point.top,
  width,
  height,
  transform: "translate(-50%, -50%)",
});

export function EH3SiteMap({ walkState, onOpen, onTeleport }: EH3SiteMapProps) {
  const locationLabel = locationLabels[walkState];
  const currentPoint = locatorPoints[walkState];

  return (
    <div
      className="pointer-events-auto absolute right-3 top-20 w-[116px] rounded-2xl border border-[#d6b45e]/45 bg-[#050912]/82 p-2 text-left shadow-[0_8px_30px_rgba(0,0,0,.28)] sm:right-6 sm:top-24 sm:w-[144px]"
      aria-label={`Site map. Current location: ${locationLabel}`}
    >
      <button
        type="button"
        onClick={onOpen}
        className="mb-1 flex w-full items-center justify-between gap-2 text-left"
        aria-label={`Open court map. Current location: ${locationLabel}`}
      >
        <span className="font-mono text-[8px] uppercase tracking-[.2em] text-[#e1c76d]">
          Site map
        </span>
        <span className="font-mono text-[8px] text-[#c3d0ce]">
          {locationLabel}
        </span>
      </button>

      <div className="relative block aspect-[1.8/1] overflow-hidden rounded-lg border border-white/10 bg-[#071522]">
        <svg
          viewBox="0 0 180 100"
          className="pointer-events-none absolute inset-0 h-full w-full"
          role="img"
          aria-label="Schematic exhibition route showing the arrival gate, Zero court, relay ring and Tree destination"
        >
          <path d="M90 94 L90 67 L90 50" fill="none" stroke="#d6b45e" strokeDasharray="3 3" strokeOpacity=".58" strokeWidth="1.5" />
          <circle cx="90" cy="50" r="25" fill="#071522" stroke="#d6b45e" strokeOpacity=".55" strokeWidth="1.5" />
          <circle cx="90" cy="50" r="5" fill="#e7c66b" fillOpacity=".9" />
          <path d="M90 50 L108 32 L126 20" fill="none" stroke="#bce9b5" strokeOpacity=".72" strokeWidth="1.5" />
          <path d="M82 94 Q90 88 98 94" fill="none" stroke="#e7c66b" strokeWidth="2" />
          <text x="90" y="54" textAnchor="middle" fill="#11131a" fontFamily="monospace" fontSize="5">ZERO</text>
          {eh3Relays.map(([id, name], index) => {
            const angle = index * Math.PI * 2 / 12 - Math.PI / 2;
            const x = 90 + Math.cos(angle) * 25;
            const y = 50 + Math.sin(angle) * 25;
            const isTree = name === "Tree";
            return <circle key={id} cx={x} cy={y} r={isTree ? 3 : 1.8} fill={isTree ? "#bce9b5" : "#d6b45e"} fillOpacity={isTree ? ".98" : ".72"} />;
          })}
        </svg>

        <button type="button" onClick={() => onTeleport("ARRIVAL_EXT01")} className="absolute rounded-full focus:outline-none focus:ring-1 focus:ring-[#fff2af]" style={zoneStyle(locatorPoints.ARRIVAL_EXT01, "28px", "14px")} aria-label="Teleport to Arrival gate" title="Teleport to Arrival gate" />
        <button type="button" onClick={() => onTeleport("ZERO_COURT")} className="absolute rounded-full focus:outline-none focus:ring-1 focus:ring-[#fff2af]" style={zoneStyle(locatorPoints.ZERO_COURT, "36px", "30px")} aria-label="Teleport to Zero court" title="Teleport to Zero court" />
        <button type="button" onClick={() => onTeleport("TREE_THRESHOLD")} className="absolute rounded-full focus:outline-none focus:ring-1 focus:ring-[#bce9b5]" style={zoneStyle(locatorPoints.TREE_THRESHOLD, "22px", "18px")} aria-label="Teleport to Tree threshold" title="Teleport to Tree threshold" />
        <button type="button" onClick={() => onTeleport("TREE_HALL")} className="absolute rounded-full focus:outline-none focus:ring-1 focus:ring-[#bce9b5]" style={zoneStyle(locatorPoints.TREE_HALL, "24px", "16px")} aria-label="Teleport to Tree Hall" title="Teleport to Tree Hall" />

        <span className="pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 font-mono text-[6px] uppercase tracking-widest text-[#c3d0ce]">arrival</span>
        <span className="pointer-events-none absolute right-1 top-1 font-mono text-[6px] uppercase tracking-widest text-[#bce9b5]">tree</span>
        <span className="pointer-events-none absolute rounded-full border border-[#fff2af] bg-[#f0d37a] shadow-[0_0_0_3px_rgba(240,211,122,.18)]" style={markerStyle(currentPoint)} aria-hidden="true" />
      </div>

      <span className="mt-1 block font-mono text-[7px] uppercase tracking-[.16em] text-[#b6c1c6]">Tap a zone to teleport · header for court map</span>
    </div>
  );
}
