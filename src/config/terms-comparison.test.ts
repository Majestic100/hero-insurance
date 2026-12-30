import { describe, expect, it } from "vitest";

import { INSURERS, statusDiffers, TERMS_TYPES } from "./terms-comparison";

const points = TERMS_TYPES.flatMap((type) => type.points);

describe("insurers' terms side by side", () => {
  it("has a page number and a text for every insurer at every point", () => {
    for (const point of points) {
      for (const { id } of INSURERS) {
        expect(point.cells[id].text, `${point.id} ${id}`).toMatch(/\.$/);
        expect(point.cells[id].pages, `${point.id} ${id}`).toMatch(/^\d[\d, og-]*$/);
      }
      // A point is about cover at all insurers or at none of them.
      const withStatus = INSURERS.filter(({ id }) => point.cells[id].status).length;
      expect([0, INSURERS.length], point.id).toContain(withStatus);
    }
    for (const type of TERMS_TYPES) {
      expect(new Set(type.points.map((point) => point.id)).size).toBe(type.points.length);
    }
  });

  it("names no winner, gives no advice and has no link to the form", () => {
    expect(JSON.stringify(TERMS_TYPES)).not.toMatch(/\/tilbud|bedst|billigst|dårlig|anbefal|du bør|—/i);
  });

  it("finds the points where the cover sits in different places", () => {
    const bike = points.find((point) => point.id === "cykeltyveri")!;
    expect(statusDiffers(bike, ["tryg", "if"])).toBe(false);
    expect(statusDiffers(bike, ["tryg", "gf"])).toBe(true);
  });
});
