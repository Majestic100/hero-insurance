import { leadValueDkk } from "@/config/meta-values";
import { lpPath, lpSlug, type LpPage } from "@/config/lp-pages";
import { RECEIPT_STORAGE_KEY, type StoredReceipt } from "@/lib/form/receipt-storage";
import { getSelectedTypes, type FormValues } from "@/lib/form/step-sequence";
import { shownConsentVersions } from "@/lib/leads/consent-proof";
import { splitFullName } from "@/lib/leads/full-name";
import { receiptReference } from "@/lib/leads/receipt";
import { CITY_PARAM, cleanCity } from "@/lib/lp/city";
import { lpLeadValues, lpState } from "@/lib/lp/screens";
import { parseKroner } from "@/lib/pristjek";
import { getAttribution } from "@/lib/tracking/attribution";
import { fbcFromClickId } from "@/lib/tracking/meta-ids";
import { trackLead } from "@/lib/tracking/track";

/**
 * Sends a lead from an ad landing page to POST /api/leads, in the same
 * format as /tilbud (src/app/tilbud/quote-form.tsx, which is left as it is
 * on purpose), plus which landing page it came through. Returns a Danish
 * error message, or undefined when the lead is saved.
 */
export async function sendLpLead(
  page: LpPage,
  allValues: FormValues,
  submissionId: string,
): Promise<string | undefined> {
  const values = lpLeadValues(page, allValues);
  const { flow, price } = lpState(allValues);
  let response: Response;
  try {
    response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionId,
        values,
        attribution: {
          landing_page: lpPath(page),
          ...getAttribution(),
          lp_slug: lpSlug(page),
          lp_by: cleanCity(new URLSearchParams(window.location.search).get(CITY_PARAM)) || undefined,
        },
        fbc: fbcFromClickId(),
        consentVersions: shownConsentVersions(),
        ...(page.start === "price" &&
          price && {
            priceCheck: { type: flow, price: parseKroner(price.text), period: price.period },
          }),
      }),
    });
  } catch {
    return "Vi kunne ikke få forbindelse. Tjek din internetforbindelse, og prøv igen.";
  }
  const body = (await response.json().catch(() => ({}))) as {
    error?: string;
    receiptEmail?: boolean;
  };
  if (!response.ok) {
    return body.error ?? "Vi kunne ikke sende din forespørgsel. Prøv igen om lidt.";
  }

  const name = splitFullName(values.fullName);
  const types = getSelectedTypes(values);
  const text = (field: string) => String(values[field] ?? "");
  const receipt: StoredReceipt = {
    reference: receiptReference(submissionId),
    submittedAt: new Date().toISOString(),
    firstName: name.firstName,
    phone: text("phone"),
    email: text("email"),
    insuranceTypes: types,
    receiptEmail: body.receiptEmail === true,
    submissionId,
  };
  try {
    sessionStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify(receipt));
  } catch {
    // Storage blocked: the thank-you page shows a general thank you.
  }
  trackLead(submissionId, types, leadValueDkk(types, false), {
    email: text("email"),
    phone: text("phone"),
    firstName: name.firstName,
    lastName: name.lastName,
    postalCode: text("postalCode"),
    city: text("city"),
  });
  return undefined;
}
