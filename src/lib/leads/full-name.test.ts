import { describe, expect, it } from "vitest";

import { splitFullName } from "./full-name";

describe("splitFullName", () => {
  it("keeps middle names with the first name", () => {
    expect(splitFullName("Lars Bo Nielsen")).toEqual({ firstName: "Lars Bo", lastName: "Nielsen" });
    expect(splitFullName("  Anne   Hansen ")).toEqual({ firstName: "Anne", lastName: "Hansen" });
  });

  it("keeps a hyphenated last name whole", () => {
    expect(splitFullName("Mette Juul-Jensen")).toEqual({ firstName: "Mette", lastName: "Juul-Jensen" });
  });

  it("handles one word and nothing", () => {
    expect(splitFullName("Anne")).toEqual({ firstName: "Anne", lastName: "" });
    expect(splitFullName(undefined)).toEqual({ firstName: "", lastName: "" });
  });
});
