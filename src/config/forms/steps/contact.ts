import type { AutofillGroup, FieldConfig } from "../types";
import { MEMBERSHIP_OPTIONS } from "./membership";

/**
 * Contact details, asked once for the whole lead and stored in the `leads`
 * table (not in the per-insurance answers). All personal data, so none of
 * it is kept in the draft. Max lengths match the database constraints.
 */
/**
 * "Din adresse": one field with suggestions from DAR (owner, 2026-12-17).
 * Copied from the first property step that has an address (house, home
 * contents, change of ownership, holiday home) and then shown as one line
 * with "Ret adresse", so the address is only asked once. A holiday home or
 * a home being sold is not always where the customer lives, so those come
 * last; the customer can change it.
 */
const ADDRESS_GROUP: AutofillGroup = {
  id: "address",
  title: "Din adresse",
  edit: "Ret adresse",
  whole: true,
};

const PROPERTY_ADDRESSES = [
  "house.address",
  "home_contents.address",
  "change_of_ownership.address",
  "holiday_home.address",
] as const;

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
    type: "address",
    name: "homeAddress",
    label: "Din adresse",
    description: "Skriv vejnavn og husnummer, og vælg adressen på listen.",
    placeholder: "Fx Strandvejen 12, 2900",
    autoComplete: "street-address",
    autofill: { from: PROPERTY_ADDRESSES, lookup: "address-copy" },
    autofillGroup: ADDRESS_GROUP,
  },
  // Street, postal code and city are stored and sent as before. They are
  // read from "Din adresse" and only shown when it cannot be split.
  {
    type: "text",
    name: "streetAddress",
    label: "Vejnavn og husnummer",
    description: "Evt. etage og dør.",
    maxLength: 200,
    autoComplete: "address-line1",
    autofill: { from: "homeAddress", lookup: "address-street" },
    fallbackFor: "homeAddress",
  },
  {
    type: "text",
    name: "postalCode",
    label: "Postnummer",
    format: "postal-code-dk",
    maxLength: 4,
    autoComplete: "postal-code",
    width: "half",
    autofill: { from: "homeAddress", lookup: "address-postal-code" },
    fallbackFor: "homeAddress",
  },
  {
    type: "text",
    name: "city",
    label: "By",
    maxLength: 100,
    // Not a field to fill in (owner, 2026-12-15): from the address text,
    // else from the postal code.
    readOnly: true,
    optional: true,
    width: "half",
    autofill: { from: ["homeAddress", "postalCode"], lookup: "address-city" },
    fallbackFor: "homeAddress",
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
