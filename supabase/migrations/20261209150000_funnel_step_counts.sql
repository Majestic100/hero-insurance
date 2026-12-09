-- Cookieless step counter for the quote form (2026-12-09): how many
-- visits started the form (start, on the step they entered), how many times
-- each step was shown (view), and how many forms were sent (submitted), per
-- day, so drop-off
-- per step is visible for every visitor, also those who reject cookies.
--
-- Aggregate counts only: no lead id, no IP, no user agent, no session or
-- device id. The browser stores and reads nothing for this (no cookie, no
-- storage); see src/lib/tracking/funnel.ts. The campaign and landing page
-- come from the UTM parameters of the visit, like leads.attribution, and
-- are campaign data, not personal data. Safe to run more than once.

create table if not exists public.funnel_step_counts (
  day date not null,
  step_id text not null check (char_length(step_id) between 1 and 60),
  event text not null check (event in ('start', 'view', 'submitted')),
  -- '' when the visit had no UTM campaign or landing page, so the primary
  -- key (which cannot hold nulls) still groups those visits together.
  utm_campaign text not null default '' check (char_length(utm_campaign) <= 100),
  landing_page text not null default '' check (char_length(landing_page) <= 100),
  count integer not null default 0 check (count >= 0),
  primary key (day, step_id, event, utm_campaign, landing_page)
);

comment on table public.funnel_step_counts is
  'Anonymous daily counts of form starts, step views and sent forms per quote form step. No personal data.';

alter table public.funnel_step_counts enable row level security;
revoke all on table public.funnel_step_counts from anon, authenticated;

-- One atomic increment per event. Called by POST /api/funnel with the
-- secret key; the day is Danish time.
create or replace function public.count_funnel_step(
  p_step_id text,
  p_event text,
  p_utm_campaign text default '',
  p_landing_page text default ''
)
returns void
language sql
set search_path = ''
as $$
  insert into public.funnel_step_counts as c
    (day, step_id, event, utm_campaign, landing_page, count)
  values (
    (now() at time zone 'Europe/Copenhagen')::date,
    p_step_id,
    p_event,
    coalesce(p_utm_campaign, ''),
    coalesce(p_landing_page, ''),
    1
  )
  on conflict (day, step_id, event, utm_campaign, landing_page)
  do update set count = c.count + 1;
$$;

revoke all on function public.count_funnel_step(text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.count_funnel_step(text, text, text, text) to service_role;
