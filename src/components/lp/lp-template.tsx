import type { Metadata } from "next";

import { Logo } from "@/components/logo";
import { lpPath, type LpPage } from "@/config/lp-pages";
import { withCity } from "@/lib/lp/city";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { LpFlow } from "./lp-flow";

/** Always noindex: ad pages must not compete with the search pages. */
export function lpMetadata(page: LpPage): Metadata {
  return pageMetadata({
    path: lpPath(page),
    title: withCity(page.title, ""),
    description: page.subtitle,
    robots: { index: false, follow: true },
  });
}

/**
 * The one template for the ad landing pages (/lp/<slug>). Everything that
 * differs is in src/config/lp-pages.ts. (The advertorials: lp-guide-template.tsx.) Only the logo on top, not a link,
 * so nothing leads away from the first step.
 */
export function LpTemplate({ page }: { page: LpPage }) {
  return (
    <main className="mx-auto flex w-full max-w-[calc(var(--container-form)+2*var(--space-page))] flex-1 flex-col px-page pt-3 sm:pt-6">
      <Logo className="h-9 self-start sm:h-11" />
      <LpFlow page={page} />
    </main>
  );
}
