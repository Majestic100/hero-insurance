import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import { HowItWorks } from "@/components/marketing/how-it-works";
import { DataTable } from "@/components/marketing/info-table";
import { LinkedText } from "@/components/marketing/linked-text";
import { SectionHeading } from "@/components/marketing/section-heading";
import {
  landingPageQuoteHref,
  type LandingPageBlock,
  type LandingPageContent,
} from "@/config/landing-pages";

/**
 * The longer version of a landing page (`article` in config/landing-pages.ts):
 * questions with a direct answer first, tables and checklists. Light blue
 * panels only for coverage and price, so the long page keeps a rhythm.
 */
export function LandingPageArticle({ page }: { page: LandingPageContent }) {
  return page.article?.map((part) => {
    if (part === "coverage") return <Coverage key={part} coverage={page.coverage} />;
    if (part === "price") return <Price key={part} page={page} />;
    if (part === "how-it-works") {
      return <HowItWorks key={part} title={page.howItWorksTitle} className="pt-section" />;
    }
    return (
      <section key={part.id} aria-labelledby={part.id} className="page-container pt-section">
        <SectionHeading id={part.id} title={part.title} />
        {part.blocks.map((block, index) => (
          <Block key={index} block={block} />
        ))}
      </section>
    );
  });
}

function Block({ block }: { block: LandingPageBlock }) {
  if ("text" in block) {
    return (
      <p className="mt-4 max-w-3xl">
        <LinkedText text={block.text} />
      </p>
    );
  }
  if ("table" in block) {
    return (
      <>
        <DataTable table={block.table} className="mt-8" />
        {block.note && <p className="mt-3 text-sm text-muted-foreground">{block.note}</p>}
      </>
    );
  }
  if ("subsections" in block) {
    return block.subsections.map(({ title, text }) => (
      <Fragment key={title}>
        <h3 className="mt-8 font-heading text-xl font-semibold tracking-tight sm:text-2xl">{title}</h3>
        <p className="mt-2 max-w-3xl">
          <LinkedText text={text} />
        </p>
      </Fragment>
    ));
  }
  if ("steps" in block) {
    return (
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {block.steps.map(({ title, text }, index) => (
          <li key={title} className="rounded-2xl border bg-card p-6">
            <h3 className="font-semibold">
              {index + 1}. {title}
            </h3>
            <p className="mt-1 text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
    );
  }
  return <CheckedList items={block.checklist} />;
}

function CheckedList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-6 max-w-3xl space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <CheckIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-foreground" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function Coverage({ coverage }: { coverage: LandingPageContent["coverage"] }) {
  return (
    <section aria-labelledby="daekning" className="page-container pt-section">
      <div className="section-panel bg-secondary">
        <SectionHeading id="daekning" title={coverage.title} />
        <p className="mt-4 max-w-3xl">
          <LinkedText text={coverage.answer} />
        </p>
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
      </div>
    </section>
  );
}

function Price({ page }: { page: LandingPageContent }) {
  const { title, answer, items, note } = page.priceFactors;
  return (
    <section aria-labelledby="prisfaktorer" className="page-container pt-section">
      <div className="section-panel bg-secondary">
        <SectionHeading id="prisfaktorer" title={title} />
        {answer && <p className="mt-4 max-w-3xl">{answer}</p>}
        <CheckedList items={items} />
        {note && <p className="mt-6 max-w-3xl">{note}</p>}
        <p className="mt-6">
          Selskaberne vurderer prisen forskelligt.{" "}
          <Link
            href={landingPageQuoteHref(page)}
            className="font-medium text-brand underline underline-offset-4"
          >
            Få tilbud og sammenlign
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
