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
import type { PageEventName } from "./meta-page-event";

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
  const body = JSON.stringify({ eventName, eventId, url: window.location.href, step });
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
export function trackLead(eventId: string, insuranceTypes: readonly string[], valueDkk: number) {
  window.fbq?.(
    "track",
    "Lead",
    { content_category: insuranceTypes.join(","), ...metaValue(valueDkk) },
    { eventID: eventId },
  );
}
