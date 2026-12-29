import type { ArticleBlock, ArticleSection, ArticleTable, Source } from "./article";
import { FREE_FAQ, REQUEST_NOTE } from "./faq";
import { INSURANCE_TYPE_INFO, INSURANCE_TYPES, type InsuranceType } from "./forms/insurance-types";

/**
 * Landing pages per insurance type (/bilforsikring etc.), for ads and
 * search. Short on purpose: the goal is to get the visitor into the form
 * with the type preselected. Content is data, rendered by
 * src/components/marketing/landing-page.tsx.
 *
 * Keep the texts general and true for the Danish market. No prices or
 * numbers we cannot document. Lengths and links are checked in
 * src/app/seo.test.ts.
 */

export type LandingPageContent = {
  insuranceType: InsuranceType;
  /** Only for a page that is not simply its insurance type, e.g. the apartment page. */
  label?: string;
  shortLabel?: string;
  /** Route path, also the canonical URL. */
  path: string;
  metaTitle: string;
  /** false: the title stands alone, when " | Bliv Godt Forsikret" would make it over 60 characters. */
  brandInTitle?: boolean;
  metaDescription: string;
  heading: string;
  intro: string;
  coverage: {
    /** A question, e.g. "Hvad dækker en bilforsikring?". */
    title: string;
    /** The direct answer in 40 to 60 words, so it can be quoted on its own. May hold [anchor](/path) links. */
    answer: string;
    items: readonly { title: string; text: string }[];
    /** Only shown in `article`: more below the cards, e.g. a table. */
    blocks?: readonly ArticleBlock[];
  };
  /** Links to related pages in a sentence or two, as [anchor](/path). */
  readMore?: string;
  /** Left out only when `article` explains the price in a section of its own. */
  priceFactors?: {
    title: string;
    items: readonly string[];
    /** Only shown in `article`: text before and after the list. */
    answer?: string;
    note?: string;
    /** Only shown in `article`: more below the list, e.g. a table and the page's action. */
    blocks?: readonly ArticleBlock[];
  };
  /**
   * The longer version of the page, in reading order. The words stand for the
   * page's own `coverage`, `priceFactors`, three steps and `checklist`. The
   * steps and the checklist stay above the article when they are not in it.
   */
  article?: readonly ("coverage" | "price" | "how-it-works" | "checklist" | ArticleSection)[];
  /** The heading over the three steps, when the page has its own. */
  howItWorksTitle?: string;
  /** A line below the three steps. May hold [anchor](/path) links. */
  howItWorksNote?: string;
  /** The closing call to action, when "Få tilbud på din <label>" does not fit. */
  ctaTitle?: string;
  /** A table after the coverage section, with short subsections below it. Texts may hold [anchor](/path) links. */
  details?: { table: ArticleTable; sections: readonly { title: string; text: string }[] };
  faq: readonly { question: string; answer: string }[];
  /** Shown in a byline in the hero, e.g. "28. december 2026". Change it when the content changes. */
  updated?: string;
  sources?: readonly Source[];
  /**
   * The license plate check (components/marketing/plate-check.tsx) as the
   * hero's action and again at the bottom, instead of a "Få tilbud" button.
   * The car page uses it for both search and Meta ads (owner, 2026-12-14).
   */
  plateCheck?: boolean;
  /** "Det skal du bruge": what the visitor needs at hand for the form. */
  checklist?: { title: string; intro: string; items: readonly { title: string; text: string }[] };
};

/** Who gets the request; the same answer on every page that asks. */
const WHO_CONTACTS_ME = {
  question: "Hvem kontakter mig, når jeg har bedt om tilbud?",
  answer:
    "De forsikringsselskaber og formidlere, du giver samtykke til. De kontakter dig på telefon eller e-mail. Du kan se, hvem de er, på [siden med partnere](/partnere).",
} as const;

/** The columns of a form for comparing the visitor's own offers. */
const OFFER_COLUMNS = ["Dit nuværende selskab", "Tilbud 1", "Tilbud 2"] as const;

function offerRows(labels: readonly string[]) {
  return labels.map((label) => ({ label, cells: OFFER_COLUMNS.map(() => "") }));
}

const OFFER_TABLE_NOTE =
  "Brug skemaet som huskeliste, når du har din police og dine tilbud foran dig. Dækning og vilkår varierer mellem selskaberne.";

const VARIES_NOTE = "Dækning og vilkår varierer mellem selskaberne.";

const ACCIDENT_SOURCE: Source = {
  label: "Forsikringsoplysningen: Ulykkesforsikring",
  href: "https://forsikringsoplysningen.dk/ulykke/ulykkesforsikring/",
};

/** Direct answers, used both under their own heading and in the questions at the end. */
const ACCIDENT_ANSWERS = {
  fullOrLeisure:
    "En heltidsulykkesforsikring dækker hele døgnet, både på arbejde og i fritiden. En fritidsulykkesforsikring dækker kun i fritiden. Hvilken du har brug for, afhænger blandt andet af, om du allerede har en ulykkesforsikring gennem arbejde, fagforening eller pension.",
  compensation:
    "Erstatningen ved varigt mén svarer som udgangspunkt til méngraden ganget med din forsikringssum. Det står i dine betingelser, hvor stor méngraden mindst skal være, for at du får erstatning. Nogle forsikringer giver en tillægserstatning ved en høj méngrad.",
} as const;

const HEALTH_ANSWERS = {
  existingIllness:
    "Mange sundhedsforsikringer undtager eller begrænser dækningen af sygdomme og skader, du havde, før forsikringen trådte i kraft. Nogle har også en periode efter start, hvor bestemte behandlinger endnu ikke er dækket. Undtagelserne står i betingelserne.",
} as const;

const TRAVEL_ANSWERS = {
  singleOrAnnual:
    "En enkeltrejseforsikring, også kaldet en engangsrejseforsikring, dækker én bestemt rejse. En årsrejseforsikring dækker dine rejser i et helt år, typisk med en grænse for, hvor længe hver rejse må vare.",
  blueCard:
    "Nej, det blå EU-sygesikringskort erstatter ikke en rejseforsikring. Kortet giver adgang til nødvendig behandling i det offentlige sundhedssystem i blandt andet EU på samme vilkår som landets egne borgere. Det dækker ikke hjemtransport eller behandling på privathospital.",
  cancellation:
    "En afbestillingsforsikring kan erstatte udgiften til din rejse, hvis du må aflyse den, fx på grund af akut sygdom, ulykke eller dødsfald i nærmeste familie. En rejseforsikring indeholder ikke automatisk afbestillingsdækning.",
} as const;

const MOTORCYCLE_ANSWERS = {
  coverage:
    "En MC-forsikring består af en lovpligtig ansvarsforsikring og kan udvides med en frivillig kaskoforsikring. Ansvarsforsikringen dækker skader, du laver på andre personer og deres ting. Kaskoforsikringen dækker skader på dit eget køretøj, fx ved uheld eller tyveri.",
} as const;

export const LANDING_PAGES = {
  car: {
    insuranceType: "car",
    path: "/bilforsikring",
    metaTitle: "Billig bilforsikring: få tilbud på din bilforsikring",
    brandInTitle: false,
    metaDescription:
      "Vil du finde en billig bilforsikring? Få tilbud på din bil og sammenlign pris, dækning og selvrisiko på samme grundlag. Gratis og uforpligtende.",
    heading: "Få tilbud på din bilforsikring",
    intro:
      "Skriv din nummerplade, så henter vi bilens oplysninger i Motorregistret. Svar derefter på få spørgsmål om dig og din kørsel, og få tilbud fra forsikringsselskaber og formidlere. Du bestemmer selv, om du vil skifte. Vil du hellere beholde den forsikring, du har, gør du bare det. Det er gratis og uforpligtende.",
    coverage: {
      title: "Hvad dækker en bilforsikring?",
      answer:
        "En bilforsikring består af to dele. Ansvarsforsikringen er lovpligtig og dækker skader, du laver på andre personer og deres ting. Kaskoforsikringen er frivillig og dækker skader på din egen bil, fx ved uheld, brand og tyveri. Derudover kan du ofte vælge vejhjælp, glasskade og førerpladsdækning til.",
      items: [
        {
          title: "Ansvarsforsikring",
          text: "Lovpligtig for alle indregistrerede biler. Dækker skader, du laver på andre personer og deres ting.",
        },
        {
          title: "Kaskoforsikring",
          text: "Frivillig. Dækker skader på din egen bil, fx ved uheld, brand og tyveri. Kræves ofte, hvis bilen er købt på lån eller leaset.",
        },
        {
          title: "Delkasko og tilvalg",
          text: "Delkasko dækker typisk fx brand og tyveri, men ikke uheld. Du kan ofte vælge vejhjælp, glasskade, førerpladsdækning og lånebil til. Hvad der er med som standard, varierer fra selskab til selskab.",
        },
      ],
    },
    priceFactors: {
      title: "Hvad påvirker prisen på en bilforsikring?",
      items: [
        "Bilens mærke, model, alder og værdi",
        "Hvor langt du kører om året",
        "Alderen på den, der kører mest i bilen",
        "Antal år uden skader",
        "Hvor du bor",
        "Hvor stor en selvrisiko du vælger",
      ],
    },
    howItWorksTitle: "Sådan får du tilbud på din bilforsikring",
    howItWorksNote: REQUEST_NOTE,
    article: [
      {
        id: "billig",
        title: "Hvordan finder jeg en billig bilforsikring?",
        blocks: [
          {
            text: "En billig bilforsikring er det laveste tilbud, når dækningen er den samme. Sammenlign derfor kun priser på tilbud med samme dækning, samme selvrisiko, samme antal kilometer om året og samme førere. Er et tilbud meget billigere end de andre, så se efter, om noget mangler, eller om selvrisikoen er højere.",
          },
          {
            checklist: [
              "Find din nuværende police, så du kender dækning, selvrisiko og årspris",
              "Vælg mellem ansvar, delkasko og kasko, før du sammenligner priser",
              "Oplys et realistisk antal kilometer om året",
              "Se på prisen for et helt år med gebyrer",
              "En højere selvrisiko kan give en lavere pris, men så betaler du mere selv, når skaden sker",
            ],
          },
          {
            text: "Har du lige købt bilen, eller skal du sælge den gamle, så læs om [forsikring ved køb og salg af bil](/forsikring-til-ny-bil). Kører du også motorcykel, er der en side om [MC-forsikring](/mc-forsikring). Er du i tvivl om tidspunktet, kan du se, [hvornår det er en anledning til at skifte forsikring](/guide/hvornaar-skifte-forsikring).",
          },
        ],
      },
      "coverage",
      {
        id: "ansvar-delkasko-kasko",
        title: "Ansvar, delkasko eller kasko?",
        blocks: [
          {
            text: "Forskellen er, hvad der er dækket på din egen bil. Ansvar dækker kun skader, du laver på andre. Delkasko lægger typisk fx brand og tyveri til. Kasko dækker også skader på din egen bil ved uheld. Ansvarsforsikringen er lovpligtig og indgår derfor, uanset hvad du vælger.",
          },
          {
            table: {
              title: "Ansvar, delkasko og kasko",
              columns: ["Ansvar", "Delkasko", "Kasko"],
              rows: [
                { label: "Lovpligtig", cells: ["Ja", "Nej", "Nej"] },
                {
                  label: "Skader på andre personer og deres ting",
                  cells: ["Ja", "Ja, gennem ansvarsforsikringen", "Ja, gennem ansvarsforsikringen"],
                },
                { label: "Skader på egen bil ved uheld", cells: ["Nej", "Typisk ikke", "Ja"] },
                { label: "Brand og tyveri af egen bil", cells: ["Nej", "Typisk ja", "Ja"] },
                {
                  label: "Typisk relevant når",
                  cells: [
                    "Bilen har lav værdi, og du selv kan bære tabet af den",
                    "Du vil dække fx brand og tyveri, men ikke uheld",
                    "Bilen er nyere, eller lånet eller leasingaftalen kræver det",
                  ],
                },
              ],
            },
            note: "Indholdet i delkasko varierer mellem selskaberne. Det samme gør dækning og vilkår i øvrigt.",
          },
          {
            text: "Vil du se flere skadetyper og undtagelser, så læs guiden om [forskellen på ansvar, delkasko og kasko](/guide/ansvar-delkasko-kasko). Er føreren ung, kan du læse om [bilforsikring til unge bilister](/guide/forsikring-til-unge).",
          },
          {
            text: "Kører du på el, er der flere ting at spørge til, fx batteri og ladekabel. Læs om [elbilforsikring](/elbilforsikring).",
          },
        ],
      },
      "price",
      {
        id: "fri-km",
        title: "Bilforsikring med fri km eller km-begrænsning",
        blocks: [
          {
            text: "Hvor langt bilen kører om året, påvirker prisen, fordi mere kørsel giver større risiko for skader. Nogle forsikringer har en øvre grænse for antal kilometer. Med fri km er der ikke en grænse. Kører du kun lidt, kan en forsikring med færre kilometer passe bedre til dit behov end fri km.",
          },
          {
            text: "Oplys et realistisk tal. Du kan fx sammenligne kilometerstanden ved de to seneste syn. Kører du mere end oplyst, kan det få betydning for prisen og for erstatningen. Giv derfor selskabet besked, hvis din kørsel ændrer sig.",
          },
        ],
      },
      {
        id: "friskade",
        title: "Hvad er friskade?",
        blocks: [
          {
            text: "Friskade betyder, at visse typer skader er undtaget fra selvrisiko. I nogle policer påvirker de heller ikke din bonus. Det kan fx være brand, tyveri eller sammenstød med dyr. Hvilke skader der er med, og om friskade er et tilvalg, afhænger af selskabet. Tjek derfor vilkårene i hvert tilbud. Læs mere om, [hvordan selvrisiko virker](/guide/selvrisiko).",
          },
        ],
      },
      {
        id: "motorforsikring",
        title: "Motorforsikring og bilforsikring",
        blocks: [
          {
            text: "Motorforsikring bliver ofte brugt som et andet ord for bilforsikring. Ordet kan også dække andre motorkøretøjer. Har du autocamper eller campingvogn, kan du læse om [campingforsikring](/campingforsikring).",
          },
        ],
      },
      {
        id: "sammenlign",
        title: "Sådan sammenligner du tilbud på bilforsikring",
        blocks: [
          {
            text: "Læg din nuværende police ved siden af tilbuddene, og gå dem igennem punkt for punkt. Så kan du se, om prisen er forskellig, fordi dækningen er det. Tjek, før du ser på prisen:",
          },
          {
            checklist: [
              "Er dækningen den samme i alle tilbud?",
              "Er selvrisikoen og antallet af kilometer det samme?",
              "Har selskabet regnet med dine skadefri år?",
              "Er de tilvalg, du har brug for, med i prisen?",
            ],
          },
          {
            table: {
              title: "Skema til at sammenligne tilbud på bilforsikring",
              rowHeader: "Tjekpunkt",
              columns: OFFER_COLUMNS,
              rows: offerRows([
                "Årspris inkl. gebyrer",
                "Dækning (ansvar / delkasko / kasko)",
                "Selvrisiko",
                "Km om året / fri km",
                "Tilvalg (vejhjælp, glas, førerplads, lånebil)",
                "Skadefri år / bonus overført",
              ]),
            },
            note: OFFER_TABLE_NOTE,
          },
          { cta: true },
        ],
      },
      "how-it-works",
      "checklist",
    ],
    plateCheck: true,
    checklist: {
      title: "Det skal du bruge",
      intro: "Det meste ved du i forvejen. Bilens data henter vi selv.",
      items: [
        {
          title: "Nummerpladen",
          text: "Så henter vi mærke, model, årgang og motor i Motorregistret.",
        },
        {
          title: "Hvor langt bilen kører",
          text: "Et skøn er fint, fx 10.000 til 15.000 km om året.",
        },
        {
          title: "Hvem der kører mest",
          text: "Dig eller en anden, og fødselsåret på den, der kører mest.",
        },
        {
          title: "Dit nuværende selskab",
          text: "Hvis du har en bilforsikring i dag. Du behøver ikke opsige den først.",
        },
      ],
    },
    faq: [
      {
        question: "Hvordan finder jeg en billig bilforsikring?",
        answer:
          "Sammenlign tilbud med samme dækning, selvrisiko, antal kilometer og førere. Det laveste tilbud på samme grundlag er det billigste. Er dækningen forskellig, kan prisen ikke sammenlignes direkte.",
      },
      {
        question: "Skal jeg kende bilens data?",
        answer:
          "Nej. Skriv nummerpladen, så henter vi mærke, model og motor i Motorregistret. Har bilen ikke nummerplade endnu, skriver du selv mærke, model og årgang.",
      },
      {
        question: "Kan jeg skifte bilforsikring når som helst?",
        answer:
          "De fleste forsikringer kan opsiges med mindst en måneds varsel til udløbet af forsikringsåret, eller med 30 dages varsel til udgangen af en måned mod et gebyr. Flytter du forsikringen til et andet selskab, sørger det nye selskab som regel for opsigelsen.",
      },
      {
        question: "Hvad hvis jeg leaser bilen?",
        answer:
          "Du kan stadig få tilbud. Leasingaftalen kræver som regel kasko, og det kan du vælge i formularen.",
      },
      {
        question: "Hvad betyder fri km?",
        answer:
          "At forsikringen ikke har en øvre grænse for, hvor langt bilen må køre om året. Har den en grænse, skal du give selskabet besked, hvis du kommer til at køre mere.",
      },
      {
        question: "Hvad er friskade?",
        answer:
          "Skader, hvor du efter vilkårene ikke skal betale selvrisiko. I nogle policer påvirker de heller ikke din bonus. Hvilke skader der er med, varierer mellem selskaberne.",
      },
      {
        question: "Er motorforsikring det samme som bilforsikring?",
        answer:
          "Ja, for det meste. Motorforsikring bliver ofte brugt som et andet ord for bilforsikring, men kan også dække andre motorkøretøjer.",
      },
      WHO_CONTACTS_ME,
    ],
  },
  home_contents: {
    insuranceType: "home_contents",
    path: "/indboforsikring",
    metaTitle: "Indboforsikring: få tilbud og se, hvad den dækker",
    brandInTitle: false,
    metaDescription:
      "Få tilbud på indboforsikring, uanset om du bor til leje eller ejer. Se, hvad den dækker, og hvad der påvirker prisen. Gratis og uforpligtende.",
    heading: "Få tilbud på din indboforsikring",
    intro:
      "En indboforsikring dækker dine ting derhjemme, fx møbler, tøj og elektronik. Den gælder, uanset om du bor til leje eller ejer din bolig. Skriv din adresse, og svar på få spørgsmål. Så kan forsikringsselskaber og formidlere give dig et tilbud, og du bestemmer selv, om du vil skifte.",
    coverage: {
      title: "Hvad dækker en indboforsikring?",
      answer:
        "En indboforsikring dækker dine ting i hjemmet, fx møbler, tøj og elektronik, ved blandt andet brand, vandskade, indbrud og tyveri. Den indeholder typisk også retshjælp og ansvar, hvis du laver skade på andre. Den gælder, uanset om du bor til leje eller ejer, og du kan ofte vælge fx cykel- og elektronikdækning til.",
      items: [
        {
          title: "Dine ting",
          text: "Møbler, tøj, elektronik og andre ting i hjemmet ved fx brand, vandskade, indbrud og tyveri.",
        },
        {
          title: "Ansvar",
          text: "Skader, du eller din husstand laver på andre personer og deres ting. Ofte inkluderet i indboforsikringen.",
        },
        {
          title: "Retshjælp og tilvalg",
          text: "Retshjælp er typisk med. Du kan ofte tilvælge fx elektronikdækning, cykeldækning og pludselig skade.",
        },
      ],
    },
    howItWorksTitle: "Sådan får du tilbud på din indboforsikring",
    howItWorksNote: REQUEST_NOTE,
    priceFactors: {
      title: "Hvad koster en indboforsikring?",
      answer:
        "Der er ikke én fast pris. Den afhænger især af, hvor meget dit indbo er værd, altså forsikringssummen. Selskaberne ser også på boligens størrelse og type, hvor du bor, hvor mange I er i husstanden, og hvor stor en selvrisiko du vælger. Tilvalg som udvidet cykel- og elektronikdækning kan gøre prisen højere.",
      items: [
        "Hvor meget dit indbo er værd (forsikringssummen)",
        "Boligens størrelse og type",
        "Hvor du bor",
        "Hvor mange I er i husstanden",
        "Hvor stor en selvrisiko du vælger",
      ],
    },
    article: [
      "coverage",
      {
        id: "daekket-eller-tilvalg",
        title: "Hvad er dækket, og hvad er ofte et tilvalg?",
        blocks: [
          {
            text: "De fleste indboforsikringer har den samme kerne, men grænser og tilvalg er forskellige. Tabellen viser, hvad der typisk er med, og hvad du ofte selv skal vælge til.",
          },
          {
            table: {
              title: "Typisk dækning og tilvalg i en indboforsikring",
              rowHeader: "Hændelse eller dækning",
              columns: ["Typisk med", "Ofte tilvalg", "Note"],
              rows: [
                {
                  label: "Brand, vandskade, indbrud og tyveri af dine ting",
                  cells: ["Ja", "Nej", "Der kan være beløbsgrænser for fx smykker og kontanter"],
                },
                {
                  label: "Ansvar for skade på andre",
                  cells: ["Ja", "Nej", "Gælder dig og din husstand"],
                },
                {
                  label: "Retshjælp",
                  cells: ["Ja", "Nej", "Dækker typisk en del af udgifterne ved visse private retssager"],
                },
                {
                  label: "Cykel",
                  cells: [
                    "Ofte kun op til en beløbsgrænse",
                    "Udvidet cykeldækning",
                    "Tjek beløbet, og om der er krav til låsen",
                  ],
                },
                {
                  label: "Elektronik",
                  cells: [
                    "Ved fx brand og indbrud",
                    "Udvidet elektronikdækning",
                    "Kan fx omfatte kortslutning",
                  ],
                },
                {
                  label: "Pludselig skade",
                  cells: ["Typisk ikke", "Ja", "Fx hvis du taber eller vælter noget, så det går i stykker"],
                },
              ],
            },
            note: "Dækning og vilkår varierer mellem selskaberne.",
          },
          {
            text: "Har du hund, kan hundens lovpligtige ansvar være med, men det er det ikke altid. Læs om [dyreforsikring til hund, kat og hest](/dyreforsikring). Nogle indboforsikringer har også rejsedækning med. Se, hvad du skal tjekke, før du køber en særskilt [rejseforsikring](/rejseforsikring). En lille jolle eller kajak kan også være dækket. Har du en større båd, skal den have sin egen [bådforsikring](/baadforsikring).",
          },
          {
            text: "Børns erstatningsansvar er typisk med, men ikke barnets egne skader. Det kan du læse om i guiden om [børneforsikring](/guide/boerneforsikring). Cyklen er som regel også dækket, men der er en grænse for beløbet. Se guiden om [cykelforsikring](/guide/cykelforsikring). Er uheldet sket, kan du følge trinene til at [anmelde en skade](/guide/anmeld-skade).",
          },
        ],
      },
      "price",
      {
        id: "billig",
        title: "Hvordan finder jeg en billig indboforsikring?",
        blocks: [
          {
            text: "Sammenlign tilbud med samme forsikringssum, samme selvrisiko og samme tilvalg. Ellers kan en lavere pris bare betyde, at du er dækket ringere. Vælg kun de tilvalg, du har brug for, og se på prisen for et helt år med gebyrer. Er du i tvivl om niveauet, kan du læse om [selvrisiko på indboforsikring](/guide/selvrisiko).",
          },
          {
            text: "Pas på med at sætte forsikringssummen for lavt for at få en lavere pris. Er dit indbo mere værd end summen, er du underforsikret. Så kan du få en lavere erstatning, også ved en mindre skade. Gå boligen igennem rum for rum, og læg sammen, hvad det ville koste at købe tingene igen.",
          },
          {
            text: "Mange selskaber giver samlerabat, men det er [ikke altid den laveste pris](/guide/samlerabat). Du kan bede om tilbud på flere forsikringer i samme formular, fx både indbo, [ulykkesforsikring](/ulykkesforsikring) og [sundhedsforsikring](/sundhedsforsikring).",
          },
        ],
      },
      {
        id: "til-leje",
        title: "Indboforsikring, når du bor til leje",
        blocks: [
          {
            text: "Bor du til leje, dækker udlejers forsikring kun bygningen. Den dækker ikke dine møbler, dit tøj og din elektronik, hvis der sker en brand, en vandskade eller et indbrud. Den dækker heller ikke dit ansvar, hvis du laver skade på andre. Det gør en indboforsikring typisk. Er du ung eller studerende, kan du måske stadig være dækket af dine forældres. Læs om [forsikring til unge og studerende](/guide/forsikring-til-unge).",
          },
          {
            text: "Bor I flere sammen uden at være en familie, så spørg selskabet, hvem forsikringen dækker. Flytter I fra hinanden, skal I typisk have hver jeres. Se tjeklisten til [forsikring ved skilsmisse og samlivsophør](/guide/forsikring-ved-skilsmisse). Du kan se, hvem der forsikrer hvad i leje-, andels- og ejerboliger, på siden om [lejlighedsforsikring](/lejlighedsforsikring).",
          },
        ],
      },
      {
        id: "sammenlign",
        title: "Sådan sammenligner du tilbud på indboforsikring",
        blocks: [
          {
            text: "Find din nuværende police frem, og gå tilbuddene igennem ét punkt ad gangen. Er to tilbud forskellige i pris, kan du se her, om dækningen også er det. Kig især efter beløbsgrænser. De bestemmer, hvor meget du højst kan få for fx en cykel, smykker eller elektronik.",
          },
          {
            table: {
              title: "Skema til at sammenligne tilbud på indboforsikring",
              rowHeader: "Tjekpunkt",
              columns: OFFER_COLUMNS,
              rows: offerRows([
                "Årspris inkl. gebyrer",
                "Forsikringssum",
                "Selvrisiko",
                "Ansvar og retshjælp",
                "Cykel og elektronik",
                "Beløbsgrænser",
              ]),
            },
            note: OFFER_TABLE_NOTE,
          },
          { cta: true },
        ],
      },
      {
        id: "indbo-og-hus",
        title: "Indboforsikring og husforsikring",
        blocks: [
          {
            text: "Indboforsikringen dækker de ting, du kan tage med, når du flytter. Ejer du et hus, dækkes selve bygningen af en [husforsikring](/husforsikring). Det er to forskellige forsikringer, og du kan få tilbud på begge i samme formular.",
          },
          {
            text: "Flytter du, skal selskabet have din nye adresse. Flytter I sammen, har I måske to indboforsikringer, hvor I kun har brug for én. Læs om [flytning og forsikring](/forsikring-ved-sammenflytning).",
          },
        ],
      },
      "how-it-works",
    ],
    faq: [
      {
        question: "Hvor meget er mit indbo værd?",
        answer:
          "Tænk på, hvad det ville koste at købe alt nyt: møbler, tøj, køkkenting og elektronik. Vælger du for lav en sum, kan du få mindre udbetalt ved en skade.",
      },
      {
        question: "Skal jeg have indboforsikring, når jeg bor til leje?",
        answer:
          "Udlejers forsikring dækker kun bygningen. Dine ting og dit ansvar over for andre dækker den ikke. Det gør en indboforsikring.",
      },
      {
        question: "Er cyklen dækket?",
        answer:
          "Ofte kun op til et bestemt beløb. Har du en dyr cykel, kan du spørge til en udvidet cykeldækning, når du får tilbuddene.",
      },
      {
        question: "Hvad koster en indboforsikring?",
        answer:
          "Prisen er forskellig fra husstand til husstand. Den afhænger af forsikringssummen, boligens størrelse og type, hvor du bor, hvor mange I er, og hvilken selvrisiko du vælger. Du får en konkret pris i de tilbud, du modtager.",
      },
      {
        question: "Hvad dækker indboforsikringen ikke?",
        answer:
          "Den dækker ikke selve bygningen eller din bil, og almindeligt slid er typisk heller ikke med. Taber du noget, så det går i stykker, kræver det som regel, at du har valgt pludselig skade til. Læs undtagelserne i betingelserne.",
      },
      {
        question: "Hvad sker der med indboforsikringen, når jeg flytter?",
        answer:
          "Den kan normalt flytte med, men selskabet skal have din nye adresse. Spørg, om begge boliger er dækket, mens du flytter. Prisen kan ændre sig, fordi den blandt andet afhænger af boligen og af, hvor du bor.",
      },
      WHO_CONTACTS_ME,
    ],
  },
  house: {
    insuranceType: "house",
    path: "/husforsikring",
    metaTitle: "Billig husforsikring: få tilbud på din husforsikring",
    brandInTitle: false,
    metaDescription:
      "Vil du finde en billig husforsikring? Få tilbud på dit hus og sammenlign pris, dækning, tilvalg og selvrisiko. Gratis og uforpligtende.",
    heading: "Få tilbud på din husforsikring",
    intro:
      "En husforsikring dækker selve bygningen, fx ved brand, storm og skybrud. Skriv husets adresse i formularen, så henter vi boligareal, byggeår og tagtype i BBR. Du kan altid rette tallene. Derefter kan forsikringsselskaber og formidlere give dig et tilbud, og du vælger selv, om du vil skifte.",
    coverage: {
      title: "Hvad dækker en husforsikring?",
      answer:
        "En husforsikring dækker selve bygningen ved fx brand, storm, skybrud og indbrud. Dækning mod svamp og insektangreb indgår typisk, mens skjulte rør og stikledninger ofte er et tilvalg. Dine ting i huset er ikke med. De dækkes af en [indboforsikring](/indboforsikring), som du kan få tilbud på i samme formular.",
      items: [
        {
          title: "Bygningen",
          text: "Skader på huset ved fx brand, storm, skybrud og indbrud. Banken eller realkreditinstituttet kræver ofte, at huset er forsikret, hvis det har lån.",
        },
        {
          title: "Rør og installationer",
          text: "Skjulte rør og stikledninger er ofte et tilvalg. Skader på dem kan være dyre at udbedre.",
        },
        {
          title: "Svamp og insekter",
          text: "Dækning mod svamp og insektangreb indgår typisk i en husforsikring, men kan også være et tilvalg.",
        },
      ],
    },
    howItWorksTitle: "Sådan får du tilbud på din husforsikring",
    howItWorksNote:
      "Når du skriver adressen, henter vi husets data i BBR, så du slipper for at finde dem selv. Din forespørgsel går til de forsikringsselskaber og formidlere, du giver samtykke til. Se, [hvem der kan give dig tilbud](/partnere).",
    article: [
      {
        id: "billig",
        title: "Hvordan finder jeg en billig husforsikring?",
        blocks: [
          {
            text: "Sammenlign tilbud med samme dækning og samme selvrisiko. Det laveste beløb er kun billigst, hvis du får det samme for pengene. Tjek især, om skjulte rør og stikledninger er med i prisen eller skal vælges til. Det varierer mellem selskaberne og kan forklare en stor del af forskellen på to tilbud. Se også, hvad en [høj eller lav selvrisiko](/guide/selvrisiko) betyder.",
          },
          {
            checklist: [
              "Tjek, at boligareal, byggeår og tagtype er ens i alle tilbud",
              "Vælg de samme tilvalg, før du sammenligner prisen",
              "Se efter, om selvrisikoen er forskellig fra skade til skade",
              "Se på prisen for et helt år med gebyrer",
              "Læs undtagelserne, især hvis huset er ældre eller har stråtag",
            ],
          },
          {
            text: "Er skaden allerede sket, så kontakt dit nuværende selskab. Du kan se, [hvordan du anmelder en skade på huset](/guide/anmeld-skade), trin for trin.",
          },
        ],
      },
      "coverage",
      {
        id: "pris",
        title: "Hvad påvirker prisen på en husforsikring?",
        blocks: [
          {
            table: {
              title: "Det påvirker prisen på en husforsikring",
              rowHeader: "Faktor",
              columns: ["Hvorfor det betyder noget", "Hvad du kan gøre"],
              rows: [
                {
                  label: "Husets størrelse og byggeår",
                  cells: [
                    "Et større hus koster mere at genopføre, og husets alder har betydning for risikoen for skader",
                    "Ret tallene fra BBR, hvis de ikke passer",
                  ],
                },
                {
                  label: "Tagtype",
                  cells: [
                    "Taget har betydning for, hvor store skaderne kan blive, især ved stråtag",
                    "Tjek, at tagtypen er rigtig i alle tilbud",
                  ],
                },
                {
                  label: "Beliggenhed",
                  cells: [
                    "Risikoen for fx skybrud, storm og indbrud er ikke den samme overalt",
                    "Spørg, hvad der gælder ved skybrud på din adresse",
                  ],
                },
                {
                  label: "Tilvalg (rør og stikledninger)",
                  cells: [
                    "Flere dækninger gør typisk prisen højere",
                    "Vælg de samme tilvalg i alle tilbud, før du sammenligner",
                  ],
                },
                {
                  label: "Selvrisiko",
                  cells: [
                    "En højere selvrisiko giver typisk en lavere pris",
                    "Vælg et beløb, du kan betale, hvis skaden sker",
                  ],
                },
              ],
            },
            note: "Dækning og vilkår varierer mellem selskaberne.",
          },
          {
            text: "Selskaberne vurderer prisen forskelligt. [Få tilbud og sammenlign](/tilbud?forsikring=hus).",
          },
        ],
      },
      {
        id: "straatag",
        title: "Husforsikring med stråtag",
        blocks: [
          {
            text: "Tagtypen betyder meget for prisen, og det gælder især stråtag. En brand i et stråtag kan give større skader end en brand under andre tagtyper. Derfor er et hus med stråtag typisk dyrere at forsikre. Vi henter tagtypen i BBR, og du kan rette den i formularen, hvis den ikke passer.",
          },
          {
            text: "Vilkårene kan også være anderledes. Tjek i hvert tilbud, om der er krav til fx brandsikring, skorsten eller brændeovn, og om selvrisikoen er højere ved brand.",
          },
        ],
      },
      {
        id: "standard-eller-tilvalg",
        title: "Standard eller tilvalg? Det skal du tjekke i tilbuddene",
        blocks: [
          {
            text: "Den samme dækning kan være standard ét sted og et tilvalg et andet. Et billigere tilbud kan derfor dække mindre. Gå hvert tilbud igennem for de her punkter:",
          },
          {
            checklist: [
              "Skjulte rør: rør, der ligger skjult i fx vægge og gulve",
              "Stikledninger: rør og ledninger i jorden mellem huset og det offentlige net",
              "Udvidet vandskade: vandskader, som den almindelige dækning ikke omfatter",
              "Svamp og insekter: om det er med, og om råd også er dækket",
            ],
          },
          {
            text: "Mangler en dækning i det ene tilbud, så spørg, hvad den koster at lægge til. Så kan du se den reelle forskel på prisen.",
          },
        ],
      },
      {
        id: "sammenlign",
        title: "Sådan sammenligner du tilbud på husforsikring",
        blocks: [
          {
            text: "Læg din nuværende police ved siden af tilbuddene, og gå dem igennem ét punkt ad gangen. Så kan du se, om prisen er forskellig, fordi dækningen er det.",
          },
          {
            table: {
              title: "Skema til at sammenligne tilbud på husforsikring",
              rowHeader: "Tjekpunkt",
              columns: OFFER_COLUMNS,
              rows: offerRows([
                "Årspris inkl. gebyrer",
                "Selvrisiko (kan variere pr. skadetype)",
                "Skjulte rør og stikledninger",
                "Svamp og insekter",
                "Forsikringssum",
                "Undtagelser",
              ]),
            },
            note: OFFER_TABLE_NOTE,
          },
          { cta: true },
        ],
      },
      {
        id: "hus-indbo-ejerskifte",
        title: "Husforsikring, indboforsikring eller ejerskifteforsikring?",
        blocks: [
          {
            text: "En husforsikring kaldes også en villaforsikring. Den dækker bygningen, men hverken dine ting eller de skjulte fejl, der var i huset, da du købte det.",
          },
          {
            table: {
              title: "Husforsikring, indboforsikring og ejerskifteforsikring",
              columns: ["Husforsikring", "Indboforsikring", "Ejerskifteforsikring"],
              rows: [
                {
                  label: "Hvad dækkes",
                  cells: [
                    "Selve bygningen, fx ved brand, storm og skybrud",
                    "Dine ting, fx møbler, tøj og elektronik",
                    "Skjulte fejl fra før overtagelsen, som ikke står i rapporterne",
                  ],
                },
                {
                  label: "Hvem har typisk brug for den",
                  cells: ["Husejere", "Både lejere og ejere", "Boligkøbere"],
                },
                {
                  label: "Læs mere",
                  cells: [
                    "Du er på siden nu",
                    "[Om indboforsikring](/indboforsikring)",
                    "[Om ejerskifteforsikring](/ejerskifteforsikring)",
                  ],
                },
              ],
            },
            note: "Dækning og vilkår varierer mellem selskaberne.",
          },
          {
            text: "Bor du i ejerlejlighed, er bygningen som regel forsikret gennem ejerforeningen. Læs i stedet om [lejlighedsforsikring](/lejlighedsforsikring). Et sommerhus skal have sin egen [sommerhusforsikring](/fritidshusforsikring). Skal du købe hus, kan du se, hvad der skal på plads, i guiden om [forsikring ved boligkøb](/forsikring-ved-boligkoeb). Skal du sælge, kan du læse, [hvornår husforsikringen stopper ved boligsalg](/guide/forsikring-ved-boligsalg).",
          },
        ],
      },
      "how-it-works",
    ],
    faq: [
      {
        question: "Hvordan finder jeg en billig husforsikring?",
        answer:
          "Sammenlign tilbud med samme dækning, tilvalg og selvrisiko. Tjek især, om skjulte rør og stikledninger er med. Et tilbud kan være billigere, fordi det dækker mindre.",
      },
      {
        question: "Hvad koster en husforsikring?",
        answer:
          "Prisen er forskellig fra hus til hus. Den afhænger af husets størrelse og byggeår, tagtypen, hvor huset ligger, dine tilvalg og selvrisikoen. Du får en konkret pris i de tilbud, du modtager.",
      },
      {
        question: "Er stråtag dyrere at forsikre?",
        answer:
          "Typisk ja, fordi en brand kan give større skader. Hvor stor forskellen er, afhænger af huset og selskabet. Tjek også, om der er særlige krav til huset i betingelserne.",
      },
      {
        question: "Hvorfor spørger I om tagtypen?",
        answer:
          "Taget betyder meget for prisen, især stråtag. Vi henter tagtypen i BBR, og du kan rette den, hvis den ikke passer.",
      },
      {
        question: "Har jeg brug for indboforsikring også?",
        answer:
          "Husforsikringen dækker bygningen, og indboforsikringen dækker dine ting. Du kan få tilbud på begge i samme formular.",
      },
      {
        question: "Jeg skal købe hus. Kan jeg få tilbud nu?",
        answer:
          "Ja. Vælg også ejerskifteforsikring i formularen, så får du tilbud på begge dele.",
      },
      WHO_CONTACTS_ME,
    ],
  },
  accident_health: {
    insuranceType: "accident_health",
    path: "/ulykkesforsikring",
    metaTitle: "Ulykkesforsikring: heltid, fritid og tilbud",
    brandInTitle: false,
    metaDescription:
      "Hvad dækker en ulykkesforsikring, og hvad er forskellen på heltid og fritid? Se, hvad der påvirker prisen, og få tilbud. Gratis og uforpligtende.",
    heading: "Få tilbud på ulykkesforsikring",
    updated: "29. december 2026",
    intro:
      "En ulykkesforsikring giver dig et beløb, hvis du kommer til skade og får varigt mén. Du kan typisk vælge mellem dækning hele døgnet og dækning kun i fritiden. Svar på få spørgsmål, så får du tilbud på en ulykkesforsikring til dig eller din familie. Vi spørger aldrig om dit helbred.",
    coverage: {
      title: "Hvad dækker en ulykkesforsikring?",
      answer:
        "En ulykkesforsikring udbetaler et engangsbeløb, hvis en ulykke giver dig varigt mén. Beløbet afhænger af méngraden og den forsikringssum, du har valgt. Mange forsikringer dækker også tandskader og behandling efter en ulykke. Behandling ved sygdom hører typisk til i en [sundhedsforsikring](/sundhedsforsikring).",
      items: [
        {
          title: "Varigt mén",
          text: "Varige følger efter en ulykke, fx nedsat bevægelighed. Følgerne bliver gjort op som en méngrad i procent.",
        },
        {
          title: "Fritid og arbejde",
          text: "En privat ulykkesforsikring dækker typisk i fritiden og kan også dække, mens du er på arbejde.",
        },
        {
          title: "Behandling",
          text: "Fx tandlæge eller fysioterapeut efter en ulykke. Hvor meget der er med, står i betingelserne.",
        },
      ],
      blocks: [
        {
          text: "En ulykke er typisk en pludselig hændelse, der skader kroppen. En udvidet ulykkesforsikring kan også dække forvridninger og forstrækninger. Forsikringen kan desuden indeholde en sum ved død efter en ulykke. Vil du sikre familien, uanset hvad du dør af, hører det til i en [livsforsikring](/livsforsikring).",
        },
      ],
    },
    article: [
      "coverage",
      {
        id: "heltid-eller-fritid",
        title: "Heltidsulykkesforsikring eller fritidsulykkesforsikring?",
        blocks: [
          { text: ACCIDENT_ANSWERS.fullOrLeisure },
          {
            table: {
              title: "Heltids- og fritidsulykkesforsikring",
              rowHeader: "Dækning",
              columns: ["Fritid", "Arbejde", "Tjek før du vælger"],
              rows: [
                {
                  label: "Heltidsulykkesforsikring",
                  cells: ["Ja", "Ja", "Om du allerede er dækket gennem arbejde, fagforening eller pension"],
                },
                {
                  label: "Fritidsulykkesforsikring",
                  cells: ["Ja", "Nej", "Hvad der dækker dig på arbejdet, især hvis du er selvstændig"],
                },
              ],
            },
            note: VARIES_NOTE,
          },
          {
            text: "En fritidsulykkesforsikring kaldes nogle steder også en deltidsulykkesforsikring. Navnet siger ikke noget om, hvor mange timer du arbejder, men om, hvornår på døgnet du er dækket.",
          },
          {
            text: "Er du under uddannelse, dækker skolens forsikring dig normalt ikke, hvis du kommer til skade. Læs mere om [forsikring til unge og studerende](/guide/forsikring-til-unge). For mindre børn gælder der noget tilsvarende, og det kan du læse om i guiden om [børneforsikring](/guide/boerneforsikring).",
          },
          {
            subsections: [
              {
                title: "Arbejdsgiverens arbejdsskadeforsikring er noget andet",
                text: "Din arbejdsgiver skal have en arbejdsskadeforsikring. Den er ikke det samme som en privat ulykkesforsikring og hjælper dig ikke, hvis du kommer til skade i fritiden. Er du selvstændig eller har et fysisk arbejde, fx som elektriker, så oplys dit arbejde korrekt til selskabet. Det kan have betydning for både pris og dækning.",
              },
              {
                title: "Ansvar er heller ikke det samme",
                text: "En ansvarsforsikring dækker skader, du forvolder på andre. En ulykkesforsikring dækker dine egne skader. Privat ansvar er typisk en del af [indboforsikringen](/indboforsikring).",
              },
            ],
          },
        ],
      },
      {
        id: "erstatning",
        title: "Hvordan beregnes erstatningen ved varigt mén?",
        blocks: [
          { text: ACCIDENT_ANSWERS.compensation },
          {
            text: "Et eksempel fra Forsikringsoplysningen: Er forsikringssummen 500.000 kr., og får du et varigt mén på 15 procent, er erstatningen 75.000 kr.",
          },
          {
            text: "Derfor er det to tal, du skal kende, når du sammenligner: hvor høj summen er, og fra hvilken méngrad forsikringen begynder at udbetale.",
          },
        ],
      },
      {
        id: "daekker-ikke",
        title: "Hvad dækker en ulykkesforsikring normalt ikke?",
        blocks: [
          {
            text: "Alle ulykkesforsikringer har undtagelser. De står i betingelserne, og nogle af dem kan du få med gennem et tilvalg. Det er normalt ikke omfattet:",
          },
          {
            exclusions: [
              "Sygdom",
              "Tandskader, der sker, når du tygger",
              "Farlige aktiviteter som boksning, bjergbestigning og faldskærmsudspring",
            ],
          },
          {
            text: "Der kan også være begrænsninger, når du kører på motorcykel, scooter eller knallert. Læs mere om [MC-forsikring og dækning af føreren](/mc-forsikring). Rejser du, så tjek, hvilke lande ulykkesforsikringen dækker i. Akut sygdom og hjemtransport hører til i en [rejseforsikring](/rejseforsikring).",
          },
        ],
      },
      "price",
      "how-it-works",
    ],
    howItWorksNote: REQUEST_NOTE,
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Hvor høj en forsikringssum du vælger",
        "Din alder",
        "Dit arbejde (fx kontor eller fysisk arbejde)",
        "Om forsikringen også gælder i arbejdstiden",
        "Om flere i familien skal med",
        "Dine fritidsaktiviteter, fx sport med høj risiko",
        "Hvilke tilvalg du vil have",
      ],
      blocks: [
        {
          table: {
            title: "Sammenlign tilbud på ulykkesforsikring",
            rowHeader: "Sammenlign",
            columns: ["Spørgsmål til tilbuddet"],
            rows: [
              { label: "Forsikringssum", cells: ["Hvor stor er summen ved varigt mén og ved død?"] },
              { label: "Méngrad", cells: ["Fra hvilken méngrad får du erstatning?"] },
              { label: "Tidsrum", cells: ["Dækker forsikringen hele døgnet eller kun i fritiden?"] },
              { label: "Behandling og tandskader", cells: ["Hvad er med, og hvad kræver tilvalg?"] },
              { label: "Undtagelser", cells: ["Er din sport eller dine fritidsaktiviteter undtaget?"] },
              { label: "Forsikrede personer", cells: ["Står alle, der skal dækkes, på policen?"] },
            ],
          },
          note: VARIES_NOTE,
        },
        {
          text: "Vil du finde en billigere ulykkesforsikring, så sammenlign tilbud med samme forsikringssum og samme dækning. Tjek også, hvad du allerede har gennem arbejde eller pension. Der er flere steder at kigge i guiden om at [spare penge på forsikringer](/guide/spare-paa-forsikringer).",
        },
        { cta: true },
      ],
    },
    faq: [
      {
        question: "Spørger I om mit helbred?",
        answer:
          "Nej. Det er følsomme oplysninger, så vi spørger ikke om helbred eller rygning. Har selskabet brug for det, spørger de dig selv.",
      },
      {
        question: "Kan jeg forsikre mine børn?",
        answer:
          "Ja. Du kan vælge, hvem der skal være med, når du udfylder formularen.",
      },
      {
        question: "Hvad er forskellen på ulykkes- og sundhedsforsikring?",
        answer:
          "En ulykkesforsikring giver penge ved varigt mén efter en ulykke. En sundhedsforsikring betaler for fx behandling hos privathospital eller fysioterapeut ved sygdom.",
      },
      {
        question: "Hvad er forskellen på en heltids- og en fritidsulykkesforsikring?",
        answer: ACCIDENT_ANSWERS.fullOrLeisure,
      },
      {
        question: "Hvordan beregnes erstatningen ved varigt mén?",
        answer: ACCIDENT_ANSWERS.compensation,
      },
      {
        question: "Kan jeg have mere end én ulykkesforsikring?",
        answer:
          "Ja. Hvis du har mere end én ulykkesforsikring, kan du have ret til erstatning fra flere forsikringer. Tjek dine betingelser, og se, hvad du allerede har gennem arbejde, fagforening eller pension.",
      },
      FREE_FAQ,
    ],
    sources: [ACCIDENT_SOURCE],
  },
  health: {
    insuranceType: "health",
    path: "/sundhedsforsikring",
    metaTitle: "Sundhedsforsikring: hvad dækker den? Få tilbud",
    brandInTitle: false,
    metaDescription:
      "Hvad dækker en privat sundhedsforsikring sammenlignet med en forsikring gennem arbejdet? Se dækning og undtagelser, og få tilbud. Gratis og uforpligtende.",
    heading: "Få tilbud på sundhedsforsikring",
    updated: "28. december 2026",
    intro:
      "En sundhedsforsikring kan betale for undersøgelse og behandling, fx hos fysioterapeut, psykolog eller på privathospital. Den er et supplement til det offentlige sundhedsvæsen. Svar på få spørgsmål, så får du tilbud på en sundhedsforsikring til dig eller din familie. Vi spørger aldrig om dit helbred.",
    coverage: {
      title: "Hvad dækker en sundhedsforsikring?",
      answer:
        "En sundhedsforsikring betaler typisk for behandling hos fysioterapeut, kiropraktor og psykolog og ofte også for undersøgelse og operation på privathospital. Dækningen varierer fra selskab til selskab, og det står i betingelserne, hvilke behandlinger der er med.",
      items: [
        {
          title: "Behandling",
          text: "Fx fysioterapi, psykolog og genoptræning. Nogle behandlinger kræver henvisning fra din læge, andre gør ikke. Det afhænger af forsikringen.",
        },
        {
          title: "Operation og undersøgelse",
          text: "Mange forsikringer dækker undersøgelse hos speciallæge og operation på privathospital.",
        },
        {
          title: "Tilvalg",
          text: "Du kan ofte få ulykke og kritisk sygdom med på samme forsikring.",
        },
      ],
    },
    article: [
      "coverage",
      {
        id: "privat-eller-arbejde",
        title: "Privat sundhedsforsikring eller sundhedsforsikring gennem arbejde?",
        blocks: [
          {
            text: "En privat sundhedsforsikring tegner og betaler du selv. En sundhedsforsikring gennem arbejdet er en del af dine vilkår hos arbejdsgiveren. Tjek, hvad du allerede har gennem arbejde, fagforening eller pension, før du tegner en ny.",
          },
          {
            table: {
              title: "Privat sundhedsforsikring og sundhedsforsikring gennem arbejde",
              rowHeader: "Forhold",
              columns: ["Privat sundhedsforsikring", "Sundhedsforsikring gennem arbejde"],
              rows: [
                { label: "Hvem tegner den?", cells: ["Du selv", "Arbejdsgiveren"] },
                {
                  label: "Hvem betaler?",
                  cells: ["Du selv", "Arbejdsgiveren, efter de vilkår der gælder på arbejdspladsen"],
                },
                {
                  label: "Hvem er dækket?",
                  cells: [
                    "Dig og eventuelt familiemedlemmer, hvis aftalen giver mulighed for det",
                    "Dig og eventuelt andre efter arbejdspladsens aftale",
                  ],
                },
                {
                  label: "Ved jobskifte",
                  cells: [
                    "Fortsætter efter din egen aftale",
                    "Kan stoppe. Spørg, om du kan fortsætte forsikringen selv",
                  ],
                },
              ],
            },
            note: VARIES_NOTE,
          },
          {
            text: "Har du allerede en sundhedsforsikring, så tjek, om den og en ny forsikring dækker det samme. Læg dem ved siden af hinanden, og se på behandlinger, grænser og hvem i familien der er med. Er der stort overlap, betaler du måske for den samme dækning to gange.",
          },
        ],
      },
      {
        id: "daekker-ikke",
        title: "Hvad dækker en sundhedsforsikring normalt ikke?",
        blocks: [
          { text: HEALTH_ANSWERS.existingIllness },
          {
            text: "Nogle forsikringer har også disse undtagelser og grænser:",
          },
          {
            exclusions: [
              "Kosmetiske behandlinger uden lægelig begrundelse",
              "Almindelig tandbehandling og briller",
              "Et loft over antallet af behandlinger eller over, hvor meget forsikringen betaler",
              "En alder, hvor forsikringen ophører",
            ],
          },
          {
            text: "En sundhedsforsikring erstatter ikke det offentlige sundhedsvæsen. Akut behandling foregår fortsat i det offentlige.",
          },
        ],
      },
      {
        id: "sundhed-ulykke-rejse",
        title: "Sundhedsforsikring, ulykkesforsikring eller rejseforsikring?",
        blocks: [
          {
            text: "De fire forsikringer her bliver ofte blandet sammen, fordi de alle handler om helbred og sikkerhed. De har hver deres formål.",
          },
          {
            table: {
              title: "Forskellen på sundheds-, ulykkes-, rejse- og livsforsikring",
              rowHeader: "Forsikring",
              columns: ["Hvad er formålet?"],
              rows: [
                {
                  label: "Sundhedsforsikring",
                  cells: ["Betaler for undersøgelse og behandling efter betingelserne"],
                },
                {
                  label: "[Ulykkesforsikring](/ulykkesforsikring)",
                  cells: [
                    "Udbetaler et beløb, hvis du får varigt mén efter en ulykke, og kan dække behandling efter ulykken",
                  ],
                },
                {
                  label: "[Rejseforsikring](/rejseforsikring)",
                  cells: [
                    "Dækker typisk behandling og hjemtransport, hvis du bliver akut syg eller kommer til skade på rejsen",
                  ],
                },
                {
                  label: "[Livsforsikring](/livsforsikring)",
                  cells: ["Udbetaler et beløb til dine efterladte, hvis du dør"],
                },
              ],
            },
            note: VARIES_NOTE,
          },
        ],
      },
      {
        id: "saadan-bruger-du-den",
        title: "Hvordan bruger du en sundhedsforsikring?",
        blocks: [
          {
            text: "Fremgangsmåden er forskellig fra selskab til selskab, men det er som regel de samme fire ting, du skal have styr på, før du bestiller tid.",
          },
          {
            steps: [
              { title: "Læs policen", text: "Se, hvilke behandlinger der er dækket." },
              {
                title: "Tjek henvisningen",
                text: "Find ud af, om behandlingen kræver henvisning fra din læge.",
              },
              {
                title: "Få en godkendelse",
                text: "Kontakt forsikringsselskabet, og få behandlingen godkendt, hvis betingelserne kræver det, før du bestiller tid.",
              },
              {
                title: "Tjek behandleren",
                text: "Spørg, om du skal bruge en bestemt behandler eller klinik.",
              },
            ],
          },
        ],
      },
      "price",
      "how-it-works",
    ],
    howItWorksNote: REQUEST_NOTE,
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Hvad forsikringen skal dække",
        "Din alder",
        "Om flere i familien skal med",
        "Om du har sundhedsforsikring gennem dit arbejde",
      ],
      blocks: [
        {
          text: "To tilbud kan ligne hinanden og alligevel dække forskelligt. Gå dem igennem på de samme punkter, før du ser på prisen:",
        },
        {
          checklist: [
            "Hvilke behandlinger er med?",
            "Hvilke undtagelser er der?",
            "Er der en grænse for antallet af behandlinger?",
            "Skal du have en henvisning eller en godkendelse først?",
            "Hvem i familien er dækket?",
            "Hvornår ophører forsikringen?",
          ],
        },
        {
          text: "Skifter du sundhedsforsikring, så spørg det nye selskab, hvordan tidligere sygdomme bliver vurderet, før du opsiger den gamle. Læs mere om [at skifte forsikringsselskab](/guide/hvornaar-skifte-forsikring).",
        },
        { cta: true },
      ],
    },
    faq: [
      {
        question: "Spørger I om mit helbred?",
        answer:
          "Nej. Det er følsomme oplysninger, så vi spørger ikke om helbred eller sygdom. Har selskabet brug for det, spørger de dig selv.",
      },
      {
        question: "Jeg har sundhedsforsikring gennem mit arbejde. Kan jeg stadig få en?",
        answer:
          "Ja. Mange vælger en privat sundhedsforsikring til resten af familien, eller fordi den på arbejdet stopper, hvis de skifter job.",
      },
      {
        question: "Dækker en sundhedsforsikring sygdomme, jeg allerede har?",
        answer: HEALTH_ANSWERS.existingIllness,
      },
      {
        question: "Skal jeg have en henvisning for at bruge min sundhedsforsikring?",
        answer:
          "Det afhænger af forsikringen og behandlingen. Nogle behandlinger kræver henvisning fra din læge. Mange forsikringer kræver også, at selskabet godkender behandlingen, før den går i gang.",
      },
      {
        question: "Hvad er forskellen på en sundhedsforsikring og en ulykkesforsikring?",
        answer:
          "En sundhedsforsikring betaler for undersøgelse og behandling. En ulykkesforsikring udbetaler et beløb, hvis du får varigt mén efter en ulykke, og kan dække behandling efter ulykken.",
      },
      {
        question: "Kan min familie komme med på min sundhedsforsikring?",
        answer:
          "Mange forsikringer giver mulighed for at tilføje partner eller børn. Tjek i tilbuddet, hvem der kan være med, og om de samme betingelser gælder for alle.",
      },
      {
        question: "Dækker sundhedsforsikringen, når jeg rejser?",
        answer:
          "Det afhænger af betingelserne. Behandling og hjemtransport, hvis du bliver akut syg eller kommer til skade på en rejse, hører typisk til i en rejseforsikring.",
      },
      {
        question: "Koster det noget at få tilbud?",
        answer:
          "Nej. Det er gratis, og du bestemmer selv, om du vil tage imod et af tilbuddene.",
      },
    ],
    // Examples of typical terms only: never copy a company's own figures or guarantees.
    sources: [
      {
        label: "If: Hvad dækker sundhedsforsikringen?",
        href: "https://www.if.dk/erhverv/kontakt-os/sundhedsportalen/brug-din-forsikring/hvad-dakker-forsikringen",
      },
      {
        label: "Din Sundhedsforsikring: Hvad dækker en sundhedsforsikring?",
        href: "https://dinsundhedsforsikring.dk/blog/hvad-daekker-en-sundhedsforsikring",
      },
      ACCIDENT_SOURCE,
    ],
  },
  travel: {
    insuranceType: "travel",
    path: "/rejseforsikring",
    metaTitle: "Rejseforsikring: enkeltrejse, årsrejse og tilbud",
    brandInTitle: false,
    metaDescription:
      "Hvad dækker en rejseforsikring, og skal du vælge enkeltrejse eller årsrejseforsikring? Se, hvad der påvirker prisen, og få tilbud. Gratis og uforpligtende.",
    heading: "Få tilbud på din rejseforsikring",
    updated: "29. december 2026",
    intro:
      "En rejseforsikring kan dække behandling og hjemtransport, hvis du bliver syg eller kommer til skade på rejsen. Du kan vælge en forsikring til en enkelt rejse eller til hele året. Vælg, hvor du skal hen, og hvem der skal med, så får du tilbud på en rejseforsikring.",
    coverage: {
      title: "Hvad dækker en rejseforsikring?",
      answer:
        "En rejseforsikring dækker typisk behandling og hjemtransport, hvis du bliver akut syg eller kommer til skade på rejsen. Den kan også dække bagage og forsinkelse. Afbestilling er ofte et tilvalg. Hvad der præcist er med, står i din forsikringsaftale.",
      items: [
        {
          title: "Sygdom og hjemtransport",
          text: "Hjemtransport kan omfatte transport til et egnet behandlingssted og hjem til Danmark. Mange forsikringer dækker også ekstraudgifter til en ledsager eller til en person, der bliver tilkaldt hjemmefra.",
        },
        {
          title: "Bagage og forsinkelse",
          text: "Er bagagen forsinket, så gem flyselskabets rapport og dine kvitteringer. Tjek i betingelserne, hvor længe du skal være forsinket, før forsikringen dækker.",
        },
      ],
      blocks: [
        {
          text: "Bliver du syg, eller kommer du til skade, så kontakt forsikringsselskabets alarmcentral med det samme. De kan hjælpe med at finde en læge og fortælle, hvad der er dækket. Gem nummeret i telefonen, før du rejser. Bliver du bestjålet, skal du have en kvittering fra det lokale politi. Se, [hvordan du anmelder tyveri på rejsen](/guide/anmeld-skade).",
        },
      ],
    },
    article: [
      "coverage",
      {
        id: "enkeltrejse-eller-aarsrejse",
        title: "Enkeltrejseforsikring eller årsrejseforsikring?",
        blocks: [
          { text: TRAVEL_ANSWERS.singleOrAnnual },
          {
            table: {
              title: "Enkeltrejseforsikring og årsrejseforsikring",
              rowHeader: "Forsikring",
              columns: ["Dækker", "Passer typisk til", "Tjek før du vælger"],
              rows: [
                {
                  label: "Enkeltrejseforsikring",
                  cells: [
                    "Én bestemt rejse",
                    "Dig, der rejser sjældent, eller skal på en rejse, som din årsrejseforsikring ikke dækker",
                    "Destination, rejsens længde og aktiviteter",
                  ],
                },
                {
                  label: "Årsrejseforsikring",
                  cells: [
                    "Rejser i et helt år",
                    "Dig, der rejser flere gange om året",
                    "Maksimal længde pr. rejse, Europa eller hele verden, og hvem der er medforsikret",
                  ],
                },
              ],
            },
            note: VARIES_NOTE,
          },
          {
            subsections: [
              {
                title: "Lange rejser",
                text: "Skal du af sted i lang tid, fx flere måneder, så tjek, om årsrejseforsikringen dækker hele perioden. Gør den ikke det, kan du spørge efter en enkeltrejseforsikring.",
              },
              {
                title: "Forretningsrejser og aktiv ferie",
                text: "Private rejseforsikringer dækker primært ferierejser. Skal du på forretningsrejse, så spørg din arbejdsgiver, om du er dækket af firmaets rejseforsikring. Skal du på aktiv ferie, fx stå på ski, så tjek, om aktiviteten kræver et tilvalg.",
              },
            ],
          },
        ],
      },
      {
        id: "blaa-sygesikringskort",
        title: "Er det blå sygesikringskort nok?",
        blocks: [
          { text: TRAVEL_ANSWERS.blueCard },
          {
            table: {
              title: "Det blå EU-sygesikringskort og en rejseforsikring",
              rowHeader: "Situation",
              columns: ["Det blå EU-sygesikringskort", "Rejseforsikring"],
              rows: [
                {
                  label: "Behandling i det offentlige sundhedssystem",
                  cells: [
                    "Dækker nødvendig behandling i de lande, hvor kortet gælder. Der kan være egenbetaling",
                    "Dækker typisk akut sygdom og tilskadekomst efter betingelserne",
                  ],
                },
                {
                  label: "Behandling på privathospital",
                  cells: ["Dækker ikke", "Kan dække efter betingelserne"],
                },
                {
                  label: "Hjemtransport",
                  cells: ["Dækker ikke", "Dækker typisk efter betingelserne"],
                },
                {
                  label: "Hjælp fra en dansk alarmcentral",
                  cells: ["Nej", "Kan være en del af forsikringen"],
                },
              ],
            },
            note: VARIES_NOTE,
          },
          {
            text: "Det blå kort dækker behandling af eksisterende sygdom, men det gør en rejseforsikring normalt ikke. Er du syg, inden du rejser, så spørg dit forsikringsselskab, hvordan du er dækket. Kortet og forsikringen kan altså supplere hinanden, så tag kortet med, også når du har en rejseforsikring.",
          },
        ],
      },
      {
        id: "afbestilling",
        title: "Hvad dækker en afbestillingsforsikring?",
        blocks: [
          { text: TRAVEL_ANSWERS.cancellation },
          {
            text: "En afbestillingsforsikring kan købes som tillæg til rejseforsikringen eller som en selvstændig forsikring, fx sammen med rejsen. Tjek, hvilke årsager der er dækket, og om du allerede har dækningen et andet sted. Se også, hvornår forsikringen senest skal købes.",
          },
        ],
      },
      {
        id: "allerede-forsikret",
        title: "Har du allerede en rejseforsikring?",
        blocks: [
          {
            text: "Måske. Nogle [indboforsikringer](/indboforsikring) og betalingskort har rejsedækning. Dækningen på et betalingskort er forskellig fra bank til bank. Tjek det her, før du køber en ny forsikring:",
          },
          {
            checklist: [
              "Hvem er dækket, fx kun kortholderen eller hele familien?",
              "Hvilke lande er med?",
              "Hvor længe må hver rejse vare?",
              "Skal rejsen være betalt med kortet, før dækningen gælder?",
            ],
          },
          {
            text: "Behandling herhjemme, fx hos en fysioterapeut, hører til i en [sundhedsforsikring](/sundhedsforsikring). Får du varigt mén efter en ulykke på ferien, er det en [ulykkesforsikring](/ulykkesforsikring), der kan udbetale et beløb.",
          },
        ],
      },
      "price",
      "how-it-works",
    ],
    howItWorksNote: REQUEST_NOTE,
    priceFactors: {
      title: "Hvad koster en rejseforsikring?",
      answer:
        "Prisen afhænger af din rejse og den dækning, du vælger. Selskaberne vurderer prisen forskelligt.",
      items: [
        "Helårs- eller enkeltrejseforsikring",
        "Europa eller hele verden",
        "Hvor mange der skal være dækket",
        "Om du vælger afbestillingsforsikring",
        "Din alder",
      ],
      blocks: [
        { text: "Priser på rejseforsikring kan kun sammenlignes, når tilbuddene bygger på det samme:" },
        {
          checklist: [
            "Samme destination og periode",
            "Samme personer",
            "Samme maksimale rejselængde",
            "Med eller uden afbestilling",
            "Samme aktiviteter, fx skiløb",
            "Samme selvrisiko",
          ],
        },
        {
          text: "Er du måske dækket to steder, kan du læse mere om dobbeltdækning i guiden om at [spare penge på forsikringer](/guide/spare-paa-forsikringer).",
        },
        { cta: true },
      ],
    },
    faq: [
      {
        question: "Har jeg allerede en rejseforsikring?",
        answer:
          "Måske. Nogle indboforsikringer og kreditkort har rejsedækning. Det står i vilkårene.",
      },
      {
        question: "Hvad er forskellen på helårs- og enkeltrejseforsikring?",
        answer: TRAVEL_ANSWERS.singleOrAnnual,
      },
      { question: "Hvad med det blå sygesikringskort?", answer: TRAVEL_ANSWERS.blueCard },
      {
        question: "Er afbestillingsforsikring med i en rejseforsikring?",
        answer: TRAVEL_ANSWERS.cancellation,
      },
      {
        question: "Dækker en rejseforsikring hjemtransport?",
        answer:
          "De fleste rejseforsikringer dækker hjemtransport til Danmark, hvis du bliver akut syg eller kommer til skade og har brug for at komme hjem. Kontakt forsikringsselskabets alarmcentral, hvis det sker.",
      },
      {
        question: "Dækker rejseforsikringen, hvis jeg er syg, inden jeg rejser?",
        answer:
          "En rejseforsikring dækker normalt ikke behandling af en sygdom, du allerede havde inden afrejsen. Kontakt dit forsikringsselskab, før du rejser, og spørg, hvordan du er dækket.",
      },
      {
        question: "Dækker en privat rejseforsikring forretningsrejser?",
        answer:
          "Som hovedregel har du brug for en erhvervsrejseforsikring til arbejdsrelaterede rejser. Spørg din arbejdsgiver, om firmaets rejseforsikring dækker dig, og tjek dine egne vilkår.",
      },
      FREE_FAQ,
    ],
    sources: [
      {
        label: "Forsikringsoplysningen: Rejseforsikring",
        href: "https://forsikringsoplysningen.dk/ferie-og-rejse/rejseforsikring/",
      },
      {
        label: "Forsikringsoplysningen: Hvad dækker en rejseforsikring?",
        href: "https://forsikringsoplysningen.dk/ferie-og-rejse/hvad-daekker-en-rejseforsikring/",
      },
      {
        label: "Forsikringsoplysningen: Rejseforsikring i Europa",
        href: "https://forsikringsoplysningen.dk/ferie-og-rejse/rejseforsikring-i-europa/",
      },
    ],
  },
  holiday_home: {
    insuranceType: "holiday_home",
    path: "/fritidshusforsikring",
    metaTitle: "Sommerhusforsikring: få tilbud på dit fritidshus",
    brandInTitle: false,
    metaDescription:
      "Få tilbud på sommerhusforsikring til dit sommerhus, fritidshus eller kolonihavehus. Skriv adressen, så henter vi data i BBR. Gratis.",
    heading: "Få tilbud på sommerhusforsikring til dit fritidshus",
    intro:
      "En sommerhusforsikring kaldes også en fritidshusforsikring. Den dækker selve bygningen, fx ved brand og storm, og du kan også få tilbud til et kolonihavehus. Skriv husets adresse i formularen, så henter vi areal, byggeår og tagtype i BBR. Du kan altid rette tallene, før du sender.",
    coverage: {
      title: "Hvad dækker en fritidshusforsikring?",
      answer:
        "En fritidshusforsikring, også kaldet sommerhusforsikring, dækker skader på bygningen ved fx brand, storm, skybrud og indbrud. Dine ting i huset er ofte ikke dækket af din almindelige indboforsikring, så spørg efter indbodækning til fritidshuset. Lejer du huset ud, skal selskabet vide det, fordi udlejning kan påvirke dækningen.",
      items: [
        {
          title: "Bygningen",
          text: "Skader på huset ved fx brand, storm, skybrud og indbrud.",
        },
        {
          title: "Indbo i fritidshuset",
          text: "Dine ting i huset er ofte ikke dækket af din almindelige indboforsikring. Spørg efter indbodækning til fritidshuset.",
        },
        {
          title: "Udlejning",
          text: "Lejer du huset ud, skal forsikringen kende til det. Fortæl det, når du beder om tilbud.",
        },
      ],
    },
    ctaTitle: "Få tilbud på din sommerhusforsikring",
    howItWorksTitle: "Sådan får du tilbud på din sommerhusforsikring",
    howItWorksNote:
      "Når du skriver adressen, henter vi husets data i BBR, så du slipper for at finde dem selv. Din forespørgsel går til de forsikringsselskaber og formidlere, du giver samtykke til. Se, [hvem der kan give dig tilbud](/partnere).",
    priceFactors: {
      title: "Hvad koster en sommerhusforsikring?",
      answer:
        "Der er ikke én fast pris, for den afhænger af huset. Selskaberne ser især på størrelse, byggeår og tagtype, og et stråtag har stor betydning. De ser også på, hvor huset ligger, fx tæt på vandet, om du lejer det ud, og hvor stor en selvrisiko du vælger.",
      items: [
        "Husets størrelse og byggeår",
        "Tagtype, især stråtag",
        "Hvor huset ligger, fx tæt på vandet",
        "Om du lejer huset ud",
        "Hvor stor en selvrisiko du vælger",
      ],
    },
    article: [
      {
        id: "hvad-er",
        title: "Hvad er en sommerhusforsikring?",
        blocks: [
          {
            text: "En sommerhusforsikring er en forsikring til et hus, du bruger i ferier og weekender, men ikke bor i hele året. Nogle selskaber kalder den en fritidshusforsikring. De to ord bruges om samme type forsikring. Den dækker bygningen, og du kan ofte få dine ting i huset med.",
          },
        ],
      },
      "coverage",
      {
        id: "kolonihavehus",
        title: "Sommerhus, fritidshus og kolonihavehus",
        blocks: [
          {
            text: "Et kolonihavehus regnes også som et fritidshus. Du får derfor tilbud på en kolonihaveforsikring i den samme formular. Vælg kolonihavehus, når vi spørger om hustypen, så selskaberne ved, hvad de skal give tilbud på.",
          },
          {
            text: "Ligger huset i en haveforening, så spørg foreningen, om noget allerede er dækket, og hvad du selv skal forsikre. Skriv husets rigtige størrelse og byggeår, også hvis det er bygget til eller om.",
          },
        ],
      },
      "price",
      {
        id: "udlejning-og-vinter",
        title: "Udlejning og vinterlukning",
        blocks: [
          {
            subsections: [
              {
                title: "Når du lejer huset ud",
                text: "Udlejning kan påvirke både dækningen og prisen. Fortæl derfor, at du lejer ud, når du beder om tilbud, også hvis det kun er få uger om året. Spørg, om skader, som lejere laver, er dækket, og om det samme gælder tyveri. Begynder du først at leje ud senere, skal selskabet have besked.",
              },
              {
                title: "Når huset står tomt",
                text: "Mange forsikringer stiller krav, når huset står tomt om vinteren. Det kan fx være, at du skal lukke for vandet. Følger du ikke kravene, kan det få betydning for erstatningen. Læs derfor vilkårene i hvert tilbud, og se, hvad du skal gøre, før du lukker huset ned.",
              },
            ],
          },
        ],
      },
      {
        id: "hus-eller-sommerhus",
        title: "Husforsikring eller sommerhusforsikring?",
        blocks: [
          {
            text: "Det afgørende er, hvordan du bruger huset. Bor du der hele året, hører det under en almindelig [husforsikring](/husforsikring). Bruger du det som fritidshus, hører det under en sommerhusforsikring. Er du i tvivl, så oplys, hvordan du bruger huset, når du beder om tilbud. Skal du købe hus eller sommerhus, er der en tjekliste i guiden om [forsikring ved boligkøb](/forsikring-ved-boligkoeb).",
          },
          {
            table: {
              title: "Husforsikring og sommerhusforsikring",
              columns: ["Husforsikring", "Sommerhusforsikring / fritidshusforsikring"],
              rows: [
                {
                  label: "Gælder for",
                  cells: ["Et hus, du bor i hele året", "Sommerhus, fritidshus eller kolonihavehus"],
                },
                {
                  label: "Bygningen",
                  cells: [
                    "Dækket ved fx brand, storm, skybrud og indbrud",
                    "Dækket ved fx brand, storm, skybrud og indbrud",
                  ],
                },
                {
                  label: "Indbo",
                  cells: [
                    "Ikke med. Dækkes af en [indboforsikring](/indboforsikring)",
                    "Kan være med eller vælges til. Spørg efter indbodækning til fritidshuset",
                  ],
                },
                {
                  label: "Udlejning",
                  cells: [
                    "Skal oplyses til selskabet",
                    "Skal oplyses til selskabet. Kan påvirke dækning og pris",
                  ],
                },
                {
                  label: "Tomt om vinteren",
                  cells: [
                    "Sjældent aktuelt, når du bor i huset",
                    "Ofte krav, fx om at lukke for vandet",
                  ],
                },
              ],
            },
            note: "Dækning og vilkår varierer mellem selskaberne.",
          },
        ],
      },
      {
        id: "sammenlign",
        title: "Sådan sammenligner du tilbud på sommerhusforsikring",
        blocks: [
          {
            text: "Læg din nuværende police ved siden af tilbuddene, og gå dem igennem ét punkt ad gangen. Så kan du se, om prisen er forskellig, fordi dækningen er det. Tjek, før du ser på prisen:",
          },
          {
            checklist: [
              "Er areal, byggeår og tagtype ens i alle tilbud?",
              "Er dine ting i huset med, og op til hvilket beløb?",
              "Ved selskabet, om du lejer huset ud?",
              "Er rør og stikledninger med, eller skal de vælges til?",
              "Hvilke krav er der, når huset står tomt?",
            ],
          },
          {
            table: {
              title: "Skema til at sammenligne tilbud på sommerhusforsikring",
              rowHeader: "Tjekpunkt",
              columns: OFFER_COLUMNS,
              rows: offerRows([
                "Årspris inkl. gebyrer",
                "Bygningen",
                "Indbo i fritidshuset",
                "Udlejning oplyst og dækket",
                "Rør og stikledninger",
                "Selvrisiko",
                "Krav, når huset står tomt",
              ]),
            },
            note: OFFER_TABLE_NOTE,
          },
          { cta: true },
        ],
      },
      {
        id: "koeb-eller-salg",
        title: "Køb eller salg af sommerhus",
        blocks: [
          {
            text: "Skal du købe eller sælge sommerhus, kan en ejerskifteforsikring også blive aktuel. Den dækker skjulte fejl fra før overtagelsen, mens sommerhusforsikringen dækker skader, der sker bagefter. Læs om [ejerskifteforsikring til køber og sælger](/ejerskifteforsikring).",
          },
        ],
      },
      "how-it-works",
    ],
    faq: [
      {
        question: "Hvorfor spørger I, om jeg lejer huset ud?",
        answer:
          "Udlejning øger risikoen for skader, og nogle forsikringer dækker ikke, hvis selskabet ikke ved det.",
      },
      {
        question: "Er et kolonihavehus også et fritidshus?",
        answer: "Ja. Vælg kolonihavehus, når du udfylder formularen.",
      },
      {
        question: "Står huset tomt om vinteren?",
        answer:
          "Mange forsikringer stiller krav, fx om at lukke for vandet. Læs vilkårene i de tilbud, du får.",
      },
      {
        question: "Hvad koster en sommerhusforsikring?",
        answer:
          "Prisen er forskellig fra hus til hus. Den afhænger af størrelse, byggeår, tagtype, beliggenhed, udlejning og selvrisiko. Du får en konkret pris i de tilbud, du modtager.",
      },
      {
        question: "Er indboet i sommerhuset dækket?",
        answer:
          "Ikke altid. Din almindelige indboforsikring dækker ofte ikke tingene i sommerhuset. Spørg, om indbo er med i tilbuddet, og hvilket beløb det er dækket op til.",
      },
      {
        question: "Er sommerhusforsikring det samme som fritidshusforsikring?",
        answer: "Ja. De to ord bruges om samme type forsikring. Hvilket ord selskabet bruger, siger ikke noget om dækningen.",
      },
      WHO_CONTACTS_ME,
    ],
  },
  motorcycle_atv_moped: {
    insuranceType: "motorcycle_atv_moped",
    path: "/mc-forsikring",
    metaTitle: "MC-forsikring: ansvar, kasko og tilbud på MC og ATV",
    brandInTitle: false,
    metaDescription:
      "Få tilbud på forsikring til motorcykel, ATV eller knallert. Se forskellen på ansvar og kasko, og hvad der påvirker prisen. Gratis og uforpligtende.",
    heading: "Få tilbud på forsikring til MC, ATV eller knallert",
    updated: "28. december 2026",
    intro:
      "En motorcykel skal have en lovpligtig ansvarsforsikring, før du kører på den. Du kan udvide med kasko, der dækker skader på dit eget køretøj. Skriv nummerpladen, så henter vi køretøjets oplysninger i Motorregistret, og svar på få spørgsmål for at få tilbud på forsikring til din motorcykel, ATV eller knallert.",
    coverage: {
      title: "Hvad dækker en MC-forsikring?",
      answer: MOTORCYCLE_ANSWERS.coverage,
      items: [],
      blocks: [
        {
          table: {
            title: "Dækninger på en MC-forsikring",
            rowHeader: "Dækning",
            columns: ["Hvad dækker den?", "Lovpligtig?"],
            rows: [
              { label: "Ansvarsforsikring", cells: ["Skader på andre personer og deres ting", "Ja"] },
              {
                label: "Kaskoforsikring",
                cells: [
                  "Skader på dit eget køretøj, fx ved færdselsuheld eller tyveri. Brand kan også være med efter betingelserne",
                  "Nej",
                ],
              },
              {
                label: "Førerulykkesdækning eller ulykkesforsikring",
                cells: ["Dine egne personskader efter betingelserne", "Nej"],
              },
              {
                label: "Hjelm og beklædning",
                cells: ["Udstyr, hvis det er en del af aftalen eller valgt til", "Nej"],
              },
            ],
          },
          note: VARIES_NOTE,
        },
        {
          text: "Ansvarsforsikringen dækker ikke skader på dig selv som fører eller på din egen motorcykel. Har du en [ulykkesforsikring](/ulykkesforsikring), så tjek, om den dækker kørsel på motorcykel, scooter eller knallert. Det kan kræve en udvidelse.",
        },
      ],
    },
    article: [
      "coverage",
      {
        id: "atv",
        title: "Forsikring til ATV med og uden nummerplader",
        blocks: [
          {
            text: "En indregistreret ATV skal altid have en motoransvarsforsikring. En ATV uden nummerplader må ikke køre på områder, hvor færdselsloven gælder. Om din private ansvarsforsikring dækker en ATV uden nummerplader, afhænger af selskabets betingelser.",
          },
          {
            subsections: [
              {
                title: "ATV på plader",
                text: "Den private ansvarsforsikring i [indboforsikringen](/indboforsikring) dækker ikke skader med et motordrevet køretøj med nummerplader. En ATV på plader skal derfor have sin egen forsikring, ligesom en bil eller en motorcykel.",
              },
              {
                title: "ATV uden plader",
                text: "Kontakt dit forsikringsselskab, før du tager ATV'en i brug. Oplys, om den har nummerplader, og hvor og hvordan du bruger den, fx på egen grund. Nogle selskaber undtager alle motordrevne køretøjer, mens andre kan dække dem.",
              },
            ],
          },
          {
            text: "Spørg også, om kasko kan dække tyveri og skader på selve ATV'en.",
          },
        ],
      },
      {
        id: "knallert",
        title: "Forsikring til knallert og scooter",
        blocks: [
          {
            text: "Både knallert 30 og knallert 45 skal have en lovpligtig ansvarsforsikring. Den dækker skader, du laver på andre. Den dækker ikke skader på din egen knallert eller på dig selv. Nogle selskaber tilbyder kasko og en udvidelse, der dækker føreren ved en ulykke.",
          },
          {
            text: "Oplys, hvilken type knallert eller scooter du har, når du beder om tilbud. Skal en ung i familien køre på den, så fortæl også det, så tilbuddet passer til den, der kører.",
          },
        ],
      },
      {
        id: "snescooter",
        title: "Hvad med forsikring til snescooter?",
        blocks: [
          {
            text: "Har du en snescooter, så spørg forsikringsselskabet, om det tilbyder en forsikring til netop det køretøj. Det er ikke sikkert. Oplys, hvor snescooteren bruges og opbevares, og spørg til ansvar, kasko og dækning af føreren. Vores formular er til motorcykel, ATV og knallert.",
          },
        ],
      },
      {
        id: "vinter-koeb-salg",
        title: "MC-forsikring om vinteren og ved køb eller salg",
        blocks: [
          {
            text: "Nogle motorcykelforsikringer dækker kun kørselsskader i en bestemt sæson, mens andre dækker hele året. Tjek på din police, i hvilken periode du er dækket, før du kører om vinteren.",
          },
          {
            subsections: [
              {
                title: "Når motorcyklen står stille",
                text: "Spørg, hvad der dækker motorcyklen mod brand og tyveri, mens den står opbevaret om vinteren. Det afhænger af betingelserne og kan også afhænge af, om den står i en aflåst garage eller udenfor.",
              },
              {
                title: "Når du køber eller sælger",
                text: "Sørg for, at ansvarsforsikringen er på plads, før du kører på en nykøbt motorcykel. Sælger eller afmelder du den, så kontakt dit forsikringsselskab, og aftal, hvornår forsikringen skal stoppe. Læs mere om [opsigelse og skift af forsikring](/guide/hvornaar-skifte-forsikring).",
              },
            ],
          },
          {
            text: "Skifter du mellem bil og motorcykel, kan du også læse om [forsikring ved køb og salg af bil](/forsikring-til-ny-bil).",
          },
        ],
      },
      "price",
      "how-it-works",
    ],
    howItWorksNote: REQUEST_NOTE,
    priceFactors: {
      title: "Hvad koster en MC-forsikring?",
      answer:
        "Prisen afhænger af køretøjet, af dig og af den dækning, du vælger. Disse ting spiller typisk ind:",
      items: [
        "Køretøjets type, alder og værdi",
        "Din alder og erfaring",
        "Antal år uden skader",
        "Hvor du bor",
        "Hvor stor en selvrisiko du vælger",
        "Om du vælger kun ansvar eller også kasko",
        "Om du er dækket en sæson eller hele året",
        "Hvor køretøjet står, når det ikke bliver brugt",
      ],
      blocks: [
        {
          table: {
            title: "Sammenlign tilbud på MC-forsikring",
            rowHeader: "Sammenlign",
            columns: ["Spørgsmål til tilbuddet"],
            rows: [
              { label: "Dækning", cells: ["Er det kun ansvar, eller er kasko med?"] },
              { label: "Selvrisiko", cells: ["Hvor stor er selvrisikoen ved en skade?"] },
              { label: "Periode", cells: ["Dækker forsikringen hele året eller kun en sæson?"] },
              { label: "Føreren", cells: ["Er du selv dækket, hvis du kommer til skade?"] },
              { label: "Udstyr", cells: ["Er hjelm, beklædning og ekstra udstyr dækket?"] },
              { label: "Udland", cells: ["Hvilke lande dækker forsikringen, og er vejhjælp med?"] },
            ],
          },
          note: VARIES_NOTE,
        },
        {
          text: "Vil du finde en billigere MC-forsikring, så sammenlign tilbud med samme dækning og samme selvrisiko. Se også, hvor du ellers kan [spare penge på forsikringer](/guide/spare-paa-forsikringer). Har du også bil, kan du få tilbud på en [bilforsikring](/bilforsikring) i samme formular.",
        },
        { cta: true },
      ],
    },
    faq: [
      {
        question: "Skal en knallert 30 forsikres?",
        answer: "Ja. Alle knallerter skal have en lovpligtig ansvarsforsikring.",
      },
      {
        question: "Kan jeg få tilbud uden nummerplade?",
        answer:
          "Ja. Nummerpladen er valgfri. Lad feltet stå tomt, hvis køretøjet ikke har en endnu.",
      },
      {
        question: "Hvad kan jeg gøre, hvis jeg kun kører om sommeren?",
        answer:
          "Nogle selskaber tilbyder sæsonforsikring eller rabat ved afmelding om vinteren. Spørg, når du får tilbud.",
      },
      {
        question: "Hvad er forskellen på ansvar og kasko på en MC-forsikring?",
        answer: MOTORCYCLE_ANSWERS.coverage,
      },
      {
        question: "Skal en ATV på plader forsikres?",
        answer:
          "Ja. En indregistreret ATV skal altid have en motoransvarsforsikring. Den private ansvarsforsikring i din indboforsikring dækker ikke skader med et motordrevet køretøj med nummerplader.",
      },
      {
        question: "Dækker MC-forsikringen mig selv, hvis jeg kommer til skade?",
        answer:
          "Ansvarsforsikringen dækker ikke skader på dig selv som fører. Til dine egne personskader har du brug for en ulykkesforsikring eller en førerdækning. Tjek, at den dækker kørsel på motorcykel.",
      },
      {
        question: "Hvordan forsikrer jeg en snescooter?",
        answer:
          "Spørg forsikringsselskabet, om det tilbyder forsikring til din snescooter. Oplys, hvor den bruges og opbevares, og spørg til ansvar, kasko og dækning af føreren.",
      },
      FREE_FAQ,
    ],
    sources: [
      {
        label: "Forsikringsoplysningen: Motorcykelforsikring",
        href: "https://forsikringsoplysningen.dk/bil-og-motor/motorcykelforsikring/",
      },
      {
        label: "Forsikringsoplysningen: ATV-forsikring",
        href: "https://forsikringsoplysningen.dk/bil-og-motor/atv-forsikring/",
      },
      {
        label: "Forsikringsoplysningen: Knallertforsikring",
        href: "https://forsikringsoplysningen.dk/bil-og-motor/knallertforsikring/",
      },
    ],
  },
  boat: {
    insuranceType: "boat",
    path: "/baadforsikring",
    metaTitle: "Bådforsikring: få tilbud på sejlbåd, motorbåd og speedbåd",
    brandInTitle: false,
    metaDescription:
      "Få tilbud på bådforsikring til sejlbåd, motorbåd eller speedbåd. Se, hvad der påvirker prisen, og hvad ansvar og kasko dækker. Gratis og uforpligtende.",
    heading: "Få tilbud på bådforsikring til sejlbåd, motorbåd og speedbåd",
    intro:
      "En bådforsikring kan dække skader, du laver på andre, og skader på din egen båd. Hvad du har brug for, afhænger af bådtypen og af, hvor du sejler. Fortæl os om din båd, hvor den ligger, og hvor du sejler. Så får du tilbud på din båd. Det er gratis og uforpligtende.",
    coverage: {
      title: "Hvad dækker en bådforsikring?",
      answer:
        "En bådforsikring består typisk af ansvar og kasko. Ansvarsforsikringen dækker skader, du laver på andre både, personer og ting, og den er lovpligtig for hurtige motorbåde. Kasko dækker skader på din egen båd, fx ved grundstødning, storm, brand og tyveri. Elektronik, sejl og påhængsmotor kan kræve en særlig dækning.",
      items: [
        {
          title: "Ansvar",
          text: "Skader, du laver på andre både, personer og ting. Kræves ofte af havnen, og lovpligtig for hurtige motorbåde.",
        },
        {
          title: "Kasko",
          text: "Skader på din egen båd, fx ved grundstødning, storm, brand og tyveri.",
        },
        {
          title: "Udstyr og motor",
          text: "Elektronik, sejl og påhængsmotor kan kræve en særlig dækning.",
        },
      ],
    },
    howItWorksTitle: "Sådan får du tilbud på din bådforsikring",
    howItWorksNote: REQUEST_NOTE,
    priceFactors: {
      title: "Hvad koster en bådforsikring?",
      answer:
        "Der er ikke én fast pris, for den afhænger af båden og af, hvordan du bruger den. Selskaberne ser på bådens type, længde, værdi og alder og på motorens størrelse. De ser også på, hvor båden ligger om sommeren og om vinteren, hvor du sejler, og hvor stor en selvrisiko du vælger.",
      items: [
        "Bådens type, længde, værdi og alder",
        "Motorens størrelse",
        "Hvor båden ligger om sommeren og om vinteren",
        "Hvor du sejler",
        "Hvor stor en selvrisiko du vælger",
      ],
    },
    article: [
      "coverage",
      {
        id: "ansvar-eller-kasko",
        title: "Ansvar, kasko eller udvidet dækning?",
        blocks: [
          {
            text: "Forskellen er, om forsikringen dækker andre eller din egen båd. Ansvar gælder skader på andre. Kasko gælder skader på din egen båd. Udstyr og særlige situationer kan kræve en udvidet dækning eller et tilvalg.",
          },
          {
            table: {
              title: "Ansvar, kasko og udvidet dækning på en båd",
              columns: ["Ansvar", "Kasko", "Udvidet dækning / tilvalg"],
              rows: [
                { label: "Skader på andre", cells: ["Ja", "Nej", "Nej"] },
                { label: "Skader på egen båd", cells: ["Nej", "Ja, fx ved grundstødning og storm", "Kan udvide kasko"] },
                { label: "Brand og tyveri", cells: ["Nej", "Typisk ja", "Kan udvide kasko"] },
                {
                  label: "Bjergning og bugsering",
                  cells: ["Typisk ikke", "Afhænger af vilkårene", "Kan være et tilvalg"],
                },
                {
                  label: "Udstyr, sejl og påhængsmotor",
                  cells: ["Nej", "Afhænger af vilkårene", "Kan kræve en særlig dækning"],
                },
                {
                  label: "Lovpligtig",
                  cells: ["Ja, for speedbåde under 15 meter og vandscootere", "Nej", "Nej"],
                },
              ],
            },
            note: "Dækning og vilkår varierer mellem selskaberne.",
          },
        ],
      },
      {
        id: "lovpligtig",
        title: "Skal min båd forsikres? Lovpligtig ansvar for speedbåde",
        blocks: [
          {
            text: "Ansvarsforsikring er lovpligtig for speedbåde under 15 meter og for vandscootere. For andre både er den som udgangspunkt frivillig, men mange havne kræver den, før du kan få en plads. Kasko er altid frivillig efter loven. Har du lånt til båden, kan långiveren dog kræve, at den er kaskoforsikret.",
          },
          {
            table: {
              title: "Forsikring af forskellige bådtyper",
              rowHeader: "Bådtype",
              columns: ["Ansvarsforsikring", "Kasko", "Note"],
              rows: [
                {
                  label: "Sejlbåd",
                  cells: ["Frivillig, men kræves ofte af havnen", "Frivillig", "Spørg, om mast, rig og sejl er med"],
                },
                {
                  label: "Motorbåd",
                  cells: [
                    "Kræves ofte af havnen. Lovpligtig, hvis båden regnes som en speedbåd",
                    "Frivillig",
                    "Oplys motorens størrelse og bådens topfart",
                  ],
                },
                {
                  label: "Speedbåd og vandscooter",
                  cells: ["Lovpligtig. For speedbåde gælder det under 15 meter", "Frivillig", "Hav dokumentation for forsikringen med om bord"],
                },
                {
                  label: "Jolle, kano og kajak",
                  cells: ["Som udgangspunkt frivillig", "Frivillig", "Kan være dækket af indboforsikringen"],
                },
              ],
            },
            note: "Dækning og vilkår varierer mellem selskaberne. Et lån eller en havn kan stille egne krav.",
          },
        ],
      },
      {
        id: "baadtyper",
        title: "Sejlbåd, motorbåd eller speedbåd – hvad gælder?",
        blocks: [
          {
            subsections: [
              {
                title: "Sejlbåd",
                text: "På en sejlbåd er rig, mast og sejl en stor del af værdien. Spørg, om de er dækket på samme måde som skroget, og om dækningen også gælder, hvis du sejler kapsejlads.",
              },
              {
                title: "Motorbåd",
                text: "En motorbådsforsikring afhænger blandt andet af motorens størrelse. En hurtig motorbåd kan regnes som en speedbåd, og så er ansvarsforsikringen lovpligtig. Er du i tvivl, så spørg selskabet eller Søfartsstyrelsen.",
              },
              {
                title: "Speedbåd",
                text: "En speedbåd under 15 meter skal have en ansvarsforsikring, før du sejler. Det samme gælder en vandscooter. Vil du også være dækket for skader på din egen båd, skal du vælge kasko til.",
              },
            ],
          },
        ],
      },
      "price",
      {
        id: "billig",
        title: "Hvordan finder jeg en billig bådforsikring?",
        blocks: [
          {
            text: "Sammenlign tilbud med samme dækning, samme selvrisiko og samme sejladsområde. Ellers kan en lavere pris bare betyde, at du er dækket ringere. Oplys også den rigtige værdi af båden, inklusive motor og udstyr. Er værdien sat for lavt, kan du få en lavere erstatning, hvis der sker en skade.",
          },
          {
            text: "Er du i tvivl om tidspunktet, kan du læse, [hvornår og hvordan du skifter forsikring](/guide/hvornaar-skifte-forsikring).",
          },
        ],
      },
      {
        id: "smaa-baade",
        title: "Små både, joller og kajakker",
        blocks: [
          {
            text: "En lille jolle, kano eller kajak er nogle gange dækket af din [indboforsikring](/indboforsikring). Der kan være grænser for fx bådens længde, motorens størrelse og værdien. Se efter i vilkårene, før du køber en særskilt forsikring, så du ikke betaler for den samme dækning to gange.",
          },
        ],
      },
      {
        id: "vinter-og-udland",
        title: "Vinteropbevaring og sejlads i udlandet",
        blocks: [
          {
            text: "Oplys, hvor båden ligger om sommeren, og hvor den står om vinteren. Det kan være i vandet, på land, i en hal eller på trailer. Spørg, hvad der gælder ved storm, brand og tyveri, mens båden ikke er i brug, og om den er dækket, når den bliver løftet eller transporteret.",
          },
          {
            text: "Fortæl også, hvor du sejler. En forsikring kan være begrænset til bestemte farvande, og vilkårene varierer. Skal du længere væk end normalt, så spørg selskabet, før du tager af sted. Har du også campingvogn eller autocamper, kan du få tilbud på en [campingforsikring](/campingforsikring) i samme formular.",
          },
        ],
      },
      {
        id: "sammenlign",
        title: "Sådan sammenligner du tilbud på bådforsikring",
        blocks: [
          {
            text: "Læg din nuværende police ved siden af tilbuddene, og gå dem igennem ét punkt ad gangen. Så kan du se, om prisen er forskellig, fordi dækningen er det.",
          },
          {
            table: {
              title: "Skema til at sammenligne tilbud på bådforsikring",
              rowHeader: "Tjekpunkt",
              columns: OFFER_COLUMNS,
              rows: offerRows([
                "Årspris inkl. gebyrer",
                "Dækning (ansvar / kasko)",
                "Bådens værdi inkl. udstyr",
                "Motor, sejl og elektronik",
                "Sejladsområde",
                "Vinteropbevaring",
                "Selvrisiko",
              ]),
            },
            note: OFFER_TABLE_NOTE,
          },
          { cta: true },
        ],
      },
      "how-it-works",
    ],
    faq: [
      {
        question: "Skal min båd forsikres?",
        answer:
          "Ansvarsforsikring er lovpligtig for speedbåde under 15 meter og for vandscootere. Mange havne kræver den også for andre både. Kasko er frivillig, men kan være et krav, hvis du har lånt til båden.",
      },
      {
        question: "Er jollen eller kajakken dækket af indboforsikringen?",
        answer:
          "Små både er nogle gange dækket af indboforsikringen. Det står i vilkårene for din indboforsikring.",
      },
      {
        question: "Sejler jeg til udlandet?",
        answer:
          "Fortæl, hvor du sejler, når du udfylder formularen. Dækningsområdet påvirker både pris og vilkår.",
      },
      {
        question: "Hvad koster en bådforsikring?",
        answer:
          "Prisen er forskellig fra båd til båd. Den afhænger af type, længde, værdi, alder, motor, plads, sejladsområde og selvrisiko. Du får en konkret pris i de tilbud, du modtager.",
      },
      {
        question: "Hvad dækker en bådforsikring?",
        answer:
          "Ansvar dækker skader, du laver på andre både, personer og ting. Kasko dækker skader på din egen båd, fx ved grundstødning, storm, brand og tyveri. Udstyr, sejl og motor kan kræve en særlig dækning.",
      },
      {
        question: "Er bådforsikring lovpligtig for speedbåde?",
        answer:
          "Ja, ansvarsforsikringen er lovpligtig for speedbåde under 15 meter. Det samme gælder vandscootere. Kasko er ikke lovpligtig.",
      },
      {
        question: "Hvordan finder jeg en billig bådforsikring?",
        answer:
          "Sammenlign tilbud med samme dækning, selvrisiko og sejladsområde, og oplys den rigtige værdi af båden og udstyret. Et tilbud kan være billigere, fordi det dækker mindre.",
      },
      WHO_CONTACTS_ME,
    ],
  },
  caravan: {
    insuranceType: "caravan",
    path: "/campingforsikring",
    metaTitle: "Campingforsikring: tilbud på campingvogn og autocamper",
    brandInTitle: false,
    metaDescription:
      "Hvad koster forsikring til campingvogn eller autocamper? Se, hvad der påvirker prisen, og få tilbud. Gratis og uforpligtende.",
    heading: "Få tilbud på campingforsikring til campingvogn, autocamper og teltvogn",
    intro:
      "En campingforsikring kan dække din campingvogn, autocamper eller teltvogn, fx ved brand, tyveri, storm og færdselsskader. Hvad du har brug for, afhænger af typen. En autocamper skal have lovpligtig ansvarsforsikring, mens kasko er frivillig for alle tre. Skriv nummerpladen, og få tilbud fra forsikringsselskaber og formidlere med én formular.",
    coverage: {
      title: "Hvad dækker en campingforsikring?",
      answer:
        "En campingforsikring dækker typisk skader på selve campingvognen, autocamperen eller teltvognen, fx ved uheld, storm, brand og tyveri. En autocamper skal også have en lovpligtig ansvarsforsikring. En campingvogn er dækket af ansvaret på bilens [bilforsikring](/bilforsikring), når den er koblet til. Dine ting i vognen kan kræve en ekstra dækning.",
      items: [
        {
          title: "Kasko",
          text: "Dækker skader på selve vognen eller autocamperen, fx ved brand, tyveri, storm og færdselsskader. Kasko er frivillig, men har du lånt til vognen, kan långiveren kræve den. Se efter i betingelserne, hvilke skader der er med.",
        },
        {
          title: "Ansvar",
          text: "En autocamper skal have en lovpligtig ansvarsforsikring. Den dækker skader, du laver på andre og deres ting. For en campingvogn er det bilens ansvarsforsikring, der dækker skader på andre, når vognen er koblet til.",
        },
        {
          title: "Indbo og fortelt",
          text: "Ejendele i vognen og fortelt kan kræve en særskilt eller udvidet dækning. Det afhænger af selskabet. Spørg også, hvad din [indboforsikring](/indboforsikring) dækker, når du har tingene med på ferie.",
        },
      ],
    },
    howItWorksTitle: "Sådan får du tilbud på campingforsikring",
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Vognens type, årgang og værdi",
        "Om den står fast på en campingplads",
        "Hvor den bliver opbevaret uden for sæsonen",
        "Hvilken dækning du vælger",
        "Hvor stor en selvrisiko du vælger",
      ],
    },
    article: [
      "coverage",
      {
        id: "typer",
        title: "Campingvogn, autocamper eller teltvogn – hvad gælder?",
        blocks: [
          {
            table: {
              title: "Forsikring af campingvogn, autocamper og teltvogn",
              columns: ["Campingvogn", "Autocamper", "Teltvogn"],
              rows: [
                {
                  label: "Lovpligtig ansvar",
                  cells: [
                    "Dækkes af bilens ansvarsforsikring, når den er koblet til",
                    "Ja, lovpligtig ansvarsforsikring",
                    "Dækkes typisk af bilens ansvarsforsikring under kørsel (tjek vilkår)",
                  ],
                },
                {
                  label: "Kasko",
                  cells: [
                    "Frivillig, dækker skader på selve vognen",
                    "Frivillig, dækker skader på selve autocamperen",
                    "Frivillig, afhænger af selskab og værdi",
                  ],
                },
                {
                  label: "Indbo og fortelt",
                  cells: [
                    "Kan kræve ekstra dækning, vilkår varierer",
                    "Kan kræve ekstra dækning, vilkår varierer",
                    "Kan kræve ekstra dækning, vilkår varierer",
                  ],
                },
                {
                  label: "Typisk behov",
                  cells: [
                    "Kasko til vognen, evt. indbo og fortelt",
                    "Lovpligtig ansvar og kasko, evt. indbo",
                    "Tjek, om bil- og indboforsikring rækker, eller tilkøb særskilt dækning",
                  ],
                },
              ],
            },
            note: "Dækning og vilkår varierer mellem forsikringsselskaberne.",
          },
          {
            subsections: [
              {
                title: "Campingvogn",
                text: "Bilens ansvarsforsikring dækker skader, som vognen laver på andre, når den er koblet til. Den dækker ikke selve campingvognen. Skader på vognen ved fx storm, brand, tyveri eller uheld kræver en kaskoforsikring. Når du beder om tilbud, skal du blandt andet oplyse vognens årgang og værdi.",
              },
              {
                title: "Autocamper",
                text: "En autocamper forsikres som et motorkøretøj. Ansvarsforsikringen skal være på plads, før den må køre på vejen. Kasko er frivillig, men uden kasko betaler du selv for skader på autocamperen, hvis du er skyld i uheldet.",
              },
              {
                title: "Teltvogn",
                text: "En teltvogn bliver trukket af bilen ligesom en campingvogn. Bilens ansvarsforsikring dækker typisk skader på andre under kørsel. Om teltvognen, teltet og udstyret selv er dækket, afhænger af din aftale. Tjek først, hvad din bil- og indboforsikring dækker. Rækker det ikke, kan du få tilbud på en særskilt dækning.",
              },
            ],
          },
        ],
      },
      {
        id: "lovpligtigt",
        title: "Er det lovpligtigt at forsikre en campingvogn?",
        blocks: [
          {
            text: "Nej, du skal ikke tegne en særskilt forsikring for en campingvogn. Når den er koblet til bilen, dækker bilens lovpligtige ansvarsforsikring skader, vognen laver på andre. En autocamper skal derimod have sin egen ansvarsforsikring. Kasko, som dækker skader på selve vognen eller autocamperen, er frivillig for begge.",
          },
          {
            text: "Spørg selskabet, hvad der gælder, når campingvognen ikke er koblet til bilen, fx hvis den står på en campingplads og laver skade på noget, der tilhører naboen. Har du lånt til vognen, så se også efter, om låneaftalen kræver kasko.",
          },
        ],
      },
      {
        id: "pris",
        title: "Hvad koster det at forsikre en campingvogn eller autocamper?",
        blocks: [
          {
            text: "Prisen afhænger af, hvad du skal forsikre, og hvordan du bruger det. Type, årgang og værdi betyder noget, og det gør det også, om vognen er fastligger eller kørende. Derudover påvirker dækningen og selvrisikoen prisen. Derfor får du først en konkret pris, når selskaberne kender din vogn.",
          },
          {
            text: "Leder du efter en billig forsikring til campingvognen, så sammenlign tilbud med samme dækning og samme selvrisiko. En lavere pris kan skyldes, at selvrisikoen er højere, eller at indbo og fortelt ikke er med. Du kan se på partnerlisten, [hvem der kan give dig tilbud](/partnere).",
          },
        ],
      },
      "price",
      {
        id: "fastligger",
        title: "Fastligger eller kørende campingvogn?",
        blocks: [
          {
            text: "En fastligger står på den samme plads hele året eller hele sæsonen. En kørende campingvogn er med på ferie og bliver flyttet flere gange om året. Brugen kan påvirke både prisen og vilkårene, så den skal oplyses, når du beder om tilbud.",
          },
          {
            subsections: [
              {
                title: "Vognen står fast",
                text: "Oplys, om det er en helårsplads eller en sæsonplads, og om vognen bliver stående om vinteren. Spørg, hvad der gælder for storm og indbrud, når der ikke er nogen på pladsen, og om forteltet er med. Spørg også, om vognen er dækket, når den bliver kørt til og fra pladsen.",
              },
              {
                title: "Vognen er med på tur",
                text: "Oplys, at vognen bliver brugt til kørsel. Spørg, om dækningen også gælder i udlandet, og hvor længe ad gangen. Den dækker vognen, ikke dig selv. Bliver du syg på turen, er det en [rejseforsikring](/rejseforsikring), der kan hjælpe. Spørg også, om vejhjælp er med til både bil og campingvogn.",
              },
              {
                title: "Hvis brugen ændrer sig",
                text: "Går vognen fra at være med på ferie til at stå fast på en plads, eller omvendt, skal selskabet have det at vide. Ellers kan det få betydning for dækningen.",
              },
            ],
          },
        ],
      },
      {
        id: "vinter",
        title: "Vinteropbevaring og stilstand",
        blocks: [
          {
            text: "Mange campingvogne og autocampere står stille om vinteren. Der kan være særlige vilkår for den periode, så se efter i betingelserne, før sæsonen slutter. Det kan du tjekke:",
          },
          {
            checklist: [
              "Om opbevaringsstedet har betydning, fx udendørs, i carport eller i en aflåst hal",
              "Om tyveri og storm er dækket hele vinteren, og om der er krav til låse",
              "Om forteltet er dækket, hvis det bliver stående uden for sæsonen",
              "Om selskabet tilbyder stilstandsdækning på en autocamper",
            ],
          },
          {
            text: "Afleverer du nummerpladerne på en autocamper for vinteren, kan forsikringen ophøre. Spørg derfor selskabet om stilstandsdækning, før du afmelder den, så du ved, om autocamperen stadig er dækket ved fx brand og tyveri.",
          },
          {
            text: "Har du også en båd, der skal ligge vinteren over, kan du læse om [bådforsikring](/baadforsikring). Står der en motorcykel ved siden af, er der en side om [MC-forsikring](/mc-forsikring).",
          },
        ],
      },
      "how-it-works",
    ],
    faq: [
      {
        question: "Er min campingvogn dækket af bilforsikringen?",
        answer:
          "Kun delvist. Bilens ansvarsforsikring dækker skader, som campingvognen laver på andre personer og deres ting, når den er koblet til bilen. Skader på selve campingvognen er ikke med. De kræver en kaskoforsikring til vognen. Dine ting i vognen kan være dækket af din indboforsikring, men det afhænger af selskabet.",
      },
      {
        question: "Skal en autocamper have ansvarsforsikring?",
        answer:
          "Ja. En autocamper er et motorkøretøj, og derfor er ansvarsforsikringen lovpligtig. Den dækker skader, du laver på andre personer og deres ting. Den dækker ikke skader på selve autocamperen. Det kræver kasko, som er frivillig. Har du lånt til autocamperen, eller leaser du den, kan aftalen dog kræve kasko.",
      },
      {
        question: "Er det lovpligtigt at forsikre en campingvogn?",
        answer:
          "Nej, ikke særskilt. Bilens lovpligtige ansvarsforsikring dækker skader på andre, når vognen er koblet til. Kasko til selve campingvognen er frivillig.",
      },
      {
        question: "Hvad koster det at forsikre en campingvogn?",
        answer:
          "Det kan vi ikke sætte ét tal på, fordi prisen er forskellig fra vogn til vogn. Den afhænger af type, årgang og værdi, om vognen står fast eller bliver flyttet, hvilken dækning du vælger, og hvor stor selvrisikoen er. Udfyld formularen, så kan forsikringsselskaber og formidlere give dig en konkret pris.",
      },
      {
        question: "Står vognen fast på en campingplads (fastligger) – hvad betyder det?",
        answer:
          "Det kan påvirke både pris og dækning, så fortæl det, når du beder om tilbud. Oplys også, om det er en helårsplads eller en sæsonplads.",
      },
      {
        question: "Er fortelt og indbo i vognen dækket?",
        answer:
          "Ikke altid. Hos nogle selskaber er det med, hos andre skal du vælge det til. Tjek også, hvad din indboforsikring dækker, når tingene er med på ferie.",
      },
      {
        question: "Hvad gælder, når vognen står stille om vinteren?",
        answer:
          "Det står i betingelserne. Tjek, om opbevaringsstedet har betydning, og om tyveri og storm er dækket hele vinteren. Har du en autocamper, kan du spørge om stilstandsdækning, før du afleverer nummerpladerne.",
      },
      {
        question: "Kan jeg få tilbud på forsikring til en teltvogn?",
        answer: "Ja. Vælg telt- eller foldevogn, når du udfylder formularen.",
      },
      {
        question: "Kan jeg få tilbud på autocamper?",
        answer: "Ja. Vælg autocamper, når du udfylder formularen.",
      },
    ],
  },
  pet: {
    insuranceType: "pet",
    path: "/dyreforsikring",
    metaTitle: "Dyreforsikring: tilbud til hund, kat og hest",
    brandInTitle: false,
    metaDescription:
      "Få tilbud på dyreforsikring til hund, kat eller hest. Se, hvad syge-, livs- og ansvarsforsikring dækker, og hvad der påvirker prisen. Gratis.",
    heading: "Få tilbud på dyreforsikring til hund, kat og hest",
    intro:
      "En dyreforsikring kan hjælpe med dyrlægeregningen, hvis dit dyr bliver sygt eller kommer til skade. Du kan også få tilbud på livsforsikring og ansvar. Fortæl os om dit dyr, og hvad du vil have dækket. Så får du tilbud på forsikring til dit dyr. Du bestemmer selv, om du vil sige ja.",
    coverage: {
      title: "Hvad dækker en dyreforsikring?",
      answer:
        "En dyreforsikring til hund, kat eller hest kan bestå af flere dele. Sygeforsikringen dækker dyrlægeregninger ved sygdom og skader. Livsforsikringen udbetaler et beløb, hvis dyret dør eller må aflives. Ansvarsforsikringen dækker skader, dyret laver på andre personer og deres ting, og den er lovpligtig for hunde.",
      items: [
        {
          title: "Sygdom og dyrlæge",
          text: "Dyrlægeregninger, hvis dyret bliver syg eller kommer til skade.",
        },
        {
          title: "Ansvar",
          text: "Lovpligtig for hunde. Dækker skader, dyret laver på andre personer og deres ting.",
        },
        {
          title: "Livsforsikring",
          text: "Et beløb, hvis dyret dør eller må aflives.",
        },
      ],
    },
    howItWorksTitle: "Sådan får du tilbud på din dyreforsikring",
    howItWorksNote: REQUEST_NOTE,
    priceFactors: {
      title: "Hvad koster en dyreforsikring?",
      answer:
        "Der er ikke én fast pris, for den afhænger af dyret og af dækningen. Selskaberne ser på art, race og alder, og nogle racer kan være dyrere at forsikre end andre. Prisen afhænger også af, hvilke dækninger du vælger, hvor stor selvrisikoen er, og hvor du bor.",
      items: [
        "Dyrets art, race og alder",
        "Hvilke dækninger du vælger",
        "Hvor stor en selvrisiko du vælger",
        "Hvor du bor",
      ],
    },
    article: [
      "coverage",
      {
        id: "hund-kat-hest",
        title: "Hundeforsikring, katteforsikring og hesteforsikring",
        blocks: [
          {
            text: "En dyreforsikring er en fælles betegnelse. Hvad du kan vælge, og hvad loven kræver, afhænger af, om du har hund, kat eller hest.",
          },
          {
            table: {
              title: "Forsikring til hund, kat og hest",
              columns: ["Hund", "Kat", "Hest"],
              rows: [
                {
                  label: "Ansvarsforsikring",
                  cells: [
                    "Lovpligtig for alle hunde",
                    "Ikke lovpligtig",
                    "Lovpligtig for skader, hesten laver, når den er løs",
                  ],
                },
                {
                  label: "Sygeforsikring (dyrlæge)",
                  cells: ["Frivillig", "Frivillig", "Frivillig"],
                },
                {
                  label: "Livsforsikring",
                  cells: ["Frivillig", "Frivillig", "Frivillig"],
                },
                {
                  label: "I formularen",
                  cells: ["Vælg hund, og skriv race", "Vælg kat, og skriv race", "Vælg hest, og skriv race"],
                },
              ],
            },
            note: "Dækning og vilkår varierer mellem selskaberne.",
          },
          {
            subsections: [
              {
                title: "Hundeforsikring",
                text: "Alle hunde skal have en ansvarsforsikring. Derudover kan du vælge en sygeforsikring, der dækker dyrlægeregninger, og en livsforsikring. Når du beder om tilbud, kan du vælge, om ansvarsforsikringen også skal med.",
              },
              {
                title: "Katteforsikring",
                text: "En katteforsikring er typisk en sygeforsikring, og du kan vælge livsforsikring til. Der er ikke krav om ansvarsforsikring til katte. Laver katten skade på andres ting, kan det nogle gange være dækket af ansvaret i din [indboforsikring](/indboforsikring).",
              },
              {
                title: "Hesteforsikring",
                text: "En hesteejer skal have en ansvarsforsikring, der dækker skader, hesten laver, når den er løs. Syge- og livsforsikring er frivillige. Oplys, hvad hesten bliver brugt til, når selskabet kontakter dig, for det kan have betydning for vilkårene.",
              },
            ],
          },
        ],
      },
      {
        id: "hundeansvar",
        title: "Skal min hund have ansvarsforsikring?",
        blocks: [
          {
            text: "Ja. Ansvarsforsikring er lovpligtig for alle hunde i Danmark. Den dækker skader, hunden laver på andre personer, dyr og ting. Den kan være med i din [indboforsikring](/indboforsikring), men det er ikke altid tilfældet, så tjek dine vilkår. For katte er der ikke krav om en ansvarsforsikring.",
          },
        ],
      },
      "price",
      {
        id: "hvornaar",
        title: "Hvornår skal jeg forsikre mit dyr?",
        blocks: [
          {
            text: "Sygdomme, som dyret allerede har, når forsikringen bliver tegnet, er typisk ikke dækket. Mange selskaber har også en aldersgrænse for, hvornår et dyr kan forsikres første gang. Derfor kan det have betydning, om du får tilbud, mens dyret er ungt og raskt, eller først når det er blevet sygt.",
          },
          {
            text: "Spørg også, om der er en periode i starten, hvor sygdom ikke er dækket, og om dækningen ændrer sig, når dyret bliver ældre.",
          },
        ],
      },
      {
        id: "ikke-daekket",
        title: "Hvad dækker sygeforsikringen typisk ikke?",
        blocks: [
          {
            text: "Sygeforsikringen dækker typisk ikke forebyggende undersøgelser og heller ikke sygdomme, som dyret havde, før forsikringen begyndte. Der kan også være særlige forbehold for bestemte racer. Vilkårene varierer, så læs undtagelserne i hvert tilbud.",
          },
          {
            checklist: [
              "Hvilke undersøgelser og behandlinger er ikke med?",
              "Er der forbehold for dyrets race?",
              "Hvor meget kan du højst få dækket på et år?",
              "Er medicin og efterbehandling med?",
            ],
          },
        ],
      },
      {
        id: "sammenlign",
        title: "Sådan sammenligner du tilbud på dyreforsikring",
        blocks: [
          {
            text: "Sammenlign tilbud med samme dækning og samme type selvrisiko. Selvrisikoen kan være et fast beløb, en del af regningen eller begge dele. Se derfor på, hvad du selv ville komme til at betale ved en dyrlægeregning, og ikke kun på årsprisen.",
          },
          {
            table: {
              title: "Skema til at sammenligne tilbud på dyreforsikring",
              rowHeader: "Tjekpunkt",
              columns: OFFER_COLUMNS,
              rows: offerRows([
                "Årspris inkl. gebyrer",
                "Dækning (syge, liv, ansvar)",
                "Årlig dækningssum",
                "Selvrisiko (fast / variabel)",
                "Aldersgrænser",
                "Forbehold for racen",
              ]),
            },
            note: OFFER_TABLE_NOTE,
          },
          { cta: true },
        ],
      },
      "how-it-works",
    ],
    faq: [
      {
        question: "Skal min hund have ansvarsforsikring?",
        answer:
          "Ja. Det er lovpligtigt for alle hunde i Danmark. Den kan være med i din indboforsikring, så tjek dine vilkår.",
      },
      {
        question: "Hvornår skal jeg forsikre mit dyr?",
        answer:
          "Sygdomme, dyret allerede har, når forsikringen bliver tegnet, er typisk ikke dækket. Mange selskaber har også en aldersgrænse for, hvornår et dyr kan forsikres første gang.",
      },
      {
        question: "Kan jeg forsikre en hest?",
        answer: "Ja. Vælg hest, når du udfylder formularen.",
      },
      {
        question: "Hvad dækker en dyreforsikring?",
        answer:
          "Det afhænger af, hvad du vælger. Sygeforsikringen dækker dyrlægeregninger, livsforsikringen udbetaler et beløb, hvis dyret dør, og ansvarsforsikringen dækker skader på andre.",
      },
      {
        question: "Hvad koster en dyreforsikring?",
        answer:
          "Prisen er forskellig fra dyr til dyr. Den afhænger af art, race, alder, dækning, selvrisiko og bopæl. Du får en konkret pris i de tilbud, du modtager.",
      },
      {
        question: "Hvad er forskellen på hundeforsikring og katteforsikring?",
        answer:
          "Den største forskel er ansvaret. En hund skal have en lovpligtig ansvarsforsikring, og det skal en kat ikke. Begge kan få syge- og livsforsikring.",
      },
      {
        question: "Hvad dækker sygeforsikringen ikke?",
        answer:
          "Typisk ikke forebyggende undersøgelser og sygdomme, dyret havde, før forsikringen begyndte. Læs undtagelserne i hvert tilbud, for vilkårene varierer.",
      },
      WHO_CONTACTS_ME,
    ],
  },
  life: {
    insuranceType: "life",
    path: "/livsforsikring",
    metaTitle: "Livsforsikring: få tilbud og se, hvad prisen afhænger af",
    brandInTitle: false,
    metaDescription:
      "Hvad koster en livsforsikring? Se, hvad der påvirker prisen, og få tilbud på livsforsikring, der sikrer din familie eller dit boliglån. Gratis.",
    heading: "Få tilbud på livsforsikring",
    intro:
      "En livsforsikring udbetaler et beløb til dine efterladte, hvis du dør. Det kan fx hjælpe familien med at betale boliglånet og de faste udgifter. Vælg beløbet, og hvad forsikringen skal sikre, og få tilbud. Vi spørger aldrig om dit helbred. Det gør selskabet selv, når det giver dig et tilbud.",
    coverage: {
      title: "Hvad dækker en livsforsikring?",
      answer:
        "En livsforsikring udbetaler et engangsbeløb til dine efterladte, hvis du dør. Beløbet kan fx svare til restgælden på boliglånet, så familien kan blive boende. Nogle livsforsikringer kan udvides med en udbetaling ved kritisk sygdom. Mange har allerede en livsforsikring gennem pensionen på arbejdet, og den kan du se på PensionsInfo.",
      items: [
        {
          title: "Udbetaling ved død",
          text: "Et engangsbeløb til dine efterladte, så de kan blive boende og klare økonomien.",
        },
        {
          title: "Boliglån",
          text: "Beløbet kan fx svare til restgælden på boliglånet, så familien kan blive boende.",
        },
        {
          title: "Kritisk sygdom",
          text: "Nogle livsforsikringer kan udvides med en udbetaling ved fx kræft eller hjertesygdom.",
        },
      ],
    },
    howItWorksTitle: "Sådan får du tilbud på livsforsikring",
    howItWorksNote: REQUEST_NOTE,
    priceFactors: {
      title: "Hvad koster en livsforsikring?",
      answer:
        "Der er ikke én fast pris. Den afhænger især af, hvor stort et beløb der skal udbetales, og hvor gammel du er. Dit arbejde kan også have betydning. Selskabet spørger selv om dit helbred, før du får den endelige pris. Vi spørger ikke om det og får ikke svaret at vide.",
      items: [
        "Hvor stort beløbet er",
        "Din alder",
        "Dit arbejde",
        "Dit helbred, som selskabet spørger dig om selv",
      ],
    },
    article: [
      "coverage",
      "price",
      {
        id: "beloeb",
        title: "Hvor stort et beløb skal jeg vælge?",
        blocks: [
          {
            text: "Det bestemmer du selv, og vi giver ikke råd om beløbet. Mange ser på restgælden på boliglånet, på familiens faste udgifter og på, hvad der allerede bliver udbetalt gennem pensionen. Er du i tvivl, kan du vælge \"Ved ikke\" i formularen og tale med selskabet om det.",
          },
          {
            checklist: [
              "Hvor meget skylder I på boligen og på andre lån?",
              "Hvilke faste udgifter skal familien kunne betale?",
              "Hvad bliver der udbetalt fra din pension, hvis du dør?",
              "Hvor længe skal familien kunne klare sig for beløbet?",
            ],
          },
          {
            text: "Har du lige købt bolig med lån, kan du se, hvilke andre forsikringer der hører til, i guiden om [forsikring ved boligkøb](/forsikring-ved-boligkoeb).",
          },
        ],
      },
      {
        id: "pension",
        title: "Har du allerede en livsforsikring gennem pensionen?",
        blocks: [
          {
            text: "Det har mange. En pensionsordning gennem arbejdet indeholder ofte en livsforsikring. Du kan se det i din pensionsordning eller på PensionsInfo, hvor dine ordninger er samlet. Tjek, hvor meget der bliver udbetalt, og hvem pengene går til, før du beder om tilbud på en ny. Er du blevet skilt, eller er I flyttet fra hinanden, kan du læse om [begunstigelse efter en skilsmisse](/guide/forsikring-ved-skilsmisse).",
          },
          {
            text: "Skifter du job, kan din pensionsordning ændre sig. Se derfor efter igen, når du får nyt arbejde, så du ved, om dækningen stadig er der.",
          },
        ],
      },
      {
        id: "liv-eller-ulykke",
        title: "Livsforsikring eller ulykkesforsikring?",
        blocks: [
          {
            text: "De to forsikringer dækker forskellige situationer. En livsforsikring er til dine efterladte, hvis du dør. En [ulykkesforsikring](/ulykkesforsikring) er først og fremmest til dig selv, hvis du får varigt mén efter en ulykke. Skal forsikringen i stedet betale for undersøgelse og behandling, hører det til i en [sundhedsforsikring](/sundhedsforsikring).",
          },
          {
            table: {
              title: "Livsforsikring og ulykkesforsikring",
              columns: ["Livsforsikring", "Ulykkesforsikring"],
              rows: [
                {
                  label: "Hvornår udbetales der",
                  cells: [
                    "Hvis du dør. Nogle kan udvides med kritisk sygdom",
                    "Hvis du får varigt mén efter en ulykke",
                  ],
                },
                {
                  label: "Hvem får pengene",
                  cells: ["Dine efterladte eller den, du har valgt", "Typisk dig selv"],
                },
                {
                  label: "Typisk formål",
                  cells: [
                    "At familien kan betale boliglån og faste udgifter",
                    "At give dig et beløb, når en ulykke har fået varige følger",
                  ],
                },
                { label: "Lovpligtig", cells: ["Nej", "Nej"] },
              ],
            },
            note: "Dækning og vilkår varierer mellem selskaberne.",
          },
        ],
      },
      {
        id: "sammenlign",
        title: "Sådan sammenligner du tilbud på livsforsikring",
        blocks: [
          {
            text: "Sammenlign tilbud med samme beløb og samme løbetid. Se også på, om prisen er fast eller stiger med alderen, og om beløbet bliver mindre over tid. Ellers kan to tilbud se ens ud det første år og være meget forskellige senere.",
          },
          {
            table: {
              title: "Skema til at sammenligne tilbud på livsforsikring",
              rowHeader: "Tjekpunkt",
              columns: ["Din nuværende livsforsikring", "Tilbud 1", "Tilbud 2"],
              rows: offerRows([
                "Årspris inkl. gebyrer",
                "Beløb ved død",
                "Løbetid og udløbsalder",
                "Fast eller stigende pris",
                "Kritisk sygdom",
                "Hvem der får pengene",
                "Undtagelser",
              ]),
            },
            note: OFFER_TABLE_NOTE,
          },
          { cta: true },
        ],
      },
      "how-it-works",
    ],
    faq: [
      {
        question: "Har jeg allerede en livsforsikring?",
        answer:
          "Mange pensionsordninger på arbejdet har en livsforsikring med. Det kan du se i din pensionsordning eller på PensionsInfo.",
      },
      {
        question: "Hvor stort et beløb skal jeg vælge?",
        answer:
          "Det bestemmer du selv. Nogle tager udgangspunkt i restgælden på boliglånet og familiens faste udgifter. Er du i tvivl, så vælg \"Ved ikke\", så hjælper selskabet dig.",
      },
      {
        question: "Hvorfor spørger I ikke om mit helbred?",
        answer:
          "Det er følsomme oplysninger, som vi ikke vil gemme. Selskabet spørger dig selv, når de giver dig et tilbud.",
      },
      {
        question: "Hvad koster en livsforsikring?",
        answer:
          "Prisen er forskellig fra person til person. Den afhænger af beløbet, din alder, dit arbejde og dit helbred, som selskabet selv spørger om. Du får en konkret pris i de tilbud, du modtager.",
      },
      {
        question: "Hvad dækker en livsforsikring?",
        answer:
          "Den udbetaler et engangsbeløb til dine efterladte, hvis du dør. Nogle livsforsikringer kan udvides med en udbetaling ved kritisk sygdom.",
      },
      {
        question: "Hvad er forskellen på livsforsikring og ulykkesforsikring?",
        answer:
          "En livsforsikring udbetaler til dine efterladte, hvis du dør. En ulykkesforsikring udbetaler typisk til dig selv, hvis du får varigt mén efter en ulykke.",
      },
      {
        question: "Er livsforsikring lovpligtig?",
        answer:
          "Nej. Den er frivillig. Den kan være en fast del af din pensionsordning på arbejdet.",
      },
      WHO_CONTACTS_ME,
    ],
  },
  change_of_ownership: {
    insuranceType: "change_of_ownership",
    path: "/ejerskifteforsikring",
    metaTitle: "Ejerskifteforsikring: tilbud til køber og sælger",
    brandInTitle: false,
    metaDescription:
      "Hvilken ejerskifteforsikring skal du vælge? Se forskellen på 5 og 10 år, standard og udvidet, og få tilbud. Gratis og uforpligtende.",
    heading: "Få tilbud på ejerskifteforsikring",
    intro:
      "En ejerskifteforsikring dækker skjulte fejl og skader på boligen, som ikke står i tilstandsrapporten eller elinstallationsrapporten. Køber tegner den før overtagelsen, og sælger betaler halvdelen af den forsikring, sælger har tilbudt. Fortæl os om boligen, og få tilbud fra forsikringsselskaber og formidlere med én formular, uanset om du køber eller sælger.",
    coverage: {
      title: "Hvad dækker en ejerskifteforsikring – og hvad dækker den ikke?",
      answer:
        "Forsikringen dækker skjulte fejl og skader, som var der ved overtagelsen, fx en skjult vandskade eller fejl i taget. Den dækker ikke forhold, som allerede står i tilstandsrapporten eller elinstallationsrapporten. Skader, der først opstår efter overtagelsen, hører til i husforsikringen. Selskaberne kan også have egne undtagelser, så læs betingelserne.",
      items: [
        {
          title: "Skjulte fejl",
          text: "Fejl og skader, som ikke står i tilstandsrapporten og elinstallationsrapporten, fx skjulte vandskader eller fejl i taget.",
        },
        {
          title: "Sælger slipper for ansvaret",
          text: "Tilbyder sælger en ejerskifteforsikring og betaler halvdelen, er sælger som udgangspunkt fri for ansvaret for skjulte fejl.",
        },
        {
          title: "Udvidet dækning",
          text: "Dækningen kan udvides, fx til stikledninger. Det koster mere, men dækker flere typer skader.",
        },
        {
          title: "Det dækker den ikke",
          text: "Forhold, der allerede fremgår af tilstandsrapporten eller elinstallationsrapporten, og fejl, du kendte til ved overtagelsen. Selskabet kan også have taget forbehold i policen.",
        },
      ],
    },
    priceFactors: {
      title: "Hvad koster en ejerskifteforsikring?",
      answer:
        "En ejerskifteforsikring er en engangspræmie. Du betaler altså én gang for hele perioden og ikke hvert år. Der findes ikke én fast pris, for selskaberne regner på den enkelte bolig. Det her påvirker prisen:",
      items: [
        "Boligens pris, størrelse og byggeår",
        "Hvad tilstandsrapporten viser",
        "Hvor lang dækningsperioden er",
        "Om du vælger udvidet dækning",
        "Hvor stor selvrisikoen er",
      ],
      note:
        "Er du køber, så sammenlign prisen efter sælgers halvdel, altså det beløb, du selv skal betale. Sælgers andel er halvdelen af prisen på den forsikring, sælger har tilbudt. Vælger du en dyrere forsikring, betaler du selv forskellen.",
    },
    article: [
      {
        id: "hvad-er",
        title: "Hvad er en ejerskifteforsikring?",
        blocks: [
          {
            text: "En ejerskifteforsikring er en forsikring, som køber kan tegne, når en bolig skifter ejer. Den dækker skjulte fejl og skader på boligen, som ikke står i tilstandsrapporten og elinstallationsrapporten. Forsikringen betales én gang og gælder typisk i 5 eller 10 år fra overtagelsen.",
          },
          {
            text: "Forsikringen hænger sammen med de to rapporter. De beskriver boligens synlige tilstand og elinstallationer, så køber kender forholdene på forhånd. Ejerskifteforsikringen er til de fejl, som rapporterne ikke fangede. Det gælder også, når du køber sommerhus, hvor du desuden skal tage stilling til en [sommerhusforsikring](/fritidshusforsikring).",
          },
        ],
      },
      "coverage",
      {
        id: "koeber-eller-saelger",
        title: "Køber eller sælger? Hvem gør hvad",
        blocks: [
          {
            subsections: [
              {
                title: "Hvis du er køber",
                text: "Du tegner forsikringen, og den skal være på plads før overtagelsen. Du må gerne vælge et andet selskab end det, sælger har tilbudt. Sælger betaler stadig halvdelen af prisen på den forsikring, der blev tilbudt. Få overblik over de andre forsikringer, du skal tage stilling til, i guiden om [forsikring ved boligkøb](/forsikring-ved-boligkoeb).",
              },
              {
                title: "Hvis du er sælger",
                text: "Du får lavet en tilstandsrapport og en elinstallationsrapport, indhenter et tilbud på en ejerskifteforsikring og tilbyder at betale halvdelen. Så er du som udgangspunkt fri for ansvaret for skjulte fejl. Du skal stadig fortælle køber om de fejl, du kender til. Ellers kan du have et ansvar alligevel. Læs også om [refusion af din egen ejerskifteforsikring, når du sælger](/guide/forsikring-ved-boligsalg).",
              },
            ],
          },
          {
            table: {
              title: "Køber og sælger ved ejerskifteforsikring",
              columns: ["Køber", "Sælger"],
              rows: [
                { label: "Rolle", cells: ["Tegner ejerskifteforsikringen", "Tilbyder ejerskifteforsikringen"] },
                { label: "Betaling", cells: ["Betaler sin andel", "Betaler halvdelen af den tilbudte forsikring"] },
                { label: "Valg af selskab", cells: ["Må vælge et andet selskab end det tilbudte", "–"] },
                { label: "Hvornår", cells: ["Før overtagelsen", "Ved salget"] },
              ],
            },
          },
        ],
      },
      {
        id: "5-eller-10-aar",
        title: "Ejerskifteforsikring 5 eller 10 år?",
        blocks: [
          {
            text: "Løbetid og dækning er to forskellige valg. Løbetiden er, hvor længe forsikringen gælder fra overtagelsen, typisk 5 eller 10 år. Dækningen er, hvad den omfatter: standard eller udvidet. En 10-årig forsikring giver længere tid til at opdage en skjult fejl, men dækker ikke nødvendigvis flere slags fejl.",
          },
          {
            table: {
              title: "5-årig, 10-årig og udvidet ejerskifteforsikring",
              columns: ["5-årig", "10-årig", "Udvidet dækning"],
              rows: [
                { label: "Løbetid fra overtagelsen", cells: ["5 år", "10 år", "Afhænger af valgt løbetid"] },
                { label: "Skjulte fejl uden for rapporterne", cells: ["Ja", "Ja", "Ja"] },
                {
                  label: "Stikledninger og ekstra forhold",
                  cells: [
                    "Afhænger af selskabets vilkår",
                    "Afhænger af selskabets vilkår",
                    "Ofte med eller som tilvalg",
                  ],
                },
                {
                  label: "Prisniveau",
                  cells: ["Lavere end 10-årig", "Højere end 5-årig", "Koster mere end standard"],
                },
              ],
            },
            note: "Dækning og undtagelser varierer mellem selskaberne. Tjek altid betingelserne i hvert tilbud.",
          },
          {
            text: "Tænk over, hvor længe du regner med at blive boende, og hvor lang tid der kan gå, før en skjult fejl viser sig. Vælger du 5 år, kan du spørge, om forsikringen kan forlænges, og hvad det i så fald koster. Hos nogle selskaber følger den udvidede dækning med en bestemt løbetid, så se efter, hvad hvert tilbud indeholder.",
          },
        ],
      },
      {
        id: "standard-eller-udvidet",
        title: "Standard eller udvidet dækning?",
        blocks: [
          {
            text: "Standarddækningen gælder skjulte fejl og skader på selve boligen. Forhold uden for husets mure er som regel ikke med. En udvidet dækning kan typisk tilføje flere forhold, fx stikledninger, som er de rør, der ligger i jorden mellem huset og det offentlige net. Den koster mere end standard.",
          },
          {
            text: "Der er ikke én fast definition af udvidet dækning, og vilkårene varierer mellem selskaberne. To tilbud med samme navn kan altså dække forskelligt. Det kan du spørge om:",
          },
          {
            checklist: [
              "Hvilke forhold er med i den udvidede dækning, som ikke er med i standard?",
              "Er stikledninger med, eller skal de vælges til?",
              "Er der et loft over, hvad selskabet betaler for de ekstra forhold?",
              "Er selvrisikoen den samme som i standarddækningen?",
            ],
          },
        ],
      },
      "price",
      {
        id: "hvilken",
        title: "Hvilken ejerskifteforsikring skal jeg vælge?",
        blocks: [
          {
            text: "Det afhænger af boligen, og af hvor længe du vil være dækket. Tag først stilling til løbetiden, altså 5 eller 10 år, og til dækningen, altså standard eller udvidet. Sammenlign derefter selvrisiko, undtagelser og din pris efter sælgers halvdel. Tilbud kan bedst sammenlignes, når løbetid og dækning er ens.",
          },
          {
            checklist: [
              "Løbetid: Gælder forsikringen i 5 eller 10 år fra overtagelsen?",
              "Dækning og tillæg: Er det standard eller udvidet, og er fx stikledninger med?",
              "Selvrisiko: Hvor meget betaler du selv pr. skade, og er der et samlet loft?",
              "Undtagelser: Har selskabet taget forbehold for bestemte dele af boligen?",
              "Din pris: Hvad skal du selv betale, når sælgers halvdel er trukket fra?",
            ],
          },
          {
            text: "Vi kårer ikke et bestemt selskab, og valget er dit. Du kan se på partnerlisten, [hvem der kan give dig tilbud](/partnere).",
          },
        ],
      },
      {
        id: "husforsikring",
        title: "Husforsikring og ejerskifteforsikring – hvad er forskellen?",
        blocks: [
          {
            text: "En [husforsikring](/husforsikring) dækker det, der sker med bygningen, mens du ejer den. En ejerskifteforsikring dækker skjulte fejl, der var der, da du overtog den. Den ene erstatter ikke den anden.",
          },
          {
            table: {
              title: "Husforsikring og ejerskifteforsikring",
              columns: ["Husforsikring", "Ejerskifteforsikring"],
              rows: [
                {
                  label: "Hvad dækkes",
                  cells: [
                    "Skader på bygningen efter overtagelse, fx brand, storm og skybrud",
                    "Skjulte fejl og skader fra før overtagelsen, som ikke står i rapporterne",
                  ],
                },
                { label: "Betaling", cells: ["Løbende præmie", "Engangspræmie"] },
                { label: "Varighed", cells: ["Løbende aftale", "5 eller 10 år fra overtagelsen"] },
                { label: "Hvem tegner", cells: ["Boligejeren", "Køber ved boligkøb"] },
              ],
            },
          },
          {
            text: "Begge dele skal du tage stilling til, før du får nøglerne. Se rækkefølgen i guiden om [forsikring, når du køber bolig](/forsikring-ved-boligkoeb).",
          },
        ],
      },
      {
        id: "saadan-faar-du-tilbud",
        title: "Sådan får du tilbud på ejerskifteforsikring",
        blocks: [
          {
            steps: [
              {
                title: "Vælg køber eller sælger",
                text: "Vi spørger, hvilken side af handlen du er på. Du kan få tilbud i begge roller.",
              },
              {
                title: "Fortæl om boligen",
                text: "Skriv adressen, og svar på få spørgsmål, fx om salgspris, byggeår og boligareal.",
              },
              {
                title: "Selskaberne kontakter dig",
                text: "Du får tilbud fra forsikringsselskaber og formidlere og siger selv ja eller nej.",
              },
            ],
          },
          {
            text: "Du kan indhente tilbud, også før tilstandsrapporten og elinstallationsrapporten er helt klar. Den endelige pris kan afhænge af, hvad rapporterne viser.",
          },
        ],
      },
    ],
    faq: [
      {
        question: "Hvilken ejerskifteforsikring skal jeg vælge?",
        answer:
          "Det afhænger af boligen og af, hvor længe du vil være dækket. Sammenlign fem ting i hvert tilbud: løbetiden på 5 eller 10 år, om dækningen er standard eller udvidet, selvrisikoen, undtagelserne og din pris, når sælgers halvdel er trukket fra. Sørg for, at løbetid og dækning er ens, når du sammenligner priserne.",
      },
      {
        question: "Ejerskifteforsikring 5 eller 10 år – hvad er forskellen?",
        answer:
          "Forskellen er, hvor længe du er dækket fra overtagelsen. En 10-årig forsikring koster mere end en 5-årig, men giver længere tid til at opdage skjulte fejl. Løbetiden siger ikke noget om, hvilke fejl der er dækket. Det afhænger af, om du vælger standard eller udvidet dækning, og af selskabets betingelser.",
      },
      {
        question: "Skal sælger betale halvdelen af ejerskifteforsikringen?",
        answer:
          "Ja, hvis sælger vil være fri for ansvaret for skjulte fejl. Så skal sælger tilbyde en ejerskifteforsikring og betale halvdelen af prisen på den. Vælger køber et andet selskab, betaler sælger stadig halvdelen af prisen på den forsikring, der blev tilbudt. Er købers valg dyrere, betaler køber selv forskellen.",
      },
      {
        question: "Skal jeg tage den ejerskifteforsikring, sælger tilbyder?",
        answer:
          "Nej. Du må vælge et andet selskab, og sælger betaler stadig halvdelen af prisen på den forsikring, sælger tilbød. Du kan også helt lade være med at tegne en, men så står du som udgangspunkt selv med udgiften til skjulte fejl.",
      },
      {
        question: "Hvad er forskellen på standard og udvidet dækning?",
        answer:
          "Standard dækker skjulte fejl og skader på selve boligen. Udvidet dækning kan tilføje flere forhold, fx stikledninger, og koster mere. Hvad der er med, varierer mellem selskaberne.",
      },
      {
        question: "Hvornår skal ejerskifteforsikringen være på plads?",
        answer: "Før overtagelsen, altså inden du får nøglerne til boligen.",
      },
      {
        question: "Hvad er forskellen på husforsikring og ejerskifteforsikring?",
        answer:
          "Husforsikringen dækker skader, der sker, mens du ejer huset, fx brand, storm og skybrud. Ejerskifteforsikringen dækker skjulte fejl fra før overtagelsen, som ikke står i rapporterne. Husforsikringen betaler du løbende, ejerskifteforsikringen kun én gang.",
      },
      {
        question: "Er ejerskifteforsikring noget værd?",
        answer:
          "Det afhænger af boligen, prisen og hvor stor en risiko du selv vil tage. Forsikringen har kun betydning, hvis der viser sig en skjult fejl, som er dækket. Uden den står du som udgangspunkt selv med udgiften, når sælger er fri for ansvaret. Læs selvrisiko og undtagelser, før du beslutter dig.",
      },
      {
        question: "Kan jeg få tilbud, før tilstandsrapporten er klar?",
        answer:
          "Ja. Du kan godt få tilbud, før tilstandsrapporten og elinstallationsrapporten er lavet. Den endelige pris kan afhænge af, hvad de viser.",
      },
    ],
  },
} as const satisfies Record<InsuranceType, LandingPageContent>;

/**
 * Search pages about a home or car type without its own insurance type
 * (texts approved by the owner, 2026-12-28). They open the form on the type
 * they belong to, and only cover what the page for that type does not.
 */
export const APARTMENT_PAGE: LandingPageContent = {
  insuranceType: "home_contents",
  path: "/lejlighedsforsikring",
  label: "Lejlighedsforsikring",
  shortLabel: "Lejlighed",
  metaTitle: "Lejlighedsforsikring: få tilbud",
  metaDescription:
    "Få tilbud på forsikring til din lejlighed, uanset om du ejer, lejer eller bor i andel. Skriv adressen, og udfyld én formular. Gratis.",
  heading: "Få tilbud på forsikring til din lejlighed",
  intro:
    "I en lejlighed er det som regel indboforsikringen, du selv skal have styr på. Skriv din adresse, og svar på få spørgsmål, så giver forsikringsselskaber og formidlere dig et tilbud.",
  coverage: {
    title: "Hvilken forsikring skal man have i en lejlighed?",
    answer:
      "Der findes ikke én bestemt lejlighedsforsikring. Bor du i lejlighed, dækker en [indboforsikring](/indboforsikring) dine ting og typisk også dit ansvar over for andre. Selve bygningen er som regel forsikret af ejerforeningen, andelsforeningen eller udlejeren. Køber du en ejerlejlighed, kan en [ejerskifteforsikring](/ejerskifteforsikring) dække skjulte fejl, som ikke står i tilstandsrapporten.",
    items: [
      {
        title: "Ejerlejlighed",
        text: "Bygningen er som regel forsikret gennem ejerforeningen. Spørg foreningen, om forsikringen også dækker fx dit køkken og bad, hvis du selv har skiftet dem.",
      },
      {
        title: "Andelsbolig",
        text: "Andelsforeningen forsikrer som regel bygningen. Dine ting og dit ansvar dækkes af din egen indboforsikring.",
      },
      {
        title: "Lejebolig",
        text: "Udlejers forsikring dækker bygningen. Den dækker ikke dine møbler, din elektronik eller dit tøj.",
      },
    ],
  },
  readMore:
    "Har du lige købt lejlighed? Læs om [forsikring ved boligkøb](/forsikring-ved-boligkoeb). Skal du sælge den, kan du læse om [forsikring ved boligsalg](/guide/forsikring-ved-boligsalg). Skal du flytte til en leje- eller ejerlejlighed, kan du se, hvad der sker med indboforsikringen, i guiden om [flytning og forsikring](/forsikring-ved-sammenflytning). Er det din første bolig, kan du læse om [forsikring til unge og studerende](/guide/forsikring-til-unge).",
  details: {
    table: {
      title: "Hvem forsikrer hvad i en lejlighed?",
      rowHeader: "Hvad",
      columns: ["Ejerlejlighed", "Andelsbolig", "Lejebolig"],
      rows: [
        {
          label: "Bygningen",
          cells: [
            "Som regel ejerforeningens forsikring",
            "Som regel andelsforeningens forsikring",
            "Udlejerens forsikring",
          ],
        },
        {
          label: "Dine ting",
          cells: ["Din egen indboforsikring", "Din egen indboforsikring", "Din egen indboforsikring"],
        },
        {
          label: "Dit ansvar over for andre",
          cells: [
            "Typisk din egen indboforsikring",
            "Typisk din egen indboforsikring",
            "Typisk din egen indboforsikring",
          ],
        },
        {
          label: "Køkken, bad og gulve, du selv har skiftet",
          cells: [
            "Afhænger af foreningens vedtægter og forsikring",
            "Afhænger af foreningens vedtægter og forsikring",
            "Spørg din udlejer",
          ],
        },
        {
          label: "Glas og sanitet",
          cells: [
            "Afhænger af foreningens vedtægter og forsikring",
            "Afhænger af foreningens vedtægter og forsikring",
            "Spørg din udlejer",
          ],
        },
      ],
    },
    sections: [
      {
        title: "Glas og sanitet",
        text: "Glas og sanitet er fx ruder, håndvask og toilet. Det er ikke sikkert, at foreningens forsikring dækker dem. Du kan ofte vælge glas og sanitet til på din [indboforsikring](/indboforsikring).",
      },
    ],
  },
  priceFactors: {
    title: "Det påvirker prisen",
    items: [
      "Hvor meget dit indbo er værd (forsikringssummen)",
      "Lejlighedens størrelse",
      "Hvor du bor",
      "Hvor mange I er i husstanden",
      "Hvor stor en selvrisiko du vælger",
    ],
  },
  faq: [
    {
      question: "Er lejligheden dækket af ejerforeningens forsikring?",
      answer:
        "Bygningen er det som regel. Dine egne ting er det ikke. Hvad der gælder for fx køkken, bad og gulve, står i foreningens vedtægter og forsikring.",
    },
    {
      question: "Skal jeg have ejerskifteforsikring, når jeg køber lejlighed?",
      answer:
        "Det er frivilligt. Den kan også tegnes for en ejerlejlighed. Der er oftest brug for to tilstandsrapporter, én for lejligheden og én for hele ejendommen.",
    },
    {
      question: "Skal jeg have husforsikring til en lejlighed?",
      answer:
        "Som regel ikke, fordi bygningen er forsikret gennem foreningen eller udlejeren.",
    },
    {
      question: "Hvad sker der, hvis der kommer vand fra naboen?",
      answer:
        "Skader på dine ting hører normalt til i din egen indboforsikring, og skader på bygningen i foreningens eller udlejerens forsikring. Det står i betingelserne.",
    },
    {
      question: "Dækker min forsikring glas og sanitet i lejligheden?",
      answer:
        "Det afhænger af din aftale. Foreningens forsikring dækker ikke altid glas og sanitet, men du kan ofte vælge det til på din indboforsikring. Se efter i betingelserne, eller spørg selskabet.",
    },
  ],
};

export const ELECTRIC_CAR_PAGE: LandingPageContent = {
  insuranceType: "car",
  path: "/elbilforsikring",
  label: "Elbilforsikring",
  shortLabel: "Elbil",
  metaTitle: "Elbilforsikring: tilbud til din elbil",
  metaDescription:
    "Få tilbud på forsikring til din elbil. Skriv nummerpladen, så finder vi bilen. Se, hvad du kan spørge til om batteri og ladekabel. Gratis.",
  heading: "Få tilbud på forsikring til din elbil",
  intro:
    "Skriv din nummerplade, så henter vi bilens oplysninger i Motorregistret. Svar på få spørgsmål, så giver forsikringsselskaber og formidlere dig et tilbud.",
  plateCheck: true,
  coverage: {
    title: "Hvad dækker en elbilforsikring?",
    answer:
      "En elbilforsikring er en [bilforsikring](/bilforsikring) til en elbil. Den lovpligtige ansvarsforsikring dækker skader, du laver på andre. Kaskoforsikringen er frivillig og dækker skader på din egen bil og tyveri. Mange selskaber har også dækning af batteri, ladekabel og ladestander derhjemme, men det varierer, så spørg til det, når du får tilbuddene.",
    items: [
      {
        title: "Batteriet",
        text: "Batteriet er en af de dyreste dele i bilen. Spørg, hvilke skader på batteriet kaskoforsikringen dækker. At batteriet gradvist mister kapacitet, er ikke en forsikringsskade, men det kan høre under producentens batterigaranti.",
      },
      {
        title: "Ladekabel",
        text: "Kablet kan være dækket af bilforsikringen eller indboforsikringen. Det afhænger af selskabet.",
      },
      {
        title: "Ladestander derhjemme",
        text: "Den kan høre til i bilforsikringen eller i husforsikringen, blandt andet efter hvordan den er monteret.",
      },
    ],
  },
  readMore:
    "Har du lige købt elbilen? Læs om [forsikring ved køb og salg af bil](/forsikring-til-ny-bil). Er du i tvivl om niveauet, kan du se [forskellen på ansvar, delkasko og kasko](/guide/ansvar-delkasko-kasko). Du kan også få tilbud på en [husforsikring](/husforsikring) i samme formular.",
  details: {
    table: {
      title: "Det skal du spørge om, når du sammenligner elbilforsikringer",
      rowHeader: "Emne",
      columns: ["Spørgsmål til selskabet"],
      rows: [
        { label: "Batteri", cells: ["Hvilke skader på batteriet dækker kaskoforsikringen?"] },
        {
          label: "Ladekabel",
          cells: ["Er kablet dækket ved skade og tyveri, og hører det til bil- eller indboforsikringen?"],
        },
        {
          label: "Ladestander derhjemme",
          cells: ["Er ladestanderen dækket af bilforsikringen, eller hører den til i husforsikringen?"],
        },
        {
          label: "Vejhjælp ved tomt batteri",
          cells: ["Er vejhjælp med, og dækker den opladning på stedet eller transport til nærmeste ladestander?"],
        },
        {
          label: "Selvrisiko",
          cells: ["Hvor stor er selvrisikoen, og er den den samme for batteri og ladeudstyr?"],
        },
        {
          label: "Kasko ved leasing",
          cells: ["Opfylder kaskoforsikringen de krav, der står i leasingaftalen?"],
        },
      ],
    },
    sections: [
      {
        title: "Vejhjælp ved tomt batteri",
        text: "Hvis en elbil løber tør for strøm, kan vejhjælp være relevant. Spørg, om vejhjælpen er med i tilbuddet, og om den dækker opladning på stedet eller transport til nærmeste ladestander. Indholdet varierer fra selskab til selskab, så sammenlign vilkårene, før du vælger.",
      },
    ],
  },
  priceFactors: {
    title: "Det påvirker prisen",
    items: [
      "Bilens mærke, model, alder og værdi",
      "Hvor langt du kører om året",
      "Alderen på den, der kører mest i bilen",
      "Antal år uden skader",
      "Hvor du bor",
      "Hvor stor en selvrisiko du vælger",
    ],
  },
  faq: [
    {
      question: "Er forsikring til en elbil dyrere end til en benzinbil?",
      answer:
        "Det kan den være. Ifølge FDM skyldes det blandt andet, at reparationer og reservedele kan være dyrere. Prisen afhænger af bilen og af dig.",
    },
    {
      question: "Skal en elbil have en særlig forsikring?",
      answer:
        "Nej. Ansvarsforsikringen er lovpligtig for alle biler. Dækning af batteri og ladeudstyr er noget, selskaberne har med på forskellig måde.",
    },
    {
      question: "Er ladekablet dækket, hvis det bliver stjålet?",
      answer:
        "Ikke altid. Det afhænger af betingelserne, og om kablet hører til bil- eller indboforsikringen.",
    },
    {
      question: "Dækker vejhjælp, hvis elbilen løber tør for strøm?",
      answer:
        "Det kan den gøre, men det afhænger af selskabet. Spørg, om vejhjælp er med i tilbuddet, og om den dækker opladning på stedet eller transport til nærmeste ladestander.",
    },
    {
      question: "Kan jeg få tilbud, før bilen har fået nummerplader?",
      answer: "Ja. Skriv mærke, model og årgang i stedet.",
    },
  ],
};

/** Every landing page, for the sitemap, /llms.txt and the tests. */
export const LANDING_PAGE_LIST: readonly LandingPageContent[] = [
  ...INSURANCE_TYPES.map((type) => LANDING_PAGES[type]),
  APARTMENT_PAGE,
  ELECTRIC_CAR_PAGE,
];

/**
 * The pages in the header menu. The electric car page is only in the
 * footer and linked from the car pages, so this menu holds one car page.
 */
export const LANDING_PAGE_MENU: readonly LandingPageContent[] = [
  ...INSURANCE_TYPES.map((type) => LANDING_PAGES[type]),
  APARTMENT_PAGE,
];

/** The pages in the footer: the menu, with the electric car page next to the car page. */
export const LANDING_PAGE_FOOTER: readonly LandingPageContent[] = LANDING_PAGE_MENU.flatMap((page) =>
  page === LANDING_PAGES.car ? [page, ELECTRIC_CAR_PAGE] : [page],
);

/** Every page on the overview at /guide: vehicles, the home, then people and pets. */
export const LANDING_PAGE_GROUPS: readonly (readonly LandingPageContent[])[] = [
  [
    LANDING_PAGES.car,
    ELECTRIC_CAR_PAGE,
    LANDING_PAGES.motorcycle_atv_moped,
    LANDING_PAGES.boat,
    LANDING_PAGES.caravan,
  ],
  [
    LANDING_PAGES.home_contents,
    LANDING_PAGES.house,
    APARTMENT_PAGE,
    LANDING_PAGES.holiday_home,
    LANDING_PAGES.change_of_ownership,
  ],
  [
    LANDING_PAGES.accident_health,
    LANDING_PAGES.health,
    LANDING_PAGES.life,
    LANDING_PAGES.travel,
    LANDING_PAGES.pet,
  ],
];

/** The form with the page's insurance type preselected. */
export function landingPageQuoteHref(page: LandingPageContent): string {
  return `/tilbud?forsikring=${INSURANCE_TYPE_INFO[page.insuranceType].slug}`;
}

export function findLandingPage(path: string): LandingPageContent | undefined {
  return LANDING_PAGE_LIST.find((page) => page.path === path);
}

export function landingPageLabel(page: LandingPageContent): string {
  return page.label ?? INSURANCE_TYPE_INFO[page.insuranceType].label;
}

export function landingPageShortLabel(page: LandingPageContent): string {
  return page.shortLabel ?? INSURANCE_TYPE_INFO[page.insuranceType].shortLabel;
}

/** Pages with the plate check on top: no announcement bar, own floating button. */
export function hasPlateCheck(path: string): boolean {
  return findLandingPage(path)?.plateCheck === true;
}
