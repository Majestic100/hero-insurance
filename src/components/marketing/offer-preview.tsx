import { ArrowRightIcon, CheckIcon } from "lucide-react";
import Link from "next/link";

import { SectionHeading } from "@/components/marketing/section-heading";
import { Button } from "@/components/ui/button";
import { PARTNER_CALL_TIMEFRAME } from "@/config/site";

/**
 * What happens after sending (owner, 2026-12-15), with a mock offer marked
 * "Eksempel". The mock has no insurer, logo or amount: grey bars stand in
 * for the values, so we never show a price or a product (CLAUDE.md rule 7).
 * The call time shows only once PARTNER_CALL_TIMEFRAME is filled in.
 */
const STEPS = [
  { title: "Bekræftelse med det samme", text: "På skærmen og på e-mail." },
  {
    title: "En rådgiver ringer dig op",
    text: PARTNER_CALL_TIMEFRAME
      ? `Fra et forsikringsselskab eller en formidler, ${PARTNER_CALL_TIMEFRAME}.`
      : "Fra et forsikringsselskab eller en formidler.",
  },
  { title: "Du får dit tilbud", text: "Og du bestemmer selv, om du vil skifte." },
];

const FIELDS = ["Dækning", "Selvrisiko", "Årspris"];

export function OfferPreview() {
  return (
    <section aria-labelledby="dit-tilbud" className="px-4">
      <div className="mx-auto w-full max-w-6xl rounded-[28px] bg-secondary px-5 py-10 sm:px-10 sm:py-16 lg:px-12 grid gap-8 md:grid-cols-2 md:items-center md:gap-12">
        <div>
          <SectionHeading id="dit-tilbud" title="Sådan ser dit tilbud ud" />
          <ol className="mt-6 space-y-3 sm:space-y-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{step.title}</p>
                  <p className="text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 font-medium">Ingen sælgere ringer dig ned. Siger du nej tak, stopper det der.</p>
          <Button asChild size="lg" variant="cta" className="mt-6 h-12 w-full text-base sm:w-auto sm:px-8">
            <Link href="/tilbud">
              Få mine tilbud
              <ArrowRightIcon aria-hidden />
            </Link>
          </Button>
        </div>

        {/* The mock offer. Decorative values; the label says it is an example. */}
        <figure className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
          <figcaption className="flex items-center justify-between gap-3">
            <span className="font-semibold">Dit tilbud</span>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">Eksempel</span>
          </figcaption>
          <dl className="mt-3 divide-y sm:mt-5">
            {FIELDS.map((field, i) => (
              <div key={field} className="flex items-center justify-between gap-4 py-2.5 sm:py-3">
                <dt className="text-muted-foreground">{field}</dt>
                <dd aria-label="Udfyldes i dit tilbud" className={`h-3.5 rounded-full bg-muted ${i === 0 ? "w-32" : i === 1 ? "w-20" : "w-24"}`} />
              </div>
            ))}
          </dl>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground sm:mt-4">
            <CheckIcon aria-hidden className="size-4 text-success" />
            Du siger selv ja eller nej
          </p>
        </figure>
      </div>
    </section>
  );
}
