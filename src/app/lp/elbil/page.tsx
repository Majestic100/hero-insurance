import { lpMetadata, LpTemplate } from "@/components/lp/lp-template";
import { LP_PAGES } from "@/config/lp-pages";

const page = LP_PAGES.elbil;

export const metadata = lpMetadata(page);

export default function LpElbilPage() {
  return <LpTemplate page={page} />;
}
