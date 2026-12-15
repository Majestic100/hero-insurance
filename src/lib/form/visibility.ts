import type {
  FieldCondition,
  FieldConfig,
  StepConfig,
} from "@/config/forms/types";
import type { FormValues } from "./step-sequence";

/** The values a step's fields read and write: its insurance namespace or the root. */
export function stepValues(step: StepConfig, values: FormValues): FormValues {
  if (!step.insuranceType) {
    return values;
  }
  const nested = values[step.insuranceType];
  return nested && typeof nested === "object" ? (nested as FormValues) : {};
}

function conditionMet(condition: FieldCondition, values: FormValues): boolean {
  const expected =
    typeof condition.equals === "string" ? [condition.equals] : condition.equals;
  const actual = values[condition.field];
  if (Array.isArray(actual)) {
    return actual.some((item) => expected.includes(item));
  }
  return typeof actual === "string" && expected.includes(actual);
}

/**
 * Key under which the form remembers what a field's register lookup found,
 * e.g. "licensePlateFound": the normalized plate, set by the form when the
 * motor register knows it (form-wizard.tsx). Not part of the schema, so it
 * is never stored with the lead.
 */
export function lookupFoundKey(fieldName: string): string {
  return `${fieldName}Found`;
}

/** How a lookup value is compared: upper case, no spaces or dashes. */
export function normalizeLookupValue(value: unknown): string {
  return typeof value === "string" ? value.toUpperCase().replace(/[\s-]/g, "") : "";
}

function hiddenByLookup(field: FieldConfig, values: FormValues): boolean {
  if (!field.hideIfLookupFound) return false;
  const current = normalizeLookupValue(values[field.hideIfLookupFound]);
  return current !== "" && values[lookupFoundKey(field.hideIfLookupFound)] === current;
}

/**
 * The fields of a step that are currently shown. A field with `showIf` is
 * shown only if its condition is met and the field it depends on is itself
 * shown, so chains of conditions behave as expected.
 */
export function getVisibleFields(
  step: StepConfig,
  values: FormValues,
): FieldConfig[] {
  const own = stepValues(step, values);
  const byName = new Map(step.fields.map((field) => [field.name, field]));

  function isVisible(field: FieldConfig, seen: Set<string>): boolean {
    if (hiddenByLookup(field, own)) {
      return false;
    }
    if (!field.showIf) {
      return true;
    }
    const parent = byName.get(field.showIf.field);
    if (!parent || seen.has(parent.name)) {
      return false;
    }
    seen.add(field.name);
    return isVisible(parent, seen) && conditionMet(field.showIf, own);
  }

  return step.fields.filter((field) => isVisible(field, new Set()));
}
