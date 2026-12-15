import type { InsuranceType } from "./forms/insurance-types";

/**
 * Real customers who saved, for the "Rigtige cases" section on the homepage
 * (owner, 2026-12-15). Only real cases with the customer's permission and
 * documented prices: never invent one. The section stays hidden until at
 * least two complete cases are listed.
 *
 * TODO(owner): add cases, see docs/huskeliste.md.
 */
export type CustomerCase = {
  /** First name only. */
  firstName: string;
  city: string;
  types: readonly InsuranceType[];
  /** Kroner per year before and after. */
  priceBefore: number;
  priceAfter: number;
  /** A short quote in the customer's own words. */
  quote: string;
};

export const CUSTOMER_CASES: readonly CustomerCase[] = [];

/** How many complete cases the section needs before it is shown. */
export const MIN_CASES = 2;

function isComplete(item: CustomerCase): boolean {
  return (
    item.firstName.trim() !== "" &&
    item.city.trim() !== "" &&
    item.types.length > 0 &&
    item.quote.trim() !== "" &&
    item.priceAfter > 0 &&
    item.priceBefore > item.priceAfter
  );
}

/** The cases to show (at most 3), or none while there are too few. */
export function publishableCases(cases: readonly CustomerCase[] = CUSTOMER_CASES): CustomerCase[] {
  const complete = cases.filter(isComplete);
  return complete.length >= MIN_CASES ? complete.slice(0, 3) : [];
}
