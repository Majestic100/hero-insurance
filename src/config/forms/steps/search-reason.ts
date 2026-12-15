import type { ChoiceOption } from "../types";

/**
 * "Hvad fik dig til at søge tilbud i dag?" (trigger map, 2026-12-08):
 * optional, asked on the thank-you page since 2026-12-15 (owner: a shorter
 * contact step) and added to the same lead in `leads.search_reason`
 * (POST /api/leads/search-reason). The partners and GoHighLevel get the
 * lead before the answer, so it is mainly for our own numbers. It
 * measures which life events and funnel pages actually bring leads, and
 * tells the partner why the person is looking. The values are stored:
 * never rename one. Keep the list short and free of anything sensitive
 * (no illness, death or break-ups: CLAUDE.md rule 7 and GDPR art. 9).
 */
export const SEARCH_REASON_OPTIONS = [
  { value: "price_increase", label: "Prisen er steget" },
  { value: "long_customer", label: "Jeg har haft samme selskab længe" },
  { value: "bought_home", label: "Jeg har købt bolig" },
  { value: "moving", label: "Jeg skal flytte" },
  { value: "moving_in_together", label: "Vi flytter sammen" },
  { value: "new_car", label: "Jeg har købt eller skal købe bil" },
  { value: "new_in_family", label: "Der er kommet nyt i familien" },
  { value: "other", label: "Andet" },
] as const satisfies readonly ChoiceOption[];

/** Danish label for a stored code, for partner e-mails and GoHighLevel. */
export function searchReasonLabel(code: string | null): string | undefined {
  if (!code) return undefined;
  return SEARCH_REASON_OPTIONS.find((option) => option.value === code)?.label ?? code;
}
