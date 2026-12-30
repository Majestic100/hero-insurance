"use client";

import { CarIcon, HouseIcon, InfoIcon, PlugZapIcon, SofaIcon, type LucideIcon } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";

import { LP_PAGES, type LpFlowKey, type LpPage } from "@/config/lp-pages";
import { PRISTJEK_NOTE, type PristjekType } from "@/config/pristjek-ranges";
import { normalizePlateInput } from "@/lib/form/plate-prefill";
import { lpState } from "@/lib/lp/screens";
import {
  PRICE_PERIODS,
  priceStatus,
  pristjekRange,
  yearlyPrice,
  type PricePeriod,
  type PriceStatus,
} from "@/lib/pristjek";
import { trackPriceCheck } from "@/lib/tracking/lp";
import { NextButton, ScreenHeading, TEXT_LINK } from "./parts";
import type { LpForm } from "./use-lp-form";

const ICONS: Record<LpFlowKey, LucideIcon> = {
  bil: CarIcon,
  elbil: PlugZapIcon,
  hus: HouseIcon,
  indbo: SofaIcon,
  saml: HouseIcon,
};

const INSURANCE: Record<PristjekType, string> = {
  bil: "bilforsikring",
  elbil: "elbilforsikring",
  hus: "husforsikring",
  indbo: "indboforsikring",
};

const PERIOD_LABEL: Record<PricePeriod, string> = { monthly: "Pr. md.", yearly: "Pr. år" };

const INPUT =
  "h-12 w-full min-w-0 rounded-lg border border-border-control bg-card px-3 text-base focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none aria-invalid:border-destructive";
const SEGMENT =
  "flex cursor-pointer items-center justify-center border-border-control font-medium transition-colors hover:bg-selected has-checked:bg-selected has-checked:text-brand has-focus-visible:ring-2 has-focus-visible:ring-ring";

type Errors = Partial<Record<"flow" | "price" | "where", string>>;

/** "Betaler du for meget?": type, price today, and the plate or postal code. */
export function LpPriceStart({
  lp,
  page,
  onDone,
}: {
  lp: LpForm;
  page: LpPage;
  onDone: () => void;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const { flow, price = { text: "", period: "monthly", postalCode: "" } } = lpState(lp.values);
  const byPlate = flow === undefined || LP_PAGES[flow].start === "plate";
  const plateText = String((lp.values.car as { licensePlate?: string } | undefined)?.licensePlate ?? "");

  const patch = (next: Partial<typeof price>, error: keyof Errors) => {
    setErrors((current) => ({ ...current, [error]: undefined }));
    lp.patchState({ price: { ...price, ...next, seen: false } });
  };

  async function submit(withPlate: boolean) {
    const yearly = yearlyPrice(price.text, price.period);
    const plate = normalizePlateInput(plateText);
    const found: Errors = {
      flow: flow ? undefined : "Vælg en forsikring.",
      price: yearly === undefined ? "Skriv, hvad du betaler, fx 500." : undefined,
      where: !byPlate
        ? /^\d{4}$/.test(price.postalCode)
          ? undefined
          : "Skriv dit postnummer med 4 cifre."
        : withPlate && !plate
          ? "Tjek nummerpladen. Den består af 2 til 7 bogstaver og tal."
          : undefined,
    };
    setErrors(found);
    const first = (["flow", "price", "where"] as const).find((name) => found[name]);
    if (first || !flow || yearly === undefined) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    const type = (LP_PAGES[flow] as LpPage).primary;
    lp.set(`${type}.currentMonthlyPrice`, Math.round(yearly / 12));
    if (byPlate) {
      if (withPlate && plate) {
        setBusy(true);
        await lp.lookupPlate(plate);
        setBusy(false);
      } else {
        lp.setPlate(undefined, { status: "manual" });
      }
    }
    lp.patchState({ price: { ...price, seen: false } });
    const range = pristjekRange(flow as PristjekType);
    if (range) trackPriceCheck(page, flow as PristjekType, priceStatus(yearly, range));
    onDone();
  }

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        void submit(true);
      }}
    >
      <fieldset aria-describedby={errors.flow && `${id}-flow-error`}>
        <legend className="sr-only">Hvilken forsikring?</legend>
        <div className="grid auto-cols-fr grid-flow-col gap-2">
          {(page.entries ?? []).map(({ flow: value, label }, index) => {
            const Icon = ICONS[value];
            return (
              <label
                key={value}
                className="flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-border-control bg-card font-medium transition-colors hover:border-brand hover:bg-selected has-checked:border-brand has-checked:bg-selected has-checked:ring-1 has-checked:ring-brand has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2"
              >
                <input
                  id={index === 0 ? `${id}-flow` : undefined}
                  type="radio"
                  name={`${id}-flow`}
                  className="sr-only"
                  checked={flow === value}
                  onChange={() => {
                    setErrors({});
                    lp.setFlow(value);
                    lp.patchState({ price: { ...price, seen: false } });
                  }}
                />
                <Icon aria-hidden className="size-6" />
                {label}
              </label>
            );
          })}
        </div>
        <FieldMessage id={`${id}-flow-error`}>{errors.flow}</FieldMessage>
      </fieldset>

      <div className="space-y-1">
        <label htmlFor={`${id}-price`} className="block font-medium">
          Hvad betaler du i dag?
        </label>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <input
              id={`${id}-price`}
              inputMode="numeric"
              autoComplete="off"
              maxLength={12}
              placeholder={price.period === "monthly" ? "Fx 500" : "Fx 6.000"}
              value={price.text}
              onChange={(event) => patch({ text: event.target.value }, "price")}
              aria-invalid={errors.price ? true : undefined}
              aria-describedby={errors.price && `${id}-price-error`}
              className={`${INPUT} pr-10`}
            />
            <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-foreground">
              kr.
            </span>
          </div>
          <div
            role="radiogroup"
            aria-label="Pris pr. måned eller år"
            className="grid h-12 w-36 shrink-0 grid-cols-2 overflow-hidden rounded-lg border border-border-control bg-card"
          >
            {PRICE_PERIODS.map((period) => (
              <label key={period} className={`${SEGMENT} first:border-r`}>
                <input
                  type="radio"
                  name={`${id}-period`}
                  className="sr-only"
                  checked={price.period === period}
                  onChange={() => patch({ period }, "price")}
                />
                {PERIOD_LABEL[period]}
              </label>
            ))}
          </div>
        </div>
        <FieldMessage id={`${id}-price-error`}>{errors.price}</FieldMessage>
      </div>

      <div className="space-y-1">
        <label htmlFor={`${id}-where`} className="block font-medium">
          {byPlate ? "Nummerplade" : "Postnummer"}
        </label>
        <input
          key={byPlate ? "plate" : "postal"}
          id={`${id}-where`}
          inputMode={byPlate ? undefined : "numeric"}
          autoComplete={byPlate ? "off" : "postal-code"}
          autoCapitalize={byPlate ? "characters" : undefined}
          spellCheck={false}
          maxLength={byPlate ? 10 : 4}
          placeholder={byPlate ? "AB 12 345" : "Fx 2900"}
          value={byPlate ? plateText : price.postalCode}
          onChange={(event) => {
            if (byPlate) {
              setErrors((current) => ({ ...current, where: undefined }));
              lp.set("car.licensePlate", event.target.value.toUpperCase());
            } else {
              patch({ postalCode: event.target.value.replace(/\D/g, "") }, "where");
            }
          }}
          aria-invalid={errors.where ? true : undefined}
          aria-describedby={errors.where && `${id}-where-error`}
          className={INPUT}
        />
        <FieldMessage id={`${id}-where-error`}>{errors.where}</FieldMessage>
      </div>

      <NextButton busy={busy} busyLabel="Tjekker din pris">
        {page.startButton}
      </NextButton>
      {byPlate && (
        <p className="text-center text-sm text-muted-foreground">
          Har du ikke nummerpladen ved hånden?{" "}
          <button
            type="button"
            disabled={busy}
            className={`${TEXT_LINK} min-h-11`}
            onClick={() => void submit(false)}
          >
            Fortsæt uden
          </button>
        </p>
      )}
    </form>
  );
}

function FieldMessage({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1 flex items-start gap-2 font-medium text-destructive">
      <InfoIcon aria-hidden className="mt-1 size-4 shrink-0" />
      {children}
    </p>
  );
}

/** The owner's texts (2026-12-30). */
const RESULT: Record<PriceStatus, (insurance: string) => { heading: string; text: string }> = {
  over: (insurance) => ({
    heading: `Du betaler sandsynligvis mere end normalt for ${insurance}.`,
    text: "Få 3 uforpligtende tilbud.",
  }),
  within: () => ({
    heading: "Din pris ligger i normalområdet, men der kan ofte spares ved samlerabat.",
    text: "Få 3 uforpligtende tilbud.",
  }),
  under: () => ({
    heading: "Din pris ser skarp ud.",
    text: "Vil du have 3 tilbud for at tjekke, om dækningen også holder?",
  }),
};

const kr = (value: number) => `${Math.round(value).toLocaleString("da-DK")} kr.`;

/** The result, before anything personal is asked for. */
export function LpPriceResult({ lp, onDone }: { lp: LpForm; onDone: () => void }) {
  const { flow, price } = lpState(lp.values);
  const type = flow as PristjekType;
  const range = flow && pristjekRange(type);
  const yearly = price && yearlyPrice(price.text, price.period);
  if (!range || !price || yearly === undefined) return null;

  const { heading, text } = RESULT[priceStatus(yearly, range)](INSURANCE[type]);
  const divide = price.period === "monthly" ? 12 : 1;
  const unit = price.period === "monthly" ? "om måneden" : "om året";

  return (
    <>
      <ScreenHeading>{heading}</ScreenHeading>
      <p className="mt-2 text-lg text-muted-foreground">{text}</p>
      <dl className="mt-6 divide-y rounded-2xl border bg-accent px-4 sm:px-6">
        <div className="py-4">
          <dt className="text-muted-foreground">Din pris</dt>
          <dd className="font-heading text-xl font-semibold">
            {kr(yearly / divide)} {unit}
          </dd>
        </div>
        <div className="py-4">
          <dt className="text-muted-foreground">Vejledende prisspænd for {INSURANCE[type]}</dt>
          <dd className="font-heading text-xl font-semibold">
            {range.placeholder && "[PLACEHOLDER] "}
            {kr(range.min / divide)} til {kr(range.max / divide)} {unit}
          </dd>
        </div>
      </dl>
      <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
        <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
        {PRISTJEK_NOTE}
      </p>
      <form
        className="mt-6"
        onSubmit={(event) => {
          event.preventDefault();
          lp.patchState({ price: { ...price, seen: true } });
          onDone();
        }}
      >
        <NextButton>Få mine 3 tilbud</NextButton>
      </form>
    </>
  );
}
