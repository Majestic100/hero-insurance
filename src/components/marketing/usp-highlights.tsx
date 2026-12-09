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

/** One row per point on phones (icon left, text right), three columns from md. */
const ITEM = "flex h-full items-center gap-3 px-1 py-3 text-left md:px-5 md:py-4";

/**
 * A fixed-width slot on phones, so the text of all three rows starts at the
 * same line although the Trustpilot stars are wider than the icon bubbles.
 */
const VISUAL_SLOT = "flex w-20 shrink-0 justify-center md:w-auto md:justify-start";

const kr = (amount: number) => `${amount.toLocaleString("da-DK")} kr.`;

function IconBubble({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-brand sm:size-10">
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
              <UsersIcon aria-hidden className="size-[18px] sm:size-5" />
            </IconBubble>
          ),
          value: `${USERS_COUNT.toLocaleString("da-DK")}+`,
          label: "har allerede brugt Bliv Godt Forsikret",
        }
      : {
          key: "offers",
          visual: (
            <IconBubble>
              <ClipboardCheckIcon aria-hidden className="size-[18px] sm:size-5" />
            </IconBubble>
          ),
          value: "Op til 3 tilbud",
          label: "med kun én formular",
        },
    {
      key: "savings",
      visual: (
        <IconBubble>
          <CoinsIcon aria-hidden className="size-[18px] sm:size-5" />
        </IconBubble>
      ),
      value: `Op til ${kr(SAVINGS_UP_TO_KR)}`,
      label: "kan du spare om året",
    },
    reviews
      ? {
          key: "trustpilot",
          visual: <TrustpilotStars value={reviews.trustScore} className="h-9 shrink-0 items-center [&>svg]:size-3.5 sm:h-10 sm:[&>svg]:size-5" />,
          value: `${reviews.trustScore.toLocaleString("da-DK", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ud af 5`,
          label: `på Trustpilot, baseret på ${reviews.totalReviews.toLocaleString("da-DK")} anmeldelser`,
          href: trustpilotUrl,
        }
      : {
          key: "trustpilot",
          visual: <TrustpilotStars value={5} className="h-9 shrink-0 items-center [&>svg]:size-3.5 sm:h-10 sm:[&>svg]:size-5" />,
          value: "Trustpilot",
          label: "Vi er nye. Del din oplevelse",
          href: trustpilotUrl,
        },
  ];

  return (
    // A full-width white band right under the blue hero (owner, 2026-12-01).
    // Phones: the three points as a list, one under the other (owner,
    // 2026-12-09), so the text is readable instead of squeezed into three
    // narrow columns (at 640px the columns were 150px tall).
    // From md: one row of three.
    <section aria-label="Derfor Bliv Godt Forsikret" className="border-b bg-white">
      <ul className="mx-auto grid w-full max-w-5xl grid-cols-1 divide-y divide-primary/10 px-4 py-1 md:grid-cols-3 md:divide-x md:divide-y-0 md:py-2">
        {highlights.map((item) => {
          const body = (
            <>
              <span className={VISUAL_SLOT}>{item.visual}</span>
              <span className="min-w-0">
                <span className="block text-[15px] leading-tight font-semibold text-foreground sm:text-base">
                  {item.value}
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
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
