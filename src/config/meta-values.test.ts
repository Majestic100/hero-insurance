import { describe, expect, it } from "vitest";

import { leadValueDkk, metaValue } from "./meta-values";

describe("leadValueDkk", () => {
  it.each([
    [["car"], false, 500],
    [["car"], true, 600],
    [["car", "house", "home_contents"], false, 700],
    [["car", "house", "home_contents"], true, 800],
    [["car", "house", "home_contents", "travel", "pet"], true, 800],
    [["travel"], false, 250],
    [["travel", "pet"], true, 450],
    [[], true, 0],
  ])("%j with a search reason %s is worth %i DKK", (types, reason, expected) => {
    expect(leadValueDkk(types, reason)).toBe(expected);
  });
});

describe("metaValue", () => {
  it("gives value and currency only for a positive amount", () => {
    expect(metaValue(500)).toEqual({ value: 500, currency: "DKK" });
    expect(metaValue(0)).toEqual({});
    expect(metaValue(undefined)).toEqual({});
  });
});
