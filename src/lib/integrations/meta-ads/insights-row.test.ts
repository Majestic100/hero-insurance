import { describe, expect, it } from "vitest";

import { insightsTimeRange, metaLeads, toAdInsightDbRow } from "./insights-row";

describe("meta ad insights", () => {
  it("maps an insights row", () => {
    expect(
      toAdInsightDbRow({
        date_start: "2026-12-16",
        ad_id: "120235496237810259",
        ad_name: "pris_a_loyal",
        adset_id: "120235496237810258",
        adset_name: "DK 25-60",
        campaign_id: "120235496237810257",
        campaign_name: "Listicle pris",
        spend: "312.457",
        account_currency: "DKK",
        impressions: "10450",
        inline_link_clicks: "212",
        actions: [
          { action_type: "link_click", value: "212" },
          { action_type: "lead", value: "7" },
          { action_type: "offsite_conversion.fb_pixel_lead", value: "6" },
        ],
      }),
    ).toEqual({
      day: "2026-12-16",
      ad_id: "120235496237810259",
      adset_id: "120235496237810258",
      campaign_id: "120235496237810257",
      ad_name: "pris_a_loyal",
      adset_name: "DK 25-60",
      campaign_name: "Listicle pris",
      spend: 312.46,
      currency: "DKK",
      impressions: 10450,
      link_clicks: 212,
      meta_leads: 7,
    });
  });

  it("skips rows without a valid ad id or day", () => {
    expect(toAdInsightDbRow({ date_start: "2026-12-16" })).toBeUndefined();
    expect(toAdInsightDbRow({ date_start: "x", ad_id: "1" })).toBeUndefined();
  });

  it("counts pixel leads when Meta reports no aggregate", () => {
    expect(metaLeads([{ action_type: "offsite_conversion.fb_pixel_lead", value: "3" }])).toBe(3);
    expect(metaLeads(undefined)).toBe(0);
  });

  it("builds the date range in Danish time", () => {
    // 23:30 UTC on 16 December is already 17 December in Copenhagen.
    expect(insightsTimeRange(new Date("2026-12-16T23:30:00Z"), 7)).toEqual({
      since: "2026-12-11",
      until: "2026-12-17",
    });
  });
});
