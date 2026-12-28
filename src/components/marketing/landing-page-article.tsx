import { ArrowRightIcon, CheckIcon } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import { HowItWorks } from "@/components/marketing/how-it-works";
import { DataTable } from "@/components/marketing/info-table";
import { LinkedText } from "@/components/marketing/linked-text";
import { PlateCheck } from "@/components/marketing/plate-check";
import { SectionHeading } from "@/components/marketing/section-heading";
import { Button } from "@/components/ui/button";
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
        {part.blocks.map((block, index) => (
          <Block key={index} block={block} page={page} />
        ))}
      </section>
    );
  });
}

function Block({ block, page }: { block: LandingPageBlock; page: LandingPageContent }) {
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
  if ("cta" in block) {
    return page.plateCheck ? (
      <PlateCheck className="mt-8 max-w-md" />
    ) : (
      <Button asChild size="lg" variant="cta" className="mt-8 w-full sm:w-auto">
        <Link href={landingPageQuoteHref(page)}>
          Få tilbud
          <ArrowRightIcon aria-hidden />
        </Link>
      </Button>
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
  if (!page.priceFactors) return null;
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
