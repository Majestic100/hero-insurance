import { COMPANY, SITE, SITE_URL } from "@/config/site";
import { DEFAULT_DESCRIPTION } from "@/lib/seo/page-metadata";
import { plainText } from "@/lib/text/inline-links";

/** One step in the breadcrumb. The last one is the page itself. */
export type Crumb = { path: string; label: string };

const ORGANIZATION_ID = `${SITE_URL}/#organization`;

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

export function breadcrumbSchema(crumbs: readonly Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ path, label }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: label,
      item: absoluteUrl(path),
    })),
  };
}

/**
 * The brand and the website, for the homepage. A plain Organization, never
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
        address: { "@type": "PostalAddress", addressLocality: "Aarhus", addressCountry: "DK" },
        ...(COMPANY.cvr
          ? { identifier: { "@type": "PropertyValue", propertyID: "CVR", value: COMPANY.cvr } }
          : {}),
        sameAs: SITE.profiles.map((profile) => profile.href),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE.name,
        url: SITE_URL,
        inLanguage: "da-DK",
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}
