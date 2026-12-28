"use client";

import { ArrowRightIcon, CheckIcon, InfoIcon, LoaderCircleIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";

import { EuPlateBand } from "@/components/form/fields/eu-plate-band";
import { QuoteLink } from "@/components/quote-link";
import { Button } from "@/components/ui/button";
import { fieldLookupUrl, runFieldLookup } from "@/lib/form/field-lookup";
import { normalizePlateInput, rememberPlateForForm } from "@/lib/form/plate-prefill";
import { quoteFormHref, SKIP_SELECTION_STEP, STEP_PARAM } from "@/lib/form/url-params";
import { cn } from "@/lib/utils";

/** The quote form with car insurance chosen, opened on the car step. */
const CAR_FORM_HREF = `${quoteFormHref(["car"])}&${STEP_PARAM}=${SKIP_SELECTION_STEP}`;

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "invalid" }
  | { status: "found"; plate: string; vehicle: string }
  | { status: "not-found"; plate: string }
  /** The register could not be reached: the form works without it. */
  | { status: "unavailable"; plate: string };

/**
 * The car landing page's main action: type a license plate, see which car
 * it is (from the motor register, through our own /api/nummerplade), and go
 * on to the quote form with the plate already filled in. The plate goes to
 * the form through sessionStorage, never the URL (see plate-prefill.ts).
 *
 * Shows only the vehicle: no prices, estimates or advice (CLAUDE.md, rule 7).
 */
export function PlateCheck({ className }: { className?: string }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [value, setValue] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const plate = normalizePlateInput(value);
    if (!plate) {
      setState({ status: "invalid" });
      inputRef.current?.focus();
      return;
    }
    setState({ status: "loading" });
    // The form is next: fetch it while the register answers.
    router.prefetch(CAR_FORM_HREF);
    const url = fieldLookupUrl("dk-license-plate", plate);
    const answer = url ? await runFieldLookup("dk-license-plate", url) : undefined;
    if (answer?.status === "found") {
      setState({ status: "found", plate, vehicle: answer.text });
    } else if (answer?.status === "not-found") {
      setState({ status: "not-found", plate });
    } else {
      setState({ status: "unavailable", plate });
    }
  }

  function continueToForm(plate?: string) {
    if (plate) rememberPlateForForm(plate);
    router.push(CAR_FORM_HREF);
  }

  function tryAgain() {
    setState({ status: "idle" });
    inputRef.current?.focus();
    inputRef.current?.select();
  }

  const errorId = `${id}-error`;
  const resultId = `${id}-result`;

  return (
    <div className={cn("rounded-2xl border bg-card p-6 shadow-md sm:p-6", className)}>
      {state.status === "found" ? (
        <div id={resultId} aria-live="polite" className="space-y-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-success-soft">
              <CheckIcon aria-hidden className="size-5 text-success" />
            </span>
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">Vi fandt din bil</p>
              <p className="font-heading text-xl font-semibold text-balance sm:text-2xl">
                {state.vehicle}
              </p>
              <p className="mt-1 text-base text-muted-foreground">
                Nummerplade {state.plate} · Data fra Motorregistret
              </p>
            </div>
          </div>
          <Button
            type="button"
            size="lg"
            variant="cta"
            className="w-full"
            onClick={() => continueToForm(state.plate)}
          >
            Få tilbud på bilforsikring
            <ArrowRightIcon aria-hidden />
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Ikke din bil?{" "}
            <button
              type="button"
              onClick={tryAgain}
              className="font-medium text-brand underline underline-offset-4 hover:text-cta-hover"
            >
              Ret nummerpladen
            </button>
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <label htmlFor={`${id}-plate`} className="block font-heading text-lg font-semibold">
            Skriv din nummerplade
          </label>
          {/* A Danish plate, as in the form (text-input.tsx): always white
              with black text, whatever the section's colors. */}
          <div className="flex h-16 overflow-hidden rounded-md border-2 border-black/80 bg-white text-black shadow-xs focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 has-[[aria-invalid=true]]:border-destructive">
            <EuPlateBand />
            <input
              ref={inputRef}
              id={`${id}-plate`}
              name="nummerplade"
              value={value}
              onChange={(event) => {
                setValue(event.target.value.toUpperCase());
                if (state.status !== "idle" && state.status !== "loading") {
                  setState({ status: "idle" });
                }
              }}
              placeholder="AB 12 345"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="search"
              maxLength={10}
              aria-invalid={state.status === "invalid" || undefined}
              aria-describedby={state.status === "invalid" ? errorId : undefined}
              className="w-full min-w-0 bg-transparent px-3 text-center text-3xl font-semibold tracking-[0.12em] uppercase outline-none placeholder:font-semibold placeholder:text-black/30 sm:text-4xl"
            />
          </div>

          {state.status === "invalid" && (
            <p id={errorId} className="flex items-center gap-2 text-base font-medium text-destructive">
              <InfoIcon aria-hidden className="size-4 shrink-0" />
              Tjek nummerpladen. Den består af 2 til 7 bogstaver og tal.
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            variant="cta"
            className="w-full"
            disabled={state.status === "loading"}
          >
            {state.status === "loading" ? (
              <>
                <LoaderCircleIcon aria-hidden className="animate-spin" />
                Finder din bil
              </>
            ) : (
              <>
                Find min bil
                <ArrowRightIcon aria-hidden />
              </>
            )}
          </Button>

          <div aria-live="polite" className="text-sm">
            {state.status === "not-found" && (
              <p className="flex gap-2 text-muted-foreground">
                <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  Vi kan ikke finde {state.plate} i Motorregistret. Tjek, at den er skrevet
                  rigtigt, eller{" "}
                  <button
                    type="button"
                    onClick={() => continueToForm()}
                    className="font-medium text-brand underline underline-offset-4 hover:text-cta-hover"
                  >
                    fortsæt uden nummerplade
                  </button>
                  .
                </span>
              </p>
            )}
            {state.status === "unavailable" && (
              <p className="flex gap-2 text-muted-foreground">
                <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  Vi kan ikke slå bilen op lige nu.{" "}
                  <button
                    type="button"
                    onClick={() => continueToForm(state.plate)}
                    className="font-medium text-brand underline underline-offset-4 hover:text-cta-hover"
                  >
                    Fortsæt alligevel
                  </button>
                  , så slår vi bilen op, når du sender din forespørgsel.
                </span>
              </p>
            )}
            {(state.status === "idle" || state.status === "loading" || state.status === "invalid") && (
              <p className="text-center text-muted-foreground">
                Har du ikke nummerpladen ved hånden?{" "}
                <QuoteLink
                  href={CAR_FORM_HREF}
                  className="font-medium text-brand underline underline-offset-4 hover:text-cta-hover"
                >
                  Fortsæt uden
                </QuoteLink>
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
