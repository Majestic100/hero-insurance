import { ScaleIcon } from "lucide-react";
import Link from "next/link";

import { BenefitsSection, TipsSection } from "@/components/marketing/benefits-section";
import { ChallengesSection } from "@/components/marketing/challenges-section";
import { FaqList, type FaqItem } from "@/components/marketing/faq-list";
import { InsurancePicker } from "@/components/marketing/insurance-picker";
import { ReviewsSection } from "@/components/marketing/reviews-section";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { SectionHeading } from "@/components/marketing/section-heading";
import { UspHighlights } from "@/components/marketing/usp-highlights";
import { SAVINGS_CLAIM, SAVINGS_UP_TO_KR } from "@/config/site";

// Copy reviewed by the owner and legal (docs/huskeliste.md). Only claims we
// can document: no invented numbers, ratings or testimonials.

const FAQ: FaqItem[] = [
  {
    question: "Koster det noget?",
    answer:
      "Nej. Det er gratis for dig og helt uforpligtende. Du bestemmer selv, om du vil tage imod et tilbud.",
  },
  {
    question: "Hvem kontakter mig?",
    answer:
      "De forsikringsselskaber og forsikringsformidlere, du giver samtykke til, kontakter dig på telefon eller e-mail med et tilbud. Vi sender ikke din forespørgsel til andre.",
  },
  {
    question: "Hvilke oplysninger skal jeg give?",
    answer:
      "Kun det, selskaberne skal bruge for at give en pris: fx din adresse, dit fødselsår og oplysninger om bilen eller boligen. Vi spørger aldrig om dit helbred.",
  },
  {
    question: "Hvad sker der med mine oplysninger?",
    answer:
      "Vi gemmer dem i EU og sender dem kun til de selskaber, du giver samtykke til. Har du sagt ja til marketingcookies, sender vi også dine kontaktoplysninger i hashet form til Meta, så vi kan måle vores annoncer. Du kan læse mere i vores privatlivspolitik.",
  },
];

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero: tick one or more types, then the form opens at the first. */}
      {/* The hero runs up under the floating header, as on saphe.com. */}
      <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
        <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-16">
          <div>
            <div className="max-w-2xl space-y-4 lg:max-w-none">
              {/* Headline after the four U's (owner, 2026-12-03): ultra
                  specific (the documented kroner amount, "op til 3"), unique
                  (one form for all types), urgent (what waiting costs). The
                  urgency is only the documented maximum per month, never a
                  fake deadline, and keeps "op til". */}
              <h1 className="font-heading text-4xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-6xl">
                {SAVINGS_CLAIM} på dine forsikringer
              </h1>
              <p className="text-xl font-semibold text-brand sm:text-2xl">
                Hver måned, du venter, kan koste dig op til{" "}
                {Math.round(SAVINGS_UP_TO_KR / 12).toLocaleString("da-DK")} kr.
              </p>
              <p className="text-lg text-muted-foreground">
                Vælg dine forsikringer, og udfyld én formular på få minutter.
                Op til 3 forsikringsselskaber og formidlere giver dig et tilbud.
              </p>
            </div>

            <div className="mt-8">
              <InsurancePicker />
            </div>
          </div>
        </div>
      </section>

      <UspHighlights />

      {/* Sections in story order (owner, 2026-12-01: the page felt flat):
          the problem, how it works, what you get, tips, why we exist,
          reviews, questions. White sections alternate with blue cards. */}
      <ChallengesSection />

      <HowItWorks />

      <BenefitsSection />

      <TipsSection />

      {/* Mission. Never "we find the right insurance for you": that is
          advice (CLAUDE.md rule 7). The user chooses. */}
      <section aria-labelledby="mission" className="mx-auto w-full max-w-5xl px-4 pt-16 sm:pt-24">
        <div className="flex flex-col items-center text-center">
          <span className="mb-6 flex size-14 items-center justify-center rounded-full bg-secondary text-brand">
            <ScaleIcon aria-hidden className="size-7" />
          </span>
          <SectionHeading
            id="mission"
            align="center"
            eyebrow="Vores mission"
            title="Du har ret til at kende dine muligheder"
            intro={
              <>
                Vi vil ændre den måde, danskerne får tilbud på forsikringer. I
                dag skal du ringe rundt og fortælle det samme igen og igen, og
                derfor bliver mange hængende i forsikringer, der ikke længere
                passer til deres liv. Hos os udfylder du én formular, og
                selskaberne kommer til dig. Du vælger selv.
              </>
            }
          />
          <Link
            href="/om-os"
            className="mt-6 inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4"
          >
            Læs mere om os
          </Link>
        </div>
      </section>

      <ReviewsSection />

      <FaqList items={FAQ} />
    </main>
  );
}
