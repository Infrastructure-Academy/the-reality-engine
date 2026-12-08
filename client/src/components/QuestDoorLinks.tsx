import { EXHIBITION_PLATE_TYPE } from "@/components/ExplorerVideo";
import { QUEST_DONATE_URL } from "@shared/questDoorLinks";

const linkClass =
  "portal-gold-control inline-flex w-full min-h-12 min-w-0 touch-manipulation items-center justify-center rounded-xl px-3 py-2 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200";

/** Donate is an ordinary link. Play stays open without it. */
export function QuestDoorLinks({ testId }: { testId: string }) {
  return (
    <nav
      aria-label="Donate"
      data-testid={testId}
      className="flex w-full min-w-0 shrink-0 flex-col gap-2 overflow-visible px-2 py-2"
    >
      <a href={QUEST_DONATE_URL} data-testid={`${testId}-donate`} className={linkClass} style={EXHIBITION_PLATE_TYPE}>
        Donate
      </a>
    </nav>
  );
}
