import { ArrowRightIcon } from "lucide-react";

import { QuoteLink } from "@/components/quote-link";
import { Button } from "@/components/ui/button";

/** Closing call to action on marketing pages. */
export function CtaBand({
  title,
  text,
  href = "/tilbud",
  label = "Få tilbud",
}: {
  title: string;
  text: string;
  href?: string;
  label?: string;
}) {
  return (
    // A rounded card inset from the edges, like the footer card below it
    // (after saphe.com), so the two blue blocks read as separate cards.
    <section className="page-container pt-4">
      <div className="section-panel bg-primary text-primary-foreground">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {title}
            </h2>
            <p className="opacity-90">{text}</p>
          </div>
          {/* Light button: the band is the brand blue, so the usual cta button would vanish into it. */}
          <Button asChild size="lg" variant="secondary" className="w-full font-semibold sm:w-auto">
            <QuoteLink href={href}>
              {label}
              <ArrowRightIcon aria-hidden />
            </QuoteLink>
          </Button>
        </div>
      </div>
    </section>
  );
}
