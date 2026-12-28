/**
 * Links inside the texts in src/config, written as [anchor](/path), so copy
 * stays plain data. Internal paths only.
 */
export type TextPart = { text: string; href?: string };

const LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

export function parseInlineLinks(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let end = 0;
  for (const match of text.matchAll(LINK)) {
    if (match.index > end) parts.push({ text: text.slice(end, match.index) });
    parts.push({ text: match[1], href: match[2] });
    end = match.index + match[0].length;
  }
  if (end < text.length) parts.push({ text: text.slice(end) });
  return parts;
}

/** The text as the visitor reads it, e.g. for structured data. */
export function plainText(text: string): string {
  return text.replace(LINK, "$1");
}
