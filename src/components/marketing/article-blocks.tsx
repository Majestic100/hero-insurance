import { CheckIcon, MinusIcon, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { Fragment, type ReactNode } from "react";

import { DataTable } from "@/components/marketing/info-table";
import { LinkedText } from "@/components/marketing/linked-text";
import type { ArticleBlock } from "@/config/article";

/**
 * The blocks of a longer section (config/article.ts), in order. `renderCta`
 * draws the page's own action: a button to the form or the plate check.
 */
export function ArticleBlocks({
  blocks,
  renderCta,
}: {
  blocks: readonly ArticleBlock[];
  /** `label` is the button's text, when the block has its own. */
  renderCta: (label?: string) => ReactNode;
}) {
  return blocks.map((block, index) => <Block key={index} block={block} renderCta={renderCta} />);
}

function Block({
  block,
  renderCta,
}: {
  block: ArticleBlock;
  renderCta: (label?: string) => ReactNode;
}) {
  if ("text" in block) {
    return (
      <p className="mt-4 max-w-3xl">
        <LinkedText text={block.text} />
      </p>
    );
  }
  if ("image" in block) {
    return (
      <Image
        src={block.image.src}
        alt={block.image.alt}
        width={1024}
        height={576}
        sizes="(min-width: 768px) 720px, 100vw"
        className="mt-6 aspect-[16/9] w-full max-w-3xl rounded-2xl object-cover"
      />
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
  if ("cards" in block) {
    return (
      <ol className="mt-8 grid gap-4 md:grid-cols-2">
        {block.cards.map(({ title, text }, index) => (
          <li key={title} className="rounded-2xl border bg-card p-6">
            <span
              aria-hidden
              className="flex size-10 items-center justify-center rounded-xl bg-secondary font-heading text-lg font-semibold text-foreground"
            >
              {index + 1}
            </span>
            <h3 className="mt-4 text-lg font-semibold hyphens-auto">{title}</h3>
            <p className="mt-2 text-muted-foreground">
              <LinkedText text={text} />
            </p>
          </li>
        ))}
      </ol>
    );
  }
  if ("steps" in block) {
    return (
      <ol className={`mt-8 grid gap-4 ${block.steps.length % 2 === 0 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
        {block.steps.map(({ title, text }, index) => (
          <li key={title} className="rounded-2xl border bg-card p-6">
            <h3 className="font-semibold">
              {index + 1}. {title}
            </h3>
            <p className="mt-1 text-muted-foreground">
              <LinkedText text={text} />
            </p>
          </li>
        ))}
      </ol>
    );
  }
  if ("cta" in block) return renderCta(block.cta === true ? undefined : block.cta);
  if ("exclusions" in block) return <CheckedList items={block.exclusions} icon={MinusIcon} />;
  return <CheckedList items={block.checklist} />;
}

export function CheckedList({
  items,
  icon: Icon = CheckIcon,
}: {
  items: readonly string[];
  icon?: LucideIcon;
}) {
  return (
    <ul className="mt-6 max-w-3xl space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-foreground" />
          <span>
            <LinkedText text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}
