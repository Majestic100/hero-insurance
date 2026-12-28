import { ArrowRightIcon, CheckIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { LANDING_PAGE_ICONS } from "@/components/insurance-icons";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList } from "@/components/marketing/faq-list";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { InfoTable } from "@/components/marketing/info-table";
import { LandingPageArticle } from "@/components/marketing/landing-page-article";
import { LinkedText } from "@/components/marketing/linked-text";
import { PlateCheck } from "@/components/marketing/plate-check";
import { SavingsHighlight } from "@/components/marketing/savings-highlight";
import { SectionHeading } from "@/components/marketing/section-heading";
import { UspHighlights } from "@/components/marketing/usp-highlights";
import { Button } from "@/components/ui/button";
import { landingPageLabel, landingPageQuoteHref, type LandingPageContent } from "@/config/landing-pages";
import { pageMetadata } from "@/lib/seo/page-metadata";

/** "Bilforsikring" -> "bilforsikring"; keeps "MC, ATV" as it is. */
function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

export function landingPageMetadata(page: LandingPageContent): Metadata {
  return pageMetadata({
    path: page.path,
    title: page.metaTitle,
    brandInTitle: page.brandInTitle,
    description: page.metaDescription,
  });
}

/** "Forside > Bilforsikring", in place of a label above the heading. */
function LandingPageBreadcrumbs({ page }: { page: LandingPageContent }) {
  const Icon = LANDING_PAGE_ICONS[page.path];
  return (
    <Breadcrumbs
      crumbs={[{ path: page.path, label: landingPageLabel(page) }]}
      icon={<Icon aria-hidden className="size-5" />}
    />
  );
}

/** A landing page for one insurance type. Every button opens the form with it preselected. */
export function LandingPage({ page }: { page: LandingPageContent }) {
  const formHref = landingPageQuoteHref(page);

  return (
    <main className="flex flex-1 flex-col">
      {page.plateCheck ? (
        <PlateCheckHero page={page} />
      ) : (
        /* The hero runs up under the floating header, as on saphe.com. */
        <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
          <div className="page-container py-12 sm:py-16">
            <div className="max-w-2xl space-y-4 lg:max-w-none">
              <LandingPageBreadcrumbs page={page} />
              <h1 className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
                {page.heading}
              </h1>
              <SavingsHighlight />
              <p className="text-lg text-muted-foreground">{page.intro}</p>
            </div>
            <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-12">
              <Button asChild size="lg" variant="cta" >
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

      {!page.article?.includes("how-it-works") && (
        <HowItWorks title={page.howItWorksTitle} className="pt-section" />
      )}

      {page.article ? <LandingPageArticle page={page} /> : <CoverageAndPrice page={page} />}

      {page.details && <Details details={page.details} />}

      <FaqList items={page.faq} />

      {page.plateCheck ? (
        <section aria-labelledby="tjek-din-bil-nu" className="page-container">
          <div className="section-panel bg-primary text-primary-foreground">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_26rem] lg:gap-12">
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
          title={`Få tilbud på din ${lowerFirst(landingPageLabel(page))}`}
          text="Det tager få minutter, og det er gratis og uforpligtende."
          href={formHref}
        />
      )}
    </main>
  );
}

/** What it covers next to what affects the price: a light blue card, like the tips on the homepage. */
function CoverageAndPrice({ page }: { page: LandingPageContent }) {
  return (
    <section className="page-container pt-section">
      <div className="section-panel bg-secondary">
        <div className="grid gap-12 md:grid-cols-[3fr_2fr]">
          <div>
            <h2 className="font-heading text-2xl leading-[1.15] font-semibold tracking-tight sm:text-3xl">
              {page.coverage.title}
            </h2>
            <p className="mt-4">
              <LinkedText text={page.coverage.answer} />
            </p>
            <ul className="mt-6 space-y-4">
              {page.coverage.items.map((item) => (
                <li
                  key={item.title}
                  className="rounded-2xl bg-card p-card"
                >
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-1 text-base text-muted-foreground">
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
            {page.readMore && (
              <p className="mt-6">
                <LinkedText text={page.readMore} />
              </p>
            )}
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
            <p className="mt-6">
              Selskaberne vurderer prisen forskelligt.{" "}
              <Link href={landingPageQuoteHref(page)} className="font-medium text-brand underline underline-offset-4">
                Få tilbud og sammenlign
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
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
  return (
    <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
      <div className="page-container grid gap-6 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:grid-cols-[1fr_26rem] lg:gap-x-12 lg:gap-y-8">
        <div className="space-y-3 lg:self-end">
          <LandingPageBreadcrumbs page={page} />
          <h1 className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
            {page.heading}
          </h1>
          <SavingsHighlight />
        </div>

        <div id="tjek-din-bil" className="scroll-mt-28 lg:row-span-2 lg:self-center">
          <PlateCheck />
        </div>

        <div className="space-y-6">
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

function Details({ details }: { details: NonNullable<LandingPageContent["details"]> }) {
  return (
    <section aria-labelledby="overblik" className="page-container pt-section">
      <InfoTable id="overblik" table={details.table} />
      {details.sections.map(({ title, text }) => (
        <div key={title} className="mt-8 max-w-3xl">
          <h3 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">{title}</h3>
          <p className="mt-2">
            <LinkedText text={text} />
          </p>
        </div>
      ))}
    </section>
  );
}

function Checklist({ checklist }: { checklist: NonNullable<LandingPageContent["checklist"]> }) {
  return (
    <section aria-labelledby="det-skal-du-bruge" className="page-container py-section">
      <SectionHeading id="det-skal-du-bruge" title={checklist.title} intro={checklist.intro} />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {checklist.items.map(({ title, text }) => (
          <li key={title} className="flex gap-4 rounded-2xl border bg-card p-6">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
              <CheckIcon aria-hidden className="size-5 text-foreground" />
            </span>
            <div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-base text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
