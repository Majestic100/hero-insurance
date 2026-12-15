/** Query parameters of the quote form (/tilbud). No React, safe anywhere. */

import { INSURANCE_TYPE_INFO, type InsuranceType } from "@/config/forms/insurance-types";

/** Current step id in the URL, so the browser back button works. */
export const STEP_PARAM = "trin";

/**
 * Preselects insurance types by slug. Accepts a comma list
 * (?forsikring=bil,hus) and repeated params (?forsikring=bil&forsikring=hus,
 * as a GET form with checkboxes sends them).
 */
export const PRESELECT_PARAM = "forsikring";

/**
 * Step value meaning "the step after the selection": used by the homepage
 * picker, where the user has already chosen. Falls back to the selection
 * step when nothing is selected.
 */
export const SKIP_SELECTION_STEP = "videre";

/**
 * Link to the form with the given types chosen. The form then starts on the
 * first insurance step (the choice is made); the visitor can still add or
 * remove types there. No types: the form opens on the selection step.
 */
export function quoteFormHref(types: readonly InsuranceType[] = []): string {
  if (types.length === 0) return "/tilbud";
  const slugs = types.map((type) => INSURANCE_TYPE_INFO[type].slug).join(",");
  return `/tilbud?${new URLSearchParams({ [PRESELECT_PARAM]: slugs })}`;
}
