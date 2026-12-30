/** The overview of all guides. */
export const GUIDE_HUB = { path: "/guide", label: "Guides" } as const;

export type GuidePage = {
  path: string;
  /** In the footer and llms.txt. */
  label: string;
  /** On the overview, when it differs from `label`. */
  cardLabel?: string;
  /** On the overview: what the page is about, in one sentence. */
  description: string;
  /** First day on the site (ISO date), for the Article markup. */
  published: string;
};

/**
 * Marketing pages that are not about one insurance type: funnels by
 * awareness stage (ICP doc, 2026-12-08) and life events, grouped as on the
 * overview at /guide. The one list behind the overview, the footer, the
 * sitemap and llms.txt. Keep the copy within CLAUDE.md rule 7: general
 * information, no advice on what to choose, no rankings of insurers. The
 * pages about named insurers have their own rules (config/company-pages.ts).
 */
export const GUIDE_CATEGORIES: readonly {
  id: string;
  title: string;
  pages: readonly GuidePage[];
}[] = [
  {
    id: "skift-og-pris",
    title: "Skift forsikring og hold øje med prisen",
    pages: [
      {
        path: "/guide/forsikringstjek",
        label: "Forsikringstjek",
        cardLabel: "Forsikringstjek: hvilke forsikringer skal du have?",
        description:
          "Svar på fire spørgsmål, og se, hvilke forsikringer der er lovpligtige, og hvilke der typisk er relevante.",
        published: "2026-12-28",
      },
      {
        path: "/guide/hvornaar-skifte-forsikring",
        label: "Hvornår skal du skifte forsikring?",
        description:
          "Se de typiske anledninger til at skifte forsikringsselskab, opsigelsesvarsler og trinene i et skifte.",
        published: "2026-12-08",
      },
      {
        path: "/forsikringen-er-steget",
        label: "Er din forsikring steget?",
        description:
          "Læs om, hvorfor din forsikring kan blive dyrere, og hvad du kan gøre, når prisen stiger.",
        published: "2026-12-08",
      },
      {
        path: "/guide/tid-til-nye-tilbud",
        label: "Tid til nye tilbud?",
        description:
          "Se 7 tegn på, at det kan være tid til at hente nye tilbud på dine forsikringer.",
        published: "2026-12-08",
      },
      // Guides built from config/guide-articles.ts.
      {
        path: "/guide/samlerabat",
        label: "Samlerabat: kan det betale sig at samle sine forsikringer?",
        description:
          "Læs, hvad samlerabat er, og hvordan du vurderer, om det kan betale sig at samle dine forsikringer.",
        published: "2026-12-28",
      },
      {
        path: "/guide/spare-paa-forsikringer",
        label: "Spare penge på forsikringer",
        description: "Se, hvad du kan gennemgå, hvis du vil spare penge på dine forsikringer.",
        published: "2026-12-28",
      },
      {
        path: "/guide/selvrisiko",
        label: "Selvrisiko på forsikring",
        description:
          "Læs, hvad selvrisiko er, hvordan den påvirker prisen, og hvad du kan tjekke i din police.",
        published: "2026-12-29",
      },
    ],
  },
  {
    // Life events (config/life-events.ts), and the guides on selling, car cover and young people. Paths kept in sync by seo.test.ts.
    id: "bolig-bil-og-flytning",
    title: "Når du køber bolig eller bil eller flytter",
    pages: [
      {
        path: "/forsikring-ved-boligkoeb",
        label: "Forsikring ved boligkøb",
        description:
          "Se, hvilke forsikringer du skal tage stilling til, før du overtager din nye bolig.",
        published: "2026-12-08",
      },
      {
        path: "/guide/forsikring-ved-boligsalg",
        label: "Forsikring ved boligsalg",
        description:
          "Se, hvad der sker med hus-, ejerskifte- og indboforsikringen, når du sælger din bolig.",
        published: "2026-12-28",
      },
      {
        path: "/forsikring-til-ny-bil",
        label: "Forsikring ved køb og salg af bil",
        cardLabel: "Forsikring til ny bil",
        description:
          "Se, hvad du skal vide om forsikring, når du køber en ny eller brugt bil.",
        published: "2026-12-08",
      },
      {
        path: "/guide/ansvar-delkasko-kasko",
        label: "Ansvar, delkasko og kasko",
        cardLabel: "Ansvar, delkasko og kasko på bil",
        description: "Se forskellen på de tre dækninger, og hvad hver af dem typisk omfatter.",
        published: "2026-12-29",
      },
      {
        path: "/forsikring-ved-sammenflytning",
        label: "Flytning og forsikring",
        description:
          "Se, hvad der sker med dine forsikringer, når du flytter eller flytter sammen.",
        published: "2026-12-08",
      },
      {
        path: "/guide/forsikring-til-unge",
        label: "Forsikring til unge og studerende",
        description:
          "Se, hvornår du er dækket af dine forældres forsikring, og hvornår du skal have din egen.",
        published: "2026-12-29",
      },
    ],
  },
  {
    id: "familie-cykel-og-skader",
    title: "Familie, cykel og skader",
    pages: [
      {
        path: "/guide/boerneforsikring",
        label: "Børneforsikring",
        cardLabel: "Børneforsikring: hvilke forsikringer skal dit barn have?",
        description:
          "Se, hvilke forsikringer et barn typisk har brug for, og hvad dine egne allerede dækker.",
        published: "2026-12-29",
      },
      {
        path: "/guide/cykelforsikring",
        label: "Cykelforsikring og elcykel",
        description:
          "Se, hvordan din cykel er dækket ved tyveri, og hvad der gælder for elcykler og speed pedelecs.",
        published: "2026-12-29",
      },
      {
        path: "/guide/forsikring-ved-skilsmisse",
        label: "Forsikring ved skilsmisse",
        cardLabel: "Forsikring ved skilsmisse og samlivsophør",
        description:
          "Se, hvad der sker med jeres forsikringer, når I flytter fra hinanden, og hvem der skal have besked.",
        published: "2026-12-29",
      },
      {
        path: "/guide/anmeld-skade",
        label: "Anmeld en forsikringsskade",
        cardLabel: "Sådan anmelder du en forsikringsskade",
        description:
          "Følg trinene fra skaden sker, til den er gjort op, og se, hvordan du klager.",
        published: "2026-12-29",
      },
    ],
  },
  {
    // Facts about named insurers (config/company-pages.ts), without any link to the form.
    id: "forsikringsselskaber",
    title: "Fakta om forsikringsselskaber",
    pages: [
      {
        path: "/guide/tryg-eller-alka",
        label: "Tryg eller Alka",
        cardLabel: "Tryg eller Alka: hvad er forskellen?",
        description: "Se, hvem der står bag de to brands, hvem de forsikrer, og hvordan bonus fungerer.",
        published: "2026-12-30",
      },
      {
        path: "/guide/if-topdanmark-eller-gf",
        label: "If (Topdanmark) eller GF",
        cardLabel: "If (tidligere Topdanmark) eller GF: hvad er forskellen?",
        description:
          "Topdanmark hedder nu If. Se, hvordan If og GF adskiller sig på ejerskab, samlerabat og overskudsdeling.",
        published: "2026-12-30",
      },
      {
        // config/terms-comparison.ts
        path: "/guide/forsikringsbetingelser",
        label: "Betingelser side om side",
        cardLabel: "Tryg, If og GF: hvad står der i betingelserne?",
        description: "Vælg indbo eller bil, og se, hvad der står i selskabernes egne betingelser, punkt for punkt.",
        published: "2026-12-30",
      },
    ],
  },
];

export const GUIDE_PAGES: readonly GuidePage[] = GUIDE_CATEGORIES.flatMap(({ pages }) => pages);

/** The name on the overview, on the card and in its ItemList markup. */
export function guideCardLabel(page: GuidePage): string {
  return page.cardLabel ?? page.label;
}

/**
 * The source of the market facts on the guide pages. Quote it as written
 * in the report and its press slides; never turn the averages into a
 * promise about one person's saving.
 */
export const KFST_REPORT = {
  title: "Konkurrencen på markedet for skadesforsikringer til private",
  publisher: "Konkurrence- og Forbrugerstyrelsen",
  date: "april 2025",
  href: "https://kfst.dk/media/r1bjfolm/20250401-konkurrencen-paa-markedet-for-skadesforsikringer-til-private-a.pdf",
} as const;
