import { currentInsurerField, currentPriceField } from "../insurers";
import type { ChoiceOption, FieldConfig } from "../types";
import {
  childrenCountField,
  INSURED_PERSONS,
  otherInfoField,
} from "./shared";

/**
 * No health questions on purpose: health data is a special category under
 * GDPR (art. 9). The partner asks for it directly, with the right consent.
 */
const ACCIDENT: ChoiceOption = {
  value: "accident",
  label: "Ulykke",
  description: "Erstatning ved varigt mén efter en ulykke",
};
const HEALTH: ChoiceOption = {
  value: "health",
  label: "Sundhed og behandling",
  description: "Fx fysioterapi, psykolog og operation",
};
const CRITICAL_ILLNESS: ChoiceOption = {
  value: "critical_illness",
  label: "Kritisk sygdom",
  description: "Et engangsbeløb ved fx kræft eller blodprop",
};

function coverageField(
  options: readonly [ChoiceOption, ...ChoiceOption[]],
  preselected: readonly string[],
  description: string,
): FieldConfig {
  return {
    type: "multi-choice",
    name: "coverageTypes",
    label: "Hvad vil du have dækket?",
    description,
    options,
    defaultValue: preselected,
    minSelected: 1,
    minSelectedMessage: "Vælg mindst én dækning.",
  };
}

/** Everything after the coverage question, shared with health insurance. */
const personFields: readonly FieldConfig[] = [
  {
    type: "single-choice",
    name: "insuredPersons",
    label: "Hvem skal være dækket?",
    options: INSURED_PERSONS,
  },
  childrenCountField("insuredPersons"),
  {
    type: "single-choice",
    name: "occupation",
    label: "Hvad laver du til daglig?",
    description: "Prisen afhænger af, hvor fysisk dit arbejde er.",
    options: [
      { value: "office", label: "Kontorarbejde eller lignende" },
      { value: "physical", label: "Fysisk arbejde" },
      { value: "student", label: "Studerende" },
      { value: "retired", label: "Pensionist" },
      { value: "other", label: "Andet" },
    ],
  },
  {
    // The insurers price accident cover by occupation class and classify
    // the job title themselves, so the partner gets the actual job.
    type: "text",
    name: "jobTitle",
    label: "Hvad arbejder du som?",
    placeholder: "Fx sygeplejerske, tømrer eller revisor",
    maxLength: 80,
    autoComplete: "organization-title",
    requiredMessage: "Skriv, hvad du arbejder som.",
    showIf: { field: "occupation", equals: ["office", "physical", "other"] },
  },
  currentInsurerField(),
  currentPriceField(),
  otherInfoField(),
];

export const accidentHealthFields: readonly FieldConfig[] = [
  coverageField([ACCIDENT, HEALTH, CRITICAL_ILLNESS], [], "Du kan vælge flere."),
  ...personFields,
];

/**
 * Health insurance as its own type (owner, 2026-12-15): the accident flow
 * with health preselected, and accident and critical illness as add-ons.
 * Still no health questions (GDPR art. 9).
 */
export const healthFields: readonly FieldConfig[] = [
  coverageField(
    [HEALTH, ACCIDENT, CRITICAL_ILLNESS],
    ["health"],
    "Sundhed er valgt. Du kan også få ulykke og kritisk sygdom med.",
  ),
  ...personFields,
];
