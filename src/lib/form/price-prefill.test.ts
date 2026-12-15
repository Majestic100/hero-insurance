import { describe, expect, it } from "vitest";

import { parsePriceInput } from "./price-prefill";

describe("parsePriceInput", () => {
  it("reads Danish amounts", () => {
    expect(parsePriceInput("6.500")).toBe(6500);
    expect(parsePriceInput("6500 kr.")).toBe(6500);
    expect(parsePriceInput(" 12 000 ")).toBe(12000);
  });

  it("rejects what cannot be a yearly price", () => {
    expect(parsePriceInput("")).toBeUndefined();
    expect(parsePriceInput("abc")).toBeUndefined();
    expect(parsePriceInput("50")).toBeUndefined();
    expect(parsePriceInput("5000000")).toBeUndefined();
  });
});
