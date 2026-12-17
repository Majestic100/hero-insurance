import "server-only";

import { INSURANCE_TYPE_INFO, isInsuranceType } from "@/config/forms/insurance-types";
import { PARTNERS, partnerGhlPipeline } from "@/config/partners";
import { getSupabaseServerClient } from "@/lib/db/server";
import { getGhlApiEnv, type GhlApiEnv } from "@/lib/env/server";
import { findStage, ghlPhone, opportunityRequest, opportunityTarget } from "./opportunity-stage";
import { buildGhlContactPayload, ghlCustomFields, type GhlLeadInput } from "./payload";

const API = "https://services.leadconnectorhq.com";
const API_VERSION = "2021-07-28";
const TIMEOUT_MS = 10_000;
/** Then ghl_status becomes 'error' and a person looks at it. */
const MAX_ATTEMPTS = 10;

export type GhlOpportunityResult = {
  status: "not_configured" | "done";
  synced: number;
  failed: number;
};

type PendingRow = {
  id: string;
  partner_id: string;
  insurance_types: string[];
  partner_status: string | null;
  partner_status_at: string | null;
  ghl_attempts: number;
  ghl_opportunity_id: string | null;
  leads: Omit<GhlLeadInput, "insurances" | "partner_names" | "marketing_consent"> & {
    lead_insurances: { insurance_type: string; answers: unknown }[];
    consents: { consent_type: string; granted: boolean; consent_version: string; recorded_at: string }[];
  };
};

type Pipeline = { id: string; name: string; stages: { id: string; name: string }[] };

class GhlError extends Error {
  constructor(readonly status: number, path: string) {
    super(`HTTP ${status} ${path}`);
  }
}

async function ghlFetch(env: GhlApiEnv, path: string, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.token}`,
      Version: API_VERSION,
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new GhlError(response.status, path.split("?")[0]);
  }
  return response.json();
}

/**
 * Moves each delivered lead's opportunity in the partner's GoHighLevel
 * pipeline to the stage of the partner's current status ("Ny lead" right
 * after delivery, then "Kontaktet", "Tilbud givet", "Solgt" or "Dårligt
 * lead"). Runs right after a status click and from the cron for the rest.
 * The contact is found (or created) by e-mail and phone, the opportunity
 * id is remembered so later moves update the same card.
 *
 * Never throws. Logs ids and error codes only.
 */
export async function syncGhlOpportunities(
  options: { deliveryId?: string; maxRows?: number } = {},
): Promise<GhlOpportunityResult> {
  const env = getGhlApiEnv();
  if (!env) {
    return { status: "not_configured", synced: 0, failed: 0 };
  }
  const result: GhlOpportunityResult = { status: "done", synced: 0, failed: 0 };
  try {
    const supabase = getSupabaseServerClient();
    let query = supabase
      .from("lead_deliveries")
      .select(
        "id, partner_id, insurance_types, partner_status, partner_status_at, ghl_attempts, ghl_opportunity_id, " +
          "leads (id, created_at, first_name, last_name, email, phone, street_address, postal_code, city, " +
          "birth_year, rki_status, membership, search_reason, attribution, " +
          "lead_insurances (insurance_type, answers), consents (consent_type, granted, consent_version, recorded_at))",
      )
      .eq("ghl_status", "pending")
      .order("updated_at")
      .limit(options.maxRows ?? 25);
    if (options.deliveryId) {
      query = query.eq("id", options.deliveryId);
    }
    const { data, error } = await query.overrideTypes<PendingRow[], { merge: false }>();
    if (error) {
      console.error("[ghl] loading pending opportunities failed:", error.code);
      return result;
    }
    if (data.length === 0) {
      return result;
    }

    let pipelines: Pipeline[];
    try {
      const body = (await ghlFetch(
        env,
        `/opportunities/pipelines?locationId=${encodeURIComponent(env.locationId)}`,
      )) as { pipelines?: Pipeline[] };
      pipelines = body.pipelines ?? [];
    } catch (cause) {
      console.error("[ghl] loading pipelines failed:", cause instanceof Error ? cause.message : "unknown");
      return result;
    }

    for (const row of data) {
      const outcome = await syncOne(env, pipelines, row);
      let update = supabase
        .from("lead_deliveries")
        .update(
          outcome.ok
            ? {
                ghl_status: "synced",
                ghl_opportunity_id: outcome.opportunityId,
                ghl_synced_at: new Date().toISOString(),
              }
            : {
                ghl_status: row.ghl_attempts + 1 >= MAX_ATTEMPTS ? "error" : "pending",
                ghl_attempts: row.ghl_attempts + 1,
              },
        )
        .eq("id", row.id)
        // A status click in the meantime starts over; do not overwrite it.
        .eq("ghl_attempts", row.ghl_attempts)
        .eq("ghl_status", "pending");
      update = row.partner_status_at
        ? update.eq("partner_status_at", row.partner_status_at)
        : update.is("partner_status_at", null);
      const { error: updateError } = await update;
      if (updateError) {
        console.error("[ghl] saving opportunity state failed:", row.id, updateError.code);
      }
      if (outcome.ok) {
        result.synced++;
      } else {
        result.failed++;
        console.error("[ghl] opportunity sync failed:", row.id, row.partner_id, outcome.error);
      }
    }
  } catch (cause) {
    console.error("[ghl] opportunity run failed:", cause instanceof Error ? cause.message : "unknown");
  }
  return result;
}

async function syncOne(
  env: GhlApiEnv,
  pipelines: Pipeline[],
  row: PendingRow,
): Promise<{ ok: true; opportunityId: string } | { ok: false; error: string }> {
  const partner = PARTNERS.find((candidate) => candidate.id === row.partner_id);
  if (!partner) {
    return { ok: false, error: "unknown_partner" };
  }
  const target = opportunityTarget(row.partner_status);
  const stage = findStage(pipelines, partnerGhlPipeline(partner), target.stageName);
  if ("error" in stage) {
    return { ok: false, error: stage.error };
  }
  try {
    // The whole lead on the contact, each fact in a field of its own
    // (owner, 2026-12-17), so the call script and workflows can use it.
    const marketing = row.leads.consents.find((consent) => consent.consent_type === "marketing" && consent.granted);
    const lead = buildGhlContactPayload({
      ...row.leads,
      insurances: row.leads.lead_insurances,
      partner_names: PARTNERS.filter((candidate) => candidate.id === row.partner_id).map((candidate) => candidate.name),
      marketing_consent: marketing !== undefined,
      marketing_consent_version: marketing?.consent_version ?? null,
      marketing_consent_at: marketing?.recorded_at ?? null,
    });
    const contact = (await ghlFetch(env, "/contacts/upsert", {
      method: "POST",
      body: JSON.stringify({
        locationId: env.locationId,
        firstName: row.leads.first_name,
        lastName: row.leads.last_name,
        email: row.leads.email,
        phone: ghlPhone(row.leads.phone),
        address1: lead.address || undefined,
        postalCode: lead.postal_code || undefined,
        city: lead.city || undefined,
        country: "DK",
        source: "blivgodtforsikret",
        customFields: ghlCustomFields(lead),
      }),
    })) as { contact?: { id?: string } };
    const contactId = contact.contact?.id;
    if (!contactId) {
      return { ok: false, error: "no_contact_id" };
    }

    const types = row.insurance_types
      .filter(isInsuranceType)
      .map((type) => INSURANCE_TYPE_INFO[type].shortLabel)
      .join(", ");
    const fields = {
      locationId: env.locationId,
      pipelineId: stage.pipelineId,
      pipelineStageId: stage.stageId,
      status: target.status,
      name: `${types} (ref. ${row.id.slice(0, 8)})`,
    };
    const send = async (existingId: string | null) => {
      const request = opportunityRequest(existingId, contactId, fields);
      return (await ghlFetch(env, request.path, {
        method: request.method,
        body: JSON.stringify(request.body),
      })) as { opportunity?: { id?: string } };
    };
    let opportunity: { opportunity?: { id?: string } };
    try {
      opportunity = await send(row.ghl_opportunity_id);
    } catch (cause) {
      // The card was deleted in GHL: give the delivery a new one.
      if (row.ghl_opportunity_id && cause instanceof GhlError && cause.status === 404) {
        opportunity = await send(null);
      } else {
        throw cause;
      }
    }
    const opportunityId = opportunity.opportunity?.id;
    if (!opportunityId) {
      return { ok: false, error: "no_opportunity_id" };
    }
    return { ok: true, opportunityId };
  } catch (cause) {
    return { ok: false, error: cause instanceof GhlError ? cause.message : "network_error" };
  }
}
