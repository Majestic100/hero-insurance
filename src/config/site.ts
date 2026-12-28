/**
 * Brand and company details, used in the header, footer, metadata and the
 * legal pages. The legal pages only show the fields that are set.
 */
export const SITE = {
  name: "Bliv Godt Forsikret",
  domain: "blivgodtforsikret.dk",
  /**
   * General contact, also for data protection requests. If it changes,
   * also change it in the consent texts in src/config/forms/consents.ts
   * and bump their versions.
   */
  email: "kontakt@blivgodtforsikret.dk",
  /** Profiles elsewhere, linked in the footer and on the contact page. */
  profiles: [
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61596918560784" },
    { label: "Instagram", href: "https://www.instagram.com/blivgodtforsikret/" },
    { label: "Trustpilot", href: "https://dk.trustpilot.com/review/blivgodtforsikret.dk" },
  ],
} as const;

/** Canonical origin, used for metadata, the sitemap and robots.txt. */
export const SITE_URL = `https://${SITE.domain}`;

/**
 * Only Vercel Production on the brand domain may be indexed by search
 * engines. Preview (the test address), local builds, and Production while it
 * still runs on *.vercel.app (before launch) answer "noindex" and disallow
 * crawling. Vercel sets VERCEL_PROJECT_PRODUCTION_URL to the production
 * custom domain once one is added, so this switches on with the first
 * deploy after blivgodtforsikret.dk is connected.
 */
export const IS_INDEXABLE =
  process.env.VERCEL_ENV === "production" &&
  (process.env.VERCEL_PROJECT_PRODUCTION_URL === SITE.domain ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL === `www.${SITE.domain}`);

/**
 * The company behind the site (data controller). E-handelsloven § 7
 * requires name, address, e-mail and CVR to be easy to find.
 *
 * TODO(owner): legal name, CVR and address, see docs/huskeliste.md.
 */
export const COMPANY: {
  name: string;
  cvr?: string;
  address?: string;
  /** The same address in parts, for the structured data. */
  postalAddress?: { street: string; postalCode: string; city: string };
} = {
  // Sole proprietorship (enkeltmandsvirksomhed), from the CVR register
  // (owner, 2026-12-09: use Hero Media for now). E-handelsloven § 7.
  name: "Hero Media",
  cvr: "42472808",
  address: "Grønnegade 111, 9. th., 8000 Aarhus C",
  postalAddress: { street: "Grønnegade 111, 9. th.", postalCode: "8000", city: "Aarhus C" },
};

/**
 * The savings claim, shown prominently in the hero of the homepage and the
 * landing pages (owner, 2026-11-10). The owner has
 * documentation for it (2026-11-10). The wording must match what the
 * documentation shows (average or maximum, per year), see
 * docs/huskeliste.md.
 */
/** The documented maximum yearly saving, in kroner (see docs/huskeliste.md). */
export const SAVINGS_UP_TO_KR = 3300;
export const SAVINGS_CLAIM = `Spar op til ${SAVINGS_UP_TO_KR.toLocaleString("da-DK")} kr. om året`;

/**
 * How many people have used the service, shown in the USP section. Only a
 * real, documented number (e.g. leads in the database). null shows a
 * different, always true point instead.
 */
export const USERS_COUNT: number | null = null;

/**
 * How soon a partner calls after the form is sent, for "Sådan ser dit
 * tilbud ud" on the homepage, e.g. "inden for 1 hverdag". Only what the
 * partners actually keep to (owner, 2026-12-15). null leaves the time out.
 * TODO(owner): fill in, see docs/huskeliste.md.
 */
export const PARTNER_CALL_TIMEFRAME: string | null = null;

/**
 * The white announcement bar above the header (owner, 2026-12-01, after
 * saphe.com's green bar). Set to null to hide it. A visitor who closes it
 * doesn't see it again until `id` changes, so give a new message a new id.
 * Keep the wording within CLAUDE.md rule 7: no comparing, no advice.
 */
export const ANNOUNCEMENT: {
  id: string;
  text: string;
  link?: { href: string; label: string };
} | null = {
  id: "2026-12-tre-tilbud",
  text: "Få tilbud på dine forsikringer med én formular. Gratis og uforpligtende.",
  link: { href: "/tilbud", label: "Få tilbud" },
};
