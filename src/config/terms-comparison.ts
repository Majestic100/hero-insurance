/**
 * What the insurers' own terms say, point by point (/guide/forsikringsbetingelser).
 *
 * Live since 2026-12-30 (the owner's decision). Open follow-ups, such as the
 * lawyer's answer, are in docs/huskeliste.md.
 *
 * Rules (CLAUDE.md rule 7, lib/quote-free-pages.ts):
 * - Only what the terms say, in our own words, with the page number. Never a
 *   winner, score, price, advice or link to the form. Names only, no logos.
 * - "notMentioned" means that we did not find it in the document, not that it
 *   is not covered: the policy or other terms may say something else.
 * - Check every text against the PDF before it goes live, and again when an
 *   insurer publishes new terms: then change `edition` and TERMS_CHECKED.
 *   (Claude checked the first version; a person has not read it through yet.)
 */
export const TERMS_PATH = "/guide/forsikringsbetingelser";
export const TERMS_CHECKED = "30. december 2026";

export const INSURERS = [
  { id: "tryg", name: "Tryg" },
  { id: "if", name: "If (tidligere Topdanmark)" },
  { id: "gf", name: "GF Forsikring" },
] as const;
export type InsurerId = (typeof INSURERS)[number]["id"];

/** Where the cover sits in the terms. Never a judgement of how good it is. */
export type CoverStatus = "base" | "option" | "excluded" | "notMentioned";

type Cell = {
  /** Left out for points that are about a rule and not about cover. */
  status?: CoverStatus;
  text: string;
  /** Pages in the insurer's document. */
  pages: string;
};
export type TermsPoint = {
  id: string;
  topic: string;
  title: string;
  cells: Record<InsurerId, Cell>;
};
export type TermsType = {
  id: "indbo" | "bil";
  label: string;
  /** The label of the status "base". */
  baseLabel: string;
  /** What the reader must know before reading the points. */
  note: string;
  documents: Record<InsurerId, { edition: string; href: string }>;
  points: readonly TermsPoint[];
};

const HOME: TermsType = {
  id: "indbo",
  label: "Indboforsikring",
  baseLabel: "Med i grunddækningen",
  note: "Hos Tryg og If står mange af de højeste beløb kun på din egen police. Beløbene fra If er i 2025-niveau og fra GF i 2027-niveau, så de kan ikke sammenlignes krone for krone.",
  documents: {
    tryg: {
      edition: "Indbo, betingelser nr. 2012",
      href: "https://tryg.dk/dokumenter/privat/betingelser-indboforsikring.pdf",
    },
    if: {
      edition: "Indboforsikring, vilkår 6676-2, november 2026",
      href: "https://www.if.dk/globalassets/dk/files/privat/vilkar/indboforsikring.pdf",
    },
    gf: {
      edition: "Indboforsikring, betingelser nr. 36-3, december 2026",
      href: "https://cdn.gfforsikring.dk/gfforsikring/image/upload/cms/media/ah1n4z4z/betingelser-36-3-indboforsikring-december-2026.pdf",
    },
  },
  points: [
    {
      id: "cykeltyveri",
      topic: "Cykel",
      title: "Cyklen bliver stjålet",
      cells: {
        tryg: {
          status: "base",
          text: "Op til beløbet på policen. Du skal kende stelnummeret og melde tyveriet til politiet. Stod cyklen ude eller i en fælles cykelkælder, skal låsen være godkendt af Dansk Varefakta Nævn.",
          pages: "4 og 7",
        },
        if: {
          status: "base",
          text: "Op til beløbet på policen. Du skal kende stelnummeret. Stod cyklen ude eller i et ulåst rum, skal låsen være godkendt af Varefakta, og If kan bede om låsebeviset.",
          pages: "9 og 12",
        },
        gf: {
          status: "option",
          text: "Kun med tilvalget Cykler. Du skal kende stelnummeret. Stod cyklen ude eller i et ulåst rum, skal låsen være godkendt af Varefakta, og du skal sende låsebeviset.",
          pages: "7, 11 og 27-29",
        },
      },
    },
    {
      id: "cykelskade",
      topic: "Cykel",
      title: "Cyklen går i stykker, fx ved et styrt",
      cells: {
        tryg: {
          status: "option",
          text: "Kun med Udvidet cykel, som findes i to udgaver: én med fradrag for alder og én uden fradrag de første 5 år.",
          pages: "13",
        },
        if: {
          status: "option",
          text: "Kun med Cykelkasko. Slitage og ridser fra almindelig brug er ikke med.",
          pages: "28",
        },
        gf: {
          status: "option",
          text: "Kun med Cykelkasko. Fejl, der kun rammer fx motor eller batteri på en elcykel, er ikke med.",
          pages: "29-30",
        },
      },
    },
    {
      id: "cykelalder",
      topic: "Cykel",
      title: "Så meget af cyklens nypris får du",
      cells: {
        tryg: { text: "100 % det første år, 60 % i det femte år og 20 %, når cyklen er over 11 år.", pages: "15" },
        if: { text: "100 % det første år, 66 % i det femte år og 10 %, når cyklen er over 18 år.", pages: "20" },
        gf: { text: "100 % det første år, 66 % i det femte år og 10 %, når cyklen er over 18 år.", pages: "29" },
      },
    },
    {
      id: "roer",
      topic: "Vand og vejr",
      title: "Et vandrør springer læk",
      cells: {
        tryg: {
          status: "option",
          text: "Kun hvis Udstrømning af vand står på policen. Langsom udsivning er med, når røret er skjult.",
          pages: "9",
        },
        if: {
          status: "base",
          text: "Både udstrømning og udsivning fra installationer og fra beholdere på 20 liter eller mere.",
          pages: "15",
        },
        gf: {
          status: "base",
          text: "Pludselig udstrømning. Langsom udsivning er med, når røret er skjult.",
          pages: "8",
        },
      },
    },
    {
      id: "skybrud",
      topic: "Vand og vejr",
      title: "Skybrud oversvømmer boligen",
      cells: {
        tryg: {
          status: "option",
          text: "Kun hvis Vejrskade står på policen.",
          pages: "8",
        },
        if: {
          status: "base",
          text: "Dækket, når vandet ikke kan løbe normalt væk. I kældre og på loftet gælder et højeste beløb, som står på policen.",
          pages: "16",
        },
        gf: {
          status: "base",
          text: "Dækket med en selvrisiko på mindst 4.633 kr. I kælderrum i etagebyggeri dækkes højst 5 % af forsikringssummen.",
          pages: "8-9",
        },
      },
    },
    {
      id: "utaethed",
      topic: "Vand og vejr",
      title: "Regn siver ind gennem en utæthed",
      cells: {
        tryg: {
          status: "option",
          text: "Kun med Udvidet vandskade (hus og rækkehus) eller Boligdækning (lejlighed).",
          pages: "8 og 10-11",
        },
        if: {
          status: "base",
          text: "Dækket, når nedbøren trænger helt igennem tag eller ydervæg. Skade på grund af manglende vedligeholdelse er ikke med.",
          pages: "16",
        },
        gf: { status: "option", text: "Kun med tilvalget Udvidet vandskade. Skade på grund af manglende vedligeholdelse er ikke med, når du selv har pligten til at vedligeholde.", pages: "31-32" },
      },
    },
    {
      id: "havvand",
      topic: "Vand og vejr",
      title: "Oversvømmelse fra hav, fjord, sø eller å",
      cells: {
        tryg: { status: "excluded", text: "Undtaget i betingelserne.", pages: "8" },
        if: { status: "excluded", text: "Undtaget i betingelserne.", pages: "16" },
        gf: { status: "excluded", text: "Undtaget i betingelserne.", pages: "8" },
      },
    },
    {
      id: "uheld",
      topic: "Uheld og elektronik",
      title: "Du taber eller vælter noget",
      cells: {
        tryg: {
          status: "option",
          text: "Kun med Uheld. Elektriske apparater, smykker og skader, som et dyr har lavet, er ikke med.",
          pages: "9",
        },
        if: {
          status: "option",
          text: "Kun med Plusskade. Elektriske apparater, smykker, ure, lånte ting og skader, som et dyr har lavet, er ikke med.",
          pages: "26-27",
        },
        gf: {
          status: "option",
          text: "Kun med Pludselig skade. Højst 70.325 kr. pr. ting og en selvrisiko på 1.267 kr. Skader, som et dyr har lavet, er ikke med.",
          pages: "25-26",
        },
      },
    },
    {
      id: "elektronik",
      topic: "Uheld og elektronik",
      title: "Telefonen eller computeren går i stykker",
      cells: {
        tryg: {
          status: "option",
          text: "Kun med Udvidet elektronikskade. Funktionsfejl er med, når apparatet er under 4 år.",
          pages: "10",
        },
        if: {
          status: "option",
          text: "Kun med Udvidet elektronik. Funktionsfejl og visse pixelfejl er med de første 4 år.",
          pages: "27",
        },
        gf: {
          status: "option",
          text: "Kun med Elektronikforsikring, som gælder ting under 4 år. Selvrisikoen er 1.267 kr. Pixelfejl er ikke med.",
          pages: "24-25",
        },
      },
    },
    {
      id: "elektronikalder",
      topic: "Uheld og elektronik",
      title: "Så meget af telefonens nypris får du",
      cells: {
        tryg: { text: "100 % de første 2 år, 75 % i det tredje, 50 % i det fjerde, 25 % i det femte og derefter 10 %.", pages: "15" },
        if: {
          text: "100 % det første år, derefter 90, 70, 50 og 30 %, og 10 % efter 5 år. Med Udvidet elektronik er det 100 % de første 4 år.",
          pages: "19",
        },
        gf: {
          text: "100 % det første år, derefter 90, 70, 50 og 30 %, og 10 % efter 5 år. Med Elektronikforsikring er der intet fradrag for alder de første 4 år.",
          pages: "16 og 24-25",
        },
      },
    },
    {
      id: "bilindbrud",
      topic: "Tyveri",
      title: "Ting bliver stjålet fra bilen",
      cells: {
        tryg: {
          status: "base",
          text: "Bilen skal være låst. Ting, som tyve går efter, fx elektronik og tasker, skal ligge skjult i bagagerummet eller et lukket rum.",
          pages: "6",
        },
        if: {
          status: "base",
          text: "Der skal være tegn på opbrud. Elektronik og andre værdifulde ting må ikke kunne ses udefra og dækkes op til 29.346 kr. Uden tegn på opbrud dækkes op til 7.370 kr. fra en låst bil.",
          pages: "13",
        },
        gf: {
          status: "base",
          text: "Der skal være tegn på opbrud. Elektronik og andre særlige ting må ikke kunne ses udefra og dækkes op til 44.477 kr. Uden tegn på opbrud dækkes op til 6.998 kr. fra en låst bil.",
          pages: "11",
        },
      },
    },
    {
      id: "smykker",
      topic: "Tyveri",
      title: "Smykker bliver stjålet ved indbrud",
      cells: {
        tryg: {
          status: "base",
          text: "Op til beløbet på policen. Boligen skal være forsvarligt låst. Smykker i garage, udhus eller kælderrum i etagebyggeri er ikke med.",
          pages: "4 og 6",
        },
        if: {
          status: "base",
          text: "Op til beløbet på policen. Smykker i garage, udhus eller kælderrum i etagebyggeri er ikke med.",
          pages: "11-12",
        },
        gf: {
          status: "base",
          text: "Op til 10 % af forsikringssummen. Smykker i garage, udhus eller kælderrum i etagebyggeri er ikke med.",
          pages: "6 og 11",
        },
      },
    },
    {
      id: "kontanter",
      topic: "Tyveri",
      title: "Kontanter bliver stjålet ved indbrud",
      cells: {
        tryg: { status: "base", text: "Op til beløbet på policen. Ikke fra garage, udhus eller kælderrum i etagebyggeri.", pages: "4 og 6" },
        if: { status: "base", text: "Op til 29.346 kr. Ikke fra garage, udhus eller kælderrum i etagebyggeri.", pages: "11-12" },
        gf: { status: "base", text: "Op til 29.784 kr. Ikke fra garage, udhus eller kælderrum i etagebyggeri.", pages: "6 og 11" },
      },
    },
    {
      id: "kaelder",
      topic: "Tyveri",
      title: "Indbrud i kælderrum, loft, garage eller udhus",
      cells: {
        tryg: {
          status: "base",
          text: "Elektronik og andre ting, som tyve går efter, er med, når rummet er forsvarligt låst. For kælder- og loftsrum gælder et højeste beløb, som står på policen.",
          pages: "4 og 6",
        },
        if: {
          status: "base",
          text: "Almindelige ting er med op til beløbet på policen. Elektronik, ure og andre særligt værdifulde ting er ikke med.",
          pages: "12",
        },
        gf: {
          status: "base",
          text: "Almindelige ting er med op til 5 % af forsikringssummen ved indbrud. Elektronik, ure og andre særlige ting er ikke med.",
          pages: "11",
        },
      },
    },
    {
      id: "rejse",
      topic: "Rejse og familie",
      title: "Dine ting på rejse i udlandet",
      cells: {
        tryg: { status: "option", text: "Kun med Bagageskade, som gælder de første 90 dage.", pages: "4 og 12" },
        if: { status: "base", text: "De første 3 måneder og op til beløbet på policen.", pages: "6 og 17" },
        gf: { status: "base", text: "De første 3 måneder og op til 10 % af forsikringssummen.", pages: "13" },
      },
    },
    {
      id: "krisehjaelp",
      topic: "Rejse og familie",
      title: "Psykolog efter en voldsom oplevelse",
      cells: {
        tryg: { status: "base", text: "Op til 10 timer, fx efter indbrud, overfald eller dødsfald i den nærmeste familie.", pages: "8" },
        if: { status: "base", text: "Op til 10 timer, fx efter indbrud, overfald eller dødsfald i den nærmeste familie.", pages: "26" },
        gf: { status: "notMentioned", text: "Vi har ikke fundet krisehjælp i betingelserne for indbo.", pages: "1-37" },
      },
    },
    {
      id: "udeboende",
      topic: "Rejse og familie",
      title: "Børn, der er flyttet hjemmefra",
      cells: {
        tryg: { status: "base", text: "Børn under 18 år er med.", pages: "3" },
        if: { status: "base", text: "Børn under 18 år er med, når de ikke bor med en kæreste eller har egne børn hos sig.", pages: "5" },
        gf: {
          status: "base",
          text: "Ugifte børn under 18 år er med, når de ikke bor med en kæreste, har egne børn hos sig eller har en anden forsikring. Et tilvalg dækker, til barnet er 26 år.",
          pages: "4 og 30-31",
        },
      },
    },
  ],
};

const CAR: TermsType = {
  id: "bil",
  label: "Bilforsikring",
  baseLabel: "Med i kasko",
  note: "Punkterne gælder en bil med kasko, medmindre andet står. Beløbene fra If er i 2024-niveau og fra GF i 2026-niveau. Hos Tryg står de fleste beløb kun på din egen police.",
  documents: {
    tryg: {
      edition: "Personbil privat, betingelser nr. 2409",
      href: "https://tryg.dk/dokumenter/privat/betingelser-bilforsikring.pdf",
    },
    if: {
      edition: "Bilforsikring, vilkår 8815-1, november 2026",
      href: "https://www.if.dk/globalassets/dk/files/privat/vilkar/bilforsikring.pdf",
    },
    gf: {
      edition: "Bilforsikring, betingelser nr. 11-23, september 2026",
      href: "https://cdn.gfforsikring.dk/gfforsikring/image/upload/cms/media/2see1tps/betingelser-11-23-2026.pdf",
    },
  },
  points: [
    {
      id: "delkasko",
      topic: "Dækning og værdi",
      title: "Det betyder delkasko",
      cells: {
        tryg: { text: "Dækker, hvis bilen bliver totalskadet, stjålet eller røvet.", pages: "5" },
        if: { text: "Vi har ikke fundet delkasko i betingelserne.", pages: "1-47" },
        gf: {
          text: "Dækker blandt andet tyveri, brand, glasskader og ting, der falder ned på bilen. Påkørsel, væltning og hærværk er ikke med.",
          pages: "10-11",
        },
      },
    },
    {
      id: "nyvaerdi",
      topic: "Dækning og værdi",
      title: "En næsten ny bil får en stor skade",
      cells: {
        tryg: {
          status: "base",
          text: "Du får prisen på en ny bil det første år, når reparationen koster over 50 % af nyværdien. Bilen skal have været helt ny, da forsikringen blev købt. Med Værdigaranti kan du få nyværdien i op til 2 år, men kun ved tyveri og totalskade. Leasede biler er ikke med.",
          pages: "11 og 17",
        },
        if: {
          status: "base",
          text: "Du får prisen på en ny bil det første år, når reparationen koster over 50 % af nyværdien. Bilen skal have været helt ny, da forsikringen begyndte. Leasede biler er kun med, hvis Leasingbil retur er valgt.",
          pages: "19 og 31",
        },
        gf: {
          status: "base",
          text: "Du får prisen på en ny bil det første år, når reparationen koster over 50 % af nyværdien. Leasede biler er ikke med.",
          pages: "12",
        },
      },
    },
    {
      id: "vaerdiforringelse",
      topic: "Dækning og værdi",
      title: "Bilen er mindre værd efter en reparation",
      cells: {
        tryg: { status: "notMentioned", text: "Vi har ikke fundet noget om tab af handelsværdi efter en reparation.", pages: "1-23" },
        if: { status: "excluded", text: "Tab af handelsværdi bliver ikke erstattet.", pages: "18" },
        gf: {
          status: "option",
          text: "Kun med Værdiforringelse: 10 % af reparationens pris, når den koster mindst 14.567 kr. Højst 43.696 kr.",
          pages: "12 og 17",
        },
      },
    },
    {
      id: "glas",
      topic: "Selvrisiko",
      title: "Lavere selvrisiko ved skade på ruder",
      cells: {
        tryg: {
          status: "option",
          text: "Med Glas betaler du ingen selvrisiko, når ruden kan repareres. Ny forrude har en særlig selvrisiko, som står på policen.",
          pages: "10",
        },
        if: {
          status: "option",
          text: "Med Udvidet glas betaler du ingen selvrisiko, når ruden kan repareres, og 1.642 kr., når den skal skiftes.",
          pages: "23-24",
        },
        gf: {
          status: "option",
          text: "Med Udvidet glas betaler du ingen selvrisiko, når glasset kan repareres, og 1.775 kr., når det skal skiftes. Reparation af forruden er uden selvrisiko også uden tilvalget.",
          pages: "13-14 og 24",
        },
      },
    },
    {
      id: "parkering",
      topic: "Selvrisiko",
      title: "Ingen selvrisiko ved parkeringsskade",
      cells: {
        tryg: { status: "option", text: "Med Parkeringsskade, når bilen er lovligt parkeret, og du ikke ved, hvem der gjorde det.", pages: "10" },
        if: { status: "option", text: "Med Parkeringsskade, når bilen er lovligt parkeret, og du ikke ved, hvem der gjorde det.", pages: "33" },
        gf: { status: "option", text: "Med Parkeringsskade, når bilen er lovligt parkeret, og du ikke ved, hvem der gjorde det.", pages: "14" },
      },
    },
    {
      id: "friskade",
      topic: "Selvrisiko",
      title: "Ingen selvrisiko ved brand, tyveri og hærværk",
      cells: {
        tryg: {
          status: "option",
          text: "Med Nulselvrisiko. Gælder også hærværk på kun din bil, og når mår, mus eller rotter har været i bilen.",
          pages: "10",
        },
        if: { status: "option", text: "Med Friskade. Hærværk er kun med, når det rammer mindst 2 biler samme sted.", pages: "32 og 46" },
        gf: { status: "option", text: "Med Friskade. Hærværk er kun med, når det rammer mindst 3 biler.", pages: "13" },
      },
    },
    {
      id: "dyr",
      topic: "Selvrisiko",
      title: "Ingen selvrisiko, når du rammer et dyr",
      cells: {
        tryg: { status: "option", text: "Er en del af Nulselvrisiko.", pages: "10" },
        if: { status: "option", text: "Er sit eget tilvalg: Påkørsel af dyr.", pages: "33" },
        gf: { status: "option", text: "Er en del af Friskade.", pages: "13" },
      },
    },
    {
      id: "unge",
      topic: "Selvrisiko",
      title: "Ekstra selvrisiko for unge førere",
      cells: {
        tryg: { text: "Vi har ikke fundet en særlig regel for unge i betingelserne. Se efter på policen.", pages: "1-23" },
        if: {
          text: "Mindst 8.758 kr., når føreren er under 24 år. Gælder ikke forsikringstageren og dennes partner. Kan fjernes med Unge bilister.",
          pages: "10-11 og 29",
        },
        gf: {
          text: "7.282 kr. oven i den aftalte, når du låner bilen ud til en fører under 26 år. Kan fjernes med et tilvalg.",
          pages: "20-21 og 23",
        },
      },
    },
    {
      id: "ladekabel",
      topic: "Elbil og motor",
      title: "Skade på elbilens ladekabel",
      cells: {
        tryg: {
          status: "option",
          text: "Kun med El- og hybridbil dækning, som også gælder din egen ladestander.",
          pages: "6 og 8-9",
        },
        if: { status: "base", text: "Kablet er med, når det kun bruges til bilen. Ladestander er ikke nævnt.", pages: "16" },
        gf: { status: "base", text: "Kablet er med, og du betaler ingen selvrisiko. Ladestander er ikke nævnt.", pages: "9 og 23" },
      },
    },
    {
      id: "motor",
      topic: "Elbil og motor",
      title: "Motoren eller gearkassen bryder sammen",
      cells: {
        tryg: {
          status: "option",
          text: "Kun med Motorskade. Bilen skal være under 8 år, have kørt under 175.000 km og være serviceret efter forskrifterne.",
          pages: "6 og 13-14",
        },
        if: {
          status: "option",
          text: "Kun med Mekanisk skade, som ophører, efter at bilen er blevet 7 år eller har kørt 125.000 km. Højst 25.000 kr. om året og en selvrisiko på 2.737 kr.",
          pages: "17, 36 og 38",
        },
        gf: {
          status: "excluded",
          text: "Skader, der kun opstår i mekaniske eller elektriske dele, er undtaget. Leasingpakken har en særlig regel ved aflevering.",
          pages: "9 og 18",
        },
      },
    },
    {
      id: "fejltankning",
      topic: "Elbil og motor",
      title: "Du tanker forkert",
      cells: {
        tryg: {
          status: "option",
          text: "Kun med Fejltankningsforsikring, som dækker tømning og rensning. Motorskade, fordi du kørte videre, er ikke med.",
          pages: "6 og 12",
        },
        if: { status: "excluded", text: "Undtaget i betingelserne.", pages: "17" },
        gf: { status: "excluded", text: "Undtaget i betingelserne.", pages: "9" },
      },
    },
    {
      id: "noegle",
      topic: "Hjælp og nøgler",
      title: "Du mister bilnøglen",
      cells: {
        tryg: { status: "option", text: "Kun med Nøgleforsikring: én ny nøgle, også hvis du selv har tabt den.", pages: "12" },
        if: { status: "notMentioned", text: "Vi har ikke fundet noget om at erstatte en mistet nøgle.", pages: "1-47" },
        gf: {
          status: "excluded",
          text: "Tabte og glemte nøgler er ikke med. Bliver nøglen stjålet, kan omkodning af låsen være dækket.",
          pages: "9",
        },
      },
    },
    {
      id: "vejhjaelp",
      topic: "Hjælp og nøgler",
      title: "Vejhjælp i Danmark",
      cells: {
        tryg: { status: "option", text: "Kun med Tryg Vejhjælp. Gælder også 25 km ind i Sverige og Tyskland.", pages: "7-8" },
        if: { status: "option", text: "Kun med Vejhjælp. Kommer hjælpen ikke inden for en time, kan du normalt få årets betaling for vejhjælp tilbage.", pages: "24-25" },
        gf: { status: "notMentioned", text: "Vi har ikke fundet vejhjælp i Danmark i betingelserne.", pages: "1-30" },
      },
    },
    {
      id: "udland",
      topic: "Hjælp og nøgler",
      title: "Redning, når du kører i udlandet",
      cells: {
        tryg: { status: "base", text: "Gælder også med delkasko. De fulde regler står i et særskilt dokument.", pages: "7" },
        if: { status: "base", text: "Gælder for biler op til 3.500 kg. De fulde regler står i et særskilt dokument.", pages: "18" },
        gf: { status: "base", text: "Gælder også med delkasko, for biler op til 3.500 kg. De fulde regler står i et særskilt dokument.", pages: "13" },
      },
    },
    {
      id: "laanebil",
      topic: "Hjælp og nøgler",
      title: "Bil, mens din egen er på værksted",
      cells: {
        tryg: {
          status: "base",
          text: "Et af Trygs værksteder stiller en lånebil til rådighed under reparationen, op til 100 km i døgnet.",
          pages: "16",
        },
        if: {
          status: "option",
          text: "Med Vejhjælp kan du leje en lille bil for 218 kr. pr. dag (328 kr. for førere under 21 år), når bilen ikke kan repareres på stedet.",
          pages: "26",
        },
        gf: {
          status: "excluded",
          text: "Erstatningsbil er undtaget. Tilvalget Bilafsavn giver et beløb, men kun ved tyveri og totalskade.",
          pages: "9 og 18",
        },
      },
    },
    {
      id: "foerer",
      topic: "Skader og regler",
      title: "Føreren kommer selv til skade",
      cells: {
        tryg: { status: "option", text: "Kun med Førerdækning.", pages: "5" },
        if: { status: "option", text: "Kun med Førerdækning.", pages: "21-22" },
        gf: {
          status: "option",
          text: "Førerplads gælder, når din bil er det eneste motorkøretøj i uheldet. Autoulykke gælder også ved uheld med andre og for op til 8 passagerer.",
          pages: "14-16",
        },
      },
    },
    {
      id: "vaerksted",
      topic: "Skader og regler",
      title: "Hvem vælger værkstedet?",
      cells: {
        tryg: { text: "Tryg har ret til at anvise værkstedet.", pages: "16" },
        if: { text: "If har ret til at anvise værkstedet.", pages: "9" },
        gf: { text: "Du vælger som udgangspunkt selv. GF kan bestemme det, når de finder det nødvendigt.", pages: "11" },
      },
    },
    {
      id: "kilometer",
      topic: "Skader og regler",
      title: "Du har kørt flere kilometer end aftalt",
      cells: {
        tryg: { text: "Tryg kan kræve en del af erstatningen tilbage. Ved skade på andre højst 50.000 kr.", pages: "18-19" },
        if: { text: "Erstatningen bliver sat ned i forhold til den pris, du skulle have betalt. Ved skade på andre højst 43.518 kr.", pages: "12" },
        gf: { text: "Erstatningen bliver sat ned i forhold til den pris, du skulle have betalt. Højst 46.829 kr. pr. skade.", pages: "21-22" },
      },
    },
  ],
};

export const TERMS_TYPES: readonly TermsType[] = [HOME, CAR];

/** The point's cover sits in different places at these insurers, e.g. base cover and optional cover. */
export function statusDiffers(point: TermsPoint, insurers: readonly InsurerId[]): boolean {
  return new Set(insurers.map((id) => point.cells[id].status)).size > 1;
}
