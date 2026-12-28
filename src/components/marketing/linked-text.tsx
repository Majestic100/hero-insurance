import Link from "next/link";
import { Fragment } from "react";

import { QuoteLink } from "@/components/quote-link";
import { parseInlineLinks } from "@/lib/text/inline-links";

/** A text from src/config with its [anchor](/path) links (lib/text/inline-links.ts). */
export function LinkedText({ text }: { text: string }) {
  return parseInlineLinks(text).map((part, index) => {
    if (!part.href) return <Fragment key={index}>{part.text}</Fragment>;
    const PageLink = part.href.startsWith("/tilbud") ? QuoteLink : Link;
    return (
      <PageLink key={index} href={part.href} className="font-medium text-brand underline underline-offset-4">
        {part.text}
      </PageLink>
    );
  });
}
