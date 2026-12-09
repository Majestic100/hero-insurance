import type { FieldConfig } from "../types";
import { MEMBERSHIP_OPTIONS } from "./membership";
import { SEARCH_REASON_OPTIONS } from "./search-reason";

/**
 * Contact details, asked once for the whole lead and stored in the `leads`
 * table (not in the per-insurance answers). All personal data, so none of
 * it is kept in the draft. Max lengths match the database constraints.
 */
export const contactFields: readonly FieldConfig[] = [
  {
    type: "text",
    name: "firstName",
    label: "Fornavn",
    maxLength: 100,
    autoComplete: "given-name",
    width: "half",
  },
  {
    type: "text",
    name: "lastName",
    label: "Efternavn",
    maxLength: 100,
    autoComplete: "family-name",
    width: "half",
  },
  {
    type: "text",
    name: "phone",
    label: "Telefonnummer",
    description: "Deles kun med de selskaber, der skal give dig tilbud. Ingen spam.",
    format: "phone-dk",
    maxLength: 20,
    autoComplete: "tel-national",
  },
  {
    type: "text",
    name: "email",
    label: "E-mail",
    format: "email",
    maxLength: 254,
    autoComplete: "email",
  },
  {
    type: "text",
    name: "streetAddress",
    label: "Adresse",
    description: "Vejnavn og husnummer, evt. etage og dør.",
    maxLength: 200,
    autoComplete: "address-line1",
    // The home address from an earlier step, so it is not typed twice.
    autofill: { from: ["house.address", "home_contents.address"], lookup: "address-street" },
  },
  {
    type: "text",
    name: "postalCode",
    label: "Postnummer",
    format: "postal-code-dk",
    maxLength: 4,
    autoComplete: "postal-code",
    width: "half",
    autofill: { from: ["house.address", "home_contents.address"], lookup: "address-postal-code" },
  },
  {
    type: "text",
    name: "city",
    label: "By",
    maxLength: 100,
    autoComplete: "address-level2",
    width: "half",
    autofill: { from: "postalCode", lookup: "dk-postal-code-city" },
  },
  {
    type: "year",
    name: "birthYear",
    label: "Dit fødselsår",
    description: "Prisen på mange forsikringer afhænger af alder.",
    placeholder: "Fx 1985",
    minYear: 1920,
    maxYearsAgo: 18,
    autoComplete: "bday-year",
  },
  {
    // Member discounts. Optional; a union needs the separate consent
    // "consentMembership" (GDPR art. 9), shown when one is picked.
    type: "select",
    name: "membership",
    label: "Er du medlem af en fagforening eller forening?",
    description: "Mange selskaber giver rabat til medlemmer.",
    optional: true,
    placeholder: "Vælg",
    options: MEMBERSHIP_OPTIONS,
    noDraft: true,
  },
  {
    // The partners always ask. Any answer still gets offers.
    type: "single-choice",
    name: "rkiRegistered",
    label: "Er du registreret i RKI?",
    description:
      "Selskaberne spørger altid om det. Svarer du ja eller ved ikke, kan du stadig få tilbud.",
    layout: "grid",
    options: [
      { value: "no", label: "Nej" },
      { value: "yes", label: "Ja" },
      { value: "unknown", label: "Ved ikke" },
    ],
  },
  {
    // Optional, last, so it never stands between the person and the
    // submit button. A dropdown keeps the step short on mobile.
    type: "select",
    name: "searchReason",
    label: "Hvad fik dig til at søge tilbud i dag?",
    description: "Valgfrit. Det hjælper selskaberne med at forstå, hvad du har brug for.",
    optional: true,
    placeholder: "Vælg",
    options: [...SEARCH_REASON_OPTIONS],
  },
];
