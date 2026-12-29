import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { CHILD_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(CHILD_GUIDE);

export default function ChildGuidePage() {
  return <GuideArticlePage guide={CHILD_GUIDE} />;
}
