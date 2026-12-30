# Delivery (module 8)

Gets every lead to the partners reliably, and their outcomes back to Meta.

## How it works

1. **Routing at submit.** `routing.ts` picks the partners in
   `src/config/partners.ts` that cover the selected insurance types.
   `create_lead` saves the lead and one `lead_deliveries` row per partner in
   the same transaction, and only when the partner consent is granted. The
   recipients are fixed when the user consents.
2. **Sending.** Right after the response (`after()` in `/api/leads`),
   `deliver.ts` claims the lead's deliveries (`claim_lead_deliveries`,
   atomic with `skip locked`) and sends each one the partner's way
   (`delivery` in `src/config/partners.ts`): a signed JSON POST to their
   webhook (`webhook.ts`, `signature.ts`), or a readable e-mail
   (`email.ts`, sent over SMTP by `src/lib/email/send.ts` with TLS
   required). An e-mail accepted by the SMTP server counts as delivered.
3. **Retries.** A failed attempt is retried by the cron job
   (`/api/cron/deliver-leads`, schedule in `vercel.json`) with growing delays
   (`retry.ts`: 1 min up to 24 h, 9 attempts, about two days). Then the
   status becomes `failed`, an alert (ids and error code only) is e-mailed
   to `ALERT_EMAIL`, and a person must look at it (see below).
4. **Outcomes.** Partners report on `POST /api/partners/outcomes`
   (`record-outcomes.ts`). Good outcomes are sent to Meta as custom events
   for the same lead (`outcome-meta.ts`), with tracking consent and within
   Meta's 7 days. Every outcome ends with a `meta_status` saying what
   happened.

5. **Status links (e-mail partners).** The lead e-mail has four buttons:
   Kontaktet, Tilbud givet, Solgt and Dårligt lead (`status-link.ts`).
   Each opens `/partner/status?t=<token>&valg=<choice>`, a confirmation
   page with the choice selected (and an optional reason for Dårligt
   lead); only the form's POST to `/api/partner/status` saves it, so mail
   scanners that open links change nothing. The token is
   `<delivery id>.<HMAC-SHA256 with LEAD_STATUS_SECRET>`: one link per
   delivery, unguessable, no personal data, no login. Saving goes through
   the same `recordOutcomes` as the API (`source: email_link`), so Tilbud
   givet is sent to Meta as `LeadQuoted`, and so on. The partner can
   change the status later; the latest choice is the current status
   (`lead_deliveries.partner_status`, `partner_note`), the history stays in
   `lead_outcomes`. Links stop working when the delivery is purged
   (retention) or the secret changes.
6. **GoHighLevel pipeline.** Every delivered lead gets an opportunity in
   the partner's GHL pipeline (`Leads <partner name>`, or `ghlPipeline` in
   `src/config/partners.ts`), moved to the stage of the current status:
   Ny lead, Kontaktet, Tilbud givet, Solgt (won) or Dårligt lead (lost).
   See `src/lib/integrations/ghl/README.md`.

Logs contain ids, partner ids and error codes only, never personal data.

## Adding a partner

1. The partner consent text (`src/config/forms/consents.ts`) names the
   partner or a clear category. Bump its version.
2. Add the partner to `PARTNERS` in `src/config/partners.ts`.
3. In Vercel, **Production only**:
   - Webhook partners: `PARTNER_<ID>_WEBHOOK_URL` and
     `PARTNER_<ID>_WEBHOOK_SECRET` (32+ random characters, e.g.
     `openssl rand -hex 32`).
   - E-mail partners (`delivery: "email"`): `PARTNER_<ID>_EMAIL`, plus the
     shared SMTP settings below.
   - Both: `PARTNER_<ID>_API_KEY` (32+ characters) if they report outcomes.
   - Shared, once: `LEAD_STATUS_SECRET` (32+ characters) for the status
     buttons in the e-mail.
4. In GoHighLevel: a pipeline named `Leads <name>` (or set `ghlPipeline`)
   with the stages Ny lead, Kontaktet, Tilbud givet, Solgt and Dårligt lead.
   Give the partner the secret and the key over a safe channel.

## E-mail (SMTP)

Set in Vercel (Production; Preview only with a test address): `SMTP_USER`
(the mailbox, e.g. `leads@blivgodtforsikret.dk`) and `SMTP_PASSWORD`.
Optional: `SMTP_HOST` (default `smtp.simply.com`), `SMTP_PORT` (default
587, STARTTLS required; 465 for implicit TLS), `MAIL_FROM` (default
`Bliv Godt Forsikret <SMTP_USER>`) and `ALERT_EMAIL` (where alerts about
failed deliveries go). Without SMTP, e-mail deliveries wait as
`not_configured` and alerts are only logged.

A partner without env vars in an environment gets nothing there: its
deliveries wait (`last_error: not_configured`) and are retried.

## Failed deliveries

```sql
-- What is stuck or given up
select id, partner_id, status, attempts, last_error, created_at
from lead_deliveries where status in ('pending', 'failed') order by created_at;

-- Try a failed one again (the next cron run sends it)
update lead_deliveries set status = 'pending', next_attempt_at = now()
where id = '<id>';
```

## Consent proof

Every lead has one row in `consent_proofs`, saved in the same transaction by
`create_lead` and built by `src/lib/leads/consent-proof.ts`: time, IP
address, browser, page (without query), the short and full text of each
consent with its version, the version the browser says it showed, the
recipients, the partner list and the deployed commit. It is saved whatever
the visitor chose in the cookie banner, is only used to document consent,
and is deleted with the lead. The server cannot update a proof, only delete
it, and the partner has the fingerprint from the day of delivery.

When a consent is disputed, look the proof up by the id in the partner's
e-mail, and check the fingerprint against theirs:

```sql
select jsonb_pretty(record) as proof, sha256,
  sha256 = encode(sha256(convert_to(record::text, 'UTF8')), 'hex') as unchanged
from consent_proofs where id = '<proof id>';
```

## For partners: receiving leads (schema version 1)

We POST one JSON document per lead to your HTTPS endpoint:

```http
POST <your url>
Content-Type: application/json
X-Lead-Delivery-Id: 1b49d448-97d9-442c-9038-98bb20455900
X-Lead-Signature: t=1793633295,v1=5f0c...e9

{
  "schema_version": 1,
  "delivery_id": "1b49d448-97d9-442c-9038-98bb20455900",
  "lead_id": "ec206f36-3db9-4abb-a163-0d4679db4856",
  "submitted_at": "2026-11-02T15:27:14.123+00:00",
  "contact": {
    "first_name": "Test", "last_name": "Testesen",
    "email": "test@example.dk", "phone": "12345678",
    "street_address": "Testvej 1", "postal_code": "2100",
    "city": "København Ø", "birth_year": 1985,
    "rki_status": "no"
  },
  "insurances": [
    { "type": "travel", "form_version": "...",
      "answers": { "tripType": "annual", "area": "europe", "travellers": "me" } }
  ],
  "consent": { "text": "Jeg giver samtykke ...", "version": "2026-11-01.1",
               "given_at": "2026-11-02T15:27:14.123+00:00",
               "page_url": "https://blivgodtforsikret.dk/lp/bil",
               "proof": { "id": "7c0e2b1a-...", "sha256": "9f2c..." } }
}
```

- `consent.proof`: the id and SHA-256 fingerprint of our stored consent
  proof (see "Consent proof"), and `consent.page_url` the page it was given
  on. Both `null` for leads from before 2026-12-30. The IP address and
  browser are in the stored proof and handed over if a consent is disputed.

- `contact.rki_status`: whether the user says they are registered in RKI:
  `no`, `yes` or `unknown` (`null` for leads from before 2026-11-10).
  Added without a new schema version: ignore fields you do not know.
- `contact.membership`: union or association for member discounts (codes
  in `src/config/forms/steps/membership.ts`), or `null`. A trade union is
  only sent when the user gave the separate membership consent.
- `contact.search_reason`: why the user looked for offers, if they
  answered (codes in `src/config/forms/steps/search-reason.ts`, e.g.
  `bought_home`, `moving_in_together`), or `null`. Added 2026-12-08.
- Vehicles looked up by license plate: `answers.registry.<field>.summary`
  has fixed fields (`make`, `model`, `variant`, `model_year`,
  `model_year_source` = `register` | `vin` | `first_registration`,
  `fuel_type`, `engine_power_kw`, `weight_kg`, `vin`, `first_registration`,
  `is_leasing`, `last_inspection`); `.vehicle` has everything the register
  has.
- `insurances` holds only the types you receive. The answers are codes; the
  list of fields and codes per type is in `src/config/forms/steps/`.
- **Check the signature:** HMAC-SHA256 of `<t>.<raw body>` with your
  webhook secret, hex, compared with `v1`. Reject `t` older than 5
  minutes. Reference: `verifyDeliverySignature` in `signature.ts`.
- **Answer 2xx** when you have stored the lead, within 10 seconds,
  optionally with `{ "reference": "<your id>" }`. Anything else is retried.
- **Ignore repeats:** the same lead can arrive more than once (retries).
  Use `X-Lead-Delivery-Id` (or `delivery_id`) to deduplicate.

## For partners: reporting outcomes

```http
POST /api/partners/outcomes
Authorization: Bearer <your API key>
Content-Type: application/json

{ "outcomes": [
  { "lead_id": "ec206f36-...", "status": "contacted" },
  { "lead_id": "ec206f36-...", "status": "quoted", "occurred_at": "2026-11-03T09:00:00+01:00" }
] }
```

- `status`: `contacted`, `quoted`, `sold`, `not_interested`, `unreachable`
  or `invalid`. `occurred_at` is optional (default: when we receive it).
- The latest report for a lead is its current status (it moves the lead
  in our pipeline); earlier ones stay in the history.
- 1 to 100 outcomes per call. Report as soon as a status changes: early
  statuses (contacted, quoted) within a few days are what make our ads
  find better leads.
- The answer has one result per outcome: `accepted`, `duplicate` (already
  reported, safe to retry) or `unknown_lead` (not a lead we sent you).
- Errors: 401 wrong key, 422 invalid body (with `issues`), 500 try again.
