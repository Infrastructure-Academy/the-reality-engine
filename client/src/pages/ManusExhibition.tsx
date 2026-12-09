import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, BookOpen, Compass, Film, Flame, GitBranch, Headphones, Layers, Map, Pause, Play, Volume2, X } from "lucide-react";
import { HALL_CARDS, type HallCard, v6ClipSrc } from "@shared/exhibitionPortal";
import { TECTON_FIRE_DECK, tectonIcardSrc, type TectonFireCard } from "@shared/tectonFireDeck";
import { RELAY_DILEMMAS } from "@shared/relayDilemmas";
import { davidSpeak, getVoiceEnabled, setVoiceEnabled } from "@/hooks/useDavidVoice";
import type { FireBranchId, HallWalkHandle } from "@/walk/mountHallWalk";

type ZoneState = { id: string; notice: string | null; controlledRoomId?: string; waypointId?: string; thresholdId?: string; routeClass?: string };

type FireBranch = {
  id: FireBranchId;
  label: string;
  description: string;
  cards: number[];
  enables: string;
  color: string;
};

const FIRE_BRANCHES: FireBranch[] = [
  { id: "physical", label: "Physical web", description: "Heat becomes shelter, tools, food, and material transformation.", cards: [1, 22, 27], enables: "Tree · River · Horse", color: "#e2c78a" },
  { id: "biological", label: "Biological web", description: "Cooking, ecology, and controlled burn alter bodies, habitats, and settlement.", cards: [23, 35, 37], enables: "Tree · River · Human Nodes", color: "#75c878" },
  { id: "digital", label: "Digital web", description: "Signal, glass, and propulsion carry Fire into information and orbit.", cards: [4, 26, 31], enables: "Loom · Rail · Orbit", color: "#5ab6c8" },
  { id: "social", label: "Social web", description: "Shared flame becomes ritual, memory, warning, and collective organisation.", cards: [2, 5, 14], enables: "Tree · Roads · Human Nodes", color: "#d87b45" },
  { id: "consciousness", label: "Consciousness web", description: "Myth and science turn a physical phenomenon into meaning, method, and choice.", cards: [15, 16, 46], enables: "Loom · Orbit · Fractal Connector", color: "#b58be6" },
];

const FIRE_DEMO_CARDS = new Set(FIRE_BRANCHES.flatMap((branch) => branch.cards));

const RELAY_PILLARS = [
  "Fire", "Tree", "River", "Horse", "Roads", "Ships", "Loom", "Rail", "Engine", "AAA Triad", "Orbit", "Human Nodes",
] as const;

type MoveControl = "forward" | "back" | "left" | "right" | "lookLeft" | "lookRight";

const CONTROLS: readonly { id: MoveControl; label: string; glyph: string }[] = [
  { id: "lookLeft", label: "Turn left", glyph: "↶" },
  { id: "forward", label: "Forward", glyph: "↑" },
  { id: "lookRight", label: "Turn right", glyph: "↷" },
  { id: "left", label: "Strafe left", glyph: "←" },
  { id: "back", label: "Back", glyph: "↓" },
  { id: "right", label: "Strafe right", glyph: "→" },
];

const EXHIBITION_FILMS = [
  { id: "intro", label: "Planetary formation", sublabel: "Deep look-back", src: v6ClipSrc("00_intro.mp4") },
  { id: "fire", label: "Fire", sublabel: "10,000 BCE · Relay 01", src: v6ClipSrc("01_fire.mp4") },
  { id: "tree", label: "Tree", sublabel: "Relay 02", src: v6ClipSrc("02_tree.mp4") },
  { id: "river", label: "River", sublabel: "Relay 03", src: v6ClipSrc("03_river.mp4") },
  { id: "horse", label: "Horse", sublabel: "Relay 04", src: v6ClipSrc("04_stone_wheel.mp4") },
  { id: "roads", label: "Roads", sublabel: "Relay 05", src: v6ClipSrc("06_road.mp4") },
  { id: "ships", label: "Ships", sublabel: "Relay 06", src: v6ClipSrc("05_forge.mp4") },
  { id: "loom", label: "Loom", sublabel: "Relay 07", src: v6ClipSrc("07_gunpowder.mp4") },
  { id: "rail", label: "Rail", sublabel: "Relay 08", src: v6ClipSrc("08_rail_steam.mp4") },
  { id: "engine", label: "Engine", sublabel: "Relay 09", src: v6ClipSrc("09_steel.mp4") },
  { id: "aaa-triad", label: "AAA Triad", sublabel: "Relay 10", src: v6ClipSrc("10_11_modern_orbit.mp4") },
  { id: "orbit", label: "Orbit", sublabel: "Relay 11", src: v6ClipSrc("10_11_modern_orbit.mp4") },
  { id: "human-nodes", label: "Human Nodes", sublabel: "Relay 12", src: v6ClipSrc("12_human.mp4") },
  { id: "close", label: "Fractal Connector", sublabel: "Epilogue", src: v6ClipSrc("13_close.mp4") },
] as const;

type ExhibitionFilm = (typeof EXHIBITION_FILMS)[number];

function filmById(id: string): ExhibitionFilm {
  return EXHIBITION_FILMS.find((film) => film.id === id) ?? EXHIBITION_FILMS[0];
}

const DAVID_LINES: Record<string, string> = {
  corridor: "Welcome to La Menara. Look back through planetary formation and the ages before settlement. The journey begins at 10,000 BCE with Fire, Relay One, and then moves forward through twelve relays.",
  vault: "The vault is the orientation chamber. Look for the gold ruling. It is the line between arriving and understanding.",
  entrance: "This is the entrance portal. The exhibition is a living map of infrastructure, not a gallery of disconnected objects.",
  fire: "Fire is the first relay. It is not only a tool. It is the first platform from which civilisation extends itself.",
  tree: "Tree is the living structure. Follow the relay from shelter and material to the systems that keep life continuous.",
  river: "River is the first highway. Water makes continuity visible: settlement, irrigation, exchange, and power.",
  horse: "Horse is the mobile engine. Movement changes the scale at which a society can act.",
  roads: "Roads turn movement into a network. Standards make distance governable.",
  ships: "Ships make the ocean a relay. The world becomes connected by engineered movement.",
  loom: "Loom is the pattern engine. Programmability begins before the computer is named.",
  rail: "Rail standardises time. A network becomes a discipline shared by strangers.",
  engine: "Engine multiplies muscle. Power becomes portable, repeatable, and industrial.",
  "aaa-triad": "The AAA Triad is the modern network: automobile, aviation, and airwaves compress the world.",
  orbit: "Orbit is the third dimension. Infrastructure leaves the ground and begins to organise the planet from above.",
  "human-nodes": "Human Nodes are programmable humans. The relay now returns to the body and the mind.",
  "closing-torus": "The Fractal Connector is the exhibition itself. It closes the circuit without becoming a thirteenth hall.",
};

const ZONE_NAMES: Record<string, string> = {
  corridor: "Arrival corridor",
  vault: "Orientation vault",
  entrance: "Entrance portal",
  "plate-relay": "Relay register",
  "big-data": "Dearden Field wall",
  "upload-north": "Upload room",
  "upload-south": "Upload room",
  "gift-shop": "Gift shop and café",
  "closing-torus": "Fractal Connector",
};

function hallById(id: string): HallCard | undefined {
  return HALL_CARDS.find((hall) => hall.id === id);
}

function zoneTitle(id: string): string {
  return hallById(id)?.name ?? ZONE_NAMES[id] ?? "Exhibition floor";
}

function davidLine(id: string): string {
  return DAVID_LINES[id] ?? "The floor is holding the next relay. Walk slowly. Let the infrastructure reveal what it made possible.";
}

function HallRegister({ activeId }: { activeId: string }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2" aria-label="Twelve relay hall register">
      {HALL_CARDS.filter((hall) => hall.number <= 12).map((hall) => {
        const active = hall.id === activeId;
        return (
          <div
            key={hall.id}
            className={`min-w-[136px] shrink-0 rounded-xl border px-3 py-3 transition-colors ${
              active ? "border-[#e2c78a] bg-[#b98c3d]/20 text-[#fff2c9] shadow-[0_0_20px_rgba(226,199,138,0.14)]" : "border-[#e2c78a]/20 bg-[#081426] text-[#d7c9a7]/70"
            }`}
            aria-current={active ? "location" : undefined}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#e2c78a]/70">Relay {String(hall.number).padStart(2, "0")}</p>
            <p className="mt-1 font-heading text-sm">{hall.name}</p>
            <p className="mt-1 text-[11px] leading-snug text-[#e5d9bc]/65">{hall.plate}</p>
          </div>
        );
      })}
    </div>
  );
}

function ControlPad({ handleRef }: { handleRef: React.MutableRefObject<HallWalkHandle | null> }) {
  const lookControls = CONTROLS.filter((control) => control.id === "lookLeft" || control.id === "lookRight");
  const moveControls = CONTROLS.filter((control) => control.id === "left" || control.id === "back" || control.id === "forward" || control.id === "right");
  const press = (control: MoveControl, down: boolean) => handleRef.current?.hold(control, down);
  const controlButton = (control: (typeof CONTROLS)[number], emphasis = false) => (
    <button
      key={control.id}
      type="button"
      aria-label={control.label}
      className={`group min-h-11 rounded-md border px-2 py-1.5 text-[#f2e5c2] transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c78a] ${emphasis ? "border-[#e2c78a]/75 bg-[#b98c3d]/18" : "border-[#e2c78a]/20 bg-[#081426]/75 hover:border-[#e2c78a]/45"}`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        press(control.id, true);
      }}
      onPointerUp={() => press(control.id, false)}
      onPointerCancel={() => press(control.id, false)}
    >
      <span className="block text-lg leading-none" aria-hidden="true">{control.glyph}</span>
      <span className="mt-1 block text-[9px] uppercase tracking-[0.12em] text-[#d7c9a7]/65 group-hover:text-[#f2e5c2]/85">{control.label}</span>
    </button>
  );

  return (
    <div className="rounded-lg border border-[#e2c78a]/15 bg-[#030812]/55 p-2.5" aria-label="3D movement controls">
      <div className="flex items-center justify-between border-b border-[#e2c78a]/10 pb-2">
        <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#e2c78a]/70">Navigation console</p>
        <p className="text-[10px] text-[#d7c9a7]/50">Hold to move</p>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2" aria-label="Look controls">
        {lookControls.map((control) => controlButton(control))}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2" aria-label="Movement controls">
        {moveControls.map((control) => controlButton(control, control.id === "forward"))}
      </div>
      <p className="mt-2 text-center text-[10px] text-[#d7c9a7]/50">Drag across the scene to look around</p>
    </div>
  );
}

function FireZonePanel({
  branchId,
  openedCard,
  onOpenCard,
  onCloseCard,
  showAll,
  onToggleAll,
  dilemmaChoice,
  onDilemmaChoice,
  visited,
}: {
  branchId: FireBranchId | null;
  openedCard: number | null;
  onOpenCard: (number: number) => void;
  onCloseCard: () => void;
  showAll: boolean;
  onToggleAll: () => void;
  dilemmaChoice: string | null;
  onDilemmaChoice: (choiceId: string) => void;
  visited: FireBranchId[];
}) {
  const branch = FIRE_BRANCHES.find((item) => item.id === branchId) ?? FIRE_BRANCHES[0];
  const card = openedCard ? TECTON_FIRE_DECK[openedCard - 1] : null;
  const dilemma = RELAY_DILEMMAS.find((item) => item.relayNumber === 1)!;
  const [mobileHintVisible, setMobileHintVisible] = useState(false);

  useEffect(() => {
    if (window.innerWidth > 768) return;
    try {
      if (localStorage.getItem("eh2-fire-panel-hint-seen") === "1") return;
    } catch { /* private browsing */ }
    setMobileHintVisible(true);
    const timer = window.setTimeout(() => {
      setMobileHintVisible(false);
      try { localStorage.setItem("eh2-fire-panel-hint-seen", "1"); } catch { /* private browsing */ }
    }, 6000);
    return () => window.clearTimeout(timer);
  }, []);

  const dismissMobileHint = () => {
    if (!mobileHintVisible) return;
    setMobileHintVisible(false);
    try { localStorage.setItem("eh2-fire-panel-hint-seen", "1"); } catch { /* private browsing */ }
  };

  return (
    <aside onPointerDown={dismissMobileHint} onScroll={dismissMobileHint} className="absolute inset-x-3 bottom-3 top-3 z-20 overflow-y-auto rounded-xl border border-[#e2c78a]/45 bg-[#030812]/92 p-3 text-[#f4e8c9] shadow-[0_16px_55px_rgba(0,0,0,0.55)] backdrop-blur-md sm:bottom-5 sm:left-auto sm:right-5 sm:top-auto sm:max-h-[min(70dvh,560px)] sm:w-[min(94vw,430px)] sm:p-4" aria-label="Fire Zone discovery panel">
      <div className="flex items-start justify-between gap-3 border-b border-[#e2c78a]/20 pb-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#e2c78a]">Fire Zone · Relay 01</p>
          <h2 className="mt-1 flex items-center gap-2 font-heading text-xl text-[#fff1c8]"><Flame className="h-5 w-5 text-orange-400" /> {branch.label}</h2>
        </div>
        <span className="rounded-full border border-[#e2c78a]/25 px-2 py-1 font-mono text-[9px] text-[#d7c9a7]/70">{visited.length}/5 webs</span>
      </div>
      {mobileHintVisible ? <p role="status" className="mt-2 rounded border border-[#5ab6c8]/25 bg-[#0b2a3b]/45 px-2 py-1.5 text-[10px] text-[#bde9ed] sm:hidden">Swipe up inside this panel to keep exploring · the Relay 1 choice is below</p> : null}
      <p className="mt-3 text-sm leading-relaxed text-[#f4e8c9]/85">{branch.description}</p>
      <div className="mt-3 rounded-lg border border-[#5ab6c8]/25 bg-[#0b2a3b]/45 p-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#9bdde4]">Forward substrate</p>
        <p className="mt-1 text-xs text-[#d9f3f3]">Fire enables → {branch.enables}</p>
      </div>
      <div className="mt-4 border-t border-[#e2c78a]/15 pt-3">
        <div className="flex items-center gap-2"><GitBranch className="h-4 w-4 text-orange-300" /><p className="font-mono text-[9px] uppercase tracking-[0.18em] text-orange-200/80">A choice at the first relay</p></div>
        <p className="mt-2 text-xs leading-relaxed text-[#f4e8c9]/85">{dilemma.scenario}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">{dilemma.choices.map((choice) => <button key={choice.id} type="button" onClick={() => onDilemmaChoice(choice.id)} className={`min-h-11 rounded-lg border p-2 text-left text-xs ${dilemmaChoice === choice.id ? "border-orange-300 bg-orange-500/15 text-[#fff1c8]" : "border-[#e2c78a]/20 bg-[#081426] text-[#f4e8c9]/85"}`}><span className="font-semibold">{choice.label}</span><span className="mt-1 block text-[10px] text-[#d7c9a7]/70">{choice.description}</span></button>)}</div>
        {dilemmaChoice ? <p className="mt-2 rounded border border-orange-300/25 bg-orange-500/10 p-2 text-xs text-orange-100">{dilemma.choices.find((choice) => choice.id === dilemmaChoice)?.davidResponse}</p> : null}
      </div>
      <div className="mt-3 flex items-center gap-2"><Layers className="h-4 w-4 text-[#e2c78a]" /><p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#e2c78a]/80">Representative iCards</p></div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {branch.cards.map((number) => {
          const item = TECTON_FIRE_DECK[number - 1];
          return <button key={number} type="button" onClick={() => onOpenCard(number)} className="touch-manipulation rounded-lg border border-[#e2c78a]/25 bg-[#081426] p-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c78a]"><img src={tectonIcardSrc(number)} alt="" className="aspect-[1400/1885] w-full rounded object-cover" /><span className="mt-1 block truncate text-[10px] text-[#fff1c8]">{String(item.number).padStart(2, "0")} {item.name}</span></button>;
        })}
      </div>
      <button type="button" onClick={onToggleAll} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#e2c78a]/35 bg-[#b98c3d]/10 px-3 text-[10px] uppercase tracking-[0.14em] text-[#fff1c8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c78a]"><BookOpen className="h-4 w-4" /> {showAll ? "Close all 48 iCards" : "Browse all 48 Fire iCards"}</button>
      {showAll ? <div className="mt-2 grid grid-cols-4 gap-1.5" aria-label="All 48 Fire iCards">{TECTON_FIRE_DECK.map((item) => <button key={item.number} type="button" onClick={() => onOpenCard(item.number)} className={`min-h-10 rounded border px-1 text-left text-[9px] ${FIRE_DEMO_CARDS.has(item.number) ? "border-[#e2c78a]/50 bg-[#b98c3d]/15 text-[#fff1c8]" : "border-[#e2c78a]/15 bg-[#081426] text-[#d7c9a7]/70"}`}>{String(item.number).padStart(2, "0")}<br />{item.name}</button>)}</div> : null}
      {card ? <div className="fixed inset-3 z-30 overflow-y-auto rounded-xl border border-[#e2c78a]/50 bg-[#070b14] p-3 shadow-2xl sm:inset-10 sm:mx-auto sm:max-w-xl"><div className="flex items-center justify-between gap-3"><div><p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#e2c78a]">Fire iCard {String(card.number).padStart(2, "0")}</p><h3 className="font-heading text-lg text-[#fff1c8]">{card.name}</h3><p className="text-xs italic text-[#d7c9a7]/75">{card.latin}</p></div><button type="button" onClick={onCloseCard} className="min-h-11 rounded border border-[#e2c78a]/35 px-3 text-xs">Close</button></div><img src={tectonIcardSrc(card.number)} alt={`${card.name} illustrated iCard`} className="mx-auto mt-3 max-h-[45dvh] w-auto max-w-full rounded border border-[#e2c78a]/25 object-contain" /><p className="mt-3 text-sm leading-relaxed text-[#f4e8c9]/90">{card.note}</p></div> : null}
    </aside>
  );
}

export default function ManusExhibition() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const walkSectionRef = useRef<HTMLElement>(null);
  const handleRef = useRef<HallWalkHandle | null>(null);
  const [zone, setZone] = useState<ZoneState>({ id: "corridor", notice: null });
  const [voiceOn, setVoiceOn] = useState(() => getVoiceEnabled());
  const [hearing, setHearing] = useState(false);
  const [walkReady, setWalkReady] = useState(false);
  const [selectedRelay, setSelectedRelay] = useState<number | null>(null);
  const [showRegister, setShowRegister] = useState(false);
  const [floorMode, setFloorMode] = useState(() => window.location.pathname === "/portal/eh2-manus" || window.location.pathname === "/portal/eh2" || new URLSearchParams(window.location.search).get("floor") === "1");
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [selectedFilmId, setSelectedFilmId] = useState("intro");
  const [fireBranch, setFireBranch] = useState<FireBranchId | null>(null);
  const [fireCard, setFireCard] = useState<number | null>(null);
  const [fireShowAll, setFireShowAll] = useState(false);
  const [fireVisited, setFireVisited] = useState<FireBranchId[]>(() => {
    try { return JSON.parse(localStorage.getItem("eh2-fire-visited") ?? "[]") as FireBranchId[]; } catch { return []; }
  });
  const [fireDilemma, setFireDilemma] = useState<string | null>(() => {
    try { return localStorage.getItem("eh2-fire-dilemma"); } catch { return null; }
  });

  const currentHall = useMemo(() => hallById(zone.id), [zone.id]);
  const currentTitle = zoneTitle(zone.id);
  const currentLine = davidLine(zone.id);
  const selectedFilm = filmById(selectedFilmId);
  const isArrivalFilm = selectedFilm.id === "intro";

  const speakCurrent = useCallback(() => {
    if (!voiceOn) return;
    davidSpeak(currentLine);
  }, [currentLine, voiceOn]);

  useEffect(() => {
    let cancelled = false;
    void import("@/walk/mountHallWalk").then(({ mountHallWalk }) => {
      if (cancelled || !canvasRef.current) return;
      const handle = mountHallWalk(canvasRef.current, (change) => {
        setZone({ id: change.zoneId, notice: change.notice, controlledRoomId: change.controlledRoomId, waypointId: change.waypointId, thresholdId: change.thresholdId, routeClass: change.routeClass });
        if (change.relayId) setSelectedRelay(change.relayId);
        if (change.discoveryId) {
          setFireBranch(change.discoveryId);
          setFireVisited((previous) => previous.includes(change.discoveryId!) ? previous : [...previous, change.discoveryId!]);
        }
        setWalkReady(true);
      });
      handleRef.current = handle;
      setWalkReady(true);
    }).catch(() => setWalkReady(false));
    return () => {
      cancelled = true;
      handleRef.current?.stop();
      handleRef.current = null;
    };
  }, [floorMode]);

  useEffect(() => {
    try { localStorage.setItem("eh2-fire-visited", JSON.stringify(fireVisited)); } catch { /* private browsing */ }
  }, [fireVisited]);

  useEffect(() => {
    try {
      if (fireDilemma) localStorage.setItem("eh2-fire-dilemma", fireDilemma);
    } catch { /* private browsing */ }
  }, [fireDilemma]);

  useEffect(() => {
    speakCurrent();
  }, [zone.id, speakCurrent]);

  const hearDavid = async () => {
    setHearing(true);
    const ok = await handleRef.current?.hear();
    if (!ok) davidSpeak(currentLine);
    window.setTimeout(() => setHearing(false), 1400);
  };

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    setVoiceEnabled(next);
    if (!next) window.speechSynthesis?.cancel();
  };

  const enterFloor = () => {
    setFloorMode(true);
    setShowRegister(false);
  };

  const exitFloor = () => {
    setFloorMode(false);
    setShowRegister(false);
  };

  useEffect(() => {
    if (!floorMode) return;
    const previousOverflow = document.body.style.overflow;
    const previousTouchAction = document.body.style.touchAction;
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.touchAction = previousTouchAction;
    };
  }, [floorMode]);

  return (
    <main className={`min-h-screen overflow-x-hidden bg-[#030812] text-[#f4e8c9] ${floorMode ? "h-[100dvh] overflow-hidden" : ""}`} data-testid="manus-eh2" data-floor-mode={floorMode ? "true" : "false"}>
      <section className="relative z-10 border-b border-[#e2c78a]/20 bg-[#030812] px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#e2c78a]/70">EH2-MANUS · DAVID HOSTED</p>
          <button type="button" onClick={toggleVoice} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-[#e2c78a]/40 bg-[#081426]/80 px-3 text-[10px] uppercase tracking-[0.14em] text-[#f4e8c9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c78a]" aria-pressed={voiceOn}>
            <Volume2 className="h-4 w-4" /> {voiceOn ? "DAVID voice" : "Text only"}
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-3 pt-4 sm:px-8 sm:pt-7" aria-label="Arrival film and exhibition sequence">
        <div className="overflow-hidden rounded-2xl border border-[#e2c78a]/45 bg-[#050d19] shadow-[0_0_90px_rgba(5,18,35,0.9)]">
          <div className="relative min-h-[600px] bg-black sm:min-h-[700px]">
            <video key={selectedFilm.src} className="absolute inset-0 h-full w-full object-cover" src={selectedFilm.src} autoPlay muted loop playsInline controls preload="metadata" aria-label={`${selectedFilm.label} exhibition film`} />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(3,8,18,0.72),transparent_28%,transparent_55%,rgba(3,8,18,0.92)),linear-gradient(90deg,rgba(3,8,18,0.72),transparent_45%,rgba(3,8,18,0.28))]" />
            <div className="absolute inset-x-4 top-8 sm:left-10 sm:right-auto sm:top-12">
              {isArrivalFilm ? <>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#e2c78a]">Arrival portal · Deep look-back</p>
                <h1 className="mt-3 font-heading text-4xl leading-none text-[#fff1c8] drop-shadow-[0_3px_18px_rgba(0,0,0,0.8)] sm:text-7xl">La Menara</h1>
                <p className="mt-2 font-heading text-lg italic text-[#e2c78a] sm:text-2xl">The Remarkable Relays</p>
                <p className="mt-3 max-w-sm text-xs uppercase tracking-[0.18em] text-[#f4e8c9]/80">An Infrastructure Odyssey · Episode 1 · 10,000 BCE</p>
              </> : <>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#e2c78a]">The relay sequence</p>
                <h1 className="mt-3 font-heading text-4xl leading-none text-[#fff1c8] drop-shadow-[0_3px_18px_rgba(0,0,0,0.8)] sm:text-7xl">{selectedFilm.label}</h1>
                <p className="mt-3 max-w-sm text-xs uppercase tracking-[0.18em] text-[#f4e8c9]/80">{selectedFilm.sublabel} · An Infrastructure Odyssey</p>
              </>}
            </div>
            <div className="absolute inset-x-4 bottom-16 sm:bottom-20 sm:left-10 sm:right-10">
              <div className="max-w-2xl border-l-2 border-[#e2c78a] pl-4 sm:pl-5">
                <p className="font-heading text-lg leading-snug text-[#fff1c8] sm:text-2xl">{isArrivalFilm ? "Look back. Then enter the story at Fire." : `${selectedFilm.label} carries the story forward.`}</p>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#f4e8c9]/80">{isArrivalFilm ? "Planetary formation and the ages before settlement are the deep prelude. At 10,000 BCE, Fire becomes Relay One and the forward journey begins." : "Stay with the environment before moving to the next relay. Each room is a chapter in the manuscript."}</p>
              </div>
              {isArrivalFilm ? <div className="mt-5 grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
                {["Deep look-back", "10,000 BCE start", "12 relays forward"].map((stat) => <div key={stat} className="border border-[#e2c78a]/35 bg-[#030812]/70 px-2 py-2 text-center backdrop-blur-sm"><p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#e2c78a]">{stat}</p></div>)}
              </div> : null}
            </div>
          </div>
          <div className="border-t border-[#e2c78a]/20 bg-[#061120] px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2"><Film className="h-4 w-4 shrink-0 text-[#e2c78a]" /><p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#e2c78a]/75">The authored film sequence</p><span className="ml-auto rounded-full border border-[#e2c78a]/30 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#d7c9a7]/75">{selectedFilm.label}</span></div>
          </div>
          <div className="border-t border-[#e2c78a]/20 bg-[#061120] p-3 sm:p-4">
            <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Exhibition film sequence">
              {EXHIBITION_FILMS.map((film) => (
                <button key={film.id} type="button" onClick={() => setSelectedFilmId(film.id)} className={`min-w-[118px] rounded-lg border px-3 py-2 text-left transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c78a] ${selectedFilm.id === film.id ? "border-[#e2c78a] bg-[#b98c3d]/20" : "border-[#e2c78a]/20 bg-[#071426]"}`} aria-pressed={selectedFilm.id === film.id}>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-[#e2c78a]/75">{film.sublabel}</span>
                  <span className="mt-1 block text-xs text-[#f4e8c9]/85">{film.label}</span>
                </button>
              ))}
            </div>
            <button type="button" onClick={enterFloor} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#5ab6c8]/45 bg-[#0b2a3b]/60 px-3 text-xs uppercase tracking-[0.16em] text-[#bde9ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5ab6c8]"><Play className="h-4 w-4" /> Enter the 3D floor</button>
          </div>
        </div>
      </section>

      {floorMode ? <section ref={walkSectionRef} className="fixed inset-0 z-[80] h-[100dvh] w-screen bg-[#030812]" aria-label="Full-screen three-dimensional exhibition walkthrough">
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#e2c78a]/20 bg-[#050d19]/95 px-3 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur-md sm:px-5">
            <div className="flex min-w-0 items-center gap-2">
              <Compass className="h-4 w-4 shrink-0 text-[#e2c78a]" />
              <div className="min-w-0">
                <p className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-[#e2c78a]/75">La Menara · Exhibition floor</p>
                <p className="truncate font-heading text-sm text-[#fff1c8]">{currentTitle}</p>
              </div>
            </div>
            <button type="button" onClick={exitFloor} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-[#e2c78a]/35 bg-[#081426]/85 px-3 text-[10px] uppercase tracking-[0.15em] text-[#f4e8c9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c78a]" aria-label="Exit exhibition floor">
              <X className="h-4 w-4" /> Exit floor
            </button>
          </div>

          <div
            className="relative min-h-0 flex-1 bg-[#071422]"
            onPointerDown={(event) => setDragStart({ x: event.clientX, y: event.clientY })}
            onPointerUp={(event) => {
              if (!dragStart) return;
              handleRef.current?.look(event.clientX - dragStart.x, event.clientY - dragStart.y);
              setDragStart(null);
            }}
          >
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="manus-eh2-canvas" aria-label="Interactive first-person exhibition walk" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(3,8,18,0.38),transparent_24%,transparent_76%,rgba(3,8,18,0.38)),linear-gradient(0deg,rgba(3,8,18,0.62),transparent_32%,rgba(3,8,18,0.08))]" />
            <div className="pointer-events-none absolute left-3 top-3 max-w-[78%] rounded-lg border border-[#e2c78a]/25 bg-[#030812]/65 px-3 py-2 backdrop-blur-sm sm:left-5 sm:top-5 sm:max-w-xl">
              <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-[#e2c78a]/75">DAVID / orientation</p>
              <p className="mt-1 text-xs leading-relaxed text-[#f4e8c9]/90">{currentLine}</p>
              {zone.controlledRoomId ? <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#9bdde4]/80">BIM {zone.controlledRoomId} · {zone.waypointId} {zone.thresholdId ? `· ${zone.thresholdId}` : ""}</p> : null}
            </div>
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3 sm:bottom-5 sm:left-5 sm:right-5">
              <div className="rounded-lg border border-[#e2c78a]/25 bg-[#030812]/70 px-3 py-2 backdrop-blur-sm">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#d7c9a7]/70">Route</p>
                <p className="mt-1 text-xs text-[#fff1c8]">Look back → 10,000 BCE → Relays 1–12</p>
              </div>
              <div className="hidden rounded-lg border border-[#e2c78a]/25 bg-[#030812]/70 px-3 py-2 text-right backdrop-blur-sm sm:block">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#d7c9a7]/70">Input</p>
                <p className="mt-1 text-xs text-[#fff1c8]">WASD / arrows / drag to look</p>
              </div>
            </div>
            {zone.id === "entrance" ? <button type="button" onClick={() => { setSelectedRelay(1); handleRef.current?.enterRelay(1); }} className="absolute bottom-16 left-1/2 z-10 min-h-11 -translate-x-1/2 rounded-full border border-orange-300/65 bg-[#030812]/75 px-4 text-[10px] uppercase tracking-[0.16em] text-[#fff1c8] shadow-lg backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 sm:bottom-5" aria-label="Select Relay 1 Fire">Enter Relay 01 · Fire</button> : null}
            {zone.id === "fire" ? <FireZonePanel branchId={fireBranch} openedCard={fireCard} onOpenCard={setFireCard} onCloseCard={() => setFireCard(null)} showAll={fireShowAll} onToggleAll={() => setFireShowAll((value) => !value)} dilemmaChoice={fireDilemma} onDilemmaChoice={setFireDilemma} visited={fireVisited} /> : null}
          </div>

          <div className="max-h-[42dvh] shrink-0 overflow-y-auto border-t border-[#e2c78a]/20 bg-[#061120] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:max-h-none sm:overflow-visible sm:p-4">
            <div className="mx-auto grid max-w-6xl gap-3 sm:grid-cols-[1fr_1fr]">
              <ControlPad handleRef={handleRef} />
              <div className="flex flex-col gap-2">
                <button type="button" onClick={hearDavid} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#e2c78a]/55 bg-[#b98c3d]/15 px-3 text-xs uppercase tracking-[0.14em] text-[#fff1c8] transition hover:bg-[#b98c3d]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c78a]">
                  {hearing ? <Pause className="h-4 w-4" /> : <Headphones className="h-4 w-4" />} {hearing ? "DAVID is speaking" : "Hear this station"}
                </button>
                <button type="button" onClick={() => setShowRegister((value) => !value)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#5ab6c8]/35 bg-[#0b2a3b]/35 px-3 text-xs uppercase tracking-[0.14em] text-[#bde9ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5ab6c8]">
                  <Map className="h-4 w-4" /> {showRegister ? "Hide relay register" : "Show relay register"}
                </button>
              </div>
            </div>
            {showRegister ? <div className="mx-auto mt-3 max-w-6xl border-t border-[#e2c78a]/15 pt-3"><HallRegister activeId={zone.id} /></div> : null}
            {zone.notice ? <p role="status" className="mx-auto mt-3 max-w-6xl border-t border-[#e2c78a]/15 pt-3 text-xs text-[#f4e8c9]/80">{zone.notice}</p> : null}
          </div>
        </div>
      </section> : <section ref={walkSectionRef} className="mx-auto max-w-6xl px-3 py-4 sm:px-8" aria-label="Three-dimensional exhibition walkthrough">
        <div className="overflow-hidden rounded-2xl border border-[#e2c78a]/35 bg-[#050d19] shadow-[0_0_60px_rgba(5,18,35,0.8)]">
          <div className="flex items-center justify-between gap-3 border-b border-[#e2c78a]/20 bg-[#08182a] px-3 py-2 sm:px-4">
            <div className="flex min-w-0 items-center gap-2">
              <Compass className="h-4 w-4 shrink-0 text-[#e2c78a]" />
              <div className="min-w-0">
                <p className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-[#e2c78a]/75">Walk the floor</p>
                <p className="truncate font-heading text-sm text-[#fff1c8]">{currentTitle}</p>
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-[#5ab6c8]/40 bg-[#0b2a3b] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#9bdde4]">{walkReady ? "3D live" : "Loading"}</span>
          </div>

          <div
            className="relative h-[52vh] min-h-[340px] max-h-[640px] bg-[#071422]"
            onPointerDown={(event) => setDragStart({ x: event.clientX, y: event.clientY })}
            onPointerUp={(event) => {
              if (!dragStart) return;
              handleRef.current?.look(event.clientX - dragStart.x, event.clientY - dragStart.y);
              setDragStart(null);
            }}
          >
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="manus-eh2-canvas" aria-label="Interactive first-person exhibition walk" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(3,8,18,0.38),transparent_24%,transparent_76%,rgba(3,8,18,0.38)),linear-gradient(0deg,rgba(3,8,18,0.62),transparent_32%,rgba(3,8,18,0.08))]" />
            <div className="pointer-events-none absolute left-3 top-3 max-w-[75%] rounded-lg border border-[#e2c78a]/25 bg-[#030812]/65 px-3 py-2 backdrop-blur-sm sm:left-5 sm:top-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-[#e2c78a]/75">DAVID / orientation</p>
              <p className="mt-1 text-xs leading-relaxed text-[#f4e8c9]/90">{currentLine}</p>
              {zone.controlledRoomId ? <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#9bdde4]/80">BIM {zone.controlledRoomId} · {zone.waypointId} {zone.thresholdId ? `· ${zone.thresholdId}` : ""}</p> : null}
            </div>
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3 sm:bottom-5 sm:left-5 sm:right-5">
              <div className="rounded-lg border border-[#e2c78a]/25 bg-[#030812]/70 px-3 py-2 backdrop-blur-sm">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#d7c9a7]/70">Route</p>
                <p className="mt-1 text-xs text-[#fff1c8]">Look back → 10,000 BCE → Relays 1–12</p>
              </div>
              <div className="hidden rounded-lg border border-[#e2c78a]/25 bg-[#030812]/70 px-3 py-2 text-right backdrop-blur-sm sm:block">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#d7c9a7]/70">Input</p>
                <p className="mt-1 text-xs text-[#fff1c8]">WASD / arrows / drag to look</p>
              </div>
            </div>
            {zone.id === "fire" ? <FireZonePanel branchId={fireBranch} openedCard={fireCard} onOpenCard={setFireCard} onCloseCard={() => setFireCard(null)} showAll={fireShowAll} onToggleAll={() => setFireShowAll((value) => !value)} dilemmaChoice={fireDilemma} onDilemmaChoice={setFireDilemma} visited={fireVisited} /> : null}
          </div>

          <div className="grid gap-3 border-t border-[#e2c78a]/20 bg-[#061120] p-3 sm:grid-cols-[1fr_1fr] sm:p-4">
            <ControlPad handleRef={handleRef} />
            <div className="flex flex-col gap-2">
              <button type="button" onClick={hearDavid} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#e2c78a]/55 bg-[#b98c3d]/15 px-3 text-xs uppercase tracking-[0.14em] text-[#fff1c8] transition hover:bg-[#b98c3d]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c78a]">
                {hearing ? <Pause className="h-4 w-4" /> : <Headphones className="h-4 w-4" />} {hearing ? "DAVID is speaking" : "Hear this station"}
              </button>
              <button type="button" onClick={() => setShowRegister((value) => !value)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#5ab6c8]/35 bg-[#0b2a3b]/35 px-3 text-xs uppercase tracking-[0.14em] text-[#bde9ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5ab6c8]">
                <Map className="h-4 w-4" /> {showRegister ? "Hide relay register" : "Show relay register"}
              </button>
            </div>
          </div>

          {showRegister ? <div className="border-t border-[#e2c78a]/15 px-3 py-3 sm:px-4"><HallRegister activeId={zone.id} /></div> : null}
          {zone.notice ? <p role="status" className="border-t border-[#e2c78a]/15 px-3 py-3 text-xs text-[#f4e8c9]/80 sm:px-4">{zone.notice}</p> : null}
        </div>
      </section>}

    </main>
  );
}
