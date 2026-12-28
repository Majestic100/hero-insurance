import Link from "next/link";
import { Fragment } from "react";

import { parseInlineLinks } from "@/lib/text/inline-links";

/** A text from src/config with its [anchor](/path) links (lib/text/inline-links.ts). */
export function LinkedText({ text }: { text: string }) {
  return parseInlineLinks(text).map((part, index) =>
    part.href ? (
      <Link key={index} href={part.href} className="font-medium text-brand underline underline-offset-4">
        {part.text}
      </Link>
    ) : (
      <Fragment key={index}>{part.text}</Fragment>
    ),
  );
}
