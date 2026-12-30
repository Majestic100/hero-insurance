import { describe, expect, it } from "vitest";

import { LP_PAGE_LIST, LP_PAGES, lpPath } from "@/config/lp-pages";
import type { FormValues } from "@/lib/form/step-sequence";
import {
  buildScreens,
  currentIndex,
  lpCounterIds,
  lpDefaultValues,
  lpLeadValues,
  lpSelectedTypes,
  type LpState,
} from "./screens";

const EGEVEJ = { text: "Egevej 5, 4030 Tune", id: "0a3f5081-1b18-32b8-e044-0003ba298018" };

function values(page: (typeof LP_PAGE_LIST)[number], lp: LpState, answers: FormValues = {}): FormValues {
  return { ...lpDefaultValues(page), ...answers, lp };
}
const ids = (page: (typeof LP_PAGE_LIST)[number], v: FormValues) =>
  buildScreens(page, v).map((screen) => screen.id);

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

  it("asks about contents before house on /lp/saml", () => {
    const screens = ids(LP_PAGES.saml, values(LP_PAGES.saml, {}));
    expect(screens.indexOf("tilvalg-indbo")).toBeGreaterThan(0);
    expect(screens.indexOf("tilvalg-indbo")).toBeLessThan(screens.indexOf("tilvalg-hus"));
  });

  it("never moves the progress bar back", () => {
    for (const page of LP_PAGE_LIST) {
      const bundle = Object.fromEntries(page.bundles.map(({ type }) => [type, "yes" as const]));
      for (const state of [{}, { bundle }]) {
        const progress = buildScreens(page, values(page, state)).map((screen) => screen.progress);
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
    expect(lpLeadValues(start)).not.toHaveProperty("lp");
  });

  it("counts every screen under an id the step counter accepts", () => {
    for (const page of LP_PAGE_LIST) {
      const allowed = lpCounterIds(page);
      const bundle = Object.fromEntries(page.bundles.map(({ type }) => [type, "yes" as const]));
      for (const id of ids(page, values(page, { bundle }))) {
        expect(allowed).toContain(`lp-${page.slug}-${id}`);
      }
      // Limit of step_id in funnel_step_counts.
      for (const id of allowed) expect(id.length).toBeLessThanOrEqual(60);
    }
  });

  it("lives under /lp", () => {
    expect(LP_PAGE_LIST.map(lpPath)).toEqual(["/lp/bil", "/lp/hus", "/lp/indbo", "/lp/saml"]);
  });
});
