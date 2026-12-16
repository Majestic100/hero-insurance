"use client";

import { useState } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  PlusIcon,
  ShieldCheckIcon,
  UserIcon,
  XIcon,
} from "lucide-react";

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
  /** In the phone sheet the sheet has the title. */
  hideTitle?: boolean;
  /** In the phone sheet the types to add are shown at once. */
  addOpen?: boolean;
};

/**
 * The card next to the form on desktop (owner, 2026-12-14, after
 * Findforsikring and Valino): the chosen insurances and "Om dig" as a
 * vertical list of steps (done ones can be revisited, any but the current
 * one removed), and behind "Tilføj forsikring" the other types, one click
 * each. On phones and tablets the same content opens in a sheet from
 * MobileFormBar.
 */
export function FormSidebar({
  steps,
  index,
  selected,
  onGoTo,
  onAdd,
  onRemove,
  hideTitle = false,
  addOpen = false,
}: FormSidebarProps) {
  const [adding, setAdding] = useState(addOpen);
  // The selection step itself is the picker, so it is not a row here.
  const rows = steps.slice(1);
  const notSelected = INSURANCE_TYPES.filter((type) => !selected.includes(type));
  const done = Math.max(0, index - 1);
  const left = rows.length - done;
  const share = rows.length > 0 ? Math.round((done / rows.length) * 100) : 0;

  // On the first step the picker does this job. In the phone sheet it
  // comes after the steps, so what is chosen is seen first.
  const addSection = index > 0 && notSelected.length > 0 && (
    <div className={addOpen ? "mb-6" : "mt-4"}>
      <button
        type="button"
        aria-expanded={adding}
        aria-controls="tilfoej-forsikring"
        onClick={() => setAdding((open) => !open)}
        className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-dashed border-border-control px-3 text-sm font-medium text-brand transition-colors hover:border-brand hover:bg-selected focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <PlusIcon aria-hidden className="size-4" />
        <span className="flex-1 text-left">Tilføj forsikring</span>
        <ChevronDownIcon
          aria-hidden
          className={cn("size-4 transition-transform", adding && "rotate-180")}
        />
      </button>
      {adding && (
        <div id="tilfoej-forsikring" className="mt-3">
          <p className="text-xs text-muted-foreground">
            Spørgsmålene kommer efter dem, du er i gang med.
          </p>
          <ul className="mt-2 grid auto-rows-fr grid-cols-2 gap-2">
            {notSelected.map((type) => {
              const Icon = INSURANCE_ICONS[type];
              return (
                <li key={type} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onAdd(type)}
                    className="flex h-full min-h-16 w-full flex-col items-center justify-center gap-1 rounded-xl border border-border-control bg-card px-2 py-2 text-center text-xs leading-tight font-medium transition-colors hover:border-brand hover:bg-selected focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <Icon aria-hidden className="size-5 text-brand" />
                    {INSURANCE_TYPE_INFO[type].shortLabel}
                    <span className="sr-only">(tilføj)</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
      );

  return (
    <aside aria-label="Din forespørgsel" className="flex flex-1 flex-col">
      {!hideTitle && <h2 className="font-semibold">Din forespørgsel</h2>}
      <BundleMeter count={selected.length} />

      {index > 0 && rows.length > 0 && (
        <div className="mt-3">
          <div className="flex justify-between gap-3 text-xs text-muted-foreground">
            <span>
              {done} af {rows.length} trin udfyldt
            </span>
            <span>{timeLeft(left)}</span>
          </div>
          <div
            aria-hidden
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-success transition-[width] duration-500" style={{ width: `${share}%` }} />
          </div>
        </div>
      )}

      {!addOpen && addSection}

      {selected.length === 0 ? (
        <p className="mt-4 mb-6 border-t pt-4 text-sm text-muted-foreground">
          Vælg en eller flere forsikringer, så står de her.
        </p>
      ) : (
        <ol aria-label="Trin" className="mt-4 mb-6 border-t pt-4">
          {rows.map((step, i) => {
            const stepIndex = i + 1;
            const isDone = stepIndex < index;
            const isCurrent = stepIndex === index;
            const type = step.insuranceType;
            const Icon = type ? INSURANCE_ICONS[type] : UserIcon;
            const label = type ? INSURANCE_TYPE_INFO[type].shortLabel : "Om dig";
            const status = isDone ? "Udfyldt" : isCurrent ? "I gang" : undefined;
            const canRemove = type !== undefined && !isCurrent && selected.length > 1;
            const last = i === rows.length - 1;

            const content = (
              <>
                <span
                  aria-hidden
                  className={cn(
                    "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 bg-card",
                    isDone && "border-success bg-success-soft text-success",
                    isCurrent && "border-primary bg-primary text-primary-foreground",
                    !isDone && !isCurrent && "border-border-control text-muted-foreground",
                  )}
                >
                  {isDone ? <CheckIcon className="size-4" /> : <Icon className="size-4" />}
                </span>
                <span className="grid min-w-0 flex-1 text-left">
                  <span
                    className={cn(
                      "truncate",
                      isCurrent && "font-semibold",
                      isDone && "text-brand underline-offset-4 group-hover/done:underline",
                    )}
                  >
                    {label}
                  </span>
                  {status && <span className="text-xs text-muted-foreground">{status}</span>}
                </span>
              </>
            );

            return (
              <li key={step.id} aria-current={isCurrent ? "step" : undefined} className="relative">
                {/* The line that joins this step to the next. */}
                {!last && (
                  <span aria-hidden className="absolute top-10 bottom-0 left-[23px] w-0.5 bg-border" />
                )}
                <div
                  className={cn(
                    "group flex min-h-12 items-center gap-1 rounded-xl py-1 pl-2",
                    isCurrent && "bg-selected",
                    !last && "mb-1",
                  )}
                >
                  {isDone ? (
                    <button
                      type="button"
                      onClick={() => onGoTo(step.id)}
                      className="group/done -my-1 flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-lg py-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {content}
                      <span className="sr-only">Gå tilbage til {label}</span>
                    </button>
                  ) : (
                    <div className="flex min-w-0 flex-1 items-center gap-3">{content}</div>
                  )}
                  {canRemove && (
                    <button
                      type="button"
                      onClick={() => onRemove(type)}
                      aria-label={`Fjern ${label}`}
                      className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100 hover:bg-primary/5 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <XIcon aria-hidden className="size-4" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {addOpen && addSection}

      <p className="mt-auto flex items-center gap-2 border-t pt-4 text-sm text-muted-foreground">
        <ShieldCheckIcon aria-hidden className="size-4 shrink-0 text-foreground" />
        Gratis og uforpligtende
      </p>
    </aside>
  );
}

/**
 * A rough time left, from the steps not yet done (about 40 seconds each).
 * An estimate to show the end is near, never a promise.
 */
function timeLeft(steps: number): string {
  if (steps <= 1) return "Sidste trin";
  const minutes = Math.ceil((steps * 40) / 60);
  return `ca. ${minutes} min tilbage`;
}

/**
 * Bundle levels (owner, 2026-12-14): 3, 4, and 5 or more insurances. Kept
 * to what we can stand behind: many insurers give a bundle discount, but the
 * insurer sets it, so the meter shows a level, never a promise of a
 * discount or an amount (rule 7 and the Marketing Practices Act).
 */
const BUNDLE_LEVELS = [3, 4, 5] as const;

function bundleText(count: number): string {
  if (count >= 5) return "Højeste samleniveau";
  if (count === 4) return "Samleniveau 2 af 3";
  if (count === 3) return "Samleniveau 1 af 3";
  const missing = 3 - count;
  return `${missing} mere til første samleniveau`;
}

/**
 * The number of insurances chosen, large, and a quiet three-step meter for
 * bundling. A fixed height, so nothing below it moves as the count changes.
 */
function BundleMeter({ count }: { count: number }) {
  const level = BUNDLE_LEVELS.filter((min) => count >= min).length;
  return (
    <div className="mt-4 rounded-xl bg-accent p-4" aria-live="polite">
      <p className="flex items-baseline gap-2">
        <span className="text-4xl leading-none font-semibold tabular-nums">{count}</span>
        <span className="text-sm text-muted-foreground">
          {count === 1 ? "forsikring valgt" : "forsikringer valgt"}
        </span>
      </p>
      {/* Each level's number sits under its own segment, so the meter never
          needs a second line of numbers squeezed next to the status. */}
      <div aria-hidden className="mt-3 grid grid-cols-3 gap-1">
        {BUNDLE_LEVELS.map((min, i) => (
          <span key={min} className="grid gap-1">
            <span
              className={cn(
                "h-1.5 rounded-full transition-colors duration-300",
                i < level ? "bg-success" : "bg-card",
              )}
            />
            <span
              className={cn(
                "text-center text-xs tabular-nums text-muted-foreground",
                i < level && "font-medium text-foreground",
              )}
            >
              {i === BUNDLE_LEVELS.length - 1 ? `${min}+` : min}
            </span>
          </span>
        ))}
      </div>
      <p className={cn("mt-2 text-xs text-muted-foreground", level > 0 && "font-medium text-foreground")}>
        {bundleText(count)}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Mange selskaber giver samlerabat. Selskabet fastsætter den.
      </p>
    </div>
  );
}
