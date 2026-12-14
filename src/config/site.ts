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
} = {
  // Sole proprietorship (enkeltmandsvirksomhed), from the CVR register
  // (owner, 2026-12-09: use Hero Media for now). E-handelsloven § 7.
  name: "Hero Media",
  cvr: "42472808",
  address: "Grønnegade 111, 9. th., 8000 Aarhus C",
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
 * Savings amounts the homepage headline cycles through (owner, 2026-12-14:
 * all documented; the highest, 7.600 kr., is one customer's saving). Mixed
 * order, so two neighbours are never close. The first is the one rendered
 * on the server and shown to visitors who prefer reduced motion.
 */
export const SAVINGS_EXAMPLES_KR = [
  3300, 5800, 2800, 7100, 4500, 6200, 3700, 7600, 4900, 2500, 6700, 4100, 5300,
] as const;
/** The highest documented saving, read out to screen readers. */
export const SAVINGS_MAX_KR = Math.max(...SAVINGS_EXAMPLES_KR);

/**
 * How many people have used the service, shown in the USP section. Only a
 * real, documented number (e.g. leads in the database). null shows a
 * different, always true point instead.
 */
export const USERS_COUNT: number | null = null;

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
  text: "Få op til 3 tilbud på dine forsikringer med én formular. Gratis og uforpligtende.",
  link: { href: "/tilbud", label: "Få tilbud" },
};
