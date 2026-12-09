/**
 * Browser events (PageView, QuoteStepViewed) sent to Meta twice: by the
 * pixel in the browser and by our server (POST /api/meta-event, Conversions
 * API), with the same event id, so Meta counts each once but still gets it
 * when an ad blocker or the browser stops the pixel. Only with marketing
 * consent. The parser is shared by the client and the route; it is pure, so
 * it is unit tested.
 */

/** The only events the route accepts, so it cannot be used to send others. */
export const PAGE_EVENT_NAMES = ["PageView", "QuoteStepViewed"] as const;
export type PageEventName = (typeof PAGE_EVENT_NAMES)[number];

export type PageEvent = {
  eventName: PageEventName;
  eventId: string;
  /** The page's full url, same site only. */
  url: string;
  /** QuoteStepViewed only. */
  step?: { id: string; number: number };
};

const EVENT_ID = /^[A-Za-z0-9-]{8,64}$/;
const STEP_ID = /^[a-z0-9-]{1,60}$/;
const MAX_URL = 500;

/**
 * Validates untrusted input. `allowedHosts` limits the url to our own site,
 * `knownSteps` the step ids to the form's own steps.
 */
export function parsePageEvent(
  input: unknown,
  allowedHosts: readonly string[],
  knownSteps: readonly string[],
): PageEvent | undefined {
  if (!input || typeof input !== "object") return undefined;
  const raw = input as Record<string, unknown>;
  const { eventName, eventId, url } = raw;
  if (typeof eventName !== "string" || !(PAGE_EVENT_NAMES as readonly string[]).includes(eventName)) {
    return undefined;
  }
  if (typeof eventId !== "string" || !EVENT_ID.test(eventId)) return undefined;
  if (typeof url !== "string" || url.length > MAX_URL) return undefined;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return undefined;
  }
  if (!/^https?:$/.test(parsed.protocol) || !allowedHosts.includes(parsed.host)) {
    return undefined;
  }

  const event: PageEvent = { eventName: eventName as PageEventName, eventId, url: parsed.href };
  if (eventName === "QuoteStepViewed") {
    const step = raw.step as Record<string, unknown> | undefined;
    const id = step?.id;
    const number = step?.number;
    if (
      typeof id !== "string" ||
      !STEP_ID.test(id) ||
      !knownSteps.includes(id) ||
      typeof number !== "number" ||
      !Number.isInteger(number) ||
      number < 1 ||
      number > 100
    ) {
      return undefined;
    }
    event.step = { id, number };
  }
  return event;
}
