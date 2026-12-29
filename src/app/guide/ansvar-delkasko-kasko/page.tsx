import { guideArticleMetadata, GuideArticlePage } from "@/components/marketing/guide-article-page";
import { CAR_COVER_GUIDE } from "@/config/guide-articles";

export const metadata = guideArticleMetadata(CAR_COVER_GUIDE);

export default function CarCoverGuidePage() {
  return <GuideArticlePage guide={CAR_COVER_GUIDE} />;
}
