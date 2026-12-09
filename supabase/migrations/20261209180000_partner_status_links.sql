-- One-click status links in the partner e-mail (Kontaktet, Tilbud givet,
-- Solgt, Daarligt lead), and moving the matching GoHighLevel opportunity.
--
-- lead_outcomes keeps the history (one row per lead, partner and status,
-- sent to Meta as before). lead_deliveries gets the partner's *current*
-- status, which the partner may change later, and the state of the GHL
-- opportunity sync. Everything here is deleted with the delivery when the
-- request data is purged (purge_old_leads deletes lead_deliveries and
-- lead_outcomes), so the free-text note is not kept longer than the lead.

alter table public.lead_deliveries
  add column if not exists partner_status text check (
    partner_status in ('contacted', 'quoted', 'sold', 'not_interested', 'unreachable', 'invalid')
  ),
  add column if not exists partner_status_at timestamptz,
  -- Optional short reason, e.g. why a lead was bad. Written by the partner.
  add column if not exists partner_note text check (char_length(partner_note) <= 500),
  -- GoHighLevel opportunity: 'pending' (to sync), 'synced' or 'error'
  -- (gave up). null: nothing to sync.
  add column if not exists ghl_status text check (ghl_status in ('pending', 'synced', 'error')),
  add column if not exists ghl_attempts smallint not null default 0 check (ghl_attempts >= 0),
  add column if not exists ghl_opportunity_id text check (char_length(ghl_opportunity_id) <= 100),
  add column if not exists ghl_synced_at timestamptz;

comment on column public.lead_deliveries.partner_status is
  'The partner''s current status for the lead (latest report wins).';

create index if not exists lead_deliveries_ghl_pending_idx
  on public.lead_deliveries (updated_at)
  where ghl_status = 'pending';

alter table public.lead_outcomes
  add column if not exists source text not null default 'api' check (
    source in ('api', 'email_link')
  ),
  add column if not exists note text check (char_length(note) <= 500);
