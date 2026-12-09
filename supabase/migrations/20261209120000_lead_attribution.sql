-- Campaign attribution per lead (2026-12-09, owner's OK): the UTM
-- parameters and the landing page of the visit that ended in the lead, so
-- lead quality from the partners can be measured per funnel and ad, not
-- only in Meta. Kept in memory in the browser, never in a cookie
-- (src/lib/tracking/attribution.ts). Campaign data, not personal on its
-- own, so the retention job leaves it for statistics.
--
-- Also restores the queueing of deliveries in create_lead: the
-- rki_status migration (20261110120000) replaced the function without the
-- lead_deliveries insert from 20261102180000, and the later versions
-- copied that. No lead was lost: production had no leads when this was
-- found. Safe to run more than once.

alter table public.leads
  add column if not exists attribution jsonb
    check (
      attribution is null
      or (jsonb_typeof(attribution) = 'object' and octet_length(attribution::text) <= 2000)
    );

comment on column public.leads.attribution is
  'utm_source, utm_medium, utm_campaign, utm_content, utm_term and landing_page of the visit, optional.';

create index if not exists leads_utm_campaign_idx
  on public.leads ((attribution->>'utm_campaign'))
  where attribution is not null;

create or replace function public.create_lead(payload jsonb)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  submission uuid := (payload->>'submission_id')::uuid;
  new_id uuid;
begin
  if coalesce(jsonb_array_length(payload->'insurances'), 0) = 0 then
    raise exception 'create_lead: at least one insurance is required';
  end if;

  insert into public.leads (
    submission_id, first_name, last_name, email, phone,
    street_address, postal_code, city, birth_year, rki_status, membership,
    search_reason, tracking_consent, fbc, fbp, attribution
  )
  values (
    submission,
    payload->>'first_name',
    payload->>'last_name',
    payload->>'email',
    payload->>'phone',
    payload->>'street_address',
    payload->>'postal_code',
    payload->>'city',
    (payload->>'birth_year')::smallint,
    payload->>'rki_status',
    payload->>'membership',
    payload->>'search_reason',
    coalesce((payload->>'tracking_consent')::boolean, false),
    payload->>'fbc',
    payload->>'fbp',
    case when jsonb_typeof(payload->'attribution') = 'object' then payload->'attribution' end
  )
  on conflict (submission_id) do nothing
  returning id into new_id;

  if new_id is null then
    -- Already saved (retry): return the existing lead, insert nothing more.
    select id into new_id from public.leads where submission_id = submission;
    return new_id;
  end if;

  insert into public.lead_insurances (lead_id, insurance_type, answers, form_version)
  select new_id, item->>'insurance_type', item->'answers', item->>'form_version'
  from jsonb_array_elements(payload->'insurances') as item;

  insert into public.consents (
    lead_id, consent_type, granted, consent_text, consent_version
  )
  select
    new_id,
    item->>'consent_type',
    (item->>'granted')::boolean,
    item->>'consent_text',
    item->>'consent_version'
  from jsonb_array_elements(coalesce(payload->'consents', '[]'::jsonb)) as item;

  -- Deliveries the app routed, only with the partner consent granted.
  insert into public.lead_deliveries (lead_id, partner_id, insurance_types)
  select
    new_id,
    item->>'partner_id',
    array(select jsonb_array_elements_text(item->'insurance_types'))
  from jsonb_array_elements(coalesce(payload->'deliveries', '[]'::jsonb)) as item
  where exists (
    select 1 from public.consents c
    where c.lead_id = new_id
      and c.consent_type = 'partner_contact'
      and c.granted
  );

  return new_id;
end;
$$;

revoke all on function public.create_lead(jsonb) from public, anon, authenticated;
grant execute on function public.create_lead(jsonb) to service_role;
