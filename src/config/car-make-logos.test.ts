import { existsSync, readdirSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { carMakeLogo } from "./car-make-logos";
import { CAR_MAKES } from "./forms/car-brands";

describe("carMakeLogo", () => {
  it.each([
    ["VOLKSWAGEN GOLF 1.5 TSI EVO 150 DSG7 (2019)", "volkswagen"],
    ["VW Polo", "volkswagen"],
    ["CITROËN C3 (2020)", "citroen"],
    ["Citroen C3", "citroen"],
    ["ŠKODA OCTAVIA", "skoda"],
    ["ASTON MARTIN DB9", "aston_martin"],
    ["DS 3", "ds"],
  ])("%s", (vehicle, make) => {
    expect(carMakeLogo(vehicle)).toBe(`/images/car-makes/${make}.svg`);
  });

  it("has no logo for unknown makes, part of a name or nothing", () => {
    for (const vehicle of ["MERCEDES-BENZ C 220", "MINIBUS X", "Trabant 601", "", undefined]) {
      expect(carMakeLogo(vehicle)).toBeUndefined();
    }
  });

  it("has a file for every logo and a logo for every file", () => {
    const paths = CAR_MAKES.map(({ label }) => carMakeLogo(`${label} X`)).filter(Boolean);
    for (const path of paths) expect(existsSync(`public${path}`)).toBe(true);
    expect(paths).toHaveLength(readdirSync("public/images/car-makes").length);
  });
});
