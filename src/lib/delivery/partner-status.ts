import "server-only";

import { getSupabaseServerClient } from "@/lib/db/server";
import { getLeadStatusSecret } from "@/lib/env/server";
import { recordOutcomes } from "./record-outcomes";
import { verifyStatusToken, type StatusChoice } from "./status-link";

export type StatusDelivery = {
  id: string;
  lead_id: string;
  partner_id: string;
  insurance_types: string[];
  sent_at: string | null;
  created_at: string;
  partner_status: string | null;
  partner_status_at: string | null;
  partner_note: string | null;
};

/**
 * The delivery a status link points at, or null when the link is not
 * valid (wrong signature, no secret configured) or the delivery is gone
 * (the request data was purged). Throws on database errors.
 */
export async function findStatusDelivery(token: string | undefined): Promise<StatusDelivery | null> {
  const secret = getLeadStatusSecret();
  const deliveryId = secret ? verifyStatusToken(secret, token) : null;
  if (!deliveryId) return null;
  const { data, error } = await getSupabaseServerClient()
    .from("lead_deliveries")
    .select(
      "id, lead_id, partner_id, insurance_types, sent_at, created_at, " +
        "partner_status, partner_status_at, partner_note",
    )
    .eq("id", deliveryId)
    .maybeSingle()
    .overrideTypes<StatusDelivery, { merge: false }>();
  if (error) {
    throw new Error(`findStatusDelivery: loading failed (${error.code})`);
  }
  return data;
}

/**
 * Saves the partner's choice from the confirmation page: the outcome
 * history (and so the Meta event), the current status and the reason.
 * Idempotent: the same choice twice changes nothing but the reason.
 */
export async function applyStatusChoice(
  delivery: StatusDelivery,
  choice: StatusChoice,
  note: string | null,
): Promise<boolean> {
  const [result] = await recordOutcomes(
    delivery.partner_id,
    [{ lead_id: delivery.lead_id, status: choice.status }],
    new Date(),
    { source: "email_link", note },
  );
  return result?.result === "accepted";
}
