/**
 * Meta's click id (fbclid → `_fbc` cookie). Meta needs it to tie a lead to
 * the ad that was clicked. It is only stored with marketing consent, so on
 * the first page load it is kept in memory and written to the cookie when
 * (and if) the user consents. The browser helpers are client only;
 * `parseFbc` is shared with the server.
 */

const FBC_COOKIE = "_fbc";
/** Meta's own lifetime for _fbc. */
const FBC_MAX_AGE_SECONDS = 60 * 60 * 24 * 90;
/** Meta's _fbc format: fb.<subdomain index>.<click time in ms>.<fbclid>. */
const FBC_FORMAT = /^fb\.\d\.\d{10,16}\.[A-Za-z0-9_\-.]{1,400}$/;

let clickId: string | undefined;
let clickTime: number | undefined;

/** A valid _fbc value, or undefined (untrusted input from the browser). */
export function parseFbc(value: unknown): string | undefined {
  return typeof value === "string" && FBC_FORMAT.test(value) ? value : undefined;
}

/** Call once on page load: remembers ?fbclid=... in memory only. */
export function rememberClickId() {
  if (typeof window === "undefined" || clickId) {
    return;
  }
  const fbclid = new URLSearchParams(window.location.search).get("fbclid");
  if (fbclid) {
    clickId = fbclid;
    clickTime = Date.now();
  }
}

/** This visit's click id in Meta's _fbc format, if it came from an ad. */
export function fbcFromClickId(): string | undefined {
  return clickId ? parseFbc(`fb.1.${clickTime}.${clickId}`) : undefined;
}

/**
 * With marketing consent: stores this visit's click id in Meta's _fbc
 * format. A newer ad click replaces an older one, as Meta asks.
 */
export function storeFbcFromClickId() {
  const value = fbcFromClickId();
  if (!value) {
    return;
  }
  const current = document.cookie.match(/(?:^|;\s*)_fbc=([^;]*)/)?.[1];
  if (current && decodeURIComponent(current).endsWith(`.${clickId}`)) {
    return;
  }
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${FBC_COOKIE}=${value}; path=/; max-age=${FBC_MAX_AGE_SECONDS}; samesite=lax${secure}`;
}
