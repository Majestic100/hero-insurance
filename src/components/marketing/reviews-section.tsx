import { ExternalLinkIcon } from "lucide-react";

import { REVIEWS, type ReviewsConfig } from "@/config/reviews";
import { getReviewsToShow } from "@/lib/reviews/visibility";
import { cn } from "@/lib/utils";

const TRUSTPILOT_GREEN = "#00b67a";
const TRUSTPILOT_GREY = "#dcdce6";

/**
 * Trustpilot's own star: square tile, white star with the notched lower-right
 * leg (traced from the original asset the owner supplied, 2026-12-01).
 */
const STAR_BODY = "M50.3 16.8 L58.6 42.2 L85.3 42.2 L50.3 67.4 L28.6 83.2 L36.6 57.8 L15.2 42.2 L41.7 42.2 Z";
const STAR_LEG = "M50.3 67.4 L65.5 63.6 L71.7 83.2 Z";

/**
 * Trustpilot stars for a score, filled in halves as on Trustpilot. With a
 * real TrustScore they show it. Before there are reviews the owner wants five
 * green stars (2026-12-01), despite the risk that this reads as a 5-star
 * rating (markedsføringsloven § 5, Trustpilot's brand rules); the lawyer
 * reviews it, see docs/huskeliste.md.
 */
export function TrustpilotStars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("flex gap-0.5", className)} aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.round(Math.min(Math.max(value - (n - 1), 0), 1) * 2) / 2;
        return (
          <svg key={n} viewBox="0 0 100 100" className="size-5 shrink-0">
            <rect width="100" height="100" fill={TRUSTPILOT_GREY} />
            {fill > 0 && <rect width={fill * 100} height="100" fill={TRUSTPILOT_GREEN} />}
            <path d={STAR_BODY} fill="#fff" />
            <path d={STAR_LEG} fill="#fff" />
          </svg>
        );
      })}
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
    <section aria-labelledby="anmeldelser" className="mx-auto w-full max-w-5xl px-4 py-16 sm:py-24">
      <div className="flex flex-col gap-6 rounded-[28px] border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div className="space-y-3">
          <TrustpilotStars value={5} className="[&>svg]:size-7" />
          <p className="text-sm font-semibold tracking-wide text-brand uppercase">Anmeldelser</p>
          <h2 id="anmeldelser" className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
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
    <section aria-labelledby="anmeldelser" className="mx-auto w-full max-w-5xl px-4 py-16 sm:py-24">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-semibold tracking-wide text-brand uppercase">Anmeldelser</p>
          <h2 id="anmeldelser" className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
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
