import { ArrowRightIcon, CheckIcon } from "lucide-react";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { Button } from "@/components/ui/button";
import {
  INSURANCE_TYPE_INFO,
  INSURANCE_TYPES,
} from "@/config/forms/insurance-types";
import { PRESELECT_PARAM, SKIP_SELECTION_STEP, STEP_PARAM } from "@/lib/form/url-params";

/**
 * Pick several insurance types on the homepage, then open the form at the
 * first insurance step. A plain GET form with checkboxes, so it works before
 * (and without) JavaScript: /tilbud?forsikring=bil&forsikring=hus&trin=videre.
 * With nothing ticked the form opens on the selection step.
 */
export function InsurancePicker({
  label = "Vælg forsikringer",
  compact = false,
}: {
  label?: string;
  /** Lower tiles on phones, so the last section fits on one screen. */
  compact?: boolean;
}) {
  return (
    <form action="/tilbud" method="get" aria-label={label}>
      <fieldset>
        <legend className="text-sm font-medium">
          Hvad vil du have tilbud på? Vælg gerne flere.
        </legend>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 md:grid-cols-6">
          {INSURANCE_TYPES.map((type) => {
            const info = INSURANCE_TYPE_INFO[type];
            const Icon = INSURANCE_ICONS[type];
            return (
              <label
                key={type}
                className={`group relative flex ${compact ? "min-h-16 gap-1 py-2 sm:min-h-22 sm:gap-2 sm:py-3" : "min-h-22 gap-2 py-3"} cursor-pointer lg:min-h-20 flex-col items-center justify-center rounded-2xl border border-border-control bg-card px-2 text-center text-xs leading-tight font-medium shadow-control transition-colors select-none hover:border-brand hover:bg-accent has-checked:border-brand has-checked:bg-selected has-checked:ring-2 has-checked:ring-brand has-focus-visible:ring-2 has-focus-visible:ring-offset-2 has-focus-visible:ring-ring sm:text-sm`}
              >
                <input
                  type="checkbox"
                  name={PRESELECT_PARAM}
                  value={info.slug}
                  className="sr-only"
                />
                <span
                  aria-hidden
                  className="absolute -top-2 -right-2 hidden size-5 items-center justify-center rounded-full bg-brand text-white group-has-checked:flex"
                >
                  <CheckIcon className="size-3.5" strokeWidth={3} />
                </span>
                <Icon aria-hidden className="size-6 text-brand" />
                {info.shortLabel}
              </label>
            );
          })}
        </div>
      </fieldset>
      <input type="hidden" name={STEP_PARAM} value={SKIP_SELECTION_STEP} />
      <Button type="submit" size="lg" variant="cta" className="mt-6 h-12 w-full text-base sm:w-auto sm:px-8">
        Få mine tilbud
        <ArrowRightIcon aria-hidden />
      </Button>
    </form>
  );
}
