import "server-only";

import { PARTNERS } from "@/config/partners";
import { getSupabaseServerClient } from "@/lib/db/server";
import type { Database } from "@/lib/db/types";
import { sendEmail } from "@/lib/email/send";
import { SITE_URL } from "@/config/site";
import {
  getAlertEmail,
  getLeadStatusSecret,
  getPartnerEmail,
  getPartnerWebhookEnv,
} from "@/lib/env/server";
import { buildLeadEmail } from "./email";
import { buildDeliveryPayload, type StoredLead } from "./payload";
import { nextRetryAt } from "./retry";
import { buildStatusLinks } from "./status-link";
import { postToWebhook, type WebhookResult } from "./webhook";

type DeliveryRow = Database["public"]["Tables"]["lead_deliveries"]["Row"];

/** Longer than a webhook timeout, so a live attempt is never claimed twice. */
const LEASE_SECONDS = 60;

const LEAD_COLUMNS =
  "id, created_at, first_name, last_name, email, phone, street_address, " +
  "postal_code, city, birth_year, rki_status, membership, search_reason, " +
  "lead_insurances (insurance_type, answers, form_version), " +
  "consents (consent_type, granted, consent_text, consent_version, recorded_at), " +
  // Not the IP address and browser: the partner gets those on request.
  "consent_proofs (id, sha256, page_url:record->>page_url)";

export type ProcessResult = {
  claimed: number;
  sent: number;
  retrying: number;
  failed: number;
};

/**
 * Sends the deliveries that are due: right after a submit (one lead) and
 * from the cron job (everything due). Claiming is atomic in the database,
 * so overlapping runs never send the same delivery at the same time. A
 * sender that dies mid-way leaves a lease that expires, and the delivery is
 * retried; partners ignore repeats by the delivery id.
 *
 * Never throws. Logs ids, partner ids and error codes only.
 */
export async function processDeliveries(
  options: { leadId?: string; maxRows?: number } = {},
): Promise<ProcessResult> {
  const result: ProcessResult = { claimed: 0, sent: 0, retrying: 0, failed: 0 };
  try {
    const supabase = getSupabaseServerClient();
    const { data: claimed, error } = await supabase.rpc("claim_lead_deliveries", {
      max_rows: options.maxRows ?? 25,
      lease_seconds: LEASE_SECONDS,
      only_lead: options.leadId,
    });
    if (error) {
      console.error("[delivery] claim failed:", error.code, error.message);
      return result;
    }
    result.claimed = claimed.length;
    if (claimed.length === 0) {
      return result;
    }

    const leadIds = [...new Set(claimed.map((delivery) => delivery.lead_id))];
    const { data: leads, error: leadsError } = await supabase
      .from("leads")
      .select(LEAD_COLUMNS)
      .in("id", leadIds)
      .overrideTypes<StoredLead[], { merge: false }>();
    if (leadsError) {
      // The claimed rows keep their lease and are retried when it expires.
      console.error("[delivery] loading leads failed:", leadsError.code);
      return result;
    }
    const leadsById = new Map(leads.map((lead) => [lead.id, lead]));

    const outcomes = await Promise.all(
      claimed.map((delivery) => deliverOne(delivery, leadsById.get(delivery.lead_id))),
    );
    for (const outcome of outcomes) {
      result[outcome] += 1;
    }
  } catch (error) {
    console.error(
      "[delivery] run failed:",
      error instanceof Error ? error.message : "unknown",
    );
  }
  return result;
}

async function deliverOne(
  delivery: DeliveryRow,
  lead: StoredLead | undefined,
): Promise<"sent" | "retrying" | "failed"> {
  const supabase = getSupabaseServerClient();
  const attempt = await attemptDelivery(delivery, lead);
  const now = new Date();

  if (attempt.ok) {
    const { error } = await supabase
      .from("lead_deliveries")
      .update({
        status: "sent",
        sent_at: now.toISOString(),
        partner_reference: attempt.reference ?? null,
        last_error: null,
        // The partner's GoHighLevel opportunity starts in "Ny lead".
        ...(delivery.ghl_status === null ? { ghl_status: "pending" } : {}),
      })
      .eq("id", delivery.id);
    if (error) {
      // Delivered, but the lease will expire and it is sent once more.
      console.error("[delivery] marking sent failed:", delivery.id, error.code);
    }
    return "sent";
  }

  const retryAt = nextRetryAt(delivery.attempts, now);
  const { error } = await supabase
    .from("lead_deliveries")
    .update({
      status: retryAt ? "pending" : "failed",
      next_attempt_at: (retryAt ?? now).toISOString(),
      last_error: attempt.error,
    })
    .eq("id", delivery.id);
  if (error) {
    console.error("[delivery] marking failure failed:", delivery.id, error.code);
  }
  if (retryAt) {
    console.warn(
      "[delivery] attempt failed, will retry:",
      delivery.id,
      delivery.partner_id,
      attempt.error,
    );
    return "retrying";
  }
  console.error("[delivery] gave up:", delivery.id, delivery.partner_id, attempt.error);
  await alertGaveUp(delivery, attempt.error);
  return "failed";
}

/**
 * Tells a person that a lead did not reach a partner after all retries.
 * Only ids and the error code, never personal data. Best effort: a failed
 * alert is logged and changes nothing else.
 */
async function alertGaveUp(delivery: DeliveryRow, error: string): Promise<void> {
  const to = getAlertEmail();
  if (!to) return;
  const result = await sendEmail({
    to,
    subject: `Lead ikke leveret til ${delivery.partner_id}`,
    text: [
      `Et lead kunne ikke leveres til partneren ${delivery.partner_id} efter ${delivery.attempts + 1} forsøg, og vi har stoppet med at prøve.`,
      "",
      `Leverings-id: ${delivery.id}`,
      `Lead-id: ${delivery.lead_id}`,
      `Fejl: ${error}`,
      "",
      "Se src/lib/delivery/README.md (Failed deliveries) for, hvordan leveringen prøves igen.",
    ].join("\n"),
  });
  if (!result.ok) {
    console.error("[delivery] alert failed:", delivery.id, result.error);
  }
}

async function attemptDelivery(
  delivery: DeliveryRow,
  lead: StoredLead | undefined,
): Promise<WebhookResult> {
  const partner = PARTNERS.find((candidate) => candidate.id === delivery.partner_id);
  if (!partner) {
    return { ok: false, error: "unknown_partner" };
  }
  const byEmail = partner.delivery === "email";
  const webhook = byEmail ? undefined : getPartnerWebhookEnv(partner.id);
  const email = byEmail ? getPartnerEmail(partner.id) : undefined;
  if (!webhook && !email) {
    return { ok: false, error: "not_configured" };
  }
  if (!lead) {
    return { ok: false, error: "lead_not_found" };
  }
  let payload: ReturnType<typeof buildDeliveryPayload>;
  try {
    payload = buildDeliveryPayload(delivery.id, delivery.insurance_types, lead);
  } catch {
    return { ok: false, error: "no_partner_consent" };
  }
  if (email) {
    const secret = getLeadStatusSecret();
    const message = buildLeadEmail(payload, {
      statusLinks: secret ? buildStatusLinks(secret, SITE_URL, delivery.id) : [],
    });
    const sent = await sendEmail({ to: email, replyTo: payload.contact.email, ...message });
    return sent.ok ? { ok: true } : sent;
  }
  return postToWebhook(webhook!, delivery.id, JSON.stringify(payload));
}
