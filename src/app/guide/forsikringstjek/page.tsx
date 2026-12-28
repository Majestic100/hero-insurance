import { GuideArticlePage, guideArticleMetadata } from "@/components/marketing/guide-article-page";
import { InsuranceCheck } from "@/components/marketing/insurance-check";
import { JsonLd } from "@/components/seo/json-ld";
import { CHECK_GUIDE } from "@/config/guide-articles";
import { webApplicationSchema } from "@/lib/seo/structured-data";

export const metadata = guideArticleMetadata(CHECK_GUIDE);

/** The checklist, and a guide that explains the same for everyone, also without JavaScript. */
export default function InsuranceCheckPage() {
  return (
    <>
      <JsonLd
        data={webApplicationSchema({
          path: CHECK_GUIDE.path,
          name: CHECK_GUIDE.breadcrumb,
          description: CHECK_GUIDE.metaDescription,
        })}
      />
      <GuideArticlePage guide={CHECK_GUIDE} tool={<InsuranceCheck />} />
    </>
  );
}
