"use client";

import { InfoIcon } from "lucide-react";
import type { FormEvent } from "react";

import { FieldRenderer, fieldPath } from "@/components/form/field-renderer";
import type { FieldConfig, StepConfig } from "@/config/forms/types";
import { LP_WHY } from "@/config/lp-pages";
import { stepValues } from "@/lib/form/visibility";
import { lpState, type LpCarState } from "@/lib/lp/screens";
import { buildFieldSchema } from "@/lib/schemas/build-schema";
import { ChoiceButtons, NextButton, ScreenHeading, TEXT_LINK, WhyWeAsk } from "./parts";
import type { LpForm } from "./use-lp-form";

/** Longer lists (insurers, car makes) stay a dropdown. */
const MAX_BUTTONS = 8;
/** Short labels fit two per row on a phone. */
const SHORT_LABEL = 16;

/** One question from the form config on its own screen. */
export function LpQuestion({
  lp,
  step,
  field,
  onDone,
  toPlate,
}: {
  lp: LpForm;
  step: StepConfig;
  field: FieldConfig;
  onDone: () => void;
  toPlate: () => void;
}) {
  const path = fieldPath(step, field);
  const value = stepValues(step, lp.values)[field.name];
  const why = lp.flow?.why?.[path] ?? LP_WHY[path];
  const description = field.description === why ? undefined : field.description;
  const car = lpState(lp.values).car;

  const options =
    field.type === "single-choice" || (field.type === "select" && field.options.length <= MAX_BUTTONS)
      ? field.options
      : undefined;
  const isEmpty = value === undefined || value === "";

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const result = buildFieldSchema(field).safeParse(lp.form.getValues(path));
    if (!result.success) {
      lp.form.setError(path, { message: result.error.issues[0].message }, { shouldFocus: true });
      return;
    }
    if (path === "car.make" && car?.make !== value) {
      // Another make: the model chosen for the old one no longer applies.
      if (car?.make) lp.set("car.model", "");
      lp.patchCar({ ...car, make: String(value) });
    }
    onDone();
  }

  return (
    <>
      {path === "car.make" && car?.failed && (
        <LookupFailed lp={lp} car={car} onDone={onDone} toPlate={toPlate} />
      )}
      <ScreenHeading type={step.insuranceType}>{field.label}</ScreenHeading>
      {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      {options ? (
        <>
          <ChoiceButtons
            label={field.label}
            className="mt-6"
            columns={options.every((option) => option.label.length <= SHORT_LABEL && !("description" in option))}
            options={options}
            value={value as string | undefined}
            onChoose={(choice) => {
              lp.set(path, choice);
              onDone();
            }}
          />
          {field.optional && (
            <button type="button" className={`${TEXT_LINK} mt-2 min-h-11`} onClick={onDone}>
              Spring over
            </button>
          )}
        </>
      ) : (
        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
          <FieldRenderer
            step={step}
            field={{ ...field, hideLabel: true, description: undefined }}
            control={lp.form.control}
          />
          <NextButton>{field.optional && isEmpty ? "Spring over" : "Næste"}</NextButton>
        </form>
      )}
      {why && <WhyWeAsk>{why}</WhyWeAsk>}
    </>
  );
}

/** Why the car's fields are shown, and the way back to the plate. */
function LookupFailed({
  lp,
  car,
  onDone,
  toPlate,
}: {
  lp: LpForm;
  car: LpCarState;
  onDone: () => void;
  toPlate: () => void;
}) {
  return (
    <div role="status" className="mb-6 flex gap-2 rounded-lg border bg-accent p-4">
      <InfoIcon aria-hidden className="mt-1 size-4 shrink-0" />
      <p>
        {car.failed === "not-found" ? (
          <>
            Vi kan ikke finde {car.plate} i Motorregistret. Udfyld bilens oplysninger her, eller{" "}
            <button type="button" className={TEXT_LINK} onClick={toPlate}>
              ret nummerpladen
            </button>
            .
          </>
        ) : (
          <>
            Vi kan ikke slå bilen op lige nu. Udfyld bilens oplysninger her, eller{" "}
            <button
              type="button"
              className={TEXT_LINK}
              onClick={() => {
                lp.setPlate(car.plate, { plate: car.plate, status: "unverified" });
                onDone();
              }}
            >
              fortsæt med nummerpladen
            </button>
            , så slår vi bilen op, når du sender din forespørgsel.
          </>
        )}
      </p>
    </div>
  );
}
