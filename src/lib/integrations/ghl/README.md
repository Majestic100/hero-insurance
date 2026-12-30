# GoHighLevel (module 9: follow-up)

GoHighLevel (GHL) runs the follow-up after a lead: a few days later it asks
the user by e-mail or SMS whether the insurers contacted them, whether they
got a quote and how satisfied they are; happy users are asked for a
Trustpilot review, and users nobody contacted become a call task.

Our side is two small pieces, both off until their env var is set:

- **Leads to GHL** (`sync.ts`): right after a lead is saved, and again from
  the cron (every 5 minutes) for leads that did not make it (up to 7 days old), we POST
  the contact to the GHL **Inbound Webhook** of the follow-up workflow.
  Env: `GHL_INBOUND_WEBHOOK_URL`. Payload (`payload.ts`):

  The whole lead (owner, 2026-11-10), so whoever calls the customer from
  GHL sees the request: `lead_id`, `submitted_at`, `first_name`,
  `last_name`, `email`, `phone` (E.164), `address`, `postal_code`, `city`,
  `birth_year`, `rki` ("Nej"/"Ja"/"Ved ikke"), `insurance_types` ("Bil,
  Hus"), `insurance_type_codes` ("car,house"), `answers_summary` (readable
  Danish text, one block per insurance, incl. motor register data),
  `answers_json` (all answers as codes), `membership`, `search_reason`
  (readable, e.g. "Vi flytter sammen"), `utm_source`, `utm_medium`,
  `utm_campaign`, `utm_content` (Meta ad name), `utm_term`, `utm_id`
  (Meta ad id, `{{ad.id}}`, digits only), `landing_page`,
  `lp_slug` (the ad landing page, e.g. "lp_bil", or empty),
  `lp_by` (the city in the ad's link, ?by=, or empty; not the customer's address),
  `current_price`, `current_price_period` ("monthly" or "yearly") and
  `pristjek_status` ("over", "within", "under" or empty, from /lp/pristjek),
  `partner_names` (who will contact the customer, e.g. "A, B og C"),
  `partner_count`, `marketing_consent`, `marketing_consent_version`,
  `marketing_consent_at`, `source`.
  The home and the vehicle, each fact in its own field (2026-12-17):
  `property_insurance`, `property_address`, `home_type`, `build_year`,
  `living_area`, `roof_type`, `tenure`, each with a `<name>_source`
  ("Fra BBR", "Rettet af kunden" or "Udfyldt af kunden"; worked out on the
  server in `src/lib/leads/registry-data.ts`), and `vehicle_plate`,
  `vehicle_make`, `vehicle_model`, `vehicle_year`, `vehicle_fuel`,
  `vehicle_source` ("Motorregistret").
  `marketing_consent: true` is the only permission to send marketing
  (e-mail, SMS, calls) from Hero Media; the consent text names the sender
  and the channels (`src/config/forms/consents.ts`).

- **Answers back** (`/api/ghl/feedback`): the workflow posts the answers to
  `https://<domain>/api/ghl/feedback?key=<GHL_FEEDBACK_SECRET>` with a
  JSON body (top level or under `customData`):
  `lead_id` (from the contact), `contacted` and `quoted` ("Ja"/"Nej") and
  `satisfaction` (1-5). Saved in `lead_feedback` (latest answer wins).

- **Partner pipeline** (`opportunity.ts`): every delivered lead gets an
  opportunity in the partner's pipeline (`Leads <partner name>`, or
  `ghlPipeline` in `src/config/partners.ts`), and it moves when the
  partner reports a status (status buttons in the e-mail or the outcomes
  API). Stages, by exact name (`opportunity-stage.ts`):

  | Partner status                          | Stage        | Opportunity |
  | --------------------------------------- | ------------ | ----------- |
  | delivered, nothing reported yet         | Ny lead      | open        |
  | contacted                               | Kontaktet    | open        |
  | quoted                                  | Tilbud givet | open        |
  | sold                                    | Solgt        | won         |
  | invalid, not_interested, unreachable    | Dårligt lead | lost        |

  Our server calls the GHL API directly: `POST /contacts/upsert` (by
  e-mail and phone, so it is the contact the follow-up created) with the
  whole payload above as custom fields, by bare key (`build_year`, not
  `contact.build_year`: GHL silently ignores that form), then
  `POST /opportunities/` for a delivery's first sync and
  `PUT /opportunities/{id}` after that, remembering the opportunity id
  (`lead_deliveries.ghl_opportunity_id`). Each delivery gets its own card,
  also when the same customer asks again; `/opportunities/upsert` would
  reuse and overwrite the contact's existing card. This needs "Allow
  duplicate opportunities" switched on in the sub-account's opportunity
  settings (on since 2026-12-09). Right after a status click, and
  from the cron for the rest (`ghl_status = 'pending'`, 10 attempts, then
  `error`). Env: `GHL_API_TOKEN` (Private Integration token, scopes
  `contacts.write`, `opportunities.readonly`, `opportunities.write`) and
  `GHL_LOCATION_ID`. Without them nothing moves and the rows wait.
  The pipeline "Leads Tryg" with these stages was created in the "Bliv
  Godt Forsikret" sub-account on 2026-12-09.

## Setting it up in GHL (owner)

1. **Custom fields** on the contact (all of them exist in "Bliv Godt
   Forsikret" since 2026-12-17; a field missing in GHL is skipped): `lead_id`, `insurance_types`,
   `birth_year`, `rki` (text), `answers_summary` (large text, shown when
   calling), `search_reason`, `utm_campaign`, `utm_content`, `utm_term`,
   `utm_id` (text, the Meta ad id), `landing_page` (text),
   `marketing_consent` (checkbox or text). Address, postal code
   and city map to GHL's own address fields. `answers_json` is optional.
2. **Survey** in GHL (Sites > Surveys) with three questions: "Er du blevet
   kontaktet af et forsikringsselskab?" (Ja/Nej), "Har du fået et tilbud?"
   (Ja/Nej), "Hvor tilfreds er du?" (1-5), plus a hidden `lead_id` field
   filled from the contact.
3. **Workflow "Opfølgning"**:
   - Trigger: Inbound Webhook. Copy its URL into Vercel as
     `GHL_INBOUND_WEBHOOK_URL` (Production and Preview; Preview only if
     test contacts are fine in GHL).
   - Action: Create/Update Contact, mapping the fields above.
   - Wait 3 days, then send an e-mail (and/or SMS) with the survey link.
4. **Workflow "Opfølgning svar"**:
   - Trigger: Survey Submitted (the survey above).
   - Action: Webhook (POST) to `/api/ghl/feedback?key=...` with custom data
     `lead_id`, `contacted`, `quoted`, `satisfaction`. Generate a secret of
     at least 32 characters for `GHL_FEEDBACK_SECRET` in Vercel.
   - If satisfaction is 4 or 5: send the Trustpilot invitation (profile:
     https://dk.trustpilot.com/review/blivgodtforsikret.dk; review link:
     https://dk.trustpilot.com/evaluate/blivgodtforsikret.dk).
   - If contacted is "Nej": create a task "Ring til kunden".
5. Only contacts with `marketing_consent` true may get marketing. The
   inbound workflow tags them `markedsfoering-ja`, and every nurture
   workflow starts from that tag.

## Service SMS (owner, 2026-12-10)

Right after the form, the "Opfølgning" workflow sends one SMS: we have
your request, and who will contact you (`partner_names`). It is a service
message, so it needs no marketing consent, but it must contain no offers
or links to anything but the request itself. Sent from GHL (not from the
site) because GHL already has the contact, the SMS sender and STOP
handling. Setup prompts in the project files (not in the repo):
`prompts/claude-ghl-service-sms-og-markedsfoering.md` (GHL, for Claude)
and `prompts/grok-vercel-ghl-webhook.md` (Vercel, for Grok).

Known gap: an unsubscribe in GHL (STOP, the e-mail link) is not sent back
to our `consents` table. GHL is the source of truth for who may get
marketing; our table keeps the proof of the original consent.
