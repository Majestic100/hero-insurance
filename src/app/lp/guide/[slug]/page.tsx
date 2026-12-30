import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LpGuideTemplate } from "@/components/lp/lp-guide-template";
import { lpMetadata } from "@/components/lp/lp-template";
import { LP_GUIDES } from "@/config/lp-guides";

/** The advertorials. A new one is an entry in src/config/lp-guides.ts. */
const findGuide = (slug: string) => LP_GUIDES.find(({ page }) => page.slug === slug);

export function generateStaticParams() {
  return LP_GUIDES.map(({ page }) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/lp/guide/[slug]">): Promise<Metadata> {
  const guide = findGuide((await params).slug);
  return guide ? lpMetadata(guide.page) : {};
}

export default async function LpGuidePage({ params }: PageProps<"/lp/guide/[slug]">) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();
  return <LpGuideTemplate guide={guide} />;
}
