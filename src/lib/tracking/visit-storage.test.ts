import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CONSENT_COOKIE, serializeConsent } from "./consent";

/**
 * Consent-gated sessionStorage for the visit. Each test loads a fresh module,
 * so the in-memory visit starts empty (a reload).
 */

const doc = { cookie: "" };

function consentCookie(marketing: boolean) {
  return `${CONSENT_COOKIE}=${serializeConsent({ marketing, statistics: false })}`;
}

function memoryStorage() {
  const items = new Map<string, string>();
  const getItem = vi.fn((key: string) => items.get(key) ?? null);
  const setItem = vi.fn((key: string, value: string) => {
    items.set(key, value);
  });
  const removeItem = vi.fn((key: string) => {
    items.delete(key);
  });
  const storage: Storage = {
    get length() {
      return items.size;
    },
    clear: () => items.clear(),
    getItem,
    key: (index: number) => [...items.keys()][index] ?? null,
    removeItem,
    setItem,
  };
  return { items, storage, getItem, setItem, removeItem };
}

function stubBrowser(options: {
  search?: string;
  pathname?: string;
  cookie?: string;
  storage?: Storage | "throw";
}) {
  doc.cookie = options.cookie ?? "";
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", {
    location: {
      search: options.search ?? "",
      pathname: options.pathname ?? "/",
      protocol: "https:",
      href: "https://blivgodtforsikret.dk/",
    },
    get sessionStorage(): Storage {
      if (options.storage === "throw" || !options.storage) {
        throw new Error("sessionStorage blocked");
      }
      return options.storage;
    },
  });
}

beforeEach(() => {
  vi.resetModules();
  doc.cookie = "";
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const VISIT =
  "?utm_source=meta&utm_medium=paid_social&utm_campaign=listicle_bil&utm_content=bil_a&utm_term=bil&utm_id=120235496237810259&fbclid=IwAR2abc_DEF-123";

describe("attribution sessionStorage", () => {
  it("does not read or write sessionStorage without marketing consent", async () => {
    const { storage, getItem, setItem, removeItem } = memoryStorage();
    stubBrowser({ search: VISIT, pathname: "/artikel/forsikring-naar-du-koeber-bil", storage });
    const { rememberAttribution, getAttribution } = await import("./attribution");
    rememberAttribution();
    expect(getItem).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
    expect(removeItem).not.toHaveBeenCalled();
    expect(getAttribution()).toMatchObject({
      utm_source: "meta",
      utm_id: "120235496237810259",
      landing_page: "/artikel/forsikring-naar-du-koeber-bil",
    });
  });

  it("keeps the visit across a reload when marketing consent is granted", async () => {
    const { items, storage, getItem } = memoryStorage();
    stubBrowser({
      search: VISIT,
      pathname: "/artikel/forsikring-naar-du-koeber-bil",
      cookie: consentCookie(true),
      storage,
    });
    const first = await import("./attribution");
    first.rememberAttribution();
    const stored = items.get(first.ATTRIBUTION_STORAGE_KEY);
    expect(JSON.parse(stored ?? "")).toMatchObject({
      utm_source: "meta",
      utm_term: "bil",
      utm_id: "120235496237810259",
      landing_page: "/artikel/forsikring-naar-du-koeber-bil",
    });

    vi.resetModules();
    getItem.mockClear();
    stubBrowser({ search: "", pathname: "/tilbud", cookie: consentCookie(true), storage });
    const reloaded = await import("./attribution");
    reloaded.rememberAttribution();
    expect(reloaded.getAttribution()).toEqual(JSON.parse(stored ?? ""));
    expect(getItem).toHaveBeenCalledWith(first.ATTRIBUTION_STORAGE_KEY);
  });

  it("flushes the in-memory visit when consent is granted afterwards", async () => {
    const { items, storage } = memoryStorage();
    stubBrowser({ search: VISIT, pathname: "/bilforsikring", storage });
    const { rememberAttribution, syncVisitStorage, ATTRIBUTION_STORAGE_KEY } = await import("./attribution");
    rememberAttribution();
    expect(items.has(ATTRIBUTION_STORAGE_KEY)).toBe(false);

    doc.cookie = consentCookie(true);
    syncVisitStorage(true);
    expect(JSON.parse(items.get(ATTRIBUTION_STORAGE_KEY) ?? "")).toMatchObject({
      utm_source: "meta",
      landing_page: "/bilforsikring",
    });
  });

  it("clears stored attribution when marketing consent is declined", async () => {
    const { items, storage, getItem } = memoryStorage();
    const { ATTRIBUTION_STORAGE_KEY } = await import("./attribution");
    items.set(ATTRIBUTION_STORAGE_KEY, JSON.stringify({ utm_source: "meta", landing_page: "/old" }));
    stubBrowser({ search: "", pathname: "/tilbud", cookie: consentCookie(false), storage });
    const { rememberAttribution, getAttribution, syncVisitStorage } = await import("./attribution");
    rememberAttribution();
    expect(getItem).not.toHaveBeenCalled();
    expect(items.has(ATTRIBUTION_STORAGE_KEY)).toBe(false);
    expect(getAttribution()).toBeUndefined();

    items.set(ATTRIBUTION_STORAGE_KEY, JSON.stringify({ utm_source: "meta", landing_page: "/old" }));
    syncVisitStorage(false);
    expect(items.has(ATTRIBUTION_STORAGE_KEY)).toBe(false);
  });

  it("lets a fresh URL replace the stored visit", async () => {
    const { items, storage, getItem } = memoryStorage();
    const { ATTRIBUTION_STORAGE_KEY } = await import("./attribution");
    items.set(
      ATTRIBUTION_STORAGE_KEY,
      JSON.stringify({ utm_source: "meta", utm_campaign: "old", landing_page: "/old" }),
    );
    stubBrowser({
      search: "?utm_source=google&utm_medium=cpc&utm_campaign=new",
      pathname: "/bilforsikring",
      cookie: consentCookie(true),
      storage,
    });
    vi.resetModules();
    const { rememberAttribution, getAttribution } = await import("./attribution");
    rememberAttribution();
    expect(getItem).not.toHaveBeenCalled();
    expect(getAttribution()).toEqual({
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "new",
      landing_page: "/bilforsikring",
    });
    expect(JSON.parse(items.get(ATTRIBUTION_STORAGE_KEY) ?? "").utm_source).toBe("google");
  });

  it("ignores a blocked sessionStorage", async () => {
    stubBrowser({ search: "?utm_source=meta", pathname: "/", cookie: consentCookie(true), storage: "throw" });
    const { rememberAttribution, getAttribution, syncVisitStorage } = await import("./attribution");
    expect(() => rememberAttribution()).not.toThrow();
    expect(getAttribution()).toMatchObject({ utm_source: "meta", landing_page: "/" });
    expect(() => syncVisitStorage(false)).not.toThrow();
  });

  it("does nothing on the server", async () => {
    vi.unstubAllGlobals();
    const { rememberAttribution, getAttribution } = await import("./attribution");
    expect(() => rememberAttribution()).not.toThrow();
    expect(getAttribution()).toBeUndefined();
  });
});

describe("fbclid sessionStorage", () => {
  it("does not read or write sessionStorage without marketing consent", async () => {
    const { storage, getItem, setItem, removeItem } = memoryStorage();
    stubBrowser({ search: "?fbclid=IwAR2abc_DEF-123", storage });
    const { rememberClickId, fbcFromClickId } = await import("./meta-ids");
    rememberClickId();
    expect(getItem).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
    expect(removeItem).not.toHaveBeenCalled();
    expect(fbcFromClickId()).toMatch(/^fb\.1\.\d+\.IwAR2abc_DEF-123$/);
  });

  it("keeps the same click id across a reload when marketing consent is granted", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-18T12:00:00Z"));
    const { items, storage } = memoryStorage();
    stubBrowser({ search: "?fbclid=IwAR2abc_DEF-123", cookie: consentCookie(true), storage });
    const first = await import("./meta-ids");
    first.rememberClickId();
    const fbc = first.fbcFromClickId();
    expect(JSON.parse(items.get(first.CLICK_STORAGE_KEY) ?? "")).toEqual({
      fbclid: "IwAR2abc_DEF-123",
      clickedAt: Date.now(),
    });

    vi.resetModules();
    vi.setSystemTime(new Date("2026-12-18T13:00:00Z"));
    stubBrowser({ search: "", cookie: consentCookie(true), storage });
    const reloaded = await import("./meta-ids");
    reloaded.rememberClickId();
    expect(reloaded.fbcFromClickId()).toBe(fbc);
  });

  it("flushes the in-memory click id when consent is granted afterwards", async () => {
    const { items, storage } = memoryStorage();
    stubBrowser({ search: "?fbclid=IwAR2abc_DEF-123", storage });
    const ids = await import("./meta-ids");
    const { syncVisitStorage } = await import("./attribution");
    ids.rememberClickId();
    expect(items.has(ids.CLICK_STORAGE_KEY)).toBe(false);

    doc.cookie = consentCookie(true);
    syncVisitStorage(true);
    expect(JSON.parse(items.get(ids.CLICK_STORAGE_KEY) ?? "").fbclid).toBe("IwAR2abc_DEF-123");
  });

  it("clears the stored click id when marketing consent is declined", async () => {
    const { items, storage, getItem } = memoryStorage();
    const { CLICK_STORAGE_KEY } = await import("./meta-ids");
    items.set(CLICK_STORAGE_KEY, JSON.stringify({ fbclid: "IwAR2old", clickedAt: 1766059200000 }));
    stubBrowser({ search: "", cookie: consentCookie(false), storage });
    const { rememberClickId, fbcFromClickId } = await import("./meta-ids");
    const { syncVisitStorage } = await import("./attribution");
    rememberClickId();
    expect(getItem).not.toHaveBeenCalled();
    expect(items.has(CLICK_STORAGE_KEY)).toBe(false);
    expect(fbcFromClickId()).toBeUndefined();

    items.set(CLICK_STORAGE_KEY, JSON.stringify({ fbclid: "IwAR2old", clickedAt: 1766059200000 }));
    syncVisitStorage(false);
    expect(items.has(CLICK_STORAGE_KEY)).toBe(false);
  });

  it("lets a fresh fbclid replace the stored click", async () => {
    const { items, storage, getItem } = memoryStorage();
    const { CLICK_STORAGE_KEY } = await import("./meta-ids");
    items.set(CLICK_STORAGE_KEY, JSON.stringify({ fbclid: "IwAR2old", clickedAt: 1766059200000 }));
    stubBrowser({ search: "?fbclid=IwAR2new", cookie: consentCookie(true), storage });
    vi.resetModules();
    const { rememberClickId, fbcFromClickId } = await import("./meta-ids");
    rememberClickId();
    expect(getItem).not.toHaveBeenCalled();
    expect(fbcFromClickId()).toMatch(/^fb\.1\.\d+\.IwAR2new$/);
    expect(JSON.parse(items.get(CLICK_STORAGE_KEY) ?? "").fbclid).toBe("IwAR2new");
  });

  it("ignores a blocked sessionStorage and a broken stored value", async () => {
    stubBrowser({ search: "?fbclid=IwAR2abc_DEF-123", cookie: consentCookie(true), storage: "throw" });
    const blocked = await import("./meta-ids");
    expect(() => blocked.rememberClickId()).not.toThrow();
    expect(blocked.fbcFromClickId()).toMatch(/IwAR2abc_DEF-123$/);

    vi.resetModules();
    const { items, storage } = memoryStorage();
    items.set("hero-insurance:fbclid", "{");
    stubBrowser({ search: "", cookie: consentCookie(true), storage });
    const broken = await import("./meta-ids");
    expect(() => broken.rememberClickId()).not.toThrow();
    expect(broken.fbcFromClickId()).toBeUndefined();
  });
});
