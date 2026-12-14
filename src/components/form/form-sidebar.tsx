"use client";

import { CheckIcon, PlusIcon, UserIcon, XIcon } from "lucide-react";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import {
  INSURANCE_TYPES,
  INSURANCE_TYPE_INFO,
  type InsuranceType,
} from "@/config/forms/insurance-types";
import type { StepConfig } from "@/config/forms/types";
import { cn } from "@/lib/utils";

type FormSidebarProps = {
  /** The active steps, as the wizard goes through them. */
  steps: readonly StepConfig[];
  /** 0-based index of the step shown. */
  index: number;
  selected: readonly InsuranceType[];
  onGoTo: (stepId: string) => void;
  onAdd: (type: InsuranceType) => void;
  onRemove: (type: InsuranceType) => void;
};

/**
 * The column next to the form on desktop (owner, 2026-12-14, after
 * Findforsikring and Valino): the steps still to go, with the chosen
 * insurances that can be removed, and the other types that can be added
 * with one click. Earlier steps can be revisited. Not shown on phones,
 * where the form keeps the full width and the suggestions on each step.
 */
export function FormSidebar({
  steps,
  index,
  selected,
  onGoTo,
  onAdd,
  onRemove,
}: FormSidebarProps) {
  // The selection step itself is the picker, so it is not a row here.
  const rows = steps.slice(1);
  const notSelected = INSURANCE_TYPES.filter(
    (type) => !selected.includes(type),
  );

  return (
    <aside aria-label="Din forespørgsel" className="space-y-8">
      <section>
        <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Dine forsikringer
        </h2>
        {selected.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Vælg en eller flere forsikringer, så står de her.
          </p>
        ) : (
          <ol className="mt-3 space-y-2">
            {rows.map((step, i) => {
              const stepIndex = i + 1;
              const done = stepIndex < index;
              const current = stepIndex === index;
              const type = step.insuranceType;
              const Icon = type ? INSURANCE_ICONS[type] : UserIcon;
              const label = type
                ? INSURANCE_TYPE_INFO[type].shortLabel
                : "Om dig";
              const canRemove =
                type !== undefined && !current && selected.length > 1;
              const body = (
                <>
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border",
                      done && "border-success bg-success-soft text-success",
                      current && "border-primary bg-primary text-primary-foreground",
                      !done && !current && "border-border-control text-muted-foreground",
                    )}
                  >
                    {done ? <CheckIcon className="size-4" /> : <Icon className="size-4" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{label}</span>
                </>
              );
              return (
                <li
                  key={step.id}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex min-h-12 items-center gap-1 rounded-lg border pr-1",
                    current
                      ? "border-primary bg-selected font-semibold"
                      : "border-border bg-card",
                  )}
                >
                  {done ? (
                    <button
                      type="button"
                      onClick={() => onGoTo(step.id)}
                      className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-lg pl-3 text-left text-brand hover:underline focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {body}
                      <span className="sr-only">(udfyldt, gå tilbage)</span>
                    </button>
                  ) : (
                    <span className="flex min-w-0 flex-1 items-center gap-3 pl-3">
                      {body}
                    </span>
                  )}
                  {canRemove && (
                    <button
                      type="button"
                      onClick={() => onRemove(type)}
                      aria-label={`Fjern ${label}`}
                      className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-primary/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <XIcon aria-hidden className="size-4" />
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* On the first step the picker does this job. */}
      {index > 0 && notSelected.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Tilføj flere forsikringer
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Spørgsmålene kommer efter dem, du er i gang med.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {notSelected.map((type) => {
              const Icon = INSURANCE_ICONS[type];
              return (
                <li key={type}>
                  <button
                    type="button"
                    onClick={() => onAdd(type)}
                    className="flex min-h-11 items-center gap-2 rounded-full border border-border-control bg-card px-3.5 text-left text-sm transition-colors hover:border-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <Icon aria-hidden className="size-4 shrink-0 text-brand" />
                    <span className="min-w-0 flex-1 py-2 leading-tight">
                      {INSURANCE_TYPE_INFO[type].shortLabel}
                    </span>
                    <PlusIcon
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                    <span className="sr-only">(tilføj)</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </aside>
  );
}
