import { ClipboardCheckIcon, CoinsIcon, UsersIcon } from "lucide-react";
import type { ReactNode } from "react";

import { TrustpilotStars } from "@/components/marketing/reviews-section";
import { REVIEWS } from "@/config/reviews";
import { SAVINGS_UP_TO_KR, USERS_COUNT } from "@/config/site";
import { getReviewsToShow } from "@/lib/reviews/visibility";

type Highlight = {
  key: string;
  visual: ReactNode;
  value: string;
  label: string;
  href?: string;
};

const kr = (amount: number) => `${amount.toLocaleString("da-DK")} kr.`;

function IconBubble({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-brand">
      {children}
    </span>
  );
}

/**
 * Three selling points as a compact strip at the bottom of the hero, so
 * hero and points read as one section (owner, 2026-12-01): how many have
 * used us, the savings, and Trustpilot. Only true numbers: the user count and the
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
              <UsersIcon aria-hidden className="size-5" />
            </IconBubble>
          ),
          value: `${USERS_COUNT.toLocaleString("da-DK")}+`,
          label: "har allerede brugt Bliv Godt Forsikret",
        }
      : {
          key: "offers",
          visual: (
            <IconBubble>
              <ClipboardCheckIcon aria-hidden className="size-5" />
            </IconBubble>
          ),
          value: "Op til 3 tilbud",
          label: "med kun én formular",
        },
    {
      key: "savings",
      visual: (
        <IconBubble>
          <CoinsIcon aria-hidden className="size-5" />
        </IconBubble>
      ),
      value: `Op til ${kr(SAVINGS_UP_TO_KR)}`,
      label: "kan du spare om året",
    },
    reviews
      ? {
          key: "trustpilot",
          visual: <TrustpilotStars value={reviews.trustScore} className="h-10 shrink-0 items-center" />,
          value: `${reviews.trustScore.toLocaleString("da-DK", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ud af 5`,
          label: `på Trustpilot, baseret på ${reviews.totalReviews.toLocaleString("da-DK")} anmeldelser`,
          href: trustpilotUrl,
        }
      : {
          key: "trustpilot",
          visual: <TrustpilotStars value={5} className="h-10 shrink-0 items-center" />,
          value: "Trustpilot",
          label: "Vi er nye. Del din oplevelse",
          href: trustpilotUrl,
        },
  ];

  return (
    <ul
      aria-label="Derfor Bliv Godt Forsikret"
      className="mt-10 grid divide-y divide-primary/10 rounded-2xl bg-white/80 ring-1 ring-primary/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      {highlights.map((item) => {
        const body = (
          <>
            {item.visual}
            <span className="min-w-0">
              <span className="block font-semibold text-foreground">{item.value}</span>
              <span className="block text-sm text-muted-foreground">{item.label}</span>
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
                className="flex h-full items-center gap-3 rounded-2xl px-5 py-4 transition-colors hover:bg-white focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {body}
                <span className="sr-only"> (åbner Trustpilot i en ny fane)</span>
              </a>
            ) : (
              <div className="flex h-full items-center gap-3 px-5 py-4">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
