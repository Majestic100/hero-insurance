"use client";

import { useState } from "react";
import { ChevronDownIcon, ChevronLeftIcon, XIcon } from "lucide-react";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { InsuranceType } from "@/config/forms/insurance-types";
import type { StepConfig } from "@/config/forms/types";

import { FormSidebar } from "./form-sidebar";

type MobileFormBarProps = {
  steps: readonly StepConfig[];
  /** 0-based index of the step shown (never 0: the picker has its own top). */
  index: number;
  selected: readonly InsuranceType[];
  /** How full the bar is, 0-100 (see src/lib/form/progress.ts). */
  value: number;
  onGoTo: (stepId: string) => void;
  onAdd: (type: InsuranceType) => void;
  onRemove: (type: InsuranceType) => void;
  onBack: () => void;
  busy?: boolean;
};

/** At most this many type icons in the button, then "+N". */
const MAX_ICONS = 3;

/**
 * The top of the form on phones and tablets (owner, 2026-12-16, after
 * Valino's "Trin" and Findforsikring's "Rediger forsikringer"). One button
 * shows what is chosen (icons and the count) and opens a sheet from the
 * bottom, within thumb reach, with the same content as the desktop column:
 * the bundle meter, every step (done ones can be revisited, others
 * removed) and the other types to add. "Tilbage" and the progress sit next
 * to it. Sticky, so the choice can be changed from anywhere on the step.
 */
export function MobileFormBar({
  steps,
  index,
  selected,
  value,
  onGoTo,
  onAdd,
  onRemove,
  onBack,
  busy = false,
}: MobileFormBarProps) {
  const [open, setOpen] = useState(false);
  const label = `Trin ${index} af ${steps.length - 1}`;
  const shown = selected.slice(0, MAX_ICONS);
  const more = selected.length - shown.length;

  return (
    <div className="sticky top-0 z-20 -mx-page bg-background/95 px-page pt-2 pb-3 backdrop-blur lg:hidden">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="inline-flex min-h-11 min-w-0 items-center gap-2 rounded-full border border-border-control bg-card py-1 pr-3 pl-1 text-sm font-medium transition-colors hover:border-brand hover:bg-selected focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <span aria-hidden className="flex shrink-0 -space-x-2">
                {shown.map((type) => {
                  const Icon = INSURANCE_ICONS[type];
                  return (
                    <span
                      key={type}
                      className="flex size-8 items-center justify-center rounded-full border-2 border-card bg-secondary text-brand"
                    >
                      <Icon className="size-4" />
                    </span>
                  );
                })}
                {more > 0 && (
                  <span className="flex size-8 items-center justify-center rounded-full border-2 border-card bg-secondary text-xs font-semibold tabular-nums">
                    +{more}
                  </span>
                )}
              </span>
              <span className="truncate">
                {selected.length === 1 ? "1 forsikring" : `${selected.length} forsikringer`}
              </span>
              <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-brand" />
              <span className="sr-only">(se og ret dine forsikringer)</span>
            </button>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            showCloseButton={false}
            className="max-h-[85dvh] gap-0 rounded-t-3xl p-0"
          >
            <div className="flex items-center justify-between gap-4 border-b py-2 pr-2 pl-page">
              <SheetTitle className="text-lg font-semibold">Din forespørgsel</SheetTitle>
              <SheetDescription className="sr-only">
                Se, tilføj og fjern forsikringer, og gå tilbage til et trin.
              </SheetDescription>
              <SheetClose className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-primary/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                <XIcon aria-hidden className="size-5" />
                <span className="sr-only">Luk</span>
              </SheetClose>
            </div>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-page pt-2 pb-4">
              <FormSidebar
                steps={steps}
                index={index}
                selected={selected}
                hideTitle
                addOpen
                onGoTo={(stepId) => {
                  setOpen(false);
                  onGoTo(stepId);
                }}
                onAdd={onAdd}
                onRemove={onRemove}
              />
            </div>
            <div className="border-t px-page pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <SheetClose asChild>
                <Button type="button" variant="cta" size="lg" className="w-full">
                  Fortsæt
                </Button>
              </SheetClose>
            </div>
          </SheetContent>
        </Sheet>

        <button
          type="button"
          onClick={onBack}
          disabled={busy}
          className="-mr-2 inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md px-2 text-sm font-medium text-brand hover:text-cta-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50 sm:hidden"
        >
          <ChevronLeftIcon aria-hidden className="size-4" />
          Tilbage
        </button>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <Progress value={value} aria-label={label} className="flex-1" />
        <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{label}</span>
      </div>
    </div>
  );
}
