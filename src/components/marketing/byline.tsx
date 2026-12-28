import { NewspaperIcon } from "lucide-react";

import { SITE } from "@/config/site";
import { cn } from "@/lib/utils";

/** The site's own editors and the date of the last change; no invented author. */
export function Byline({ updated, className }: { updated: string; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <NewspaperIcon aria-hidden className="size-4 shrink-0" />
      <span>
        Redaktionen hos {SITE.name} · Sidst opdateret {updated}
      </span>
    </p>
  );
}
