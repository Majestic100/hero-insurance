import { existsSync } from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { companyPageMetadata } from "@/components/marketing/company-page";
import { guideArticleMetadata } from "@/components/marketing/guide-article-page";
import { blockTexts, type ArticleBlock } from "@/config/article";
import { COMPANY_PAGES } from "@/config/company-pages";
import { GUIDE_ARTICLES } from "@/config/guide-articles";
import { GUIDE_HUB, GUIDE_PAGES } from "@/config/guides";
import { LIFE_EVENT_PAGES } from "@/config/life-events";
import { listicleMetadata, PAID_LISTICLES } from "@/config/listicles";
import {
  findLandingPage,
  LANDING_PAGE_GROUPS,
  LANDING_PAGE_LIST,
  landingPageQuoteHref,
  type LandingPageContent,
} from "@/config/landing-pages";
import { TERMS_CHECKED, TERMS_PATH } from "@/config/terms-comparison";
import { describePartners, PARTNERS, type PartnerConfig } from "@/config/partners";
import { QUOTE_FREE_PATHS } from "@/lib/quote-free-pages";
import {
  breadcrumbSchema,
  collectionPageSchema,
  faqPageSchema,
  guideSchema,
  siteSchema,
} from "@/lib/seo/structured-data";
import { isoDate } from "@/lib/text/danish-date";
import { parseInlineLinks, plainText } from "@/lib/text/inline-links";

/** Every block in a page's longer article, also the ones below coverage and price. */
function articleBlocks({ article = [], coverage, priceFactors }: LandingPageContent): ArticleBlock[] {
  return [
    ...(coverage.blocks ?? []),
    ...(priceFactors?.blocks ?? []),
    ...article.flatMap((part) => (typeof part === "string" ? [] : part.blocks)),
  ];
}

/** The pages built only from sections: life events and guides. */
const SECTION_PAGES = [...LIFE_EVENT_PAGES, ...GUIDE_ARTICLES];

function words(text: string): number {
  return plainText(text).split(/\s+/).length;
}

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
    // Ad landing pages compete with the SEO pages, so they stay out.
    expect(paths.filter((path) => path.startsWith("/lp"))).toEqual([]);
    expect(paths).toContain("/");
    expect(paths).toContain("/tilbud");
    for (const page of [...LANDING_PAGE_LIST, GUIDE_HUB, ...GUIDE_PAGES]) {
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
  it("lists every life-event page and guide, and each listed page exists", () => {
    const listed = GUIDE_PAGES.map((page) => page.path as string);
    for (const page of SECTION_PAGES) {
      expect(listed).toContain(page.path);
    }
    for (const page of [GUIDE_HUB, ...GUIDE_PAGES]) {
      expect(existsSync(path.join(__dirname, page.path, "page.tsx"))).toBe(true);
    }
    expect(new Set(listed).size).toBe(listed.length);
  });

  it("shows every insurance page on the overview, once", () => {
    const shown = LANDING_PAGE_GROUPS.flat().map((page) => page.path);
    expect([...shown].sort()).toEqual(LANDING_PAGE_LIST.map((page) => page.path).sort());
  });
});

describe("pages about named insurers", () => {
  it("are listed as guides and marked as pages without the form", () => {
    const listed = GUIDE_PAGES.map((page) => page.path);
    expect([...COMPANY_PAGES.map((page) => page.path), TERMS_PATH]).toEqual([...QUOTE_FREE_PATHS]);
    for (const page of QUOTE_FREE_PATHS) expect(listed).toContain(page);
  });

  it("have no prices, rates, winner or link to the form, and full tables", () => {
    for (const page of COMPANY_PAGES) {
      const text = JSON.stringify({ ...page, sources: [] });
      expect(text).not.toMatch(/\/tilbud|"cta"|\d\s?(%|pct|kr)|billigst|bedst/i);
      for (const block of page.sections.flatMap((section) => section.blocks)) {
        if (!("table" in block)) continue;
        for (const row of block.table.rows) expect(row.cells).toHaveLength(block.table.columns.length);
      }
    }
  });

  it("name our partner: update `ownInterest` when the partner list changes", () => {
    expect(PARTNERS.map((partner) => partner.name)).toEqual(["BA Agentur (formidler for Tryg)"]);
    for (const page of COMPANY_PAGES) expect(page.ownInterest).toContain(describePartners().names);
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
    const metas = [
      ...LIFE_EVENT_PAGES.map(lifeEventMetadata),
      ...GUIDE_ARTICLES.map(guideArticleMetadata),
      ...PAID_LISTICLES.map(listicleMetadata),
    ];
    for (const meta of metas) {
      const images = meta.openGraph?.images as { url: string; alt: string }[];
      expect(images[0].url).not.toBe("/og/default.png");
      expect(existsSync(path.join(__dirname, "../../public", images[0].url))).toBe(true);
      expect(images[0].alt).toBe(meta.openGraph?.title);
    }
  });
});

describe("titles and descriptions in search results", () => {
  it("keeps every title within 60 characters and gives each page its own", async () => {
    const { lifeEventMetadata } = await import("@/components/marketing/life-event-page");
    const { landingPageMetadata } = await import("@/components/marketing/landing-page");
    const metas = [
      (await import("./page")).metadata,
      (await import("./guide/hvornaar-skifte-forsikring/page")).metadata,
      ...LANDING_PAGE_LIST.map(landingPageMetadata),
      ...LIFE_EVENT_PAGES.map(lifeEventMetadata),
      ...GUIDE_ARTICLES.map(guideArticleMetadata),
      ...COMPANY_PAGES.map(companyPageMetadata),
      (await import("./guide/forsikringsbetingelser/page")).metadata,
      (await import("./guide/page")).metadata,
      (await import("./om-os/page")).metadata,
      (await import("./partnere/page")).metadata,
    ];
    // The Open Graph title is the full title, as in the browser tab.
    const titles = metas.map((meta) => String(meta.openGraph?.title));
    for (const title of titles) {
      expect(title.length, title).toBeLessThanOrEqual(60);
    }
    expect(new Set(titles).size).toBe(titles.length);
    for (const meta of metas) {
      expect(String(meta.description).length, String(meta.description)).toBeLessThanOrEqual(155);
    }
  });
});

describe("landing page texts", () => {
  it("answers the coverage question in 35 to 60 words", () => {
    for (const page of LANDING_PAGE_LIST) {
      expect(page.coverage.title).toMatch(/\?$/);
      expect(words(page.coverage.answer), page.path).toBeGreaterThanOrEqual(35);
      expect(words(page.coverage.answer), page.path).toBeLessThanOrEqual(60);
    }
  });

  it("opens the longer pages with 40 to 60 words, and does not promise a number of offers", () => {
    const pages = LANDING_PAGE_LIST.filter((page) => page.article);
    expect(Object.fromEntries(pages.map((page) => [page.path, page.faq.length]))).toEqual({
      "/bilforsikring": 8,
      "/husforsikring": 7,
      "/indboforsikring": 7,
      "/fritidshusforsikring": 7,
      "/ulykkesforsikring": 7,
      "/sundhedsforsikring": 8,
      "/rejseforsikring": 8,
      "/mc-forsikring": 8,
      "/baadforsikring": 8,
      "/campingforsikring": 9,
      "/dyreforsikring": 8,
      "/livsforsikring": 8,
      "/ejerskifteforsikring": 9,
    });
    for (const page of pages) {
      expect(words(page.intro), page.path).toBeGreaterThanOrEqual(40);
      expect(words(page.intro), page.path).toBeLessThanOrEqual(60);
      expect(JSON.stringify(page)).not.toContain("op til 3");
    }
  });

  it("does the same on the life-event pages and guides", () => {
    expect(Object.fromEntries(SECTION_PAGES.map((page) => [page.path, page.faq.length]))).toEqual({
      "/forsikring-ved-boligkoeb": 8,
      "/forsikring-til-ny-bil": 8,
      "/forsikring-ved-sammenflytning": 8,
      "/guide/samlerabat": 6,
      "/guide/spare-paa-forsikringer": 6,
      "/forsikringen-er-steget": 7,
      "/guide/tid-til-nye-tilbud": 7,
      "/guide/forsikring-ved-boligsalg": 7,
      "/guide/forsikringstjek": 7,
      "/guide/ansvar-delkasko-kasko": 7,
      "/guide/selvrisiko": 7,
      "/guide/forsikring-til-unge": 7,
      "/guide/boerneforsikring": 7,
      "/guide/cykelforsikring": 7,
      "/guide/forsikring-ved-skilsmisse": 7,
      "/guide/anmeld-skade": 7,
    });
    for (const page of SECTION_PAGES) {
      const opening = "summary" in page ? page.summary : page.intro;
      expect(words(opening), page.path).toBeGreaterThanOrEqual(40);
      expect(words(opening), page.path).toBeLessThanOrEqual(60);
      expect(JSON.stringify(page)).not.toMatch(/op til 3/i);
    }
  });

  it("fills every column in the tables", () => {
    const pages = [
      ...LANDING_PAGE_LIST.map((page) => ({
        path: page.path,
        details: page.details,
        blocks: articleBlocks(page),
      })),
      ...SECTION_PAGES.map((page) => ({
        path: page.path,
        details: undefined,
        blocks: page.sections.flatMap((section) => section.blocks),
      })),
    ];
    for (const { path: from, details, blocks } of pages) {
      const tables = [
        ...(details ? [details.table] : []),
        ...blocks.flatMap((block) => ("table" in block ? [block.table] : [])),
      ];
      for (const table of tables) {
        for (const row of table.rows) {
          expect(row.cells.length, `${from}: ${row.label}`).toBe(table.columns.length);
        }
      }
    }
  });

  it("opens the form with the page's own type preselected", () => {
    const hrefOf = (from: string) => landingPageQuoteHref(findLandingPage(from)!);
    expect(hrefOf("/indboforsikring")).toBe("/tilbud?forsikring=indbo");
    expect(hrefOf("/lejlighedsforsikring")).toBe("/tilbud?forsikring=indbo");
    expect(hrefOf("/elbilforsikring")).toBe("/tilbud?forsikring=bil");
  });

  it("only links to pages that exist, and never to itself", () => {
    const pages = [
      ...LANDING_PAGE_LIST.map((page) => ({
        path: page.path,
        texts: [
          page.coverage.answer,
          page.readMore ?? "",
          ...page.coverage.items.map((item) => item.text),
          page.howItWorksNote ?? "",
          ...blockTexts(articleBlocks(page)),
          ...(page.details?.sections.map((item) => item.text) ?? []),
          ...page.faq.map((item) => item.answer),
        ],
      })),
      ...SECTION_PAGES.map((page) => ({
        path: page.path,
        texts: [
          ...blockTexts(page.sections.flatMap((section) => section.blocks)),
          ...page.faq.map((item) => item.answer),
        ],
      })),
    ];
    for (const { path: from, texts } of pages) {
      for (const text of texts) {
        // Nothing left of the [anchor](/path) syntax for the visitor to see.
        expect(plainText(text)).not.toMatch(/\]\(/);
        for (const { href } of parseInlineLinks(text)) {
          if (!href) continue;
          expect(href).not.toBe(from);
          expect(existsSync(path.join(__dirname, href.split("?")[0], "page.tsx")), `${from} -> ${href}`).toBe(true);
        }
      }
    }
  });
});

describe("structured data", () => {
  it("marks up the questions and answers as the visitor reads them", () => {
    const schema = faqPageSchema([{ question: "Hvad?", answer: "Se [husforsikring](/husforsikring) her." }]);
    expect(schema.mainEntity).toEqual([
      {
        "@type": "Question",
        name: "Hvad?",
        acceptedAnswer: { "@type": "Answer", text: "Se husforsikring her." },
      },
    ]);
  });

  it("numbers the breadcrumb and uses the canonical addresses", () => {
    const schema = breadcrumbSchema([
      { path: "/", label: "Forside" },
      { path: "/bilforsikring", label: "Bilforsikring" },
    ]);
    expect(schema.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Forside", item: "https://blivgodtforsikret.dk" },
      {
        "@type": "ListItem",
        position: 2,
        name: "Bilforsikring",
        item: "https://blivgodtforsikret.dk/bilforsikring",
      },
    ]);
  });

  it("lets the page point at its breadcrumb by id", () => {
    const crumbs = [{ path: "/", label: "Forside" }, GUIDE_HUB];
    const page = collectionPageSchema({
      path: GUIDE_HUB.path,
      name: "Guides om forsikring",
      description: "x",
      items: [{ path: "/forsikringen-er-steget", label: "Er din forsikring steget?" }],
    });
    expect(page["@id"]).toBe("https://blivgodtforsikret.dk/guide#webpage");
    expect(page.breadcrumb["@id"]).toBe(breadcrumbSchema(crumbs)["@id"]);
    expect(page.mainEntity.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Er din forsikring steget?",
        url: "https://blivgodtforsikret.dk/forsikringen-er-steget",
      },
    ]);
  });

  it("names the editors as author and the organization as publisher of every guide", () => {
    const [organization] = siteSchema()["@graph"];
    for (const page of GUIDE_PAGES) {
      const content = [...SECTION_PAGES, ...COMPANY_PAGES].find(({ path }) => path === page.path);
      const schema = guideSchema({
        path: page.path,
        headline: "x",
        description: "x",
        image: "/og/default.png",
        // The date in the byline, so a guide is never updated before it is published.
        updated: content?.updated ?? (page.path === TERMS_PATH ? TERMS_CHECKED : "29. december 2026"),
      });
      expect(schema.author.name).toBe("Redaktionen hos Bliv Godt Forsikret");
      expect(schema.author.parentOrganization["@id"]).toBe(organization["@id"]);
      expect(schema.publisher["@id"]).toBe(organization["@id"]);
      expect(schema.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(schema.datePublished! <= schema.dateModified).toBe(true);
    }
  });

  it("shares the guides as articles", () => {
    for (const guide of GUIDE_ARTICLES) {
      expect(guideArticleMetadata(guide).openGraph).toMatchObject({ type: "article" });
    }
  });

  it("reads the date the visitor sees, and fails on a typo", () => {
    expect(isoDate("28. december 2026")).toBe("2026-12-28");
    expect(isoDate("3. maj 2027")).toBe("2027-05-03");
    expect(() => isoDate("28 dec 2026")).toThrow();
  });

  it("has a logo file for the organization", () => {
    expect(existsSync(path.join(__dirname, "../../public/images/logo.png"))).toBe(true);
  });
});

describe("partners as text", () => {
  const partner = (name: string): PartnerConfig => ({
    id: "x",
    name,
    kind: "intermediary",
    insuranceTypes: ["car"],
  });

  it("follows the partner list", () => {
    expect(describePartners([partner("BA Agentur (formidler for Tryg)")])).toEqual({
      count: "én partner",
      names: "BA Agentur, som er formidler for Tryg",
    });
    expect(describePartners([partner("A"), partner("B (formidler for C)"), partner("D")])).toEqual({
      count: "3 partnere",
      names: "A, B (formidler for C) og D",
    });
  });
});

describe("llms.txt", () => {
  it("links to every landing page and guide", async () => {
    const { GET } = await import("./llms.txt/route");
    const text = await GET().text();
    for (const page of [...LANDING_PAGE_LIST, GUIDE_HUB, ...GUIDE_PAGES]) {
      expect(text).toContain(`https://blivgodtforsikret.dk${page.path})`);
    }
  });
});
