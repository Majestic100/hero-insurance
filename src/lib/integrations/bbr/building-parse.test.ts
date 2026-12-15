import { describe, expect, it } from "vitest";

import { ROOF_TYPES } from "@/config/forms/steps/shared";
import { homeContentsFields } from "@/config/forms/steps/home-contents";
import {
  buildingFacts,
  RESIDENCE_TYPE_BY_BBR_CODE,
  ROOF_TYPE_BY_BBR_CODE,
} from "./building-parse";

const house = {
  status: "6",
  byg021BygningensAnvendelse: "120",
  byg026Opfoerelsesaar: 1964,
  byg033Tagdaekningsmateriale: "3",
  byg039BygningensSamledeBoligAreal: 124,
};

describe("buildingFacts", () => {
  it("reads the home and ignores sheds and garages", () => {
    const shed = { ...house, byg021BygningensAnvendelse: "930", byg039BygningensSamledeBoligAreal: 300 };
    expect(buildingFacts({ BBR_Bygning: { nodes: [shed, house] } })).toEqual({
      buildYear: 1964,
      livingArea: 124,
      roofType: "hard",
      residenceType: "detached_house",
      houseType: "detached",
    });
  });

  it("ignores buildings that are gone", () => {
    const demolished = { ...house, status: "11", byg026Opfoerelsesaar: 1900, byg039BygningensSamledeBoligAreal: 500 };
    expect(buildingFacts({ BBR_Bygning: { nodes: [demolished, house] } })?.buildYear).toBe(1964);
  });

  it("gives only the kind of home for apartment blocks, so the block's area is never used", () => {
    const block = { ...house, byg021BygningensAnvendelse: "140", byg039BygningensSamledeBoligAreal: 2262 };
    expect(buildingFacts({ BBR_Bygning: { nodes: [block] } })).toEqual({ residenceType: "apartment" });
    expect(buildingFacts({ BBR_Bygning: { nodes: [{ ...block, status: "11" }] } })).toBeUndefined();
    expect(buildingFacts({})).toBeUndefined();
  });

  it("reads terraced houses", () => {
    const terraced = { ...house, byg021BygningensAnvendelse: "131" };
    expect(buildingFacts({ BBR_Bygning: { nodes: [terraced] } })?.residenceType).toBe("terraced_house");
  });

  it("maps every BBR use code to a residence option in the form", () => {
    const field = homeContentsFields.find((f) => f.name === "residenceType");
    const options = field && "options" in field ? field.options.map((o) => o.value) : [];
    for (const value of Object.values(RESIDENCE_TYPE_BY_BBR_CODE)) {
      expect(options).toContain(value);
    }
  });

  it("leaves out facts BBR does not have", () => {
    const sparse = { ...house, byg026Opfoerelsesaar: null, byg033Tagdaekningsmateriale: "80" };
    expect(buildingFacts({ BBR_Bygning: { nodes: [sparse] } })).toEqual({
      livingArea: 124,
      residenceType: "detached_house",
      houseType: "detached",
    });
  });

  it("maps every BBR roof to a roof option in the form", () => {
    const options: string[] = ROOF_TYPES.map((option) => option.value);
    for (const value of Object.values(ROOF_TYPE_BY_BBR_CODE)) {
      if (value) {
        expect(options).toContain(value);
      }
    }
  });
});
