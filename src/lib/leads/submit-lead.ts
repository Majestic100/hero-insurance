import "server-only";

import { formConfig } from "@/config/forms";
import { LP_PAGES } from "@/config/lp-pages";
import { leadValueDkk } from "@/config/meta-values";
import { PARTNERS } from "@/config/partners";
import { getSupabaseServerClient } from "@/lib/db/server";
import { routeLead } from "@/lib/delivery/routing";
import { buildConsentProof, type ConsentRequest } from "./consent-proof";
import { splitFullName } from "./full-name";
import { getSelectedTypes, type FormValues } from "@/lib/form/step-sequence";
import type { PriceCheckRecord } from "@/lib/pristjek";
import { buildFormSchema } from "@/lib/schemas/build-schema";
import { addRegistryData } from "./registry-data";
import { toLeadPayload, type BrowserContext, type LeadTracking } from "./to-payload";

export type SubmitLeadResult =
  | {
      ok: true;
      /** The saved lead (also when a retry found it already saved). */
      leadId: string;
      /**
       * False when this submission id was already saved (a retry, or the
       * form sent again from the same page). Then nothing is saved and the
       * caller must not send the receipt or the Meta event again.
       */
      created: boolean;
      /** What the server-side Meta event needs (normalized values). */
      lead: {
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        postalCode: string;
        city: string;
        insuranceTypes: string[];
        /** What the lead is worth in DKK, for Meta (src/config/meta-values.ts). */
        valueDkk: number;
      };
    }
  | { ok: false; reason: "invalid"; fields: string[] }
  | { ok: false; reason: "error" };

/**
 * Validates submitted form values with the same generated schema as the
 * client (never trusting the client's validation), adds register data
 * looked up on the server (vehicle data), routes it to the partners and
 * saves it together with its deliveries.
 *
 * Logs no personal data: only field paths and error codes.
 */
export async function submitLead(
  values: FormValues,
  submissionId: string,
  tracking: LeadTracking,
  consentRequest: ConsentRequest,
  priceCheck?: PriceCheckRecord,
): Promise<SubmitLeadResult> {
  values = withHomeAddress(values);
  const result = buildFormSchema(formConfig, values).safeParse(values);
  if (!result.success) {
    const fields = [
      ...new Set(result.error.issues.map((issue) => issue.path.join("."))),
    ];
    return { ok: false, reason: "invalid", fields };
  }

  const lead = {
    email: String(result.data.email),
    phone: String(result.data.phone),
    ...splitFullName(result.data.fullName),
    postalCode: String(result.data.postalCode),
    // Optional: it follows the postal code and can be missing.
    city: typeof result.data.city === "string" ? result.data.city : "",
    insuranceTypes: getSelectedTypes(result.data),
    valueDkk: leadValueDkk(getSelectedTypes(result.data), Boolean(result.data.searchReason)),
  };

  // Sent before (a retry, or sent again from the same page): the saved
  // lead stands, so no register lookup and no side effects.
  const existing = await getSupabaseServerClient()
    .from("leads")
    .select("id")
    .eq("submission_id", submissionId)
    .maybeSingle();
  if (existing.error) {
    console.error("[leads] looking up the submission failed:", existing.error.code);
  } else if (existing.data) {
    return { ok: true, leadId: existing.data.id, created: false, lead };
  }

  const enriched = addPriceCheck(await addRegistryData(formConfig, result.data), priceCheck);
  const base = toLeadPayload(formConfig, enriched, submissionId, tracking);
  const deliveries = routeLead(PARTNERS, getSelectedTypes(enriched));
  const payload = {
    ...base,
    deliveries,
    // Saved in the same transaction as the lead, whatever the cookie choice.
    consent_proof: buildConsentProof({
      payload: base,
      request: consentRequest,
      recipients: PARTNERS.filter((partner) =>
        deliveries.some((delivery) => delivery.partner_id === partner.id),
      ).map((partner) => partner.name),
      partnerList: PARTNERS.map((partner) => partner.name),
      siteVersion: process.env.VERCEL_GIT_COMMIT_SHA,
      now: new Date(),
    }),
  };
  const { data: leadId, error } = await getSupabaseServerClient().rpc(
    "create_lead",
    { payload },
  );
  if (error) {
    console.error("[leads] create_lead failed:", error.code, error.message);
    return { ok: false, reason: "error" };
  }
  if (tracking.consent && tracking.browser) {
    await saveBrowserContext(leadId, tracking.browser);
  }
  return { ok: true, leadId, created: true, lead };
}

/**
 * Keeps the price check (/lp/pristjek) with the answers of the insurance it
 * was about, so it is deleted together with them.
 */
export function addPriceCheck(values: FormValues, priceCheck?: PriceCheckRecord): FormValues {
  const type = priceCheck && LP_PAGES[priceCheck.type].primary;
  if (!type || !getSelectedTypes(values).includes(type)) return values;
  return { ...values, [type]: { ...(values[type] as FormValues), priceCheck } };
}

/**
 * Stores the browser's IP, user agent and page url with the lead (only with
 * marketing consent), so partner outcomes can be sent to Meta as website
 * events. A failure is logged and does not affect the lead.
 */
async function saveBrowserContext(leadId: string, browser: BrowserContext) {
  const clip = (value: string | undefined, max: number) =>
    value ? value.slice(0, max) : null;
  const { error } = await getSupabaseServerClient()
    .from("leads")
    .update({
      meta_ip_address: clip(browser.ipAddress, 64),
      meta_user_agent: clip(browser.userAgent, 500),
      meta_source_url: clip(browser.sourceUrl, 500),
    })
    .eq("id", leadId);
  if (error) {
    console.error("[leads] saving the Meta browser context failed:", error.code);
  }
}

/**
 * A page loaded before "Din adresse" (2026-12-17) sends street, postal
 * code and city only: build the address from them, so it is not refused.
 */
export function withHomeAddress(values: FormValues): FormValues {
  const address = values.homeAddress as { text?: unknown } | undefined;
  if (typeof address?.text === "string" && address.text.trim()) {
    return values;
  }
  const street = typeof values.streetAddress === "string" ? values.streetAddress.trim() : "";
  const postalCode = typeof values.postalCode === "string" ? values.postalCode.trim() : "";
  const city = typeof values.city === "string" ? values.city.trim() : "";
  if (!street || !postalCode) {
    return values;
  }
  return { ...values, homeAddress: { text: `${street}, ${postalCode} ${city}`.trim() } };
}
