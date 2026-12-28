/**
 * Meta's click id (fbclid → `_fbc` cookie). Meta needs it to tie a lead to
 * the ad that was clicked. It is only stored with marketing consent, so on
 * the first page load it is kept in memory and written to the cookie when
 * (and if) the user consents. With that same consent it is also kept in
 * sessionStorage for this tab, so a reload still has the click. The browser
 * helpers are client only; `parseFbc` is shared with the server.
 */

import { hasMarketingConsent, readBrowserConsent } from "./consent";

const FBC_COOKIE = "_fbc";
const FBP_COOKIE = "_fbp";
/** sessionStorage key for the consented click id. Not a cookie. */
export const CLICK_STORAGE_KEY = "hero-insurance:fbclid";
/** The fbclid part of Meta's _fbc value. */
const FBCLID = /^[A-Za-z0-9_\-.]{1,400}$/;
/** Meta's own lifetime for _fbc and _fbp. */
const FBC_MAX_AGE_SECONDS = 60 * 60 * 24 * 90;
/** Meta's _fbc format: fb.<subdomain index>.<click time in ms>.<fbclid>. */
const FBC_FORMAT = /^fb\.\d\.\d{10,16}\.[A-Za-z0-9_\-.]{1,400}$/;

let clickId: string | undefined;
let clickTime: number | undefined;

/** A valid _fbc value, or undefined (untrusted input from the browser). */
export function parseFbc(value: unknown): string | undefined {
  return typeof value === "string" && FBC_FORMAT.test(value) ? value : undefined;
}

/** sessionStorage, or undefined during SSR and when the browser blocks it. */
function browserSessionStorage(): Storage | undefined {
  try {
    if (typeof window === "undefined") return undefined;
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

type StoredClick = { fbclid: string; clickedAt: number };

function readStoredClick(): StoredClick | undefined {
  if (!hasMarketingConsent()) return undefined;
  try {
    const raw = browserSessionStorage()?.getItem(CLICK_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Partial<StoredClick>;
    if (typeof parsed.fbclid !== "string" || !FBCLID.test(parsed.fbclid)) return undefined;
    if (typeof parsed.clickedAt !== "number" || !Number.isFinite(parsed.clickedAt)) return undefined;
    return { fbclid: parsed.fbclid, clickedAt: parsed.clickedAt };
  } catch {
    return undefined;
  }
}

/** Drops the stored click id. Used when marketing consent is refused or withdrawn. */
export function clearStoredClickId() {
  try {
    browserSessionStorage()?.removeItem(CLICK_STORAGE_KEY);
  } catch {
    // Nothing to clear, or storage is blocked.
  }
}

/**
 * Writes the in-memory click id to sessionStorage. Call when marketing
 * consent is granted, including when the visitor accepts on the landing page.
 */
export function persistClickId() {
  if (!hasMarketingConsent() || !clickId || clickTime === undefined || !FBCLID.test(clickId)) return;
  try {
    browserSessionStorage()?.setItem(
      CLICK_STORAGE_KEY,
      JSON.stringify({ fbclid: clickId, clickedAt: clickTime }),
    );
  } catch {
    // Private mode or storage blocked. The click id still works from memory.
  }
}

/**
 * Call once on page load. ?fbclid= in the URL wins over sessionStorage.
 * Storage is only touched when the visitor has already made a marketing choice:
 * granted reads and writes, declined deletes.
 */
export function rememberClickId() {
  if (typeof window === "undefined" || clickId) {
    return;
  }
  const fbclid = new URLSearchParams(window.location.search).get("fbclid");
  const marketing = readBrowserConsent()?.marketing;
  if (fbclid) {
    clickId = fbclid;
    clickTime = Date.now();
    if (marketing === true) persistClickId();
    else if (marketing === false) clearStoredClickId();
    return;
  }
  if (marketing === true) {
    const stored = readStoredClick();
    if (!stored) return;
    clickId = stored.fbclid;
    clickTime = stored.clickedAt;
    return;
  }
  if (marketing === false) clearStoredClickId();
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

/**
 * With marketing consent: makes sure there is a Meta browser id (_fbp), in
 * Meta's own format. Meta's code sets it when it loads; when an ad blocker
 * stops that code, we set it, so our server events still carry one. Meta's
 * code reuses an existing _fbp.
 */
export function ensureFbp() {
  if (/(?:^|;\s*)_fbp=/.test(document.cookie)) {
    return;
  }
  const random = Math.floor(Math.random() * 9_000_000_000) + 1_000_000_000;
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${FBP_COOKIE}=fb.1.${Date.now()}.${random}; path=/; max-age=${FBC_MAX_AGE_SECONDS}; samesite=lax${secure}`;
}
