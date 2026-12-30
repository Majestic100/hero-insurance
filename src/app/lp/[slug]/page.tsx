import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { lpMetadata, LpTemplate } from "@/components/lp/lp-template";
import { LP_PAGE_LIST, type LpPage } from "@/config/lp-pages";
import { pristjekRange } from "@/lib/pristjek";

/**
 * Every ad landing page. A new one is an entry in src/config/lp-pages.ts,
 * nothing here.
 */
function findPage(slug: string): LpPage | undefined {
  const page = LP_PAGE_LIST.find((candidate) => candidate.slug === slug);
  if (page?.start !== "price") return page;
  // Only the types with a price range to compare with (config/pristjek-ranges.ts).
  const entries = page.entries?.filter(({ flow }) => flow !== "saml" && pristjekRange(flow));
  return entries?.length ? { ...page, entries } : undefined;
}

export function generateStaticParams() {
  return LP_PAGE_LIST.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/lp/[slug]">): Promise<Metadata> {
  const page = findPage((await params).slug);
  return page ? lpMetadata(page) : {};
}

export default async function LpSlugPage({ params }: PageProps<"/lp/[slug]">) {
  const page = findPage((await params).slug);
  if (!page) notFound();
  return <LpTemplate page={page} />;
}
