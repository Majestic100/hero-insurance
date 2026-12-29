import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { CLAIM_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(CLAIM_GUIDE);

export default function ClaimGuidePage() {
  return <GuideArticlePage guide={CLAIM_GUIDE} />;
}
