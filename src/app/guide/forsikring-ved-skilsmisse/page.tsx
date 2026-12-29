import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { DIVORCE_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(DIVORCE_GUIDE);

export default function DivorceGuidePage() {
  return <GuideArticlePage guide={DIVORCE_GUIDE} />;
}
