import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { HOME_SALE_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(HOME_SALE_GUIDE);

export default function HomeSaleGuidePage() {
  return <GuideArticlePage guide={HOME_SALE_GUIDE} />;
}
