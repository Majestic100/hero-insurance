import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { PRICE_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(PRICE_GUIDE);

export default function PriceIncreasePage() {
  return <GuideArticlePage guide={PRICE_GUIDE} />;
}
