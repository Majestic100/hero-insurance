import { currentInsurerField, currentPriceField } from "../insurers";
import type { FieldConfig } from "../types";
import {
  LICENSE_PLATE_MESSAGE,
  LICENSE_PLATE_PATTERN,
  otherInfoField,
} from "./shared";

export const caravanFields: readonly FieldConfig[] = [
  {
    // First, like car and MC (owner, 2026-12-17): the plate finds make,
    // model and year in the motor register, so they are not asked.
    type: "text",
    name: "licensePlate",
    label: "Nummerplade",
    description: "Så henter vi oplysningerne i Motorregistret. Lad feltet stå tomt, hvis du ikke kender den.",
    optional: true,
    placeholder: "AB 12 345",
    maxLength: 10,
    normalize: "uppercase-no-spaces",
    pattern: LICENSE_PLATE_PATTERN,
    patternMessage: LICENSE_PLATE_MESSAGE,
    lookup: "dk-license-plate",
  },
  {
    type: "single-choice",
    name: "caravanType",
    label: "Hvad skal forsikres?",
    options: [
      { value: "caravan", label: "Campingvogn" },
      { value: "motorhome", label: "Autocamper" },
      { value: "folding", label: "Telt- eller foldevogn" },
    ],
  },
  {
    type: "text",
    name: "makeAndModel",
    label: "Mærke og model",
    placeholder: "Fx Hobby De Luxe",
    maxLength: 80,
    // The motor register gives them when the plate is found (owner, 2026-12-15).
    hideIfLookupFound: "licensePlate",
  },
  {
    type: "year",
    name: "modelYear",
    label: "Årgang",
    placeholder: "Fx 2015",
    minYear: 1950,
    hideIfLookupFound: "licensePlate",
  },
  {
    // Ranges, not an amount (owner, 2026-12-17): few know the exact value,
    // and buttons are quicker than typing. Fine enough for the insurers'
    // price groups.
    type: "single-choice",
    name: "valueRange",
    label: "Hvad er den værd?",
    description: "Ca. hvad du ville kunne sælge den for.",
    layout: "grid",
    options: [
      { value: "under_50000", label: "Under 50.000 kr." },
      { value: "50000_100000", label: "50.000-100.000 kr." },
      { value: "100000_200000", label: "100.000-200.000 kr." },
      { value: "200000_350000", label: "200.000-350.000 kr." },
      { value: "350000_500000", label: "350.000-500.000 kr." },
      { value: "500000_750000", label: "500.000-750.000 kr." },
      { value: "over_750000", label: "Over 750.000 kr." },
      { value: "unknown", label: "Ved ikke" },
    ],
  },
  {
    type: "single-choice",
    name: "coverage",
    label: "Hvilken dækning ønsker du?",
    options: [
      {
        value: "liability",
        label: "Kun ansvar",
        description: "Skader, du laver på andre og deres ting",
      },
      {
        value: "comprehensive",
        label: "Ansvar og kasko",
        description: "Også skader på din egen vogn",
      },
      { value: "unknown", label: "Ved ikke" },
    ],
    // No leads to count yet; kasko is what most owners of a vogn of value
    // choose (owner, 2026-12-15: preselect the most common).
    defaultValue: "comprehensive",
  },
  currentInsurerField(),
  currentPriceField(),
  otherInfoField(),
];
