-- Documented consent proof on every lead (owner, 2026-12-30; the
-- "TrustedForm model", built on our own data).
--
-- `consents` already holds the exact text, version and time. A row here adds
-- the circumstances of the one request that gave them: IP address, browser,
-- page, what the checkbox showed, and who received the lead. `record` is
-- built by the server (src/lib/leads/consent-proof.ts).
--
-- `sha256` is the fingerprint of `record`, sent to the partner with the
-- lead. If the consent is questioned later, the same fingerprint shows that
-- the record was not changed after the lead was delivered. Check it with:
--   select sha256 = encode(sha256(convert_to(record::text, 'UTF8')), 'hex')
--   from consent_proofs where id = '<proof id>';
--
-- Separate from leads.meta_ip_address, which is only stored with marketing
-- consent, is used for ads and is cleared after 12 months. This one is only
-- used as proof, and is deleted together with the consents (cascade).

create table if not exists public.consent_proofs (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null unique references public.leads (id) on delete cascade,
  created_at timestamptz not null default now(),
  record jsonb not null check (jsonb_typeof(record) = 'object'),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$')
);

comment on table public.consent_proofs is
  'Proof of how the consents of a lead were given (IP, browser, page, text shown). Personal data: only for documenting consent, never for ads. Write once.';

alter table public.consent_proofs enable row level security;
-- Write once: not even the server can change a proof, only delete it.
revoke all on table public.consent_proofs from anon, authenticated, service_role;
grant select, insert, delete on table public.consent_proofs to service_role;

-- Same as 20261209120000_lead_attribution.sql, now also saving the proof in
-- the same transaction as the lead.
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

  insert into public.consent_proofs (lead_id, record, sha256)
  select
    new_id,
    payload->'consent_proof',
    encode(sha256(convert_to((payload->'consent_proof')::text, 'UTF8')), 'hex')
  where jsonb_typeof(payload->'consent_proof') = 'object';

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
