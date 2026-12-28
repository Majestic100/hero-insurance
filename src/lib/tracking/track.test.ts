import { afterEach, describe, expect, it, vi } from "vitest";

import { CONSENT_COOKIE, serializeConsent } from "./consent";
import { fbcFromClickId, rememberClickId } from "./meta-ids";
import { trackLead, trackPageView, trackStepViewed } from "./track";

describe("trackLead", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("gives the pixel the same normalized match keys as the server, then the Lead", () => {
    const fbq = vi.fn();
    vi.stubGlobal("window", { fbq });
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123");
    trackLead("evt-1", ["car"], 500, {
      email: " Test@Example.DK ",
      phone: "12 34 56 78",
      firstName: "Søren",
      lastName: "Ager-Ødegaard",
      postalCode: "2100",
      city: "København Ø",
    });
    expect(fbq).toHaveBeenNthCalledWith(1, "init", "123", {
      em: "test@example.dk",
      ph: "4512345678",
      fn: "søren",
      ln: "agerødegaard",
      zp: "2100",
      ct: "københavnø",
      country: "dk",
    });
    expect(fbq).toHaveBeenNthCalledWith(
      2,
      "track",
      "Lead",
      { content_category: "car", value: 500, currency: "DKK" },
      { eventID: "evt-1" },
    );
  });

  it("leaves out empty keys", () => {
    const fbq = vi.fn();
    vi.stubGlobal("window", { fbq });
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123");
    trackLead("evt-2", ["car"], 0, {
      email: "a@b.dk",
      phone: "",
      firstName: "",
      lastName: "",
      postalCode: "",
      city: "",
    });
    expect(fbq.mock.calls[0][2]).toEqual({ em: "a@b.dk", country: "dk" });
  });

  it("normalizes a 0045 phone the same way as an 8-digit number", () => {
    const fbq = vi.fn();
    vi.stubGlobal("window", { fbq });
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123");
    trackLead("evt-3", ["car"], 500, {
      email: "a@b.dk",
      phone: "0045 12 34 56 78",
      firstName: "A",
      lastName: "B",
      postalCode: "2100",
      city: "Aarhus",
    });
    expect(fbq.mock.calls[0][2].ph).toBe("4512345678");
  });
});

describe("server copy of a page event", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("sends this visit's click id when the _fbc cookie is missing", async () => {
    vi.stubGlobal("window", {
      fbq: vi.fn(),
      location: {
        href: "https://blivgodtforsikret.dk/tilbud",
        search: "?fbclid=IwAR2abc_DEF-123",
        protocol: "https:",
      },
    });
    vi.stubGlobal("document", {
      cookie: `${CONSENT_COOKIE}=${serializeConsent({ marketing: true, statistics: false })}`,
    });
    const sendBeacon = vi.fn<(url: string, data?: Blob) => boolean>(() => true);
    vi.stubGlobal("navigator", { sendBeacon });
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123");
    rememberClickId();

    trackPageView();
    trackStepViewed("kontakt", 3);

    const page = JSON.parse(await sendBeacon.mock.calls[0][1]!.text()) as {
      eventName: string;
      url: string;
      fbc: string;
    };
    const step = JSON.parse(await sendBeacon.mock.calls[1][1]!.text()) as {
      eventName: string;
      step: { id: string; number: number };
      fbc: string;
    };
    expect(sendBeacon.mock.calls[0][0]).toBe("/api/meta-event");
    expect(page.eventName).toBe("PageView");
    expect(page.url).toBe("https://blivgodtforsikret.dk/tilbud");
    expect(page.fbc).toBe(fbcFromClickId());
    expect(page.fbc).toMatch(/^fb\.1\.\d+\.IwAR2abc_DEF-123$/);
    expect(step).toMatchObject({
      eventName: "QuoteStepViewed",
      step: { id: "kontakt", number: 3 },
      fbc: page.fbc,
    });
  });

  it("does not call the server without marketing consent", () => {
    vi.stubGlobal("window", {
      fbq: vi.fn(),
      location: { href: "https://blivgodtforsikret.dk/" },
    });
    vi.stubGlobal("document", { cookie: "" });
    const sendBeacon = vi.fn(() => true);
    vi.stubGlobal("navigator", { sendBeacon });
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123");
    trackPageView();
    expect(sendBeacon).not.toHaveBeenCalled();
  });
});
