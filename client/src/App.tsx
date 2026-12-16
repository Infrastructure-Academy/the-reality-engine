import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Router as WouterRouter, Switch, useLocation } from "wouter";
import { useBrowserLocation } from "wouter/use-browser-location";
import { normaliseQuestPath } from "@shared/questPaths";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { BottomTabBar } from "./components/BottomTabBar";
import { InstallBanner } from "./components/InstallBanner";
import { GamepadIndicator } from "./components/GamepadIndicator";
import { DiscoveryHints } from "./components/DiscoveryHints";
import { NetworkBar } from "./components/NetworkBar";
import { EyeOpenAnimation } from "./components/EyeOpenAnimation";
import { lazy, Suspense, useEffect, useRef, type ComponentType } from "react";
import { QuestInstrumentBay } from "./components/QuestInstruments";
import { QUEST_GA_MEASUREMENT_ID, QUEST_PUBLIC_URL } from "@/const";
import { FIRE_AMBIENCE_BED_ID, FIRE_AMBIENCE_BED_SRC, FIRE_STORY_BED_ID, FIRE_STORY_BED_SRC } from "@/lib/firePlayback";
import { DoorFilmHost } from "@/components/DoorFilmHost";
import { PortalTeaserHost } from "@/components/PortalTeaserHost";

// ─── Eagerly loaded (critical path) ───
import Home from "./pages/Home";
import ExplorerRelay from "./pages/ExplorerRelay";
// Spinner is on the critical path. A lazy chunk that imports this entry
// can stay pending on iPhone Safari, so /explore/spinner never leaves
// "LOADING MODULE...". Home's Play control opens this route.
import RelaySpinner from "./pages/RelaySpinner";
// The exhibition portal is opened from the landing. Keep it on the
// first load so iPhone Safari does not wait on a lazy chunk.
import ExhibitionPortal from "./pages/ExhibitionPortal";
import Eh1Walk from "./pages/Eh1Walk";
import ExhibitionClose from "./pages/ExhibitionClose";
import ManusExhibition from "./pages/ManusExhibition";
// iGO is opened from the bottom bar. A lazy chunk can stay pending on
// iPhone Safari and leave a dark shell, so this face loads with the app.
import IGOUmbrella from "./pages/IGOUmbrella";
import EH3Standalone from "./pages/EH3Standalone";
import EH3CollateralReel from "./pages/EH3CollateralReel";

// ─── Lazy loaded (heavy pages, code-split) ───
const FlightDeck = lazy(() => import("./pages/FlightDeck"));
const ScholarCreate = lazy(() => import("./pages/ScholarCreate"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const YodaControl = lazy(() => import("./pages/YodaControl"));
const Frameworks = lazy(() => import("./pages/Frameworks"));
const CardCollection = lazy(() => import("./pages/CardCollection"));
const GovernanceDeck = lazy(() => import("./pages/GovernanceDeck"));
const Synthesis = lazy(() => import("./pages/Synthesis"));
const MobileExplorer = lazy(() => import("./pages/MobileExplorer"));
const ChallengeLanding = lazy(() => import("./pages/ChallengeLanding"));
const NetworkDirectory = lazy(() => import("./pages/NetworkDirectory"));
const Journey = lazy(() => import("./pages/Journey"));
const MediaGallery = lazy(() => import("./pages/MediaGallery"));
const BridgeHub = lazy(() => import("./pages/BridgeHub"));
const Resources = lazy(() => import("./pages/Resources"));
const ExplorerSelect = lazy(() => import("./pages/ExplorerSelect"));
const DungeonCrawl = lazy(() => import("./pages/DungeonCrawl"));
const HallWalk = lazy(() => import("./pages/HallWalk"));
const GreyMatter = lazy(() => import("./pages/GreyMatter"));
const AppraisalQuestionnaire = lazy(() => import("./pages/AppraisalQuestionnaire"));
const Prologue = lazy(() => import("./pages/Prologue"));
const IgoAdmin = lazy(() => import("./pages/IgoAdmin"));

// ─── Loading fallback ───
function PageLoader() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-muted-foreground font-mono tracking-wider">LOADING MODULE...</p>
      </div>
    </div>
  );
}

function QuestAnalytics() {
  const [location] = useLocation();
  const skipFirst = useRef(true);
  useEffect(() => {
    if (skipFirst.current) {
      skipFirst.current = false;
      return;
    }
    const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtag !== "function") return;
    gtag("event", "page_view", {
      page_path: location,
      page_location: `${QUEST_PUBLIC_URL}${location}`,
      send_to: QUEST_GA_MEASUREMENT_ID,
    });
  }, [location]);
  return null;
}

function CaptureDoor({ page: Page }: { page: ComponentType }) {
  return (
    <>
      <div className="relative z-30 px-3 pt-3" data-door-host="asset-capture">
        <QuestInstrumentBay variant="capture" />
      </div>
      <Page />
    </>
  );
}

function useNormalisedLocation() {
  const [path, navigate] = useBrowserLocation();
  return [normaliseQuestPath(path), navigate] as [string, typeof navigate];
}

function QuestRoutes() {
  return (
    <>
      <QuestAnalytics />
      <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/eh3"} component={EH3Standalone} />
        <Route path={"/eh3/collateral"} component={EH3CollateralReel} />
        <Route path={"/explore"}>{() => <CaptureDoor page={ExplorerSelect} />}</Route>
        <Route path={"/explore/prologue"} component={Prologue} />
        <Route path={"/explore/spinner"}>{() => <CaptureDoor page={RelaySpinner} />}</Route>
        <Route path={"/explore/dungeon"}>{() => <CaptureDoor page={DungeonCrawl} />}</Route>
        <Route path={"/explore/greymatter"}>{() => <CaptureDoor page={GreyMatter} />}</Route>
        <Route path={"/explore/grey-matter"}>{() => <CaptureDoor page={GreyMatter} />}</Route>
        <Route path={"/explore/:relayNum"}>{() => <CaptureDoor page={ExplorerRelay} />}</Route>
        <Route path={"/flight-deck"}>{() => <CaptureDoor page={FlightDeck} />}</Route>
        <Route path={"/create"}>{() => <CaptureDoor page={ScholarCreate} />}</Route>
        <Route path={"/scholar"}>{() => <CaptureDoor page={ScholarCreate} />}</Route>
        <Route path={"/leaderboard"} component={Leaderboard} />
        <Route path={"/yoda"} component={YodaControl} />
        <Route path={"/frameworks"} component={Frameworks} />
        <Route path={"/cards"} component={CardCollection} />
        <Route path={"/governance"} component={GovernanceDeck} />
        <Route path={"/synthesis"} component={Synthesis} />
        <Route path={"/m/explore"}>{() => <CaptureDoor page={MobileExplorer} />}</Route>
        <Route path={"/m/explore/:relayNum"}>{() => <CaptureDoor page={MobileExplorer} />}</Route>
        <Route path={"/challenge/:code"} component={ChallengeLanding} />
        <Route path={"/network"} component={NetworkDirectory} />
        <Route path={"/journey"} component={Journey} />
        <Route path={"/media"} component={MediaGallery} />
        <Route path={"/bridges"} component={BridgeHub} />
        <Route path={"/resources"} component={Resources} />
        <Route path={"/appraisal"} component={AppraisalQuestionnaire} />
        <Route path={"/play/igo"} component={IGOUmbrella} />
        <Route path={"/admin/igo"} component={IgoAdmin} />
        <Route path={"/exhibition"} component={IGOUmbrella} />
        <Route path={"/portal/close"} component={ExhibitionClose} />
        <Route path={"/portal/walk"} component={ManusExhibition} />
        <Route path={"/portal/eh2-manus"} component={ManusExhibition} />
        <Route path={"/portal/eh2"} component={ManusExhibition} />
        <Route path={"/portal"} component={Eh1Walk} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
      </Suspense>
    </>
  );
}

function ServiceWorkerRegistrar() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      // Force update on every load to clear stale caches from v2
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((reg) => {
          reg.update(); // Force check for new SW immediately
          console.log("[SW] Registered:", reg.scope);
        })
        .catch((err) => {
          console.warn("[SW] Registration failed:", err);
        });
    }
  }, []);
  return null;
}

/** Remove a platform watermark if one is injected after load. */
function HideManusWatermark() {
  useEffect(() => {
    const strip = () => {
      document.querySelectorAll("a, button, div, span").forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        const ownText = Array.from(node.childNodes)
          .filter((child) => child.nodeType === Node.TEXT_NODE)
          .map((child) => child.textContent ?? "")
          .join("")
          .trim();
        if (!/^made with manus$/i.test(ownText) && !/^built with manus$/i.test(ownText)) return;
        (node.closest("a") ?? node).remove();
      });
    };
    strip();
    const first = window.setTimeout(strip, 1000);
    const later = window.setTimeout(strip, 4000);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(later);
    };
  }, []);
  return null;
}

function FireBedHost() {
  const [location] = useLocation();
  const carryFireAudio = location === "/explore/1" || location.startsWith("/portal");
  if (!carryFireAudio) return null;
  return (
    <>
      <audio id={FIRE_STORY_BED_ID} data-testid="fire-story-bed" src={FIRE_STORY_BED_SRC} preload="auto" />
      <audio id={FIRE_AMBIENCE_BED_ID} data-testid="fire-ambience" src={FIRE_AMBIENCE_BED_SRC} preload="auto" loop />
    </>
  );
}

function AppShell() {
  const [location] = useLocation();
  const isEH3 = location === "/eh3";

  return (
    <>
      {isEH3 ? (
        <QuestRoutes />
      ) : (
        <>
          <NetworkBar />
          <EyeOpenAnimation />
          <div style={{ paddingTop: "calc(36px + env(safe-area-inset-top, 0px))" }}>
            <QuestRoutes />
          </div>
        </>
      )}
      <BottomTabBar />
      {!isEH3 && <InstallBanner />}
      {!isEH3 && <GamepadIndicator />}
      {!isEH3 && <DiscoveryHints />}
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <WouterRouter hook={useNormalisedLocation}>
          <FireBedHost />
          <PortalTeaserHost />
          <DoorFilmHost />
          <HideManusWatermark />
          <ServiceWorkerRegistrar />
          <AppShell />
        </WouterRouter>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
