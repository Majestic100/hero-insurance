import type { FaqItem } from "@/components/marketing/faq-list";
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
  /** Short label for the footer and the hub page. */
  label: string;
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
  checklistTitle: string;
  checklistIntro: string;
  /** The texts may hold [anchor](/path) links. */
  checklist: { title: string; text: string }[];
  /** An optional extra section, e.g. electric cars on the car page. */
  extra?: { id: string; title: string; /** May hold [anchor](/path) links. */ paragraphs: string[] };
  faq: FaqItem[];
  sources: { label: string; href: string }[];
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
} as const;

const FREE_FAQ: FaqItem = {
  question: "Koster det noget at få tilbud?",
  answer:
    "Nej. Det er gratis og uforpligtende. Du udfylder én formular, og op til 3 forsikringsselskaber og formidlere kontakter dig med et tilbud. Du bestemmer selv, om du vil tage imod et af dem.",
};

const SWITCH_FAQ: FaqItem = {
  question: "Skal jeg selv opsige mine gamle forsikringer?",
  answer:
    "Som regel ikke. Flytter du dine forsikringer til et andet selskab, sørger det nye selskab for opsigelsen. De fleste forsikringer kan opsiges med mindst en måneds varsel til udløbet af forsikringsåret, eller med 30 dages varsel til udgangen af en måned mod et gebyr.",
};

export const BOUGHT_HOME: LifeEventContent = {
  path: "/forsikring-ved-boligkoeb",
  label: "Har du købt bolig?",
  metaTitle: "Forsikring ved boligkøb: få tilbud",
  breadcrumb: "Forsikring ved boligkøb",
  metaDescription:
    "Husforsikring, ejerskifteforsikring og indbo skal på plads, når du køber bolig. Få op til 3 tilbud på forsikringerne til den nye bolig med én formular.",
  heading: "Har du købt bolig? Så skal forsikringerne på plads",
  intro:
    "Når du køber hus eller lejlighed, skal du tage stilling til husforsikring, ejerskifteforsikring og indbo på den nye adresse, helst før overtagelsesdagen. Vælg dine forsikringer, og udfyld én formular. Op til 3 forsikringsselskaber og formidlere giver dig et tilbud.",
  types: ["house", "change_of_ownership", "home_contents"],
  ctaLabel: "Få tilbud på forsikringerne til boligen",
  image: {
    src: "/images/guides/noegler-til-nyt-hus.webp",
    alt: "Et par låser døren op til et rødt murstenshus med flyttekasser på trappen",
  },
  checklistTitle: "Det skal på plads, når du køber bolig",
  checklistIntro: "Tre forsikringer hænger sammen med selve boligkøbet. Den fjerde kan du tage med i samme formular.",
  checklist: [
    {
      title: "Husforsikring",
      text: "Banker og realkreditinstitutter kræver stort set altid, at huset er brandforsikret, før de vil låne penge i det. Her kan du se, [hvad en husforsikring dækker](/husforsikring). Køber du en ejerlejlighed, er selve bygningen som regel forsikret gennem ejerforeningen. Læs mere om [lejlighedsforsikring](/lejlighedsforsikring). Køber du et fritidshus, skal det have en [sommerhusforsikring](/fritidshusforsikring).",
    },
    {
      title: "Ejerskifteforsikring",
      text: "Er handlen sket med tilstandsrapport og elinstallationsrapport, tilbyder sælger en ejerskifteforsikring og betaler halvdelen af prisen. En [ejerskifteforsikring](/ejerskifteforsikring) dækker skjulte skader, som ikke står i rapporterne. Du må gerne vælge et andet selskab, og sælger betaler stadig halvdelen af prisen på den forsikring, der blev tilbudt.",
    },
    {
      title: "Indbo på den nye adresse",
      text: "Har du allerede en [indboforsikring](/indboforsikring), skal selskabet have den nye adresse. Prisen afhænger blandt andet af, hvor du bor, og et større hjem kan betyde, at forsikringssummen ikke længere passer til det, du ejer.",
    },
    {
      title: "Resten af forsikringerne",
      text: "Når du alligevel skal have tilbud på boligen, kan du tage bil, ulykke og de andre forsikringer med i samme formular. Har du optaget et boliglån, kan en [livsforsikring](/livsforsikring) fx svare til restgælden.",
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
  ],
  sources: [SOURCES.boliusBuying, SOURCES.boliusFire, SOURCES.fdmCancel],
  ctaBand: {
    title: "Få tilbud på forsikringerne til din nye bolig",
    text: "Én formular, op til 3 tilbud. Gratis og uforpligtende, og du vælger selv.",
  },
};

export const NEW_CAR: LifeEventContent = {
  path: "/forsikring-til-ny-bil",
  label: "Har du købt bil?",
  metaTitle: "Forsikring til ny bil: få tilbud",
  breadcrumb: "Forsikring til ny bil",
  metaDescription:
    "Ny eller brugt bil, benzin eller el? Bilen skal forsikres, før den må køre. Få op til 3 tilbud på bilforsikringen med én formular.",
  heading: "Har du købt bil? Så skal den forsikres",
  intro:
    "En bil skal have en ansvarsforsikring, før den må køre på vejen, og har du lånt til den, er kasko normalt et krav. Udfyld én formular med nummerpladen, så giver op til 3 forsikringsselskaber og formidlere dig et tilbud på bilforsikringen.",
  types: ["car"],
  ctaLabel: "Få tilbud på bilforsikringen",
  image: {
    src: "/images/guides/elbil-oplades.webp",
    alt: "En mand sætter ladekablet i en grå elbil i indkørslen foran et murstenshus",
  },
  checklistTitle: "Det skal du vide, når du forsikrer en ny bil",
  checklistIntro: "Det gælder, uanset om bilen er ny eller brugt.",
  checklist: [
    {
      title: "Ansvarsforsikring er lovpligtig",
      text: "Alle biler, der kører på offentlig vej, skal have en ansvarsforsikring. Den dækker de skader, du gør på andre. Bliver den ikke betalt, kan politiet inddrage nummerpladerne.",
    },
    {
      title: "Kasko ved billån",
      text: "Kasko dækker skader på din egen bil og tyveri. Den er frivillig, men har du lånt penge til bilen eller købt den på afbetaling, er den normalt et krav.",
    },
    {
      title: "Ny bil, nyt grundlag for prisen",
      text: "Prisen på en [bilforsikring](/bilforsikring) afhænger blandt andet af bilen, hvor meget du kører, og hvem der kører den. Skifter du bil, skifter grundlaget for prisen også.",
    },
    {
      title: "Nummerpladen klarer resten",
      text: "Skriv nummerpladen i formularen, så slår vi bilen op og udfylder mærke og model for dig. Har bilen ikke fået plader endnu, kan du skrive dem selv.",
    },
  ],
  extra: {
    id: "elbil",
    title: "Har du fået din første elbil?",
    paragraphs: [
      "I 2025 var 68,2 % af alle nye personbiler i Danmark elbiler.",
      "FDM har fulgt prisen på bilforsikring for de samme biler siden 2023. På to år steg forsikringen til elbilerne med 13 % og til benzinbilerne med 19 %.",
      "Ladekablet og ladeboksen på huset er ikke nødvendigvis dækket af bilforsikringen. Det står i betingelserne, og du kan spørge til det, når du får tilbuddene. Se, [hvad en elbilforsikring dækker](/elbilforsikring).",
    ],
  },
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
  ],
  sources: [SOURCES.borgerCar, SOURCES.dstNewCars, SOURCES.fdmEvPrices, SOURCES.fdmCancel],
  ctaBand: {
    title: "Få tilbud på forsikringen til din nye bil",
    text: "Én formular, op til 3 tilbud. Gratis og uforpligtende, og du vælger selv.",
  },
};

export const MOVING_IN_TOGETHER: LifeEventContent = {
  path: "/forsikring-ved-sammenflytning",
  label: "Flytter I sammen?",
  metaTitle: "Forsikring ved sammenflytning: få op til 3 tilbud",
  brandInTitle: false,
  breadcrumb: "Forsikring ved sammenflytning",
  metaDescription:
    "Når to husstande bliver til én, har I ofte to af hver forsikring. Få op til 3 tilbud på jeres samlede forsikringer med én formular.",
  heading: "Flytter I sammen? Så har I måske to af det hele",
  intro:
    "Når to husstande bliver til én, har I ofte to indboforsikringer, to selskaber og måske to bilforsikringer. Vælg de forsikringer, I vil have tilbud på, og udfyld én formular. Op til 3 forsikringsselskaber og formidlere giver jer et tilbud.",
  types: ["home_contents", "car", "accident_health"],
  ctaLabel: "Få tilbud på jeres forsikringer",
  image: {
    src: "/images/guides/flytter-sammen.webp",
    alt: "To unge mænd bærer en sofa ind i en lys lejlighed med flyttekasser og to kaffemaskiner på køkkenbordet",
  },
  checklistTitle: "Det ændrer sig, når I flytter sammen",
  checklistIntro: "Fire ting, der er gode at kende, før I samler jeres forsikringer.",
  checklist: [
    {
      title: "Én husstand, ofte én indboforsikring",
      text: "En [indboforsikring](/indboforsikring) dækker typisk alle i husstanden. Flytter I sammen, kan I derfor have to forsikringer, der dækker det samme hjem. Selskabet skal vide, at I nu bor sammen.",
    },
    {
      title: "Forsikringssummen skal passe til to",
      text: "Når to sæt møbler, tøj og elektronik flytter ind under samme tag, stiger værdien af det, I ejer. Forsikringssummen skal passe til det samlede indbo.",
    },
    {
      title: "Ulykkesforsikringen er personlig",
      text: "En [ulykkesforsikring](/ulykkesforsikring) dækker den eller de personer, der står på policen. At I bor sammen, ændrer ikke ved det. Det samme gælder typisk en [sundhedsforsikring](/sundhedsforsikring).",
    },
    {
      title: "Hver jeres selskab",
      text: "Har I hver jeres selskab, kan I få tilbud på jeres forsikringer samlet i én formular, i stedet for at ringe rundt hver for sig.",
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
  ],
  sources: [SOURCES.fdmContents, SOURCES.fdmCancel],
  ctaBand: {
    title: "Få tilbud på jeres samlede forsikringer",
    text: "Én formular, op til 3 tilbud. Gratis og uforpligtende, og I vælger selv.",
  },
};

export const LIFE_EVENT_PAGES = [BOUGHT_HOME, NEW_CAR, MOVING_IN_TOGETHER] as const;
