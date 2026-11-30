import type { FormConfig } from "@/config/forms/types";
import type { FormValues } from "./step-sequence";

/**
 * Keeps the user's answers in sessionStorage, so a reload, the back button
 * or a visit to another page does not lose them (owner, 2026-11-30, like
 * Findforsikring): contact details are filled in again too. sessionStorage
 * is per tab, stays on the user's device and is cleared when the tab closes
 * and after a successful submit. Drafts from another config version are
 * discarded.
 *
 * Never stored: fields with `noDraft` (trade union membership, GDPR art. 9)
 * and consents, which must always be given again, actively.
 */

/** A copy of the values without `noDraft` fields and consents. */
export function draftableValues(
  config: FormConfig,
  values: FormValues,
): FormValues {
  const copy: FormValues = structuredClone(values);
  for (const step of config.steps) {
    const target = step.insuranceType
      ? (copy[step.insuranceType] as FormValues | undefined)
      : copy;
    if (!target) {
      continue;
    }
    for (const field of step.fields) {
      if (field.noDraft || field.type === "consent") {
        delete target[field.name];
      }
    }
  }
  return copy;
}

const STORAGE_KEY = "hero-insurance:form-draft";

type Draft = { version: string; values: FormValues };

export function loadDraft(version: string): FormValues | undefined {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return undefined;
    }
    const draft = JSON.parse(raw) as Draft;
    return draft.version === version ? draft.values : undefined;
  } catch {
    return undefined;
  }
}

export function saveDraft(version: string, values: FormValues): void {
  try {
    const draft: Draft = { version, values };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Storage can be full or blocked (private mode). The form still works.
  }
}

export function clearDraft(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore: nothing to clear.
  }
}
