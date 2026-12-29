import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { BIKE_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(BIKE_GUIDE);

export default function BikeGuidePage() {
  return <GuideArticlePage guide={BIKE_GUIDE} />;
}
