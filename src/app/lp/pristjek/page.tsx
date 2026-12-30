import { notFound } from "next/navigation";

import { lpMetadata, LpTemplate } from "@/components/lp/lp-template";
import { LP_PAGES, type LpPage } from "@/config/lp-pages";
import { pristjekRange } from "@/lib/pristjek";

/** Only the types with a price range to compare with (config/pristjek-ranges.ts). */
const page: LpPage = {
  ...LP_PAGES.pristjek,
  entries: LP_PAGES.pristjek.entries.filter(({ flow }) => pristjekRange(flow)),
};

export const metadata = lpMetadata(page);

export default function LpPristjekPage() {
  if (!page.entries?.length) notFound();
  return <LpTemplate page={page} />;
}
