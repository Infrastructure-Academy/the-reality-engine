import { relayICardFor } from "@shared/relayIcards";
import { Eye, Headphones, Hand, Wind, Thermometer } from "lucide-react";

const SENSES = [
  ["Sight", "sight", Eye],
  ["Sound", "sound", Headphones],
  ["Touch", "touch", Hand],
  ["Smell", "smell", Wind],
  ["Temperature", "temperature", Thermometer],
] as const;

export function RelayICardLanding({ relayNum }: { relayNum: number }) {
  const card = relayICardFor(relayNum);
  if (!card) return null;

  return (
    <section
      data-testid={`relay-icard-${card.relay}`}
      aria-labelledby={`relay-icard-title-${card.relay}`}
      className="relay-icard mb-6 overflow-hidden rounded-[1.25rem] border border-amber-200/55 bg-[#071323] shadow-[0_0_34px_rgba(209,160,72,0.14)]"
    >
      <div className="relay-icard__frame">
        <div className="relay-icard__heading flex flex-wrap items-end justify-between gap-3 px-4 pb-3 pt-4 sm:px-6 sm:pt-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-amber-200/75">
              Hall {card.relay} of 13 · iCard exhibition specification
            </p>
            <h2 id={`relay-icard-title-${card.relay}`} className="mt-1 font-heading text-2xl tracking-[0.08em] text-amber-50 sm:text-3xl">
              {card.name}
            </h2>
            <p className="mt-1 text-sm text-amber-100/75">{card.subtitle}</p>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-amber-200/70">{card.era}</p>
        </div>

        <div className="grid gap-0 lg:grid-cols-[minmax(0,1.05fr)_minmax(300px,0.95fr)]">
          <figure className="relative min-h-[15rem] overflow-hidden border-y border-amber-200/25 bg-[#020914] lg:min-h-[21rem] lg:border-y-0 lg:border-r">
            <img
              src={card.image}
              alt={`${card.name} hall iCard visual`}
              className="h-full min-h-[15rem] w-full object-cover object-center lg:min-h-[21rem]"
              loading="eager"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020914]/85 via-transparent to-[#071323]/10" />
            <figcaption className="absolute bottom-3 left-4 right-4 font-mono text-[10px] uppercase tracking-[0.18em] text-amber-100/80">
              The hall is a threshold: look, listen, touch, smell and feel the infrastructure.
            </figcaption>
          </figure>

          <div className="p-4 sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-amber-200/20 pb-3">
              <span className="h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.85)]" />
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-100/70">Sensory room brief</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {SENSES.map(([label, key, Icon]) => (
                <div key={key} className="rounded-lg border border-amber-100/15 bg-[#0b1a2c]/80 p-3">
                  <div className="flex items-center gap-2 text-amber-200">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em]">{label}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200/85">{card.sensory[key]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200/20 px-4 py-3 sm:px-6">
          <p className="text-xs text-amber-100/65">Progress through the connected halls; this is the authored landing before discovery begins.</p>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber-200/70">Relay {card.relay} / 12 · Episode 1</span>
        </div>
      </div>
    </section>
  );
}
