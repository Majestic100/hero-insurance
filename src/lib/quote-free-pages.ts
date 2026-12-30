/**
 * Pages about named insurers (config/company-pages.ts). They have no form
 * and no link or button to it, also not in the header, the menu, the footer,
 * the announcement bar, the floating button or the chat: facts about
 * insurers next to our own form could count as insurance distribution, which
 * needs a licence (CLAUDE.md rule 7). Only the paths are here, so the shared
 * browser code does not download the pages' texts.
 */
export const QUOTE_FREE_PATHS = [
  "/guide/tryg-eller-alka",
  "/guide/if-topdanmark-eller-gf",
  // Draft, not found on the live site (config/terms-comparison.ts).
  "/guide/forsikringsbetingelser",
] as const;

export function isQuoteFreePath(pathname: string | null): boolean {
  return (QUOTE_FREE_PATHS as readonly string[]).includes(pathname ?? "");
}
