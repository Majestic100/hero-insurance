import { SITE } from "@/config/site";

/**
 * Reviews shown on the homepage, copied by hand from Trustpilot.
 *
 * Only real reviews: every entry links to the review on Trustpilot, and the
 * summary (score and count) is taken from our Trustpilot page on the date in
 * `updatedAt`. The section stays hidden until `enabled` is true and there is
 * at least one review (see `getReviewsToShow`).
 *
 * To update: copy the TrustScore and the number of reviews from Trustpilot,
 * add or replace reviews below, set `updatedAt`, and set `enabled: true`.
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

export const REVIEWS: ReviewsConfig = {
  enabled: false,
  trustScore: 0,
  totalReviews: 0,
  updatedAt: "",
  profileUrl: TRUSTPILOT_URL,
  reviews: [],
};
