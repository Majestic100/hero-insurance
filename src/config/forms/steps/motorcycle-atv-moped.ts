import { currentInsurerField, currentPriceField } from "../insurers";
import { MOTORCYCLE_MAKES, MOTORCYCLE_MODELS } from "../motorcycle-models";
import type { FieldConfig } from "../types";
import {
  CLAIM_FREE_YEARS,
  LICENSE_PLATE_MESSAGE,
  LICENSE_PLATE_PATTERN,
  otherInfoField,
  YES_NO,
} from "./shared";

/** Without a plate, make, model and year are asked instead (owner, 2026-12-15). */
const NO_PLATE = { field: "hasLicensePlate", equals: "no" } as const;

export const motorcycleAtvMopedFields: readonly FieldConfig[] = [
  {
    type: "single-choice",
    name: "vehicleType",
    label: "Hvad skal forsikres?",
    layout: "grid",
    options: [
      { value: "motorcycle", label: "Motorcykel" },
      { value: "atv", label: "ATV" },
      { value: "moped_30", label: "Knallert 30" },
      { value: "moped_45", label: "Knallert 45" },
    ],
  },
  {
    // Like the car step: the plate finds make, model and year in the motor
    // register (owner, 2026-12-15).
    type: "single-choice",
    name: "hasLicensePlate",
    label: "Kender du nummerpladen?",
    layout: "grid",
    options: YES_NO,
    defaultValue: "yes",
  },
  {
    type: "text",
    name: "licensePlate",
    label: "Nummerplade",
    description: "Så henter vi mærke, model og årgang i Motorregistret.",
    placeholder: "Fx AB 123",
    maxLength: 10,
    normalize: "uppercase-no-spaces",
    pattern: LICENSE_PLATE_PATTERN,
    patternMessage: LICENSE_PLATE_MESSAGE,
    lookup: "dk-license-plate",
    showIf: { field: "hasLicensePlate", equals: "yes" },
  },
  {
    type: "select",
    name: "make",
    label: "Mærke",
    placeholder: "Vælg mærke",
    options: MOTORCYCLE_MAKES,
    width: "half",
    showIf: NO_PLATE,
  },
  {
    type: "text",
    name: "model",
    label: "Model",
    placeholder: "Søg model",
    maxLength: 60,
    choices: { dependsOn: "make", options: MOTORCYCLE_MODELS, otherLabel: "Anden model" },
    width: "half",
    showIf: NO_PLATE,
  },
  {
    type: "year",
    name: "modelYear",
    label: "Årgang",
    placeholder: "Fx 2019",
    minYear: 1950,
    showIf: NO_PLATE,
  },
  {
    type: "single-choice",
    name: "coverage",
    label: "Hvilken dækning ønsker du?",
    options: [
      {
        value: "liability",
        label: "Ansvar",
        description: "Det lovpligtige: skader du gør på andre",
      },
      {
        value: "comprehensive",
        label: "Ansvar og kasko",
        description: "Også skader på dit eget køretøj",
      },
      { value: "unknown", label: "Ved ikke" },
    ],
  },
  {
    type: "single-choice",
    name: "claimFreeYears",
    label: "Hvor mange år har du kørt uden skader?",
    layout: "grid",
    options: CLAIM_FREE_YEARS,
  },
  currentInsurerField(),
  currentPriceField(),
  otherInfoField(),
];
