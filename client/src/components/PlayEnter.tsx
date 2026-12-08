import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Brain, Dices, Flame, Swords } from "lucide-react";
import { RELAYS } from "@shared/gameData";
import { exploreIntro } from "@shared/questDoorFilms";
import { PROGRESS_EVENT } from "@shared/playerProgress";
import { ContinueBanner } from "@/components/ContinueBanner";
import { loadEnterPlace, loadLastEarn } from "@/lib/enterLoop";
import { useLitRelays, useSharedDiscoveryXp } from "@/lib/sharedProgress";
import { useT } from "@/contexts/LanguageContext";

const PATHWAYS = [
  {
    id: "classic",
    name: "Classic Explorer",
    ages: "Ages 8–14",
    cta: "Quick play",
    href: "/explore/1",
    blurb: "Tap the twelve relays. Fire is first.",
    icon: Flame,
    accent: "#f87171",
  },
  {
    id: "spinner",
    name: "Relay Spinner",
    ages: "Ages 8–10",
    cta: "Spin to play",
    href: "/explore/spinner",
    blurb: "Pull the lever and collect a relay.",
    icon: Dices,
    accent: "#60a5fa",
  },
  {
    id: "dungeon",
    name: "Dungeon Crawl",
    ages: "Ages 10–12",
    cta: "Enter the dungeon",
    href: "/explore/dungeon",
    blurb: "Room by room, with DAVID.",
    icon: Swords,
    accent: "#34d399",
  },
  {
    id: "grey",
    name: "Grey Matter",
    ages: "Ages 12–14",
    cta: "Begin",
    href: "/explore/greymatter",
    blurb: "Earn the twelve relay powers.",
    icon: Brain,
    accent: "#c4b5fd",
  },
] as const;

/** Four live doors. Players reach the existing routes as play. */
export function PlayPathwayChooser() {
  const t = useT();
  return (
    <section data-testid="play-pathway-chooser" aria-labelledby="play-pathway-title" className="mx-auto w-full max-w-6xl">
      <h2 id="play-pathway-title" className="font-heading text-lg tracking-wide text-amber-50 md:text-2xl">
        {t("explorer.choosePathway")}
      </h2>
      <p className="mt-1 text-sm text-amber-100/80">{t("explorer.agesSubtitle")}</p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {PATHWAYS.map((pathway) => {
          const Icon = pathway.icon;
          return (
            <Link
              key={pathway.id}
              href={pathway.href}
              data-testid={`play-pathway-${pathway.id}`}
              aria-label={`${pathway.name}, ${pathway.ages}, ${pathway.cta}`}
              className="flex min-h-16 items-center gap-3 rounded-xl border px-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              style={{ borderColor: `${pathway.accent}99`, background: `linear-gradient(90deg, ${pathway.accent}22, #07111f)` }}
            >
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg"
                style={{ background: `${pathway.accent}24`, color: pathway.accent }}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-heading text-base text-amber-50">{pathway.name}</span>
                <span className="mt-0.5 block font-mono text-[11px] text-amber-100/70">{pathway.ages}</span>
                <span className="block text-sm text-slate-200">{pathway.blurb}</span>
              </span>
              <span
                className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 text-xs font-heading text-amber-50"
                style={{ background: `${pathway.accent}28` }}
              >
                {pathway.cta}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/** Youth introductions, before any reading. */
export function WatchBeforeYouPlay() {
  const t = useT();
  const films = [exploreIntro("spinner"), exploreIntro("dungeon"), exploreIntro("grey")];
  return (
    <section data-testid="watch-before-you-play" aria-labelledby="watch-before-title" className="mx-auto mt-6 w-full max-w-6xl">
      <p className="text-[10px] tracking-[0.3em] uppercase text-amber-200/70">{t("home.watchBefore")}</p>
      <h2 id="watch-before-title" className="mt-1 font-heading text-lg text-amber-50 md:text-2xl">
        {t("home.youthVideos")}
      </h2>
      <p className="mt-1 max-w-xl text-sm text-amber-100/75">
        Narrated introductions for the live pathways — Relay Spinner, Dungeon Crawl, and Grey Matter.
      </p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {films.map((film) => (
          <figure key={film.id} className="overflow-hidden rounded-xl border border-amber-200/35 bg-black" data-testid={`youth-intro-${film.id}`}>
            <video
              src={film.src}
              controls
              playsInline
              preload="none"
              aria-label={film.title}
              className="aspect-video w-full bg-black"
            />
            <figcaption className="px-3 py-2">
              <span className="block font-heading text-sm text-amber-50">{film.title}</span>
              <span className="block text-xs text-amber-100/70">{film.duration}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/**
 * Exhibition enter, spoken as the card gallery.
 * The pots are the relay cards a player collects.
 */
export function ICardsGalleryEnter() {
  return (
    <section data-testid="icards-gallery-enter" aria-labelledby="icards-gallery-title" className="mx-auto mt-6 w-full max-w-6xl">
      <div className="rounded-xl border border-amber-300/50 bg-[#140e0a] px-3 py-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="icards-gallery-title" className="font-heading text-lg text-amber-50">
              iCards gallery
            </h2>
            <p className="mt-1 text-sm text-amber-100/85">Play the pots. Collect the iCards.</p>
          </div>
          <Link
            href="/cards"
            data-testid="icards-gallery-open"
            className="inline-flex min-h-11 items-center rounded-lg border border-amber-300/60 px-3 font-heading text-sm text-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            Open the gallery
          </Link>
        </div>
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Relay pots">
          {RELAYS.map((relay) => (
            <li key={relay.number}>
              <Link
                href={`/explore/${relay.number}`}
                data-testid={`icard-pot-${relay.number}`}
                className="flex min-h-16 flex-col items-center justify-center rounded-lg border border-amber-200/30 bg-black/40 px-1 py-2 text-center text-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <span className="text-xl" aria-hidden="true">{relay.emoji}</span>
                <span className="mt-1 text-[10px] leading-tight">{relay.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function useEnterReturn() {
  const [place, setPlace] = useState(loadEnterPlace);
  const [earn, setEarn] = useState(loadLastEarn);
  useEffect(() => {
    const refresh = () => {
      setPlace(loadEnterPlace());
      setEarn(loadLastEarn());
    };
    refresh();
    window.addEventListener(PROGRESS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return { place, earn };
}

/**
 * Arrive, then the saved earn and the scoreboard.
 * Choose stays one step away, so the first paint has one action.
 */
export function PlayEnter({ choose }: { choose?: ReactNode }) {
  const { place, earn } = useEnterReturn();
  const xp = useSharedDiscoveryXp();
  const relays = useLitRelays().size;
  const returning = Boolean(place);
  const promise = returning
    ? `You are an Explorer in the Reality Engine. Carry on from ${place?.detail ?? "Fire"}.`
    : "You are an Explorer in the Reality Engine. Choose how you play.";

  return (
    <div data-testid="play-enter" className="relative z-10 mx-auto w-full max-w-xl px-3 pb-4 pt-6">
      <p data-testid="arrive-promise" className="text-center font-heading text-xl leading-snug text-amber-50">
        {promise}
      </p>
      <p data-testid="see-scoreboard" className="mt-3 text-center font-mono text-sm text-amber-100">
        {relays} of 12 relays · {xp.toLocaleString("en-GB")} XP
      </p>
      {earn ? (
        <p data-testid="earn-receipt" className="mt-3 text-center text-base text-amber-200">
          You got the {earn.card} card. {earn.xp.toLocaleString("en-GB")} XP.
        </p>
      ) : null}
      <div className="mx-auto mt-4 max-w-md">
        {returning ? <ContinueBanner /> : choose}
      </div>
      {false ? (
        <>
          <PlayPathwayChooser />
          <WatchBeforeYouPlay />
          <ICardsGalleryEnter />
        </>
      ) : null}
    </div>
  );
}
