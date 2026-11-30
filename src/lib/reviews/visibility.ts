import type { ReviewsConfig } from "@/config/reviews";

/**
 * The reviews to render, or null when the section must stay hidden: when it
 * is switched off, has no reviews, or has no score yet. At most `max`
 * reviews, newest first.
 */
export function getReviewsToShow(config: ReviewsConfig, max = 6) {
  if (!config.enabled || config.reviews.length === 0) return null;
  if (config.totalReviews < 1 || config.trustScore <= 0) return null;
  const reviews = [...config.reviews].sort((a, b) => b.date.localeCompare(a.date)).slice(0, max);
  return { ...config, reviews };
}
