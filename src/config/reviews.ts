import { SITE } from "@/config/site";

/**
 * Reviews shown on the homepage, copied by hand from Trustpilot.
 *
 * Only real reviews: every entry links to the review on Trustpilot, and the
 * summary (score and count) is taken from our Trustpilot page on the date in
 * `updatedAt`. Without reviews (or with `enabled: false`) the section asks
 * visitors to write the first review instead (see `getReviewsToShow`).
 *
 * To update: copy the TrustScore and the number of reviews from Trustpilot,
 * add or replace reviews below, and set `updatedAt`.
 */

export type Review = {
  /** As shown on Trustpilot, e.g. "Mette" or "Mette H." */
  name: string;
  /** Date of the review, ISO format (YYYY-MM-DD). */
  date: string;
  /** 1 to 5 stars. */
  stars: 1 | 2 | 3 | 4 | 5;
  title?: string;
  text: string;
  /** Link to this review on Trustpilot. */
  url: string;
};

export type ReviewsConfig = {
  enabled: boolean;
  /** TrustScore from Trustpilot, e.g. 4.6. */
  trustScore: number;
  /** Total number of reviews on Trustpilot. */
  totalReviews: number;
  /** When the score and count were copied (YYYY-MM-DD). */
  updatedAt: string;
  profileUrl: string;
  reviews: Review[];
};

const TRUSTPILOT_URL =
  SITE.profiles.find((profile) => profile.label === "Trustpilot")?.href ??
  "https://dk.trustpilot.com/review/blivgodtforsikret.dk";

/**
 * The line above the form's main button ("4,8 på Trustpilot (120
 * anmeldelser) · 100 % gratis og uforpligtende"), or undefined while the
 * score and count are not filled in above: the line is then hidden.
 */
export function formSocialProof(config: ReviewsConfig = REVIEWS): string | undefined {
  if (!config.enabled || config.trustScore <= 0 || config.totalReviews <= 0) return undefined;
  const score = config.trustScore.toLocaleString("da-DK", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const count = config.totalReviews.toLocaleString("da-DK");
  const noun = config.totalReviews === 1 ? "anmeldelse" : "anmeldelser";
  return `${score} på Trustpilot (${count} ${noun})`;
}

export const REVIEWS: ReviewsConfig = {
  enabled: true,
  trustScore: 0,
  totalReviews: 0,
  updatedAt: "",
  profileUrl: TRUSTPILOT_URL,
  reviews: [],
};
