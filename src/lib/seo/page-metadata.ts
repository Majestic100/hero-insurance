import type { Metadata } from "next";

import { SITE } from "@/config/site";

/**
 * Metadata for one page: title, description, canonical URL and Open Graph
 * (Facebook, Messenger, LinkedIn). Every page should use this, because
 * Next.js replaces the layout's `openGraph` as a whole instead of merging
 * it, so a page that sets its own would otherwise lose og:url, the site
 * name or the image.
 *
 * Share images are static files in public/og (1200x630): photos cropped
 * from public/images/guides for the funnel pages, and default.png (the
 * brand card) for the rest. There is deliberately no opengraph-image
 * file: file-based images override this config, so every page would share
 * one image and one alt text (Facebook debugger, 2026-12-09).
 */
export type ShareImage = { src: string; alt?: string };

export const DEFAULT_DESCRIPTION =
  "Få tilbud på bil-, indbo-, hus- og andre forsikringer. Udfyld én formular, og få tilbud fra forsikringsselskaber og formidlere. Gratis og uforpligtende.";

export const DEFAULT_TITLE = `${SITE.name}: få tilbud på dine forsikringer`;

export const DEFAULT_SHARE_IMAGE = { src: "/og/default.png" } as const;

/** The 1200x630 crop in public/og of a photo in public/images/guides. */
export function shareImageOf(photo: string): string {
  return photo.replace("/images/guides/", "/og/").replace(".webp", ".jpg");
}

export function pageMetadata({
  path,
  title,
  brandInTitle = true,
  description,
  image = DEFAULT_SHARE_IMAGE,
  type = path.startsWith("/artikel/") || path.startsWith("/guide/") ? "article" : "website",
  robots,
}: {
  path: string;
  /** Page title; the layout adds " | Bliv Godt Forsikret". None: the default title. */
  title?: string;
  /** false: the title without the brand, to stay within 60 characters. */
  brandInTitle?: boolean;
  description?: string;
  image?: ShareImage;
  /** og:type. Articles under /artikel and /guide get theirs from the path. */
  type?: "article" | "website";
  robots?: Metadata["robots"];
}): Metadata {
  // As in the browser tab: the layout's title template adds the brand.
  const shareTitle = title ? (brandInTitle ? `${title} | ${SITE.name}` : title) : DEFAULT_TITLE;
  const shareDescription = description ?? DEFAULT_DESCRIPTION;
  return {
    ...(title ? { title: brandInTitle ? title : { absolute: title } } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: path },
    openGraph: {
      type,
      locale: "da_DK",
      siteName: SITE.name,
      url: path,
      title: shareTitle,
      description: shareDescription,
      images: [
        {
          url: image.src,
          width: 1200,
          height: 630,
          alt: image.alt ?? shareTitle,
        },
      ],
    },
    ...(robots ? { robots } : {}),
  };
}
