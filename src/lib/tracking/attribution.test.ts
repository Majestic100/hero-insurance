import { describe, expect, it } from "vitest";

import { attributionFromUrl, cleanAttribution } from "./attribution";

describe("attribution", () => {
  it("reads the UTM parameters and the landing page", () => {
    expect(
      attributionFromUrl(
        "?utm_source=meta&utm_medium=paid_social&utm_campaign=listicle_bil&utm_content=bil_a&fbclid=x",
        "/artikel/forsikring-naar-du-koeber-bil",
      ),
    ).toEqual({
      utm_source: "meta",
      utm_medium: "paid_social",
      utm_campaign: "listicle_bil",
      utm_content: "bil_a",
      landing_page: "/artikel/forsikring-naar-du-koeber-bil",
    });
  });

  it("keeps nothing for a visit without UTMs", () => {
    expect(attributionFromUrl("?fbclid=x", "/")).toBeUndefined();
  });

  it("drops unknown keys, non-strings, long values and foreign landing pages", () => {
    const cleaned = cleanAttribution({
      utm_source: "meta",
      utm_term: 5,
      email: "a@b.dk",
      utm_content: "x".repeat(500),
      landing_page: "https://evil.example/",
    });
    expect(cleaned).toEqual({ utm_source: "meta", utm_content: "x".repeat(200) });
  });

  it("keeps the Meta ad id only when it is digits", () => {
    expect(attributionFromUrl("?utm_source=meta&utm_id=120235496237810259", "/")).toEqual({
      utm_source: "meta",
      utm_id: "120235496237810259",
      landing_page: "/",
    });
    expect(attributionFromUrl("?utm_source=meta&utm_id={{ad.id}}", "/")).toEqual({
      utm_source: "meta",
      landing_page: "/",
    });
  });

  it("keeps the landing page slug without UTMs, but only in its own format", () => {
    expect(cleanAttribution({ landing_page: "/lp/bil", lp_slug: "lp_bil" })).toEqual({
      landing_page: "/lp/bil",
      lp_slug: "lp_bil",
    });
    expect(cleanAttribution({ utm_source: "meta", lp_slug: "<b>" })).toEqual({ utm_source: "meta" });
  });

  it("rejects input that is not an object", () => {
    expect(cleanAttribution("meta")).toBeUndefined();
    expect(cleanAttribution(null)).toBeUndefined();
  });
});
