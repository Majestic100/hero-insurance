import { describe, expect, it } from "vitest";

import { buildStepSchema } from "@/lib/schemas/build-schema";
import { CAR_MAKES } from "./car-brands";
import { CAR_MODELS } from "./car-models";
import { formConfig } from "./index";
import type { FieldConfig, StepConfig } from "./types";

const steps: readonly StepConfig[] = formConfig.steps;

function stepById(id: string): StepConfig {
  const step = steps.find((candidate) => candidate.id === id);
  if (!step) {
    throw new Error(`No step ${id}`);
  }
  return step;
}

function hasOptions(
  field: FieldConfig,
): field is Extract<FieldConfig, { options: unknown }> {
  return "options" in field;
}

describe("form config integrity", () => {
  it("has unique field names within each step", () => {
    for (const step of steps) {
      const names = step.fields.map((field) => field.name);
      expect(new Set(names).size, step.id).toBe(names.length);
    }
  });

  it("only hides optional fields under \"Vis flere detaljer\"", () => {
    for (const step of steps) {
      for (const field of step.fields.filter((candidate) => candidate.advanced)) {
        expect(field.optional, `${step.id}.${field.name}`).toBe(true);
      }
    }
  });

  it("only uses showIf on earlier choice fields with real option values", () => {
    for (const step of steps) {
      step.fields.forEach((field, index) => {
        if (!field.showIf) {
          return;
        }
        const parentIndex = step.fields.findIndex(
          (candidate) => candidate.name === field.showIf?.field,
        );
        const parent = step.fields[parentIndex];
        const where = `${step.id}.${field.name}`;
        expect(parentIndex, where).toBeGreaterThanOrEqual(0);
        expect(parentIndex, where).toBeLessThan(index);
        expect(hasOptions(parent), where).toBe(true);

        const allowed = hasOptions(parent)
          ? parent.options.map((option) => option.value)
          : [];
        const expected =
          typeof field.showIf.equals === "string"
            ? [field.showIf.equals]
            : field.showIf.equals;
        for (const value of expected) {
          expect(allowed, where).toContain(value);
        }
      });
    }
  });
});

describe("insurance steps accept a realistic answer", () => {
  function parse(stepId: string, answers: Record<string, unknown>) {
    const step = stepById(stepId);
    const values = { [step.insuranceType as string]: answers };
    return buildStepSchema(step, values).safeParse(values);
  }

  it("car, with and without a license plate", () => {
    const withPlate = parse("bil", {
      hasLicensePlate: "yes",
      licensePlate: "ab 12 345",
      mainDriver: "me",
      annualMileage: "10000_15000",
      coverage: "comprehensive",
    });
    expect(withPlate.success).toBe(true);
    expect(withPlate.data?.car).toMatchObject({ licensePlate: "AB12345" });

    const withoutPlate = parse("bil", {
      hasLicensePlate: "no",
      make: "toyota",
      model: "Yaris",
      modelYear: 2021,
      fuelType: "hybrid_petrol",
      engineSize: "1,5",
      ownCarYears: "10_plus",
      otherInfo: "Bilen har anhængertræk.",
      mainDriver: "someone_else",
      mainDriverBirthYear: 1990,
      annualMileage: "under_10000",
      coverage: "unknown",
      currentInsurer: "tryg",
    });
    expect(withoutPlate.success).toBe(true);

    // Only the car and the cover are required (owner, 2026-12-15): the
    // plate, or else make and model.
    expect(parse("bil", { hasLicensePlate: "yes", licensePlate: "AB12345", coverage: "comprehensive" }).success).toBe(true);
    expect(parse("bil", { hasLicensePlate: "no", make: "toyota", model: "Yaris", coverage: "liability" }).success).toBe(true);
    expect(parse("bil", { hasLicensePlate: "no", make: "toyota", coverage: "liability" }).success).toBe(false);
    expect(parse("bil", { hasLicensePlate: "yes", coverage: "liability" }).success).toBe(false);
    expect(parse("bil", { hasLicensePlate: "yes", licensePlate: "AB12345" }).success).toBe(false);
  });

  it("has a model list only for makes that exist", () => {
    const makes = new Set(CAR_MAKES.map((make) => make.value));
    for (const [make, models] of Object.entries(CAR_MODELS)) {
      expect(makes.has(make), make).toBe(true);
      expect(new Set(models).size, make).toBe(models.length);
    }
  });

  it("home contents", () => {
    const result = parse("indbo", {
      // Typed by hand (not on the list): saved without an id.
      address: { text: "Nørrebrogade 1, 2. th, 2200 København N" },
      residenceType: "apartment",
      tenure: "tenant",
      livingArea: 72,
      householdSize: "2",
      sumInsured: "250000_500000",
    });
    expect(result.success).toBe(true);
  });

  it("house", () => {
    const result = parse("hus", {
      address: { text: "Egevej 5, 4030 Tune", id: "0a3f5081-1b18-32b8-e044-0003ba298018" },
      houseType: "detached",
      livingArea: 140,
      buildYear: 1975,
      roofType: "hard",
    });
    expect(result.success).toBe(true);
  });

  it.each([
    [
      "ulykke-sundhed",
      {
        coverageTypes: ["accident", "health"],
        insuredPersons: "me",
        occupation: "office",
        jobTitle: "Revisor",
      },
    ],
    [
      "rejse",
      {
        tripType: "annual",
        area: "worldwide",
        travellers: "family",
        childrenCount: "2",
        cancellation: "yes",
      },
    ],
    [
      "fritidshus",
      {
        address: { text: "Strandvejen 100, Reersø, 4281 Gørlev" },
        holidayHomeType: "summer_house",
        livingArea: 70,
        buildYear: 1980,
        roofType: "thatch",
        rentedOut: "no",
      },
    ],
    [
      "mc-atv-knallert",
      {
        vehicleType: "moped_30",
        hasLicensePlate: "no",
        make: "yamaha",
        model: "Aerox",
        modelYear: 2019,
        coverage: "liability",
        claimFreeYears: "0",
      },
    ],
    [
      "mc-atv-knallert",
      { vehicleType: "motorcycle", hasLicensePlate: "yes", licensePlate: "AB12345", coverage: "comprehensive", claimFreeYears: "6_plus" },
    ],
    [
      "baad",
      {
        boatType: "sailboat",
        makeAndModel: "Bavaria 32",
        lengthFeet: 28,
        topSpeed: 7,
        value: 150000,
        engineType: "inboard",
        buildYear: 2005,
        mooring: "harbour",
        sailingArea: "danish",
        coverage: "comprehensive",
      },
    ],
    [
      "camping",
      {
        caravanType: "motorhome",
        licensePlate: "ab 12 345",
        makeAndModel: "Hobby De Luxe",
        modelYear: 2015,
        valueRange: "350000_500000",
        coverage: "comprehensive",
      },
    ],
    [
      "dyr",
      {
        animal: "cat",
        breed: "Blanding",
        birthYear: 2022,
        coverageTypes: ["illness"],
      },
    ],
    ["liv", { payout: "1m_2m", purpose: "mortgage", industry: "education" }],
    ["liv", { payout: "unknown", purpose: "family" }],
    ["sundhed", { coverageTypes: ["health"], insuredPersons: "me", occupation: "student" }],
    [
      "ejerskifte",
      {
        role: "seller",
        address: { text: "Egevej 5, 4030 Tune" },
        salePrice: 3500000,
        buildYear: 1975,
        livingArea: 140,
        conditionReport: "yes",
      },
    ],
  ])("%s", (stepId, answers) => {
    expect(parse(stepId, answers).success).toBe(true);
  });

  it("has questions for every insurance type", () => {
    for (const step of steps.filter((candidate) => candidate.insuranceType)) {
      expect(step.fields.length, step.id).toBeGreaterThan(0);
    }
  });

  it("rejects a car step with missing answers", () => {
    const result = parse("bil", { hasLicensePlate: "yes" });
    expect(result.success).toBe(false);
  });

  it("asks dog and horse owners about liability, but not cat owners", () => {
    const dog = parse("dyr", {
      animal: "dog",
      breed: "Labrador",
      birthYear: 2020,
      coverageTypes: ["illness"],
    });
    expect(dog.success).toBe(false);
    expect(dog.error?.issues[0]?.path).toEqual(["pet", "liability"]);

    const cat = parse("dyr", {
      animal: "cat",
      breed: "Huskat",
      birthYear: 2020,
      coverageTypes: ["life"],
      liability: "yes",
    });
    expect(cat.success).toBe(true);
    // The hidden answer is dropped.
    expect(cat.data?.pet).not.toHaveProperty("liability");
  });
});

describe("contact and consent steps", () => {
  it("accept realistic answers", () => {
    const contact = stepById("kontakt");
    const values = {
      fullName: "Sinan Akdag",
      email: "Sinan@Example.dk",
      phone: "+45 12 34 56 78",
      homeAddress: { text: "Testvej 1, 2. tv., 2100 København Ø" },
      streetAddress: "Testvej 1, 2. tv.",
      postalCode: "2100",
      city: "København Ø",
      birthYear: 1985,
      rkiRegistered: "unknown",
      consentPartnerContact: true,
      consentMarketing: false,
    };
    const result = buildStepSchema(contact, values).safeParse(values);
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      email: "sinan@example.dk",
      phone: "12345678",
    });
  });

  it("requires the partner consent but not marketing", () => {
    // Consent sits on the contact step.
    const consent = stepById("kontakt");
    const contact = {
      fullName: "Test Testesen",
      email: "test@example.dk",
      phone: "12345678",
      homeAddress: { text: "Testvej 1, 2100 København Ø" },
      streetAddress: "Testvej 1",
      postalCode: "2100",
      city: "København Ø",
      birthYear: 1985,
      rkiRegistered: "no",
    };
    const declined = { ...contact, consentPartnerContact: false, consentMarketing: false };
    expect(buildStepSchema(consent, declined).safeParse(declined).success).toBe(
      false,
    );
    const given = { ...contact, consentPartnerContact: true, consentMarketing: false };
    expect(buildStepSchema(consent, given).safeParse(given).success).toBe(true);
  });
});
