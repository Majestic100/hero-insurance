import { lpMetadata, LpTemplate } from "@/components/lp/lp-template";
import { LP_PAGES } from "@/config/lp-pages";

const page = LP_PAGES.saml;

export const metadata = lpMetadata(page);

export default function LpSamlPage() {
  return <LpTemplate page={page} />;
}
