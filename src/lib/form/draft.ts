import type { FormConfig } from "@/config/forms/types";
import type { InsuranceType } from "@/config/forms/insurance-types";
import { getSelectedTypes, type FormValues } from "./step-sequence";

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
/** The ad landing pages (/lp/<slug>): their own draft, so types never mix. */
export const LP_STORAGE_KEY = "hero-insurance:lp-draft";

type Draft = { version: string; values: FormValues };

export function loadDraft(version: string, key = STORAGE_KEY): FormValues | undefined {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) {
      return undefined;
    }
    const draft = JSON.parse(raw) as Draft;
    return draft.version === version ? draft.values : undefined;
  } catch {
    return undefined;
  }
}

export function saveDraft(version: string, values: FormValues, key = STORAGE_KEY): void {
  try {
    const draft: Draft = { version, values };
    window.sessionStorage.setItem(key, JSON.stringify(draft));
  } catch {
    // Storage can be full or blocked (private mode). The form still works.
  }
}

export function clearDraft(key = STORAGE_KEY): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore: nothing to clear.
  }
}

/**
 * Contact answers about the person, not about what is insured: they stay
 * when a link starts a new request (owner, 2026-12-17: name, phone and
 * e-mail; birth year and RKI are about the person too).
 */
export const PERSON_FIELDS = ["fullName", "phone", "email", "birthYear", "rkiRegistered"] as const;

/**
 * Whether a link's types belong to a different request than the draft: the
 * draft had types chosen and none of them is in the link (e.g. a draft for
 * a house, then an ad for car insurance). Then the draft's addresses, home
 * and vehicle answers would be someone else's or out of date.
 */
export function linkStartsNewRequest(
  draft: FormValues | undefined,
  linkTypes: readonly InsuranceType[],
): boolean {
  if (!draft || linkTypes.length === 0) return false;
  const before = getSelectedTypes(draft);
  return before.length > 0 && !linkTypes.some((type) => before.includes(type));
}

/** Only the person's answers from a draft, so nothing type specific carries over. */
export function personOnly(draft: FormValues): FormValues {
  const kept: FormValues = {};
  for (const name of PERSON_FIELDS) {
    if (draft[name] !== undefined) kept[name] = draft[name];
  }
  return kept;
}
