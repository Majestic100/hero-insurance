import { describe, expect, it } from "vitest";

import { parseFunnelHit } from "./funnel";

const known = ["forsikringer", "bil", "kontakt"];

describe("parseFunnelHit", () => {
  it("accepts a known step and event", () => {
    expect(
      parseFunnelHit(
        { stepId: "bil", event: "view", utmCampaign: " listicle_bil ", landingPage: "/Bilforsikring" },
        known,
      ),
    ).toEqual({ stepId: "bil", event: "view", utmCampaign: "listicle_bil", landingPage: "/bilforsikring" });
  });

  it("rejects unknown steps and events", () => {
    expect(parseFunnelHit({ stepId: "hacked", event: "view" }, known)).toBeUndefined();
    expect(parseFunnelHit({ stepId: "bil", event: "click" }, known)).toBeUndefined();
    expect(parseFunnelHit("nope", known)).toBeUndefined();
  });

  it("drops a landing page that is not a plain path, and caps the campaign", () => {
    const hit = parseFunnelHit(
      { stepId: "kontakt", event: "submitted", utmCampaign: "x".repeat(300), landingPage: "https://evil.example/" },
      known,
    );
    expect(hit?.landingPage).toBe("");
    expect(hit?.utmCampaign).toHaveLength(100);
  });
});

describe("completed steps", () => {
  it("accepts the completed event", () => {
    expect(parseFunnelHit({ stepId: "bil", event: "completed" }, ["bil"])?.event).toBe("completed");
  });
});
