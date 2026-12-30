import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const GCLID = "Cj0KCQiA-test_gclid123";

/** Env and consent are read at import, so import fresh. */
async function load({ on = true, marketing = true, search = `?gclid=${GCLID}` } = {}) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", on ? "AW-123456789" : "");
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL", on ? "AbC-D_efG" : "");
  const consent = await import("./consent");
  const jar: string[] = [
    `${consent.CONSENT_COOKIE}=${consent.serializeConsent({ marketing, statistics: false })}`,
  ];
  const scripts: { src?: string }[] = [];
  vi.stubGlobal("document", {
    get cookie() {
      return jar.join("; ");
    },
    set cookie(value: string) {
      jar.push(value.split(";")[0]);
    },
    createElement: () => ({}),
    head: { appendChild: (script: { src?: string }) => scripts.push(script) },
  });
  const win = {
    location: { search, protocol: "https:", hostname: "blivgodtforsikret.dk" },
  } as unknown as Window;
  vi.stubGlobal("window", win);
  const ads = await import("./google-ads");
  ads.rememberGoogleClick();
  return { ads, win, jar, scripts, consent };
}
const calls = (win: Window) => (win.dataLayer ?? []).map((args) => [...(args as IArguments)]);

describe("Google Ads", () => {
  beforeEach(() => vi.unstubAllGlobals());
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("loads after consent, keeps the click and counts a lead once by its id", async () => {
    const { ads, win, jar, scripts } = await load();
    ads.startGoogleAds();
    ads.startGoogleAds();
    expect(scripts.map((script) => script.src)).toEqual([
      "https://www.googletagmanager.com/gtag/js?id=AW-123456789",
    ]);
    expect(jar.some((cookie) => new RegExp(`^_gcl_aw=GCL\\.\\d{10}\\.${GCLID}$`).test(cookie))).toBe(true);

    ads.trackGoogleLead("lead-1", 500);
    expect(calls(win).at(-1)).toEqual([
      "event",
      "conversion",
      { send_to: "AW-123456789/AbC-D_efG", transaction_id: "lead-1", value: 500, currency: "DKK" },
    ]);
  });

  it("does nothing without marketing consent, or when it is not configured", async () => {
    for (const options of [{ marketing: false }, { on: false }]) {
      const { ads, win, jar, scripts } = await load(options);
      ads.startGoogleAds();
      ads.trackGoogleLead("lead-1", 500);
      expect(scripts).toEqual([]);
      expect(win.dataLayer).toBeUndefined();
      expect(jar).toHaveLength(1);
    }
  });

  it("asks everyone again when Google Ads is switched on", async () => {
    const off = (await load({ on: false })).consent;
    const before = off.serializeConsent({ marketing: true, statistics: true }, true);
    const on = (await load()).consent;
    expect(before).toBe("v2.marketing-1.statistics-1");
    expect(on.parseConsent(before, true)).toBeUndefined();
    expect(on.serializeConsent({ marketing: true, statistics: true }, true)).toBe("v4.marketing-1.statistics-1");
  });
});
