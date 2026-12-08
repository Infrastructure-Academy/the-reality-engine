/**
 * Enter step. One relay, one objective, one action.
 */
export function EnterObjective({
  relay,
  objective,
  action,
  onAct,
  done,
}: {
  relay: string;
  objective: string;
  action: string;
  onAct?: () => void;
  done?: boolean;
}) {
  return (
    <section
      data-testid="enter-objective"
      aria-label={`${relay}. ${objective}`}
      className="mx-auto mb-4 w-full max-w-3xl rounded-xl border border-amber-300/70 bg-[#140e0a] px-3 py-3"
    >
      <p className="font-heading text-base text-amber-50" data-testid="enter-relay">Relay: {relay}</p>
      <p className="mt-1 text-sm text-amber-100" data-testid="enter-objective-line">{objective}</p>
      {done ? (
        <p className="mt-3 text-sm text-amber-200" data-testid="enter-done">Done. Your card is saved.</p>
      ) : onAct ? (
        <button
          type="button"
          data-testid="enter-act"
          onClick={onAct}
          className="mt-3 inline-flex min-h-12 w-full touch-manipulation items-center justify-center rounded-lg bg-amber-400 px-4 font-heading text-base text-amber-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
        >
          {action}
        </button>
      ) : null}
    </section>
  );
}
