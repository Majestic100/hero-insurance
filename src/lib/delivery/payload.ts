import type { Json } from "@/lib/db/types";

/**
 * The JSON a partner receives for one delivery (schema version 1). Pure, so
 * it is unit tested. Documented for partners in src/lib/delivery/README.md;
 * a breaking change needs a new schema_version.
 *
 * Only what the partner needs to give a quote: contact details, the
 * answers for the insurance types routed to this partner, and proof of the
 * consent to be contacted. Never our tracking data (Meta ids) or the
 * marketing consent, which is for us only.
 */

/** The lead as loaded from the database (leads + relations). */
export type StoredLead = {
  id: string;
  created_at: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  street_address: string | null;
  postal_code: string | null;
  city: string | null;
  birth_year: number | null;
  /** no, yes or unknown; null for leads from before the question. */
  rki_status: string | null;
  /** Union or association code; a union only with the membership consent. */
  membership: string | null;
  /** Why the person looked for offers (code), optional. */
  search_reason: string | null;
  lead_insurances: { insurance_type: string; answers: Json; form_version: string }[];
  consents: {
    consent_type: string;
    granted: boolean;
    consent_text: string;
    consent_version: string;
    recorded_at: string;
  }[];
  /** Null for leads from before 2026-12-30. */
  consent_proofs: { id: string; sha256: string; page_url: string | null } | null;
};

export type DeliveryPayload = {
  schema_version: 1;
  delivery_id: string;
  lead_id: string;
  submitted_at: string;
  contact: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    street_address: string | null;
    postal_code: string | null;
    city: string | null;
    birth_year: number | null;
    /** Registered in RKI: "no", "yes", "unknown", or null (older leads). */
    rki_status: string | null;
    /** Code from src/config/forms/steps/membership.ts, or null. */
    membership: string | null;
    /** Code from src/config/forms/steps/search-reason.ts, or null. */
    search_reason: string | null;
  };
  insurances: { type: string; answers: Json; form_version: string }[];
  consent: {
    text: string;
    version: string;
    given_at: string;
    /** The page the consent was given on, or null (older leads). */
    page_url: string | null;
    /** Our stored proof (IP, browser, text shown) and its fingerprint. The
     *  IP and browser are not sent, only handed over if needed. */
    proof: { id: string; sha256: string } | null;
  };
};

export function buildDeliveryPayload(
  deliveryId: string,
  insuranceTypes: readonly string[],
  lead: StoredLead,
): DeliveryPayload {
  const consent = lead.consents.find(
    (item) => item.consent_type === "partner_contact" && item.granted,
  );
  if (!consent) {
    // create_lead never queues a delivery without it; refuse to send anyway.
    throw new Error("buildDeliveryPayload: lead has no partner consent");
  }
  return {
    schema_version: 1,
    delivery_id: deliveryId,
    lead_id: lead.id,
    submitted_at: lead.created_at,
    contact: {
      first_name: lead.first_name,
      last_name: lead.last_name,
      email: lead.email,
      phone: lead.phone,
      street_address: lead.street_address,
      postal_code: lead.postal_code,
      city: lead.city,
      birth_year: lead.birth_year,
      rki_status: lead.rki_status,
      membership: lead.membership,
      search_reason: lead.search_reason,
    },
    insurances: insuranceTypes.flatMap((type) => {
      const item = lead.lead_insurances.find((row) => row.insurance_type === type);
      return item
        ? [{ type, answers: item.answers, form_version: item.form_version }]
        : [];
    }),
    consent: {
      text: consent.consent_text,
      version: consent.consent_version,
      given_at: consent.recorded_at,
      page_url: lead.consent_proofs?.page_url ?? null,
      proof: lead.consent_proofs
        ? { id: lead.consent_proofs.id, sha256: lead.consent_proofs.sha256 }
        : null,
    },
  };
}
