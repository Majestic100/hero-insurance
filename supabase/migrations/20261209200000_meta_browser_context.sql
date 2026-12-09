-- Partner outcomes (LeadContacted, LeadQuoted, LeadSold) as website events
-- (owner, 2026-12-09: send Meta as much signal as the consent allows).
--
-- Meta only uses a custom event for custom conversions and ad optimization
-- when it is a website event, and a website event sent from the server
-- needs the browser's IP address, user agent and page url. They are taken
-- from the request that saved the lead, and only stored with marketing
-- consent (as fbc and fbp are).
--
-- meta_ip_address   the client IP of that request
-- meta_user_agent   its User-Agent header
-- meta_source_url   the page the form was sent from

alter table public.leads
  add column if not exists meta_ip_address text check (char_length(meta_ip_address) <= 64),
  add column if not exists meta_user_agent text check (char_length(meta_user_agent) <= 500),
  add column if not exists meta_source_url text check (char_length(meta_source_url) <= 500);

comment on column public.leads.meta_ip_address is
  'Client IP at submit time, only with marketing consent; for Meta website events. Cleared by purge_old_leads.';
comment on column public.leads.meta_user_agent is
  'User agent at submit time, only with marketing consent; for Meta website events. Cleared by purge_old_leads.';
comment on column public.leads.meta_source_url is
  'Page the form was sent from, only with marketing consent; for Meta website events. Cleared by purge_old_leads.';

-- Same as 20261110200000_membership.sql, now also clearing the new columns.
create or replace function public.purge_old_leads(
  answers_after interval,
  delete_after interval
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  answers_cutoff timestamptz := now() - answers_after;
  delete_cutoff timestamptz := now() - delete_after;
  purged integer;
  deleted integer;
begin
  -- Guard against a wrong argument deleting fresh leads.
  if answers_after < interval '30 days' or delete_after < answers_after then
    raise exception 'purge_old_leads: retention too short (% / %)', answers_after, delete_after;
  end if;

  with old as (
    select id from public.leads
    where created_at < answers_cutoff and answers_purged_at is null
  ),
  insurances as (
    delete from public.lead_insurances where lead_id in (select id from old)
  ),
  deliveries as (
    delete from public.lead_deliveries where lead_id in (select id from old)
  ),
  outcomes as (
    delete from public.lead_outcomes where lead_id in (select id from old)
  ),
  feedback as (
    delete from public.lead_feedback where lead_id in (select id from old)
  ),
  cleared as (
    update public.leads set
      street_address = null,
      postal_code = null,
      city = null,
      address_id = null,
      birth_year = null,
      rki_status = null,
      membership = null,
      fbc = null,
      fbp = null,
      meta_ip_address = null,
      meta_user_agent = null,
      meta_source_url = null,
      answers_purged_at = now()
    where id in (select id from old)
    returning 1
  )
  select count(*) into purged from cleared;

  with gone as (
    delete from public.leads where created_at < delete_cutoff returning 1
  )
  select count(*) into deleted from gone;

  return jsonb_build_object('answers_purged', purged, 'leads_deleted', deleted);
end;
$$;

revoke all on function public.purge_old_leads(interval, interval) from public, anon, authenticated;
grant execute on function public.purge_old_leads(interval, interval) to service_role;
