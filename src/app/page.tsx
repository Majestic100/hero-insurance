import { BenefitsSection } from "@/components/marketing/benefits-section";
import { ComparisonTable } from "@/components/marketing/comparison-table";
import { CustomerCases } from "@/components/marketing/customer-cases";
import { FinalCta } from "@/components/marketing/final-cta";
import { InsurancePicker } from "@/components/marketing/insurance-picker";
import { BundleDiscount, CompareInsurances, InsuranceTypeLinks } from "@/components/marketing/home-guide";
import { ObjectionsFaq } from "@/components/marketing/objections-faq";
import { OfferPreview } from "@/components/marketing/offer-preview";
import { PriceCheck } from "@/components/marketing/price-check";
import { SavingsHeadline } from "@/components/marketing/savings-headline";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { UspHighlights } from "@/components/marketing/usp-highlights";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { siteSchema } from "@/lib/seo/structured-data";

// The visitor compares the offers, never us (CLAUDE.md rule 7).
export const metadata = pageMetadata({
  path: "/",
  title: "Sammenlign forsikringer: få tilbud på dine forsikringer",
  brandInTitle: false,
  description:
    "Sammenlign forsikringer ved at få tilbud på bil, indbo, hus og flere forsikringer i én formular. Gratis og uforpligtende. Du bestemmer selv.",
});

// Copy reviewed by the owner and legal (docs/huskeliste.md). Only claims we
// can document: no invented numbers, ratings or testimonials.



export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <JsonLd data={siteSchema()} />
      {/* Hero: tick one or more types, then the form opens at the first. */}
      {/* The hero runs up under the floating header, as on saphe.com. */}
      <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
        <div className="page-container py-12 sm:py-16 lg:pt-8 lg:pb-12">
          <div>
            <div className="max-w-2xl space-y-4 lg:max-w-none">
              {/* Headline after the four U's (owner, 2026-12-03): ultra
                  specific (the documented kroner amount), unique
                  (one form for all types), urgent (what waiting costs). The
                  urgency is only the documented maximum per month, never a
                  fake deadline, and keeps "op til". */}
              <h1 className="font-heading text-4xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-6xl">
                {/* Two parts, the amount first, so the browser never splits
                    the sentence in an odd place (owner, 2026-12-16). */}
                <span className="block"><SavingsHeadline /></span>{" "}
                <span className="block">på dine forsikringer</span>
              </h1>
              {/* Owner's copy, 2026-12-15: what to do. "2 ud af 3 sparer
                  penge" stands in the USP band right below, not here too. */}
              <p className="text-lg text-muted-foreground sm:text-xl">
                Udfyld én formular på 2 minutter, og få tilbud på dine
                forsikringer.
              </p>
            </div>

            <div className="mt-8 lg:mt-6">
              <InsurancePicker />
            </div>
            <p className="mt-8 max-w-3xl text-muted-foreground">
              Bliv Godt Forsikret er en gratis tjeneste til dig, der vil have tilbud på dine
              private forsikringer. Du vælger en eller flere forsikringer og svarer på få
              spørgsmål. Derefter bliver du kontaktet om dit tilbud af de forsikringsselskaber og
              formidlere, du giver samtykke til. Du sammenligner selv og bestemmer, om du vil
              skifte.
            </p>
          </div>
        </div>
      </section>

      <UspHighlights />

      {/* How it works, then why people use us (owner, 2026-12-15). */}
      <HowItWorks
        title="Hvordan får jeg tilbud på forsikring?"
        note="Vil du kun have tilbud på bilen? Så start med nummerpladen på siden om [bilforsikring](/bilforsikring)."
        className="pt-section"
      />

      <CompareInsurances />

      <InsuranceTypeLinks />

      <BenefitsSection />

      {/* From here every section leads to the form (owner, 2026-12-15):
          price check, calling around versus us, what the offer looks
          like, real cases (hidden until there are two), the worries, and
          the picker again. Light blue cards alternate with white. */}
      <PriceCheck />

      <ComparisonTable />

      <OfferPreview />

      <CustomerCases />

      <BundleDiscount />

      <ObjectionsFaq />

      <FinalCta />
    </main>
  );
}
