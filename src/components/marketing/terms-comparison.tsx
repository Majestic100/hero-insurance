"use client";

import { CircleHelpIcon, CirclePlusIcon, CircleCheckIcon, MinusCircleIcon, type LucideIcon } from "lucide-react";
import { useId, useState } from "react";

import { ChoiceTile } from "@/components/marketing/choice-tile";
import {
  INSURERS,
  statusDiffers,
  TERMS_CHECKED,
  TERMS_TYPES,
  type CoverStatus,
  type InsurerId,
  type TermsPoint,
  type TermsType,
} from "@/config/terms-comparison";
import { cn } from "@/lib/utils";

/** All in the same colour on purpose: a status says where the cover sits, not who is better. */
const STATUS: Record<CoverStatus, { icon: LucideIcon; label?: string }> = {
  base: { icon: CircleCheckIcon },
  option: { icon: CirclePlusIcon, label: "Kun hvis valgt" },
  excluded: { icon: MinusCircleIcon, label: "Ikke dækket" },
  notMentioned: { icon: CircleHelpIcon, label: "Ikke fundet" },
};

/**
 * The insurers' terms side by side (config/terms-comparison.ts). The first
 * insurance and two insurers are chosen from the start, so the page is
 * readable without JavaScript. No form and no link to it.
 */
export function TermsComparison() {
  const id = useId();
  const [type, setType] = useState<TermsType>(TERMS_TYPES[0]);
  const [chosen, setChosen] = useState<readonly InsurerId[]>(["tryg", "if"]);
  const [onlyDifferent, setOnlyDifferent] = useState(false);
  const insurers = INSURERS.filter((insurer) => chosen.includes(insurer.id));
  const points = type.points.filter((point) => !onlyDifferent || statusDiffers(point, chosen));
  const topics = [...new Set(points.map((point) => point.topic))];

  return (
    <>
      <form
        className="mt-8 space-y-6 rounded-2xl border bg-card p-4 shadow-md sm:p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <fieldset>
          <legend className="font-semibold">Hvilken forsikring?</legend>
          <div className="mt-3 grid gap-2 min-[400px]:grid-cols-2 sm:gap-3">
            {TERMS_TYPES.map((option) => (
              <ChoiceTile
                key={option.id}
                type="radio"
                name={`${id}-type`}
                label={option.label}
                checked={type.id === option.id}
                onChange={() => setType(option)}
              />
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-semibold">
            Hvilke selskaber? <span className="font-normal text-muted-foreground">Vælg mindst to</span>
          </legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-3 sm:gap-3">
            {INSURERS.map(({ id: insurer, name }) => {
              const checked = chosen.includes(insurer);
              return (
                <ChoiceTile
                  key={insurer}
                  type="checkbox"
                  label={name}
                  checked={checked}
                  // Two are always chosen: with one there is nothing to put side by side.
                  aria-disabled={checked && chosen.length === 2}
                  onChange={() => {
                    if (!checked) setChosen([...chosen, insurer]);
                    else if (chosen.length > 2) setChosen(chosen.filter((other) => other !== insurer));
                  }}
                />
              );
            })}
          </div>
        </fieldset>
        <ChoiceTile
          type="checkbox"
          label="Vis kun punkter, hvor dækningen er placeret forskelligt"
          checked={onlyDifferent}
          onChange={() => setOnlyDifferent(!onlyDifferent)}
        />
      </form>

      <p className="mt-8 max-w-3xl">{type.note}</p>
      <p aria-live="polite" className="mt-2 text-muted-foreground">
        Viser {points.length} af {type.points.length} punkter.
      </p>

      <ul aria-label="Punkter" className="mt-2">
        {topics.map((topic) =>
          points
            .filter((point) => point.topic === topic)
            .map((point, index) => (
              <li key={`${type.id}-${point.id}`}>
                {index === 0 && (
                  <h2 className="mt-10 font-heading text-2xl font-semibold tracking-tight">{topic}</h2>
                )}
                <Point point={point} type={type} insurers={insurers} />
              </li>
            )),
        )}
      </ul>

      <section aria-labelledby={`${id}-documents`} className="mt-12 max-w-3xl">
        <h2 id={`${id}-documents`} className="font-heading text-2xl font-semibold tracking-tight">
          Betingelserne, vi har læst
        </h2>
        <ul className="mt-4 space-y-3">
          {insurers.map(({ id: insurer, name }) => (
            <li key={insurer}>
              {name}:{" "}
              <a href={type.documents[insurer].href} rel="noopener" className="text-brand underline underline-offset-4">
                {type.documents[insurer].edition} (PDF)
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          Læst {TERMS_CHECKED}. Siden er et uddrag og ikke rådgivning, og der er flere betingelser og undtagelser, end
          vi viser. Det er altid din egen police og selskabets betingelser, der gælder. Er din forsikring ældre, kan den
          have andre betingelser.
        </p>
      </section>
    </>
  );
}

function Point({
  point,
  type,
  insurers,
}: {
  point: TermsPoint;
  type: TermsType;
  insurers: readonly (typeof INSURERS)[number][];
}) {
  return (
    <div className="mt-4 rounded-2xl border bg-card p-4 sm:p-6">
      <h3 className="text-lg font-semibold">{point.title}</h3>
      <dl className={cn("mt-4 grid gap-5 md:gap-6", insurers.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
        {insurers.map(({ id, name }) => {
          const { status, text, pages } = point.cells[id];
          const Icon = status && STATUS[status].icon;
          return (
            <div key={id} className="border-t pt-4 md:border-t-0 md:pt-0">
              <dt className="font-semibold">{name}</dt>
              {status && Icon && (
                <dd className="mt-1 flex items-center gap-2 font-medium">
                  <Icon aria-hidden className="size-5 shrink-0" />
                  {STATUS[status].label ?? type.baseLabel}
                </dd>
              )}
              <dd className="mt-1 text-muted-foreground">{text}</dd>
              <dd className="mt-2 text-sm text-muted-foreground">
                Side {pages} i betingelserne
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
