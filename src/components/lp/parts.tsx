"use client";

import { CheckIcon, InfoIcon, LoaderCircleIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { Button } from "@/components/ui/button";
import { INSURANCE_TYPE_INFO, type InsuranceType } from "@/config/forms/insurance-types";
import { cn } from "@/lib/utils";

/** The question, with the insurance it is about above it. Gets focus on every new screen. */
export function ScreenHeading({ type, children }: { type?: InsuranceType; children: ReactNode }) {
  const Icon = type ? INSURANCE_ICONS[type] : undefined;
  return (
    <>
      {type && Icon && (
        <p className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Icon aria-hidden className="size-4" />
          {INSURANCE_TYPE_INFO[type].label}
        </p>
      )}
      <h1
        tabIndex={-1}
        data-screen-heading
        className="font-heading text-2xl font-semibold tracking-tight text-balance outline-none sm:text-3xl"
      >
        {children}
      </h1>
    </>
  );
}

/** One explanatory sentence under a question. */
export function WhyWeAsk({ children }: { children: ReactNode }) {
  return (
    <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
      <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>
        <span className="font-medium text-foreground">Hvorfor spørger vi?</span> {children}
      </span>
    </p>
  );
}

/** A tap that lands twice must not also answer the next question. */
const READY_AFTER_MS = 300;

/**
 * Large answer buttons: one tap saves the answer and goes on. Buttons, not
 * radio buttons, because choosing has an effect at once.
 */
export function ChoiceButtons({
  label,
  options,
  value,
  onChoose,
  columns = false,
  busy = false,
  className,
}: {
  label: string;
  options: readonly { value: string; label: string; description?: string }[];
  value?: string;
  onChoose: (value: string) => void;
  /** Two per row, for short labels. */
  columns?: boolean;
  busy?: boolean;
  className?: string;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), READY_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div role="group" aria-label={label} className={cn("grid gap-3", columns && "grid-cols-2", className)}>
      {options.map((option) => {
        const chosen = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            disabled={!ready || busy}
            aria-pressed={chosen}
            onClick={() => onChoose(option.value)}
            className={cn(
              "flex min-h-16 items-center justify-between gap-3 rounded-lg border border-border-control bg-card px-4 py-3 text-left transition-colors hover:border-brand hover:bg-selected focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
              chosen && "border-brand bg-selected",
            )}
          >
            <span className="grid gap-1">
              <span className="font-medium">{option.label}</span>
              {option.description && (
                <span className="text-sm text-muted-foreground">{option.description}</span>
              )}
            </span>
            {chosen && <CheckIcon aria-hidden className="size-5 shrink-0 text-brand" />}
          </button>
        );
      })}
    </div>
  );
}

export function NextButton({
  children = "Næste",
  busy = false,
  busyLabel,
}: {
  children?: ReactNode;
  busy?: boolean;
  busyLabel?: string;
}) {
  return (
    <Button type="submit" size="lg" variant="cta" className="w-full" disabled={busy}>
      {busy ? (
        <>
          <LoaderCircleIcon aria-hidden className="animate-spin" />
          {busyLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

export const TEXT_LINK =
  "font-medium text-brand underline underline-offset-4 hover:text-cta-hover";
