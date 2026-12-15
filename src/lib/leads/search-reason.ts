import { z } from "zod";

import { SEARCH_REASON_OPTIONS } from "@/config/forms/steps/search-reason";

/** How long after the lead the thank-you page may still add the reason. */
export const SEARCH_REASON_WINDOW_MS = 2 * 60 * 60 * 1000;

const REASONS = SEARCH_REASON_OPTIONS.map((option) => option.value) as [string, ...string[]];

/** Body of POST /api/leads/search-reason. Pure, shared with the tests. */
export const searchReasonRequestSchema = z.object({
  submissionId: z.uuid(),
  reason: z.enum(REASONS),
});
