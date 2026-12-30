/**
 * Cookieless step counter for the quote form (2026-12-09). Tells the
 * server "the form was started", "step X was shown" or "the form was
 * sent", and the server adds one to a daily count (POST /api/funnel, table funnel_step_counts).
 *
 * Needs no consent, so it runs for every visitor: the browser stores and
 * reads nothing for it (no cookie, no storage, no id), and the request
 * carries only the step, the event and the visit's UTM campaign and
 * landing page (whatever attribution.ts already remembered). The server keeps no IP or user
 * agent, only the counts. Client only; the parser is shared with the route.
 */

import { getAttribution } from "./attribution";

/**
 * start: the first step shown in a page visit (not always the first step:
 * the homepage picker skips the selection step). view: a step was shown.
 * completed: the step was passed with valid answers (2026-12-15; the last
 * step counts as completed when the lead is saved). submitted: the lead
 * was saved, counted on the last step.
 */
export const FUNNEL_EVENTS = ["start", "view", "completed", "submitted"] as const;
export type FunnelEvent = (typeof FUNNEL_EVENTS)[number];

export type FunnelHit = {
  stepId: string;
  event: FunnelEvent;
  utmCampaign: string;
  landingPage: string;
};

const MAX_TEXT = 100;
const STEP_ID = /^[a-z0-9-]{1,60}$/;
const PATH = /^\/[a-z0-9\-/]*$/;

/**
 * Validates untrusted input. `knownSteps` limits step ids to the form's
 * own steps, so the table cannot be filled with made-up rows.
 */
export function parseFunnelHit(input: unknown, knownSteps: readonly string[]): FunnelHit | undefined {
  if (!input || typeof input !== "object") return undefined;
  const raw = input as Record<string, unknown>;
  const stepId = raw.stepId;
  const event = raw.event;
  if (typeof stepId !== "string" || !STEP_ID.test(stepId) || !knownSteps.includes(stepId)) {
    return undefined;
  }
  if (typeof event !== "string" || !(FUNNEL_EVENTS as readonly string[]).includes(event)) {
    return undefined;
  }
  const campaign = typeof raw.utmCampaign === "string" ? raw.utmCampaign.trim().slice(0, MAX_TEXT) : "";
  const page = typeof raw.landingPage === "string" ? raw.landingPage.trim().toLowerCase() : "";
  return {
    stepId,
    event: event as FunnelEvent,
    utmCampaign: campaign,
    landingPage: page.length <= MAX_TEXT && PATH.test(page) ? page : "",
  };
}

// Each step counts once per page visit, so going back and forth between
// steps does not inflate the numbers. In memory only: a reload starts over.
const counted = new Set<string>();

function send(stepId: string, event: FunnelEvent) {
  const key = `${event}:${stepId}`;
  if (counted.has(key)) return;
  counted.add(key);

  const attribution = getAttribution();
  const body = JSON.stringify({
    stepId,
    event,
    utmCampaign: attribution?.utm_campaign ?? "",
    landingPage: attribution?.landing_page ?? "",
  });
  try {
    // A beacon survives the navigation to the thank-you page.
    const sent = navigator.sendBeacon?.("/api/funnel", new Blob([body], { type: "application/json" }));
    if (!sent) {
      void fetch("/api/funnel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Counting must never break the form.
  }
}

export function countStepViewed(stepId: string) {
  if (counted.size === 0) send(stepId, "start");
  send(stepId, "view");
}

/** The step was passed with valid answers. */
export function countStepCompleted(stepId: string) {
  send(stepId, "completed");
}

/**
 * The ad landing pages (/lp/<slug>, tracking/lp.ts). `start` there means that
 * the visitor used the start field, not just that the page was shown.
 */
export function countLpStep(stepId: string, event: FunnelEvent) {
  send(stepId, event);
}

/** The form was sent and the lead saved; `stepId` is the last step. */
export function countSubmitted(stepId: string) {
  send(stepId, "submitted");
}
