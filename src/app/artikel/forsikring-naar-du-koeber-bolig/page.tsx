import { ListiclePage } from "@/components/marketing/listicle-page";
import { HOME_LISTICLE, listicleMetadata } from "@/config/listicles";

/** Paid-traffic listicle (noindex). Content in config/listicles.tsx. */
export const metadata = listicleMetadata(HOME_LISTICLE);

export default function HomeListiclePage() {
  return <ListiclePage content={HOME_LISTICLE} />;
}
