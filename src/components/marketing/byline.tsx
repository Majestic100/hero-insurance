import { NewspaperIcon } from "lucide-react";
import Link from "next/link";

import { SITE } from "@/config/site";
import { cn } from "@/lib/utils";

/** Where the byline leads: who writes the guides, and how. */
export const EDITORIAL_HREF = "/om-os#redaktionelle-principper";

/** The site's own editors and the date of the last change; no invented author. */
export function Byline({ updated, className }: { updated: string; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <NewspaperIcon aria-hidden className="size-4 shrink-0" />
      <span>
        <Link href={EDITORIAL_HREF} className="underline underline-offset-4 hover:text-brand">
          Redaktionen hos {SITE.name}
        </Link>{" "}
        · Sidst opdateret {updated}
      </span>
    </p>
  );
}
