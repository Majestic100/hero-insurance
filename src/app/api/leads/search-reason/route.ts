import { connection } from "next/server";

import { getSupabaseServerClient } from "@/lib/db/server";
import { parseServerEnv } from "@/lib/env/server";
import { SEARCH_REASON_WINDOW_MS, searchReasonRequestSchema } from "@/lib/leads/search-reason";

const MAX_BODY_BYTES = 1_000;

function json(body: unknown, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * POST /api/leads/search-reason
 *
 * The optional "Hvad fik dig til at søge tilbud i dag?" from the thank-you
 * page (owner, 2026-12-15), added to the lead the browser just sent. The
 * lead is found by its submission id, a random UUID only that browser
 * knows. Only once (an answer is never overwritten) and only within two
 * hours of the lead. Answers the same either way, so it tells nobody
 * whether a lead exists. Stores nothing but the reason code; logs no
 * personal data.
 */
export async function POST(request: Request) {
  await connection();
  const text = await request.text().catch(() => "");
  if (!text || text.length > MAX_BODY_BYTES) return json({ error: "Ugyldig forespørgsel." }, 400);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: "Ugyldig forespørgsel." }, 400);
  }
  const parsed = searchReasonRequestSchema.safeParse(body);
  if (!parsed.success) return json({ error: "Ugyldig forespørgsel." }, 400);
  // Without Supabase (local e2e, CI) there is no lead to add it to.
  if (!parseServerEnv().success) return json({ ok: true }, 200);

  try {
    const since = new Date(Date.now() - SEARCH_REASON_WINDOW_MS).toISOString();
    const { error } = await getSupabaseServerClient()
      .from("leads")
      .update({ search_reason: parsed.data.reason })
      .eq("submission_id", parsed.data.submissionId)
      .is("search_reason", null)
      .is("answers_purged_at", null)
      .gte("created_at", since);
    if (error) {
      console.error("search_reason_failed", error.code);
      return json({ error: "Vi kunne ikke gemme dit svar. Prøv igen om lidt." }, 500);
    }
  } catch (error) {
    console.error("search_reason_failed", error instanceof Error ? error.message : "unknown");
    return json({ error: "Vi kunne ikke gemme dit svar. Prøv igen om lidt." }, 500);
  }
  return json({ ok: true }, 200);
}
