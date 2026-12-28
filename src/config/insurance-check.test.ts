import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { quoteFormHref } from "@/lib/form/url-params";

import {
  checkInsurances,
  HOMES,
  HOUSEHOLD,
  NO_ANSWERS,
  toggleVehicle,
  TRAVELS,
  VEHICLES,
  type CheckAnswers,
} from "./insurance-check";

const check = (answers: Partial<CheckAnswers>) => {
  const { required, relevant, types } = checkInsurances({ ...NO_ANSWERS, ...answers });
  return {
    required: required.map((item) => item.path),
    relevant: relevant.map((item) => item.path),
    href: decodeURIComponent(quoteFormHref(types)),
  };
};

/** Every way to tick a list. */
function subsets<T>(items: readonly T[]): T[][] {
  return items.reduce<T[][]>((all, item) => [...all, ...all.map((set) => [...set, item])], [[]]);
}

describe("insurance check", () => {
  it("opens an empty form without answers", () => {
    expect(check({})).toEqual({ required: [], relevant: [], href: "/tilbud" });
    expect(check({ vehicles: ["none"] })).toEqual({ required: [], relevant: [], href: "/tilbud" });
  });

  it("asks for a building insurance only for an owned home and a holiday home", () => {
    expect(check({ home: "owned" }).href).toBe("/tilbud?forsikring=indbo,hus");
    expect(check({ home: "coop" }).href).toBe("/tilbud?forsikring=indbo");
    expect(check({ home: "rented" }).href).toBe("/tilbud?forsikring=indbo");
    expect(check({ home: "holiday" }).href).toBe("/tilbud?forsikring=indbo,fritidshus");
    for (const { id } of HOMES) expect(check({ home: id }).required).toEqual([]);
  });

  it("lists liability as required and comprehensive cover as voluntary for each vehicle", () => {
    expect(check({ vehicles: ["car", "electric", "motorcycle"] })).toEqual({
      required: ["/bilforsikring", "/elbilforsikring", "/mc-forsikring"],
      relevant: ["/bilforsikring", "/elbilforsikring", "/mc-forsikring"],
      href: "/tilbud?forsikring=bil,mc-atv-knallert",
    });
  });

  it("requires liability for a dog, not for other pets", () => {
    expect(check({ household: ["pets"], dog: true }).required).toEqual(["/dyreforsikring"]);
    expect(check({ household: ["pets"], dog: false }).required).toEqual([]);
    // The answer about the dog does not count when "Kæledyr" is unticked again.
    expect(check({ dog: true }).required).toEqual([]);
  });

  it("mentions accident, life and travel insurance", () => {
    expect(check({ household: ["children", "partner"], travels: ["europe", "world"] })).toEqual({
      required: [],
      relevant: ["/ulykkesforsikring", "/livsforsikring", "/rejseforsikring"],
      href: "/tilbud?forsikring=ulykke-sundhed,rejse",
    });
  });

  it("never repeats an insurance or links to a page that is not there, whatever is ticked", () => {
    const vehicleIds = VEHICLES.map(({ id }) => id).filter((id) => id !== "none");
    for (const home of [undefined, ...HOMES.map(({ id }) => id)]) {
      for (const vehicles of subsets(vehicleIds)) {
        for (const household of subsets(HOUSEHOLD.map(({ id }) => id))) {
          for (const travels of subsets(TRAVELS.map(({ id }) => id))) {
            const result = checkInsurances({ home, vehicles, household, dog: true, travels });
            const titles = [...result.required, ...result.relevant].map((item) => item.title);
            expect(new Set(titles).size).toBe(titles.length);
            expect(new Set(result.types).size).toBe(result.types.length);
          }
        }
      }
    }
    const all = checkInsurances({
      home: "owned",
      vehicles: vehicleIds,
      household: ["children", "pets"],
      dog: true,
      travels: ["world"],
    });
    for (const item of [...all.required, ...all.relevant, ...checkInsurances({ ...NO_ANSWERS, home: "holiday" }).relevant]) {
      expect(existsSync(path.join(__dirname, "../app", item.path, "page.tsx")), item.path).toBe(true);
    }
  });

  it("lets no vehicle and the vehicles rule each other out", () => {
    expect(toggleVehicle(["car", "motorcycle"], "none")).toEqual(["none"]);
    expect(toggleVehicle(["none"], "electric")).toEqual(["electric"]);
    expect(toggleVehicle(["car", "electric"], "car")).toEqual(["electric"]);
    expect(toggleVehicle(["none"], "none")).toEqual([]);
  });
});
