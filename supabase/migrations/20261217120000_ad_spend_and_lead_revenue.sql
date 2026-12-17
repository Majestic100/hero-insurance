-- Lead economics (2026-12-17): what the ads cost, what the leads earn, and
-- the margin per day and per ad, in our own database instead of a Google
-- Sheet fed by Windsor.ai and Make.
--
-- 1. meta_ad_insights_daily: spend and Meta's own lead count per ad and
--    day, fetched from the Meta Marketing API by the cron job
--    /api/cron/ad-spend (src/lib/integrations/meta-ads). Campaign data,
--    no personal data.
-- 2. partner_prices: the agreed price per delivered lead, per partner and
--    from a date, so a price change does not rewrite history. Set by the
--    owner (through Claude and the Supabase connector).
-- 3. report_daily (view) and report_ads (function): counts and sums only,
--    never a name, e-mail or phone number. A lead is joined to its ad by
--    leads.attribution->>'utm_id' (the ad id, URL parameter
--    utm_id={{ad.id}} on every Meta ad).
--
-- Revenue counts deliveries that were sent (status 'sent'), at the price
-- valid on the day the lead came in. A delivery the partner marked
-- "Dårligt lead" (partner_status 'invalid') earns nothing when the price
-- row says bad leads are credited.
--
-- Known limit: retention (purge_old_leads) deletes deliveries after 12
-- months, so revenue older than that disappears from the reports. Spend
-- stays. Add a monthly snapshot before the first purge (2027-12).
--
-- RLS on, no policies, all privileges revoked from anon and authenticated,
-- like every table here. Safe to run more than once.

create table if not exists public.meta_ad_insights_daily (
  day date not null,
  ad_id text not null check (ad_id ~ '^\d{1,30}$'),
  adset_id text check (adset_id ~ '^\d{1,30}$'),
  campaign_id text check (campaign_id ~ '^\d{1,30}$'),
  ad_name text check (char_length(ad_name) <= 400),
  adset_name text check (char_length(adset_name) <= 400),
  campaign_name text check (char_length(campaign_name) <= 400),
  -- In the ad account's currency (DKK for Bliv Godt Forsikret).
  spend numeric(12, 2) not null default 0 check (spend >= 0),
  currency text not null default 'DKK' check (currency ~ '^[A-Z]{3}$'),
  impressions integer not null default 0 check (impressions >= 0),
  link_clicks integer not null default 0 check (link_clicks >= 0),
  -- Meta's own count of Lead events attributed to the ad (its attribution
  -- window), next to our own count of leads with this utm_id.
  meta_leads integer not null default 0 check (meta_leads >= 0),
  fetched_at timestamptz not null default now(),
  primary key (day, ad_id)
);

comment on table public.meta_ad_insights_daily is
  'Meta ad spend and results per ad and day (Marketing API insights). No personal data.';

create index if not exists meta_ad_insights_daily_ad_idx
  on public.meta_ad_insights_daily (ad_id);

alter table public.meta_ad_insights_daily enable row level security;
revoke all on table public.meta_ad_insights_daily from anon, authenticated;

create table if not exists public.partner_prices (
  partner_id text not null check (partner_id ~ '^[a-z][a-z0-9_]{1,49}$'),
  valid_from date not null,
  -- Price per delivered lead, excluding VAT.
  price_dkk numeric(10, 2) not null check (price_dkk >= 0),
  -- true: a lead the partner marks "Dårligt lead" is not paid for.
  bad_leads_credited boolean not null default true,
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  primary key (partner_id, valid_from)
);

comment on table public.partner_prices is
  'Agreed price per delivered lead, per partner from a date. No personal data.';

alter table public.partner_prices enable row level security;
revoke all on table public.partner_prices from anon, authenticated;

-- One row per delivery with its price and whether it earns it. Internal
-- building block for the reports below; ids and money only.
create or replace view public.lead_delivery_revenue
with (security_invoker = true) as
select
  d.id as delivery_id,
  d.lead_id,
  d.partner_id,
  (l.created_at at time zone 'Europe/Copenhagen')::date as lead_day,
  nullif(l.attribution ->> 'utm_id', '') as ad_id,
  nullif(l.attribution ->> 'utm_campaign', '') as utm_campaign,
  d.status,
  d.partner_status,
  p.price_dkk,
  case
    when d.status <> 'sent' then 0
    when p.price_dkk is null then null
    when d.partner_status = 'invalid' and p.bad_leads_credited then 0
    else p.price_dkk
  end as revenue_dkk
from public.lead_deliveries d
join public.leads l on l.id = d.lead_id
left join lateral (
  select pp.price_dkk, pp.bad_leads_credited
  from public.partner_prices pp
  where pp.partner_id = d.partner_id
    and pp.valid_from <= (l.created_at at time zone 'Europe/Copenhagen')::date
  order by pp.valid_from desc
  limit 1
) p on true;

revoke all on table public.lead_delivery_revenue from anon, authenticated;

-- Per day (Danish time): spend, leads, deliveries, outcomes and money.
-- revenue_dkk is null on a day with a sent delivery that has no price yet.
create or replace view public.report_daily
with (security_invoker = true) as
with spend as (
  select day, sum(spend) as spend_dkk, sum(meta_leads) as meta_leads,
    sum(link_clicks) as link_clicks
  from public.meta_ad_insights_daily
  group by day
),
leads as (
  select (created_at at time zone 'Europe/Copenhagen')::date as day,
    count(*) as leads,
    count(*) filter (where nullif(attribution ->> 'utm_id', '') is not null) as leads_from_ads
  from public.leads
  group by 1
),
deliveries as (
  select lead_day as day,
    count(*) filter (where status = 'sent') as deliveries_sent,
    count(*) filter (where status = 'failed') as deliveries_failed,
    count(*) filter (where partner_status in ('contacted', 'quoted', 'sold')) as contacted,
    count(*) filter (where partner_status in ('quoted', 'sold')) as quoted,
    count(*) filter (where partner_status = 'sold') as sold,
    count(*) filter (where partner_status = 'invalid') as bad_leads,
    -- sum() skips nulls, so check for a missing price explicitly.
    case when bool_or(status = 'sent' and price_dkk is null) then null
      else coalesce(sum(revenue_dkk), 0) end as revenue_dkk
  from public.lead_delivery_revenue
  group by lead_day
),
days as (
  select day from spend union select day from leads union select day from deliveries
)
select
  days.day,
  coalesce(s.spend_dkk, 0) as spend_dkk,
  coalesce(s.link_clicks, 0) as link_clicks,
  coalesce(s.meta_leads, 0) as meta_leads,
  coalesce(l.leads, 0) as leads,
  coalesce(l.leads_from_ads, 0) as leads_from_ads,
  coalesce(d.deliveries_sent, 0) as deliveries_sent,
  coalesce(d.deliveries_failed, 0) as deliveries_failed,
  coalesce(d.contacted, 0) as contacted,
  coalesce(d.quoted, 0) as quoted,
  coalesce(d.sold, 0) as sold,
  coalesce(d.bad_leads, 0) as bad_leads,
  case when d.day is null then 0 else d.revenue_dkk end as revenue_dkk,
  round(s.spend_dkk / nullif(l.leads, 0), 2) as cost_per_lead_dkk,
  case when d.day is null then 0 else d.revenue_dkk end - coalesce(s.spend_dkk, 0)
    as margin_dkk
from days
left join spend s on s.day = days.day
left join leads l on l.day = days.day
left join deliveries d on d.day = days.day;

revoke all on table public.report_daily from anon, authenticated;

-- Per ad for a period (both days included, Danish time): spend from Meta,
-- our leads with that ad id, deliveries, outcomes and money. One extra row
-- with ad_id null holds the leads without an ad id (organic, other
-- sources, or ads without utm_id). Aggregate to ad set or campaign with
-- group by on the result.
create or replace function public.report_ads(p_from date, p_to date)
returns table (
  ad_id text,
  ad_name text,
  adset_id text,
  adset_name text,
  campaign_id text,
  campaign_name text,
  spend_dkk numeric,
  link_clicks bigint,
  meta_leads bigint,
  leads bigint,
  deliveries_sent bigint,
  quoted bigint,
  sold bigint,
  bad_leads bigint,
  revenue_dkk numeric,
  cost_per_lead_dkk numeric,
  margin_dkk numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  with spend as (
    select i.ad_id,
      sum(i.spend) as spend_dkk,
      sum(i.link_clicks) as link_clicks,
      sum(i.meta_leads) as meta_leads
    from public.meta_ad_insights_daily i
    where i.day between p_from and p_to
    group by i.ad_id
  ),
  names as (
    -- The latest names of each ad (names can change; ids do not).
    select distinct on (i.ad_id) i.ad_id, i.ad_name, i.adset_id, i.adset_name,
      i.campaign_id, i.campaign_name
    from public.meta_ad_insights_daily i
    order by i.ad_id, i.day desc
  ),
  leads as (
    select nullif(l.attribution ->> 'utm_id', '') as ad_id, count(*) as leads
    from public.leads l
    where (l.created_at at time zone 'Europe/Copenhagen')::date between p_from and p_to
    group by 1
  ),
  deliveries as (
    select r.ad_id,
      count(*) filter (where r.status = 'sent') as deliveries_sent,
      count(*) filter (where r.partner_status in ('quoted', 'sold')) as quoted,
      count(*) filter (where r.partner_status = 'sold') as sold,
      count(*) filter (where r.partner_status = 'invalid') as bad_leads,
      case when bool_or(r.status = 'sent' and r.price_dkk is null) then null
        else coalesce(sum(r.revenue_dkk), 0) end as revenue_dkk
    from public.lead_delivery_revenue r
    where r.lead_day between p_from and p_to
    group by r.ad_id
  ),
  ads as (
    select s.ad_id from spend s
    union select l.ad_id from leads l
    union select d.ad_id from deliveries d
  )
  select
    a.ad_id,
    n.ad_name, n.adset_id, n.adset_name, n.campaign_id, n.campaign_name,
    coalesce(s.spend_dkk, 0),
    coalesce(s.link_clicks, 0)::bigint,
    coalesce(s.meta_leads, 0)::bigint,
    coalesce(l.leads, 0),
    coalesce(d.deliveries_sent, 0),
    coalesce(d.quoted, 0),
    coalesce(d.sold, 0),
    coalesce(d.bad_leads, 0),
    case when d.deliveries_sent is null then 0 else d.revenue_dkk end,
    round(s.spend_dkk / nullif(l.leads, 0), 2),
    case when d.deliveries_sent is null then 0 else d.revenue_dkk end - coalesce(s.spend_dkk, 0)
  from ads a
  left join spend s on s.ad_id is not distinct from a.ad_id
  left join names n on n.ad_id = a.ad_id
  left join leads l on l.ad_id is not distinct from a.ad_id
  left join deliveries d on d.ad_id is not distinct from a.ad_id
  order by coalesce(s.spend_dkk, 0) desc, a.ad_id nulls last;
$$;

revoke all on function public.report_ads(date, date) from public, anon, authenticated;
grant execute on function public.report_ads(date, date) to service_role;

-- Upsert of a batch of insight rows from the cron job (JSON array of
-- objects with the column names above). Rows for the same day and ad are
-- replaced: Meta revises recent days.
create or replace function public.upsert_meta_ad_insights(p_rows jsonb)
returns integer
language sql
security invoker
set search_path = ''
as $$
  with input as (
    select * from jsonb_to_recordset(p_rows) as r(
      day date, ad_id text, adset_id text, campaign_id text, ad_name text,
      adset_name text, campaign_name text, spend numeric, currency text,
      impressions integer, link_clicks integer, meta_leads integer
    )
  ),
  upserted as (
    insert into public.meta_ad_insights_daily as t (
      day, ad_id, adset_id, campaign_id, ad_name, adset_name, campaign_name,
      spend, currency, impressions, link_clicks, meta_leads, fetched_at
    )
    select day, ad_id, adset_id, campaign_id, ad_name, adset_name, campaign_name,
      coalesce(spend, 0), coalesce(currency, 'DKK'), coalesce(impressions, 0),
      coalesce(link_clicks, 0), coalesce(meta_leads, 0), now()
    from input
    on conflict (day, ad_id) do update set
      adset_id = excluded.adset_id,
      campaign_id = excluded.campaign_id,
      ad_name = excluded.ad_name,
      adset_name = excluded.adset_name,
      campaign_name = excluded.campaign_name,
      spend = excluded.spend,
      currency = excluded.currency,
      impressions = excluded.impressions,
      link_clicks = excluded.link_clicks,
      meta_leads = excluded.meta_leads,
      fetched_at = now()
    returning 1
  )
  select count(*)::integer from upserted;
$$;

revoke all on function public.upsert_meta_ad_insights(jsonb) from public, anon, authenticated;
grant execute on function public.upsert_meta_ad_insights(jsonb) to service_role;
