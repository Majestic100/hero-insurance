import { afterEach, describe, expect, it, vi } from "vitest";

import { trackLead } from "./track";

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
});
