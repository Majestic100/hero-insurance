/**
 * Google Ads conversion measurement (owner, 2026-12-30), after the same
 * "marketing" consent as Meta. Off until both values are configured
 * (consent.ts: GOOGLE_ADS_ENABLED); then nothing is loaded from Google and
 * the banner and policies do not mention it.
 *
 * Google's code is loaded only after a yes ("basic" consent mode): before
 * that, nothing is sent to Google, not even without cookies. Google gets no
 * contact details and no answers, only the click, the value and the lead's
 * submission id (so a lead is counted once). Client only.
 */

import { metaValue } from "@/config/meta-values";

import { GOOGLE_ADS_ID, GOOGLE_ADS_LEAD_LABEL, hasMarketingConsent } from "./consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GCLID = /^[A-Za-z0-9_-]{10,400}$/;
/** Google's own lifetime for its click cookies. */
const CLICK_MAX_AGE_SECONDS = 60 * 60 * 24 * 90;
const GRANTED = {
  ad_storage: "granted",
  ad_user_data: "granted",
  // No remarketing audiences: the consent text is about measuring ads.
  ad_personalization: "denied",
  analytics_storage: "denied",
} as const;
const DENIED = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
} as const;

let click: { gclid: string; seconds: number } | undefined;

/**
 * Call once on page load. Only in memory: the visitor may accept on a later
 * page, when ?gclid= is no longer in the address.
 */
export function rememberGoogleClick() {
  if (typeof window === "undefined" || click) return;
  const gclid = new URLSearchParams(window.location.search).get("gclid");
  if (gclid && GCLID.test(gclid)) {
    click = { gclid, seconds: Math.floor(Date.now() / 1000) };
  }
}

/** With consent: this visit's click in the cookie Google's code reads. */
function storeGoogleClick() {
  if (!click || document.cookie.includes(`.${click.gclid}`)) return;
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `_gcl_aw=GCL.${click.seconds}.${click.gclid}; path=/; max-age=${CLICK_MAX_AGE_SECONDS}; samesite=lax${secure}`;
}

/** Loads Google's code after a yes to marketing. */
export function startGoogleAds() {
  if (!GOOGLE_ADS_ID || !hasMarketingConsent()) return;
  storeGoogleClick();
  if (window.gtag) {
    window.gtag("consent", "update", GRANTED);
    return;
  }
  const dataLayer = (window.dataLayer ??= []);
  // Google's code only understands the `arguments` object, not an array.
  window.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  window.gtag("consent", "default", GRANTED);
  window.gtag("js", new Date());
  window.gtag("config", GOOGLE_ADS_ID);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GOOGLE_ADS_ID)}`;
  document.head.appendChild(script);
}

/** Consent refused or withdrawn: stop, and delete Google's cookies here. */
export function stopGoogleAds() {
  window.gtag?.("consent", "update", DENIED);
  // Google sets its cookies on the whole domain, ours is on this host.
  const domain = window.location.hostname.split(".").slice(-2).join(".");
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0].trim();
    if (!name.startsWith("_gcl_")) continue;
    document.cookie = `${name}=; path=/; max-age=0`;
    document.cookie = `${name}=; path=/; domain=${domain}; max-age=0`;
  }
}

/** A lead was saved. The id makes Google count it once. */
export function trackGoogleLead(submissionId: string, valueDkk: number) {
  try {
    if (!GOOGLE_ADS_ID || !GOOGLE_ADS_LEAD_LABEL || !hasMarketingConsent()) return;
    window.gtag?.("event", "conversion", {
      send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_LEAD_LABEL}`,
      transaction_id: submissionId,
      ...metaValue(valueDkk),
    });
  } catch {
    // Tracking must never break the page.
  }
}
