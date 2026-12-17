import "server-only";

import { getSupabaseServerClient } from "@/lib/db/server";
import { getMetaAdsEnv } from "@/lib/env/server";
import {
  insightsTimeRange,
  toAdInsightDbRow,
  type AdInsightDbRow,
  type MetaInsightRow,
} from "./insights-row";

/** Same version as the Conversions API (src/lib/tracking/meta-capi.ts). */
const GRAPH_API_VERSION = "v26.0";
const TIMEOUT_MS = 15_000;
/** Pages of 500 rows; 20 pages is far more than one account has in a week. */
const MAX_PAGES = 20;

const FIELDS = [
  "ad_id",
  "ad_name",
  "adset_id",
  "adset_name",
  "campaign_id",
  "campaign_name",
  "spend",
  "account_currency",
  "impressions",
  "inline_link_clicks",
  "actions",
].join(",");

export type AdSpendSyncResult =
  | { status: "not_configured" }
  | { status: "done"; since: string; until: string; rows: number }
  | { status: "failed"; error: string };

type InsightsPage = { data?: MetaInsightRow[]; paging?: { next?: string } };

/**
 * Fetches spend and results per ad and day for the last `days` days
 * (default 7: Meta revises recent days as late conversions come in) and
 * upserts them into `meta_ad_insights_daily`. Days are the ad account's
 * time zone. Campaign data only; the token is never logged.
 */
export async function syncMetaAdSpend({ days = 7, now = new Date() } = {}): Promise<AdSpendSyncResult> {
  const env = getMetaAdsEnv();
  if (!env) {
    return { status: "not_configured" };
  }
  const range = insightsTimeRange(now, days);
  const params = new URLSearchParams({
    level: "ad",
    time_increment: "1",
    time_range: JSON.stringify(range),
    fields: FIELDS,
    limit: "500",
    access_token: env.META_ADS_ACCESS_TOKEN,
  });
  let url: string | undefined =
    `https://graph.facebook.com/${GRAPH_API_VERSION}/act_${env.META_AD_ACCOUNT_ID}/insights?${params}`;

  const rows: AdInsightDbRow[] = [];
  try {
    for (let page = 0; url && page < MAX_PAGES; page++) {
      const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      const body = (await response.json().catch(() => ({}))) as InsightsPage & {
        error?: { code?: number; error_subcode?: number };
      };
      if (!response.ok) {
        const code = body.error?.code ?? "unknown";
        console.error("[meta-ads] insights request failed:", response.status, code);
        return { status: "failed", error: `HTTP ${response.status} code ${code}` };
      }
      for (const raw of body.data ?? []) {
        const row = toAdInsightDbRow(raw);
        if (row) rows.push(row);
      }
      url = body.paging?.next;
    }
  } catch (error) {
    const name = error instanceof Error ? error.name : "unknown";
    console.error("[meta-ads] insights request failed:", name);
    return { status: "failed", error: name };
  }

  if (rows.length > 0) {
    const { error } = await getSupabaseServerClient().rpc("upsert_meta_ad_insights", {
      p_rows: rows,
    });
    if (error) {
      console.error("[meta-ads] saving insights failed:", error.code);
      return { status: "failed", error: `db ${error.code}` };
    }
  }
  return { status: "done", ...range, rows: rows.length };
}
