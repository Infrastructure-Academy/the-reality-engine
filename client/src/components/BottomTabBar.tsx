import { useLocation, Link } from "wouter";
import { Home, Flame, Rocket, GraduationCap, Trophy, Gamepad2, Library, MessageSquarePlus, Layers, Landmark, Sparkles } from "lucide-react";
import { useIsMobile } from "@/hooks/useMobile";  // .tsx file
import { useGamepad, type GamepadButtonName } from "@/hooks/useGamepad";
import { useCallback, useState, useEffect } from "react";
import { useT } from "@/contexts/LanguageContext";
import { beginPortalTeaserFromGesture } from "@/lib/portalTeaser";
import { PORTAL_PATH } from "@shared/exhibitionPortal";

const EH3_URL = "https://realityeng-epdhlkrn.manus.space/explore/prologue";

const TABS = [
  { path: "/", labelKey: "tab.home", icon: Home },
  { path: "/play/igo", labelKey: "tab.igo", icon: Layers },
  { path: "/explore", labelKey: "tab.explore", icon: Flame },
  { path: "/flight-deck", labelKey: "tab.flight", icon: Rocket },
  { path: "/create", labelKey: "tab.scholar", icon: GraduationCap },
  { path: "/leaderboard", labelKey: "tab.board", icon: Trophy },
  { path: PORTAL_PATH, labelKey: "tab.exhibition", icon: Landmark },
  { path: "/portal/eh2-manus", labelKey: "tab.eh2", icon: Sparkles },
  { path: EH3_URL, labelKey: "tab.eh3", icon: Library, external: true },
].filter((tab) => tab.labelKey !== "tab.board");

export function BottomTabBar() {
  const t = useT();
  const isMobile = useIsMobile();
  const [location, setLocation] = useLocation();
  const [gamepadConnected, setGamepadConnected] = useState(false);

  const handleGamepadButton = useCallback(
    (button: GamepadButtonName) => {
      if (location === "/explore/1" || location === "/explore/2") return;
      // Find current tab index
      const currentIdx = TABS.findIndex(
        (t) => location === t.path || (t.path !== "/" && location.startsWith(t.path.split("/").slice(0, 2).join("/")))
      );
      const idx = currentIdx === -1 ? 0 : currentIdx;

      if (button === "RB" || button === "DPAD_RIGHT") {
        const next = (idx + 1) % TABS.length;
        setLocation(TABS[next].path);
      } else if (button === "LB" || button === "DPAD_LEFT") {
        const prev = (idx - 1 + TABS.length) % TABS.length;
        setLocation(TABS[prev].path);
      } else if (button === "HOME") {
        setLocation("/");
      }
    },
    [location, setLocation]
  );

  const gamepad = useGamepad(handleGamepadButton);

  useEffect(() => {
    setGamepadConnected(gamepad.connected);
  }, [gamepad.connected]);

  if (!isMobile) return null;

  return (
    <>
      {/* Gamepad indicator */}
      {gamepadConnected && (
        <div className="fixed top-2 right-2 z-[60] flex items-center gap-1.5 bg-card/90 border border-green-500/40 rounded-full px-3 py-1.5 backdrop-blur-sm">
          <Gamepad2 className="w-3.5 h-3.5 text-green-400" />
          <span className="text-[10px] text-green-400 font-mono">{t("common.connected")}</span>
        </div>
      )}

      {/* Bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border/50 safe-area-bottom">
        <div className="flex h-16 items-center justify-start overflow-x-auto px-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.path === "/portal/eh2-manus"
              ? location === tab.path
              : tab.path === PORTAL_PATH && location === "/portal/eh2-manus"
                ? false
              : tab.path === "/"
                ? location === "/"
                : location.startsWith(tab.path.split("/").slice(0, 2).join("/"));

            const isPortal = tab.path === PORTAL_PATH;

            const button = (
              <button
                className={`flex min-w-0 w-full flex-col items-center justify-center gap-0.5 h-14 rounded-lg transition-all ${
                  isActive
                    ? "text-gold bg-gold/10"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "drop-shadow-[0_0_6px_rgba(212,168,67,0.5)]" : ""}`} />
                <span className="whitespace-nowrap text-[10px] font-medium tracking-wide">{t(tab.labelKey)}</span>
              </button>
            );

            if (tab.external) {
              return (
                <a key={tab.path} href={tab.path} className="flex min-w-0 flex-1 justify-center" target="_self">
                  {button}
                </a>
              );
            }

            return (
              <Link
                key={tab.path}
                href={tab.path}
                className="flex min-w-0 flex-1 justify-center"
                data-testid={isPortal ? "bottom-exhibition-portal" : undefined}
                onPointerDown={
                  isPortal
                    ? () => {
                        void beginPortalTeaserFromGesture();
                      }
                    : undefined
                }
              >
                {button}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Spacer to prevent content from being hidden behind tab bar */}
      <div className="h-16 md:hidden" />
    </>
  );
}
