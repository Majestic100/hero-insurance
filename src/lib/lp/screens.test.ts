import { describe, expect, it } from "vitest";

import { cleanAttribution } from "@/lib/tracking/attribution";
import { LP_GUIDES } from "@/config/lp-guides";
import { LP_PAGE_LIST, LP_PAGES, lpPath, lpSlug, type LpPage } from "@/config/lp-pages";
import type { FormValues } from "@/lib/form/step-sequence";
import {
  buildScreens,
  currentIndex,
  lpCounterId,
  lpCounterIds,
  lpDefaultValues,
  lpLeadValues,
  lpSelectedTypes,
  type LpState,
} from "./screens";

const EGEVEJ = { text: "Egevej 5, 4030 Tune", id: "0a3f5081-1b18-32b8-e044-0003ba298018" };

function values(page: LpPage, lp: LpState, answers: FormValues = {}): FormValues {
  return { ...lpDefaultValues(page), ...answers, lp };
}
const chosenOn = (page: LpPage) => page.choices?.map(({ type }) => type);
const ids = (page: LpPage, v: FormValues) =>
  buildScreens(page, v).map((screen) => screen.id);

/** Every page, and every flow an entry page can lead into, with all extras. */
const EVERYTHING: { page: LpPage; state: LpState }[] = [...LP_PAGE_LIST, ...LP_GUIDES.map(({ page }) => page)].flatMap((page) =>
  (page.entries?.map(({ flow }) => flow) ?? [undefined]).map((flow) => {
    const asked: LpPage = flow ? LP_PAGES[flow] : page;
    const bundle = Object.fromEntries(asked.bundles.map(({ type }) => [type, "yes" as const]));
    return { page, state: { flow, bundle, chosen: chosenOn(asked) } };
  }),
);

describe("landing page screens", () => {
  it("asks for the car's facts only when the plate lookup did not answer", () => {
    const found = ids(LP_PAGES.bil, values(LP_PAGES.bil, { car: { plate: "AB12345", status: "found" } }));
    expect(found.slice(0, 3)).toEqual(["start", "bil-bekraeft", "bil-coverage"]);
    expect(found).not.toContain("bil-make");

    const manual = ids(
      LP_PAGES.bil,
      values(LP_PAGES.bil, { car: { status: "manual" } }, { car: { hasLicensePlate: "no" } }),
    );
    expect(manual).toContain("bil-make");
    expect(manual).not.toContain("bil-bekraeft");
  });

  it("asks only for what BBR could not fill in", () => {
    const screens = ids(
      LP_PAGES.hus,
      values(
        LP_PAGES.hus,
        { homes: { house: { address: EGEVEJ.id, filled: ["houseType", "livingArea"] } } },
        { house: { address: EGEVEJ, houseType: "detached", livingArea: 124 } },
      ),
    );
    expect(screens).toContain("hus-bolig");
    expect(screens).toContain("hus-build-year");
    expect(screens).not.toContain("hus-living-area");
  });

  it("adds a bundled insurance on yes and nothing on no", () => {
    const yes = values(LP_PAGES.bil, { bundle: { home_contents: "yes" } });
    const no = values(LP_PAGES.bil, { bundle: { home_contents: "no" } });
    expect(ids(LP_PAGES.bil, yes)).toContain("indbo-adresse");
    // Only the required questions about the extra insurance.
    expect(ids(LP_PAGES.bil, yes)).not.toContain("indbo-current-insurer");
    expect(ids(LP_PAGES.bil, no)).not.toContain("indbo-adresse");
    expect(lpSelectedTypes(LP_PAGES.bil, { bundle: { home_contents: "yes" } })).toEqual(["car", "home_contents"]);
    expect(lpSelectedTypes(LP_PAGES.bil, { bundle: { home_contents: "no" } })).toEqual(["car"]);
  });

  it("asks only about the insurances picked on /lp/saml", () => {
    const page = LP_PAGES.saml;
    expect(currentIndex(buildScreens(page, values(page, {})), "kontakt")).toBe(0);
    expect(lpDefaultValues(page).insuranceTypes).toEqual([]);

    const contents = ids(page, values(page, { chosen: ["home_contents"] }));
    expect(contents.slice(0, 2)).toEqual(["start", "indbo-adresse"]);
    expect(contents.some((id) => /^(bil|hus)-/.test(id))).toBe(false);
    expect(contents).toContain("indbo-current-insurer");

    // In the page's order, not the order of the taps.
    expect(lpSelectedTypes(page, { chosen: ["home_contents", "house", "car"] })).toEqual([
      "car",
      "house",
      "home_contents",
    ]);
  });

  it("leads from one tap on /lp/prisstigning into the picked page's questions", () => {
    const page = LP_PAGES.prisstigning;
    expect(ids(page, values(page, {}))[0]).toBe("start");
    expect(lpSelectedTypes(page, {})).toEqual([]);
    const house = ids(page, values(page, { flow: "hus" }));
    expect(house.slice(0, 2)).toEqual(["start", "hus-adresse"]);
    expect(house).toContain("tilvalg-indbo");
    expect(lpSelectedTypes(page, { flow: "hus" })).toEqual(["house"]);

    expect(ids(page, values(page, { flow: "saml" })).slice(0, 2)).toEqual(["start", "valg"]);
    expect(lpSelectedTypes(page, { flow: "saml", chosen: ["car"] })).toEqual(["car"]);
  });

  it("does not ask an electric car owner about the fuel", () => {
    const page = LP_PAGES.elbil;
    const start = lpDefaultValues(page);
    expect((start.car as FormValues).fuelType).toBe("electric");
    const manual = { ...start, car: { ...(start.car as FormValues), hasLicensePlate: "no" } };
    const screens = ids(page, { ...manual, lp: { car: { status: "manual" } } });
    expect(screens).toContain("bil-make");
    expect(screens).not.toContain("bil-fuel-type");
  });

  it("asks a house buyer only for the price of the home besides the house", () => {
    const page = LP_PAGES.huskoeb;
    const screens = ids(page, values(page, {}));
    expect(screens.filter((id) => id.startsWith("ejerskifte-"))).toEqual(["ejerskifte-sale-price"]);
    expect(screens).not.toContain("hus-current-insurer");
    expect(lpSelectedTypes(page, {})).toEqual(["house", "change_of_ownership"]);
    const house = { address: EGEVEJ, buildYear: 1970, livingArea: 124 };
    expect(lpLeadValues(page, values(page, {}, { house })).change_of_ownership).toMatchObject(house);
    expect((lpDefaultValues(page).change_of_ownership as FormValues).role).toBe("buyer");
  });

  it("never asks for the type, plate or price again after the price check", () => {
    const page = LP_PAGES.pristjek;
    const price = { text: "500", period: "monthly", postalCode: "" } as const;
    const car = { plate: "AB12345", status: "found" } as const;
    const state: LpState = { flow: "bil", price, car };
    const plate = { car: { hasLicensePlate: "yes", licensePlate: "AB12345" } };
    const screens = ids(page, values(page, state, plate));
    expect(screens.slice(0, 4)).toEqual(["start", "resultat", "bil-bekraeft", "bil-coverage"]);
    expect(screens).not.toContain("bil-current-monthly-price");
    expect(currentIndex(buildScreens(page, values(page, state, plate)), "kontakt")).toBe(1);
    // "Nej" to the car: the plate can be corrected.
    expect(ids(page, values(page, { ...state, car: { rejected: true } }))).toContain("bil-nummerplade");
    // Postal code first for a home.
    const home = buildScreens(page, values(page, { flow: "hus", price }));
    expect(home[0].done()).toBe(false);
  });

  it("never moves the progress bar back", () => {
    for (const { page, state } of EVERYTHING) {
      for (const now of [{}, state]) {
        const progress = buildScreens(page, values(page, now)).map((screen) => screen.progress);
        expect(progress).toEqual([...progress].sort((a, b) => a - b));
      }
    }
  });

  it("does not let a link skip past an unanswered question", () => {
    const screens = buildScreens(LP_PAGES.bil, values(LP_PAGES.bil, {}));
    expect(currentIndex(screens, "kontakt")).toBe(0);
  });

  it("picks no answer in advance and never sends its own state", () => {
    const start = lpDefaultValues(LP_PAGES.indbo);
    expect((start.home_contents as FormValues).tenure).toBeUndefined();
    expect(lpLeadValues(LP_PAGES.indbo, start)).not.toHaveProperty("lp");
  });

  it("counts every screen under an id the step counter accepts", () => {
    for (const { page, state } of EVERYTHING) {
      const allowed = lpCounterIds(page);
      for (const id of ids(page, values(page, state))) {
        expect(allowed).toContain(lpCounterId(page, id));
      }
      // Limit of step_id in funnel_step_counts.
      for (const id of allowed) expect(id.length).toBeLessThanOrEqual(60);
    }
  });

  it("offers someone over 55 a house only when they do not live in a flat", () => {
    const page = LP_PAGES["55-plus"];
    const home = (residenceType: string) => ids(page, values(page, {}, { home_contents: { residenceType } }));
    expect(home("apartment")).not.toContain("tilvalg-hus");
    expect(home("detached_house")).toContain("tilvalg-hus");
    expect(home("detached_house")[0]).toBe("start");
  });

  it("asks for the holiday home's own address", () => {
    const page = LP_PAGES["55-plus"];
    const screens = ids(page, values(page, { bundle: { holiday_home: "yes" } }));
    const at = screens.findIndex((id) => id.startsWith("tilvalg-frit"));
    expect(screens[at + 1]).toMatch(/-adresse$/);
    expect(screens.some((id) => id.endsWith("-rented-out"))).toBe(true);
  });

  it("offers young drivers accident insurance without a plate or cover question", () => {
    const page = LP_PAGES["unge-bilister"];
    expect((lpDefaultValues(page).accident_health as FormValues).coverageTypes).toEqual(["accident"]);
    const screens = ids(page, values(page, { bundle: { accident_health: "yes" } }));
    const at = screens.findIndex((id) => id.startsWith("tilvalg-ulyk"));
    expect(screens[at + 1]).toMatch(/-insured-persons$/);
    expect(screens.filter((id) => id.endsWith("nummerplade"))).toEqual([]);
  });

  it("gives an advertorial its own slug, path and counter ids", () => {
    const [{ page }] = LP_GUIDES;
    expect(lpPath(page)).toBe("/lp/guide/dyr-bilforsikring");
    expect(lpSlug(page)).toBe("lp_guide_dyr_bilforsikring");
    expect(lpCounterIds(page)).toContain("lp-guide-dyr-bilforsikring-start");
    expect(cleanAttribution({ lp_slug: lpSlug(page) })).toEqual({ lp_slug: lpSlug(page) });
  });

  it("lives under /lp", () => {
    expect(LP_PAGE_LIST.map(lpPath)).toEqual(
      ["bil", "hus", "indbo", "saml", "prisstigning", "elbil", "huskoeb", "unge-bilister", "55-plus", "privatleasing", "pristjek"].map((slug) => `/lp/${slug}`),
    );
  });
});
