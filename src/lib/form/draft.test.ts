import { describe, expect, it } from "vitest";

import { formConfig } from "@/config/forms";
import { draftableValues } from "./draft";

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
