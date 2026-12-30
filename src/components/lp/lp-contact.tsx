"use client";

import { CircleAlertIcon, ShieldCheckIcon } from "lucide-react";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";

import { AutofillSummary } from "@/components/form/autofill-summary";
import { FieldRenderer } from "@/components/form/field-renderer";
import { useAutofill } from "@/components/form/use-autofill";
import { INSURANCE_TYPE_INFO } from "@/config/forms/insurance-types";
import type { FieldConfig } from "@/config/forms/types";
import { sameValue } from "@/lib/form/autofill";
import { getSelectedTypes } from "@/lib/form/step-sequence";
import { getVisibleFields } from "@/lib/form/visibility";
import { CONTACT_STEP } from "@/lib/lp/screens";
import { buildStepSchema } from "@/lib/schemas/build-schema";
import { NextButton, ScreenHeading, TEXT_LINK } from "./parts";
import type { LpForm } from "./use-lp-form";

/** Asked on their own screens just before this one. */
const ASKED_BEFORE = ["birthYear", "rkiRegistered"];

/**
 * The last screen: name, phone, e-mail, the address if it is not known yet,
 * and the same consents as in the quote form (text and version from
 * src/config/forms/consents.ts).
 */
export function LpContact({
  lp,
  onSubmit,
}: {
  lp: LpForm;
  onSubmit: () => Promise<string | undefined>;
}) {
  const { form, values } = lp;
  const visible = getVisibleFields(CONTACT_STEP, values);
  const autofilled = useAutofill(CONTACT_STEP, visible, values, form);
  const [editAddress, setEditAddress] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const phoneHintId = useId();

  const isAutofilled = (field: FieldConfig) =>
    field.name in autofilled && sameValue(values[field.name], autofilled[field.name]);

  // Street, postal code and city are read from the address, and only asked
  // for when it cannot be split (as in the quote form).
  const { touchedFields } = form.formState;
  const address = values.homeAddress as { text?: string; id?: string } | undefined;
  const showFallback =
    Boolean(address?.text?.trim()) &&
    Boolean(address?.id || touchedFields.homeAddress || attempted) &&
    visible.some((field) => field.fallbackFor && !field.optional && !isAutofilled(field));

  const fields = visible.filter(
    (field) =>
      !ASKED_BEFORE.includes(field.name) &&
      field.type !== "consent" &&
      (!field.fallbackFor || showFallback),
  );
  const consents = visible.filter((field) => field.type === "consent");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError(undefined);
    setAttempted(true);
    const result = buildStepSchema(CONTACT_STEP, form.getValues()).safeParse(form.getValues());
    if (!result.success) {
      const seen = new Set<string>();
      for (const issue of result.error.issues) {
        const name = String(issue.path[0]);
        if (seen.has(name)) continue;
        form.setError(name, { message: issue.message }, { shouldFocus: seen.size === 0 });
        seen.add(name);
      }
      return;
    }
    setBusy(true);
    const failed = await onSubmit();
    setError(failed);
    // Stays busy on success: the thank-you page is on its way.
    if (failed) setBusy(false);
  }

  function renderField(field: FieldConfig) {
    if (field.name === "homeAddress" && field.autofillGroup && isAutofilled(field) && !editAddress) {
      return (
        <AutofillSummary
          group={{ ...field.autofillGroup, edit: "Ret" }}
          fields={[{ ...field, label: "Adresse" }]}
          values={values}
          onEdit={() => setEditAddress(true)}
        />
      );
    }
    if (field.name === "phone") {
      // The reassurance stands under the field here, not above it.
      return (
        <div role="group" aria-describedby={phoneHintId} className="space-y-2">
          <FieldRenderer
            step={CONTACT_STEP}
            field={{ ...field, description: undefined }}
            control={form.control}
          />
          <p id={phoneHintId} className="text-sm text-muted-foreground">
            {field.description}
          </p>
        </div>
      );
    }
    return <FieldRenderer step={CONTACT_STEP} field={field} control={form.control} />;
  }

  return (
    <>
      <ScreenHeading>{CONTACT_STEP.title}</ScreenHeading>
      <p className="mt-2 text-muted-foreground">{CONTACT_STEP.description}</p>
      <form onSubmit={submit} noValidate className="mt-6 space-y-6">
        <p className="rounded-lg bg-accent px-4 py-3">
          <span className="text-muted-foreground">Du får tilbud på: </span>
          <span className="font-medium">
            {getSelectedTypes(values)
              .map((type) => INSURANCE_TYPE_INFO[type].shortLabel)
              .join(", ")}
          </span>
        </p>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6">
          {fields.map((field) => (
            <div key={field.name} className={field.width === "half" ? "min-w-0" : "col-span-2 min-w-0"}>
              {renderField(field)}
            </div>
          ))}
        </div>
        <div className="space-y-4 border-t pt-6">
          {consents.map((field) => (
            <FieldRenderer key={field.name} step={CONTACT_STEP} field={field} control={form.control} />
          ))}
          <p>
            <Link
              href="/partnere"
              target="_blank"
              prefetch={false}
              className={`${TEXT_LINK} inline-flex min-h-11 items-center`}
            >
              Se, hvem der kan kontakte dig
            </Link>
          </p>
          <p className="flex items-start gap-2 text-muted-foreground">
            <ShieldCheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-foreground" />
            Gratis og uforpligtende. Dine oplysninger deles kun med de selskaber, der skal give dig
            tilbud.
          </p>
        </div>
        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive bg-destructive-soft p-4 font-medium text-destructive"
          >
            <CircleAlertIcon aria-hidden className="mt-1 size-4 shrink-0" />
            <span>{error}</span>
          </p>
        )}
        <NextButton busy={busy} busyLabel="Sender">
          Få mine 3 tilbud
        </NextButton>
      </form>
    </>
  );
}
