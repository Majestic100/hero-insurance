import { describe, expect, it } from "vitest";

import { parsePriceInput } from "./price-prefill";

describe("parsePriceInput", () => {
  it("reads Danish amounts", () => {
    expect(parsePriceInput("1.500")).toBe(1500);
    expect(parsePriceInput("500 kr.")).toBe(500);
    expect(parsePriceInput(" 12 000 ")).toBe(12000);
  });

  it("rejects what cannot be a monthly price", () => {
    expect(parsePriceInput("")).toBeUndefined();
    expect(parsePriceInput("abc")).toBeUndefined();
    expect(parsePriceInput("5")).toBeUndefined();
    expect(parsePriceInput("500000")).toBeUndefined();
  });
});
