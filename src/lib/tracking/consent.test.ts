import { describe, expect, it } from "vitest";

import { parseConsent, readCookie, serializeConsent } from "./consent";

describe("consent cookie", () => {
  it("round-trips both choices while Clarity is off", () => {
    for (const marketing of [true, false]) {
      const value = serializeConsent({ marketing, statistics: false }, false);
      expect(value).toBe(`v1.marketing-${marketing ? 1 : 0}`);
      expect(parseConsent(value, false)).toEqual({ marketing, statistics: false });
    }
  });

  it("never stores statistics while Clarity is off", () => {
    expect(serializeConsent({ marketing: true, statistics: true }, false)).toBe("v1.marketing-1");
  });

  it("round-trips all four choices while Clarity is on", () => {
    for (const marketing of [true, false]) {
      for (const statistics of [true, false]) {
        const value = serializeConsent({ marketing, statistics }, true);
        expect(value).toBe(`v2.marketing-${marketing ? 1 : 0}.statistics-${statistics ? 1 : 0}`);
        expect(parseConsent(value, true)).toEqual({ marketing, statistics });
      }
    }
  });

  it("asks again when Clarity is switched on or off", () => {
    expect(parseConsent("v1.marketing-1", true)).toBeUndefined();
    expect(parseConsent("v2.marketing-1.statistics-1", false)).toBeUndefined();
    expect(parseConsent("v2.marketing-1", true)).toBeUndefined();
    expect(parseConsent("v1.marketing-1.statistics-1", false)).toBeUndefined();
  });

  it("treats missing, garbage and old versions as no choice", () => {
    for (const withStatistics of [true, false]) {
      expect(parseConsent(undefined, withStatistics)).toBeUndefined();
      expect(parseConsent("yes", withStatistics)).toBeUndefined();
      expect(parseConsent("v0.marketing-1", withStatistics)).toBeUndefined();
    }
  });

  it("reads one cookie from a Cookie header", () => {
    const header = "_fbp=fb.1.1.2; hi_consent=v1.marketing-1; other=a%3Db";
    expect(readCookie(header, "hi_consent")).toBe("v1.marketing-1");
    expect(readCookie(header, "other")).toBe("a=b");
    expect(readCookie(header, "_fbc")).toBeUndefined();
    expect(readCookie(null, "hi_consent")).toBeUndefined();
  });
});
