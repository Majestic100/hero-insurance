/**
 * What a lead is worth to us at each stage, in DKK, sent to Meta as the
 * event's `value` (currency DKK). Meta uses it for value-based bidding and
 * shows it as conversion value in Ads Manager. Leave a stage undefined to
 * send no value for it. Shared by the browser (pixel Lead) and the server
 * (Conversions API), so both copies of an event carry the same value.
 *
 * TODO(owner): fill in the amounts, see docs/huskeliste.md.
 */
export const META_EVENT_VALUES_DKK: Readonly<Record<string, number | undefined>> = {
  Lead: undefined,
  LeadContacted: undefined,
  LeadQuoted: undefined,
  LeadSold: undefined,
};

/** `{ value, currency }` for an event with a configured value, else {}. */
export function metaEventValue(
  eventName: string,
  values: Readonly<Record<string, number | undefined>> = META_EVENT_VALUES_DKK,
): { value?: number; currency?: "DKK" } {
  const value = values[eventName];
  return typeof value === "number" && value > 0 ? { value, currency: "DKK" } : {};
}
