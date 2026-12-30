/**
 * Campaign attribution: the UTM parameters and landing page of the visit
 * that ends in a lead (2026-12-09), so lead quality can be measured per
 * funnel and ad (utm_campaign=listicle_bil, utm_content={{ad.name}},
 * utm_id={{ad.id}}).
 *
 * Kept in memory for the page load, so a client-side navigation from a
 * landing page to /tilbud still has it. With marketing consent it is also
 * written to sessionStorage (same tab, gone when the tab closes), so a
 * reload keeps it. Without that consent it is never read from or written
 * to storage. A fresh URL with UTM parameters replaces a stored visit.
 * No React, no server-only code: the parser is shared with the API route.
 */

import { cleanCity } from "@/lib/lp/city";
import { hasMarketingConsent, readBrowserConsent } from "./consent";
import { clearStoredClickId, persistClickId } from "./meta-ids";

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  // Meta: the ad id ({{ad.id}}, 2026-12-17), the key that joins a lead to
  // the ad's spend in meta_ad_insights_daily. Digits only.
  "utm_id",
] as const;

/** `lp_slug`: the ad landing page the lead came through, e.g. "lp_bil" (/lp/bil). `lp_by`: the city in the ad's link (?by=). */
export type Attribution = Partial<
  Record<(typeof UTM_KEYS)[number] | "landing_page" | "lp_slug" | "lp_by", string>
>;

/** Longest value kept per key; Meta ad names can be long, nothing more. */
const MAX_LENGTH = 200;

/**
 * Picks the known keys from untrusted input and trims them. Returns
 * undefined when nothing is left, so a visit without UTMs stores null.
 */
export function cleanAttribution(input: unknown): Attribution | undefined {
  if (!input || typeof input !== "object") return undefined;
  const source = input as Record<string, unknown>;
  const result: Attribution = {};
  for (const key of [...UTM_KEYS, "landing_page", "lp_slug", "lp_by"] as const) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) {
      result[key] = value.trim().slice(0, MAX_LENGTH);
    }
  }
  if (result.utm_id && !/^\d{1,30}$/.test(result.utm_id)) {
    delete result.utm_id;
  }
  // The landing page is only a path on our own site, never a full URL.
  if (result.landing_page && !result.landing_page.startsWith("/")) {
    delete result.landing_page;
  }
  if (result.lp_slug && !/^lp_[a-z0-9_]{1,50}$/.test(result.lp_slug)) {
    delete result.lp_slug;
  }
  if (result.lp_by) {
    const city = cleanCity(result.lp_by);
    if (city) result.lp_by = city;
    else delete result.lp_by;
  }
  return result.lp_slug || UTM_KEYS.some((key) => result[key]) ? result : undefined;
}

/** From a page's search string and path. */
export function attributionFromUrl(search: string, pathname: string): Attribution | undefined {
  const params = new URLSearchParams(search);
  const raw: Record<string, string> = { landing_page: pathname };
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) raw[key] = value;
  }
  return cleanAttribution(raw);
}

/** sessionStorage key for the consented visit. Not a cookie. */
export const ATTRIBUTION_STORAGE_KEY = "hero-insurance:attribution";

let remembered: Attribution | undefined;

/** sessionStorage, or undefined during SSR and when the browser blocks it. */
function browserSessionStorage(): Storage | undefined {
  try {
    if (typeof window === "undefined") return undefined;
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

function readStoredAttribution(): Attribution | undefined {
  if (!hasMarketingConsent()) return undefined;
  try {
    const raw = browserSessionStorage()?.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) return undefined;
    return cleanAttribution(JSON.parse(raw));
  } catch {
    return undefined;
  }
}

function writeStoredAttribution(value: Attribution) {
  if (!hasMarketingConsent()) return;
  try {
    browserSessionStorage()?.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Private mode or storage blocked. The visit still works from memory.
  }
}

/** Drops the stored visit. Used when marketing consent is refused or withdrawn. */
export function clearStoredAttribution() {
  try {
    browserSessionStorage()?.removeItem(ATTRIBUTION_STORAGE_KEY);
  } catch {
    // Nothing to clear, or storage is blocked.
  }
}

/**
 * Writes the in-memory visit to sessionStorage. Call when marketing consent
 * is granted, including when the visitor accepts on the landing page itself.
 */
export function persistAttribution() {
  if (!remembered) return;
  writeStoredAttribution(remembered);
}

/**
 * Call once on page load. A URL with UTM parameters wins over sessionStorage.
 * Storage is only touched when the visitor has already made a marketing choice:
 * granted reads and writes, declined deletes.
 */
export function rememberAttribution() {
  if (typeof window === "undefined" || remembered) return;
  const fromUrl = attributionFromUrl(window.location.search, window.location.pathname);
  const marketing = readBrowserConsent()?.marketing;
  if (fromUrl) {
    remembered = fromUrl;
    if (marketing === true) writeStoredAttribution(fromUrl);
    else if (marketing === false) clearStoredAttribution();
    return;
  }
  if (marketing === true) {
    remembered = readStoredAttribution();
    return;
  }
  if (marketing === false) clearStoredAttribution();
}

export function getAttribution(): Attribution | undefined {
  return remembered;
}

/**
 * After a marketing choice: keep the visit for this tab, or delete it.
 * Also covers the Meta click id (meta-ids.ts), which follows the same rule.
 */
export function syncVisitStorage(marketing: boolean) {
  if (marketing) {
    persistAttribution();
    persistClickId();
    return;
  }
  clearStoredAttribution();
  clearStoredClickId();
}
