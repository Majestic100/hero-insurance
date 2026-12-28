/**
 * The building blocks of the longer marketing pages: the landing pages per
 * insurance type, the life-event pages and the guides. Content is data in
 * src/config, rendered by src/components/marketing/article-blocks.tsx.
 */

/**
 * A table with one text per column in every row. Labels and texts may hold
 * [anchor](/path) links. When every text is empty, the table is a form to
 * compare your own offers with.
 */
export type ArticleTable = {
  title: string;
  /** The name of the first column. None: only read out, not shown. */
  rowHeader?: string;
  /** The first column is a list of its own, e.g. pros next to cons, not a heading for the row. */
  sideBySide?: boolean;
  columns: readonly string[];
  rows: readonly { label: string; cells: readonly string[] }[];
};

/** One piece of a longer section. Texts may hold [anchor](/path) links. */
export type ArticleBlock =
  | { text: string }
  /** An AI-generated photo: never present it as a customer. */
  | { image: { src: string; alt: string } }
  | { table: ArticleTable; note?: string }
  /** Short subsections with a heading each. */
  | { subsections: readonly { title: string; text: string }[] }
  /** Numbered cards with a heading each, two in a row. */
  | { cards: readonly { title: string; text: string }[] }
  | { checklist: readonly string[] }
  /** A list without check marks: what is not covered, or what to watch out for. */
  | { exclusions: readonly string[] }
  | { steps: readonly { title: string; text: string }[] }
  /** The page's own action again. A string is the button's text, when it has its own. */
  | { cta: true | string };

export type ArticleSection = {
  id: string;
  title: string;
  blocks: readonly ArticleBlock[];
  /** On a light blue panel, so a long page keeps a rhythm. */
  panel?: boolean;
};

export type Source = { label: string; href: string };

/** Every text in the blocks that may hold links, for the link check in src/app/seo.test.ts. */
export function blockTexts(blocks: readonly ArticleBlock[]): string[] {
  return blocks.flatMap((block) => {
    if ("text" in block) return [block.text];
    if ("table" in block) return block.table.rows.flatMap((row) => [row.label, ...row.cells]);
    if ("subsections" in block) return block.subsections.map((item) => item.text);
    if ("cards" in block) return block.cards.map((item) => item.text);
    if ("steps" in block) return block.steps.map((item) => item.text);
    if ("checklist" in block) return [...block.checklist];
    if ("exclusions" in block) return [...block.exclusions];
    return [];
  });
}
