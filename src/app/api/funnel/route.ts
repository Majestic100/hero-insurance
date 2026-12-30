import { connection } from "next/server";

import { formConfig } from "@/config/forms";
import { LP_GUIDES } from "@/config/lp-guides";
import { LP_PAGE_LIST } from "@/config/lp-pages";
import { getSupabaseServerClient } from "@/lib/db/server";
import { parseServerEnv } from "@/lib/env/server";
import { lpCounterIds } from "@/lib/lp/screens";
import { parseFunnelHit } from "@/lib/tracking/funnel";

const MAX_BODY_BYTES = 1_000;
const STEP_IDS = [
  ...formConfig.steps.map((step) => step.id),
  ...[...LP_PAGE_LIST, ...LP_GUIDES.map(({ page }) => page)].flatMap(lpCounterIds),
];

/**
 * POST /api/funnel: adds one to today's count for a quote form step
 * (src/lib/tracking/funnel.ts). Stores no IP, user agent or id, only the
 * count per day, step, event, UTM campaign and landing page. Always
 * answers 204, also on bad input or a database error, so the browser never
 * retries and the form never notices; errors are logged without the body.
 */
export async function POST(request: Request) {
  await connection();
  const noContent = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

  const text = await request.text().catch(() => "");
  if (!text || text.length > MAX_BODY_BYTES) return noContent();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return noContent();
  }
  const hit = parseFunnelHit(body, STEP_IDS);
  // Without Supabase (local e2e, CI) there is nothing to count into.
  if (!hit || !parseServerEnv().success) return noContent();

  try {
    const { error } = await getSupabaseServerClient().rpc("count_funnel_step", {
      p_step_id: hit.stepId,
      p_event: hit.event,
      p_utm_campaign: hit.utmCampaign,
      p_landing_page: hit.landingPage,
    });
    if (error) console.error("funnel_count_failed", error.code);
  } catch (error) {
    console.error("funnel_count_failed", error instanceof Error ? error.message : "unknown");
  }
  return noContent();
}
