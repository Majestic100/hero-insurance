import type { Metadata } from "next";

import { AllGuidesLink } from "@/components/marketing/all-guides-link";
import { ArticleBlocks } from "@/components/marketing/article-blocks";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { Byline } from "@/components/marketing/byline";
import { SectionHeading } from "@/components/marketing/section-heading";
import { SourceList } from "@/components/marketing/source-list";
import { JsonLd } from "@/components/seo/json-ld";
import type { CompanyPageContent } from "@/config/company-pages";
import { GUIDE_HUB } from "@/config/guides";
import { DEFAULT_SHARE_IMAGE, pageMetadata } from "@/lib/seo/page-metadata";
import { guideSchema } from "@/lib/seo/structured-data";

export function companyPageMetadata(page: CompanyPageContent): Metadata {
  return pageMetadata({
    path: page.path,
    title: page.metaTitle,
    brandInTitle: false,
    description: page.metaDescription,
  });
}

/**
 * Facts about two named insurers (config/company-pages.ts). Deliberately
 * without any way into the form: see lib/quote-free-pages.ts.
 */
export function CompanyPage({ page }: { page: CompanyPageContent }) {
  return (
    <main className="flex flex-1 flex-col">
      <JsonLd
        data={guideSchema({
          path: page.path,
          headline: page.heading,
          description: page.metaDescription,
          image: DEFAULT_SHARE_IMAGE.src,
          updated: page.updated,
        })}
      />
      <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:py-16">
        <Breadcrumbs crumbs={[GUIDE_HUB, { path: page.path, label: page.breadcrumb }]} className="mb-4" />
        <Byline updated={page.updated} />
        <h1 className="mt-4 font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
          {page.heading}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">{page.intro}</p>
        {/* Before the facts, so the reader knows our interest first (markedsføringsloven § 6, stk. 4). */}
        <aside
          aria-labelledby="egen-interesse"
          className="mt-6 rounded-2xl border-l-4 border-foreground bg-secondary p-6"
        >
          <h2 id="egen-interesse" className="font-semibold">
            Vores egen interesse
          </h2>
          <p className="mt-2">{page.ownInterest}</p>
        </aside>

        {page.sections.map(({ id, title, blocks }) => (
          <section key={id} aria-labelledby={id} className="mt-12 sm:mt-16">
            <SectionHeading id={id} title={title} className="scroll-mt-24" />
            <ArticleBlocks blocks={blocks} renderCta={() => null} />
          </section>
        ))}

        <SourceList sources={page.sources} className="mt-12 text-sm text-muted-foreground" />
      </article>
      <AllGuidesLink className="page-container pb-section" />
    </main>
  );
}
