"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { FormWizard } from "@/components/form/form-wizard";
import type { FormConfig } from "@/config/forms/types";
import { clearDraft } from "@/lib/form/draft";
import { RECEIPT_STORAGE_KEY, type StoredReceipt } from "@/lib/form/receipt-storage";
import { shownConsentVersions } from "@/lib/leads/consent-proof";
import { splitFullName } from "@/lib/leads/full-name";
import { receiptReference } from "@/lib/leads/receipt";
import { getSelectedTypes, type FormValues } from "@/lib/form/step-sequence";
import { leadValueDkk } from "@/config/meta-values";
import { getAttribution } from "@/lib/tracking/attribution";
import { fbcFromClickId } from "@/lib/tracking/meta-ids";
import { clarityEvent } from "@/lib/tracking/clarity";
import { countStepCompleted, countStepViewed, countSubmitted } from "@/lib/tracking/funnel";
import { trackLead, trackStepViewed } from "@/lib/tracking/track";

/**
 * The quote form: the generic wizard plus sending the lead to
 * POST /api/leads and tracking (Meta only with consent; the anonymous step
 * counter for everyone, see src/lib/tracking/funnel.ts).
 *
 * The submission id is created once per page visit and reused on retries,
 * so a double click or a retry never creates two leads. It is also the
 * event id of the Lead event, shared with the server-side Conversions API
 * event so Meta counts the lead once.
 */
/**
 * Each step shown and each step completed (owner, 2026-12-15: drop-off per
 * step): the cookieless step counter for everyone, Clarity with statistics
 * consent, and Meta (views only) with marketing consent.
 */
function onStepChange(stepId: string, stepNumber: number) {
  trackStepViewed(stepId, stepNumber);
  countStepViewed(stepId);
  clarityEvent(`step_${stepId}_viewed`);
}

function onStepComplete(stepId: string) {
  countStepCompleted(stepId);
  clarityEvent(`step_${stepId}_completed`);
}

export function QuoteForm({ config }: { config: FormConfig }) {
  const router = useRouter();
  const [submissionId] = useState(() => crypto.randomUUID());

  async function submit(values: FormValues): Promise<string | undefined> {
    let response: Response;
    try {
      response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId,
          values,
          attribution: getAttribution(),
          // The ad click, for when the _fbc cookie could not be set.
          fbc: fbcFromClickId(),
          consentVersions: shownConsentVersions(),
        }),
      });
    } catch {
      return "Vi kunne ikke få forbindelse. Tjek din internetforbindelse, og prøv igen.";
    }

    if (response.ok) {
      const name = splitFullName(values.fullName);
      const body = (await response.json().catch(() => ({}))) as { receiptEmail?: boolean };
      // For the receipt on the thank-you page only: sessionStorage, read and
      // removed there, never in the URL.
      const receipt: StoredReceipt = {
        reference: receiptReference(submissionId),
        submittedAt: new Date().toISOString(),
        firstName: name.firstName,
        phone: String(values.phone ?? ""),
        email: String(values.email ?? ""),
        insuranceTypes: getSelectedTypes(values),
        receiptEmail: body.receiptEmail === true,
        submissionId,
      };
      try {
        sessionStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify(receipt));
      } catch {
        // Private mode or storage blocked: the page shows a general thank you.
      }
      const types = getSelectedTypes(values);
      trackLead(submissionId, types, leadValueDkk(types, Boolean(values.searchReason)), {
        email: String(values.email ?? ""),
        phone: String(values.phone ?? ""),
        firstName: name.firstName,
        lastName: name.lastName,
        postalCode: String(values.postalCode ?? ""),
        city: String(values.city ?? ""),
      });
      const lastStepId = config.steps[config.steps.length - 1].id;
      onStepComplete(lastStepId);
      countSubmitted(lastStepId);
      clearDraft();
      router.push("/tilbud/tak");
      return undefined;
    }

    const body = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    return body.error ?? "Vi kunne ikke sende din forespørgsel. Prøv igen om lidt.";
  }

  return (
    <FormWizard
      config={config}
      onComplete={submit}
      onStepChange={onStepChange}
      onStepComplete={onStepComplete}
    />
  );
}
