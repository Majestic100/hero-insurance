import { ListiclePage } from "@/components/marketing/listicle-page";
import { listicleMetadata, SIGNS_LISTICLE } from "@/config/listicles";

/**
 * Listicle for problem-aware visitors (ICP doc, 2026-12-08). Content in
 * config/listicles.tsx; it names moments to look at one's options, never
 * what to insure or which insurer to choose (CLAUDE.md rule 7).
 */
export const metadata = listicleMetadata(SIGNS_LISTICLE);

export default function SignsGuidePage() {
  return <ListiclePage content={SIGNS_LISTICLE} />;
}
