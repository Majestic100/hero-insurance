/**
 * The tracking consent, stored in a first-party cookie so both the browser
 * (to load the Meta Pixel) and the server (to send Conversions API events)
 * can read it. Shared by client and server; no secrets here.
 *
 * Optional categories: "marketing" (measuring and optimizing ads on Meta,
 * and on Google once Google Ads is switched on)
 * and, once Microsoft Clarity is switched on, "statistics" (how the site is
 * used: heatmaps and session recordings). Necessary storage (the form
 * draft, BotID) needs no consent.
 */

export const CONSENT_COOKIE = "hi_consent";

/**
 * Microsoft Clarity project id (public, it is in the page anyway). Unset:
 * Clarity is off and the banner does not ask about statistics.
 */
export const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || undefined;

/** Whether the "statistics" category exists (i.e. Clarity is on). */
export const STATISTICS_ENABLED = Boolean(CLARITY_PROJECT_ID);

/**
 * Google Ads: the tag id ("AW-123456789") and the label of the lead
 * conversion (both public, they are in the page anyway). Unless both are
 * set and well formed, Google Ads is off and is not mentioned anywhere.
 */
const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() ?? "";
const adsLabel = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL?.trim() ?? "";
export const GOOGLE_ADS_ENABLED = /^AW-\d{6,15}$/.test(adsId) && /^[\w-]{5,60}$/.test(adsLabel);
export const GOOGLE_ADS_ID = GOOGLE_ADS_ENABLED ? adsId : undefined;
export const GOOGLE_ADS_LEAD_LABEL = GOOGLE_ADS_ENABLED ? adsLabel : undefined;

/**
 * The consent dialog in the middle of the screen (owner, 2026-12-09,
 * modelled on totteland.dk, seen by the lawyer) instead of the bar at the
 * bottom. On by default; NEXT_PUBLIC_CONSENT_MODAL=0 brings the bar back.
 */
export const CONSENT_MODAL = process.env.NEXT_PUBLIC_CONSENT_MODAL !== "0";

/**
 * Bump when the banner text or categories change: everyone is asked again.
 * Version 2 adds statistics, so switching Clarity on asks everyone again.
 * Versions 3 and 4 are 1 and 2 with Google Ads as a recipient of the
 * marketing data: a yes to Meta alone does not cover Google.
 */
export function consentVersion(withStatistics = STATISTICS_ENABLED): string {
  return String((withStatistics ? 2 : 1) + (GOOGLE_ADS_ENABLED ? 2 : 0));
}

/** About six months, then the user is asked again. */
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 182;

/** statistics is always false while Clarity is off. */
export type TrackingConsent = { marketing: boolean; statistics: boolean };

export function serializeConsent(
  consent: TrackingConsent,
  withStatistics = STATISTICS_ENABLED,
): string {
  const base = `v${consentVersion(withStatistics)}.marketing-${consent.marketing ? 1 : 0}`;
  return withStatistics ? `${base}.statistics-${consent.statistics ? 1 : 0}` : base;
}

/** undefined when there is no (current) choice yet. */
export function parseConsent(
  value: string | undefined,
  withStatistics = STATISTICS_ENABLED,
): TrackingConsent | undefined {
  const match = value?.match(/^v(\d+)\.marketing-([01])(?:\.statistics-([01]))?$/);
  if (!match || match[1] !== consentVersion(withStatistics)) {
    return undefined;
  }
  if (withStatistics !== (match[3] !== undefined)) {
    return undefined;
  }
  return { marketing: match[2] === "1", statistics: match[3] === "1" };
}

/**
 * What a cookie with a current choice looks like, for the script that runs
 * before React (components/consent-boot.tsx). The same rule as parseConsent.
 */
export function consentCookiePattern(withStatistics = STATISTICS_ENABLED): string {
  return `^v${consentVersion(withStatistics)}\\.marketing-[01]${withStatistics ? "\\.statistics-[01]" : ""}$`;
}

/** The consent cookie in this browser, or undefined on the server and before a choice. */
export function readBrowserConsent(): TrackingConsent | undefined {
  if (typeof document === "undefined") return undefined;
  return parseConsent(readCookie(document.cookie, CONSENT_COOKIE));
}

/** True only after the visitor has accepted marketing cookies. */
export function hasMarketingConsent(): boolean {
  return readBrowserConsent()?.marketing === true;
}

/** Reads one cookie from a Cookie header or document.cookie string. */
export function readCookie(
  cookieString: string | null | undefined,
  name: string,
): string | undefined {
  if (!cookieString) {
    return undefined;
  }
  for (const part of cookieString.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return undefined;
}
