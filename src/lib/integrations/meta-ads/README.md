# Meta ad spend (lead economics, 2026-12-17)

What the ads cost per ad and day, next to what the leads earn, in our own
database. Replaces the Windsor.ai + Make + Google Sheets setup other
agencies use: Supabase already holds every lead, its deliveries (one per
buyer, up to 3) and the buyers' statuses, so only the spend was missing.

## Flow

1. **Spend.** `/api/cron/ad-spend` (hourly, `vercel.json`) calls
   `syncMetaAdSpend()` (`insights.ts`): Marketing API insights for the ad
   account, `level=ad`, one row per ad and day, the last 7 days (Meta
   revises recent days). Upserted into `meta_ad_insights_daily` through
   `upsert_meta_ad_insights`. Off until both env vars are set.
2. **Lead to ad.** Every Meta ad carries `utm_id={{ad.id}}` in its URL
   parameters. The site keeps it in `leads.attribution.utm_id`
   (`src/lib/tracking/attribution.ts`). Ad set and campaign come from the
   ad id through the insights table, so one parameter is enough.
3. **Price.** `partner_prices`: price per delivered lead per partner from a
   date, and whether a "Dårligt lead" is credited. A delivery earns the
   price valid on the lead's day (`lead_delivery_revenue`).
4. **Reports.** `report_daily` (view) and `report_ads(from, to)`
   (function): spend, Meta's lead count, our leads, deliveries, contacted,
   quoted, sold, bad leads, revenue, cost per lead and margin. Counts and
   money only, never personal data. Revenue is null while a sent delivery
   has no price, so a missing price never reads as 0 kr.

## Env (Production only)

- `META_ADS_ACCESS_TOKEN`: system user token (Business Settings > Users >
  System users), permission `ads_read`, the ad account assigned to the
  system user. Not the Conversions API token.
- `META_AD_ACCOUNT_ID`: digits only, `act_` prefix is stripped.

## Reading the numbers

Read-only SQL through the Supabase connector, e.g.

```sql
select * from report_daily where day >= current_date - 30 order by day desc;
select campaign_name, sum(spend_dkk), sum(leads), sum(revenue_dkk), sum(margin_dkk)
from report_ads('2027-01-01', '2027-01-31') group by 1 order by 2 desc;
```

## Limits

- Retention deletes deliveries after 12 months, so revenue older than that
  disappears; spend stays. Add a monthly snapshot before 2027-12.
- A status a partner changes directly in GoHighLevel does not come back:
  only the e-mail buttons and the outcomes API update `partner_status`.
- Leads from ads without `utm_id` count under ad id null. A reload in the
  same tab keeps the ad id when the visitor has accepted marketing cookies
  (`sessionStorage`). A new tab does not: that storage is per tab.
