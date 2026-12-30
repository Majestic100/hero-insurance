import { ArrowRightIcon, CheckIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { QuoteLink } from "@/components/quote-link";
import { Button } from "@/components/ui/button";

/**
 * Why use us (owner, 2026-12-15): what staying put costs you, set against
 * what you get with us. The "cost" points are the KFST facts used on the
 * guide pages (cited below the cards). The figures are the owner's and are
 * documented (CLAUDE.md, "Claims and numbers are documented"). General facts
 * only, never advice to switch (CLAUDE.md rule 7).
 */
const STAYING: ReactNode[] = [
  <>Din pris <strong className="font-semibold text-foreground">stiger ofte hvert år</strong>, også uden skader</>,
  <>Som fast kunde <strong className="font-semibold text-foreground">betaler du ofte mere</strong> end en ny kunde</>,
  <>Din dækning <strong className="font-semibold text-foreground">passer måske ikke længere</strong> til dit liv</>,
  <>Du går måske glip af <strong className="font-semibold text-foreground">samlerabat</strong></>,
  <>Du skal selv ringe rundt for at finde noget bedre</>,
];

/** Short enough for one line each on a phone (owner, 2026-12-30: less clutter). */
const STATS = [
  { value: "2 ud af 3", label: "sparer penge" },
  { value: "90 %", label: "sparer, når de skifter" },
  { value: "65 %", label: "får en bedre dækning" },
];

const WITH: ReactNode[] = [
  <>Du siger selv <strong className="font-semibold">ja eller nej</strong></>,
  <>Hurtigt, nemt, sikkert og <strong className="font-semibold">gratis</strong></>,
];

/** What staying put costs versus what you get with us. */
export function BenefitsSection() {
  return (
    <section aria-labelledby="det-faar-du" className="page-container py-section">
      <div>
        <SectionHeading
          id="det-faar-du"
          title="Hvorfor vælger danskere at bruge Bliv Godt Forsikret?"
          intro="Bliver du bare, hvor du er, betaler du måske for meget. Uden at vide det."
        />

        <div className="mt-12 grid gap-gutter md:grid-cols-2 md:items-start">
          <div className="rounded-2xl border bg-card p-6 sm:p-8">
            <h3 className="text-lg font-semibold">Hvis du bliver, hvor du er</h3>
            <ul className="mt-6 space-y-4">
              {STAYING.map((text, i) => (
                <li key={i} className="flex gap-3 text-muted-foreground">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive-soft text-destructive">
                    <XIcon aria-hidden className="size-3.5" strokeWidth={3} />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border-2 border-primary bg-card p-6 sm:p-8">
            <h3 className="text-lg font-semibold">Med Bliv Godt Forsikret</h3>
            {/* The rows share one number column, sized by the widest number, so
                no number wraps and every label starts at the same place. */}
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 border-b sm:gap-x-6">
              {STATS.map(({ value, label }) => (
                <div key={value} className="col-span-2 grid grid-cols-subgrid items-baseline border-t py-3 first:border-t-0">
                  <dt className="font-heading text-2xl font-semibold whitespace-nowrap tabular-nums">{value}</dt>
                  <dd className="text-muted-foreground">{label}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-6 space-y-4">
              {WITH.map((text, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                    <CheckIcon aria-hidden className="size-3.5" strokeWidth={3} />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <Button asChild size="lg" variant="cta" className="mt-8 w-full sm:w-auto">
              <QuoteLink href="/tilbud">
                Se, hvad du kan få
                <ArrowRightIcon aria-hidden />
              </QuoteLink>
            </Button>
          </div>
        </div>

        {/* No source line on the homepage (owner, 2026-12-15); the
            guide pages still name KFST. */}
      </div>
    </section>
  );
}
