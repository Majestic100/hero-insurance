"use client";

import { useState, type FormEvent } from "react";

import { AutofillSummary } from "@/components/form/autofill-summary";
import { FieldRenderer, fieldPath } from "@/components/form/field-renderer";
import type { InsuranceType } from "@/config/forms/insurance-types";
import { BBR_GROUP } from "@/config/forms/steps/shared";
import type { FieldConfig } from "@/config/forms/types";
import { stepValues } from "@/lib/form/visibility";
import { lpState, typeStep } from "@/lib/lp/screens";
import { buildFieldSchema } from "@/lib/schemas/build-schema";
import { NextButton, ScreenHeading } from "./parts";
import type { LpForm } from "./use-lp-form";

const COPIED_ADDRESS = { id: "address", title: "Boligens adresse", edit: "Ret adresse" };

/**
 * What BBR knows about the home, shown together with "Ret
 * boligoplysninger". When the address came from the other home insurance it
 * is shown too, so the visitor can change it.
 */
export function LpHome({
  lp,
  type,
  fields,
  onDone,
}: {
  lp: LpForm;
  type: InsuranceType;
  fields: FieldConfig[];
  onDone: () => void;
}) {
  const step = typeStep(type);
  const own = stepValues(step, lp.values);
  const copied = lpState(lp.values).homes?.[type]?.copied;
  const address = step.fields.find((field) => field.name === "address")!;
  const [editing, setEditing] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const { form } = lp;
    let valid = true;
    for (const field of editingAddress ? [address] : fields) {
      const path = fieldPath(step, field);
      const result = buildFieldSchema(field).safeParse(form.getValues(path));
      if (result.success) continue;
      form.setError(path, { message: result.error.issues[0].message }, { shouldFocus: valid });
      valid = false;
    }
    if (!valid) {
      if (!editingAddress) setEditing(true);
      return;
    }
    if (editingAddress) {
      // Another address: fetch that home and show it before going on.
      setBusy(true);
      await lp.lookupHome(type, { copied: true, edited: true });
      setBusy(false);
      setEditingAddress(false);
      return;
    }
    onDone();
  }

  return (
    <>
      <ScreenHeading type={type}>Passer oplysningerne om boligen?</ScreenHeading>
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {copied &&
          (editingAddress ? (
            <FieldRenderer step={step} field={address} control={lp.form.control} />
          ) : (
            <AutofillSummary
              group={COPIED_ADDRESS}
              fields={[{ ...address, label: "Adresse" }]}
              values={own}
              onEdit={() => setEditingAddress(true)}
            />
          ))}
        {!editingAddress &&
          fields.length > 0 &&
          (editing ? (
            <div className="space-y-6">
              {fields.map((field) => (
                <FieldRenderer key={field.name} step={step} field={field} control={lp.form.control} />
              ))}
            </div>
          ) : (
            <AutofillSummary
              group={BBR_GROUP}
              fields={fields.map((field) => ({ ...field, label: field.label.replace(/\?$/, "") }))}
              values={own}
              onEdit={() => setEditing(true)}
            />
          ))}
        <NextButton busy={busy} busyLabel="Henter boligens data">
          {editingAddress ? "Find boligen" : editing ? "Næste" : "Ja, det passer"}
        </NextButton>
      </form>
    </>
  );
}
