# Tracking

Measuring the funnel and sending leads to Meta, only with the user's
consent. Everything is off until Meta is configured (see `.env.example`).

- `consent.ts`: the consent cookie (`hi_consent`), shared by browser and
  server. One optional category: marketing. Bump `CONSENT_VERSION` when the
  banner text changes.
- `consent-context.tsx`: the consent in React; the banner is
  `src/components/consent-banner.tsx`, reopened from the footer.
- `attribution.ts`: UTM parameters and landing page. In memory for the
  page load. With marketing consent, also `sessionStorage`
  (`hero-insurance:attribution`) for this tab, so a reload keeps them.
  A fresh URL replaces the stored visit. Declining or withdrawing
  marketing consent deletes it. `syncVisitStorage` does the same for the
  click id.
- `meta-ids.ts`: keeps `?fbclid=` in memory and stores it as `_fbc` only
  after consent. With that consent it is also kept in `sessionStorage`
  (`hero-insurance:fbclid`) for this tab. A fresh `fbclid` in the URL
  replaces the stored one.
- `meta-pixel.tsx`: loads the Meta Pixel only with consent and a pixel id;
  PageView on every page.
- `track.ts`: `QuoteStepViewed` per form step and `Lead` after a saved lead.
- `funnel.ts`: the one thing here that runs **without consent**: a
  cookieless step counter. The form sends `start`, `view` per step and
  `submitted` to `POST /api/funnel`, which adds one to a daily count in
  `funnel_step_counts` (per step, event, UTM campaign and landing page).
  No cookie, no storage, no id, no IP or user agent stored; each step is
  counted once per page visit (in memory). The owner reads it in a private
  Claude dashboard (counts only, through their own Supabase connector).
- `lp.ts`: the ad landing pages (`/lp/*`). Step ids in the counter are
  `lp-<slug>-<screen>`, so they never mix with the quote form's:

  | Asked for | Step counter (everyone) | Meta custom event (marketing consent) and Clarity (statistics consent) |
  | --- | --- | --- |
  | lp_start | `start` on `lp-<slug>-start` | `lp_start` |
  | lp_step | `view` and `completed` per screen | `lp_step` |
  | lp_bundle_yes / lp_bundle_no | `completed` on `lp-<slug>-tilvalg-<type>-ja` / `-nej` | `lp_bundle_yes` / `lp_bundle_no` |
  | pristjek_calculated | `completed` on `lp-pristjek-resultat-over` / `-within` / `-under` | `pristjek_calculated` |
  | lead | `submitted` on `lp-<slug>-kontakt` | the normal `Lead` (Pixel and server) |

  `attribution.lp_slug` (e.g. `lp_bil`) follows the lead, also without UTMs.
- `meta-event.ts` + `meta-capi.ts` (server): the same `Lead` event sent by
  the server (Conversions API) after the response, with hashed e-mail,
  phone, first and last name, postal code, city, country and an
  `external_id` (the hashed lead id), plus `_fbc`, `_fbp`, IP and user
  agent. Never the form answers.

**Deduplication:** the browser and the server send `Lead` with the same
`event_id`: the lead's `submission_id`.

**Stored per lead** (`leads`): `tracking_consent`, `fbc`, `fbp`. Module 8
uses them to send partner outcomes (good leads) back to Meta for the same
lead (`src/lib/delivery/outcome-meta.ts`: custom events such as
`LeadQuoted`, with the same hashed match keys and `external_id`). See
"Owner requirement: lead quality back to Meta" in CLAUDE.md.

**Testing with real keys:** set `META_TEST_EVENT_CODE` and watch Events
Manager > Test events, then remove it.

## Google Ads (on for the live site only)

The tag id and lead label are defaults in `next.config.ts` when
`VERCEL_ENV=production`; `NEXT_PUBLIC_GOOGLE_ADS_ID` and `_LEAD_LABEL` in
Vercel win over them, and the id `off` switches it off. Everywhere else it is
off, so tests never send conversions to the real account.

`google-ads.ts` + `google-ads-tag.tsx`: Google's tag, loaded only after
marketing consent, and one conversion per saved lead (`trackLead`, so
`/tilbud` and `/lp/*` alike) with the submission id as `transaction_id` and
the same value as Meta. No contact details, answers or remarketing.
`?gclid=` is kept in memory and written to `_gcl_aw` only after a yes, so a
yes on a later page still counts for the ad. Switching it on moves the
consent cookie to version 3 or 4: everyone is asked again, because Google is
a new recipient. The banner and both policies name Google only while it is on.

## Microsoft Clarity (off until `NEXT_PUBLIC_CLARITY_PROJECT_ID` is set)

`clarity.tsx` loads Clarity (heatmaps, session recordings) only after a yes
to the "statistics" consent category, and tells it `analytics_Storage:
granted`, `ad_Storage: denied`. Withdrawing consent calls
`clarity("consent", false)`, which stops it and erases its cookies.

- The category exists only while the project id is set
  (`STATISTICS_ENABLED` in `consent.ts`). The consent cookie then moves to
  version 2 (`v2.marketing-X.statistics-X`), so everyone is asked again
  when Clarity is switched on or off.
- The form and the receipt carry `data-clarity-mask="true"`. Anything new
  that shows personal data must too. The Clarity project itself must use
  Strict masking as a second layer.
- The cookie and privacy policies show their Clarity sections only while it
  is on. Switching it on needs legal review first (docs/huskeliste.md).
