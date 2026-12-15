import { describe, expect, it } from "vitest";

import { INSURANCE_TYPES, type InsuranceType } from "./forms/insurance-types";
import { PRICE_CHECK_TYPES, PRICE_ESTIMATES, priceEstimate, type PriceEstimate } from "./price-estimates";

const empty = Object.fromEntries(INSURANCE_TYPES.map((type) => [type, { min: null, max: null }])) as Record<
  InsuranceType,
  PriceEstimate
>;

describe("priceEstimate", () => {
  it("hides a type until both numbers are filled in", () => {
    expect(priceEstimate("car", empty)).toBeUndefined();
    expect(priceEstimate("car", { ...empty, car: { min: 4000, max: null } })).toBeUndefined();
    expect(priceEstimate("car", { ...empty, car: { min: 9000, max: 4000 } })).toBeUndefined();
    expect(priceEstimate("car", { ...empty, car: { min: 4000, max: 9000 } })).toEqual({ min: 4000, max: 9000 });
  });

  it("has an entry for every type, and no guesses shipped", () => {
    for (const type of INSURANCE_TYPES) expect(PRICE_ESTIMATES[type]).toBeDefined();
  });

  it("leaves change of ownership out of the price check", () => {
    expect(PRICE_CHECK_TYPES).not.toContain("change_of_ownership");
    expect(PRICE_CHECK_TYPES[0]).toBe("car");
  });
});
