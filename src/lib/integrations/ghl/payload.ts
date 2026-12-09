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
  marketing_consent: boolean;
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
  /** Only "true" may receive newsletters (markedsføringsloven § 10). */
  marketing_consent: boolean;
  source: "blivgodtforsikret";
};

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
    marketing_consent: lead.marketing_consent,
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
