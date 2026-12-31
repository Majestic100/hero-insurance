# CLAUDE.md

@AGENTS.md

## Purpose

A Danish insurance comparison website. Users choose which insurances they
want quotes on (13 types, listed in `src/config/forms/insurance-types.ts`:
car, home contents, house, accident, health (its own type since
2026-12-15, id `health`; `accident_health` keeps its id), travel, holiday home,
MC/ATV/moped, boat, caravan, pet, life, change of ownership), fill out a
multi-step form, and the lead is saved and passed on to insurance partners
(insurers and insurance intermediaries, i.e. brokers and agents registered
with Finanstilsynet, owner 2026-11-18).
Only insurance: no pension, salary insurance or unemployment funds.

The product is the lead: complete, valid, consented data delivered reliably.
Every module should be judged by whether it improves lead quality,
conversion or compliance.

## Stack

- **Next.js 16** (App Router, Turbopack) with **TypeScript** in strict mode
- **Tailwind CSS v4** and **shadcn/ui** (Radix base, `new-york` style)
- **react-hook-form** and **zod** (v4) for forms and validation
- **Supabase** (Postgres, EU region) as the database, accessed server-side only
- **Vercel** for hosting (functions pinned to `fra1` in `vercel.json`), **GitHub** for code
- Node 22 (`.nvmrc`, `engines` in `package.json`)

## Commands

```bash
npm run dev        # dev server on http://localhost:3000
npm run build      # production build
npm run lint       # ESLint
npm run typecheck  # generate route types + tsc --noEmit
npm run test       # unit tests (Vitest): schema generator and form logic
npm run test:e2e   # end-to-end tests (Playwright) of the quote flow, mobile + desktop
npm run db:push       # apply pending migrations to the DEV Supabase project
npm run db:push:prod  # apply pending migrations to PRODUCTION (after dev)
npm run db:types      # regenerate src/lib/db/types.ts from the dev database
```

Run `lint`, `typecheck`, `test` and `build` before every commit, and
`test:e2e` when the form changes. GitHub Actions (`.github/workflows/ci.yml`)
runs all of them on every pull request and on `main`. The e2e tests mock
`POST /api/leads`, so they need no secrets and never write to a database.

`GET /api/health` reports whether Supabase is configured and reachable
(`supabase`: `ok`, `not_configured` or `error`) and whether the migrations
are applied (`database`: `ok`, `missing_schema`, `error` or `skipped`).

## Folder structure

```
src/
  instrumentation-client.ts   Vercel BotID: routes protected against bots
  app/                        routes (App Router)
    page.tsx                  homepage
    not-found.tsx, error.tsx  404 and error pages
    robots.ts, sitemap.ts     search engines: only Production on the brand domain is indexed
    opengraph-image.tsx       share image for Facebook, Messenger, LinkedIn
    tilbud/page.tsx           the quote form (/tilbud?trin=<step id>)
    tilbud/quote-form.tsx     wizard + sending the lead to /api/leads
    tilbud/tak/               thank-you page after a successful submit
    privatlivspolitik/, samtykke/, cookiepolitik/, betingelser/
                              legal pages (written 2026-11-10, legal review)
    om-os/, kontakt/, partnere/, bliv-partner/
                              about (its #redaktionelle-principper is a promise
                              about how guides are made; every byline links to
                              it), contact, partner list (from
                              config/partners.ts), page for new partners
    bilforsikring/, indboforsikring/, ... (one per insurance type, 13)
                              landing pages per type (config/landing-pages.ts)
                              bilforsikring also serves Meta ads: license plate check
                              first, then the form with the plate filled in (/bil
                              redirects here)
    lejlighedsforsikring/, elbilforsikring/
                              search pages without their own insurance type (same config)
    llms.txt/                 summary for AI assistants, built from the config
    forsikringen-er-steget/, guide/
                              funnel pages by awareness stage (config/guides.ts);
                              /guide is the overview of every guide and
                              insurance page, built from the same list as the
                              footer, sitemap and llms.txt;
                              every guide except guide/hvornaar-skifte-forsikring
                              is built from config/guide-articles.ts (also
                              forsikringen-er-steget); guide/forsikringstjek holds
                              the checklist (rules in config/insurance-check.ts),
                              hvornaar-skifte-forsikring the cancellation date
                              calculator (dates in lib/guides/)
    forsikring-ved-boligkoeb/, forsikring-til-ny-bil/, forsikring-ved-sammenflytning/
                              life-event pages (config/life-events.ts); every
                              occasion is in guide/hvornaar-skifte-forsikring
    artikel/                  listicles for paid traffic, noindex (config/listicles.tsx)
    lp/[slug]                 ad landing pages, noindex. A new one is one entry in
                              config/lp-pages.ts, no new route: plate
                              or address first, then one question per screen from
                              the form config, extra insurances with yes/no, own
                              draft. lp/saml starts by picking bil, hus and indbo.
                              ?by=Aarhus puts the city in the headline (lib/lp/city.ts).
                              lp/prisstigning and lp/pristjek (price check) pick a
                              flow and reuse its questions. lp/pristjek is a 404 on
                              Vercel until config/pristjek-ranges.ts has documented
                              ranges (never guess them).
                              Screens in lib/lp/screens.ts, UI in
                              components/lp/. The quote form is separate
    lp/guide/[slug]           advertorials for cold Meta traffic, noindex, marked
                              "Annonce" (config/lp-guides.ts): a short text with the
                              start field twice, which opens the same flow
    partner/status/           partner confirms a status from the e-mail buttons
                              (?t=<signed token>), noindex
    api/                      server endpoints (route handlers)
      health/route.ts         Supabase health check
      leads/route.ts          POST: validates and saves a lead, then delivers it
      leads/search-reason/    POST: the optional "why" from the thank-you page,
                              added to the same lead (by submission id)
      partners/outcomes/      POST: partners report outcomes (API key)
      partner/status/         POST: status from the e-mail confirmation page (token)
      cron/deliver-leads/     GET: Vercel Cron: retries deliveries and GHL sync,
                              outcomes to Meta, retention (CRON_SECRET)
      cron/ad-spend/          GET: Vercel Cron (hourly): Meta ad spend per ad and
                              day into meta_ad_insights_daily (CRON_SECRET)
      ghl/feedback/           POST: survey answers from GoHighLevel (?key=)
      funnel/                 POST: cookieless step counter of the quote form
      postnummer/, adresser/, bbr/, nummerplade/
                              GET: register lookups for the form (BotID)
  components/
    ui/                       shadcn/ui components (generated by the shadcn CLI)
    form/                     generic form components, rendered from config
    marketing/                sections shared by the marketing and legal pages
    site-header.tsx           header shown on every page
    site-footer.tsx           footer with links to all pages
    consent-banner.tsx        cookie consent banner (Meta only after "Accepter"),
                              in the server HTML; consent-boot.tsx hides it before
                              paint when a choice exists and keeps an early tap
    quote-link.tsx            link to /tilbud (see Conventions)
  config/
    forms/                    form configuration: fields per insurance type, as data
    partners.ts               partners and which insurance types each gets
    site.ts                   brand, company details, savings claim
    car-make-logos.ts         car makes with a logo (public/images/car-makes)
    landing-pages.ts          content of the landing pages per type
    guides.ts                 every guide and life-event page by category (overview,
                              footer, sitemap, llms.txt), and the KFST source
    life-events.ts            content of the life-event pages, with sources
    guide-articles.ts         content of the guides built from sections
    company-pages.ts          facts about two named insurers ("Tryg eller Alka"),
                              without any link to the form (lib/quote-free-pages.ts)
    terms-comparison.ts       what the terms of Tryg, If and GF say, point by
                              point (/guide/forsikringsbetingelser), with page
                              numbers. No form or link to it. Recheck quarterly
    insurance-check.ts        questions and rules of the checklist
    article.ts                blocks for long pages (text, table, list, steps, CTA),
                              shared by the three configs above
    pristjek-ranges.ts        guiding price ranges of lp/pristjek (placeholders)
    retention.ts              how long leads are kept (privacy policy, cron)
  lib/
    db/                       Supabase server client, queries, generated DB types
    env/server.ts             zod-validated server env vars (server-only)
    form/                     step sequence, draft and autofill (no React)
    leads/                    server-side submit: validate, map, create_lead RPC
    email/                    SMTP sender (server-only), used by delivery
    delivery/                 leads to partners (outbox, webhook or e-mail, retries) and
                              partner outcomes to Meta (see its README)
    schemas/                  zod schemas generated from the form config
    integrations/
      datafordeler/           Datafordeler GraphQL client (DAR, BBR)
      address/                address search and postal code to city (DAR)
      bbr/                    BBR facts about the home on an address
      license-plate/          vehicle data for a plate (MotorAPI, for now)
      ghl/                    GoHighLevel: leads to the follow-up workflow,
                              survey answers back (see its README)
      meta-ads/               Meta Marketing API: ad spend for the lead economics
                              reports (report_daily, report_ads; see its README)
    tracking/                 consent, Meta Pixel and Conversions API (see README)
    utils.ts                  cn() helper for shadcn
supabase/
  config.toml                 Supabase CLI config
  migrations/                 SQL migrations (see its README for the rules)
docs/
  huskeliste.md               owner's checklist: open questions for partners,
                              legal and the owner, plus decisions made
  research/                   competitor research (e.g. Findforsikring's
                              questions per insurance type)
```

Folders that a later module fills contain a `README.md` describing what
belongs there.

## Workflow

- **Plan first.** At the start of each module, show the plan (files,
  decisions, open questions) and wait for the owner's approval before
  writing any code.
- **Branch and PR.** Work on a feature branch and open a pull request into
  `main`. `main` is the production branch: Vercel deploys it automatically.
- **Merge without asking (owner, 2026-11-10).** When a piece of work is
  done, open the PR and merge it yourself (squash) once the GitHub checks
  are green and the change is verified locally. Do not ask first. Exceptions that still need the owner's OK in the
  conversation: production database migrations or writes, and anything
  the checklist marks as a launch blocker being switched on (e.g. the
  brand domain). After a squash merge, bring the work branch up to date
  with `git merge origin/main` (no force push).
- **Finish properly.** A module is done when `lint`, `typecheck` and `build`
  pass, the result is verified in the running app, the module status below
  is updated, and the PR is merged.
- **No test address: visible changes go straight to the main domain
  (owner, 2026-12-09).** Do not push to the `preview` branch, and do not
  point the owner to `test.blivgodtforsikret.dk`; it is no longer used.
  The owner sees a change on `https://blivgodtforsikret.dk` once it is
  merged and deployed. Because every merge goes live, verify visible
  changes locally before merging (`next start` and Playwright from 320 to
  1920px, the overlap check, e2e when the form changes). Features that
  need someone's sign-off first (legal texts, new tracking) are built
  switched off behind an env var. No screenshots (owner, 2026-11-10).
- **Vercel only builds `main`.** `vercel.json` disables deployments for
  `claude/**` branches (owner, 2026-11-10), because each deployment costs
  build time. GitHub Actions still runs every check on pull requests.
- **End with a summary:** what was built, and what the owner must do
  themselves (keys, dashboards, manual steps).
- **Keep `docs/huskeliste.md` current.** Whenever something needs the
  owner, the partners or legal review (wording, option lists, legal
  questions, accounts), add it there instead of blocking on it, and move
  settled questions to "Besluttet". It is the one list the owner works
  from, so it is written in Danish (the only Danish doc).
- **Current mode (owner, 2026-11-01, confirmed 2026-11-10): build the
  foundation first.** Build the backend and the website until they run;
  the practical things (company details, payments, legal review, keys,
  domain, partners) go in the checklist and are done at the end. Keep
  building module after module without waiting for plan approval, using
  sensible defaults and logging open questions in the checklist. Design,
  layout and copy are reviewed later. Still ask before production
  migrations (merges: see "Merge without asking").

## Working with the owner

- Be critical. Push back on bad ideas and point out risks and trade-offs
  instead of agreeing by default. Give a recommendation, not a menu.
- Don't use em-dashes in replies or docs.
- **Claims and numbers are documented (owner, 2026-12-15).** The owner
  has documentation for the marketing claims and figures they give (savings,
  "2 ud af 3", how many use the service). Use them as given; do not push
  back on them or ask for proof again. Still keep rule 7.
- Reply in the language the owner writes in (Danish or English). Code,
  comments and docs stay in English.

## Infrastructure status

- **GitHub:** `Majestic100/hero-insurance`, default branch `main`.
- **Supabase:** organization "Majestic100's Org" on the **Pro** plan
  (2026-11-10: daily backups, no pausing). It also holds `hm-internal`
  (`kinoqyuctdlimxaorbeu`), which is not part of this site: never touch it.
  Our two projects, in Central EU (Frankfurt, `eu-central-1`),
  both on the new key format (`sb_secret_...`) and managed with the
  Supabase CLI:
  - **Production** `obxdwfiwvaaqvcgetiwm` ("Hero Insurance"): used only by
    Vercel Production.
  - **Dev** `dshqzvqmncmpukiboeot` ("Hero Insurance Dev"): used by local
    development (`.env.local`) and Vercel Preview. Test leads go here.
  - Tables `leads`, `lead_insurances` and `consents` (module 1) and
    `lead_deliveries` and `lead_outcomes` (module 8) exist in both. Apply
    new migrations to dev first, then to production.
  - **Supabase connector** (claude.ai, added 2026-11-10): cloud sessions
    can query and migrate both projects with the `mcp__Supabase__*`
    tools; no CLI or direct Postgres from the cloud container (only
    HTTPS). Rules (owner): on **dev**, run migrations (`apply_migration`)
    and test queries freely, rolling back or deleting test data; on
    **production**, read-only checks only (structure and counts, never
    personal data such as names, e-mails or phone numbers), and any write
    or migration needs the owner's explicit OK in the conversation, after
    dev. The owner chose full access over a read-only connector
    (2026-11-10); the safety net is daily backups (Supabase Pro, before
    launch).
  - `leads.rki_status` (migration `20261110120000_add_rki_status.sql`)
    was applied by the owner in the SQL editor on dev and production
    (2026-11-10), and verified through the connector (a test lead on dev
    stored `rki_status`, rolled back). The migration is idempotent, so a later `db push` that
    records it in the migration history does not fail.
  - Retention (`20261110150000_lead_retention.sql`: `leads.answers_purged_at`
    and `purge_old_leads`) is applied on dev (tested) and on production
    (owner's OK, 2026-11-10, through the connector; only `service_role`
    may run it). The cron calls it on every run; on an error it logs
    `retention_failed` and goes on.
  - `leads.search_reason` (`20261208120000_search_reason.sql`, optional
    "Hvad fik dig til at søge tilbud i dag?") is applied on dev and
    production (owner's OK, 2026-12-08, through the connector).
  - `leads.attribution` (`20261209120000_lead_attribution.sql`: UTM
    parameters and landing page, from `src/lib/tracking/attribution.ts`)
    also restores the `lead_deliveries` insert in `create_lead`, which the
    rki_status migration had dropped (no leads were affected). Applied on
    dev (tested, rolled back) and production (owner's OK, 2026-12-09).
- **Vercel:** Pro plan (2026-11-18). Project connected to the repo, functions in `fra1`. Builds
  `main` (Production) only; the `preview` branch and its test address are
  no longer used (owner, 2026-12-09). Preview env vars still exist.
  `SUPABASE_URL` and `SUPABASE_SECRET_KEY` are set separately for
  Production (production project) and Preview (dev project). The Supabase
  Vercel integration is deliberately not installed (it uses different
  variable names).
- **Meta:** dataset/Pixel `2223771328169512`. `NEXT_PUBLIC_META_PIXEL_ID` and
  `META_CAPI_ACCESS_TOKEN` are set for Production and Preview;
  `META_TEST_EVENT_CODE` only for Preview, so Preview sends test events
  (Events Manager > Test events) and never pollutes live data. Server Lead
  verified end to end on 2026-11-02.
- **Google Ads** (2026-12-30): on for the live site only, tag
  `AW-18666435257`; id and label are defaults in `next.config.ts`, and
  `NEXT_PUBLIC_GOOGLE_ADS_ID=off` in Vercel switches it off (see
  `src/lib/tracking/README.md`).
- **Datafordeler** (registers, module 6): one API key per environment,
  `DATAFORDELER_API_KEY`, set in Vercel for Production and Preview and in
  `.env.local`. GraphQL at `https://graphql.datafordeler.dk/{DAR|BBR}/v2`
  (v1 is gone, introspection is off). DAWA (`api.dataforsyningen.dk`) is
  closed (410 Gone): do not use it.
- **MotorAPI** (license plates, module 6): `MOTORAPI_API_KEY`, server only.
  `GET https://v1.motorapi.dk/vehicles/<plate>` with header `X-AUTH-TOKEN`.
  A stopgap: MotorAPI sees the plates we look up, so the owner wants our own
  copy of the motor register (DMR) later (see the checklist).
- **Partners and cron** (module 8): per partner `PARTNER_<ID>_WEBHOOK_URL`,
  `_WEBHOOK_SECRET` and `_API_KEY`, set for Production only, so Preview
  never sends to a partner. `CRON_SECRET` (Production only, set
  2026-11-03) protects the cron endpoint. The
  cron runs every 5 minutes (Vercel Pro since 2026-11-18).
- **Step counter** (2026-12-09): `funnel_step_counts` and
  `count_funnel_step` (`20261209150000_funnel_step_counts.sql`), applied on
  dev (tested, rolled back) and production (owner's OK, 2026-12-09). The
  report is not on the site (the `/intern/tragt` page and `STATS_KEY` were
  removed 2026-12-11): the owner reads it in a private Claude dashboard,
  "Bliv Godt Forsikret – tal", which runs read-only, counts-only SQL through
  the owner's own Supabase connector. The event `completed` (a step passed
  with valid answers, 2026-12-15) needs
  `20261215120000_funnel_completed_event.sql`: applied on dev (tested,
  rolled back) and production (owner's OK, 2026-12-15).
- **Health as its own type** (2026-12-15): migration
  `20261215150000_health_insurance_type.sql` adds `health` to
  `lead_insurances_insurance_type_check`. Applied on dev and production
  (owner's OK, 2026-12-15) before the code was merged.
- **Partner status links and GHL pipeline** (2026-12-09): migration
  `20261209180000_partner_status_links.sql` (current partner status and GHL
  sync state on `lead_deliveries`, `source`/`note` on `lead_outcomes`) is
  applied on dev (tested, rolled back) and production (owner's OK,
  2026-12-09). Env `LEAD_STATUS_SECRET`, `GHL_API_TOKEN`, `GHL_LOCATION_ID`
  (`uMqqzJwUq21AUMFdWR6D`, sub-account "Bliv Godt Forsikret") are set
  on Production; verified end to end 2026-12-09 (lead e-mailed, status
  click saved, Meta LeadQuoted sent, GHL opportunity moved). Pipeline "Leads Tryg" (stages Ny lead, Kontaktet, Tilbud givet,
  Solgt, Dårligt lead) created in GHL through the GHL connector.
- **Meta signals** (2026-12-09, owner: send Meta as much as the consent
  allows): migration `20261209200000_meta_browser_context.sql`
  (`leads.meta_ip_address`, `meta_user_agent`, `meta_source_url`, only with
  marketing consent, cleared by `purge_old_leads`) applied on dev (tested,
  rolled back) and production (owner's OK, 2026-12-09); partner outcomes are
  now website events. PageView and QuoteStepViewed also go through
  `/api/meta-event` with the pixel's event id; the Lead carries this visit's
  fbclid when `_fbc` is missing; every Lead-stage event carries the lead's
  value in DKK (`src/config/meta-values.ts`, kept low on purpose).
- **Lead economics** (2026-12-17): migration
  `20261217120000_ad_spend_and_lead_revenue.sql` (`meta_ad_insights_daily`,
  `partner_prices`, views `lead_delivery_revenue` and `report_daily`,
  functions `report_ads` and `upsert_meta_ad_insights`) is applied on dev
  (tested, rolled back) and production (owner's OK, 2026-12-17).
  Env `META_ADS_ACCESS_TOKEN` (system user, `ads_read`) and
  `META_AD_ACCOUNT_ID` (`1302425435313698`, "Bliv Godt Forsikret I Ad
  account", business Hero Media) not set yet. Ads need
  `utm_id={{ad.id}}`. Supabase is the system of record; GHL is the
  follow-up tool; no Windsor.ai, Make or PII Google Sheet (owner's
  decision pending confirmation, see the checklist).
- **Consent proof** (2026-12-30): migration
  `20261230190000_consent_proofs.sql` (`consent_proofs`, one write-once row
  per lead with time, IP, browser, page, text shown and recipients;
  `create_lead` saves it) is applied on dev (tested, rolled back) and
  production (owner's OK, 2026-12-30). See
  `src/lib/delivery/README.md` (Consent proof).
- **E-mail (SMTP)**: `SMTP_USER`, `SMTP_PASSWORD` (Simply.com), optional
  `SMTP_HOST`, `SMTP_PORT`, `MAIL_FROM`, `ALERT_EMAIL`; per e-mail partner
  `PARTNER_<ID>_EMAIL`. Not set yet. Used for partners with
  `delivery: "email"` and for alerts when a delivery gives up.
- **GoHighLevel** (module 9): `GHL_INBOUND_WEBHOOK_URL` and
  `GHL_FEEDBACK_SECRET`, not set yet. Migrations
  `20261110170000_lead_feedback_ghl.sql` and `20261110200000_membership.sql`
  are applied on dev (tested) and production (owner's OK, 2026-11-10).
- **Production URL:** `https://hero-insurance-rho.vercel.app` is public; the
  team URLs (`*-sinan-heromediadks-projects.vercel.app`) are behind Vercel
  Authentication. The brand is **Bliv Godt Forsikret** (2026-11-18, replaces
  Nemforsikringstilbud) on `blivgodtforsikret.dk` (bought), connected to
  Production as the main domain on 2026-12-09 (www redirects to it; robots
  allow, sitemap and canonicals on the domain, verified live). The
  `hero-insurance-rho.vercel.app` address, `www` and `http` redirect (308)
  to it (verified 2026-12-09). The former test address
  `test.blivgodtforsikret.dk` (a CNAME at Simply.com, bound to the
  `preview` branch) is no longer used (owner, 2026-12-09).
  The domain has a wildcard `*` record at Simply, so an unconfigured
  subdomain shows Simply's 404 page. Contact e-mail
  `kontakt@blivgodtforsikret.dk` (Simply.com, 2026-11-18); profiles on
  Facebook, Instagram and Trustpilot (`SITE.profiles`). BotID Deep
  Analysis is on (2026-11-18). The Vercel CLI is logged in locally and the folder is linked
  (`.vercel/`, gitignored).
- `/api/health` returned `"supabase":"ok"` locally and on Vercel at the end
  of module 0.

## Modules

We build one module at a time. Do not start work belonging to a later module.

| #  | Module                        | Status |
| -- | ----------------------------- | ------ |
| 0  | Setup                         | done   |
| 1  | Database                      | done   |
| 2  | Frontend skeleton             | done   |
| 3  | Steps per insurance type      | done   |
| 4  | Contact and consent           | done   |
| 5  | Submission                    | done   |
| 6  | Registers and APIs            | done (postal code, address, BBR; plates via MotorAPI until our own DMR copy) |
| 7  | Tracking                      | done (Meta Pixel + Conversions API live) |
| 8  | Delivery                      | foundation done (outbox, webhook, retries, outcomes to Meta, status buttons in the e-mail); first partner BA Agentur, CVR 44711230, intermediary for Tryg (e-mail, all types, 2026-12-09), waits for `PARTNER_TRYG_EMAIL` and SMTP |
| 9  | Survey                        | foundation done (leads to GoHighLevel, answers back to `lead_feedback`); GHL workflows and keys to set up |
| 10 | Testing and launch            | in progress (404 and error pages, robots, sitemap, share image, launch-day checklist in docs/huskeliste.md; axe WCAG 2.1 AA and 375px overflow audit clean on 2026-11-18; responsive pass 320 to 1920px on 2026-11-30) |

Update the status column when a module is finished.

### Owner requirement: lead quality back to Meta (modules 7 and 8)

Ads run on Meta, and Meta must optimize for leads that turn out *good*,
not just for any lead. So:

- **Module 7** sends a `Lead` event to Meta both from the browser (Pixel)
  and from the server (Conversions API), deduplicated with a shared
  `event_id`, and only with the user's marketing/tracking consent. Store
  per lead what is needed to match it later: the `event_id`, the click id
  (`fbclid` / `_fbc`), the browser id (`_fbp`) and the consent state.
- **Module 8** gets each lead's outcome back from the partners (e.g.
  contacted, quoted, sold) and sends the good ones to Meta as a
  server-side conversion event for the same lead, so campaigns can be
  optimized for lead quality.

Design data and APIs so this feedback loop is possible; do not drop the
identifiers it needs.

## Rules

1. **One module at a time.** Only build what the current module asks for.
   If something from a later module seems necessary, stop and ask.
2. **The form is driven by configuration.** Fields per insurance type are
   data in `src/config/forms`, not hardcoded JSX. Adding or changing a field
   should mean editing config, not components.
3. **One zod schema, used in frontend and backend.** Schemas are *generated*
   from the form config by a single function in `src/lib/schemas`. The client
   form (via `@hookform/resolvers/zod`) and the server endpoint that receives
   the lead import the same schema. Never hand-write a second copy, and never
   trust client-side validation alone: the server always re-validates.
4. **API keys only on the server.**
   - Secrets are read only through `src/lib/env/server.ts`, which imports
     `server-only`. Importing it from client code fails the build. Keep it
     that way: any new module that reads secrets must also import
     `server-only`.
   - Never prefix a secret with `NEXT_PUBLIC_`. Anything with that prefix is
     shipped to the browser.
   - There is no browser Supabase client. All reads and writes go through our
     own server endpoints, using `getSupabaseServerClient()`. The publishable
     (anon) key is the only key allowed in frontend code, and only if a browser
     client is deliberately introduced together with strict RLS policies.
   - Enable RLS on every table with no policies for `anon`/`authenticated`,
     and revoke all their privileges, so the publishable key can read or
     write nothing.
   - External integrations (address, BBR, license plate) are called from the
     server, never directly from the browser.
5. **Mobile first.** Design and test at ~375px width first, then scale up
   with `sm:`/`md:` breakpoints. Tap targets at least 44px tall.
6. **Danish for users, English for code.** All user-facing text (labels,
   errors, buttons, emails, metadata) is in Danish. Code, identifiers,
   comments, commit messages and docs are in English.

7. **Stay a lead service, not an insurance distributor.** The model fits
   the exclusion in lov om forsikringsformidling § 1, stk. 3, nr. 3 (mere
   provision of data on potential policyholders to insurers or insurance
   intermediaries), so it needs
   no licence from Finanstilsynet, only as long as we: give no advice or
   "you should" suggestions, show no prices, rankings or product
   comparisons, never call ourselves a comparison service
   ("sammenligningstjeneste"), do not collect or present quotes, do not
   help fill in insurers' applications, and are paid per lead, not per
   sale. General information about insurance types is fine. Keep pension
   and savings products out, and never ask about health or family
   history, or any other special category under GDPR art. 9, even if a
   competitor does. Pages about named insurers (owner, 2026-12-30) hold sourced
   facts only: no prices, rates, ratings or winner, and no form or link to it
   anywhere on the page (`src/config/company-pages.ts`). The one exception to
   art. 9, decided by the owner (2026-11-10): trade union membership for member discounts, only with the separate
   explicit consent `consentMembership`. Stop and ask the owner before building anything that crosses
   this line. Background: `docs/huskeliste.md` (Finanstilsynet).

## Conventions and gotchas

- **Next.js 16 differs from older versions.** Read the bundled docs in
  `node_modules/next/dist/docs/` before using an API you are unsure of.
- **Cache Components is enabled** (`next.config.ts`). A `GET` route handler
  or page that reads no runtime data is prerendered at build time. Call
  `await connection()` (from `next/server`) in handlers that must run per
  request, as `/api/health` does.
- **Links to the quote form use `QuoteLink`**
  (`src/components/quote-link.tsx`), not `Link`. It loads the form's code
  when the visitor points at, taps or focuses the link, so content pages do
  not download about 80 KB they may never use. Fonts used on one page only
  are not preloaded (Geist Mono).
- **Colours (owner's colour brief, 2026-12-09).** Colours come from the
  colour roles in `:root` (`src/app/globals.css`). Blue (`--brand`/`--cta`,
  #005691) only for what can be clicked; `--primary` (#004A7C) only as a
  surface, as button hover (`--cta-hover`) and in the logo (2026-12-31). Text that cannot be clicked is
  `--foreground` or `--muted-foreground`. Clickable fields and cards have a
  `--border-control` border (at least 3:1). Red, green and yellow
  (`--destructive`, `--success`, `--warning`, with `-soft` backgrounds) only
  for status, and never colour alone: errors have an icon and text,
  selections a check. Focus is a solid 2px `--ring` with a 2px offset.
  Shadows are tinted (`--shadow-color`), never black. No hex values or new
  colours in components.
- **shadcn/ui** components live in `src/components/ui` and are added with
  `npx shadcn@latest add <name>`. They use the `cn` package (shadcn's
  replacement for clsx + tailwind-merge) via `@/lib/utils`. Prefer composing
  them over editing them. If you do edit one, keep the change small.
- **Bot protection (Vercel BotID).** `src/instrumentation-client.ts` lists the
  protected routes and the route calls `checkBotId()` first. Keep the two in
  sync. BotID only works on Vercel: in `next dev` it always passes, `curl`
  against production is blocked (403), so test from a page in the app. The
  browser part is only loaded on Vercel and in dev (`NEXT_PUBLIC_BOTID_ENABLED`
  in `next.config.ts`), so a local `next start` (e2e tests) works.
- **Env vars** are validated lazily, so the app builds and runs without keys.
  Code that needs Supabase should call `getSupabaseServerClient()`, which
  throws a clear error if keys are missing or invalid.
- **Personal data (GDPR).** Leads contain personal data. Keep it in the EU
  (Supabase EU region, Vercel `fra1`), don't log it, and collect only what
  the partners need.
