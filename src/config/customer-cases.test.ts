import { describe, expect, it } from "vitest";

import { CUSTOMER_CASES, publishableCases, type CustomerCase } from "./customer-cases";

const anne: CustomerCase = {
  firstName: "Anne",
  city: "Odense",
  types: ["car"],
  priceBefore: 9000,
  priceAfter: 7000,
  quote: "Det gik hurtigt.",
};

describe("publishableCases", () => {
  it("shows nothing until there are two complete cases", () => {
    expect(publishableCases([])).toEqual([]);
    expect(publishableCases([anne])).toEqual([]);
    expect(publishableCases([anne, { ...anne, priceAfter: 0 }])).toEqual([]);
    expect(publishableCases([anne, { ...anne, quote: " " }])).toEqual([]);
    expect(publishableCases([anne, { ...anne, firstName: "Bo" }])).toHaveLength(2);
  });

  it("shows at most three", () => {
    expect(publishableCases([anne, anne, anne, anne])).toHaveLength(3);
  });

  it("ships without invented cases", () => {
    expect(publishableCases(CUSTOMER_CASES)).toEqual([]);
  });
});
