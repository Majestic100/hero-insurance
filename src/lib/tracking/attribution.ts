/**
 * Campaign attribution: the UTM parameters and landing page of the visit
 * that ends in a lead (2026-12-09), so lead quality can be measured per
 * funnel and ad (utm_campaign=listicle_bil, utm_content={{ad.name}},
 * utm_id={{ad.id}}).
 *
 * Kept in memory only, like the Meta click id (meta-ids.ts): no cookie and
 * no storage, so it needs no consent. It survives client-side navigation
 * from a landing page to /tilbud, not a full reload or a new tab. No React,
 * no server-only code: the parser is shared with the API route.
 */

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

export type Attribution = Partial<Record<(typeof UTM_KEYS)[number] | "landing_page", string>>;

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
  for (const key of [...UTM_KEYS, "landing_page"] as const) {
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
  return UTM_KEYS.some((key) => result[key]) ? result : undefined;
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

let remembered: Attribution | undefined;

/** Call once on page load. The first visit with UTMs wins. */
export function rememberAttribution() {
  if (typeof window === "undefined" || remembered) return;
  remembered = attributionFromUrl(window.location.search, window.location.pathname);
}

export function getAttribution(): Attribution | undefined {
  return remembered;
}
