import { ClipboardCheckIcon, CoinsIcon, UsersIcon } from "lucide-react";
import type { ReactNode } from "react";

import { TrustpilotStars } from "@/components/marketing/reviews-section";
import { REVIEWS } from "@/config/reviews";
import { SAVINGS_UP_TO_KR, USERS_COUNT } from "@/config/site";
import { getReviewsToShow } from "@/lib/reviews/visibility";
import { cn } from "@/lib/utils";

type Highlight = {
  key: string;
  visual: ReactNode;
  value: string;
  label: string;
  href?: string;
};

/** Stacked and centred on phones, side by side from sm. */
const ITEM =
  "flex h-full flex-col items-center gap-2 px-2 py-3 text-center sm:flex-row sm:gap-3 sm:px-5 sm:py-4 sm:text-left";

const kr = (amount: number) => `${amount.toLocaleString("da-DK")} kr.`;

function IconBubble({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-brand sm:size-10 sm:rounded-xl">
      {children}
    </span>
  );
}

/**
 * Three selling points in a white band right under the hero (owner,
 * 2026-12-01): how many have used us, the savings, and Trustpilot. Only true numbers: the user count and the
 * Trustpilot score show once they are filled in (config/site.ts and
 * config/reviews.ts); until then each card shows another true point.
 */
export function UspHighlights() {
  const reviews = getReviewsToShow(REVIEWS);
  const trustpilotUrl = REVIEWS.profileUrl;

  const highlights: Highlight[] = [
    USERS_COUNT
      ? {
          key: "users",
          visual: (
            <IconBubble>
              <UsersIcon aria-hidden className="size-4 sm:size-5" />
            </IconBubble>
          ),
          value: `${USERS_COUNT.toLocaleString("da-DK")}+`,
          label: "har allerede brugt Bliv Godt Forsikret",
        }
      : {
          key: "offers",
          visual: (
            <IconBubble>
              <ClipboardCheckIcon aria-hidden className="size-4 sm:size-5" />
            </IconBubble>
          ),
          value: "Op til 3 tilbud",
          label: "med kun én formular",
        },
    {
      key: "savings",
      visual: (
        <IconBubble>
          <CoinsIcon aria-hidden className="size-4 sm:size-5" />
        </IconBubble>
      ),
      value: `Op til ${kr(SAVINGS_UP_TO_KR)}`,
      label: "kan du spare om året",
    },
    reviews
      ? {
          key: "trustpilot",
          visual: <TrustpilotStars value={reviews.trustScore} className="h-8 shrink-0 items-center [&>svg]:size-3.5 sm:h-10 sm:[&>svg]:size-5" />,
          value: `${reviews.trustScore.toLocaleString("da-DK", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ud af 5`,
          label: `på Trustpilot, baseret på ${reviews.totalReviews.toLocaleString("da-DK")} anmeldelser`,
          href: trustpilotUrl,
        }
      : {
          key: "trustpilot",
          visual: <TrustpilotStars value={5} className="h-8 shrink-0 items-center [&>svg]:size-3.5 sm:h-10 sm:[&>svg]:size-5" />,
          value: "Trustpilot",
          label: "Vi er nye. Del din oplevelse",
          href: trustpilotUrl,
        },
  ];

  return (
    // A full-width white band right under the blue hero (owner, 2026-12-01),
    // with the three points in one row, also on phones: icon above a short
    // text there, icon beside it from sm.
    <section aria-label="Derfor Bliv Godt Forsikret" className="border-b bg-white">
      <ul className="mx-auto grid w-full max-w-5xl grid-cols-3 divide-x divide-primary/10 px-2 py-1 sm:px-4 sm:py-2">
        {highlights.map((item) => {
          const body = (
            <>
              {item.visual}
              <span className="min-w-0">
                <span className="block text-sm leading-tight font-semibold text-foreground sm:text-base">
                  {item.value}
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground sm:text-sm">
                  {item.label}
                </span>
              </span>
            </>
          );
          return (
            <li key={item.key}>
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(ITEM, "rounded-xl transition-colors hover:bg-secondary/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none")}
                >
                  {body}
                  <span className="sr-only"> (åbner Trustpilot i en ny fane)</span>
                </a>
              ) : (
                <div className={ITEM}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
