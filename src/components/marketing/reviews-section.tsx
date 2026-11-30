import { ExternalLinkIcon, StarIcon } from "lucide-react";

import { REVIEWS, type ReviewsConfig } from "@/config/reviews";
import { getReviewsToShow } from "@/lib/reviews/visibility";
import { cn } from "@/lib/utils";

const TRUSTPILOT_GREEN = "#00b67a";

export function TrustpilotStars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("flex gap-0.5", className)} aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className="flex size-5 items-center justify-center rounded-[3px]"
          style={{ backgroundColor: n <= Math.round(value) ? TRUSTPILOT_GREEN : "#dcdce6" }}
        >
          <StarIcon className="size-3.5 fill-white stroke-white" />
        </span>
      ))}
    </span>
  );
}

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("da-DK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Shown until there are reviews in config/reviews.ts: asks for the first ones. */
function ReviewsInvite({ profileUrl }: { profileUrl: string }) {
  return (
    <section aria-labelledby="anmeldelser" className="mx-auto w-full max-w-5xl px-4 py-12 sm:py-16">
      <div className="flex flex-col gap-5 rounded-lg border bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="space-y-2">
          <TrustpilotStars value={5} />
          <h2 id="anmeldelser" className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Det siger brugerne
          </h2>
          <p className="text-muted-foreground">
            Vi er nye og samler de første anmeldelser på Trustpilot. Har du brugt os, så fortæl gerne,
            hvordan det gik.
          </p>
        </div>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-md bg-cta px-5 py-2 text-center font-medium text-cta-foreground"
        >
          Skriv en anmeldelse på Trustpilot
          <ExternalLinkIcon aria-hidden className="size-4" />
        </a>
      </div>
    </section>
  );
}

/**
 * Real reviews from Trustpilot (config/reviews.ts). Until there are any, an
 * invitation to write the first one.
 */
export function ReviewsSection({ config = REVIEWS }: { config?: ReviewsConfig }) {
  const shown = getReviewsToShow(config);
  if (!shown) return <ReviewsInvite profileUrl={config.profileUrl} />;
  const score = shown.trustScore.toLocaleString("da-DK", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <section aria-labelledby="anmeldelser" className="mx-auto w-full max-w-5xl px-4 py-12 sm:py-16">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h2 id="anmeldelser" className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Det siger brugerne
          </h2>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
            <TrustpilotStars value={shown.trustScore} />
            <span>
              <strong className="text-foreground">{score} ud af 5</strong> på Trustpilot, baseret på{" "}
              {shown.totalReviews.toLocaleString("da-DK")}{" "}
              {shown.totalReviews === 1 ? "anmeldelse" : "anmeldelser"}
            </span>
          </p>
        </div>
        <a
          href={shown.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 font-medium text-brand underline underline-offset-4"
        >
          Se alle anmeldelser på Trustpilot
          <ExternalLinkIcon aria-hidden className="size-4" />
        </a>
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.reviews.map((review) => (
          <li key={review.url} className="flex flex-col gap-3 rounded-lg border bg-card p-5">
            <TrustpilotStars value={review.stars} />
            <span className="sr-only">{review.stars} ud af 5 stjerner</span>
            {review.title ? <h3 className="font-semibold">{review.title}</h3> : null}
            <p className="flex-1 text-muted-foreground">{review.text}</p>
            <p className="flex items-center justify-between gap-2 text-sm">
              <span>
                <span className="font-medium">{review.name}</span>
                <span className="text-muted-foreground"> · {formatDate(review.date)}</span>
              </span>
              <a
                href={review.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-muted-foreground underline underline-offset-4"
              >
                Læs på Trustpilot
              </a>
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground">
        Udvalgte anmeldelser fra Trustpilot.
        {shown.updatedAt ? ` Score og antal pr. ${formatDate(shown.updatedAt)}.` : null}
      </p>
    </section>
  );
}
