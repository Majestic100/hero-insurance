import { GUIDE_PAGES } from "@/config/guides";
import { COMPANY, SITE, SITE_URL } from "@/config/site";
import { DEFAULT_DESCRIPTION } from "@/lib/seo/page-metadata";
import { isoDate } from "@/lib/text/danish-date";
import { plainText } from "@/lib/text/inline-links";

/** One step in the breadcrumb. The last one is the page itself. */
export type Crumb = { path: string; label: string };

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** The canonical address of a path; the homepage without a trailing slash, as in the sitemap. */
function absoluteUrl(path: string): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/** Exactly the questions and answers shown on the page, without link markup. */
export function faqPageSchema(items: readonly { question: string; answer: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: plainText(answer) },
    })),
  };
}

/** The id other markup on the same page refers to the breadcrumb by. */
function breadcrumbId(path: string): string {
  return `${absoluteUrl(path)}#breadcrumb`;
}

export function breadcrumbSchema(crumbs: readonly Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId(crumbs[crumbs.length - 1].path),
    itemListElement: crumbs.map(({ path, label }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: label,
      item: absoluteUrl(path),
    })),
  };
}

/** What AboutPage and CollectionPage share: the page, its site and its breadcrumb. */
function webPage(type: string, page: { path: string; name: string; description: string }) {
  return {
    "@type": type,
    "@id": `${absoluteUrl(page.path)}#webpage`,
    url: absoluteUrl(page.path),
    name: page.name,
    description: page.description,
    inLanguage: "da-DK",
    isPartOf: { "@id": WEBSITE_ID },
    breadcrumb: { "@id": breadcrumbId(page.path) },
  };
}

export function aboutPageSchema(page: { path: string; name: string; description: string }) {
  return {
    ...webPage("AboutPage", page),
    about: { "@id": ORGANIZATION_ID },
    mainEntity: { "@id": ORGANIZATION_ID },
  };
}

/** An overview page: `items` are the pages it lists, in the order shown. */
export function collectionPageSchema({
  items,
  ...page
}: {
  path: string;
  name: string;
  description: string;
  items: readonly Crumb[];
}) {
  return {
    ...webPage("CollectionPage", page),
    publisher: { "@id": ORGANIZATION_ID },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map(({ path, label }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: label,
        url: absoluteUrl(path),
      })),
    },
  };
}

/**
 * A guide. The author is the site's own editors, as in the byline: no
 * invented person. The publisher is the brand, by reference to the
 * organization that is on every page.
 */
export function guideSchema({
  path,
  headline,
  description,
  image,
  updated,
}: {
  path: string;
  /** The page's h1. */
  headline: string;
  description: string;
  /** Path of the share image. */
  image: string;
  /** The date in the byline, e.g. "28. december 2026". */
  updated: string;
}) {
  const published = GUIDE_PAGES.find((page) => page.path === path)?.published;
  return {
    "@type": "Article",
    "@id": `${absoluteUrl(path)}#article`,
    mainEntityOfPage: absoluteUrl(path),
    headline,
    description,
    image: `${SITE_URL}${image}`,
    inLanguage: "da-DK",
    ...(published ? { datePublished: published } : {}),
    dateModified: isoDate(updated),
    author: {
      "@type": "Organization",
      name: `Redaktionen hos ${SITE.name}`,
      url: absoluteUrl("/om-os"),
      parentOrganization: { "@id": ORGANIZATION_ID },
    },
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": WEBSITE_ID },
  };
}

/** A free tool that runs in the page, e.g. the checklist at /guide/forsikringstjek. */
export function webApplicationSchema({
  path,
  name,
  description,
}: {
  path: string;
  name: string;
  description: string;
}) {
  return {
    "@type": "WebApplication",
    "@id": `${absoluteUrl(path)}#app`,
    name,
    description,
    url: absoluteUrl(path),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    inLanguage: "da-DK",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/**
 * The brand and the website, on every page (app/layout.tsx), so the other
 * markup can refer to them by id. A plain Organization, never
 * InsuranceAgency: we are a lead service, not a distributor (CLAUDE.md rule 7).
 */
export function siteSchema() {
  return {
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: SITE.name,
        legalName: COMPANY.name,
        url: SITE_URL,
        logo: `${SITE_URL}/images/logo.png`,
        description: DEFAULT_DESCRIPTION,
        email: SITE.email,
        ...(COMPANY.postalAddress
          ? {
              address: {
                "@type": "PostalAddress",
                streetAddress: COMPANY.postalAddress.street,
                postalCode: COMPANY.postalAddress.postalCode,
                addressLocality: COMPANY.postalAddress.city,
                addressCountry: "DK",
              },
            }
          : {}),
        ...(COMPANY.cvr
          ? {
              identifier: { "@type": "PropertyValue", propertyID: "CVR", value: COMPANY.cvr },
              taxID: COMPANY.cvr,
            }
          : {}),
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: SITE.email,
          availableLanguage: "da",
        },
        sameAs: SITE.profiles.map((profile) => profile.href),
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE.name,
        url: SITE_URL,
        inLanguage: "da-DK",
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}
