/**
 * Maps one row of the Meta Marketing API insights (level=ad,
 * time_increment=1) to a row of `meta_ad_insights_daily`. No server-only
 * code, so it is unit tested.
 */

export type MetaInsightAction = { action_type?: string; value?: string };

export type MetaInsightRow = {
  date_start?: string;
  ad_id?: string;
  ad_name?: string;
  adset_id?: string;
  adset_name?: string;
  campaign_id?: string;
  campaign_name?: string;
  spend?: string;
  account_currency?: string;
  impressions?: string;
  inline_link_clicks?: string;
  actions?: MetaInsightAction[];
};

export type AdInsightDbRow = {
  day: string;
  ad_id: string;
  adset_id: string | null;
  campaign_id: string | null;
  ad_name: string | null;
  adset_name: string | null;
  campaign_name: string | null;
  spend: number;
  currency: string;
  impressions: number;
  link_clicks: number;
  meta_leads: number;
};

/**
 * Meta's lead count. "lead" is Meta's sum over all lead sources (pixel,
 * Conversions API, instant forms); older accounts only report the pixel
 * type. Never both, which would count twice.
 */
const LEAD_ACTION_TYPES = ["lead", "offsite_conversion.fb_pixel_lead"] as const;

function count(value: string | undefined): number {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function id(value: string | undefined): string | null {
  return value && /^\d{1,30}$/.test(value) ? value : null;
}

function name(value: string | undefined): string | null {
  return value ? value.slice(0, 400) : null;
}

export function metaLeads(actions: MetaInsightAction[] | undefined): number {
  for (const type of LEAD_ACTION_TYPES) {
    const action = actions?.find((a) => a.action_type === type);
    if (action) return count(action.value);
  }
  return 0;
}

/** Undefined for a row without a valid day or ad id (skipped). */
export function toAdInsightDbRow(row: MetaInsightRow): AdInsightDbRow | undefined {
  const adId = id(row.ad_id);
  if (!adId || !row.date_start || !/^\d{4}-\d{2}-\d{2}$/.test(row.date_start)) {
    return undefined;
  }
  const spend = Number.parseFloat(row.spend ?? "0");
  return {
    day: row.date_start,
    ad_id: adId,
    adset_id: id(row.adset_id),
    campaign_id: id(row.campaign_id),
    ad_name: name(row.ad_name),
    adset_name: name(row.adset_name),
    campaign_name: name(row.campaign_name),
    spend: Number.isFinite(spend) && spend > 0 ? Math.round(spend * 100) / 100 : 0,
    currency: /^[A-Z]{3}$/.test(row.account_currency ?? "") ? row.account_currency! : "DKK",
    impressions: count(row.impressions),
    link_clicks: count(row.inline_link_clicks),
    meta_leads: metaLeads(row.actions),
  };
}

/** The days to fetch: today and the days before, as YYYY-MM-DD. */
export function insightsTimeRange(now: Date, days: number): { since: string; until: string } {
  const format = (date: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Copenhagen",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  const since = new Date(now.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
  return { since: format(since), until: format(now) };
}
