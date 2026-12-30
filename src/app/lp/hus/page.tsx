import { lpMetadata, LpTemplate } from "@/components/lp/lp-template";
import { LP_PAGES } from "@/config/lp-pages";

const page = LP_PAGES.hus;

export const metadata = lpMetadata(page);

export default function LpHusPage() {
  return <LpTemplate page={page} />;
}
