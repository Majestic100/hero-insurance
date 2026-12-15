import { describe, expect, it } from "vitest";

import { formSocialProof, REVIEWS } from "./reviews";

describe("formSocialProof", () => {
  it("is hidden until the score and count are filled in", () => {
    expect(formSocialProof({ ...REVIEWS, trustScore: 0, totalReviews: 0 })).toBeUndefined();
    expect(formSocialProof({ ...REVIEWS, trustScore: 4.8, totalReviews: 0 })).toBeUndefined();
  });

  it("shows the score and count in Danish", () => {
    expect(formSocialProof({ ...REVIEWS, trustScore: 4.8, totalReviews: 1234 })).toBe(
      "4,8 på Trustpilot (1.234 anmeldelser)",
    );
  });
});
