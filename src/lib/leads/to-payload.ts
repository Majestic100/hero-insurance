import type { InsuranceType } from "@/config/forms/insurance-types";
import type { ConsentField, FormConfig } from "@/config/forms/types";
import type { Json } from "@/lib/db/types";
import { getSelectedTypes, type FormValues } from "@/lib/form/step-sequence";
import type { Attribution } from "@/lib/tracking/attribution";
import { splitFullName } from "./full-name";

/**
 * Turns form values that have passed the generated schema into the payload
 * for the database function `create_lead`. Pure, so it is unit tested.
 */

/** Contact fields (form name) and their column in `leads`. */
const CONTACT_COLUMNS = {
  email: "email",
  phone: "phone",
  streetAddress: "street_address",
  postalCode: "postal_code",
  city: "city",
  birthYear: "birth_year",
  rkiRegistered: "rki_status",
  membership: "membership",
  searchReason: "search_reason",
} as const;

export type BrowserContext = {
  ipAddress?: string;
  userAgent?: string;
  sourceUrl?: string;
};

export type LeadTracking = {
  /** Marketing consent from the cookie banner. */
  consent: boolean;
  /** Meta click id and browser id (_fbc, _fbp); ignored without consent. */
  fbc?: string;
  fbp?: string;
  /** The browser that sent the form (IP, user agent, page url), for Meta
   *  website events about this lead later; only stored with consent. */
  browser?: BrowserContext;
  /** UTM parameters and landing page, already cleaned. Kept without
   *  consent: campaign data, read from the URL, not stored on the device. */
  attribution?: Attribution;
};

export type LeadPayload = {
  submission_id: string;
  tracking_consent: boolean;
  fbc: string | null;
  fbp: string | null;
  attribution: Attribution | null;
  insurances: {
    insurance_type: InsuranceType;
    answers: Json;
    form_version: string;
  }[];
  consents: {
    consent_type: ConsentField["consentType"];
    granted: boolean;
    consent_text: string;
    consent_version: string;
  }[];
} & Partial<
  Record<(typeof CONTACT_COLUMNS)[keyof typeof CONTACT_COLUMNS] | "first_name" | "last_name", Json>
>;

/** All consent fields in the config. */
function consentFields(config: FormConfig): ConsentField[] {
  return config.steps.flatMap((step) =>
    step.fields.filter((field): field is ConsentField => field.type === "consent"),
  );
}

/**
 * @param parsed values returned by the generated form schema (hidden
 *   fields already dropped, text already normalized)
 */
export function toLeadPayload(
  config: FormConfig,
  parsed: FormValues,
  submissionId: string,
  tracking: LeadTracking = { consent: false },
): LeadPayload {
  const payload: LeadPayload = {
    submission_id: submissionId,
    tracking_consent: tracking.consent,
    // Meta ids are personal data for ads: only kept with consent.
    fbc: tracking.consent ? (tracking.fbc ?? null) : null,
    fbp: tracking.consent ? (tracking.fbp ?? null) : null,
    attribution: tracking.attribution ?? null,
    insurances: [],
    consents: [],
  };

  for (const [field, column] of Object.entries(CONTACT_COLUMNS)) {
    payload[column] = parsed[field] as Json;
  }
  // "Fulde navn" is asked as one field and stored as two.
  const name = splitFullName(parsed.fullName);
  payload.first_name = name.firstName;
  payload.last_name = name.lastName;

  payload.insurances = getSelectedTypes(parsed).map((type) => ({
    insurance_type: type,
    answers: (parsed[type] ?? {}) as Json,
    form_version: config.version,
  }));

  // The consent text comes from the server's config, never from the
  // client, so the stored proof is exactly what the form showed.
  // Only the consents the user saw (a hidden one is dropped by the schema).
  payload.consents = consentFields(config)
    .filter((field) => field.consentType === "partner_contact" || field.name in parsed)
    .map((field) => ({
    consent_type: field.consentType,
    granted: parsed[field.name] === true,
    consent_text: field.text,
    consent_version: field.version,
  }));

  return payload;
}
