import { ChevronDownIcon } from "lucide-react";
import Link from "next/link";

import { SectionHeading } from "@/components/marketing/section-heading";

export type FaqItem = { question: string; answer: string };

/**
 * Questions and answers. Native <details>, works without JavaScript. On
 * desktop the heading sits to the left of the questions.
 */
export function FaqList({
  items,
  title = "Spørgsmål og svar",
}: {
  items: readonly FaqItem[];
  title?: string;
}) {
  return (
    <section aria-labelledby="faq" className="mx-auto w-full max-w-5xl px-4 py-16 sm:py-24">
      <div className="grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-12">
        <div>
          <SectionHeading id="faq" title={title} />
          <p className="mt-4 text-muted-foreground">
            Fandt du ikke svaret?{" "}
            <Link href="/kontakt" className="font-medium text-brand underline underline-offset-4">
              Skriv til os
            </Link>
          </p>
        </div>
        <div className="space-y-3">
          {items.map(({ question, answer }) => (
            <details key={question} className="group rounded-2xl border border-border-control bg-card shadow-sm transition-colors hover:border-muted-foreground">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-medium [&::-webkit-details-marker]:hidden">
                {question}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-brand">
                  <ChevronDownIcon aria-hidden className="size-4 transition-transform group-open:rotate-180" />
                </span>
              </summary>
              <p className="px-5 pb-5 text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
