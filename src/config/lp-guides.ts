import { LP_PAGES, type LpPage } from "./lp-pages";

/**
 * Advertorials for cold Meta traffic (owner, 2026-12-30): /lp/guide/<slug>.
 * A short article with the start field in the middle and at the end, which
 * opens the same one-question-per-screen flow as the other /lp pages.
 * Always noindex.
 *
 * Copy rules: CLAUDE.md rule 7 (facts, no advice, no prices or rankings of
 * insurers). Every number needs a source; `usesKfst` shows the source line
 * for the KFST report (config/guides.ts).
 */
export type LpGuide = {
  /** The flow, with the guide's own slug, title and lead. */
  page: LpPage;
  /** Three or four short paragraphs. The first start field comes after `startAfter` of them. */
  blocks: readonly { title: string; text: string }[];
  startAfter: number;
  /** Above the start field in the middle, and at the end. */
  middleTitle: string;
  endTitle: string;
  usesKfst: boolean;
};

export const LP_GUIDES: readonly LpGuide[] = [
  {
    page: {
      ...LP_PAGES.bil,
      slug: "dyr-bilforsikring",
      guide: true,
      // TEKSTBLOK 1: overskrift
      title: "3 ting, der gør din bilforsikring dyrere i år",
      // TEKSTBLOK 2: indledning
      subtitle:
        "Er din bilforsikring steget, uden at du har haft en skade? Her er tre ting, der kan forklare det.",
    },
    blocks: [
      {
        // TEKSTBLOK 3: første ting
        title: "1. Prisen følger lønnen",
        text: "De fleste selskaber hæver prisen hvert år i takt med lønudviklingen. Det står i forsikringsbetingelserne, så det bliver ikke nødvendigvis varslet. I 2023 og 2024 steg priserne mere end lønningerne.",
      },
      {
        // TEKSTBLOK 4: anden ting
        title: "2. Du har været kunde længe",
        text: "Selskaberne tjener mere på loyale kunder end på nye. For en kunde med ti års anciennitet eller mere er den årlige merbetaling 425 kr. på bilforsikringen.",
      },
      {
        // TEKSTBLOK 5: tredje ting
        title: "3. Skaderne er blevet dyrere",
        text: "Selskabet kan hæve prisen for en hel gruppe kunder, fordi udgifterne til skader er steget, fx til reparationer. Det kan ramme dig, også selv om du aldrig har haft en skade.",
      },
      {
        // TEKSTBLOK 6: afslutning
        title: "Se, hvad andre selskaber vil tilbyde",
        text: "Skriv din nummerplade, så finder vi bilen for dig. Du svarer på ét spørgsmål ad gangen, og du vælger selv, om du vil skifte.",
      },
    ],
    startAfter: 2,
    // TEKSTBLOK 7: over startfelterne
    middleTitle: "Få tilbud på din bilforsikring",
    endTitle: "Klar til at få tilbud?",
    usesKfst: true,
  },
];
