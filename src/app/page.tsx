import { ScaleIcon } from "lucide-react";
import Link from "next/link";

import { BenefitsSection, TipsSection } from "@/components/marketing/benefits-section";
import { FaqList } from "@/components/marketing/faq-list";
import { InsurancePicker } from "@/components/marketing/insurance-picker";
import { LifeEventsSection } from "@/components/marketing/life-events-section";
import { ReviewsSection } from "@/components/marketing/reviews-section";
import { RotatingSavings } from "@/components/marketing/rotating-savings";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { SectionHeading } from "@/components/marketing/section-heading";
import { UspHighlights } from "@/components/marketing/usp-highlights";
import { HOME_FAQ } from "@/config/faq";
import { SAVINGS_UP_TO_KR } from "@/config/site";
import { pageMetadata } from "@/lib/seo/page-metadata";

/** Title and description are the site defaults. */
export const metadata = pageMetadata({ path: "/" });

// Copy reviewed by the owner and legal (docs/huskeliste.md). Only claims we
// can document: no invented numbers, ratings or testimonials.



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
                <RotatingSavings /> på dine forsikringer
              </h1>
              <p className="text-xl font-semibold text-foreground sm:text-2xl">
                Hver måned, du venter, kan koste dig op til{" "}
                {Math.round(SAVINGS_UP_TO_KR / 12).toLocaleString("da-DK")} kr.
              </p>
              {/* Opens with the "why" for problem-aware visitors (ICP doc,
                  2026-12-08): automatic yearly increases and the loyalty
                  margin, both documented by KFST (config/guides.ts). */}
              <p className="text-lg text-muted-foreground">
                Din forsikring kan blive dyrere hvert år. Også selvom du ikke
                har haft en skade{" "}
                {/* The system emoji: Apple's on iPhone and Mac. Apple's
                    images may not be shipped as files. Hidden from screen
                    readers, which would read out its name. */}
                <span aria-hidden>🤷</span> Har du haft samme selskab i mange
                år? Så betaler du ofte mere end en ny kunde.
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
          shortcuts from life events (owner, 2026-12-08), how it works, what
          you get, tips, why we exist, reviews, questions. White sections alternate with blue cards. */}
      <LifeEventsSection />

      <HowItWorks />

      <BenefitsSection />

      <TipsSection />

      {/* Mission. Never "we find the right insurance for you": that is
          advice (CLAUDE.md rule 7). The user chooses. */}
      <section aria-labelledby="mission" className="mx-auto w-full max-w-5xl px-4 pt-16 sm:pt-24">
        <div className="flex flex-col items-center text-center">
          <span className="mb-6 flex size-14 items-center justify-center rounded-full bg-secondary text-foreground">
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

      <FaqList items={HOME_FAQ} />
    </main>
  );
}
