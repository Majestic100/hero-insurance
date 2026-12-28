import { INSURANCE_TYPE_INFO, INSURANCE_TYPES, type InsuranceType } from "./forms/insurance-types";

/** A table with one text per column in every row. */
export type LandingPageTable = {
  title: string;
  /** The name of the first column. */
  rowHeader: string;
  columns: readonly string[];
  rows: readonly { label: string; cells: readonly string[] }[];
};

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
  };
  /** Links to related pages in a sentence or two, as [anchor](/path). */
  readMore?: string;
  priceFactors: { title: string; items: readonly string[] };
  /** A table after the coverage section, with short subsections below it. Texts may hold [anchor](/path) links. */
  details?: { table: LandingPageTable; sections: readonly { title: string; text: string }[] };
  faq: readonly { question: string; answer: string }[];
  /**
   * The license plate check (components/marketing/plate-check.tsx) as the
   * hero's action and again at the bottom, instead of a "Få tilbud" button.
   * The car page uses it for both search and Meta ads (owner, 2026-12-14).
   */
  plateCheck?: boolean;
  /** "Det skal du bruge": what the visitor needs at hand for the form. */
  checklist?: { title: string; intro: string; items: readonly { title: string; text: string }[] };
};

export const LANDING_PAGES = {
  car: {
    insuranceType: "car",
    path: "/bilforsikring",
    metaTitle: "Bilforsikring: få op til 3 tilbud",
    metaDescription:
      "Få op til 3 tilbud på bilforsikring. Skriv din nummerplade, så finder vi bilen. Sammenlign pris og dækning. Gratis og uforpligtende.",
    heading: "Få tilbud på din bilforsikring",
    intro:
      "Skriv din nummerplade, så henter vi bilens oplysninger i Motorregistret. Svar på få spørgsmål, så giver op til 3 forsikringsselskaber og formidlere dig et tilbud.",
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
          title: "Tilvalg",
          text: "Fx vejhjælp, glasskade, førerpladsdækning og lånebil. Hvad der er med som standard, varierer fra selskab til selskab.",
        },
      ],
    },
    readMore:
      "Har du lige købt bil? Læs om [forsikring til ny bil](/forsikring-til-ny-bil), eller se, [hvad en elbilforsikring dækker](/elbilforsikring). Har du campingvogn eller autocamper, kan du få tilbud på en [campingforsikring](/campingforsikring) i samme formular.",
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
    ],
  },
  home_contents: {
    insuranceType: "home_contents",
    path: "/indboforsikring",
    metaTitle: "Indboforsikring: få op til 3 tilbud",
    metaDescription:
      "Få op til 3 tilbud på indboforsikring, uanset om du bor til leje eller ejer. Sammenlign pris og dækning. Gratis og uforpligtende.",
    heading: "Få tilbud på din indboforsikring",
    intro:
      "Indboforsikringen dækker dine ting derhjemme, uanset om du bor til leje eller ejer. Skriv din adresse, og svar på få spørgsmål.",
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
    readMore:
      "Bor du i lejlighed, så læs om [lejlighedsforsikring](/lejlighedsforsikring). Ejer du et hus, dækkes selve bygningen af en [husforsikring](/husforsikring). Er I lige flyttet sammen, så læs om [forsikring ved sammenflytning](/forsikring-ved-sammenflytning).",
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Hvor meget dit indbo er værd (forsikringssummen)",
        "Boligens størrelse og type",
        "Hvor du bor",
        "Hvor mange I er i husstanden",
        "Hvor stor en selvrisiko du vælger",
      ],
    },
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
    ],
  },
  house: {
    insuranceType: "house",
    path: "/husforsikring",
    metaTitle: "Husforsikring: få op til 3 tilbud",
    metaDescription:
      "Få op til 3 tilbud på husforsikring. Skriv adressen, så henter vi husets data i BBR. Sammenlign pris og dækning. Gratis og uforpligtende.",
    heading: "Få tilbud på din husforsikring",
    intro:
      "Skriv husets adresse, så henter vi boligareal, byggeår og tagtype i BBR. Du kan altid rette tallene, før du sender.",
    coverage: {
      title: "Hvad dækker en husforsikring?",
      answer:
        "En husforsikring dækker selve bygningen ved fx brand, storm, skybrud og indbrud. Dækning mod svamp og insektangreb indgår typisk, mens skjulte rør og stikledninger ofte er et tilvalg. Dine ting i huset er ikke med. De dækkes af en [indboforsikring](/indboforsikring), som du kan få tilbud på i samme formular.",
      items: [
        {
          title: "Bygningen",
          text: "Skader på huset ved fx brand, storm, skybrud og indbrud. Kræves som regel, hvis huset har lån.",
        },
        {
          title: "Rør og installationer",
          text: "Skjulte rør og stikledninger er ofte et tilvalg. Skader på dem kan være dyre at udbedre.",
        },
        {
          title: "Svamp og insekter",
          text: "Dækning mod svamp og insektangreb indgår typisk i en husforsikring.",
        },
      ],
    },
    readMore:
      "Skal du købe hus, kan en [ejerskifteforsikring til køber](/ejerskifteforsikring) dække skjulte fejl, som ikke står i tilstandsrapporten. Læs også om [forsikring ved boligkøb](/forsikring-ved-boligkoeb).",
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Husets størrelse og byggeår",
        "Tagtype (fx tegl, strå eller tagpap)",
        "Hvor huset ligger",
        "Hvilke tilvalg du vælger, fx rør og stikledninger",
        "Hvor stor en selvrisiko du vælger",
      ],
    },
    faq: [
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
    ],
  },
  accident_health: {
    insuranceType: "accident_health",
    path: "/ulykkesforsikring",
    metaTitle: "Ulykkesforsikring: få op til 3 tilbud",
    metaDescription:
      "Få tilbud på ulykkesforsikring til dig og din familie. Se, hvad den dækker ved varigt mén efter en ulykke. Gratis og uforpligtende.",
    heading: "Få tilbud på ulykkesforsikring",
    intro:
      "En ulykkesforsikring giver dig et beløb, hvis du kommer til skade og får varigt mén. Svar på få spørgsmål, så giver op til 3 forsikringsselskaber og formidlere dig et tilbud. Vi spørger aldrig om dit helbred.",
    coverage: {
      title: "Hvad dækker en ulykkesforsikring?",
      answer:
        "En ulykkesforsikring udbetaler et engangsbeløb, hvis en ulykke giver dig varigt mén. Beløbet afhænger af méngraden og den forsikringssum, du har valgt. Mange forsikringer dækker også tandskader og behandling efter en ulykke. Behandling ved sygdom hører typisk til i en [sundhedsforsikring](/sundhedsforsikring), som er en forsikring for sig.",
      items: [
        {
          title: "Varigt mén",
          text: "Et engangsbeløb, hvis en ulykke giver dig varige følger. Beløbet afhænger af méngraden og din forsikringssum.",
        },
        {
          title: "Fritid og arbejde",
          text: "Arbejdsskader dækkes af arbejdsgiverens forsikring. En privat ulykkesforsikring dækker typisk i fritiden og ofte også i arbejdstiden.",
        },
        {
          title: "Behandling",
          text: "Mange forsikringer dækker også fx tandskader og udgifter til behandling efter en ulykke.",
        },
      ],
    },
    readMore:
      "Et beløb til familien, hvis du dør, hører til i en [livsforsikring](/livsforsikring). Du kan få tilbud på ulykkes-, sundheds- og livsforsikring i samme formular.",
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Hvor høj en forsikringssum du vælger",
        "Din alder",
        "Dit arbejde (fx kontor eller fysisk arbejde)",
        "Om forsikringen også gælder i arbejdstiden",
        "Om flere i familien skal med",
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
    ],
  },
  health: {
    insuranceType: "health",
    path: "/sundhedsforsikring",
    metaTitle: "Sundhedsforsikring: få op til 3 tilbud",
    metaDescription:
      "Få tilbud på sundhedsforsikring til dig og din familie. Sammenlign dækning og pris hos forsikringsselskaber og formidlere. Gratis og uforpligtende.",
    heading: "Få tilbud på sundhedsforsikring",
    intro:
      "En sundhedsforsikring betaler for behandling, fx hos fysioterapeut, psykolog eller på privathospital, så du ikke skal vente så længe. Svar på få spørgsmål, så giver op til 3 forsikringsselskaber og formidlere dig et tilbud. Vi spørger aldrig om dit helbred.",
    coverage: {
      title: "Hvad dækker en sundhedsforsikring?",
      answer:
        "En sundhedsforsikring betaler typisk for behandling hos fysioterapeut, kiropraktor og psykolog og ofte også for undersøgelse og operation på privathospital. Formålet er, at du kommer hurtigere til. Dækningen varierer fra selskab til selskab, og det står i betingelserne, hvilke behandlinger der er med, og hvor meget forsikringen betaler.",
      items: [
        {
          title: "Behandling",
          text: "Typisk fysioterapeut, kiropraktor, psykolog og andre behandlere, ofte uden henvisning fra lægen.",
        },
        {
          title: "Operation og undersøgelse",
          text: "Mange forsikringer dækker undersøgelse og operation på privathospital, så du kommer hurtigere til.",
        },
        {
          title: "Tilvalg",
          text: "Du kan ofte få ulykke og kritisk sygdom med på samme forsikring.",
        },
      ],
    },
    readMore:
      "Får du varigt mén efter en ulykke, er det en [ulykkesforsikring](/ulykkesforsikring), der udbetaler et beløb. Et beløb til familien, hvis du dør, hører til i en [livsforsikring](/livsforsikring).",
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Hvad forsikringen skal dække",
        "Din alder",
        "Om flere i familien skal med",
        "Om du har sundhedsforsikring gennem dit arbejde",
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
        question: "Koster det noget at få tilbud?",
        answer:
          "Nej. Det er gratis, og du bestemmer selv, om du vil tage imod et af tilbuddene.",
      },
    ],
  },
  travel: {
    insuranceType: "travel",
    path: "/rejseforsikring",
    metaTitle: "Rejseforsikring: få op til 3 tilbud",
    metaDescription:
      "Få tilbud på rejseforsikring til en enkelt rejse eller hele året, i Europa eller hele verden. Sammenlign dækning og pris. Gratis og uforpligtende.",
    heading: "Få tilbud på din rejseforsikring",
    intro:
      "Vælg, om du rejser én gang eller flere gange om året, hvor du skal hen, og hvem der skal med. Så giver op til 3 forsikringsselskaber og formidlere dig et tilbud.",
    coverage: {
      title: "Hvad dækker en rejseforsikring?",
      answer:
        "En rejseforsikring dækker typisk behandling og hjemtransport, hvis du bliver syg eller kommer til skade på rejsen. Den kan også dække mistet bagage og udgifter ved forsinkelse. Afbestilling er ofte et tilvalg. Du kan vælge en forsikring til en enkelt rejse eller til hele året, og til Europa eller hele verden.",
      items: [
        {
          title: "Sygdom og hjemtransport",
          text: "Behandling og hjemtransport, hvis du bliver syg eller kommer til skade på rejsen. Det blå sygesikringskort dækker kun en del, fx ikke hjemtransport.",
        },
        {
          title: "Bagage og forsinkelse",
          text: "Mistet eller beskadiget bagage, og udgifter hvis fly eller bagage bliver forsinket.",
        },
        {
          title: "Afbestilling",
          text: "Et tilvalg, der dækker, hvis du må aflyse rejsen, fx på grund af sygdom.",
        },
      ],
    },
    readMore:
      "Nogle [indboforsikringer](/indboforsikring) har rejsedækning med. Behandling herhjemme, fx hos en fysioterapeut, hører til i en [sundhedsforsikring](/sundhedsforsikring).",
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Helårs- eller enkeltrejseforsikring",
        "Europa eller hele verden",
        "Hvor mange der skal være dækket",
        "Om du vælger afbestillingsforsikring",
        "Din alder",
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
        answer:
          "En helårsrejseforsikring dækker alle dine rejser i et år, typisk med en grænse for, hvor længe hver rejse må vare. En enkeltrejseforsikring dækker kun den ene rejse.",
      },
      {
        question: "Hvad med det blå sygesikringskort?",
        answer:
          "Det dækker nødvendig behandling på offentlige hospitaler i EU, men ikke fx hjemtransport. Det kan en rejseforsikring dække.",
      },
    ],
  },
  holiday_home: {
    insuranceType: "holiday_home",
    path: "/fritidshusforsikring",
    metaTitle: "Sommerhusforsikring: få tilbud på dit fritidshus",
    brandInTitle: false,
    metaDescription:
      "Få op til 3 tilbud på sommerhusforsikring til dit sommerhus eller kolonihavehus. Skriv adressen, så henter vi data i BBR.",
    heading: "Få tilbud på forsikring til dit fritidshus",
    intro:
      "Skriv fritidshusets adresse, så henter vi areal, byggeår og tagtype i BBR. Du kan altid rette tallene, før du sender.",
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
    readMore:
      "Skal du købe eller sælge sommerhus? Læs om [ejerskifteforsikring til køber og sælger](/ejerskifteforsikring).",
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Husets størrelse og byggeår",
        "Tagtype, især stråtag",
        "Hvor huset ligger, fx tæt på vandet",
        "Om du lejer huset ud",
        "Hvor stor en selvrisiko du vælger",
      ],
    },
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
    ],
  },
  motorcycle_atv_moped: {
    insuranceType: "motorcycle_atv_moped",
    path: "/mc-forsikring",
    metaTitle: "MC-forsikring: få tilbud på MC, ATV og knallert",
    brandInTitle: false,
    metaDescription:
      "Få tilbud på forsikring til motorcykel, ATV eller knallert. Skriv nummerpladen, så henter vi køretøjets data. Gratis og uforpligtende.",
    heading: "Få tilbud på forsikring til MC, ATV eller knallert",
    intro:
      "Skriv nummerpladen, så henter vi køretøjets oplysninger i Motorregistret. Svar på få spørgsmål, så giver op til 3 forsikringsselskaber og formidlere dig et tilbud.",
    coverage: {
      title: "Hvad dækker en MC-forsikring?",
      answer:
        "En MC-forsikring består af en lovpligtig ansvarsforsikring og en frivillig kaskoforsikring. Ansvarsforsikringen dækker skader, du laver på andre med din motorcykel, ATV eller knallert på offentlig vej. Kaskoforsikringen dækker skader på dit eget køretøj, fx ved uheld, brand og tyveri. Dækning af fører, hjelm og beklædning er typisk tilvalg.",
      items: [
        {
          title: "Ansvarsforsikring",
          text: "Lovpligtig for motorcykler, ATV'er og knallerter på offentlig vej. Dækker skader, du laver på andre.",
        },
        {
          title: "Kaskoforsikring",
          text: "Frivillig. Dækker skader på dit eget køretøj, fx ved uheld, brand og tyveri.",
        },
        {
          title: "Tilvalg",
          text: "Fx førerulykkesdækning og dækning af beklædning og hjelm.",
        },
      ],
    },
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Køretøjets type, alder og værdi",
        "Din alder og erfaring",
        "Antal år uden skader",
        "Hvor du bor",
        "Hvor stor en selvrisiko du vælger",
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
        question: "Kører jeg kun om sommeren?",
        answer:
          "Nogle selskaber tilbyder sæsonforsikring eller rabat ved afmelding om vinteren. Spørg, når du får tilbud.",
      },
    ],
  },
  boat: {
    insuranceType: "boat",
    path: "/baadforsikring",
    metaTitle: "Bådforsikring: få op til 3 tilbud",
    metaDescription:
      "Få op til 3 tilbud på bådforsikring til sejlbåd, motorbåd eller speedbåd. Sammenlign pris og dækning. Gratis og uforpligtende.",
    heading: "Få tilbud på din bådforsikring",
    intro:
      "Fortæl os om din båd, hvor den ligger, og hvor du sejler. Så giver op til 3 forsikringsselskaber og formidlere dig et tilbud.",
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
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Bådens type, længde, værdi og alder",
        "Motorens størrelse",
        "Hvor båden ligger (havn, trailer eller land)",
        "Hvor du sejler",
        "Hvor stor en selvrisiko du vælger",
      ],
    },
    faq: [
      {
        question: "Skal min båd forsikres?",
        answer:
          "Ansvarsforsikring er lovpligtig for motorbåde, der kan sejle hurtigt, og mange havne kræver den. Kasko er frivillig.",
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
    ],
  },
  caravan: {
    insuranceType: "caravan",
    path: "/campingforsikring",
    metaTitle: "Campingforsikring: tilbud på campingvogn og autocamper",
    brandInTitle: false,
    metaDescription:
      "Få op til 3 tilbud på forsikring til campingvogn, autocamper eller teltvogn. Sammenlign pris og dækning. Gratis og uforpligtende.",
    heading: "Få tilbud på forsikring til din campingvogn",
    intro:
      "Skriv nummerpladen, så henter vi oplysningerne i Motorregistret. Fortæl, hvad den er værd, og hvilken dækning du ønsker.",
    coverage: {
      title: "Hvad dækker en campingforsikring?",
      answer:
        "En campingforsikring dækker typisk skader på selve campingvognen, autocamperen eller teltvognen, fx ved uheld, storm, brand og tyveri. En autocamper skal også have en lovpligtig ansvarsforsikring. En campingvogn er dækket af ansvaret på bilens [bilforsikring](/bilforsikring), når den er koblet til. Dine ting i vognen kan kræve en ekstra dækning.",
      items: [
        {
          title: "Kasko",
          text: "Skader på selve vognen, fx ved uheld, storm, brand og tyveri.",
        },
        {
          title: "Ansvar",
          text: "En autocamper skal have lovpligtig ansvarsforsikring. For en campingvogn dækker bilens ansvarsforsikring, når den er koblet til.",
        },
        {
          title: "Indbo i vognen",
          text: "Dine ting i vognen. Tjek, om din indboforsikring dækker dem, eller om du skal vælge en dækning til.",
        },
      ],
    },
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Vognens type, årgang og værdi",
        "Om den står fast på en campingplads",
        "Hvilken dækning du vælger",
        "Hvor stor en selvrisiko du vælger",
      ],
    },
    faq: [
      {
        question: "Er min campingvogn dækket af bilforsikringen?",
        answer:
          "Bilens ansvarsforsikring dækker skader, campingvognen laver på andre, når den er koblet til. Skader på selve campingvognen kræver en kaskoforsikring.",
      },
      {
        question: "Står vognen fast på en campingplads?",
        answer:
          "Fortæl det, når du beder om tilbud. Det påvirker både pris og dækning.",
      },
      {
        question: "Kan jeg få tilbud på en autocamper?",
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
      "Få tilbud på syge-, livs- og ansvarsforsikring til din hund, kat eller hest. Sammenlign dækning og pris. Gratis og uforpligtende.",
    heading: "Få tilbud på forsikring til dit dyr",
    intro:
      "Fortæl os om dit dyr, og hvad du vil have dækket. Så giver op til 3 forsikringsselskaber og formidlere dig et tilbud.",
    coverage: {
      title: "Hvad dækker en dyreforsikring?",
      answer:
        "En dyreforsikring til hund, kat eller hest kan bestå af flere dele. Sygeforsikringen dækker dyrlægeregninger ved sygdom og skader. Livsforsikringen udbetaler et beløb, hvis dyret dør eller må aflives. Ansvarsforsikringen er lovpligtig for hunde og dækker skader, dyret laver på andre personer og deres ting.",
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
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Dyrets art, race og alder",
        "Hvilke dækninger du vælger",
        "Hvor stor en selvrisiko du vælger",
        "Hvor du bor",
      ],
    },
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
    ],
  },
  life: {
    insuranceType: "life",
    path: "/livsforsikring",
    metaTitle: "Livsforsikring: få op til 3 tilbud",
    metaDescription:
      "Få tilbud på livsforsikring, der sikrer din familie eller dit boliglån, hvis du dør. Sammenlign dækning og pris. Gratis og uforpligtende.",
    heading: "Få tilbud på livsforsikring",
    intro:
      "En livsforsikring udbetaler et beløb til dine efterladte, hvis du dør. Vælg beløbet, og hvad forsikringen skal sikre. Vi spørger aldrig om dit helbred.",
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
    readMore:
      "Varigt mén efter en ulykke hører til i en [ulykkesforsikring](/ulykkesforsikring). Har du lige købt bolig med lån, så læs om [forsikring ved boligkøb](/forsikring-ved-boligkoeb).",
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Hvor stort beløbet er",
        "Din alder",
        "Dit arbejde",
        "Dit helbred, som selskabet spørger dig om selv",
      ],
    },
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
    ],
  },
  change_of_ownership: {
    insuranceType: "change_of_ownership",
    path: "/ejerskifteforsikring",
    metaTitle: "Ejerskifteforsikring: tilbud til køber og sælger",
    brandInTitle: false,
    metaDescription:
      "Få tilbud på ejerskifteforsikring som køber eller sælger. Sammenlign pris, løbetid og dækning. Gratis og uforpligtende.",
    heading: "Få tilbud på ejerskifteforsikring",
    intro:
      "Skal du sælge eller købe hus? Fortæl os om boligen, så giver op til 3 forsikringsselskaber og formidlere dig et tilbud på ejerskifteforsikringen.",
    coverage: {
      title: "Hvad dækker en ejerskifteforsikring?",
      answer:
        "En ejerskifteforsikring dækker fejl og skader på boligen, som var der ved overtagelsen, men ikke står i tilstandsrapporten eller elinstallationsrapporten, fx skjulte vandskader. Køber tegner forsikringen. Tilbyder sælger den og betaler halvdelen, er sælger som udgangspunkt fri for ansvaret for skjulte fejl.",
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
      ],
    },
    readMore:
      "Køber du hus, skal du også tage stilling til [husforsikring til den nye bolig](/husforsikring), og køber du sommerhus, findes der en særlig [sommerhusforsikring](/fritidshusforsikring). Læs mere om [forsikring ved boligkøb](/forsikring-ved-boligkoeb), eller se [hvilke partnere der kan give dig tilbud](/partnere).",
    priceFactors: {
      title: "Det påvirker prisen",
      items: [
        "Boligens pris, størrelse og byggeår",
        "Hvad tilstandsrapporten viser",
        "Hvor lang dækningsperioden er",
        "Om du vælger udvidet dækning",
      ],
    },
    faq: [
      {
        question: "Hvem betaler ejerskifteforsikringen?",
        answer:
          "Køber tegner den. Sælger skal tilbyde den og betale halvdelen for at slippe for ansvaret for skjulte fejl.",
      },
      {
        question: "Hvad skal være klar?",
        answer:
          "Tilstandsrapport og elinstallationsrapport. Du kan godt få tilbud, før de er lavet.",
      },
      {
        question: "Kan jeg få tilbud, både når jeg sælger og køber?",
        answer: "Ja. Vælg, om du er sælger eller køber, når du udfylder formularen.",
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
    "Få op til 3 tilbud på forsikring til din lejlighed, uanset om du ejer, lejer eller bor i andel. Skriv adressen, og udfyld én formular. Gratis.",
  heading: "Få tilbud på forsikring til din lejlighed",
  intro:
    "I en lejlighed er det som regel indboforsikringen, du selv skal have styr på. Skriv din adresse, og svar på få spørgsmål, så giver op til 3 forsikringsselskaber og formidlere dig et tilbud.",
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
    "Har du lige købt lejlighed? Læs om [forsikring ved boligkøb](/forsikring-ved-boligkoeb).",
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
  metaTitle: "Elbilforsikring: få op til 3 tilbud",
  metaDescription:
    "Få op til 3 tilbud på forsikring til din elbil. Skriv nummerpladen, så finder vi bilen. Se, hvad du kan spørge til om batteri og ladekabel. Gratis.",
  heading: "Få tilbud på forsikring til din elbil",
  intro:
    "Skriv din nummerplade, så henter vi bilens oplysninger i Motorregistret. Svar på få spørgsmål, så giver op til 3 forsikringsselskaber og formidlere dig et tilbud.",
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
    "Har du lige købt elbilen? Læs om [forsikring til ny bil](/forsikring-til-ny-bil). Du kan også få tilbud på en [husforsikring](/husforsikring) i samme formular.",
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
