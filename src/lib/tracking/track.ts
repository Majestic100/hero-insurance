/**
 * Funnel and conversion events. They only reach Meta with marketing consent
 * and a configured pixel id; otherwise they do nothing. Client only.
 *
 * Every event has an event id that the server uses too, so Meta counts it
 * once: PageView and QuoteStepViewed are also sent through our server
 * (POST /api/meta-event), the Lead with the submission id (Conversions API).
 */

import { metaValue } from "@/config/meta-values";

import { CONSENT_COOKIE, parseConsent, readCookie } from "./consent";
import { fbcFromClickId } from "./meta-ids";
import { normalizeForMeta } from "./meta-normalize";
import type { PageEventName } from "./meta-page-event";

export type LeadContact = Parameters<typeof normalizeForMeta>[0];

/** An event id; randomUUID is missing in old browsers and on plain http. */
function newEventId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function hasMarketingConsent() {
  return parseConsent(readCookie(document.cookie, CONSENT_COOKIE))?.marketing === true;
}

/** Sends the same event through our server, for when the pixel is blocked. */
function sendServerCopy(
  eventName: PageEventName,
  eventId: string,
  step?: { id: string; number: number },
) {
  if (!process.env.NEXT_PUBLIC_META_PIXEL_ID || !hasMarketingConsent()) return;
  // The ad click, for when the _fbc cookie could not be set (same as /api/leads).
  const body = JSON.stringify({
    eventName,
    eventId,
    url: window.location.href,
    step,
    fbc: fbcFromClickId(),
  });
  try {
    // A beacon survives a navigation right after the event.
    const sent = navigator.sendBeacon?.(
      "/api/meta-event",
      new Blob([body], { type: "application/json" }),
    );
    if (!sent) {
      void fetch("/api/meta-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Tracking must never break the page.
  }
}

/** A page was shown. Called by the pixel component on each page. */
export function trackPageView() {
  const eventId = newEventId();
  window.fbq?.("track", "PageView", {}, { eventID: eventId });
  sendServerCopy("PageView", eventId);
}

/** A step of the quote form was shown (funnel: where do people drop off?). */
export function trackStepViewed(stepId: string, stepNumber: number) {
  const eventId = newEventId();
  window.fbq?.(
    "trackCustom",
    "QuoteStepViewed",
    { step: stepId, step_number: stepNumber },
    { eventID: eventId },
  );
  sendServerCopy("QuoteStepViewed", eventId, { id: stepId, number: stepNumber });
}

/** A lead was saved. */
export function trackLead(
  eventId: string,
  insuranceTypes: readonly string[],
  valueDkk: number,
  contact?: LeadContact,
) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  if (contact && pixelId) {
    // Advanced matching: the same keys as the server's Lead, normalized the
    // same way; Meta's code hashes them before they leave the browser.
    const keys = normalizeForMeta(contact);
    const userData = Object.fromEntries(
      Object.entries({
        em: keys.email,
        ph: keys.phone,
        fn: keys.firstName,
        ln: keys.lastName,
        zp: keys.postalCode,
        ct: keys.city,
        country: "dk",
      }).filter(([, value]) => value),
    );
    window.fbq?.("init", pixelId, userData);
  }
  window.fbq?.(
    "track",
    "Lead",
    { content_category: insuranceTypes.join(","), ...metaValue(valueDkk) },
    { eventID: eventId },
  );
}
