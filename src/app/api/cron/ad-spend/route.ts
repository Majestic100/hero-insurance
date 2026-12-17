import { timingSafeEqual } from "node:crypto";

import { connection } from "next/server";

import { getCronSecret } from "@/lib/env/server";
import { syncMetaAdSpend } from "@/lib/integrations/meta-ads/insights";

export const maxDuration = 60;

function authorized(header: string | null): boolean {
  const secret = getCronSecret();
  if (!secret || !header) {
    return false;
  }
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/**
 * GET /api/cron/ad-spend
 *
 * Called hourly by Vercel Cron (vercel.json) with `Authorization: Bearer
 * <CRON_SECRET>`. Fetches Meta ad spend per ad and day for the last 7
 * days into `meta_ad_insights_daily` (src/lib/integrations/meta-ads).
 * Answers with counts only.
 */
export async function GET(request: Request) {
  await connection();
  if (!authorized(request.headers.get("authorization"))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const adSpend = await syncMetaAdSpend();
  // One line per run, so the Vercel logs show whether Meta accepted the
  // token even on days without spend (counts and dates only).
  console.info("[meta-ads] ad spend sync:", JSON.stringify(adSpend));
  return Response.json(
    { adSpend },
    { status: adSpend.status === "failed" ? 502 : 200, headers: { "Cache-Control": "no-store" } },
  );
}
