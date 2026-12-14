/**
 * Hands a license plate from the car landing page (/bilforsikring) to the quote form.
 *
 * Kept in sessionStorage, not in the URL: a plate can identify its owner,
 * and the form's URL is seen by the Meta Pixel and the server logs. The
 * form reads it once when it starts and then forgets it. No React, and
 * every storage call is guarded, so private windows simply skip it.
 */

const KEY = "hero-insurance:prefill-plate";
const PLATE = /^[A-ZÆØÅ0-9]{2,7}$/;

/** "ab 12 345" -> "AB12345", or undefined if it cannot be a Danish plate. */
export function normalizePlateInput(value: string): string | undefined {
  const plate = value.toUpperCase().replace(/[\s-]/g, "");
  return PLATE.test(plate) ? plate : undefined;
}

export function rememberPlateForForm(plate: string): void {
  try {
    sessionStorage.setItem(KEY, plate);
  } catch {
    // Storage blocked: the visitor types the plate in the form instead.
  }
}

export function readPlateForForm(): string | undefined {
  try {
    const plate = sessionStorage.getItem(KEY);
    return plate && PLATE.test(plate) ? plate : undefined;
  } catch {
    return undefined;
  }
}

export function forgetPlateForForm(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to forget.
  }
}
