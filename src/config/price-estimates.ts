import { INSURANCE_TYPES, type InsuranceType } from "./forms/insurance-types";

/**
 * What others typically pay a month per insurance type, for the price check
 * on the homepage ("Andre med bilforsikring betaler typisk X til Y kr. om
 * måneden"). The owner fills these in from documented figures (owner,
 * 2026-12-15). Until both numbers of a type are filled in, its estimate line
 * is hidden: never put in a guess.
 *
 * TODO(owner): fill in `min` and `max` in kroner per month, see
 * docs/huskeliste.md.
 */
export type PriceEstimate = { min: number | null; max: number | null };

export const PRICE_ESTIMATES: Record<InsuranceType, PriceEstimate> = {
  car: { min: null, max: null },
  home_contents: { min: null, max: null },
  house: { min: null, max: null },
  accident_health: { min: null, max: null },
  health: { min: null, max: null },
  travel: { min: null, max: null },
  holiday_home: { min: null, max: null },
  motorcycle_atv_moped: { min: null, max: null },
  boat: { min: null, max: null },
  caravan: { min: null, max: null },
  pet: { min: null, max: null },
  life: { min: null, max: null },
  change_of_ownership: { min: null, max: null },
};

/** The range to show for a type, or undefined while it is not filled in. */
export function priceEstimate(
  type: InsuranceType,
  estimates: Record<InsuranceType, PriceEstimate> = PRICE_ESTIMATES,
): { min: number; max: number } | undefined {
  const { min, max } = estimates[type];
  if (min === null || max === null || min <= 0 || max < min) return undefined;
  return { min, max };
}

/**
 * Types offered in the price check, in the form's order. Not change of
 * ownership: it is bought once, at a sale, so there is no yearly price.
 */
export const PRICE_CHECK_TYPES: readonly InsuranceType[] = INSURANCE_TYPES.filter(
  (type) => type !== "change_of_ownership",
);
