import { BadgePercentIcon, ClipboardCheckIcon, UsersIcon } from "lucide-react";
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
    <span className="flex size-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
      {children}
    </span>
  );
}

/**
 * Three big selling points under the hero: how many have used us, the
 * savings, and Trustpilot. Only true numbers: the user count and the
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
              <UsersIcon aria-hidden className="size-7" />
            </IconBubble>
          ),
          value: `${USERS_COUNT.toLocaleString("da-DK")}+`,
          label: "har allerede brugt Bliv Godt Forsikret",
        }
      : {
          key: "offers",
          visual: (
            <IconBubble>
              <ClipboardCheckIcon aria-hidden className="size-7" />
            </IconBubble>
          ),
          value: "Op til 3 tilbud",
          label: "fra forsikringsselskaber og -formidlere, med kun én formular",
        },
    {
      key: "savings",
      visual: (
        <IconBubble>
          <BadgePercentIcon aria-hidden className="size-7" />
        </IconBubble>
      ),
      value: `Op til ${kr(SAVINGS_UP_TO_KR)}`,
      label: "kan du spare om året på dine forsikringer",
    },
    reviews
      ? {
          key: "trustpilot",
          visual: <TrustpilotStars value={reviews.trustScore} className="h-14 items-center [&>span]:size-8 [&_svg]:size-5" />,
          value: `${reviews.trustScore.toLocaleString("da-DK", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ud af 5`,
          label: `på Trustpilot, baseret på ${reviews.totalReviews.toLocaleString("da-DK")} anmeldelser`,
          href: trustpilotUrl,
        }
      : {
          key: "trustpilot",
          visual: <TrustpilotStars value={5} className="h-14 items-center [&>span]:size-8 [&_svg]:size-5" />,
          value: "Trustpilot",
          label: "Vi er nye. Har du brugt os, så fortæl, hvordan det gik",
          href: trustpilotUrl,
        },
  ];

  return (
    <section aria-label="Derfor Bliv Godt Forsikret" className="bg-primary text-primary-foreground">
      <ul className="mx-auto grid w-full max-w-5xl gap-4 px-4 py-10 sm:grid-cols-3 sm:gap-6 sm:py-14">
        {highlights.map((item) => {
          const body = (
            <>
              {item.visual}
              <span className="font-heading text-3xl font-semibold tracking-tight sm:text-[2rem] sm:leading-tight">
                {item.value}
              </span>
              <span className="text-base text-primary-foreground/80">{item.label}</span>
            </>
          );
          return (
            <li key={item.key}>
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-full flex-col gap-3 rounded-2xl bg-white/5 p-6 ring-1 ring-white/15 transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                >
                  {body}
                  <span className="sr-only"> (åbner Trustpilot i en ny fane)</span>
                </a>
              ) : (
                <div className="flex h-full flex-col gap-3 rounded-2xl bg-white/5 p-6 ring-1 ring-white/15">
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
