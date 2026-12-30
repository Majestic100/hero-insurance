import { describe, expect, it } from "vitest";

import {
  buildGhlContactPayload,
  currentPriceFields,
  ghlCustomFields,
  joinDanish,
  parseGhlFeedback,
  propertyFields,
  vehicleFields,
} from "./payload";

const LEAD_ID = "11111111-1111-4111-8111-111111111111";

describe("currentPriceFields", () => {
  it("prefers the price check, then the monthly answer", () => {
    const answered = { insurance_type: "car", answers: { currentMonthlyPrice: 450 } };
    const checked = {
      insurance_type: "house",
      answers: { priceCheck: { type: "hus", price: 5500, period: "yearly", status: "over" } },
    };
    expect(currentPriceFields([answered, checked])).toEqual({
      current_price: "5500",
      current_price_period: "yearly",
      pristjek_status: "over",
    });
    expect(currentPriceFields([answered])).toEqual({
      current_price: "450",
      current_price_period: "monthly",
      pristjek_status: "",
    });
    expect(currentPriceFields([])).toEqual({
      current_price: "",
      current_price_period: "",
      pristjek_status: "",
    });
  });
});

describe("buildGhlContactPayload", () => {
  it("sends the whole lead, with a readable summary", () => {
    const payload = buildGhlContactPayload({
      id: LEAD_ID,
      created_at: "2026-11-10T12:00:00Z",
      first_name: "Test",
      last_name: "Testesen",
      email: "test@example.dk",
      phone: "12345678",
      street_address: "Testvej 1",
      postal_code: "2100",
      city: "København Ø",
      birth_year: 1985,
      rki_status: "no",
      membership: "fdm",
      search_reason: "moving_in_together",
      attribution: {
        utm_source: "facebook",
        utm_campaign: "listicle_bil",
        utm_term: "bilforsikring",
        utm_id: "120235496237810259",
        landing_page: "/artikel/forsikring-naar-du-koeber-bil",
        lp_slug: "lp_bil",
      lp_by: "Aarhus",
        evil: "x",
      },
      insurances: [
        {
          insurance_type: "car",
          answers: {
            hasLicensePlate: "yes",
            licensePlate: "AB12345",
            mainDriver: "me",
            annualMileage: "under_10000",
            coverage: "comprehensive",
            registry: {
              licensePlate: {
                vehicle: { make: "Toyota", model: "Yaris", variant: "1.0", modelYear: 2018 },
              },
            },
          },
        },
        { insurance_type: "spaceship", answers: {} },
      ],
      marketing_consent: false,
    });
    expect(payload).toMatchObject({
      lead_id: LEAD_ID,
      phone: "+4512345678",
      insurance_types: "Bil",
      insurance_type_codes: "car",
      address: "Testvej 1",
      postal_code: "2100",
      city: "København Ø",
      birth_year: "1985",
      rki: "Nej",
      membership: "FDM",
      search_reason: "Vi flytter sammen",
      utm_source: "facebook",
      utm_medium: "",
      utm_campaign: "listicle_bil",
      utm_content: "",
      utm_term: "bilforsikring",
      utm_id: "120235496237810259",
      landing_page: "/artikel/forsikring-naar-du-koeber-bil",
      lp_slug: "lp_bil",
      lp_by: "Aarhus",
      marketing_consent: false,
      source: "blivgodtforsikret",
    });
    expect(payload.answers_summary).toContain("Bilforsikring");
    expect(payload.answers_summary).toContain("- Hvor meget kører bilen om året?: Under 10.000 km");
    expect(payload.answers_summary).toContain("- Hvilken dækning ønsker du?: Ansvar og kasko");
    expect(payload.answers_summary).toContain("- Fra Motorregistret: Toyota Yaris 1.0 (årgang 2018)");
    expect(payload.answers_summary).not.toContain("spaceship");
    expect(JSON.parse(payload.answers_json).car.annualMileage).toBe("under_10000");
    expect(payload).toMatchObject({
      partner_names: "",
      partner_count: 0,
      marketing_consent_version: "",
      marketing_consent_at: "",
    });
  });

  it("names the partners and carries proof of the marketing consent", () => {
    const payload = buildGhlContactPayload({
      id: LEAD_ID,
      created_at: "2026-12-10T12:00:00Z",
      first_name: "Test",
      last_name: "Testesen",
      email: "test@example.dk",
      phone: "12345678",
      street_address: null,
      postal_code: null,
      city: null,
      birth_year: null,
      rki_status: null,
      membership: null,
      search_reason: null,
      insurances: [],
      partner_names: ["A", "B", "C"],
      marketing_consent: true,
      marketing_consent_version: "2026-12-10.1",
      marketing_consent_at: "2026-12-10T12:00:01Z",
    });
    expect(payload).toMatchObject({
      partner_names: "A, B og C",
      partner_count: 3,
      marketing_consent: true,
      marketing_consent_version: "2026-12-10.1",
      marketing_consent_at: "2026-12-10T12:00:01Z",
      utm_term: "",
      utm_id: "",
    });
  });

  it("drops an ad id that is not digits, and a blank keyword", () => {
    const payload = buildGhlContactPayload({
      id: LEAD_ID,
      created_at: "2026-12-10T12:00:00Z",
      first_name: "Test",
      last_name: "Testesen",
      email: "test@example.dk",
      phone: "12345678",
      street_address: null,
      postal_code: null,
      city: null,
      birth_year: null,
      rki_status: null,
      membership: null,
      search_reason: null,
      attribution: { utm_id: "{{ad.id}}", utm_term: "  " },
      insurances: [],
      marketing_consent: false,
    });
    expect(payload.utm_id).toBe("");
    expect(payload.utm_term).toBe("");
    expect(ghlCustomFields(payload).map((field) => field.key)).toEqual(
      expect.arrayContaining(["utm_id", "utm_term"]),
    );
  });

  it("joins names the Danish way", () => {
    expect(joinDanish([])).toBe("");
    expect(joinDanish(["A"])).toBe("A");
    expect(joinDanish(["A", "B"])).toBe("A og B");
  });
});

describe("parseGhlFeedback", () => {
  it("reads answers from customData, in Danish", () => {
    expect(
      parseGhlFeedback({
        contact_id: "abc",
        customData: { lead_id: LEAD_ID, contacted: "Ja", quoted: "Nej", satisfaction: "4 - Tilfreds" },
      }),
    ).toEqual({ leadId: LEAD_ID, contacted: true, quoted: false, satisfaction: 4 });
  });

  it("reads answers at the top level, and leaves unknown answers empty", () => {
    expect(parseGhlFeedback({ lead_id: LEAD_ID, satisfaction: 5, contacted: "måske" })).toEqual({
      leadId: LEAD_ID,
      contacted: null,
      quoted: null,
      satisfaction: 5,
    });
  });

  it("rejects a missing or invalid lead id, or no answers at all", () => {
    expect(parseGhlFeedback({ contacted: "Ja" })).toBeNull();
    expect(parseGhlFeedback({ lead_id: "not-a-uuid", contacted: "Ja" })).toBeNull();
    expect(parseGhlFeedback({ lead_id: LEAD_ID })).toBeNull();
    expect(parseGhlFeedback("nonsense")).toBeNull();
  });
});

describe("home and vehicle fields", () => {
  const ADDRESS = { id: "0a3f5097-146a-32b8-e044-0003ba298018", text: "Tretommervej 30A, 8240 Risskov" };
  const insurances = [
    {
      insurance_type: "house",
      answers: {
        address: ADDRESS,
        houseType: "detached",
        buildYear: 1963,
        livingArea: 180,
        roofType: "hard",
        registry: { bbr: { origin: { houseType: "bbr", buildYear: "bbr", livingArea: "changed" } } },
      },
    },
    { insurance_type: "home_contents", answers: { address: ADDRESS, tenure: "owner", registry: { bbr: { origin: {} } } } },
    {
      insurance_type: "car",
      answers: {
        licensePlate: "AB12345",
        registry: { licensePlate: { source: "motorapi", summary: { make: "Toyota", model: "Yaris", model_year: 2018, fuel_type: "Benzin" } } },
      },
    },
  ];

  it("gives each home fact its own field and where it came from", () => {
    expect(propertyFields(insurances)).toEqual({
      property_insurance: "Husforsikring",
      property_address: ADDRESS.text,
      home_type: "Villa eller parcelhus",
      home_type_source: "Fra BBR",
      build_year: "1963",
      build_year_source: "Fra BBR",
      living_area: "180 m²",
      living_area_source: "Rettet af kunden",
      roof_type: "Hårdt tag",
      roof_type_source: "",
      tenure: "Ejer",
      tenure_source: "",
    });
  });

  it("gives the vehicle from the motor register", () => {
    expect(vehicleFields(insurances)).toEqual({
      vehicle_plate: "AB12345",
      vehicle_make: "Toyota",
      vehicle_model: "Yaris",
      vehicle_year: "2018",
      vehicle_fuel: "Benzin",
      vehicle_source: "Motorregistret",
    });
    expect(vehicleFields([]).vehicle_source).toBe("");
  });

  it("sends custom fields by their bare key, without contact details", () => {
    const payload = buildGhlContactPayload({
      id: LEAD_ID,
      created_at: "2026-12-17T12:00:00Z",
      first_name: "Test",
      last_name: "Testesen",
      email: "test@example.dk",
      phone: "12345678",
      street_address: "Tretommervej 30A",
      postal_code: "8240",
      city: "Risskov",
      birth_year: 1985,
      rki_status: "no",
      membership: null,
      search_reason: null,
      insurances,
      marketing_consent: false,
    });
    const fields = ghlCustomFields(payload);
    expect(fields).toContainEqual({ key: "build_year_source", fieldValue: "Fra BBR" });
    expect(fields.map((field) => field.key)).not.toContain("email");
    expect(fields.every((field) => !field.key.startsWith("contact."))).toBe(true);
  });
});
