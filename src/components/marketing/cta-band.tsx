import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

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
    <section className="px-2 pt-2 sm:px-4 sm:pt-4">
      <div className="rounded-[28px] bg-primary text-primary-foreground">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-14">
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {title}
            </h2>
            <p className="opacity-90">{text}</p>
          </div>
          {/* Light button: the band is the brand blue, so the usual cta button would vanish into it. */}
          <Button asChild size="lg" variant="secondary" className="h-12 w-full text-base font-semibold sm:w-auto sm:px-8">
            <Link href={href}>
              {label}
              <ArrowRightIcon aria-hidden />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
