import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { SIGNS_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(SIGNS_GUIDE);

export default function SignsGuidePage() {
  return <GuideArticlePage guide={SIGNS_GUIDE} />;
}
