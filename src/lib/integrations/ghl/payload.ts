import {
  INSURANCE_TYPE_INFO,
  isInsuranceType,
} from "@/config/forms/insurance-types";
import { MEMBERSHIP_OPTIONS } from "@/config/forms/steps/membership";
import { searchReasonLabel } from "@/config/forms/steps/search-reason";
import { cleanAttribution } from "@/lib/tracking/attribution";
import { buildAnswersSummary, type StoredInsurance } from "./summary";

/**
 * What we send to GoHighLevel for one lead, and how we read the survey
 * answers it sends back. Pure, so it is unit tested.
 *
 * The whole lead (owner, 2026-11-10): contact details, address, birth year,
 * RKI, the answers per insurance (raw, and as a readable Danish summary for
 * calls) and our lead id (GHL sends it back with the survey answers). GHL is
 * our processor for the follow-up; the privacy policy says so.
 */

export type GhlLeadInput = {
  id: string;
  created_at: string;
  first_name: string;
  last_name: string;
  email: string;
  /** Normalized to 8 Danish digits by the form schema. */
  phone: string;
  street_address: string | null;
  postal_code: string | null;
  city: string | null;
  birth_year: number | null;
  rki_status: string | null;
  membership: string | null;
  search_reason: string | null;
  /** UTM parameters and landing page (`leads.attribution`), or null. */
  attribution?: unknown;
  insurances: readonly StoredInsurance[];
  /** Display names of the partners the lead was routed to, in order. */
  partner_names?: readonly string[];
  marketing_consent: boolean;
  /** Version of the marketing text agreed to, when granted. */
  marketing_consent_version?: string | null;
  /** When the marketing consent was recorded (ISO), when granted. */
  marketing_consent_at?: string | null;
};

const RKI_LABELS: Record<string, string> = { no: "Nej", yes: "Ja", unknown: "Ved ikke" };

export type GhlContactPayload = {
  lead_id: string;
  submitted_at: string;
  first_name: string;
  last_name: string;
  email: string;
  /** E.164, as GHL expects for SMS. */
  phone: string;
  /** Danish names, e.g. "Bil, Hus", for e-mails and SMS. */
  insurance_types: string;
  /** Codes, e.g. "car,house", for workflow conditions. */
  insurance_type_codes: string;
  address: string;
  postal_code: string;
  city: string;
  birth_year: string;
  /** "Nej", "Ja", "Ved ikke" or "". */
  rki: string;
  /** Union or association, e.g. "FOA", or "". */
  membership: string;
  /** Why the person looked for offers, e.g. "Vi flytter sammen", or "". */
  search_reason: string;
  /** Campaign of the visit (UTM), e.g. "listicle_bil", or "". */
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  /** Meta: the ad name ({{ad.name}}). */
  utm_content: string;
  /** First page of the visit, e.g. "/artikel/forsikring-naar-du-koeber-bil". */
  landing_page: string;
  /** Readable Danish summary of all answers, one block per insurance. */
  answers_summary: string;
  /** All answers as JSON text (codes), per insurance type. */
  answers_json: string;
  /**
   * Who will contact the customer, for the service SMS right after the
   * form, e.g. "BA Agentur (formidler for Tryg)" or "A, B og C", or "".
   */
  partner_names: string;
  /** How many partners got the lead (0 to 3). */
  partner_count: number;
  /**
   * Only "true" may receive marketing (e-mail, SMS, calls) from us
   * (markedsføringsloven § 10). The service SMS needs no such consent.
   */
  marketing_consent: boolean;
  /** Proof of the consent, kept next to the contact in GHL, or "". */
  marketing_consent_version: string;
  marketing_consent_at: string;
  source: "blivgodtforsikret";
};

/** "A", "A og B", "A, B og C". */
export function joinDanish(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} og ${names[names.length - 1]}`;
}

function attributionFields(input: unknown) {
  const clean = cleanAttribution(input) ?? {};
  return {
    utm_source: clean.utm_source ?? "",
    utm_medium: clean.utm_medium ?? "",
    utm_campaign: clean.utm_campaign ?? "",
    utm_content: clean.utm_content ?? "",
    landing_page: clean.landing_page ?? "",
  };
}

export function buildGhlContactPayload(lead: GhlLeadInput): GhlContactPayload {
  const types = lead.insurances.map((row) => row.insurance_type).filter(isInsuranceType);
  const digits = lead.phone.replace(/\D/g, "");
  return {
    lead_id: lead.id,
    submitted_at: lead.created_at,
    first_name: lead.first_name,
    last_name: lead.last_name,
    email: lead.email,
    phone: digits.length === 8 ? `+45${digits}` : `+${digits}`,
    insurance_types: types.map((type) => INSURANCE_TYPE_INFO[type].shortLabel).join(", "),
    insurance_type_codes: types.join(","),
    address: lead.street_address ?? "",
    postal_code: lead.postal_code ?? "",
    city: lead.city ?? "",
    birth_year: lead.birth_year ? String(lead.birth_year) : "",
    rki: lead.rki_status ? (RKI_LABELS[lead.rki_status] ?? lead.rki_status) : "",
    membership: lead.membership
      ? (MEMBERSHIP_OPTIONS.find((option) => option.value === lead.membership)?.label ?? lead.membership)
      : "",
    search_reason: searchReasonLabel(lead.search_reason) ?? "",
    ...attributionFields(lead.attribution),
    answers_summary: buildAnswersSummary(lead.insurances),
    answers_json: JSON.stringify(
      Object.fromEntries(lead.insurances.map((row) => [row.insurance_type, row.answers])),
    ),
    partner_names: joinDanish(lead.partner_names ?? []),
    partner_count: lead.partner_names?.length ?? 0,
    marketing_consent: lead.marketing_consent,
    marketing_consent_version: lead.marketing_consent ? (lead.marketing_consent_version ?? "") : "",
    marketing_consent_at: lead.marketing_consent ? (lead.marketing_consent_at ?? "") : "",
    source: "blivgodtforsikret",
  };
}

export type GhlFeedback = {
  leadId: string;
  contacted: boolean | null;
  quoted: boolean | null;
  satisfaction: number | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** "Ja", "yes", "true", true -> true; "Nej", "no", "false", false -> false. */
function toBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (typeof value !== "string") return null;
  const text = value.trim().toLowerCase();
  if (["ja", "yes", "true", "1"].includes(text)) return true;
  if (["nej", "no", "false", "0"].includes(text)) return false;
  return null;
}

/** 1-5 from a number or a text such as "4" or "4 - Tilfreds". */
function toSatisfaction(value: unknown): number | null {
  const match = String(value ?? "").match(/[1-5]/);
  return match ? Number(match[0]) : null;
}

/**
 * Reads the answers from a GHL workflow webhook. GHL puts custom values
 * either at the top level or under `customData`, so both are accepted.
 * Returns null without a valid lead id or without any answer.
 */
export function parseGhlFeedback(body: unknown): GhlFeedback | null {
  if (!body || typeof body !== "object") return null;
  const top = body as Record<string, unknown>;
  const custom =
    top.customData && typeof top.customData === "object"
      ? (top.customData as Record<string, unknown>)
      : {};
  const read = (key: string) => custom[key] ?? top[key];

  const leadId = String(read("lead_id") ?? "").trim();
  if (!UUID.test(leadId)) return null;

  const feedback = {
    leadId: leadId.toLowerCase(),
    contacted: toBoolean(read("contacted")),
    quoted: toBoolean(read("quoted")),
    satisfaction: toSatisfaction(read("satisfaction")),
  };
  const hasAnswer =
    feedback.contacted !== null || feedback.quoted !== null || feedback.satisfaction !== null;
  return hasAnswer ? feedback : null;
}
