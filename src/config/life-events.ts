import type { FaqItem } from "@/components/marketing/faq-list";
import type { ArticleSection, Source } from "@/config/article";
import { FREE_FAQ } from "@/config/faq";
import type { InsuranceType } from "@/config/forms/insurance-types";

/**
 * Pages for the life events that make people look for new insurance
 * (trigger map, 2026-12-08: the three with clear search intent and enough
 * to say; the rest are sections on the hub page /guide/hvornaar-skifte-forsikring).
 *
 * Rules for the copy (CLAUDE.md rule 7): general information about what
 * the moment means for one's insurances, never which insurance or insurer
 * to choose, no prices, no rankings. Every fact has a source in `sources`;
 * soften anything the source does not say ("typisk", "som regel"). The
 * images are AI-generated photos (Nano Banana Pro, 2026-12-08) of made-up
 * people: never present them as customers or put a quote next to them.
 */
export type LifeEventContent = {
  path: string;
  metaTitle: string;
  /** false: the title stands alone, when " | Bliv Godt Forsikret" would make it over 60 characters. */
  brandInTitle?: boolean;
  /** Last part of the breadcrumb. */
  breadcrumb: string;
  metaDescription: string;
  heading: string;
  intro: string;
  /** Preselected in the form by every button on the page. */
  types: InsuranceType[];
  ctaLabel: string;
  image: { src: string; alt: string };
  /** Shown in the byline. Change it when the content changes. */
  updated: string;
  sections: readonly ArticleSection[];
  faq: readonly FaqItem[];
  sources: readonly Source[];
  ctaBand: { title: string; text: string };
};

export const SOURCES = {
  boliusBuying: {
    label: "Bolius: Hvorfor tegne en forsikring, når du køber bolig?",
    href: "https://www.bolius.dk/forsikring-naar-du-koeber-bolig-17659",
  },
  boliusFire: {
    label: "Bolius: Brandforsikring af boligen",
    href: "https://www.bolius.dk/brandforsikring-af-boligen-18406",
  },
  fdmCancel: {
    label: "FDM: Sådan opsiger du din forsikring",
    href: "https://fdm.dk/forsikringer/opsig-forsikring",
  },
  fdmContents: {
    label: "FDM: Indboforsikring",
    href: "https://fdm.dk/forsikringer/indboforsikring",
  },
  borgerCar: {
    label: "borger.dk: Bilforsikringer",
    href: "https://www.borger.dk/transport-trafik-rejser/biler-og-koerekort/biler/bilforsikringer",
  },
  fdmEvPrices: {
    label: "FDM: Så meget er bilforsikring steget siden 2023 (november 2025)",
    href: "https://fdm.dk/nyheder/bilist/2025-11-saa-meget-er-bilforsikring-steget-siden-2023-benzinbiler-stiger-mere-end",
  },
  dstNewCars: {
    label: "Danmarks Statistik: Nye personbiler i 2025",
    href: "https://www.dst.dk/nyt/51749",
  },
  kfstInvestigation: {
    label: "Konkurrence- og Forbrugerstyrelsen: Beslutning om markedsefterforskning (juni 2025)",
    href: "https://kfst.dk/media/sgvocey5/20250625-beslutning-om-at-indlede-en-markedsefterforskning-af-markedet-for-skadesforsikringer-til-private.pdf",
  },
  lexDog: {
    label: "Lex: Hundeansvarsforsikring",
    href: "https://lex.dk/hundeansvarsforsikring",
  },
  gfSellCar: {
    label: "GF Forsikring: Vi skal sælge vores bil",
    href: "https://www.gfforsikring.dk/forsikringer/bilforsikring/vi-skal-saelge-vores-bil/",
  },
} as const;

const SWITCH_FAQ: FaqItem = {
  question: "Skal jeg selv opsige mine gamle forsikringer?",
  answer:
    "Som regel ikke. Flytter du dine forsikringer til et andet selskab, sørger det nye selskab for opsigelsen. De fleste forsikringer kan opsiges med mindst en måneds varsel til udløbet af forsikringsåret, eller med 30 dages varsel til udgangen af en måned mod et gebyr.",
};

const TABLE_NOTE = "Dækning og vilkår varierer mellem selskaberne. Tjek altid betingelserne.";

const CTA_BAND_TEXT = "Én formular til dine forsikringer. Gratis og uforpligtende, og du vælger selv.";

/** Direct answers, used both under their own heading and in the questions at the end. */
const HOME_ANSWERS = {
  which:
    "Når du køber hus, skal du typisk have en husforsikring fra overtagelsesdagen og en indboforsikring til dine ting. Du skal også tage stilling til den ejerskifteforsikring, sælger eventuelt tilbyder. Køber du en ejerlejlighed, er selve bygningen som regel forsikret gennem ejerforeningen.",
  homeInsurance:
    "Boligforsikring bruges ofte som et samlet ord for forsikringerne til dit hjem. Det er husforsikringen, der dækker selve bygningen, mens indboforsikringen dækker dine personlige ting. Ejerskifteforsikringen dækker skjulte fejl og mangler, som fandtes ved købet, og som ikke står i rapporterne. Tjek i tilbuddet, hvilke forsikringer der er med.",
} as const;

export const BOUGHT_HOME: LifeEventContent = {
  path: "/forsikring-ved-boligkoeb",
  metaTitle: "Forsikring ved boligkøb: boligforsikring og tilbud",
  brandInTitle: false,
  breadcrumb: "Forsikring ved boligkøb",
  metaDescription:
    "Hvilke forsikringer skal du have, når du køber hus eller lejlighed? Se tjeklisten før overtagelsen, og få tilbud. Gratis og uforpligtende.",
  heading: "Forsikring ved boligkøb: få styr på forsikringerne før overtagelsen",
  intro:
    "Når du køber hus eller lejlighed, skal du tage stilling til husforsikring, ejerskifteforsikring og indbo på den nye adresse, helst før overtagelsesdagen. Se her, hvad du skal gøre hvornår, og vælg de forsikringer, du vil have tilbud på, i én formular. Det er gratis og uforpligtende.",
  types: ["house", "change_of_ownership", "home_contents"],
  ctaLabel: "Få tilbud på forsikringerne til boligen",
  image: {
    src: "/images/guides/noegler-til-nyt-hus.webp",
    alt: "Et par låser døren op til et rødt murstenshus med flyttekasser på trappen",
  },
  updated: "28. december 2026",
  sections: [
    {
      id: "hvilke-forsikringer",
      title: "Hvilke forsikringer skal man have, når man køber hus?",
      blocks: [
        { text: HOME_ANSWERS.which },
        {
          cards: [
            {
              title: "Husforsikring",
              text: "Banker og realkreditinstitutter kræver stort set altid, at huset er brandforsikret, før de vil låne penge i det. Her kan du se, [hvad en husforsikring dækker](/husforsikring). Køber du en ejerlejlighed, er selve bygningen som regel forsikret gennem ejerforeningen. Læs mere om [lejlighedsforsikring](/lejlighedsforsikring). Køber du et fritidshus, skal det have en [sommerhusforsikring](/fritidshusforsikring).",
            },
            {
              title: "Ejerskifteforsikring",
              text: "Er handlen sket med tilstandsrapport og elinstallationsrapport, tilbyder sælger som regel en [ejerskifteforsikring](/ejerskifteforsikring) og betaler halvdelen af prisen. Den dækker skjulte skader, som ikke står i rapporterne. Du må gerne vælge et andet selskab, og sælger betaler stadig halvdelen af prisen på den forsikring, der blev tilbudt.",
            },
            {
              title: "Indbo på den nye adresse",
              text: "Har du allerede en [indboforsikring](/indboforsikring), skal selskabet have den nye adresse. Prisen afhænger blandt andet af, hvor du bor, og et større hjem kan betyde, at forsikringssummen ikke længere passer til det, du ejer.",
            },
            {
              title: "Resten af forsikringerne",
              text: "Du kan tage bil, [ulykkesforsikring](/ulykkesforsikring) og de andre forsikringer med i samme formular. Læs først, [hvornår samlerabat kan betale sig](/guide/samlerabat). Har du optaget et boliglån, kan en [livsforsikring](/livsforsikring) fx svare til restgælden.",
            },
          ],
        },
        {
          subsections: [
            {
              title: "Hvis du siger nej til ejerskifteforsikringen",
              text: "Har sælger tilbudt en ejerskifteforsikring, og siger du nej til at tegne en, bærer du selv risikoen for de skjulte fejl, forsikringen ville have dækket. Der er undtagelser, fx hvis sælger har skjult en fejl, som sælger kendte til. Vælger du en dyrere forsikring end den, sælger har tilbudt, betaler du selv forskellen. Køber du en andelsbolig, kan du ikke tegne en ejerskifteforsikring.",
            },
          ],
        },
      ],
    },
    {
      id: "boligforsikring",
      title: "Hvad er en boligforsikring?",
      blocks: [
        { text: HOME_ANSWERS.homeInsurance },
        { text: "Hvad du selv skal forsikre, afhænger af, hvilken slags bolig du køber." },
        {
          table: {
            title: "Forsikringer efter boligtype",
            rowHeader: "Boligtype",
            columns: ["Bygningen", "Indbo", "Ejerskifteforsikring"],
            rows: [
              {
                label: "Hus eller rækkehus",
                cells: [
                  "Køber tegner [husforsikring](/husforsikring)",
                  "Købers [indboforsikring](/indboforsikring) opdateres eller tegnes",
                  "Kan tegnes, hvis betingelserne er opfyldt",
                ],
              },
              {
                label: "Ejerlejlighed",
                cells: [
                  "Som regel forsikret gennem ejerforeningen",
                  "Købers indboforsikring opdateres eller tegnes",
                  "Kan tegnes, hvis betingelserne er opfyldt",
                ],
              },
              {
                label: "Andelsbolig",
                cells: [
                  "Spørg andelsforeningen, hvad dens forsikring dækker",
                  "Købers indboforsikring opdateres eller tegnes",
                  "Kan ikke tegnes",
                ],
              },
              {
                label: "Sommerhus",
                cells: [
                  "[Fritidshusforsikring](/fritidshusforsikring)",
                  "Tjek, hvordan indbo i sommerhuset er dækket",
                  "Kan tegnes, hvis betingelserne er opfyldt",
                ],
              },
            ],
          },
          note: TABLE_NOTE,
        },
      ],
    },
    {
      id: "tjekliste",
      title: "Tjekliste: hvornår skal forsikringerne på plads?",
      blocks: [
        {
          text: "Det meste skal være aftalt, før du får nøglerne. Brug listen som huskeliste fra købsaftalen til indflytningen.",
        },
        {
          table: {
            title: "Tjekliste til boligkøbet",
            rowHeader: "Hvornår",
            columns: ["Det skal du gøre"],
            rows: [
              {
                label: "Når du gennemgår købsaftalen",
                cells: ["Læs tilstandsrapport, elinstallationsrapport og sælgers tilbud på ejerskifteforsikring"],
              },
              {
                label: "Før overtagelsesdagen",
                cells: ["Indhent tilbud, og aftal med selskabet, hvornår forsikringen begynder"],
              },
              {
                label: "Før lånet udbetales",
                cells: [
                  "Spørg banken eller realkreditinstituttet, hvilken dokumentation for brandforsikring de skal bruge",
                ],
              },
              {
                label: "På overtagelsesdagen",
                cells: ["Kontrollér, at husforsikringen gælder fra denne dag"],
              },
              {
                label: "Når du flytter ind",
                cells: ["Giv dit selskab den nye adresse, og tjek forsikringssummen på indbo"],
              },
            ],
          },
          note: "Dokumentation, dækning og vilkår varierer mellem banker og selskaber.",
        },
        {
          text: "Få selskabet til at bekræfte skriftligt, hvilken dag og hvilket tidspunkt forsikringen begynder. Så er du ikke i tvivl, hvis der sker noget på selve overtagelsesdagen. Du kan læse mere om [flytning og forsikring](/forsikring-ved-sammenflytning), når du skal have indboet med til den nye adresse.",
        },
        { cta: true },
      ],
    },
    {
      id: "sammenlign",
      title: "Hvad skal du sammenligne i tilbuddene?",
      blocks: [
        {
          text: "To tilbud på den samme bolig kan dække forskelligt. Se derfor på mere end prisen, og hold tilbuddene op mod hinanden på de samme punkter.",
        },
        {
          checklist: [
            "Dækning: hvilke skader er med, fx på skjulte rør og stikledninger?",
            "Selvrisiko: hvad betaler du selv ved en skade, og er beløbet det samme for alle skader?",
            "Tilvalg: hvad er med som standard, og hvad koster ekstra?",
            "Undtagelser: hvilke dele af huset eller hvilke skader er ikke dækket?",
            "Pris: hvad er prisen for et helt år med gebyrer?",
          ],
        },
        {
          text: "Oplys selskabet om boligens alder, tag og andre forhold, som selskabet spørger til. Så passer tilbuddet til den bolig, du køber. Står der noget i tilstandsrapporten, du er i tvivl om, så spørg, hvad det betyder for dækningen.",
        },
      ],
    },
    {
      id: "gamle-bolig",
      title: "Hvad sker der med forsikringen på din gamle bolig?",
      blocks: [
        {
          text: "Sælger du din nuværende bolig, så kontakt selskabet om, hvornår husforsikringen på den gamle bolig skal ophøre. Den skal gælde, så længe du ejer boligen, også hvis den står tom. Se, hvad du ellers skal huske, i guiden om [forsikring ved boligsalg](/guide/forsikring-ved-boligsalg). Sørg for, at der ikke opstår et hul mellem den gamle og den nye dækning. Du kan læse mere om [opsigelse og skift af forsikring](/guide/hvornaar-skifte-forsikring).",
        },
      ],
    },
  ],
  faq: [
    {
      question: "Hvornår skal husforsikringen være på plads?",
      answer:
        "Senest fra den dag, du overtager boligen. Låner du i banken eller et realkreditinstitut, vil de typisk se, at huset er brandforsikret, før lånet bliver udbetalt.",
    },
    {
      question: "Skal jeg tage den ejerskifteforsikring, sælger tilbyder?",
      answer:
        "Nej. Du kan få tilbud fra andre selskaber, og sælger betaler stadig halvdelen af prisen på den forsikring, sælger tilbød. Det gælder, uanset om den, du vælger, er dyrere eller billigere. Hvilken du vælger, bestemmer du selv.",
    },
    {
      question: "Kan jeg beholde min nuværende indboforsikring?",
      answer:
        "Ja, den kan normalt flyttes med til den nye adresse. Du kan også bruge flytningen som anledning til at se, hvad andre selskaber vil tilbyde dig.",
    },
    SWITCH_FAQ,
    FREE_FAQ,
    { question: "Hvilke forsikringer skal man have, når man køber hus?", answer: HOME_ANSWERS.which },
    { question: "Hvad er en boligforsikring?", answer: HOME_ANSWERS.homeInsurance },
    {
      question: "Hvad sker der, hvis jeg siger nej til ejerskifteforsikring?",
      answer:
        "Hvis sælger har tilbudt en ejerskifteforsikring, og du siger nej, tager du selv den økonomiske risiko for skjulte fejl og mangler, som forsikringen ville have dækket. Du kan som udgangspunkt ikke senere holde sælger ansvarlig for de skader.",
    },
  ],
  sources: [SOURCES.boliusBuying, SOURCES.boliusFire, SOURCES.fdmCancel],
  ctaBand: { title: "Få tilbud på forsikringerne til boligen", text: CTA_BAND_TEXT },
};

const CAR_ANSWERS = {
  selling:
    "Når du sælger din bil, skal ejerskiftet registreres. Aftal med køber, hvem der står for omregistreringen, og kontakt dit forsikringsselskab for at få bekræftet, hvornår din forsikring ophører. Køber skal have sin egen forsikring på plads, før bilen overtages.",
  notOwner:
    "Det afhænger af selskabets betingelser. Hvis ejer og bruger ikke er den samme person, skal du oplyse begge dele til selskabet, før du tegner forsikringen, og få bekræftet, hvem der er dækket.",
} as const;

export const NEW_CAR: LifeEventContent = {
  path: "/forsikring-til-ny-bil",
  metaTitle: "Forsikring til ny bil: køb, salg og ejerskifte",
  brandInTitle: false,
  breadcrumb: "Forsikring til ny bil",
  metaDescription:
    "Hvornår skal forsikringen til en ny eller brugt bil gælde, og hvad sker der, når du sælger? Se tjeklisten, og få tilbud. Gratis og uforpligtende.",
  heading: "Forsikring til ny bil: sådan forsikrer du bilen ved køb og salg",
  intro:
    "En bil skal have en ansvarsforsikring, før den må køre på offentlig vej, og har du lånt til den, er kasko normalt et krav. Sørg for, at forsikringen gælder, før du overtager bilen. Udfyld én formular, og få tilbud på bilforsikringen. Det er gratis og uforpligtende.",
  types: ["car"],
  ctaLabel: "Få tilbud på bilforsikringen",
  image: {
    src: "/images/guides/elbil-oplades.webp",
    alt: "En mand sætter ladekablet i en grå elbil i indkørslen foran et murstenshus",
  },
  updated: "28. december 2026",
  sections: [
    {
      id: "hvornaar",
      title: "Hvornår skal forsikringen til en ny bil gælde?",
      blocks: [
        {
          text: "Forsikringen skal gælde, før du overtager bilen og kører på offentlig vej. Aftal startdatoen med selskabet, og få bekræftet, at bilen er forsikret, før du henter den. Køber du hos en forhandler, hjælper forhandleren ofte med registreringen, men du vælger selv forsikringsselskab.",
        },
        {
          table: {
            title: "Forsikring ved køb af bil",
            rowHeader: "Situation",
            columns: ["Det skal du gøre"],
            rows: [
              {
                label: "Køb af ny bil hos forhandler",
                cells: [
                  "Indhent tilbud før levering. Oplys mærke, model og årgang, hvis bilen ikke har nummerplader",
                ],
              },
              {
                label: "Køb af brugt bil hos forhandler",
                cells: ["Aftal, hvem der registrerer bilen, og hvornår din forsikring begynder"],
              },
              {
                label: "Køb af brugt bil hos privat sælger",
                cells: [
                  "Tegn forsikring før overtagelsen, og aftal med sælger, hvem der står for omregistreringen",
                ],
              },
              {
                label: "Din første bil",
                cells: [
                  "Giv korrekte oplysninger om dig selv og andre, der skal køre bilen, og om forventet årlig kørsel",
                ],
              },
            ],
          },
          note: TABLE_NOTE,
        },
        {
          text: "Det går hurtigere at få tilbud, hvis du har disse oplysninger klar:",
        },
        {
          checklist: [
            "Nummerplade, eller mærke, model og årgang",
            "Hvem der ejer bilen, og hvem der bruger den",
            "Hvor langt bilen forventes at køre om året",
            "Om bilen bruges privat eller erhvervsmæssigt",
          ],
        },
      ],
    },
    {
      id: "det-skal-du-vide",
      title: "Det skal du vide, når du forsikrer en ny bil",
      blocks: [
        { text: "Det gælder, uanset om bilen er ny eller brugt." },
        {
          cards: [
            {
              title: "Ansvarsforsikring er lovpligtig",
              text: "Alle biler, der kører på offentlig vej, skal have en ansvarsforsikring. Den dækker de skader, du gør på andre. Den dækker ikke skader på dig selv som fører. Bliver den ikke betalt, kan politiet inddrage nummerpladerne.",
            },
            {
              title: "Kasko ved billån",
              text: "Kasko dækker skader på din egen bil og tyveri. Den er frivillig, men har du lånt penge til bilen eller købt den på afbetaling, er den normalt et krav. Kasko dækker normalt ikke mekaniske skader eller skader, der skyldes manglende vedligeholdelse, fx rust. Se [forskellen på ansvar, delkasko og kasko](/guide/ansvar-delkasko-kasko).",
            },
            {
              title: "Ny bil, nyt grundlag for prisen",
              text: "Prisen på en [bilforsikring](/bilforsikring) afhænger blandt andet af bilens type, vægt og pris, hvor meget du kører, og hvor længe du har kørt i egen bil. Tidligere skader, din adresse, selvrisikoen og dine tilvalg spiller også ind.",
            },
            {
              title: "Nummerpladen klarer resten",
              text: "Skriv nummerpladen i formularen, så slår vi bilen op og udfylder mærke og model for dig. Har bilen ikke fået plader endnu, kan du skrive dem selv.",
            },
          ],
        },
        { subsections: [{ title: "Kan du forsikre en bil, du ikke ejer?", text: CAR_ANSWERS.notOwner }] },
        {
          text: "Har du købt motorcykel i stedet for eller ved siden af bilen, kan du læse om [MC-forsikring](/mc-forsikring). Har du allerede andre forsikringer, kan du se, [om det kan betale sig at samle dem](/guide/samlerabat).",
        },
      ],
    },
    {
      id: "salg",
      title: "Hvad sker der med bilforsikringen, når du sælger din bil?",
      blocks: [
        { text: CAR_ANSWERS.selling },
        {
          subsections: [
            {
              title: "Salg til en privat køber",
              text: "Aftal skriftligt, hvem der omregistrerer bilen, og hvornår det sker. Skal køber prøvekøre bilen, så bliv selv i den, og kontrollér først, at køber har et gyldigt kørekort.",
            },
            {
              title: "Salg til en forhandler",
              text: "Forhandleren står ofte for omregistreringen. Få det skrevet ind i slutsedlen, hvornår det sker.",
            },
            {
              title: "Når du bytter til en anden bil",
              text: "Kontakt dit nuværende selskab, og spørg, om forsikringen skal ændres til den nye bil eller ophøre. Spørg også, hvordan din skadeshistorik og en eventuel bonus bliver brugt, og om du får penge tilbage for en periode, du har betalt for.",
            },
          ],
        },
        {
          table: {
            title: "Køber og sælger ved ejerskifte af bil",
            rowHeader: "Ved ejerskifte",
            columns: ["Køber", "Sælger"],
            rows: [
              {
                label: "Før overtagelsen",
                cells: [
                  "Tegner forsikring med start senest ved overtagelsen",
                  "Aftaler omregistrering og prøvekørsel med køber",
                ],
              },
              {
                label: "Ved overtagelsen",
                cells: [
                  "Kontrollerer, at forsikringen gælder",
                  "Kontrollerer, at ejerskiftet bliver registreret",
                ],
              },
              {
                label: "Efter overtagelsen",
                cells: [
                  "Gemmer bekræftelsen fra selskabet",
                  "Får bekræftet af sit selskab, at forsikringen er ophørt eller ændret",
                ],
              },
            ],
          },
          note: TABLE_NOTE,
        },
        {
          text: "Bilforsikring ved ejerskifte er ikke det samme som en ejerskifteforsikring. Ejerskifteforsikringen hører til køb af bolig og dækker skjulte fejl i huset. Den har ikke noget med bilen at gøre.",
        },
        { cta: true },
      ],
    },
    {
      id: "elbil",
      title: "Har du fået din første elbil?",
      panel: true,
      blocks: [
        {
          checklist: [
            "I 2025 var 68,2 % af alle nye personbiler i Danmark elbiler.",
            "FDM har fulgt prisen på bilforsikring for de samme biler siden 2023. På to år steg forsikringen til elbilerne med 13 % og til benzinbilerne med 19 %.",
            "Ladekablet og ladeboksen på huset er ikke nødvendigvis dækket af bilforsikringen. Det står i betingelserne, og du kan spørge til det, når du får tilbuddene. Se, [hvad en elbilforsikring dækker](/elbilforsikring).",
          ],
        },
      ],
    },
  ],
  faq: [
    {
      question: "Hvornår skal bilforsikringen være på plads?",
      answer:
        "Før bilen kører på offentlig vej. Køber du hos en forhandler, hjælper forhandleren ofte med registreringen, men du vælger selv, hvilket selskab bilen skal forsikres i.",
    },
    {
      question: "Forhandleren tilbyder også en forsikring. Må jeg vælge en anden?",
      answer:
        "Ja. Du må gerne forsikre bilen, hvor du vil, også selv om forhandleren tilbyder en forsikring med i handlen. Leaser du bilen, kan leasingaftalen dog stille krav til forsikringen.",
    },
    {
      question: "Kan jeg få tilbud, før bilen har fået nummerplader?",
      answer: "Ja. Svar nej til spørgsmålet om nummerplade, og skriv mærke, model og årgang i stedet.",
    },
    SWITCH_FAQ,
    FREE_FAQ,
    { question: "Hvad sker der med bilforsikringen, når du sælger din bil?", answer: CAR_ANSWERS.selling },
    { question: "Kan du forsikre en bil, du ikke ejer?", answer: CAR_ANSWERS.notOwner },
    {
      question: "Skal en brugt bil også forsikres, før jeg henter den?",
      answer:
        "Ja. En brugt bil skal have en ansvarsforsikring, før den kører på offentlig vej, ligesom en ny bil. Få bekræftet, at din forsikring gælder, før du overtager bilen.",
    },
  ],
  sources: [
    SOURCES.borgerCar,
    SOURCES.dstNewCars,
    SOURCES.fdmEvPrices,
    SOURCES.fdmCancel,
    SOURCES.gfSellCar,
  ],
  ctaBand: { title: "Få tilbud på bilforsikringen", text: CTA_BAND_TEXT },
};

const MOVING_ANSWERS = {
  contents:
    "Din indboforsikring kan normalt flytte med til den nye adresse, men selskabet skal have den nye adresse. Prisen kan ændre sig, fordi den blandt andet afhænger af boligen og af, hvor du bor. Flytter du til noget større, kan forsikringssummen også have brug for et eftersyn. Spørg selskabet, om begge boliger er dækket, mens du flytter.",
  tellInsurer:
    "Ja, det er en god idé at give dit forsikringsselskab besked om den nye adresse, også selv om nogle selskaber får adressen fra folkeregistret. Så passer dækningen til den nye bolig, og du kan få at vide, om prisen eller forsikringssummen ændrer sig. Gør det gerne før flyttedagen.",
  movingInsurance:
    "Flytteforsikring bruges om dækning af skader på dine ting under selve flytningen, fx ved transport eller ind- og udbæring. Om din indboforsikring dækker det, afhænger af betingelserne og eventuelle tilvalg. Bruger du et flyttefirma, er det som regel firmaets ansvar, hvis de forvolder skade. Tjek begge dele, før du flytter.",
  leavingHome:
    "Når du flytter hjemmefra, er indboforsikringen den vigtigste, fordi den dækker dine ting og typisk også dit ansvar. Om du stadig er dækket af dine forældres indboforsikring, afhænger af betingelserne, fx af alder og uddannelse. Mange overvejer også en ulykkesforsikring. Bor du til leje, dækker udlejerens forsikring kun bygningen.",
} as const;

export const MOVING_IN_TOGETHER: LifeEventContent = {
  path: "/forsikring-ved-sammenflytning",
  metaTitle: "Flytning og forsikring: indbo, flytteforsikring og tilbud",
  brandInTitle: false,
  breadcrumb: "Flytning og forsikring",
  metaDescription:
    "Flytter du, flytter I sammen eller hjemmefra? Se, hvad der sker med indboforsikringen, hvad flytteforsikring dækker, og få tilbud. Gratis og uforpligtende.",
  heading: "Flytning og forsikring: få styr på indbo og tilbud",
  intro:
    "Uanset om du flytter til en ny bolig, I flytter sammen, eller du flytter hjemmefra, ændrer flytningen grundlaget for indboforsikringen og nogle gange andre forsikringer. Vælg de forsikringer, du vil have tilbud på, i én formular. Det er gratis og uforpligtende.",
  types: ["home_contents", "car", "accident_health"],
  ctaLabel: "Få tilbud på dine forsikringer",
  image: {
    src: "/images/guides/flytter-sammen.webp",
    alt: "To unge mænd bærer en sofa ind i en lys lejlighed med flyttekasser og to kaffemaskiner på køkkenbordet",
  },
  updated: "29. december 2026",
  sections: [
    {
      id: "indbo",
      title: "Hvad sker der med indboforsikringen, når jeg flytter?",
      blocks: [
        { text: MOVING_ANSWERS.contents },
        {
          text: "Prisen på en [indboforsikring](/indboforsikring) afhænger blandt andet af området, boligtypen og boligens størrelse. Derfor kan den både stige og falde, når du flytter. Gå samtidig dine ting igennem, og se, om forsikringssummen stadig svarer til det, du ejer.",
        },
        {
          text: "I en periode har du måske ting to steder. Spørg selskabet, hvor længe både den gamle og den nye adresse er dækket, og om det gør en forskel, hvis en af boligerne står tom. Har du solgt den gamle bolig, kan du læse, [hvad der sker med forsikringerne, når du sælger](/guide/forsikring-ved-boligsalg).",
        },
      ],
    },
    {
      id: "meld-flytning",
      title: "Skal man melde flytning til sit forsikringsselskab?",
      blocks: [
        { text: MOVING_ANSWERS.tellInsurer },
        {
          text: "Nogle selskaber får adresseændringen fra folkeregistret, mens andre skal have besked direkte fra dig. Folkeregistret kender heller ikke værdien af dit indbo. Kontakt derfor selskabet før flyttedagen, så disse oplysninger er rigtige:",
        },
        {
          checklist: [
            "Den nye adresse og datoen, du flytter",
            "Boligtype og størrelse, fx lejlighed eller hus",
            "Hvor mange I er i husstanden",
            "Forsikringssummen på dit indbo",
          ],
        },
      ],
    },
    {
      id: "flytteforsikring",
      title: "Hvad er en flytteforsikring?",
      blocks: [
        { text: MOVING_ANSWERS.movingInsurance },
        {
          subsections: [
            {
              title: "Når du flytter selv",
              text: "Se efter i indboforsikringen, om dine ting er dækket under transport, og når de bæres ind og ud. Nogle selskaber har det med, mens andre kræver et tilvalg som pludselig skade eller en særlig flyttedækning.",
            },
            {
              title: "Når du bruger et flyttefirma",
              text: "Spørg flyttefirmaet, hvad deres ansvar dækker, før du afleverer tingene. Få svaret på skrift, og spørg, hvor hurtigt du skal melde en skade. Det, du selv har pakket, kan være dækket på andre vilkår.",
            },
            {
              title: "Når tingene skal opbevares",
              text: "Skal dit indbo stå på et lager eller hos familie i en periode, så tjek betingelserne. Dækningen uden for hjemmet kan være begrænset i tid eller beløb.",
            },
          ],
        },
      ],
    },
    {
      id: "hvilke-paavirkes",
      title: "Hvilke forsikringer påvirkes, når du flytter?",
      blocks: [
        {
          text: "Det er især indboforsikringen, der påvirkes, fordi adressen og boligen indgår i prisen. Flytter du i hus, skal du også have en husforsikring til det nye hus, og den gamle følger ikke med. Bilforsikringen kan også ændre pris, hvis du flytter til et andet område. Ulykkes- og livsforsikring påvirkes typisk ikke af adressen.",
        },
        {
          table: {
            title: "Forsikringerne ved flytning",
            rowHeader: "Forsikring",
            columns: ["Hvad sker der ved flytning?", "Hvad skal du tjekke?"],
            rows: [
              {
                label: "Indboforsikring",
                cells: [
                  "Kan normalt flytte med til den nye adresse",
                  "Ny adresse, indbosum, antal i husstanden og dækning i overgangsperioden",
                ],
              },
              {
                label: "[Husforsikring](/husforsikring)",
                cells: ["Følger huset, ikke dig", "Ny husforsikring til det nye hus fra overtagelsesdagen"],
              },
              {
                label: "[Bilforsikring](/bilforsikring)",
                cells: [
                  "Følger bilen, men prisen kan ændre sig",
                  "Ny adresse og evt. ændret årligt kørselsbehov",
                ],
              },
              {
                label: "[Ulykkesforsikring](/ulykkesforsikring)",
                cells: ["Følger dig som person", "Om antallet af dækkede personer skal ændres"],
              },
              {
                label: "[Livsforsikring](/livsforsikring)",
                cells: ["Følger dig som person", "Om beløbet passer, hvis du fx har fået boliglån"],
              },
            ],
          },
          note: "Regler og dækning varierer mellem selskaber. Tjek dine forsikringsbetingelser.",
        },
        {
          text: "Har du købt den nye bolig, kan du se rækkefølgen i guiden om [forsikring ved boligkøb](/forsikring-ved-boligkoeb). Flytter du i lejlighed, er det som regel kun indboet, du selv skal forsikre. Se, [hvem der forsikrer hvad i en lejlighed](/lejlighedsforsikring).",
        },
      ],
    },
    {
      id: "flytter-sammen",
      title: "Det ændrer sig, når I flytter sammen",
      blocks: [
        {
          text: "Når to husstande bliver til én, har I ofte to af hver forsikring. Fire ting er gode at kende, før I samler dem. Går det den anden vej, er der en tjekliste i guiden om [forsikring ved skilsmisse](/guide/forsikring-ved-skilsmisse).",
        },
        {
          cards: [
            {
              title: "Én husstand, ofte én indboforsikring",
              text: "En indboforsikring dækker typisk alle i husstanden. Flytter I sammen, kan I derfor have to forsikringer, der dækker det samme hjem. Selskabet skal vide, at I nu bor sammen.",
            },
            {
              title: "Forsikringssummen skal passe til to",
              text: "Når to sæt møbler, tøj og elektronik flytter ind under samme tag, stiger værdien af det, I ejer. Forsikringssummen skal passe til det samlede indbo.",
            },
            {
              title: "Ulykkesforsikringen er personlig",
              text: "En ulykkesforsikring dækker den eller de personer, der står på policen. At I bor sammen, ændrer ikke ved det. Det samme gælder typisk en [sundhedsforsikring](/sundhedsforsikring).",
            },
            {
              title: "Hver jeres selskab",
              text: "Har I hver jeres selskab, kan I få tilbud på jeres forsikringer samlet i én formular, i stedet for at ringe rundt hver for sig. Læs også, [om det kan betale sig at samle forsikringerne](/guide/samlerabat).",
            },
          ],
        },
      ],
    },
    {
      id: "hjemmefra",
      title: "Hvilke forsikringer skal man have, når man flytter hjemmefra?",
      blocks: [
        { text: MOVING_ANSWERS.leavingHome },
        {
          table: {
            title: "Forsikring i tre flyttesituationer",
            rowHeader: "Situation",
            columns: ["Indboforsikring", "Andre forsikringer at tjekke"],
            rows: [
              {
                label: "Du flytter alene",
                cells: [
                  "Opdatér adresse og indbosum. Spørg til dækning under selve flytningen",
                  "Husforsikring, hvis du køber hus. Bilforsikring ved ny adresse",
                ],
              },
              {
                label: "I flytter sammen",
                cells: [
                  "Ofte nok med én indboforsikring til husstanden, men tjek den samlede indbosum",
                  "Ulykke og sundhed er personlige. Se, om I vil samle tilbud",
                ],
              },
              {
                label: "Du flytter hjemmefra",
                cells: [
                  "Tjek, om du stadig er dækket via forældrene, eller tegn egen [indboforsikring](/indboforsikring)",
                  "[Ulykkesforsikring](/ulykkesforsikring). Udlejer dækker kun bygningen",
                ],
              },
            ],
          },
          note: "Dækning og vilkår varierer mellem selskaber. Tjek betingelserne for din egen police.",
        },
        {
          text: "Er din første bolig en lejlighed, kan du læse mere om [lejlighedsforsikring til leje-, andels- og ejerbolig](/lejlighedsforsikring). Se også guiden om [forsikring til unge og studerende](/guide/forsikring-til-unge).",
        },
        { cta: true },
      ],
    },
  ],
  faq: [
    {
      question: "Er vi dækket af den samme indboforsikring, hvis vi ikke er gift?",
      answer:
        "En indboforsikring dækker typisk alle, der bor fast i husstanden. Det står i betingelserne, så spørg selskabet, hvis du er i tvivl.",
    },
    {
      question: "Skal vi udfylde formularen to gange?",
      answer:
        "Nej. Den ene af jer udfylder den med de forsikringer, I vil have tilbud på, og tilbuddene kommer til den person.",
    },
    SWITCH_FAQ,
    FREE_FAQ,
    { question: "Hvad sker der med indboforsikringen, når jeg flytter?", answer: MOVING_ANSWERS.contents },
    { question: "Skal man melde flytning til sit forsikringsselskab?", answer: MOVING_ANSWERS.tellInsurer },
    { question: "Hvad er en flytteforsikring?", answer: MOVING_ANSWERS.movingInsurance },
    {
      question: "Hvilke forsikringer skal man have, når man flytter hjemmefra?",
      answer: MOVING_ANSWERS.leavingHome,
    },
  ],
  sources: [SOURCES.fdmContents, SOURCES.fdmCancel],
  ctaBand: { title: "Få tilbud på dine forsikringer ved flytning", text: CTA_BAND_TEXT },
};

export const LIFE_EVENT_PAGES = [BOUGHT_HOME, NEW_CAR, MOVING_IN_TOGETHER] as const;
