import { checkBotId } from "botid/server";
import { after } from "next/server";
import { z } from "zod";

import { processDeliveries } from "@/lib/delivery/deliver";
import { syncLeadsToGhl } from "@/lib/integrations/ghl/sync";
import { receiptReference } from "@/lib/leads/receipt";
import { canSendReceipt, sendLeadReceipt } from "@/lib/leads/send-receipt";
import { submitLead } from "@/lib/leads/submit-lead";
import { readPriceCheck } from "@/lib/pristjek";
import { cleanAttribution } from "@/lib/tracking/attribution";
import { CONSENT_COOKIE, parseConsent, readCookie } from "@/lib/tracking/consent";
import { sendMetaLeadEvent } from "@/lib/tracking/meta-capi";
import { parseFbc } from "@/lib/tracking/meta-ids";

/** A lead is a few kilobytes; anything far bigger is not a real form. */
const MAX_BODY_BYTES = 64 * 1024;

const requestSchema = z.object({
  /** Generated once per form session by the client, reused on retries. */
  submissionId: z.uuid(),
  values: z.record(z.string(), z.unknown()),
  /** UTM parameters and landing page; cleaned below, never trusted. */
  attribution: z.unknown().optional(),
  /** This visit's ad click (meta-ids.ts), used when there is no _fbc cookie. */
  fbc: z.unknown().optional(),
  /** Consent versions the page showed, for the consent proof; read safely. */
  consentVersions: z.unknown().optional(),
  /** What was typed on /lp/pristjek; read by readPriceCheck, never trusted. */
  priceCheck: z.unknown().optional(),
});

function json(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

/**
 * POST /api/leads
 *
 * Receives the quote form. The values are validated again on the server
 * with the generated schema, then saved with the `create_lead` database
 * function, which also queues the deliveries to the partners. Errors
 * returned to the client are in Danish and contain no details beyond which
 * fields are invalid.
 *
 * Bots are stopped first with Vercel BotID (set up in
 * src/instrumentation-client.ts). It only works on Vercel; locally it always
 * reports "not a bot". Calling this endpoint with curl in production is
 * therefore blocked with 403: test it from a page in the app instead.
 */
export async function POST(request: Request) {
  const verification = await checkBotId();
  if (verification.isBot) {
    return json({ error: "Forespørgslen blev afvist." }, 403);
  }

  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return json({ error: "Forespørgslen er for stor." }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: "Ugyldig forespørgsel." }, 400);
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: "Ugyldig forespørgsel." }, 400);
  }

  // Tracking: marketing consent and Meta ids come from first-party cookies.
  const cookieHeader = request.headers.get("cookie");
  const browser = {
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    userAgent: request.headers.get("user-agent") ?? undefined,
    sourceUrl: request.headers.get("referer") ?? new URL("/tilbud", request.url).href,
  };
  const tracking = {
    consent:
      parseConsent(readCookie(cookieHeader, CONSENT_COOKIE))?.marketing === true,
    fbc: readCookie(cookieHeader, "_fbc") ?? parseFbc(parsed.data.fbc),
    fbp: readCookie(cookieHeader, "_fbp"),
    attribution: cleanAttribution(parsed.data.attribution),
    browser,
  };

  try {
    const { submissionId } = parsed.data;
    const result = await submitLead(
      parsed.data.values,
      submissionId,
      tracking,
      {
        ipAddress: browser.ipAddress,
        userAgent: browser.userAgent,
        pageUrl: request.headers.get("referer") ?? undefined,
        shownVersions: parsed.data.consentVersions,
      },
      readPriceCheck(parsed.data.priceCheck),
    );
    if (result.ok && !result.created) {
      // Already saved: the first request sent the receipt and the Meta
      // event, and the deliveries and GHL sync run from the cron job.
      return json({ ok: true, receiptEmail: canSendReceipt() }, 201);
    }
    if (result.ok) {
      // Delivered to the partners after the response; the cron job retries.
      after(() => processDeliveries({ leadId: result.leadId }));
      // The follow-up survey (module 9); the cron retries if this fails.
      after(() => syncLeadsToGhl({ leadId: result.leadId }));
      // The user's receipt by e-mail (only where SMTP is set up).
      const receiptEmail = canSendReceipt();
      after(() =>
        sendLeadReceipt({
          reference: receiptReference(submissionId),
          submittedAt: new Date().toISOString(),
          firstName: result.lead.firstName,
          phone: result.lead.phone,
          email: result.lead.email,
          insuranceTypes: result.lead.insuranceTypes,
        }),
      );
      if (tracking.consent) {
        // Sent after the response, so Meta never slows down the user.
        after(() =>
          sendMetaLeadEvent({
            eventId: submissionId,
            eventTime: new Date(),
            ...result.lead,
            ...browser,
            fbc: tracking.fbc,
            fbp: tracking.fbp,
          }),
        );
      }
      return json({ ok: true, receiptEmail }, 201);
    }
    if (result.reason === "invalid") {
      return json(
        {
          error: "Nogle af oplysningerne er ikke udfyldt korrekt.",
          fields: result.fields,
        },
        422,
      );
    }
  } catch (error) {
    // E.g. Supabase not configured. Logged without the submitted values.
    console.error("[leads] submit threw:", error instanceof Error ? error.message : error);
  }
  return json(
    { error: "Vi kunne ikke sende din forespørgsel. Prøv igen om lidt." },
    500,
  );
}
