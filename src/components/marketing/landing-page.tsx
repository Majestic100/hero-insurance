import { ArrowRightIcon, CheckIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList } from "@/components/marketing/faq-list";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { PlateCheck } from "@/components/marketing/plate-check";
import { SavingsHighlight } from "@/components/marketing/savings-highlight";
import { SectionHeading } from "@/components/marketing/section-heading";
import { UspHighlights } from "@/components/marketing/usp-highlights";
import { Button } from "@/components/ui/button";
import { INSURANCE_TYPE_INFO } from "@/config/forms/insurance-types";
import type { LandingPageContent } from "@/config/landing-pages";
import { pageMetadata } from "@/lib/seo/page-metadata";

/** "Bilforsikring" -> "bilforsikring"; keeps "MC, ATV" as it is. */
function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

export function landingPageMetadata(page: LandingPageContent): Metadata {
  return pageMetadata({
    path: page.path,
    title: page.metaTitle,
    description: page.metaDescription,
  });
}

/** A landing page for one insurance type. Every button opens the form with it preselected. */
export function LandingPage({ page }: { page: LandingPageContent }) {
  const info = INSURANCE_TYPE_INFO[page.insuranceType];
  const Icon = INSURANCE_ICONS[page.insuranceType];
  const formHref = `/tilbud?forsikring=${info.slug}`;

  return (
    <main className="flex flex-1 flex-col">
      {page.plateCheck ? (
        <PlateCheckHero page={page} />
      ) : (
        /* The hero runs up under the floating header, as on saphe.com. */
        <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
          <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-16">
            <div className="max-w-2xl space-y-4 lg:max-w-none">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Icon aria-hidden className="size-5" />
                {info.label}
              </p>
              <h1 className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
                {page.heading}
              </h1>
              <SavingsHighlight />
              <p className="text-lg text-muted-foreground">{page.intro}</p>
            </div>
            <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-10">
              <Button asChild size="lg" variant="cta" className="h-12 text-base sm:px-8">
                <Link href={formHref}>
                  Få tilbud
                  <ArrowRightIcon aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      <UspHighlights />

      {page.checklist && <Checklist checklist={page.checklist} />}

      <HowItWorks className="pt-6 sm:pt-10" />

      {/* A light blue card, like the tips on the homepage. */}
      <section className="px-2 pt-2 sm:px-4 sm:pt-4">
        <div className="rounded-[28px] bg-secondary">
          <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-[3fr_2fr]">
            <div>
              <h2 className="font-heading text-2xl leading-[1.15] font-semibold tracking-tight sm:text-3xl">
                {page.coverage.title}
              </h2>
              <ul className="mt-6 space-y-4">
                {page.coverage.items.map((item) => (
                  <li
                    key={item.title}
                    className="rounded-2xl bg-card p-5 shadow-sm"
                  >
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.text}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-heading text-2xl leading-[1.15] font-semibold tracking-tight sm:text-3xl">
                {page.priceFactors.title}
              </h2>
              <ul className="mt-6 space-y-3">
                {page.priceFactors.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <CheckIcon
                      aria-hidden
                      className="mt-0.5 size-5 shrink-0 text-foreground"
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-muted-foreground">
                Selskaberne vurderer prisen forskelligt. Derfor kan det betale
                sig at få tilbud fra flere.
              </p>
            </div>
          </div>
        </div>
      </section>

      <FaqList items={page.faq} />

      {page.plateCheck ? (
        <section aria-labelledby="tjek-din-bil-nu" className="px-2 pt-2 sm:px-4 sm:pt-4">
          <div className="rounded-[28px] bg-primary text-primary-foreground">
            <div className="mx-auto grid w-full max-w-5xl items-center gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_26rem] lg:gap-14">
              <div className="space-y-3">
                <h2
                  id="tjek-din-bil-nu"
                  className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-4xl"
                >
                  Se, hvad selskaberne kan tilbyde din bil
                </h2>
                <p className="text-lg text-primary-foreground/80">
                  Det tager få minutter, og det er gratis og uforpligtende.
                </p>
              </div>
              <PlateCheck className="text-foreground" />
            </div>
          </div>
        </section>
      ) : (
        <CtaBand
          title={`Få tilbud på din ${lowerFirst(info.label)}`}
          text="Det tager få minutter, og det er gratis og uforpligtende."
          href={formHref}
        />
      )}
    </main>
  );
}

const HERO_POINTS = [
  "Gratis og uforpligtende",
  "Tager få minutter",
  "Du bestemmer selv, om du vil skifte",
] as const;

/**
 * The hero with the license plate check as its action (car). On phones the
 * check comes right after the heading, so a visitor from an ad sees it
 * without scrolling; on computers it sits to the right.
 */
function PlateCheckHero({ page }: { page: LandingPageContent }) {
  const info = INSURANCE_TYPE_INFO[page.insuranceType];
  const Icon = INSURANCE_ICONS[page.insuranceType];
  return (
    <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 pt-8 pb-12 sm:pt-14 sm:pb-16 lg:grid-cols-[1fr_26rem] lg:gap-x-14 lg:gap-y-8">
        <div className="space-y-3 lg:self-end">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Icon aria-hidden className="size-5" />
            {info.label}
          </p>
          <h1 className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
            {page.heading}
          </h1>
          <SavingsHighlight />
        </div>

        <div id="tjek-din-bil" className="scroll-mt-28 lg:row-span-2 lg:self-center">
          <PlateCheck />
        </div>

        <div className="space-y-5">
          <p className="text-lg text-muted-foreground">{page.intro}</p>
          <ul className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {HERO_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2 font-medium">
                <CheckIcon aria-hidden className="size-5 shrink-0 text-success" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Checklist({ checklist }: { checklist: NonNullable<LandingPageContent["checklist"]> }) {
  return (
    <section aria-labelledby="det-skal-du-bruge" className="mx-auto w-full max-w-5xl px-4 py-14 sm:py-20">
      <SectionHeading id="det-skal-du-bruge" title={checklist.title} intro={checklist.intro} />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {checklist.items.map(({ title, text }) => (
          <li key={title} className="flex gap-4 rounded-2xl border bg-card p-5 shadow-sm">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
              <CheckIcon aria-hidden className="size-5 text-foreground" />
            </span>
            <div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
