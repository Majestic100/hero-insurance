import { describe, expect, it } from "vitest";

import { formatDanishPhone, normalizeDanishPhone } from "./format-phone";

describe("normalizeDanishPhone", () => {
  it("strips spaces, hyphens and a Danish country-code prefix", () => {
    expect(normalizeDanishPhone("12 34 56 78")).toBe("12345678");
    expect(normalizeDanishPhone("+45 12345678")).toBe("12345678");
    expect(normalizeDanishPhone("+4512345678")).toBe("12345678");
    expect(normalizeDanishPhone("0045 1234-5678")).toBe("12345678");
    expect(normalizeDanishPhone("004512345678")).toBe("12345678");
    expect(normalizeDanishPhone("12345678")).toBe("12345678");
  });
});

describe("formatDanishPhone", () => {
  it("adds +45 and splits the number in pairs", () => {
    expect(formatDanishPhone("70707070")).toBe("+45 70 70 70 70");
    expect(formatDanishPhone("12345678")).toBe("+45 12 34 56 78");
  });

  it("accepts a number that already has the country code or spaces", () => {
    expect(formatDanishPhone("+4512345678")).toBe("+45 12 34 56 78");
    expect(formatDanishPhone("004512345678")).toBe("+45 12 34 56 78");
    expect(formatDanishPhone("12 34 56 78")).toBe("+45 12 34 56 78");
  });

  it("leaves anything else as it was", () => {
    expect(formatDanishPhone("+46701234567")).toBe("+46701234567");
    expect(formatDanishPhone("1234")).toBe("1234");
  });
});
