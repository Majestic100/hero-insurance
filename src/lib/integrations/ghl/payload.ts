import {
  INSURANCE_TYPE_INFO,
  isInsuranceType,
} from "@/config/forms/insurance-types";
import { MEMBERSHIP_OPTIONS } from "@/config/forms/steps/membership";
import { searchReasonLabel } from "@/config/forms/steps/search-reason";
import { cleanAttribution } from "@/lib/tracking/attribution";
import type { PriceCheckRecord } from "@/lib/pristjek";
import { formConfig } from "@/config/forms";
import type { InsuranceType } from "@/config/forms/insurance-types";
import type { FormConfig } from "@/config/forms/types";
import {
  buildAnswersSummary,
  displayValue,
  factOrigins,
  ORIGIN_LABELS,
  type StoredInsurance,
} from "./summary";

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
  /** Paid-search keyword, or "". */
  utm_term: string;
  /** Meta: the ad id ({{ad.id}}), digits only, or "". */
  utm_id: string;
  /** First page of the visit, e.g. "/artikel/forsikring-naar-du-koeber-bil". */
  landing_page: string;
  /** The ad landing page the lead was filled in on, e.g. "lp_bil", or "". */
  lp_slug: string;
  /** The city in the ad's link (?by=), not the customer's address. */
  lp_by: string;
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
} & PropertyFields & VehicleFields & CurrentPriceFields;

/**
 * The home the lead is about, as fields of their own (owner, 2026-12-17):
 * the first of house, home contents, change of ownership and holiday home.
 * Each fact has a "_source": "Fra BBR", "Rettet af kunden" or "Udfyldt af
 * kunden" (BBR had nothing). Empty strings when there is no home.
 */
export type PropertyFields = {
  property_insurance: string;
  property_address: string;
  home_type: string;
  home_type_source: string;
  build_year: string;
  build_year_source: string;
  living_area: string;
  living_area_source: string;
  roof_type: string;
  roof_type_source: string;
  tenure: string;
  tenure_source: string;
};

/**
 * What the customer pays today for the first insurance with a price: as
 * typed in the price check (/lp/pristjek), else the answer to "Hvad betaler
 * du ca. om måneden i dag?". Empty strings when it is not known.
 */
export type CurrentPriceFields = {
  /** Whole kroner, e.g. "5500". */
  current_price: string;
  /** "monthly" or "yearly". */
  current_price_period: string;
  /** The price check's result: "over", "within" or "under" the guiding range, or "". */
  pristjek_status: string;
};

/** The vehicle found in the motor register for the first plate in the lead. */
export type VehicleFields = {
  vehicle_plate: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: string;
  vehicle_fuel: string;
  /** "Motorregistret" when found there, else "". */
  vehicle_source: string;
};

const PROPERTY_TYPES: readonly InsuranceType[] = [
  "house",
  "home_contents",
  "change_of_ownership",
  "holiday_home",
];

/** The field holding the kind of home, per property step. */
const HOME_TYPE_FIELD = ["houseType", "residenceType", "holidayHomeType"];

export function propertyFields(insurances: readonly StoredInsurance[]): PropertyFields {
  const rows = PROPERTY_TYPES.flatMap((type) => insurances.filter((item) => item.insurance_type === type));
  const row = rows[0];
  const answers = (row?.answers ?? {}) as Record<string, unknown>;
  // Each fact from the first home step that has it (tenure is only asked
  // for home contents, the house type only for a house).
  const pick = (names: readonly string[]) => {
    for (const candidate of rows) {
      const values = (candidate.answers ?? {}) as Record<string, unknown>;
      const step = (formConfig as FormConfig).steps.find((item) => item.insuranceType === candidate.insurance_type);
      const field = step?.fields.find((item) => names.includes(item.name) && values[item.name] !== undefined);
      if (field) {
        return {
          value: displayValue(field, values[field.name]) ?? "",
          source: ORIGIN_LABELS[factOrigins(values)[field.name] ?? ""] ?? "",
        };
      }
    }
    return { value: "", source: "" };
  };
  const address = answers.address as { text?: unknown } | undefined;
  const homeType = pick(HOME_TYPE_FIELD);
  const buildYear = pick(["buildYear"]);
  const livingArea = pick(["livingArea"]);
  const roof = pick(["roofType"]);
  const tenure = pick(["tenure"]);
  return {
    property_insurance: row && isInsuranceType(row.insurance_type) ? INSURANCE_TYPE_INFO[row.insurance_type].label : "",
    property_address: typeof address?.text === "string" ? address.text : "",
    home_type: homeType.value,
    home_type_source: homeType.source,
    build_year: buildYear.value,
    build_year_source: buildYear.source,
    living_area: livingArea.value,
    living_area_source: livingArea.source,
    roof_type: roof.value,
    roof_type_source: roof.source,
    tenure: tenure.value,
    tenure_source: tenure.source,
  };
}

export function vehicleFields(insurances: readonly StoredInsurance[]): VehicleFields {
  for (const row of insurances) {
    const answers = (row.answers ?? {}) as Record<string, unknown>;
    const registry = answers.registry as Record<string, { source?: string; summary?: Record<string, unknown> }> | undefined;
    const record = registry?.licensePlate;
    if (record?.source !== "motorapi" || !record.summary) continue;
    const summary = record.summary;
    return {
      vehicle_plate: typeof answers.licensePlate === "string" ? answers.licensePlate : "",
      vehicle_make: summary.make ? String(summary.make) : "",
      vehicle_model: [summary.model, summary.variant].filter(Boolean).join(" "),
      vehicle_year: summary.model_year ? String(summary.model_year) : "",
      vehicle_fuel: summary.fuel_type ? String(summary.fuel_type) : "",
      vehicle_source: "Motorregistret",
    };
  }
  const plate = insurances
    .map((row) => (row.answers as Record<string, unknown> | null)?.licensePlate)
    .find((value): value is string => typeof value === "string" && value !== "");
  return {
    vehicle_plate: plate ?? "",
    vehicle_make: "",
    vehicle_model: "",
    vehicle_year: "",
    vehicle_fuel: "",
    vehicle_source: "",
  };
}

export function currentPriceFields(insurances: readonly StoredInsurance[]): CurrentPriceFields {
  const all = insurances.map((row) => (row.answers ?? {}) as Record<string, unknown>);
  const checked = all.map(({ priceCheck }) => priceCheck as PriceCheckRecord | undefined).find(Boolean);
  if (checked) {
    return {
      current_price: String(checked.price),
      current_price_period: checked.period,
      pristjek_status: checked.status ?? "",
    };
  }
  const monthly = all
    .map(({ currentMonthlyPrice }) => currentMonthlyPrice)
    .find((price): price is number => typeof price === "number");
  return {
    current_price: monthly === undefined ? "" : String(monthly),
    current_price_period: monthly === undefined ? "" : "monthly",
    pristjek_status: "",
  };
}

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
    utm_term: clean.utm_term ?? "",
    utm_id: clean.utm_id ?? "",
    landing_page: clean.landing_page ?? "",
    lp_slug: clean.lp_slug ?? "",
    lp_by: clean.lp_by ?? "",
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
    ...propertyFields(lead.insurances),
    ...vehicleFields(lead.insurances),
    ...currentPriceFields(lead.insurances),
  };
}

/** Payload fields GHL has as standard contact fields, or does not keep. */
const NOT_CUSTOM = new Set([
  "first_name", "last_name", "email", "phone", "address", "postal_code", "city", "source", "partner_count",
]);

/**
 * The payload as GHL contact custom fields (by key, without "contact."), for the
 * contact upsert. Empty values are sent too, so an old value is cleared.
 * Every name must exist as a custom field in GHL (see the README).
 */
export function ghlCustomFields(payload: GhlContactPayload): { key: string; fieldValue: string }[] {
  return Object.entries(payload)
    .filter(([name]) => !NOT_CUSTOM.has(name))
    .map(([name, value]) => ({ key: name, fieldValue: String(value ?? "") }));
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
