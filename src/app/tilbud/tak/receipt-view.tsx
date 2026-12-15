"use client";

import { CheckCircle2Icon, MailCheckIcon } from "lucide-react";
import { useSyncExternalStore } from "react";

import { SITE } from "@/config/site";
import { takeStoredReceipt, type StoredReceipt } from "@/lib/form/receipt-storage";
import { formatDanishTime, insuranceLabels } from "@/lib/leads/receipt";
import { SearchReasonQuestion } from "./search-reason-question";

// The receipt is taken out of sessionStorage once and kept here, so a
// re-render shows the same receipt and a reload shows the general thank you.
let cached: StoredReceipt | null = null;
function getSnapshot(): StoredReceipt | null {
  const fresh = takeStoredReceipt();
  if (fresh) cached = fresh;
  return cached;
}
const subscribe = () => () => {};
const getServerSnapshot = () => null;

/**
 * The heading and the receipt. Without a stored receipt (reload, another
 * tab, storage blocked) it shows a general thank you.
 */
export function ReceiptView() {
  const receipt = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const rows: [string, string][] = receipt
    ? [
        ["Referencenummer", receipt.reference],
        ["Sendt", formatDanishTime(receipt.submittedAt)],
        ["Forsikringer", insuranceLabels(receipt.insuranceTypes).join(", ")],
        ["Telefon", receipt.phone],
        ["E-mail", receipt.email],
      ].filter((row): row is [string, string] => Boolean(row[1]))
    : [];

  return (
    <>
      <div className="space-y-3">
        {/* A status, so the status colour (colour brief, 2026-12-09). */}
        <span className="flex size-16 items-center justify-center rounded-full bg-success-soft">
          <CheckCircle2Icon aria-hidden className="size-10 text-success" />
        </span>
        <h1 data-clarity-mask="true" className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight sm:text-4xl">
          {receipt?.firstName ? `Tak, ${receipt.firstName}` : "Tak for din forespørgsel"}
        </h1>
        <p className="text-lg text-muted-foreground">
          Vi har modtaget din forespørgsel. Her er din kvittering, og hvad der sker nu.
        </p>
      </div>

      {receipt ? (
        // data-clarity-mask: the name and contact details stay out of Clarity.
        <section aria-labelledby="kvittering" data-clarity-mask="true" className="rounded-2xl border bg-card p-5">
          <h2 id="kvittering" className="font-semibold">
            Kvittering
          </h2>
          <dl className="mt-3 divide-y text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:gap-4">
                <dt className="text-muted-foreground sm:w-36 sm:shrink-0">{label}</dt>
                <dd className="font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted-foreground">
            Er telefonnummer eller e-mail forkert? Skriv til{" "}
            <a href={`mailto:${SITE.email}?subject=Ref.%20${receipt.reference}`} className="font-medium text-brand underline underline-offset-4">
              {SITE.email}
            </a>{" "}
            med dit referencenummer, så retter vi det.
          </p>
          {receipt.receiptEmail ? (
            <p className="mt-3 flex items-center gap-2 text-sm">
              <MailCheckIcon aria-hidden className="size-4 shrink-0 text-foreground" />
              Vi har også sendt kvitteringen til din e-mail.
            </p>
          ) : null}
        </section>
      ) : null}
      {receipt?.submissionId ? <SearchReasonQuestion submissionId={receipt.submissionId} /> : null}
    </>
  );
}
