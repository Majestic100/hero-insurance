import type { ArticleSection, Source } from "@/config/article";
import type { QUOTE_FREE_PATHS } from "@/lib/quote-free-pages";

/**
 * Pages with facts about two named insurers ("Tryg eller Alka"). Texts
 * approved by the owner 2026-12-30.
 *
 * Rules (CLAUDE.md rule 7, docs/huskeliste.md):
 * - No form, button or link to the form (lib/quote-free-pages.ts).
 * - Only facts from `sources`. No prices, discount or bonus rates, coverage,
 *   ratings, winner or advice, and names only, never logos.
 * - `ownInterest` says how we earn money and who our partner is. A test
 *   fails when the partner list changes, so the text is updated with it.
 * - Check the facts at least every six months, and when an insurer changes
 *   name or owner; then change `updated`.
 */
export type CompanyPageContent = {
  path: (typeof QUOTE_FREE_PATHS)[number];
  breadcrumb: string;
  metaTitle: string;
  metaDescription: string;
  heading: string;
  /** Shown in the byline: when the facts were last checked. */
  updated: string;
  intro: string;
  ownInterest: string;
  sections: readonly ArticleSection[];
  sources: readonly Source[];
};

export const OWN_INTEREST =
  "Bliv Godt Forsikret er ikke en uvildig sammenligningstjeneste. Vi får betaling for at sende forespørgsler videre til vores partnere. Vores nuværende partner er BA Agentur, som er formidler for Tryg";

export const PAID_FOR = "Intet selskab har betalt for at være med på siden.";

const NOT_COVERED: ArticleSection = {
  id: "ikke-med",
  title: "Det siger siden ikke noget om",
  blocks: [
    {
      text: "Vi har ikke sammenlignet priser, dækninger eller kundetilfredshed. Pris og vilkår afhænger af dig og den enkelte forsikring. Læs betingelserne hos selskaberne, og kontakt dem, du selv er interesseret i.",
    },
  ],
};

export const TRYG_ALKA_PAGE: CompanyPageContent = {
  path: "/guide/tryg-eller-alka",
  breadcrumb: "Tryg eller Alka",
  metaTitle: "Tryg eller Alka? Det er forskellen",
  metaDescription:
    "Alka er ejet af Tryg, men er sit eget brand. Se, hvem der står bag, hvem de forsikrer, og hvordan bonus fungerer.",
  heading: "Tryg eller Alka: hvad er forskellen?",
  updated: "30. december 2026",
  intro:
    "Alka er ejet af Tryg Forsikring, men drives som et selvstændigt brand. Vælger du mellem de to, vælger du altså mellem to brands i samme koncern.",
  ownInterest: `${OWN_INTEREST}. ${PAID_FOR}`,
  sections: [
    {
      id: "forskelle",
      title: "Tryg og Alka side om side",
      blocks: [
        {
          table: {
            title: "Fakta om Tryg og Alka",
            columns: ["Tryg", "Alka"],
            rows: [
              {
                label: "Hvem står bag?",
                cells: ["Tryg Forsikring A/S, som er ejet af Tryg A/S", "Et brand ejet af Tryg Forsikring"],
              },
              { label: "Hvem forsikrer de?", cells: ["Private og virksomheder", "Private"] },
              {
                label: "Baggrund",
                cells: [
                  "Skabt ved flere fusioner. Den ældste del er fra 1731",
                  "Rødder i arbejderbevægelsen. Købet blev aftalt i 2017 og godkendt året efter",
                ],
              },
              {
                label: "Mulighed for bonus fra TryghedsGruppen?",
                cells: ["Ja, hvis du opfylder betingelserne", "Ja, hvis du opfylder betingelserne"],
              },
            ],
          },
        },
      ],
    },
    {
      id: "bonus",
      title: "Sådan fungerer bonussen",
      blocks: [
        {
          text: "Bonussen kommer fra TryghedsGruppen, som er den største aktionær i Tryg. TryghedsGruppens repræsentantskab beslutter hvert år i marts, hvor stor den skal være. Du skal blandt andet stå som forsikringstager på policen og være medlem både ved årsskiftet og på dagen for beslutningen.",
        },
      ],
    },
    NOT_COVERED,
  ],
  sources: [
    { label: "Lex: Tryg Forsikring", href: "https://lex.dk/Tryg_Forsikring" },
    { label: "Lex: Alka", href: "https://lex.dk/Alka" },
    { label: "Tryg: Bonus", href: "https://tryg.dk/om-tryg/bonus" },
    {
      label: "TryghedsGruppen: Medlemmer kan få bonus",
      href: "https://tryghed.dk/medlemmer/dit-medlemskab/medlemmer-kan-faa-bonus",
    },
  ],
};

export const IF_GF_PAGE: CompanyPageContent = {
  path: "/guide/if-topdanmark-eller-gf",
  breadcrumb: "If (Topdanmark) eller GF",
  metaTitle: "If (Topdanmark) eller GF Forsikring? Fakta om begge",
  metaDescription:
    "Topdanmark hedder nu If. Se, hvordan If og GF Forsikring adskiller sig på ejerskab, samlerabat og overskudsdeling.",
  heading: "If (tidligere Topdanmark) eller GF: hvad er forskellen?",
  updated: "30. december 2026",
  intro:
    "Topdanmark skiftede navn til If den 24. november 2026. Den tydeligste forskel er, at GF Forsikring er ejet af medlemmerne og deler overskud med dem, mens If er et nordisk forsikringsselskab.",
  ownInterest: `${OWN_INTEREST}, en konkurrent til begge selskaber på siden. ${PAID_FOR}`,
  sections: [
    {
      id: "forskelle",
      title: "If og GF side om side",
      blocks: [
        {
          table: {
            title: "Fakta om If og GF Forsikring",
            columns: ["If (tidligere Topdanmark)", "GF Forsikring"],
            rows: [
              {
                label: "Hvem er de?",
                cells: [
                  "Nordisk selskab med rødder i Danmark, Sverige, Norge, Finland og de baltiske lande",
                  "Medlemsejet dansk selskab med 28 forsikringsklubber og 48 kontorer",
                ],
              },
              {
                label: "Hvad kræver samlerabat?",
                cells: [
                  "Indboforsikring og mindst én anden udvalgt forsikring af en anden type",
                  "Mindst tre udvalgte forsikringer. Bilforsikring tæller ikke med",
                ],
              },
              {
                label: "Overskudsdeling",
                cells: [
                  "Ikke nævnt i fordelsprogrammet",
                  "Ja, når der er overskud. Den trækkes fra prisen, når du betaler",
                ],
              },
              {
                label: "Hvem kan blive kunde?",
                cells: ["Private, virksomheder og landbrug", "Alle kan blive medlem"],
              },
            ],
          },
        },
      ],
    },
    {
      id: "topdanmark",
      title: "Var du kunde i Topdanmark?",
      blocks: [
        {
          text: "If oplyser, at forsikringerne fortsætter, og at navneskiftet ikke i sig selv ændrer priser, dækninger eller vilkår. Nye skader skal anmeldes til If.",
        },
      ],
    },
    NOT_COVERED,
  ],
  sources: [
    {
      label: "If: Topdanmark er nu en del af If",
      href: "https://www.if.dk/privat/information/topdanmark-er-nu-en-del-af-if",
    },
    {
      label: "If: Fordelsprogram",
      href: "https://www.if.dk/privat/information/hvorfor-vaelge-if/fordelsprogram",
    },
    { label: "GF Forsikring: Om GF", href: "https://www.gfforsikring.dk/om-gf/" },
    { label: "GF Forsikring: Samlerabat", href: "https://www.gfforsikring.dk/medlemsfordele/samlerabat/" },
    {
      label: "GF Forsikring: Overskudsdeling",
      href: "https://www.gfforsikring.dk/medlemsfordele/overskudsdeling/",
    },
  ],
};

export const COMPANY_PAGES: readonly CompanyPageContent[] = [TRYG_ALKA_PAGE, IF_GF_PAGE];
