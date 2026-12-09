import { ListiclePage } from "@/components/marketing/listicle-page";
import { PRICE_LISTICLE, listicleMetadata } from "@/config/listicles";

/** Paid-traffic listicle (noindex). Content in config/listicles.tsx. */
export const metadata = listicleMetadata(PRICE_LISTICLE);

export default function PriceListiclePage() {
  return <ListiclePage content={PRICE_LISTICLE} />;
}
