import { ArrowRightIcon } from "lucide-react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { QuoteLink } from "@/components/quote-link";
import { Button } from "@/components/ui/button";

/**
 * Calling around yourself versus one form with us (owner, 2026-12-15). Only
 * what holds for our flow: one form, about 2 minutes, free,
 * you choose. No percentages or amounts. It compares two ways of getting
 * offers, never insurers or products (CLAUDE.md rule 7), and the customer
 * compares the offers, not us.
 */
const ROWS = [
  { label: "Formularer og opkald", self: "Et opkald til hvert selskab", us: "Én formular" },
  { label: "Tid", self: "Du fortæller det hele igen hver gang", us: "Ca. 2 minutter" },
  { label: "Tilbud", self: "Dem, du selv når at ringe efter", us: "Tilbud fra de partnere, der modtager forespørgslen" },
  { label: "Hvem sammenligner", self: "Dig", us: "Dig, men tilbuddene kommer til dig" },
  { label: "Pris for dig", self: "Gratis, men det koster din tid", us: "Gratis" },
] as const;

export function ComparisonTable() {
  return (
    <section aria-labelledby="ringe-rundt" className="page-container py-section">
      <SectionHeading id="ringe-rundt" title="Ringe rundt selv eller én formular?" />
      <div className="mt-8 overflow-hidden rounded-2xl border bg-card">
        <table className="w-full text-left text-sm sm:text-base">
          <thead>
            <tr className="border-b">
              <th scope="col" className="w-[28%] p-3 sm:p-4">
                <span className="sr-only">Hvad</span>
              </th>
              <th scope="col" className="p-3 font-semibold text-muted-foreground sm:p-4">
                Ringe rundt selv
              </th>
              <th scope="col" className="bg-accent p-3 font-semibold sm:p-4">
                Bliv Godt Forsikret
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label} className="border-b last:border-b-0">
                <th scope="row" className="p-3 align-top font-medium sm:p-4">
                  {row.label}
                </th>
                <td className="p-3 align-top text-muted-foreground sm:p-4">{row.self}</td>
                <td className="bg-accent p-3 align-top font-medium sm:p-4">{row.us}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button asChild size="lg" variant="cta" className="mt-6 w-full sm:w-auto">
        <QuoteLink href="/tilbud">
          Få mine tilbud
          <ArrowRightIcon aria-hidden />
        </QuoteLink>
      </Button>
    </section>
  );
}
