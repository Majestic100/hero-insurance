import { ChevronDownIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { COMPANY } from "@/config/site";

/**
 * The four worries people have before they send (owner, 2026-12-15), as an
 * accordion with FAQPage markup. `text` is the plain answer for the markup;
 * `answer` is what the page shows, with links.
 */
export const OBJECTIONS: readonly { question: string; text: string; answer: ReactNode }[] = [
  {
    question: "Bliver jeg ringet ned af sælgere?",
    text: "Nej. Du bliver kontaktet om dine tilbud, og siger du nej tak, stopper det.",
    answer: "Nej. Du bliver kontaktet om dine tilbud, og siger du nej tak, stopper det.",
  },
  {
    question: "Koster det noget?",
    text: "Nej, det er gratis for dig.",
    answer: "Nej, det er gratis for dig.",
  },
  {
    question: "Skal jeg skifte?",
    text: "Nej. Du får tilbud og bestemmer selv.",
    answer: "Nej. Du får tilbud og bestemmer selv.",
  },
  {
    question: "Hvem får mine data?",
    text: `Kun de forsikringsselskaber og formidlere, der giver dig tilbud. Du kan se dem under Partnere og læse mere i privatlivspolitikken. Bag Bliv Godt Forsikret står ${COMPANY.name} i Aarhus. CVR-nummeret står nederst på siden.`,
    answer: (
      <>
        Kun de forsikringsselskaber og formidlere, der giver dig tilbud. Se{" "}
        <Link href="/partnere" className="font-medium text-brand underline underline-offset-4">
          hvem de er
        </Link>{" "}
        og læs{" "}
        <Link href="/privatlivspolitik" className="font-medium text-brand underline underline-offset-4">
          privatlivspolitikken
        </Link>
        . Bag Bliv Godt Forsikret står {COMPANY.name} i Aarhus. CVR-nummeret står nederst på siden.
      </>
    ),
  },
];

export function ObjectionsFaq() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: OBJECTIONS.map(({ question, text }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text },
    })),
  };
  return (
    <section aria-labelledby="spoergsmaal" className="mx-auto w-full max-w-5xl px-4 py-14 sm:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <div className="grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-12">
        <SectionHeading id="spoergsmaal" title="Det spørger folk om" />
        <div className="space-y-3">
          {OBJECTIONS.map(({ question, answer }) => (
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
