import { after } from "next/server";

import { sendPendingOutcomeEvents } from "@/lib/delivery/outcome-meta";
import { applyStatusChoice, findStatusDelivery } from "@/lib/delivery/partner-status";
import { cleanNote, findStatusChoice, statusLinkUrl } from "@/lib/delivery/status-link";
import { syncGhlOpportunities } from "@/lib/integrations/ghl/opportunity";

const MAX_BODY_BYTES = 8 * 1024;

function page(message: string, status: number) {
  return new Response(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/**
 * POST /api/partner/status
 *
 * The form on /partner/status?t=<token> posts here (token, valg, note). The
 * signed token is the only guard: it names one delivery and cannot be
 * guessed (src/lib/delivery/status-link.ts). Saves the status, sends good
 * statuses to Meta and moves the GoHighLevel opportunity, then sends the
 * partner back to the page (303) to see the result. Logs ids only.
 *
 * Not protected by BotID: partners open it from an e-mail, and a GET
 * never changes anything, so link scanners cannot set a status.
 */
export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) {
    return page("For stor forespørgsel.", 413);
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return page("Ugyldig forespørgsel.", 400);
  }
  const token = form.get("token");
  const choice = findStatusChoice(String(form.get("valg") ?? ""));
  if (typeof token !== "string" || !choice) {
    return page("Vælg en status og prøv igen.", 400);
  }

  try {
    const delivery = await findStatusDelivery(token);
    if (!delivery) {
      return page("Linket er ugyldigt eller udløbet.", 404);
    }
    const note = choice.status === "invalid" ? cleanNote(form.get("note")) : null;
    const accepted = await applyStatusChoice(delivery, choice, note);
    after(async () => {
      if (accepted) await sendPendingOutcomeEvents();
      await syncGhlOpportunities({ deliveryId: delivery.id });
    });
    const target = new URL(statusLinkUrl("", token), request.url);
    target.searchParams.set("gemt", choice.choice);
    return Response.redirect(target, 303);
  } catch (error) {
    console.error(
      "[partner-status] saving failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return page("Noget gik galt. Prøv igen om lidt.", 500);
  }
}
