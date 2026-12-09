import { CheckCircle2Icon, TriangleAlertIcon } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { INSURANCE_TYPE_INFO, isInsuranceType } from "@/config/forms/insurance-types";
import { SITE } from "@/config/site";
import type { OutcomeStatus } from "@/lib/delivery/outcomes";
import { findStatusDelivery, type StatusDelivery } from "@/lib/delivery/partner-status";
import {
  findStatusChoice,
  MAX_NOTE_LENGTH,
  PARTNER_STATUS_LABELS,
  STATUS_CHOICES,
} from "@/lib/delivery/status-link";

/**
 * /partner/status?t=<token>&valg=<choice>: where the status buttons in the
 * partner e-mail lead. Shows the lead's reference and a confirmation form
 * with the clicked choice selected; only the POST from the form saves it
 * (/api/partner/status), so mail scanners that open links change nothing.
 * No login: the signed token is the key (src/lib/delivery/status-link.ts).
 * No personal data on the page, not indexed, and no referrer, so the
 * token never leaves it.
 */
export const metadata: Metadata = {
  title: "Opdater status på lead",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function PartnerStatusPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8 sm:py-12">
      <Suspense fallback={<p className="text-muted-foreground">Henter lead ...</p>}>
        <StatusView searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

const danishDate = (iso: string) =>
  new Date(iso).toLocaleString("da-DK", {
    timeZone: "Europe/Copenhagen",
    dateStyle: "long",
    timeStyle: "short",
  });

async function StatusView({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const query = await searchParams;
  const token = first(query.t) ?? "";

  let delivery: StatusDelivery | null;
  try {
    delivery = await findStatusDelivery(token);
  } catch {
    return (
      <Notice title="Noget gik galt">
        Vi kunne ikke hente leadet lige nu. Prøv igen om lidt.
      </Notice>
    );
  }
  if (!delivery) {
    return (
      <Notice title="Linket virker ikke">
        Linket er ugyldigt eller udløbet. Skriv til {SITE.email}, hvis du vil opdatere et lead.
      </Notice>
    );
  }

  const saved = findStatusChoice(first(query.gemt));
  const selected = saved ?? findStatusChoice(first(query.valg));
  const current = delivery.partner_status
    ? PARTNER_STATUS_LABELS[delivery.partner_status as OutcomeStatus] ?? delivery.partner_status
    : undefined;
  const types = delivery.insurance_types
    .map((type) => (isInsuranceType(type) ? INSURANCE_TYPE_INFO[type].label : type))
    .join(", ");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-muted-foreground">
          Lead ref. {delivery.id.slice(0, 8)}
        </p>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">Opdater status</h1>
        <p className="text-muted-foreground">
          {types}. Sendt til jer {danishDate(delivery.sent_at ?? delivery.created_at)}.
        </p>
      </div>

      {saved ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg bg-success-soft p-4 text-foreground"
        >
          <CheckCircle2Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
          <p>
            <strong>Tak, status er gemt: {saved.label}.</strong> Du kan ændre den igen her eller
            via knapperne i e-mailen.
          </p>
        </div>
      ) : current ? (
        <p className="text-foreground">
          Nuværende status: <strong>{current}</strong>
          {delivery.partner_status_at ? ` (${danishDate(delivery.partner_status_at)})` : ""}
        </p>
      ) : null}

      <form method="post" action="/api/partner/status" className="group flex flex-col gap-5">
        <input type="hidden" name="token" value={token} />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-medium">Hvordan gik det med kunden?</legend>
          {STATUS_CHOICES.map((item) => (
            <label
              key={item.choice}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-border-control bg-card px-4 py-3 has-[:checked]:border-brand has-[:checked]:bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2"
            >
              <input
                type="radio"
                name="valg"
                value={item.choice}
                defaultChecked={selected?.choice === item.choice}
                required
                className="size-5 accent-brand focus-visible:outline-none"
              />
              <span className="font-medium">{item.label}</span>
            </label>
          ))}
        </fieldset>

        <div className="hidden flex-col gap-2 group-has-[input[value=daarligt]:checked]:flex">
          <label htmlFor="note" className="font-medium">
            Hvorfor var leadet dårligt? <span className="font-normal text-muted-foreground">(valgfrit)</span>
          </label>
          <textarea
            id="note"
            name="note"
            rows={3}
            maxLength={MAX_NOTE_LENGTH}
            defaultValue={delivery.partner_status === "invalid" ? (delivery.partner_note ?? "") : ""}
            placeholder="F.eks. forkert telefonnummer, ville ikke kontaktes"
            className="rounded-lg border border-border-control bg-card px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          <p className="text-sm text-muted-foreground">
            Skriv ikke kundens personoplysninger her.
          </p>
        </div>

        <Button type="submit" variant="cta" className="h-12 text-base">
          Gem status
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        Status bruges til at forbedre kvaliteten af de leads, I får fra {SITE.name}.
      </p>
    </div>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <TriangleAlertIcon aria-hidden className="size-6 text-warning" />
        <h1 className="font-heading text-2xl font-semibold">{title}</h1>
      </div>
      <p className="text-muted-foreground">{children}</p>
    </div>
  );
}
