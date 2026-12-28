import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { SAVE_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(SAVE_GUIDE);

export default function SaveGuidePage() {
  return <GuideArticlePage guide={SAVE_GUIDE} />;
}
