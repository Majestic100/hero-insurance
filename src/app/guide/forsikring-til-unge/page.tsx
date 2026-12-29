import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { YOUNG_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(YOUNG_GUIDE);

export default function YoungGuidePage() {
  return <GuideArticlePage guide={YOUNG_GUIDE} />;
}
