import { ChevronLeftIcon, ChevronRightIcon, SendIcon, StarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formSocialProof } from "@/config/reviews";
import { cn } from "@/lib/utils";

type StepNavigationProps = {
  canGoBack: boolean;
  onBack: () => void;
  /** On the last step the main button submits the form. */
  isLast: boolean;
  /** Disables the buttons while the form is being sent. */
  busy?: boolean;
  /**
   * Required fields are missing: the main button looks locked. It still
   * answers a click, which shows what is missing under each field (a truly
   * disabled button would give no clue why nothing happens). Only the look
   * changes, so it is not marked disabled for screen readers either.
   */
  incomplete?: boolean;
};

/**
 * Back and next buttons. Sticky at the bottom on mobile so the main button
 * is always within thumb reach; inline from the `sm` breakpoint.
 */
export function StepNavigation({
  canGoBack,
  onBack,
  isLast,
  busy = false,
  incomplete = false,
}: StepNavigationProps) {
  // Hidden until the Trustpilot score and count are filled in (config/reviews.ts).
  const proof = formSocialProof();
  return (
    <div className="sticky bottom-0 -mx-4 mt-8 border-t bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
      {proof && (
        <p className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground sm:justify-end">
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <StarIcon aria-hidden className="size-4 fill-current" />
            {proof}
          </span>
          <span aria-hidden>·</span>
          <span>100 % gratis og uforpligtende</span>
        </p>
      )}
      {/* The main button first, under the last field and on its left edge,
          full width on phones; "Tilbage" as a quiet text button after it
          (layout rules: one primary action per screen). On phones
          "Tilbage" is at the top next to the step count (StepProgress), so
          the sticky bar holds only the main button. */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <Button
          type="submit"
          variant="cta"
          size="lg"
          className={cn("w-full sm:w-auto", incomplete && "opacity-50")}
          disabled={busy}
          data-incomplete={incomplete || undefined}
        >
          {isLast ? (
            <>
              {busy ? "Sender..." : "Send forespørgsel"}
              <SendIcon />
            </>
          ) : (
            <>
              Næste
              <ChevronRightIcon />
            </>
          )}
        </Button>
        {canGoBack && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="hidden sm:inline-flex"
            onClick={onBack}
            disabled={busy}
          >
            <ChevronLeftIcon />
            Tilbage
          </Button>
        )}
      </div>
    </div>
  );
}
