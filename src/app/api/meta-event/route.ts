import { after, connection } from "next/server";

import { formConfig } from "@/config/forms";
import { SITE } from "@/config/site";
import { getMetaEnv } from "@/lib/env/server";
import { CONSENT_COOKIE, parseConsent, readCookie } from "@/lib/tracking/consent";
import { postMetaEvents } from "@/lib/tracking/meta-capi";
import { buildMetaPageEvent } from "@/lib/tracking/meta-event";
import { parseFbc } from "@/lib/tracking/meta-ids";
import { parsePageEvent } from "@/lib/tracking/meta-page-event";

const MAX_BODY_BYTES = 2_000;
const STEP_IDS = formConfig.steps.map((step) => step.id);

/**
 * POST /api/meta-event: sends a PageView or QuoteStepViewed to the Meta
 * Conversions API with the pixel's event id (src/lib/tracking/
 * meta-page-event.ts), so Meta gets it even when the pixel is blocked and
 * counts it once when both arrive. Only with the marketing consent cookie.
 * Always answers 204, so the browser never retries and the page never
 * notices; logs no personal data.
 */
export async function POST(request: Request) {
  await connection();
  const noContent = () =>
    new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

  const cookieHeader = request.headers.get("cookie");
  if (parseConsent(readCookie(cookieHeader, CONSENT_COOKIE))?.marketing !== true) {
    return noContent();
  }
  if (!getMetaEnv()) return noContent();

  const text = await request.text().catch(() => "");
  if (!text || text.length > MAX_BODY_BYTES) return noContent();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return noContent();
  }
  const hosts = [SITE.domain, `www.${SITE.domain}`, new URL(request.url).host];
  const event = parsePageEvent(body, hosts, STEP_IDS);
  if (!event) return noContent();

  const metaEvent = buildMetaPageEvent({
    eventName: event.eventName,
    eventId: event.eventId,
    eventTime: new Date(),
    sourceUrl: event.url,
    customData: event.step && { step: event.step.id, step_number: event.step.number },
    // The cookie when it was set; otherwise this visit's click id from the body.
    fbc: readCookie(cookieHeader, "_fbc") ?? parseFbc((body as { fbc?: unknown }).fbc),
    fbp: readCookie(cookieHeader, "_fbp"),
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    userAgent: request.headers.get("user-agent") ?? undefined,
  });
  after(() => postMetaEvents([metaEvent]));
  return noContent();
}
