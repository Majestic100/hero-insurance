import { describe, expect, it } from "vitest";

import { formConfig } from "@/config/forms";
import { draftableValues, linkStartsNewRequest, personOnly } from "./draft";

describe("draftableValues", () => {
  it("keeps answers and contact details, but drops membership and consents", () => {
    const values = {
      insuranceTypes: ["car"],
      car: { coverage: "comprehensive" },
      firstName: "Sinan",
      email: "sinan@example.dk",
      phone: "12345678",
      birthYear: 1985,
      membership: "3f",
      consentPartnerContact: true,
      consentMarketing: true,
      consentMembership: true,
    };
    expect(draftableValues(formConfig, values)).toEqual({
      insuranceTypes: ["car"],
      car: { coverage: "comprehensive" },
      firstName: "Sinan",
      email: "sinan@example.dk",
      phone: "12345678",
      birthYear: 1985,
    });
    // The input is not changed.
    expect(values.firstName).toBe("Sinan");
  });
});

describe("a link for other types", () => {
  const draft = {
    insuranceTypes: ["house"],
    house: { address: { id: "x", text: "Vej 1, 8000 Aarhus C" }, livingArea: 140 },
    fullName: "Anne Hansen",
    phone: "12345678",
    email: "anne@example.com",
    birthYear: 1985,
    streetAddress: "Vej 1",
    postalCode: "8000",
    city: "Aarhus C",
  };

  it("starts a new request only when none of the link's types were chosen", () => {
    expect(linkStartsNewRequest(draft, ["car"])).toBe(true);
    expect(linkStartsNewRequest(draft, ["car", "house"])).toBe(false);
    expect(linkStartsNewRequest(draft, [])).toBe(false);
    expect(linkStartsNewRequest(undefined, ["car"])).toBe(false);
    expect(linkStartsNewRequest({ fullName: "Anne Hansen" }, ["car"])).toBe(false);
  });

  it("keeps only name, phone, e-mail and the other facts about the person", () => {
    expect(personOnly(draft)).toEqual({
      fullName: "Anne Hansen",
      phone: "12345678",
      email: "anne@example.com",
      birthYear: 1985,
    });
  });
});
