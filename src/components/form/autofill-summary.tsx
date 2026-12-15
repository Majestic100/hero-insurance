import { PencilIcon } from "lucide-react";

import type { AutofillGroup, FieldConfig } from "@/config/forms/types";
import type { FormValues } from "@/lib/form/step-sequence";

/** The value as the user would say it: the option's label, the unit, etc. */
export function displayFieldValue(field: FieldConfig, value: unknown): string {
  if (value === undefined || value === null || value === "") return "";
  switch (field.type) {
    case "single-choice":
    case "select":
      return field.options.find((option) => option.value === value)?.label ?? String(value);
    case "number":
      return `${Number(value).toLocaleString("da-DK")}${field.unit ? ` ${field.unit}` : ""}`;
    case "address":
      return typeof value === "object" && value && "text" in value ? String(value.text) : "";
    default:
      return String(value);
  }
}

/**
 * Fields filled in from a register or an earlier step, shown as lines
 * instead of inputs, with one button to change them (owner, 2026-12-15:
 * ask only for what we cannot look up, but let the customer correct it).
 */
export function AutofillSummary({
  group,
  fields,
  values,
  onEdit,
}: {
  group: AutofillGroup;
  fields: readonly FieldConfig[];
  values: FormValues;
  onEdit: () => void;
}) {
  return (
    <section aria-label={group.title} className="rounded-lg border bg-accent p-4">
      <h2 className="font-medium">{group.title}</h2>
      <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name} className="flex flex-wrap gap-x-1.5">
            <dt className="text-muted-foreground">{field.label}:</dt>
            <dd className="font-medium">{displayFieldValue(field, values[field.name])}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={onEdit}
        className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand underline underline-offset-4 hover:text-cta-hover"
      >
        <PencilIcon aria-hidden className="size-4" />
        {group.edit}
      </button>
    </section>
  );
}
