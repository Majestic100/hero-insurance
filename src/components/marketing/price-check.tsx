"use client";

import { ArrowRightIcon } from "lucide-react";
import { useRef, useState } from "react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { Button } from "@/components/ui/button";
import { INSURANCE_TYPE_INFO, type InsuranceType } from "@/config/forms/insurance-types";
import { PRICE_CHECK_TYPES, priceEstimate } from "@/config/price-estimates";
import { PRESELECT_PARAM } from "@/lib/form/url-params";
import { parsePriceInput, rememberPriceForForm } from "@/lib/form/price-prefill";
import { clarityEvent } from "@/lib/tracking/clarity";

const kr = (value: number) => `${value.toLocaleString("da-DK")} kr.`;

/**
 * "Hvad betaler du i dag?" (owner, 2026-12-15): the visitor picks a type and
 * types roughly what they pay a month (owner, 2026-12-15: few know the
 * exact yearly price). The button opens the form on that type with
 * the price filled in. The "Andre ... betaler typisk" line shows only for
 * types whose range is filled in (config/price-estimates.ts). A plain GET
 * form, so the button works without JavaScript too (then without the price).
 */
export function PriceCheck() {
  const [type, setType] = useState<InsuranceType>(PRICE_CHECK_TYPES[0]);
  const [priceText, setPriceText] = useState("");
  const used = useRef(false);
  const price = parsePriceInput(priceText);
  const estimate = priceEstimate(type);
  const fullLabel = INSURANCE_TYPE_INFO[type].label;
  const label = fullLabel.charAt(0).toLowerCase() + fullLabel.slice(1);

  function onPriceChange(value: string) {
    setPriceText(value);
    if (!used.current && parsePriceInput(value) !== undefined) {
      used.current = true;
      clarityEvent("beregner_brugt");
    }
  }

  // The GET form itself carries the type: /tilbud?forsikring=<slug>.
  function onSubmit() {
    clarityEvent("beregner_klik");
    if (price !== undefined) rememberPriceForForm(type, price);
  }

  return (
    // The header's width on a light blue card, like "Sådan virker det".
    <section aria-labelledby="hvad-betaler-du" className="px-4">
      <div className="mx-auto w-full max-w-6xl rounded-[28px] bg-secondary px-5 py-10 sm:px-10 sm:py-16 lg:px-12">
        <SectionHeading
          id="hvad-betaler-du"
          title="Hvad betaler du i dag?"
          intro="Skriv ca., hvad din forsikring koster om måneden. Det behøver ikke være præcist."
        />
        <form
          action="/tilbud"
          method="get"
          onSubmit={onSubmit}
          aria-label="Hvad betaler du i dag?"
          className="mt-8 rounded-2xl border bg-card p-5 shadow-sm sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="price-check-type" className="block font-medium">
                Forsikring
              </label>
              <select
                id="price-check-type"
                name={PRESELECT_PARAM}
                value={INSURANCE_TYPE_INFO[type].slug}
                onChange={(event) => {
                  const next = PRICE_CHECK_TYPES.find(
                    (candidate) => INSURANCE_TYPE_INFO[candidate].slug === event.target.value,
                  );
                  if (next) setType(next);
                }}
                className="h-12 w-full rounded-lg border border-border-control bg-card px-3 text-base focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                {PRICE_CHECK_TYPES.map((option) => (
                  <option key={option} value={INSURANCE_TYPE_INFO[option].slug}>
                    {INSURANCE_TYPE_INFO[option].label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="price-check-price" className="block font-medium">
                Din pris om måneden (ca.)
              </label>
              <div className="relative">
                {/* No name: the price goes to the form through sessionStorage,
                    not the URL. */}
                <input
                  id="price-check-price"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Fx 500"
                  value={priceText}
                  onChange={(event) => onPriceChange(event.target.value)}
                  className="h-12 w-full rounded-lg border border-border-control bg-card pr-12 pl-3 text-base focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                />
                <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-foreground">
                  kr.
                </span>
              </div>
            </div>
          </div>

          {estimate ? (
            <p aria-live="polite" className="mt-5 rounded-lg bg-accent p-4">
              Andre med {label} betaler typisk{" "}
              <strong className="font-semibold">
                {kr(estimate.min)} til {kr(estimate.max)}
              </strong>{" "}
              om måneden.
            </p>
          ) : null}

          <Button type="submit" size="lg" variant="cta" className="mt-6 h-12 w-full text-base sm:w-auto sm:px-8">
            Se hvad du kan spare
            <ArrowRightIcon aria-hidden />
          </Button>
        </form>
      </div>
    </section>
  );
}
