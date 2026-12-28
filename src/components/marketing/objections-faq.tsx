import { ChevronDownIcon } from "lucide-react";

import { LinkedText } from "@/components/marketing/linked-text";
import { SectionHeading } from "@/components/marketing/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { COMPANY } from "@/config/site";
import { faqPageSchema } from "@/lib/seo/structured-data";

/**
 * What people ask before they send (owner, 2026-12-15 and 2026-12-28), as an
 * accordion. The FAQPage markup is built from the same answers, so it always
 * matches what the page shows. Answers may hold [anchor](/path) links.
 */
const OBJECTIONS: readonly { question: string; answer: string }[] = [
  {
    question: "Bliver jeg ringet ned af sælgere?",
    answer: "Nej. Du bliver kontaktet om dine tilbud, og siger du nej tak, stopper det.",
  },
  {
    question: "Koster det noget?",
    answer: "Nej, det er gratis for dig.",
  },
  {
    question: "Skal jeg skifte?",
    answer: "Nej. Du får tilbud og bestemmer selv.",
  },
  {
    question: "Hvem får mine data?",
    answer: `Kun de forsikringsselskaber og formidlere, der giver dig tilbud. Se [hvem de er](/partnere) og læs [privatlivspolitikken](/privatlivspolitik). Bag Bliv Godt Forsikret står ${COMPANY.name} i Aarhus. CVR-nummeret står nederst på siden.`,
  },
  {
    question: "Hvordan sammenligner jeg forsikringer?",
    answer:
      "Sammenlign tilbud med samme dækning og samme selvrisiko, og se på prisen for et helt år med gebyrer. Tjek også tilvalg og undtagelser, for et billigere tilbud kan dække mindre.",
  },
  {
    question: "Kan jeg få tilbud på flere forsikringer på én gang?",
    answer:
      "Ja. Vælg alle de forsikringer, du vil have tilbud på, så svarer du på spørgsmålene i den samme formular.",
  },
  {
    question: "Skal jeg selv opsige min gamle forsikring?",
    answer:
      "Som regel ikke. Siger du ja til et tilbud, sørger det nye selskab normalt for at opsige den gamle. Opsig den ikke selv, før den nye er på plads.",
  },
];

export function ObjectionsFaq() {
  return (
    <section aria-labelledby="spoergsmaal" className="page-container py-section">
      <JsonLd data={faqPageSchema(OBJECTIONS)} />
      <div className="grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-12">
        <SectionHeading id="spoergsmaal" title="Det spørger folk om" />
        <div className="space-y-3">
          {OBJECTIONS.map(({ question, answer }) => (
            <details key={question} className="group rounded-2xl border border-border-control bg-card transition-colors hover:border-muted-foreground">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-6 py-3 font-medium [&::-webkit-details-marker]:hidden">
                {question}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-brand">
                  <ChevronDownIcon aria-hidden className="size-4 transition-transform group-open:rotate-180" />
                </span>
              </summary>
              <p className="px-6 pb-6 text-muted-foreground">
                <LinkedText text={answer} />
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
