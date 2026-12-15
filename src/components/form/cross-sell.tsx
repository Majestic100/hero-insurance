"use client";

import { CheckIcon } from "lucide-react";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { CROSS_SELL, CROSS_SELL_PITCH } from "@/config/forms/cross-sell";
import {
  INSURANCE_TYPE_INFO,
  type InsuranceType,
} from "@/config/forms/insurance-types";
import { cn } from "@/lib/utils";

type CrossSellProps = {
  current: InsuranceType;
  selected: readonly InsuranceType[];
  /** Types added from a suggestion: they stay visible, so they can be undone. */
  addedLater: readonly InsuranceType[];
  onChange: (type: InsuranceType, added: boolean) => void;
};

/**
 * "Vil du også have tilbud på?" at the end of an insurance step: two related
 * types as checkboxes, one tap to add (or remove again). An added type gets
 * its own step after the current ones.
 */
export function CrossSell({ current, selected, addedLater, onChange }: CrossSellProps) {
  const suggestions = CROSS_SELL[current]
    .filter((type) => !selected.includes(type) || addedLater.includes(type))
    .slice(0, 2);
  if (suggestions.length === 0) return null;

  return (
    <section aria-labelledby="also-offers" className="rounded-xl border bg-cream p-4">
      <h2 id="also-offers" className="font-semibold">Vil du også have tilbud på?</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Valgfrit. Flere forsikringer hos samme selskab giver ofte samlerabat.
      </p>
      <ul className="mt-3 grid auto-rows-fr gap-2 sm:grid-cols-2">
        {suggestions.map((type) => {
          const added = selected.includes(type);
          const Icon = INSURANCE_ICONS[type];
          return (
            <li key={type}>
              <button
                type="button"
                role="checkbox"
                aria-checked={added}
                onClick={() => onChange(type, !added)}
                className={cn(
                  "flex h-full min-h-14 w-full items-center gap-3 rounded-lg border border-border-control bg-card px-3 py-2 text-left transition-colors hover:border-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none",
                  added && "border-brand bg-selected",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded border-2 border-border-control bg-card",
                    added && "border-brand bg-brand text-primary-foreground",
                  )}
                >
                  {added && <CheckIcon className="size-3.5" strokeWidth={3} />}
                </span>
                <span className="grid flex-1 gap-0.5">
                  <span className="font-medium">{INSURANCE_TYPE_INFO[type].shortLabel}</span>
                  <span className="text-sm text-muted-foreground">
                    {added ? "Tilføjet. Du får spørgsmålene bagefter." : CROSS_SELL_PITCH[type]}
                  </span>
                </span>
                <Icon aria-hidden className="size-5 shrink-0 text-brand" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
