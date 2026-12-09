import { describe, expect, it } from "vitest";

import { buildFunnelReport } from "./report";

const steps = [
  { id: "forsikringer", title: "Vælg" },
  { id: "bil", title: "Bil" },
  { id: "kontakt", title: "Kontakt" },
];

describe("buildFunnelReport", () => {
  it("sums starts, views and submits per step and campaign", () => {
    const report = buildFunnelReport(
      [
        { step_id: "forsikringer", event: "start", utm_campaign: "", count: 6 },
        { step_id: "bil", event: "start", utm_campaign: "listicle_bil", count: 4 },
        { step_id: "forsikringer", event: "view", utm_campaign: "", count: 6 },
        { step_id: "bil", event: "view", utm_campaign: "", count: 3 },
        { step_id: "bil", event: "view", utm_campaign: "listicle_bil", count: 4 },
        { step_id: "kontakt", event: "view", utm_campaign: "listicle_bil", count: 2 },
        { step_id: "kontakt", event: "submitted", utm_campaign: "listicle_bil", count: 1 },
      ],
      steps,
    );
    expect(report.starts).toBe(10);
    expect(report.submitted).toBe(1);
    expect(report.conversion).toBeCloseTo(0.1);
    expect(report.steps.map((s) => [s.stepId, s.starts, s.views])).toEqual([
      ["forsikringer", 6, 6],
      ["bil", 4, 7],
      ["kontakt", 0, 2],
    ]);
    expect(report.steps[1].shareOfStarts).toBeCloseTo(0.7);
    expect(report.campaigns).toEqual([
      { campaign: "", starts: 6, submitted: 0, conversion: 0 },
      { campaign: "listicle_bil", starts: 4, submitted: 1, conversion: 0.25 },
    ]);
  });

  it("has no ratios without data", () => {
    const report = buildFunnelReport([], steps);
    expect(report.conversion).toBeUndefined();
    expect(report.steps[0].shareOfStarts).toBeUndefined();
    expect(report.campaigns).toEqual([]);
  });
});
