import { describe, expect, it } from "vitest";

import {
  describeMetaResponse,
  buildMetaLeadEvent,
  buildMetaOutcomeEvent,
  normalizeForMeta,
  sha256,
  withMetaEventValue,
} from "./meta-event";

const input = {
  eventId: "11111111-1111-4111-8111-111111111111",
  eventTime: new Date("2026-11-02T12:00:00Z"),
  sourceUrl: "https://example.dk/tilbud?trin=afslut",
  email: " Test@Example.DK ",
  phone: "12345678",
  firstName: " Søren ",
  lastName: "Ager-Ødegaard",
  postalCode: "2100",
  city: "København Ø",
  insuranceTypes: ["car", "house"],
  fbc: "fb.1.1700000000000.abc",
  fbp: "fb.1.1700000000000.123",
  ipAddress: "192.0.2.1",
  userAgent: "Mozilla/5.0",
};

describe("normalizeForMeta", () => {
  it("follows Meta's rules and keeps Danish letters", () => {
    expect(normalizeForMeta(input)).toEqual({
      email: "test@example.dk",
      phone: "4512345678",
      firstName: "søren",
      lastName: "agerødegaard",
      postalCode: "2100",
      city: "københavnø",
    });
  });
});

describe("buildMetaLeadEvent", () => {
  it("hashes every match key and keeps the shared event id", () => {
    const event = buildMetaLeadEvent(input);
    expect(event).toMatchObject({
      event_name: "Lead",
      event_id: input.eventId,
      event_time: 1793620800,
      action_source: "website",
      event_source_url: input.sourceUrl,
      user_data: {
        em: [sha256("test@example.dk")],
        ph: [sha256("4512345678")],
        fn: [sha256("søren")],
        ln: [sha256("agerødegaard")],
        zp: [sha256("2100")],
        ct: [sha256("københavnø")],
        country: [sha256("dk")],
        external_id: [sha256(input.eventId)],
        fbc: input.fbc,
        fbp: input.fbp,
        client_ip_address: input.ipAddress,
        client_user_agent: input.userAgent,
      },
      custom_data: { content_category: "car,house" },
    });
  });

  it("sends no contact data in clear text", () => {
    const json = JSON.stringify(buildMetaLeadEvent(input).user_data);
    for (const clear of ["example.dk", "12345678", "Søren", "søren", "Ødegaard", "København"]) {
      expect(json, clear).not.toContain(clear);
    }
  });

  it("leaves out ids that are missing", () => {
    const event = buildMetaLeadEvent({ ...input, fbc: undefined, ipAddress: undefined });
    expect(event.user_data).not.toHaveProperty("fbc");
    expect(event.user_data).not.toHaveProperty("client_ip_address");
  });
});

describe("buildMetaOutcomeEvent", () => {
  it("matches the Lead event's person and dedupes per lead and status", () => {
    const lead = buildMetaLeadEvent(input);
    const outcome = buildMetaOutcomeEvent({
      ...input,
      submissionId: input.eventId,
      eventName: "LeadQuoted",
      status: "quoted",
      occurredAt: new Date("2026-11-03T09:00:00Z"),
      ipAddress: undefined,
      userAgent: undefined,
    });
    expect(outcome).toMatchObject({
      event_name: "LeadQuoted",
      event_id: `${input.eventId}:quoted`,
      action_source: "system_generated",
      custom_data: { lead_status: "quoted" },
    });
    expect(outcome.user_data.external_id).toEqual(lead.user_data.external_id);
    expect(outcome.user_data.em).toEqual(lead.user_data.em);
    expect(outcome.user_data.fbc).toBe(input.fbc);
    expect(outcome.user_data).not.toHaveProperty("client_ip_address");
    expect(outcome).not.toHaveProperty("event_source_url");
  });

  it("is a website event when the browser's user agent and page url were saved", () => {
    const outcome = buildMetaOutcomeEvent({
      ...input,
      submissionId: input.eventId,
      eventName: "LeadSold",
      status: "sold",
      occurredAt: new Date("2026-11-04T09:00:00Z"),
    });
    expect(outcome).toMatchObject({
      action_source: "website",
      event_source_url: input.sourceUrl,
      user_data: { client_ip_address: input.ipAddress, client_user_agent: input.userAgent },
    });
  });
});

describe("describeMetaResponse", () => {
  const events = [{ event_name: "Lead", user_data: { em: ["hash"] }, event_id: "abc" }];

  it("summarizes an accepted answer without personal data", () => {
    const line = describeMetaResponse(events, {
      events_received: 1,
      messages: [],
      fbtrace_id: "AbC123",
    });
    expect(line).toBe("events=Lead events_received=1 fbtrace_id=AbC123");
    expect(line).not.toMatch(/hash|abc/);
  });

  it("includes Meta's error type, code and subcode", () => {
    const line = describeMetaResponse(events, {
      error: {
        type: "OAuthException",
        code: 100,
        error_subcode: 2804003,
        fbtrace_id: "X1",
      },
    });
    expect(line).toBe("events=Lead error=OAuthException/100/2804003 fbtrace_id=X1");
  });

  it("copes with a body that is not JSON", () => {
    expect(describeMetaResponse(events, {})).toBe("events=Lead");
  });
});

describe("withMetaEventValue", () => {
  const values = { Lead: 150, LeadSold: 0, LeadQuoted: undefined };

  it("adds the configured value in DKK and keeps custom_data", () => {
    const event = { event_name: "Lead", custom_data: { content_category: "car" } };
    expect(withMetaEventValue(event, values)).toEqual({
      event_name: "Lead",
      custom_data: { content_category: "car", value: 150, currency: "DKK" },
    });
  });

  it("leaves events without a positive value unchanged", () => {
    for (const name of ["LeadSold", "LeadQuoted", "PageView"]) {
      const event = { event_name: name, custom_data: { lead_status: "x" } };
      expect(withMetaEventValue(event, values)).toBe(event);
    }
  });

  it("sends no value while the amounts are not set", () => {
    const event = { event_name: "Lead" };
    expect(withMetaEventValue(event)).toBe(event);
  });
});
