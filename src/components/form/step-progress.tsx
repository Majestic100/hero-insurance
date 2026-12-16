import { ChevronLeftIcon } from "lucide-react";

import { Progress } from "@/components/ui/progress";

type StepProgressProps = {
  /** 0-based index of the current step. */
  index: number;
  total: number;
  /** How full the bar is, 0-100 (see src/lib/form/progress.ts). */
  value: number;
  /**
   * Phones only: "Tilbage" sits here, next to the step count, so the sticky
   * bar at the bottom holds just the main button (owner, 2026-12-16). From
   * `sm` up it is in StepNavigation.
   */
  onBack?: () => void;
  busy?: boolean;
};

export function StepProgress({ index, total, value, onBack, busy = false }: StepProgressProps) {
  // Only the steps after the choice are counted (Bil, Om dig: "af 2"), as in
  // the desktop column. On the choice itself the number is not known yet: it
  // grows with every type the user picks.
  const label = index === 0 ? "Vælg forsikringer" : `Trin ${index} af ${total - 1}`;
  return (
    <div className="space-y-2">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            disabled={busy}
            className="-mr-2 inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-medium text-brand hover:text-cta-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50 sm:hidden"
          >
            <ChevronLeftIcon aria-hidden className="size-4" />
            Tilbage
          </button>
        )}
      </div>
      <Progress value={value} aria-label={label} />
    </div>
  );
}
