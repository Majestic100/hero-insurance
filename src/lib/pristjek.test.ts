import { describe, expect, it } from "vitest";

import { PRISTJEK_RANGES } from "@/config/pristjek-ranges";
import { parseKroner, priceStatus, pristjekRange, readPriceCheck, yearlyPrice } from "./pristjek";

describe("price check", () => {
  it("reads kroner as people write them", () => {
    expect(["500", "5.500 kr.", "5500", "458,33", "abc"].map(parseKroner)).toEqual([
      500, 5500, 5500, 458, undefined,
    ]);
  });

  it("compares per year, whatever was typed", () => {
    expect(yearlyPrice("500", "monthly")).toBe(6000);
    expect(yearlyPrice("6.000", "yearly")).toBe(6000);
    expect(yearlyPrice("5", "monthly")).toBeUndefined();
    expect(yearlyPrice("", "yearly")).toBeUndefined();
  });

  it("counts the ends of the range as within", () => {
    const range = { min: 1000, max: 2000 };
    expect([999, 1000, 2000, 2001].map((price) => priceStatus(price, range))).toEqual([
      "under",
      "within",
      "within",
      "over",
    ]);
  });

  it("has no range while the numbers are missing or wrong", () => {
    const ranges = {
      ...PRISTJEK_RANGES,
      bil: { min: 3000, max: 9000 },
      elbil: { min: null, max: 9000 },
      hus: { min: 9000, max: 3000 },
    };
    expect(pristjekRange("bil", ranges, false)).toEqual({ min: 3000, max: 9000, placeholder: false });
    expect(pristjekRange("elbil", ranges, false)).toBeUndefined();
    expect(pristjekRange("hus", ranges, false)).toBeUndefined();
    expect(pristjekRange("elbil", ranges, true)?.placeholder).toBe(true);
  });

  it("never trusts a submitted price check", () => {
    expect(readPriceCheck({ type: "bil", price: 500, period: "monthly", status: "over" })).toMatchObject({
      type: "bil",
      price: 500,
      period: "monthly",
    });
    for (const bad of [
      null,
      { type: "toString", price: 500, period: "monthly" },
      { type: "bil", price: "500", period: "monthly" },
      { type: "bil", price: 500, period: "weekly" },
      { type: "bil", price: 1e9, period: "yearly" },
    ]) {
      expect(readPriceCheck(bad)).toBeUndefined();
    }
  });
});
