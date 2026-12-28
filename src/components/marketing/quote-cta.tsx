import { ArrowRightIcon } from "lucide-react";

import { QuoteLink } from "@/components/quote-link";
import { Button } from "@/components/ui/button";

/** Said next to every button that opens the form with insurances already chosen. */
export const ADJUST_IN_FORM = "Du kan tilføje eller fjerne forsikringer i formularen.";

/** The button to the form, with the line about changing the choice below it. */
export function QuoteCta({
  href,
  label = "Få tilbud",
  className,
}: {
  href: string;
  label?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      {/* The longer labels wrap on small phones instead of widening the page. */}
      <Button
        asChild
        size="lg"
        variant="cta"
        className="h-auto min-h-12 w-full py-2.5 text-center whitespace-normal sm:w-auto"
      >
        <QuoteLink href={href}>
          {label}
          <ArrowRightIcon aria-hidden />
        </QuoteLink>
      </Button>
      <p className="mt-3 text-base text-muted-foreground">Gratis og uforpligtende. {ADJUST_IN_FORM}</p>
    </div>
  );
}
