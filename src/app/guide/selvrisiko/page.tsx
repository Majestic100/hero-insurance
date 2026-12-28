import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { DEDUCTIBLE_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(DEDUCTIBLE_GUIDE);

export default function DeductibleGuidePage() {
  return <GuideArticlePage guide={DEDUCTIBLE_GUIDE} />;
}
