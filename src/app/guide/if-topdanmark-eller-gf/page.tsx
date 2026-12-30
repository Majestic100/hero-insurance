import { CompanyPage, companyPageMetadata } from "@/components/marketing/company-page";
import { IF_GF_PAGE } from "@/config/company-pages";

export const metadata = companyPageMetadata(IF_GF_PAGE);

export default function IfOrGfPage() {
  return <CompanyPage page={IF_GF_PAGE} />;
}
