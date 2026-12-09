/**
 * Turns the rows of funnel_step_counts into the report on /intern/tragt:
 * per step in form order, how many visits started there, saw it, and sent
 * the form. No React, no server-only code, so it is unit tested.
 */

export type FunnelRow = {
  step_id: string;
  event: string;
  utm_campaign: string;
  count: number;
};

export type FunnelStepLine = {
  stepId: string;
  title: string;
  starts: number;
  views: number;
  /** Views as a share of all starts, 0 to 1 (undefined without starts). */
  shareOfStarts?: number;
};

export type FunnelReport = {
  starts: number;
  submitted: number;
  /** Submitted as a share of starts, 0 to 1 (undefined without starts). */
  conversion?: number;
  steps: FunnelStepLine[];
  /** Per UTM campaign ('' is visits without a campaign), most starts first. */
  campaigns: { campaign: string; starts: number; submitted: number; conversion?: number }[];
};

const ratio = (part: number, whole: number) => (whole > 0 ? part / whole : undefined);

export function buildFunnelReport(
  rows: readonly FunnelRow[],
  steps: readonly { id: string; title: string }[],
): FunnelReport {
  const sum = (filter: (row: FunnelRow) => boolean) =>
    rows.filter(filter).reduce((total, row) => total + row.count, 0);

  const starts = sum((row) => row.event === "start");
  const submitted = sum((row) => row.event === "submitted");

  const campaignNames = [...new Set(rows.map((row) => row.utm_campaign))];
  const campaigns = campaignNames
    .map((campaign) => {
      const campaignStarts = sum((row) => row.utm_campaign === campaign && row.event === "start");
      const campaignSubmitted = sum((row) => row.utm_campaign === campaign && row.event === "submitted");
      return {
        campaign,
        starts: campaignStarts,
        submitted: campaignSubmitted,
        conversion: ratio(campaignSubmitted, campaignStarts),
      };
    })
    .sort((a, b) => b.starts - a.starts || a.campaign.localeCompare(b.campaign));

  return {
    starts,
    submitted,
    conversion: ratio(submitted, starts),
    steps: steps.map((step) => {
      const views = sum((row) => row.step_id === step.id && row.event === "view");
      return {
        stepId: step.id,
        title: step.title,
        starts: sum((row) => row.step_id === step.id && row.event === "start"),
        views,
        shareOfStarts: ratio(views, starts),
      };
    }),
    campaigns,
  };
}
