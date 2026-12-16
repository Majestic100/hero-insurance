import { PhoneIncomingIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { Button } from "@/components/ui/button";
import {
  INSURANCE_TYPE_INFO,
  INSURANCE_TYPES,
} from "@/config/forms/insurance-types";
import { RECEIPT_STEPS } from "@/lib/leads/receipt";

import { ReceiptView } from "./receipt-view";

export const metadata: Metadata = {
  title: "Tak for din forespørgsel",
  robots: { index: false },
};

/**
 * Shown after a lead has been saved. The tip about unknown numbers matters:
 * a lead the partner cannot reach is worth nothing to them (or to Meta).
 */
export default function ThankYouPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-4 py-12 sm:py-16">
      <ReceiptView />

      <h2 className="font-heading text-xl font-semibold tracking-tight">Det sker nu</h2>
      <ol className="space-y-4">
        {RECEIPT_STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-white">
              {index + 1}
            </span>
            <div>
              <h3 className="font-semibold">{step.title}</h3>
              <p className="text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex gap-3 rounded-2xl border bg-cream p-4">
        <PhoneIncomingIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-foreground" />
        <p>
          <strong>Tag telefonen, også fra ukendte numre.</strong> Selskaberne
          ringer ofte, når de giver dig et tilbud. Hold også øje med din
          indbakke og spam-mappen.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="font-semibold">Vil du have tilbud på flere forsikringer?</h2>
        <ul className="flex flex-wrap gap-2">
          {INSURANCE_TYPES.map((type) => {
            const Icon = INSURANCE_ICONS[type];
            return (
              <li key={type}>
                <Link
                  href={`/tilbud?forsikring=${INSURANCE_TYPE_INFO[type].slug}`}
                  className="flex min-h-11 items-center gap-2 rounded-full border border-border-control px-4 text-sm font-medium text-brand transition-colors hover:border-brand"
                >
                  <Icon aria-hidden className="size-4 text-brand" />
                  {INSURANCE_TYPE_INFO[type].shortLabel}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <Button asChild variant="outline" size="lg" className="w-full sm:w-auto sm:self-start">
        <Link href="/">Til forsiden</Link>
      </Button>
    </main>
  );
}
