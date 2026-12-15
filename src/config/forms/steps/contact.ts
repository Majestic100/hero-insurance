import type { AutofillGroup, FieldConfig } from "../types";
import { MEMBERSHIP_OPTIONS } from "./membership";

/**
 * Contact details, asked once for the whole lead and stored in the `leads`
 * table (not in the per-insurance answers). All personal data, so none of
 * it is kept in the draft. Max lengths match the database constraints.
 */
/**
 * The home address from the house or home contents step: shown as one line
 * with "Ret adresse", so the address is only asked once (owner, 2026-12-15).
 * Only those two: a holiday home or a home being sold is not where the
 * customer lives.
 */
const ADDRESS_GROUP: AutofillGroup = {
  id: "address",
  title: "Din adresse",
  edit: "Ret adresse",
  whole: true,
};

export const contactFields: readonly FieldConfig[] = [
  {
    // One field (owner, 2026-12-15); split into first and last name before
    // it is saved and sent on (src/lib/leads/full-name.ts).
    type: "text",
    name: "fullName",
    label: "Fulde navn",
    placeholder: "Fx Anne Hansen",
    maxLength: 200,
    autoComplete: "name",
    pattern: "^\\S+(\\s+\\S+)+$",
    patternMessage: "Skriv både fornavn og efternavn.",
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
    autofillGroup: ADDRESS_GROUP,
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
    autofillGroup: ADDRESS_GROUP,
  },
  {
    type: "text",
    name: "city",
    label: "By",
    maxLength: 100,
    // Not a field to fill in (owner, 2026-12-15): it follows the postal code.
    readOnly: true,
    optional: true,
    width: "half",
    autofill: { from: "postalCode", lookup: "dk-postal-code-city" },
    autofillGroup: ADDRESS_GROUP,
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
];
