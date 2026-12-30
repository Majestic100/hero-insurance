"use client";

import { CheckIcon, InfoIcon } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";

import { EuPlateBand } from "@/components/form/fields/eu-plate-band";
import { FieldRenderer } from "@/components/form/field-renderer";
import type { InsuranceType } from "@/config/forms/insurance-types";
import { LP_TRUST_POINTS } from "@/config/lp-pages";
import { normalizePlateInput } from "@/lib/form/plate-prefill";
import { buildFieldSchema } from "@/lib/schemas/build-schema";
import { lpState, typeStep } from "@/lib/lp/screens";
import { NextButton, TEXT_LINK } from "./parts";
import type { LpForm } from "./use-lp-form";

export function LpTrustPoints() {
  return (
    <ul className="mt-5 grid gap-2 sm:mt-6">
      {LP_TRUST_POINTS.map((point) => (
        <li key={point} className="flex items-center gap-2">
          <CheckIcon aria-hidden className="size-5 shrink-0 text-foreground" />
          {point}
        </li>
      ))}
    </ul>
  );
}

/** The license plate, as on /bilforsikring (marketing/plate-check.tsx). */
export function LpPlateStart({
  lp,
  buttonLabel,
  onDone,
}: {
  lp: LpForm;
  buttonLabel: string;
  onDone: () => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const value = String((lp.values.car as { licensePlate?: string } | undefined)?.licensePlate ?? "");
  const rejected = lpState(lp.values).car?.rejected;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const plate = normalizePlateInput(value);
    if (!plate) {
      setInvalid(true);
      input.current?.focus();
      return;
    }
    setBusy(true);
    await lp.lookupPlate(plate);
    setBusy(false);
    onDone();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3">
      <label htmlFor={`${id}-plate`} className="block font-heading text-lg font-semibold">
        Skriv din nummerplade
      </label>
      {rejected && (
        <p className="text-muted-foreground">Ret nummerpladen, eller fortsæt uden.</p>
      )}
      <div className="flex h-16 overflow-hidden rounded-md border-2 border-black/80 bg-white text-black shadow-xs focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 has-[[aria-invalid=true]]:border-destructive">
        <EuPlateBand />
        <input
          ref={input}
          id={`${id}-plate`}
          name="nummerplade"
          value={value}
          onChange={(event) => {
            setInvalid(false);
            lp.set("car.licensePlate", event.target.value.toUpperCase());
          }}
          placeholder="AB 12 345"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="search"
          maxLength={10}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          className="w-full min-w-0 bg-transparent px-3 text-center text-3xl font-semibold tracking-[0.12em] uppercase outline-none placeholder:font-semibold placeholder:text-black/30"
        />
      </div>
      {invalid && (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-2 font-medium text-destructive">
          <InfoIcon aria-hidden className="mt-1 size-4 shrink-0" />
          Tjek nummerpladen. Den består af 2 til 7 bogstaver og tal.
        </p>
      )}
      <NextButton busy={busy} busyLabel="Finder din bil">
        {buttonLabel}
      </NextButton>
      <p className="text-center text-sm text-muted-foreground">
        Har du ikke nummerpladen ved hånden?{" "}
        <button
          type="button"
          disabled={busy}
          className={`${TEXT_LINK} min-h-11`}
          onClick={() => {
            lp.setPlate(undefined, { status: "manual" });
            onDone();
          }}
        >
          Fortsæt uden
        </button>
      </p>
    </form>
  );
}

/** The home's address, with the same suggestions as in the quote form. */
export function LpAddressStart({
  lp,
  type,
  buttonLabel,
  onDone,
}: {
  lp: LpForm;
  type: InsuranceType;
  buttonLabel: string;
  onDone: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const step = typeStep(type);
  const field = step.fields.find((candidate) => candidate.name === "address")!;
  const path = `${type}.address`;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const result = buildFieldSchema(field).safeParse(lp.form.getValues(path));
    if (!result.success) {
      lp.form.setError(path, { message: result.error.issues[0].message }, { shouldFocus: true });
      return;
    }
    setBusy(true);
    await lp.lookupHome(type);
    setBusy(false);
    onDone();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3">
      <FieldRenderer step={step} field={{ ...field, description: undefined }} control={lp.form.control} />
      <NextButton busy={busy} busyLabel="Henter boligens data">
        {buttonLabel}
      </NextButton>
      <p className="text-sm text-muted-foreground">{field.description}</p>
    </form>
  );
}
