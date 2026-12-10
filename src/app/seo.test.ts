import { existsSync } from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { GUIDE_PAGES } from "@/config/guides";
import { LIFE_EVENT_PAGES } from "@/config/life-events";
import { listicleMetadata, PAID_LISTICLES } from "@/config/listicles";
import { LANDING_PAGE_LIST } from "@/config/landing-pages";

/** robots.ts and sitemap.ts read VERCEL_ENV at import, so import fresh. */
async function load(vercelEnv: string | undefined, productionUrl = "blivgodtforsikret.dk") {
  vi.resetModules();
  vi.stubEnv("VERCEL_ENV", vercelEnv);
  vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", productionUrl);
  const robots = (await import("./robots")).default;
  const sitemap = (await import("./sitemap")).default;
  return { robots: robots(), sitemap: sitemap() };
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("robots.txt", () => {
  it("keeps search engines out of the test address and local builds", async () => {
    for (const env of [undefined, "preview", "development"]) {
      const { robots } = await load(env);
      expect(robots.rules).toEqual({ userAgent: "*", disallow: "/" });
      expect(robots.sitemap).toBeUndefined();
    }
  });

  it("keeps them out of production while it runs on vercel.app (before launch)", async () => {
    const { robots } = await load("production", "hero-insurance-rho.vercel.app");
    expect(robots.rules).toEqual({ userAgent: "*", disallow: "/" });
  });

  it("lets them into production, except the API and the thank-you page", async () => {
    const { robots } = await load("production");
    expect(robots.rules).toEqual({
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/tilbud/tak", "/partner/"],
    });
    expect(robots.sitemap).toMatch(/^https:\/\/[^/]+\/sitemap\.xml$/);
  });
});

describe("sitemap.xml", () => {
  it("lists the homepage, the form, every landing page and guide, once each", async () => {
    const { sitemap } = await load("production");
    const paths = sitemap.map((entry) => new URL(entry.url).pathname);
    expect(paths).toContain("/");
    expect(paths).toContain("/tilbud");
    for (const page of [...LANDING_PAGE_LIST, ...GUIDE_PAGES]) {
      expect(paths).toContain(page.path);
    }
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("leaves out the thank-you page and the API", async () => {
    const { sitemap } = await load("production");
    for (const entry of sitemap) {
      expect(entry.url).not.toMatch(/\/tilbud\/tak|\/api\//);
    }
  });
});

describe("guide pages", () => {
  it("lists every life-event page, and each listed page exists", () => {
    const listed = GUIDE_PAGES.map((page) => page.path as string);
    for (const page of LIFE_EVENT_PAGES) {
      expect(listed).toContain(page.path);
    }
    for (const page of GUIDE_PAGES) {
      expect(existsSync(path.join(__dirname, page.path, "page.tsx"))).toBe(true);
    }
  });
});

describe("paid listicles", () => {
  it("exist, are noindex and stay out of the sitemap and the guide list", async () => {
    const { sitemap } = await load("production");
    const paths = sitemap.map((entry) => new URL(entry.url).pathname);
    const guides = GUIDE_PAGES.map((page) => page.path as string);
    for (const page of PAID_LISTICLES) {
      expect(existsSync(path.join(__dirname, page.path, "page.tsx"))).toBe(true);
      expect(listicleMetadata(page).robots).toEqual({ index: false, follow: true });
      expect(paths).not.toContain(page.path);
      expect(guides).not.toContain(page.path);
    }
  });
});

describe("share metadata (Facebook)", () => {
  it("sets og:url to the canonical path, with an image and alt text", async () => {
    const { pageMetadata } = await import("@/lib/seo/page-metadata");
    const meta = pageMetadata({ path: "/om-os", title: "Om os", description: "x" });
    expect(meta.alternates?.canonical).toBe("/om-os");
    expect(meta.openGraph).toMatchObject({
      url: "/om-os",
      title: "Om os | Bliv Godt Forsikret",
      images: [
        { url: "/og/default.png", width: 1200, height: 630, alt: "Om os | Bliv Godt Forsikret" },
      ],
    });
  });

  it("gives every funnel page its own share image, and the file exists", async () => {
    const { lifeEventMetadata } = await import("@/components/marketing/life-event-page");
    const { listicleMetadata, PAID_LISTICLES, SIGNS_LISTICLE } = await import("@/config/listicles");
    const metas = [
      ...LIFE_EVENT_PAGES.map(lifeEventMetadata),
      ...[...PAID_LISTICLES, SIGNS_LISTICLE].map(listicleMetadata),
    ];
    for (const meta of metas) {
      const images = meta.openGraph?.images as { url: string; alt: string }[];
      expect(images[0].url).not.toBe("/og/default.png");
      expect(existsSync(path.join(__dirname, "../../public", images[0].url))).toBe(true);
      expect(images[0].alt).toBe(meta.openGraph?.title);
    }
  });
});
