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

/** One row per point on phones (icon left, text right), three columns from lg. */
const ITEM = "flex h-full items-center gap-4 px-1 py-5 text-left lg:px-6 lg:py-7";

/**
 * A fixed-width slot on phones, so the text of all three rows starts at the
 * same line although the Trustpilot stars are wider than the icon bubbles.
 */
const VISUAL_SLOT = "flex w-24 shrink-0 justify-center lg:w-auto lg:justify-start";

const kr = (amount: number) => `${amount.toLocaleString("da-DK")} kr.`;

function IconBubble({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-foreground lg:size-14">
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
              <UsersIcon aria-hidden className="size-6 lg:size-7" />
            </IconBubble>
          ),
          value: `${USERS_COUNT.toLocaleString("da-DK")}+`,
          label: "har allerede brugt Bliv Godt Forsikret",
        }
      : {
          key: "offers",
          visual: (
            <IconBubble>
              <ClipboardCheckIcon aria-hidden className="size-6 lg:size-7" />
            </IconBubble>
          ),
          value: "Op til 3 tilbud",
          label: "med kun én formular",
        },
    {
      key: "savings",
      visual: (
        <IconBubble>
          <CoinsIcon aria-hidden className="size-6 lg:size-7" />
        </IconBubble>
      ),
      value: `Op til ${kr(SAVINGS_UP_TO_KR)}`,
      label: "kan du spare om året",
    },
    reviews
      ? {
          key: "trustpilot",
          visual: <TrustpilotStars value={reviews.trustScore} className="h-12 shrink-0 items-center [&>svg]:size-4 lg:h-14 lg:[&>svg]:size-5" />,
          value: `${reviews.trustScore.toLocaleString("da-DK", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ud af 5`,
          label: `på Trustpilot, baseret på ${reviews.totalReviews.toLocaleString("da-DK")} anmeldelser`,
          href: trustpilotUrl,
        }
      : {
          key: "trustpilot",
          visual: <TrustpilotStars value={5} className="h-12 shrink-0 items-center [&>svg]:size-4 lg:h-14 lg:[&>svg]:size-5" />,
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
    // From lg: one row of three. Large values and readable labels, like a
    // stats band (owner, 2026-12-09).
    <section aria-label="Derfor Bliv Godt Forsikret" className="border-b bg-white">
      <ul className="mx-auto grid w-full max-w-5xl grid-cols-1 divide-y divide-primary/10 px-4 py-2 lg:grid-cols-3 lg:divide-x lg:divide-y-0 lg:py-4">
        {highlights.map((item) => {
          const body = (
            <>
              <span className={VISUAL_SLOT}>{item.visual}</span>
              <span className="min-w-0">
                <span className={cn("block font-heading text-xl leading-tight font-semibold lg:text-2xl", item.href ? "text-brand" : "text-foreground")}>
                  {item.value}
                </span>
                <span className="mt-1 block text-base leading-snug text-muted-foreground">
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
                  className={cn(ITEM, "rounded-xl transition-colors hover:bg-secondary/60 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none")}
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
