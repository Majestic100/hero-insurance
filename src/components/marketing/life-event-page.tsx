import { ArrowRightIcon, CheckIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList } from "@/components/marketing/faq-list";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { LinkedText } from "@/components/marketing/linked-text";
import { SectionHeading } from "@/components/marketing/section-heading";
import { UspHighlights } from "@/components/marketing/usp-highlights";
import { Button } from "@/components/ui/button";
import { INSURANCE_TYPE_INFO } from "@/config/forms/insurance-types";
import type { LifeEventContent } from "@/config/life-events";
import { quoteFormHref } from "@/lib/form/url-params";
import { pageMetadata } from "@/lib/seo/page-metadata";

export function lifeEventMetadata(page: LifeEventContent): Metadata {
  return pageMetadata({
    path: page.path,
    title: page.metaTitle,
    brandInTitle: page.brandInTitle,
    description: page.metaDescription,
    // public/og has a 1200x630 crop of each page's photo.
    image: { src: page.image.src.replace("/images/guides/", "/og/").replace(".webp", ".jpg") },
  });
}

/** Links to the hub page, so the life-event pages link to each other through it. */
const HUB_PATH = "/guide/hvornaar-skifte-forsikring";

/**
 * A page for one life event (config/life-events.ts): hero with the
 * related types preselected, what the moment means for one's insurances,
 * an optional extra section, how it works, questions and the sources.
 */
export function LifeEventPage({ page }: { page: LifeEventContent }) {
  const href = quoteFormHref(page.types);

  return (
    <main className="flex flex-1 flex-col">
      {/* The hero runs up under the floating header, as on the homepage. */}
      <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
        <div className="page-container grid items-center gap-8 py-12 sm:py-16 md:grid-cols-[3fr_2fr] md:gap-12">
          <div className="space-y-4">
            <Breadcrumbs
              crumbs={[
                { path: HUB_PATH, label: "Hvornår skal du skifte forsikring?" },
                { path: page.path, label: page.breadcrumb },
              ]}
            />
            <h1 className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
              {page.heading}
            </h1>
            <p className="text-lg text-muted-foreground">{page.intro}</p>
            <ul className="flex flex-wrap gap-2 pt-1" aria-label="Forsikringer, der er valgt i formularen">
              {page.types.map((type) => {
                const Icon = INSURANCE_ICONS[type];
                return (
                  <li
                    key={type}
                    className="flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-sm font-medium"
                  >
                    <Icon aria-hidden className="size-4 text-foreground" />
                    {INSURANCE_TYPE_INFO[type].label}
                  </li>
                );
              })}
            </ul>
            <div className="pt-2">
              <Button asChild size="lg" variant="cta" className="w-full sm:w-auto">
                <Link href={href}>
                  {page.ctaLabel}
                  <ArrowRightIcon aria-hidden />
                </Link>
              </Button>
              <p className="mt-3 text-base text-muted-foreground">
                Gratis og uforpligtende. Du kan tilføje eller fjerne forsikringer i formularen.
              </p>
            </div>
          </div>
          {/* AI-generated photo of made-up people: never present it as a
              customer or put a quote next to it. */}
          <Image
            src={page.image.src}
            alt={page.image.alt}
            width={1024}
            height={576}
            priority
            sizes="(min-width: 1024px) 380px, (min-width: 768px) 38vw, 100vw"
            className="aspect-[4/3] w-full rounded-2xl object-cover md:aspect-[4/5]"
          />
        </div>
      </section>

      <UspHighlights />

      <section aria-labelledby="det-skal-paa-plads">
        <div className="page-container py-section">
          <SectionHeading id="det-skal-paa-plads" title={page.checklistTitle} intro={page.checklistIntro} />
          <ol className="mt-12 grid gap-4 md:grid-cols-2">
            {page.checklist.map((item, index) => (
              <li key={item.title} className="rounded-2xl border bg-card p-6 sm:p-6">
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary font-heading text-lg font-semibold text-foreground">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-muted-foreground"><LinkedText text={item.text} /></p>
              </li>
            ))}
          </ol>
          <p className="mt-8">
            <Link href={href} className="inline-flex items-center gap-1 font-medium text-brand underline underline-offset-4">
              {page.ctaLabel}
              <ArrowRightIcon aria-hidden className="size-4" />
            </Link>
          </p>
        </div>
      </section>

      {page.extra && (
        <section aria-labelledby={page.extra.id} className="bg-secondary">
          <div className="mx-auto w-full max-w-[calc(var(--container-measure)+2*var(--space-page))] px-page py-section">
            <SectionHeading id={page.extra.id} title={page.extra.title} />
            <ul className="mt-6 space-y-4">
              {page.extra.paragraphs.map((text) => (
                <li key={text} className="flex gap-3">
                  <CheckIcon aria-hidden className="mt-1 size-5 shrink-0 text-foreground" />
                  <span>
                    <LinkedText text={text} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <HowItWorks />

      <FaqList items={page.faq} />

      <section aria-label="Kilder og flere anledninger" className="page-container pb-section">
        <p className="text-sm text-muted-foreground">
          Kilder:{" "}
          {page.sources.map((source, index) => (
            <span key={source.href}>
              {index > 0 && "; "}
              <a href={source.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                {source.label}
              </a>
            </span>
          ))}
          .
        </p>
        <p className="mt-4">
          Er der sket noget andet?{" "}
          <Link href={HUB_PATH} className="font-medium text-brand underline underline-offset-4">
            Se de typiske anledninger til at hente nye tilbud
          </Link>
        </p>
      </section>

      <CtaBand title={page.ctaBand.title} text={page.ctaBand.text} href={href} />
    </main>
  );
}
