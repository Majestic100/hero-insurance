import { describe, expect, it } from "vitest";

import { cleanCity, withCity } from "./city";

describe("city in the headline", () => {
  it("accepts place names", () => {
    expect(["Aarhus", " københavn  s ", "Nykøbing Falster", "Hals-Egense"].map(cleanCity)).toEqual([
      "Aarhus",
      "København s",
      "Nykøbing Falster",
      "Hals-Egense",
    ]);
  });

  it("ignores everything else", () => {
    for (const bad of [
      undefined,
      "",
      "A",
      "<b>Aarhus</b>",
      "{LOCATION(City)}",
      "{{adset.name}}",
      "https://example.com",
      "Aarhus 8000",
      "Ring til os nu i dag",
      "a".repeat(31),
    ]) {
      expect(cleanCity(bad)).toBe("");
    }
  });

  it("fills in the headline", () => {
    expect(withCity("Er din forsikring steget{by}?", "Aarhus")).toBe("Er din forsikring steget i Aarhus?");
    expect(withCity("Er din forsikring steget{by}?", "Bornholm")).toBe("Er din forsikring steget på Bornholm?");
    expect(withCity("Er din forsikring steget{by}?", "")).toBe("Er din forsikring steget?");
  });
});
