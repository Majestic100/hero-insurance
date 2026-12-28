import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { AllGuidesLink } from "@/components/marketing/all-guides-link";
import { ArticleBlocks } from "@/components/marketing/article-blocks";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { Byline } from "@/components/marketing/byline";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList } from "@/components/marketing/faq-list";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { QuoteCta } from "@/components/marketing/quote-cta";
import { SectionHeading } from "@/components/marketing/section-heading";
import { SourceList } from "@/components/marketing/source-list";
import { UspHighlights } from "@/components/marketing/usp-highlights";
import { JsonLd } from "@/components/seo/json-ld";
import { REQUEST_NOTE } from "@/config/faq";
import { INSURANCE_TYPE_INFO } from "@/config/forms/insurance-types";
import { GUIDE_HUB } from "@/config/guides";
import type { LifeEventContent } from "@/config/life-events";
import { quoteFormHref } from "@/lib/form/url-params";
import { pageMetadata, shareImageOf } from "@/lib/seo/page-metadata";
import { guideSchema } from "@/lib/seo/structured-data";
import { cn } from "@/lib/utils";

export function lifeEventMetadata(page: LifeEventContent): Metadata {
  return pageMetadata({
    path: page.path,
    title: page.metaTitle,
    brandInTitle: page.brandInTitle,
    description: page.metaDescription,
    // public/og has a 1200x630 crop of each page's photo.
    image: { src: shareImageOf(page.image.src) },
  });
}

/** The guide that lists every occasion to look at one's insurances. */
const OCCASIONS_PATH = "/guide/hvornaar-skifte-forsikring";

/**
 * A page for one life event (config/life-events.ts): hero with the
 * related types preselected, the sections about what the moment means for
 * one's insurances, how it works, questions and the sources.
 */
export function LifeEventPage({ page }: { page: LifeEventContent }) {
  const href = quoteFormHref(page.types);

  return (
    <main className="flex flex-1 flex-col">
      <JsonLd
        data={guideSchema({
          path: page.path,
          headline: page.heading,
          description: page.metaDescription,
          image: shareImageOf(page.image.src),
          updated: page.updated,
        })}
      />
      {/* The hero runs up under the floating header, as on the homepage. */}
      <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
        <div className="page-container grid items-center gap-8 py-12 sm:py-16 md:grid-cols-[3fr_2fr] md:gap-12">
          <div className="min-w-0 space-y-4">
            <Breadcrumbs
              crumbs={[GUIDE_HUB, { path: page.path, label: page.breadcrumb }]}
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
            <QuoteCta href={href} label={page.ctaLabel} className="pt-2" />
            <Byline updated={page.updated} />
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

      {page.sections.map(({ id, title, blocks, panel }) => (
        <section key={id} aria-labelledby={id} className="page-container pt-section">
          <div className={cn(panel && "section-panel bg-secondary")}>
            <SectionHeading id={id} title={title} />
            <ArticleBlocks
              blocks={blocks}
              renderCta={(label = page.ctaLabel) => <QuoteCta href={href} label={label} className="mt-8" />}
            />
          </div>
        </section>
      ))}

      <HowItWorks note={REQUEST_NOTE} className="pt-section" />

      <FaqList items={page.faq} />

      <section aria-label="Kilder og flere anledninger" className="page-container pb-section">
        <SourceList sources={page.sources} />
        <p className="mt-4">
          Er der sket noget andet?{" "}
          <Link href={OCCASIONS_PATH} className="font-medium text-brand underline underline-offset-4">
            Se de typiske anledninger til at hente nye tilbud
          </Link>
        </p>
        <AllGuidesLink className="mt-2" />
      </section>

      <CtaBand title={page.ctaBand.title} text={page.ctaBand.text} href={href} />
    </main>
  );
}
