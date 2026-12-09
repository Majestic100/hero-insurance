import { describe, expect, it } from "vitest";

import { buildMetaPageEvent } from "./meta-event";
import { parsePageEvent } from "./meta-page-event";

const hosts = ["blivgodtforsikret.dk", "localhost:3000"];
const steps = ["valg", "bil", "kontakt"];
const base = {
  eventName: "PageView",
  eventId: "11111111-1111-4111-8111-111111111111",
  url: "https://blivgodtforsikret.dk/tilbud?utm_source=meta",
};

describe("parsePageEvent", () => {
  it("accepts a PageView on our own site", () => {
    expect(parsePageEvent(base, hosts, steps)).toEqual(base);
  });

  it("accepts a known form step", () => {
    const event = parsePageEvent(
      { ...base, eventName: "QuoteStepViewed", step: { id: "bil", number: 2 } },
      hosts,
      steps,
    );
    expect(event?.step).toEqual({ id: "bil", number: 2 });
  });

  it.each([
    ["another event", { ...base, eventName: "Purchase" }],
    ["another site", { ...base, url: "https://example.com/tilbud" }],
    ["a bad url", { ...base, url: "not a url" }],
    ["a non-http url", { ...base, url: "javascript:alert(1)" }],
    ["a bad event id", { ...base, eventId: "x" }],
    ["an unknown step", { ...base, eventName: "QuoteStepViewed", step: { id: "fake", number: 1 } }],
    ["a step without a number", { ...base, eventName: "QuoteStepViewed", step: { id: "bil" } }],
    ["no object", "PageView"],
  ])("rejects %s", (_label, input) => {
    expect(parsePageEvent(input, hosts, steps)).toBeUndefined();
  });
});

describe("buildMetaPageEvent", () => {
  it("is a website event with the browser's match keys and the pixel's id", () => {
    const event = buildMetaPageEvent({
      eventName: "QuoteStepViewed",
      eventId: base.eventId,
      eventTime: new Date("2026-12-09T12:00:00Z"),
      sourceUrl: base.url,
      customData: { step: "bil", step_number: 2 },
      fbc: "fb.1.1.abc",
      ipAddress: "192.0.2.1",
      userAgent: "Mozilla/5.0",
    });
    expect(event).toEqual({
      event_name: "QuoteStepViewed",
      event_time: 1796817600,
      event_id: base.eventId,
      action_source: "website",
      event_source_url: base.url,
      user_data: { fbc: "fb.1.1.abc", client_ip_address: "192.0.2.1", client_user_agent: "Mozilla/5.0" },
      custom_data: { step: "bil", step_number: 2 },
    });
  });
});
