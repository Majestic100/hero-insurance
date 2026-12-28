import { INSURANCE_TYPES, type InsuranceType } from "./forms/insurance-types";

/**
 * The partners that receive leads, and which insurance types each one gets.
 * Partners are insurers or insurance intermediaries (brokers and agents,
 * who must be registered with Finanstilsynet). A lead is routed when it is submitted: every partner here that
 * covers at least one of the selected types gets one delivery with those
 * types (table `lead_deliveries`).
 *
 * Secrets are not here but in env vars, per partner and environment (see
 * src/lib/env/server.ts):
 *   PARTNER_<ID>_WEBHOOK_URL     where we POST the lead (https), delivery "webhook"
 *   PARTNER_<ID>_WEBHOOK_SECRET  signs each delivery (HMAC-SHA256), delivery "webhook"
 *   PARTNER_<ID>_EMAIL           where the lead is e-mailed, delivery "email"
 *   PARTNER_<ID>_API_KEY         the partner's key for reporting outcomes
 * Set them for Production only (or point Preview at the partner's test
 * endpoint), so test leads never reach a partner.
 *
 * TODO(owner): empty until the partner agreements are in place, see
 * docs/huskeliste.md. The partner consent text in
 * src/config/forms/consents.ts must name these recipients (or a clear
 * category) before a partner is added here.
 */

export type PartnerConfig = {
  /**
   * Stored in `lead_deliveries.partner_id` and used in the env var names
   * (uppercased). Lowercase letters, digits and underscores. Never rename.
   */
  id: string;
  /** Display name, e.g. in the privacy policy. */
  name: string;
  /** Shown on /partnere, so the user sees who will contact them. */
  kind: "insurer" | "intermediary";
  /**
   * How leads reach the partner: a signed JSON POST to their system
   * ("webhook", the default), or a readable e-mail ("email", for partners
   * without a system that can receive it, e.g. a small intermediary).
   */
  delivery?: "webhook" | "email";
  insuranceTypes: readonly InsuranceType[];
  /**
   * The GoHighLevel pipeline the partner's leads are tracked in (exact
   * name). Defaults to "Leads <name>". Its stages are named in
   * src/lib/integrations/ghl/opportunity-stage.ts.
   */
  ghlPipeline?: string;
};

export function partnerGhlPipeline(partner: PartnerConfig): string {
  return partner.ghlPipeline ?? `Leads ${partner.name}`;
}

/**
 * At most this many partners get one lead ("op til 3", the market
 * standard; the consent text says so). Partners earlier in PARTNERS have
 * priority.
 */
export const MAX_PARTNERS_PER_LEAD = 3;

/** In priority order: earlier partners get a lead first. */
export const PARTNERS: readonly PartnerConfig[] = [
  {
    // First partner (owner, 2026-12-09): gets every lead, whatever the
    // types, by e-mail (PARTNER_TRYG_EMAIL). Recipient: BA Agentur, CVR
    // 44711230, Aarhus N (CVR register), a self-employed intermediary who
    // sells Tryg's insurance; Tryg agrees (owner). The id stays "tryg".
    id: "tryg",
    name: "BA Agentur (formidler for Tryg)",
    kind: "intermediary",
    delivery: "email",
    insuranceTypes: INSURANCE_TYPES,
    ghlPipeline: "Leads Tryg",
  },
];

/** "BA Agentur (formidler for Tryg)" as part of a sentence: "BA Agentur, som er formidler for Tryg". */
function partnerInSentence(name: string): string {
  return name.replace(/ \((.+)\)$/, ", som er $1");
}

/**
 * The partners as text on /partnere and /om-os, built from the list above
 * so the pages never fall behind it. `count` is "én partner" or "3
 * partnere", and `names` lists them.
 */
export function describePartners(partners: readonly PartnerConfig[] = PARTNERS): {
  count: string;
  names: string;
} {
  if (partners.length === 1) {
    return { count: "én partner", names: partnerInSentence(partners[0].name) };
  }
  return {
    count: `${partners.length} partnere`,
    names: new Intl.ListFormat("da", { type: "conjunction" }).format(partners.map(({ name }) => name)),
  };
}
