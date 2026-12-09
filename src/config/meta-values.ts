/**
 * What a lead is worth to us, in DKK, sent to Meta as the `value` (currency
 * DKK) of the Lead and of every later stage of the same lead (LeadContacted,
 * LeadQuoted, LeadSold). Meta uses it for value-based bidding and shows it
 * as conversion value in Ads Manager.
 *
 * Worked out only from what the person chose in the form (never from what
 * happens later), like the partner's price per lead. Kept on the low side on
 * purpose (owner, 2026-12-09: Tryg pays 800-1200 DKK for a good lead; aim
 * low). Shared by the browser (pixel Lead) and the server, so both copies of
 * an event carry the same value.
 */
export const LEAD_VALUE_DKK = {
  /** At least one of the main types (MAIN_TYPES). */
  main: 500,
  /** Only smaller types (travel, pet, boat, ...). */
  smallOnly: 250,
  /** Each type beyond the first. */
  perExtraType: 100,
  /** Answered "Hvad fik dig til at søge tilbud i dag?" (a reason to switch). */
  searchReason: 100,
  /** Never more than this. */
  max: 800,
} as const;

/** The insurances that are worth most to the partner. */
const MAIN_TYPES: readonly string[] = ["car", "house", "home_contents", "holiday_home"];

/** The lead's value in DKK; 0 when no insurance was chosen. */
export function leadValueDkk(insuranceTypes: readonly string[], hasSearchReason: boolean): number {
  if (insuranceTypes.length === 0) return 0;
  const base = insuranceTypes.some((type) => MAIN_TYPES.includes(type))
    ? LEAD_VALUE_DKK.main
    : LEAD_VALUE_DKK.smallOnly;
  const total =
    base +
    (insuranceTypes.length - 1) * LEAD_VALUE_DKK.perExtraType +
    (hasSearchReason ? LEAD_VALUE_DKK.searchReason : 0);
  return Math.min(total, LEAD_VALUE_DKK.max);
}

/** `{ value, currency }` for Meta's custom_data, or {} without a value. */
export function metaValue(valueDkk: number | null | undefined): { value?: number; currency?: "DKK" } {
  return typeof valueDkk === "number" && valueDkk > 0 ? { value: valueDkk, currency: "DKK" } : {};
}
