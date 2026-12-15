-- Step counter (2026-12-15): also count when a step is completed, i.e. the
-- user passed it with valid answers ("completed"), next to "view", so the
-- drop-off inside each step is visible, not only between steps. Counts
-- only, as before (src/lib/tracking/funnel.ts). Safe to run more than once.

alter table public.funnel_step_counts
  drop constraint if exists funnel_step_counts_event_check;

alter table public.funnel_step_counts
  add constraint funnel_step_counts_event_check
  check (event in ('start', 'view', 'completed', 'submitted'));

comment on table public.funnel_step_counts is
  'Anonymous daily counts of form starts, step views, completed steps and sent forms per quote form step. No personal data.';
