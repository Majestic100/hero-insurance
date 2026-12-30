import { lpMetadata, LpTemplate } from "@/components/lp/lp-template";
import { LP_PAGES } from "@/config/lp-pages";

const page = LP_PAGES.prisstigning;

export const metadata = lpMetadata(page);

export default function LpPrisstigningPage() {
  return <LpTemplate page={page} />;
}
