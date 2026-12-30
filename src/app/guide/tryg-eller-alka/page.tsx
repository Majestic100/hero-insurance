import { CompanyPage, companyPageMetadata } from "@/components/marketing/company-page";
import { TRYG_ALKA_PAGE } from "@/config/company-pages";

export const metadata = companyPageMetadata(TRYG_ALKA_PAGE);

export default function TrygOrAlkaPage() {
  return <CompanyPage page={TRYG_ALKA_PAGE} />;
}
