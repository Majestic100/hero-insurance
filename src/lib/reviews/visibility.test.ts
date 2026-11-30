import { describe, expect, it } from "vitest";

import type { ReviewsConfig } from "@/config/reviews";

import { getReviewsToShow } from "./visibility";

const review = (date: string) => ({
  name: "Test",
  date,
  stars: 5 as const,
  text: "Tekst",
  url: "https://dk.trustpilot.com/reviews/x",
});

const base: ReviewsConfig = {
  enabled: true,
  trustScore: 4.5,
  totalReviews: 12,
  updatedAt: "2026-12-01",
  profileUrl: "https://dk.trustpilot.com/review/blivgodtforsikret.dk",
  reviews: [review("2026-11-01"), review("2026-11-20")],
};

describe("getReviewsToShow", () => {
  it("hides the section when switched off", () => {
    expect(getReviewsToShow({ ...base, enabled: false })).toBeNull();
  });

  it("hides the section without reviews or score", () => {
    expect(getReviewsToShow({ ...base, reviews: [] })).toBeNull();
    expect(getReviewsToShow({ ...base, trustScore: 0 })).toBeNull();
    expect(getReviewsToShow({ ...base, totalReviews: 0 })).toBeNull();
  });

  it("shows the newest reviews first, capped", () => {
    const shown = getReviewsToShow({ ...base, reviews: [review("2026-10-01"), ...base.reviews] }, 2);
    expect(shown?.reviews.map((r) => r.date)).toEqual(["2026-11-20", "2026-11-01"]);
  });

  it("ships hidden", async () => {
    const { REVIEWS } = await import("@/config/reviews");
    expect(getReviewsToShow(REVIEWS)).toBeNull();
  });
});
