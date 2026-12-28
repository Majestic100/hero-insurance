import { CheckIcon } from "lucide-react";

import { ArticleBlocks, CheckedList } from "@/components/marketing/article-blocks";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { LinkedText } from "@/components/marketing/linked-text";
import { PlateCheck } from "@/components/marketing/plate-check";
import { QuoteCta } from "@/components/marketing/quote-cta";
import { SectionHeading } from "@/components/marketing/section-heading";
import { QuoteLink } from "@/components/quote-link";
import type { ArticleBlock } from "@/config/article";
import { landingPageQuoteHref, type LandingPageContent } from "@/config/landing-pages";

/**
 * The longer version of a landing page (`article` in config/landing-pages.ts):
 * questions with a direct answer first, tables and checklists. Light blue
 * panels only for coverage and price, so the long page keeps a rhythm.
 */
export function LandingPageArticle({ page }: { page: LandingPageContent }) {
  return page.article?.map((part) => {
    if (part === "coverage") return <Coverage key={part} page={page} />;
    if (part === "price") return <Price key={part} page={page} />;
    if (part === "how-it-works") {
      return (
        <HowItWorks key={part} title={page.howItWorksTitle} note={page.howItWorksNote} className="pt-section" />
      );
    }
    if (part === "checklist") {
      return page.checklist && <Checklist key={part} checklist={page.checklist} />;
    }
    return (
      <section key={part.id} aria-labelledby={part.id} className="page-container pt-section">
        <SectionHeading id={part.id} title={part.title} />
        <PageBlocks blocks={part.blocks} page={page} />
      </section>
    );
  });
}

/** The blocks with the page's own action: the plate check, or a button to the form. */
function PageBlocks({ blocks, page }: { blocks: readonly ArticleBlock[]; page: LandingPageContent }) {
  return (
    <ArticleBlocks
      blocks={blocks}
      renderCta={(label) =>
        page.plateCheck ? (
          <PlateCheck className="mt-8 max-w-md" />
        ) : (
          <QuoteCta href={landingPageQuoteHref(page)} label={label} className="mt-8" />
        )
      }
    />
  );
}

function Coverage({ page }: { page: LandingPageContent }) {
  const { coverage } = page;
  return (
    <section aria-labelledby="daekning" className="page-container pt-section">
      <div className="section-panel bg-secondary">
        <SectionHeading id="daekning" title={coverage.title} />
        <p className="mt-4 max-w-3xl">
          <LinkedText text={coverage.answer} />
        </p>
        {coverage.items.length > 0 && (
          <ul
            className={`mt-8 grid gap-4 ${coverage.items.length % 2 === 0 ? "md:grid-cols-2" : "lg:grid-cols-3"}`}
          >
            {coverage.items.map(({ title, text }) => (
              <li key={title} className="rounded-2xl bg-card p-card">
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-base text-muted-foreground">
                  <LinkedText text={text} />
                </p>
              </li>
            ))}
          </ul>
        )}
        {coverage.blocks && <PageBlocks blocks={coverage.blocks} page={page} />}
      </div>
    </section>
  );
}

function Price({ page }: { page: LandingPageContent }) {
  if (!page.priceFactors) return null;
  const { title, answer, items, note, blocks = [] } = page.priceFactors;
  const hasCta = blocks.some((block) => "cta" in block);
  return (
    <section aria-labelledby="prisfaktorer" className="page-container pt-section">
      <div className="section-panel bg-secondary">
        <SectionHeading id="prisfaktorer" title={title} />
        {answer && <p className="mt-4 max-w-3xl">{answer}</p>}
        <CheckedList items={items} />
        {note && <p className="mt-6 max-w-3xl">{note}</p>}
        <PageBlocks blocks={blocks} page={page} />
        {/* The button in `blocks` already leads to the form. */}
        {!hasCta && (
          <p className="mt-6">
            Selskaberne vurderer prisen forskelligt.{" "}
            <QuoteLink
              href={landingPageQuoteHref(page)}
              className="font-medium text-brand underline underline-offset-4"
            >
              Få tilbud og sammenlign
            </QuoteLink>
            .
          </p>
        )}
      </div>
    </section>
  );
}

/** "Det skal du bruge": what the visitor needs at hand for the form. */
export function Checklist({ checklist }: { checklist: NonNullable<LandingPageContent["checklist"]> }) {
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
