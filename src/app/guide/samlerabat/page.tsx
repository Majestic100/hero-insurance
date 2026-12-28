import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { BUNDLE_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(BUNDLE_GUIDE);

export default function BundleGuidePage() {
  return <GuideArticlePage guide={BUNDLE_GUIDE} />;
}
