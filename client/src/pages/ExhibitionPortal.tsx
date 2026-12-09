import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  CLOSE_PATH,
  EPISODE_ONE,
  FILM_LABEL,
  FILM_SRC,
  FIRE_HALL_PATH,
  HALL_CARDS,
  LATER_EPISODES,
  PLATE_SRC,
  RECEIVED_ZERO,
  V6_INTRO,
  ZERO_IS_NOT_A_HALL,
  turnFromHall,
  v6HeldClips,
  type HallCard,
  type ReturnTurn,
} from "@shared/exhibitionPortal";
import {
  EARLIER_CUTS,
  LA_MENARA_PAGES,
  LA_MENARA_PROLOGUE,
  LA_MENARA_PUBLIC_SRC,
  LA_MENARA_RELAYS,
  LA_MENARA_SAME_ORIGIN_NOTE,
  LA_MENARA_SRC,
  LA_MENARA_TITLE,
  LA_MENARA_TORUS,
  laMenaraPageHref,
} from "@shared/laMenara";
import { ArrivalHall } from "@/components/ArrivalHall";
import { Eh1ImmersiveHall } from "@/components/Eh1ImmersiveHall";
import { ExhibitionClip } from "@/components/ExhibitionClip";
import { ExhibitionDavidHost } from "@/components/ExhibitionDavidHost";
import { EXHIBITION_OPENING_TYPE, EXHIBITION_PLATE_TYPE } from "@/components/ExplorerVideo";
import { PlanetOpening } from "@/components/PlanetOpening";
import { PortalWalkFirst } from "@/components/PortalWalkFirst";
import { beginHallStoryForPath } from "@/lib/hallStory";
import { beginFireBedFromGesture } from "@/lib/firePlayback";
import { absoluteDocumentHref, manuscriptFileHref, manuscriptOpeningDocument } from "@shared/manuscriptOpen";

type Sound = "idle" | "on" | "blocked" | "failed";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return reduced;
}

function formatFilmTime(totalSeconds: number): string {
  const whole = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function DocumentLink({ href, children, testId }: { href: string; children: ReactNode; testId: string }) {
  const label = typeof children === "string" ? children : href;
  function openWithFeedback(event: MouseEvent<HTMLAnchorElement>) {
    if (!manuscriptFileHref(href)) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const opened = window.open("", "_blank");
    if (!opened) return;
    event.preventDefault();
    const absolute = absoluteDocumentHref(href, window.location.origin);
    opened.document.write(manuscriptOpeningDocument(absolute, label));
    opened.document.close();
    try {
      opened.opener = null;
    } catch {
      /* The new tab can already be sealed. */
    }
  }
  return (
    <a
      href={href}
      data-testid={testId}
      target="_blank"
      rel="noopener noreferrer"
      onClick={openWithFeedback}
      className="mt-0 block text-amber-50 underline decoration-amber-200/50 underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
      style={EXHIBITION_OPENING_TYPE}
    >
      {children}
    </a>
  );
}

function HallButton({ hall, onReturn }: { hall: HallCard; onReturn: (id: string) => void }) {
  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-amber-50" style={EXHIBITION_PLATE_TYPE}>{`${hall.number} · ${hall.name}`}</span>
        <span className="mt-0.5 block text-amber-100/80" style={EXHIBITION_PLATE_TYPE}>{`${hall.plate} · ${hall.when}`}</span>
        <span className="mt-1 block text-amber-50" style={EXHIBITION_PLATE_TYPE}>
          {hall.id === "fire"
            ? "Open the live hall and its harnessed discoveries."
            : hall.id === "tree"
              ? "Open the live Tree hall."
              : hall.href === CLOSE_PATH
                ? "Open the epilogue."
                : "Open the hall."}
        </span>
      </span>
    </>
  );
  const className =
    "flex min-h-16 w-full touch-manipulation items-center gap-3 rounded-xl border px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 border-amber-300/80 bg-[#2a140c]";

  if (hall.href) {
    return (
      <Link
        href={hall.href}
        data-testid={`portal-hall-${hall.id}`}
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
    <button type="button" data-testid={`portal-hall-${hall.id}`} className={className} onClick={() => onReturn(hall.id)}>
      {body}
    </button>
  );
}

function ReturnNotice({ notice, onClose }: { notice: ReturnTurn; onClose: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, [notice.station]);

  return (
    <div role="status" data-testid="portal-return" className="rounded-xl border border-amber-300/50 bg-[#102033] p-3">
      <h2 ref={headingRef} tabIndex={-1} className="text-amber-50 focus:outline-none" style={EXHIBITION_PLATE_TYPE}>
        {notice.title}
      </h2>
      <p className="mt-1 text-amber-50" style={EXHIBITION_PLATE_TYPE}>{notice.body}</p>
      <button
        type="button"
        onClick={onClose}
        className="mt-3 inline-flex min-h-11 touch-manipulation items-center justify-center rounded-lg border border-amber-300/50 px-3 text-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
        style={EXHIBITION_PLATE_TYPE}
      >
        Stay on the floor
      </button>
    </div>
  );
}

export default function ExhibitionPortal() {
  const [, navigate] = useLocation();
  const eh2 = window.location.pathname === "/portal/eh2";
  const reduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState<Sound>("idle");
  const [second, setSecond] = useState(0);
  const [notice, setNotice] = useState<ReturnTurn | null>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    void import("./HallWalk");
  }, []);

  useEffect(() => {
    const station = new URLSearchParams(window.location.search).get("station");
    if (!station) return;
    const turn = turnFromHall(station);
    if (turn.kind === "hall") {
      if (turn.path === FIRE_HALL_PATH) beginFireBedFromGesture();
      navigate(turn.path);
      return;
    }
    if (turn.kind === "return") setNotice(turn);
  }, [navigate]);

  function resetToZero() {
    videoRef.current?.pause();
    setNotice(null);
    setSound("idle");
    setSecond(0);
    setRun((value) => value + 1);
  }

  function hearFilm() {
    const video = videoRef.current;
    if (!video) {
      setSound("blocked");
      return;
    }
    video.muted = false;
    video.volume = 1;
    const pending = video.play();
    if (pending && typeof pending.then === "function") {
      pending.then(() => setSound("on")).catch(() => setSound("blocked"));
    } else {
      setSound("on");
    }
  }

  function chooseHall(id: string) {
    const turn = turnFromHall(id);
    if (turn.kind === "return") setNotice(turn);
  }

  const held = v6HeldClips();

  if (!eh2) {
    return (
      <div className="eh1-immersive-page bg-[#1a1612]" data-testid="portal-cut" data-eh1="immersive">
        <Eh1ImmersiveHall />
      </div>
    );
  }

  return (
    <div className="mobile-content-pad min-h-screen overflow-x-hidden bg-[#050912] text-amber-50" data-testid="portal-cut">
      <div className="mx-auto max-w-5xl">
        {eh2 ? <ExhibitionDavidHost /> : null}
        {notice ? (
          <div className="px-3 pb-3">
            <ReturnNotice notice={notice} onClose={() => setNotice(null)} />
          </div>
        ) : null}

        <ArrivalHall
          lead={
            <>
              <p className="text-amber-50" style={EXHIBITION_OPENING_TYPE} data-testid="portal-episode-1">
                {`Episode ${EPISODE_ONE.id} · ${EPISODE_ONE.title}`}
              </p>
              <p className="text-amber-50" style={EXHIBITION_OPENING_TYPE}>{EPISODE_ONE.line}</p>
            </>
          }
        />

        <PortalWalkFirst />

        <p className="px-1 text-amber-50" style={EXHIBITION_OPENING_TYPE} data-testid="portal-cut-line">
          The twelve halls open. The Fractal Connector is the epilogue. The planet remains the zero.
        </p>

        <PlanetOpening
          reduced={reduced}
          run={run}
          halls={HALL_CARDS}
          onPhase={() => undefined}
          onRisen={() => undefined}
          onReset={resetToZero}
          onReturn={chooseHall}
          state={<p className="text-amber-100" style={EXHIBITION_OPENING_TYPE}>{EPISODE_ONE.state}</p>}
          below={
            <div className="mt-2">
              <p className="text-amber-100" style={EXHIBITION_OPENING_TYPE}>
                The prologue names the well. It is not a hall, and it is not the arrival.
              </p>
              <DocumentLink href={laMenaraPageHref(LA_MENARA_PROLOGUE.page)} testId="portal-manuscript-prologue">
                {LA_MENARA_PROLOGUE.title}
              </DocumentLink>
            </div>
          }
        />

        <div className="px-1 pb-8">
              <details className="mt-4 rounded-xl border border-amber-200/30 px-3 py-2" data-testid="portal-manuscript-drawer">
                <summary className="min-h-11 cursor-pointer font-heading text-amber-50" style={EXHIBITION_PLATE_TYPE}>Manuscript of the halls</summary>
              <ol className="mt-4 space-y-4" data-testid="portal-manuscript-relays">
                {LA_MENARA_RELAYS.map((relay) => {
                  const hall = HALL_CARDS.find((card) => card.id === relay.id);
                  if (!hall) return null;
                  return (
                    <li key={relay.id} data-testid={`portal-manuscript-${relay.id}`}>
                      <DocumentLink href={laMenaraPageHref(relay.page)} testId={`portal-manuscript-page-${relay.id}`}>
                        {`${relay.mark} · ${relay.name}`}
                      </DocumentLink>
                      <p className="text-amber-50" style={EXHIBITION_PLATE_TYPE}>{relay.sunTzu}</p>
                      <div className="mt-2">
                        <HallButton hall={hall} onReturn={chooseHall} />
                      </div>
                    </li>
                  );
                })}
              </ol>

              <section className="mt-6" aria-label={LA_MENARA_TITLE} data-testid="portal-manuscript">
                <p className="text-amber-100" style={EXHIBITION_OPENING_TYPE}>
                  Manuscript of the halls above. The door for each relay is the hall button, not this file.
                </p>
                <DocumentLink href={LA_MENARA_PUBLIC_SRC} testId="portal-manuscript-file">
                  {LA_MENARA_TITLE}
                </DocumentLink>
                <p className="portal-page-line text-amber-100" style={EXHIBITION_OPENING_TYPE} data-testid="portal-manuscript-pages">
                  {`${LA_MENARA_PAGES} pages. 28 March 2026.`}
                </p>
                <DocumentLink href={LA_MENARA_SRC} testId="portal-manuscript-same-origin">
                  {LA_MENARA_SAME_ORIGIN_NOTE}
                </DocumentLink>
              </section>

              <section className="mt-6" data-testid="portal-manuscript-torus">
                <DocumentLink href={laMenaraPageHref(LA_MENARA_TORUS.page)} testId="portal-manuscript-torus-page">
                  {`${LA_MENARA_TORUS.mark} · ${LA_MENARA_TORUS.name}`}
                </DocumentLink>
                <p className="text-amber-50" style={EXHIBITION_PLATE_TYPE}>{LA_MENARA_TORUS.sunTzu}</p>
                <Link
                  href={CLOSE_PATH}
                  data-testid="portal-torus-epilogue"
                  className="mt-2 flex min-h-16 w-full touch-manipulation items-center rounded-xl border border-amber-300/80 bg-[#2a140c] px-3 py-2 text-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                  style={EXHIBITION_PLATE_TYPE}
                >
                  Open the epilogue.
                </Link>
              </section>

              <section className="mt-6" data-testid="portal-earlier-cuts" aria-label="Earlier cuts">
                <h2 className="text-amber-50" style={EXHIBITION_PLATE_TYPE}>Earlier cuts</h2>
                <ul className="mt-2 space-y-3">
                  {EARLIER_CUTS.map((cut) => (
                    <li key={cut.id}>
                      <DocumentLink href={cut.href} testId={`portal-earlier-${cut.id}`}>
                        {cut.label}
                      </DocumentLink>
                      <p className="text-amber-100" style={EXHIBITION_PLATE_TYPE}>{cut.note}</p>
                    </li>
                  ))}
                </ul>
              </section>
              </details>

              <figure className="mt-6 min-w-0">
                <img
                  src={PLATE_SRC}
                  width={1170}
                  height={2532}
                  alt="Issued exhibition plate, shown whole: the 50,000 square foot floor plan, the thirteen hall cards, and the vision board."
                  data-testid="portal-plate"
                  className="mx-auto h-auto w-full max-w-[28rem] rounded-xl border border-amber-300/40"
                />
                <figcaption className="mt-2 text-amber-50" style={EXHIBITION_PLATE_TYPE}>
                  The plate is shown whole, as issued.
                </figcaption>
              </figure>

              <div className="mt-4">
                <ExhibitionClip clip={V6_INTRO} testId="portal-v6-intro" />
                <ExhibitionClip clip={V6_INTRO} testId="portal-v6-floor" />
              </div>

              <div className="mt-4 space-y-3" data-testid="portal-held-plaques">
                {held.map((clip) => (
                  <ExhibitionClip key={clip.id} clip={clip} testId={`portal-held-${clip.id}`} />
                ))}
              </div>

              <p className="mt-6 text-amber-50" style={EXHIBITION_PLATE_TYPE} data-testid="portal-zero-placement">
                {RECEIVED_ZERO}
              </p>
              <p className="mt-2 text-amber-100" style={EXHIBITION_PLATE_TYPE}>{ZERO_IS_NOT_A_HALL}</p>

              <div className="mt-4 space-y-2" data-testid="portal-later-episodes">
                {LATER_EPISODES.map((episode) => (
                  <p key={episode.id} data-testid={`portal-episode-${episode.id}`} className="text-amber-100/85" style={EXHIBITION_PLATE_TYPE}>
                    <span className="block text-amber-50">{`Episode ${episode.id} · ${episode.title}`}</span>
                    <span className="block">{episode.line}</span>
                    <span className="block">{episode.state}</span>
                  </p>
                ))}
              </div>
        </div>

        <section aria-label={FILM_LABEL} data-testid="portal-film-stage" className="px-3 pb-10">
          <p className="text-amber-50" style={EXHIBITION_PLATE_TYPE}>{FILM_LABEL}</p>
          <video
            ref={videoRef}
            data-testid="portal-film"
            src={FILM_SRC}
            playsInline
            controls
            preload="none"
            aria-label={FILM_LABEL}
            className="mt-3 aspect-video w-full rounded-xl bg-black"
            onPlaying={() => setSound("on")}
            onError={() => setSound("failed")}
            onTimeUpdate={(event) => {
              const next = Math.floor(event.currentTarget.currentTime);
              setSecond((prev) => (prev === next ? prev : next));
            }}
          />
          <p className="mt-2 text-amber-50" style={EXHIBITION_PLATE_TYPE} data-testid="portal-film-time">
            {`${formatFilmTime(second)} / 0:24`}
          </p>
          <button
            type="button"
            data-testid="portal-hear-film"
            onClick={hearFilm}
            className="mt-2 inline-flex min-h-12 touch-manipulation items-center justify-center rounded-xl border border-amber-300/70 px-4 text-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            style={EXHIBITION_PLATE_TYPE}
          >
            {sound === "on" ? "The issued soundtrack is playing." : "Play FILM-0201"}
          </button>
        </section>
      </div>
    </div>
  );
}
