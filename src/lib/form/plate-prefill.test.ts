import { describe, expect, it } from "vitest";

import { normalizePlateInput } from "./plate-prefill";

describe("normalizePlateInput", () => {
  it("strips spaces and dashes and upper-cases", () => {
    expect(normalizePlateInput("ab 12 345")).toBe("AB12345");
    expect(normalizePlateInput("ab-12-345")).toBe("AB12345");
    expect(normalizePlateInput("æø 1")).toBe("ÆØ1");
  });

  it("rejects what cannot be a Danish plate", () => {
    expect(normalizePlateInput("")).toBeUndefined();
    expect(normalizePlateInput("A")).toBeUndefined();
    expect(normalizePlateInput("AB123456")).toBeUndefined();
    expect(normalizePlateInput("AB.12")).toBeUndefined();
  });
});
