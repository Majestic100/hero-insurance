import type { Metadata } from "next";
import Image from "next/image";

import { AllGuidesLink } from "@/components/marketing/all-guides-link";
import { ArticleBlocks } from "@/components/marketing/article-blocks";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { Byline } from "@/components/marketing/byline";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList } from "@/components/marketing/faq-list";
import { QuoteCta } from "@/components/marketing/quote-cta";
import { SectionHeading } from "@/components/marketing/section-heading";
import { SourceList } from "@/components/marketing/source-list";
import { JsonLd } from "@/components/seo/json-ld";
import type { GuideArticleContent } from "@/config/guide-articles";
import { GUIDE_HUB } from "@/config/guides";
import { quoteFormHref } from "@/lib/form/url-params";
import { pageMetadata, shareImageOf } from "@/lib/seo/page-metadata";
import { guideSchema } from "@/lib/seo/structured-data";

export function guideArticleMetadata(guide: GuideArticleContent): Metadata {
  return pageMetadata({
    path: guide.path,
    title: guide.metaTitle,
    brandInTitle: false,
    description: guide.metaDescription,
    // public/og has a 1200x630 crop of each guide's photo.
    image: { src: shareImageOf(guide.image.src) },
  });
}

/** A guide that answers one search question (config/guide-articles.ts). */
export function GuideArticlePage({ guide }: { guide: GuideArticleContent }) {
  const href = quoteFormHref(guide.types);

  return (
    <main className="flex flex-1 flex-col">
      <JsonLd
        data={guideSchema({
          path: guide.path,
          headline: guide.heading,
          description: guide.metaDescription,
          image: shareImageOf(guide.image.src),
          updated: guide.updated,
        })}
      />
      <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:py-16">
        <Breadcrumbs crumbs={[GUIDE_HUB, { path: guide.path, label: guide.breadcrumb }]} className="mb-4" />
        <Byline updated={guide.updated} />
        <h1 className="mt-4 font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
          {guide.heading}
        </h1>

        <aside aria-label="Kort fortalt" className="mt-6 rounded-2xl border-l-4 border-foreground bg-secondary p-6 md:text-lg">
          <p className="font-semibold">Kort fortalt</p>
          <p className="mt-2">{guide.summary}</p>
        </aside>
        <QuoteCta href={href} className="mt-8" />

        {/* AI-generated photo: never present it as a customer or a customer's home. */}
        <Image
          src={guide.image.src}
          alt={guide.image.alt}
          width={1024}
          height={576}
          priority
          sizes="(min-width: 768px) 720px, 100vw"
          className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover"
        />

        <nav aria-label="Indhold" className="mt-8 rounded-2xl border bg-card p-6">
          <p className="font-semibold">Indhold</p>
          <ul className="mt-3 space-y-2">
            {guide.sections.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} className="text-brand underline underline-offset-4">
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {guide.sections.map(({ id, title, blocks }) => (
          <section key={id} aria-labelledby={id} className="mt-16">
            <SectionHeading id={id} title={title} className="scroll-mt-24" />
            <ArticleBlocks
              blocks={blocks}
              renderCta={(label) => <QuoteCta href={href} label={label} className="mt-8" />}
            />
          </section>
        ))}

        <SourceList sources={guide.sources} className="mt-12 text-sm text-muted-foreground" />
      </article>

      <FaqList items={guide.faq} />
      <AllGuidesLink className="page-container pb-section" />

      <CtaBand title={guide.ctaBand.title} text={guide.ctaBand.text} href={href} />
    </main>
  );
}
