import { ListiclePage } from "@/components/marketing/listicle-page";
import { CAR_LISTICLE, listicleMetadata } from "@/config/listicles";

/** Paid-traffic listicle (noindex). Content in config/listicles.tsx. */
export const metadata = listicleMetadata(CAR_LISTICLE);

export default function CarListiclePage() {
  return <ListiclePage content={CAR_LISTICLE} />;
}
