import type { Metadata } from "next";
import { Geist_Mono, IBM_Plex_Sans } from "next/font/google";
import { AnnouncementBar } from "@/components/announcement-bar";
import { ConsentBanner } from "@/components/consent-banner";
import { ConsentBoot } from "@/components/consent-boot";
import { FloatingCta } from "@/components/floating-cta";
import { SiteFooter } from "@/components/site-footer";
import { JsonLd } from "@/components/seo/json-ld";
import { SiteHeader } from "@/components/site-header";
import { GUIDE_ARTICLES } from "@/config/guide-articles";
import { LIFE_EVENT_PAGES } from "@/config/life-events";
import { IS_INDEXABLE, SITE, SITE_URL } from "@/config/site";
import { quoteFormHref } from "@/lib/form/url-params";
import { DEFAULT_DESCRIPTION, DEFAULT_SHARE_IMAGE, DEFAULT_TITLE } from "@/lib/seo/page-metadata";
import { siteSchema } from "@/lib/seo/structured-data";
import { ConsentProvider } from "@/lib/tracking/consent-context";
import { MicrosoftClarity } from "@/lib/tracking/clarity";
import { GoogleAdsTag } from "@/lib/tracking/google-ads-tag";
import { MetaPixel } from "@/lib/tracking/meta-pixel";
import "./globals.css";

// One family for everything (headings, text, form): IBM Plex Sans, the
// font of the Danish public design system (borger.dk), chosen for
// legibility and clear æ, ø and å.
const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
});

// Only the cookie names on /cookiepolitik: fetched there, not preloaded on
// every page.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

/** Worked out here, on the server: the guides' texts would be a lot of code for the browser. */
const GUIDE_HREFS = Object.fromEntries(
  [...LIFE_EVENT_PAGES, ...GUIDE_ARTICLES]
    .filter((page) => page.types.length > 0)
    .map((page) => [page.path, quoteFormHref(page.types)]),
);

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE.name}`,
  },
  description: DEFAULT_DESCRIPTION,
  // Pages without their own metadata (404, thank-you page). Pages with
  // metadata use pageMetadata(), which replaces this as a whole.
  openGraph: {
    type: "website",
    locale: "da_DK",
    siteName: SITE.name,
    images: [{ url: DEFAULT_SHARE_IMAGE.src, width: 1200, height: 630, alt: DEFAULT_TITLE }],
  },
  ...(IS_INDEXABLE ? {} : { robots: { index: false, follow: false } }),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="da"
      // ConsentBoot marks <html> before React starts.
      suppressHydrationWarning
      className={`${plexSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ConsentBoot />
        <JsonLd data={siteSchema()} />
        <ConsentProvider>
          <AnnouncementBar />
          <SiteHeader />
          {/* At least one screen tall below the header, so the footer never
              shows on first view of a short page (the quote form, the
              thank-you page): it only appears once the visitor scrolls. */}
          <div className="flex min-h-[calc(100dvh-var(--header-h))] flex-1 flex-col">
            {children}
          </div>
          <SiteFooter />
          <FloatingCta guideHrefs={GUIDE_HREFS} />
          <ConsentBanner />
          <MetaPixel />
          <GoogleAdsTag />
          <MicrosoftClarity />
        </ConsentProvider>
      </body>
    </html>
  );
}
