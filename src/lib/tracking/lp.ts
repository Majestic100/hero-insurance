/**
 * Events of the ad landing pages (/lp/<slug>, owner, 2026-12-30), so the
 * drop-off per screen can be measured:
 *
 * - lp_start: the visitor used the start field (plate or address)
 * - lp_step: a screen was shown
 * - lp_bundle_yes, lp_bundle_no: the answer to "vil du også have ..."
 * - lp_lead: the lead was saved. Meta gets it as the standard Lead event.
 *
 * Each goes to the cookieless step counter for everyone (counts only, no
 * answers), to Clarity with statistics consent, and to Meta with marketing
 * consent. Client only.
 */

import { lpSlug, type LpPage } from "@/config/lp-pages";
import type { InsuranceType } from "@/config/forms/insurance-types";
import { lpChoiceId, lpCounterId } from "@/lib/lp/screens";
import { hasMarketingConsent } from "./consent";
import { clarityEvent } from "./clarity";
import { countLpStep } from "./funnel";

type LpEvent = "lp_start" | "lp_step" | "lp_bundle_yes" | "lp_bundle_no";

function send(event: LpEvent, page: LpPage, screenId: string) {
  clarityEvent(event);
  clarityEvent(`${lpSlug(page)}_${screenId}`);
  if (hasMarketingConsent()) {
    window.fbq?.("trackCustom", event, { lp: lpSlug(page), step: screenId });
  }
}

/** A screen was shown (also the start screen). */
export function trackLpStep(page: LpPage, screenId: string) {
  countLpStep(lpCounterId(page, screenId), "view");
  send("lp_step", page, screenId);
}

export function trackLpStart(page: LpPage) {
  countLpStep(lpCounterId(page, "start"), "start");
  send("lp_start", page, "start");
}

/** A screen was passed with valid answers. */
export function countLpCompleted(page: LpPage, screenId: string) {
  countLpStep(lpCounterId(page, screenId), "completed");
}

/** Which insurances were picked on the start screen (counts only). */
export function countLpChoices(page: LpPage, types: readonly InsuranceType[]) {
  for (const type of types) countLpStep(lpCounterId(page, lpChoiceId(type)), "completed");
}

export function trackLpBundle(page: LpPage, screenId: string, yes: boolean) {
  countLpStep(lpCounterId(page, `${screenId}-${yes ? "ja" : "nej"}`), "completed");
  send(yes ? "lp_bundle_yes" : "lp_bundle_no", page, screenId);
}

/** The lead was saved. Meta's Lead is sent by trackLead(). */
export function countLpLead(page: LpPage) {
  countLpStep(lpCounterId(page, "kontakt"), "submitted");
  clarityEvent("lp_lead");
}
