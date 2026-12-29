import type { FaqItem } from "@/components/marketing/faq-list";
import type { ArticleSection, Source } from "@/config/article";
import { CONTACT_FAQ, FREE_FAQ } from "@/config/faq";
import type { InsuranceType } from "@/config/forms/insurance-types";
import { KFST_REPORT } from "@/config/guides";
import { REQUIRED_SECTION_ID } from "@/config/insurance-check";

/**
 * Guides that answer one search question each, rendered by
 * src/components/marketing/guide-article-page.tsx.
 *
 * Rules for the copy (CLAUDE.md rule 7): how things work and what to check,
 * never which insurer to choose. No prices, discounts or savings of our own;
 * the only figures are the ones in `sources`. The images are AI-generated
 * photos of made-up people: never present them as customers.
 */
export type GuideArticleContent = {
  path: string;
  /** Last part of the breadcrumb. */
  breadcrumb: string;
  metaTitle: string;
  /** true: the brand is added to the title. Default: without it, to stay within 60 characters. */
  brandInTitle?: boolean;
  metaDescription: string;
  heading: string;
  /** Shown in the byline. Change it when the content changes. */
  updated: string;
  /** A line or two under the heading, on a page that needs one before "Kort fortalt". */
  intro?: string;
  /** "Kort fortalt", in 40 to 60 words. */
  summary: string;
  image: { src: string; alt: string };
  /** Preselected in the form by every button on the page. None: the form starts empty. */
  types: InsuranceType[];
  /** The homepage's insurance picker and selling points at the top, instead of the button. */
  insurancePicker?: boolean;
  /** The three steps with drawings, above the questions. */
  howItWorks?: boolean;
  sections: readonly ArticleSection[];
  faq: readonly FaqItem[];
  sources: readonly Source[];
  ctaBand: { title: string; text: string };
};

const KFST_SOURCE: Source = {
  label: `${KFST_REPORT.publisher}: ${KFST_REPORT.title} (${KFST_REPORT.date})`,
  href: KFST_REPORT.href,
};

const CTA_BAND_TEXT = "Én formular til dine forsikringer. Du kan tilføje eller fjerne forsikringer undervejs.";

const TABLE_NOTE = "Priser, gebyrer og vilkår varierer mellem selskaber.";

/** Direct answers, used both under their own heading and in the questions at the end. */
const BUNDLE_ANSWERS = {
  what: "Samlerabat er en rabat, som nogle forsikringsselskaber giver, når du har flere forsikringer hos dem. Rabatten afhænger af selskabets egne regler, fx hvor mange eller hvilke forsikringer du har samlet. En samlerabat er en rabat på selskabets egen pris og siger ikke i sig selv noget om, hvorvidt den samlede pris er den laveste.",
  paysOff:
    "Det kan den, men ikke altid. En rabat på en høj pris kan stadig give en højere samlet pris end forsikringer købt hver for sig hos andre selskaber. Sammenlign derfor den samlede årlige pris efter rabat for samme dækning og selvrisiko, både som samlet pakke og som enkelte forsikringer. Så ser du, hvad der reelt er billigst for dig.",
  worthIt:
    "At samle forsikringerne ét sted kan give overblik og samlerabat, men det er ikke nødvendigvis den laveste samlede pris. Det afgørende er den samlede pris efter rabat og den dækning, du får. Bed om prisen på hver forsikring for sig og på dem samlet, så du kan sammenligne med tilbud fra andre selskaber.",
  moveOne:
    "Det afhænger af selskabets regler for samlerabat. Flytter du én forsikring, kan rabatten på de forsikringer, der bliver tilbage, ændre sig. Spørg derfor selskabet, hvad de resterende forsikringer koster uden rabatten, og sammenlign den samlede pris med et tilbud på alle dine forsikringer.",
} as const;

export const BUNDLE_GUIDE: GuideArticleContent = {
  path: "/guide/samlerabat",
  breadcrumb: "Samlerabat",
  metaTitle: "Samlerabat: kan det betale sig at samle sine forsikringer?",
  metaDescription:
    "Samlerabat er ikke altid den laveste pris. Se, hvordan du sammenligner den samlede pris efter rabat, og få tilbud på dine forsikringer med én formular.",
  heading: "Samlerabat: kan det betale sig at samle sine forsikringer?",
  updated: "28. december 2026",
  summary:
    "Samlerabat er en rabat på selskabets egen pris og ikke en garanti for den laveste samlede pris. Sammenlign den samlede årlige pris efter rabat for samme dækning og selvrisiko, både som samlet pakke og som enkelte forsikringer. Du kan få tilbud på dine forsikringer med én formular.",
  image: {
    src: "/images/guides/parcelhus-med-bil.webp",
    alt: "Et gult parcelhus med børnecykler på plænen og en mørkeblå SUV i indkørslen",
  },
  types: ["house", "home_contents", "car"],
  sections: [
    {
      id: "hvad-er-samlerabat",
      title: "Hvad er samlerabat?",
      blocks: [
        { text: BUNDLE_ANSWERS.what },
        {
          text: "Nogle selskaber kræver en bestemt grundforsikring, ofte en [indboforsikring](/indboforsikring), og et mindste antal forsikringer, før du får rabatten. Andre lader rabatten stige, jo flere forsikringer du samler. Du kan også møde ord som forsikringspakke og flerpolicerabat. De dækker over det samme: en lavere pris, fordi du har flere policer ét sted.",
        },
        {
          text: "Spørg, hvilke forsikringer der tæller med, og hvilke der får rabat. Det er ikke altid de samme.",
        },
      ],
    },
    {
      id: "betale-sig",
      title: "Kan samlerabat betale sig?",
      blocks: [
        { text: BUNDLE_ANSWERS.paysOff },
        {
          text: "Rabatten bliver trukket fra selskabets egen grundpris. Er grundprisen høj, kan forsikringen stadig være dyr, når rabatten er trukket fra. Forbrugerrådet Tænk skriver, at samlerabat ikke automatisk giver den billigste forsikring.",
        },
        {
          text: "Mange har alligevel det hele ét sted. Ifølge Konkurrence- og Forbrugerstyrelsen (april 2025) har ni ud af ti kunder med to eller flere af de store forsikringer (hus, indbo, bil og ulykke) dem alle i samme selskab.",
        },
      ],
    },
    {
      id: "fordele-og-ulemper",
      title: "Fordele og ulemper ved at samle dine forsikringer",
      blocks: [
        { text: BUNDLE_ANSWERS.worthIt },
        {
          table: {
            title: "Fordele og ulemper ved at samle forsikringer",
            rowHeader: "Fordele ved at samle forsikringer",
            sideBySide: true,
            columns: ["Ulemper og ting at være opmærksom på"],
            rows: [
              {
                label: "Én samlet oversigt og ét selskab at kontakte",
                cells: ["Rabat i procent er ingen garanti for laveste samlede pris"],
              },
              {
                label: "Kan give en lavere samlet pris, hvis grundprisen er konkurrencedygtig",
                cells: ["Sværere at sammenligne prisen på hver enkelt forsikring"],
              },
              {
                label: "Mindre administration ved flytning eller ændringer",
                cells: ["Flytter du én forsikring, kan rabatten på de øvrige falde bort"],
              },
              {
                label: "Mulighed for samlefordele hos nogle selskaber",
                cells: ["Skader på én forsikring kan hos nogle selskaber indgå i den samlede vurdering"],
              },
            ],
          },
          note: "Regler for samlerabat og kundevurdering varierer mellem selskaber. Tjek betingelserne.",
        },
        {
          text: "Ifølge Forbrugerrådet Tænk kan det være sværere at sammenligne de enkelte forsikringer, når de er samlet i en pakke, og du kan blive bundet til ét selskab.",
        },
      ],
    },
    {
      id: "samle-eller-dele",
      title: "Hvornår giver det mening at samle, og hvornår at dele op?",
      blocks: [
        {
          text: "Det afhænger af tallene og af, hvad du selv lægger vægt på. Her er de typiske situationer.",
        },
        {
          subsections: [
            {
              title: "Det kan give mening at samle",
              text: "Når den samlede pris efter rabat er lavere for den samme dækning, eller når det er vigtigt for dig at have overblik og kontakt ét sted. Det gælder også, når du alligevel skal ændre flere forsikringer på én gang, fx fordi [I flytter sammen](/forsikring-ved-sammenflytning).",
            },
            {
              title: "Det kan give mening at dele op",
              text: "Når én forsikring, fx [bilforsikringen](/bilforsikring) eller [husforsikringen](/husforsikring), er tydeligt billigere et andet sted, også når du regner den mistede samlerabat med. Det samme gælder, hvis et andet selskab har en dækning, du har brug for, som dit nuværende selskab ikke tilbyder.",
            },
          ],
        },
      ],
    },
    {
      id: "sammenlign",
      title: "Sådan sammenligner du en samlet pakke med enkelte forsikringer",
      blocks: [
        {
          steps: [
            {
              title: "Find din pris i dag",
              text: "Find ud af, hvad du betaler i dag pr. forsikring efter eventuel rabat. Det står på din police eller årsopgørelse.",
            },
            {
              title: "Bed om begge priser",
              text: "Bed om både prisen pr. forsikring og den samlede pris, når du får tilbud.",
            },
            {
              title: "Sammenlign det samme",
              text: "Hold tilbud med samme dækning, selvrisiko og undtagelser op mod hinanden.",
            },
            {
              title: "Tjek resten af pakken",
              text: "Spørg, hvad der sker med de øvrige forsikringer, hvis du kun flytter én.",
            },
          ],
        },
        {
          table: {
            title: "Skema til at sammenligne en samlet pakke med enkelte forsikringer",
            rowHeader: "Tjekpunkt",
            columns: [
              "Samlet pakke (nuværende)",
              "Samlet pakke (nyt tilbud)",
              "Enkelte forsikringer hver for sig",
            ],
            rows: [
              "Samlet årspris inkl. gebyrer (efter rabat)",
              "Pris pr. forsikring hver for sig",
              "Dækning og tilvalg",
              "Selvrisiko",
              "Undtagelser",
              "Betingelser for samlerabat",
            ].map((label) => ({ label, cells: ["", "", ""] })),
          },
          note: "Regler for samlerabat, dækning og vilkår varierer mellem selskaber.",
        },
        { cta: "Få tilbud på dine forsikringer i én formular" },
      ],
    },
    {
      id: "flyt-en",
      title: "Hvad sker der, hvis du kun vil flytte én forsikring?",
      blocks: [
        { text: BUNDLE_ANSWERS.moveOne },
        {
          text: "Spørg også, om der er andre fordele, du mister, og hvornår ændringen træder i kraft. Er det fx kun [ulykkesforsikringen](/ulykkesforsikring), du vil flytte, kan det være, at rabatten på hus, indbo og bil bliver mindre. Læs om [opsigelsesvarsler, og hvordan du skifter](/guide/hvornaar-skifte-forsikring), før du siger noget op.",
        },
        {
          text: "Er du i tvivl, om det er tid til at se på det hele, kan du læse [7 tegn på, at det er tid til nye tilbud](/guide/tid-til-nye-tilbud). Samlerabat er kun én af flere ting, der påvirker prisen. Se de andre i guiden om at [spare penge på forsikringer](/guide/spare-paa-forsikringer).",
        },
        {
          text: "Beder du om tilbud her, kan du se på forhånd, [hvem der kan kontakte dig](/partnere).",
        },
      ],
    },
  ],
  faq: [
    { question: "Hvad er samlerabat?", answer: BUNDLE_ANSWERS.what },
    { question: "Kan samlerabat betale sig?", answer: BUNDLE_ANSWERS.paysOff },
    { question: "Er det værd at samle sine forsikringer?", answer: BUNDLE_ANSWERS.worthIt },
    {
      question: "Mister jeg min samlerabat, hvis jeg flytter én forsikring?",
      answer: BUNDLE_ANSWERS.moveOne,
    },
    {
      question: "Kan jeg få tilbud på flere forsikringer på én gang?",
      answer:
        "Ja. Du udfylder én formular og vælger de forsikringer, du vil have tilbud på. Det er gratis og uforpligtende.",
    },
    CONTACT_FAQ,
  ],
  sources: [
    KFST_SOURCE,
    {
      label: "Forbrugerrådet Tænk: Du får ikke den billigste forsikring med samlerabat",
      href: "https://taenk.dk/privatoekonomi/forsikringer/samlerabatter",
    },
  ],
  ctaBand: { title: "Få tilbud på dine forsikringer samlet", text: CTA_BAND_TEXT },
};

const SAVE_ANSWERS = {
  howMuch:
    "Det kan man ikke sige på forhånd. Det afhænger af, hvad du betaler i dag, hvilke forsikringer du har, og hvilken dækning og selvrisiko du vælger. Den eneste måde at finde ud af det på er at sammenligne din nuværende pris med tilbud på samme dækning. Et tilbud forpligter dig ikke til at skifte.",
  how: "Start med at se, hvad du betaler i dag for hver forsikring, og få tilbud at sammenligne med. Tjek, at din dækning og forsikringssum passer til dit behov, og at du ikke betaler for den samme dækning to steder. Sammenlign altid på samme dækning og selvrisiko, og se på den samlede pris, hvis du har flere forsikringer.",
  switching:
    "Det kan man, hvis et andet selskab tilbyder en lavere pris for den dækning, du har brug for, men det er ikke sikkert. Sammenlign årspris inkl. gebyrer, selvrisiko, dækning og undtagelser, før du beslutter dig. Får du tilbud, bestemmer du selv, om du vil skifte.",
} as const;

export const SAVE_GUIDE: GuideArticleContent = {
  path: "/guide/spare-paa-forsikringer",
  breadcrumb: "Spare penge på forsikringer",
  metaTitle: "Spare penge på forsikringer: sådan sammenligner du rigtigt",
  metaDescription:
    "Hvor meget kan man spare på forsikringer? Se, hvad der afgør det, og hvordan du sammenligner din pris med tilbud på samme dækning. Gratis.",
  heading: "Spare penge på forsikringer: hvad der afgør, om du kan spare",
  updated: "28. december 2026",
  summary:
    "Man kan ikke på forhånd sige, hvor meget du kan spare. Det afhænger af, hvad du betaler i dag, hvilke forsikringer du har, og hvilken dækning og selvrisiko du vælger. Du kan kun finde ud af det ved at sammenligne din nuværende pris med tilbud på samme dækning.",
  image: {
    src: "/images/guides/telefon-og-notesbog.webp",
    alt: "En mand ved køkkenbordet taler i telefon og tager noter",
  },
  types: [],
  sections: [
    {
      id: "hvor-meget",
      title: "Hvor meget kan man spare på forsikringer?",
      blocks: [
        { text: SAVE_ANSWERS.howMuch },
        {
          text: "Ingen kan love dig et fast beløb, før de kender din pris og din dækning. To naboer med samme slags hus kan betale forskelligt, fordi de har valgt forskellig selvrisiko, har haft forskellige skader eller har været kunder i forskellig tid.",
        },
        {
          text: "Konkurrence- og Forbrugerstyrelsen undersøgte markedet i april 2025. De fleste selskaber hæver prisen hvert år i takt med lønudviklingen. For en kunde med ti års anciennitet eller mere er den årlige merbetaling i forhold til en ny kunde 425 kr. på bilforsikringen, 443 kr. på husforsikringen og 240 kr. på indboforsikringen. Det er gennemsnit og siger ikke, hvad du selv kan spare.",
        },
        {
          text: "I styrelsens undersøgelse havde 40 % forhandlet prisen, før de skrev under, og 27 % gjorde det bagefter. Når de forhandlede, fik de fleste en lavere pris.",
        },
      ],
    },
    {
      id: "steder-at-tjekke",
      title: "7 konkrete steder at tjekke, hvis du vil spare penge på forsikringer",
      blocks: [
        { text: SAVE_ANSWERS.how },
        {
          table: {
            title: "Syv steder at tjekke dine forsikringer",
            rowHeader: "Sted at tjekke",
            columns: ["Hvorfor det kan sænke prisen", "Hvad du skal passe på"],
            rows: [
              {
                label: "Sammenlign tilbud",
                cells: [
                  "Viser, om et andet selskab er billigere på samme dækning, og giver grundlag for forhandling",
                  "Sammenlign årspris inkl. gebyrer, ikke kun en månedspris",
                ],
              },
              {
                label: "Dobbeltdækning",
                cells: [
                  "Fjerner dækninger, du allerede har et andet sted, fx via kreditkort eller en anden police",
                  "Tjek vilkårene, før du fjerner noget",
                ],
              },
              {
                label: "Selvrisiko",
                cells: [
                  "En højere selvrisiko giver ofte en lavere præmie",
                  "Vælg kun en selvrisiko, du kan betale ved en skade",
                ],
              },
              {
                label: "Dækning og forsikringssum",
                cells: [
                  "Tilpasser dækningen til bilens alder og indboets reelle værdi",
                  "Undgå underforsikring på indbo",
                ],
              },
              {
                label: "Oplysninger på policen",
                cells: [
                  "Realistiske kilometer om året, bopæl og husstand sikrer, at du ikke betaler for et forkert grundlag",
                  "Oplys altid korrekte tal, så dækningen holder",
                ],
              },
              {
                label: "Betaling og gebyrer",
                cells: [
                  "Nogle selskaber tager gebyr ved månedlig eller kvartalsvis betaling",
                  "Tjek, hvad der står på din årsopgørelse",
                ],
              },
              {
                label: "Samlerabat og medlemsfordele",
                cells: [
                  "Kan sænke den samlede pris, hvis grundprisen er konkurrencedygtig",
                  "En rabatprocent er ikke i sig selv bevis på laveste totalpris",
                ],
              },
            ],
          },
          note: TABLE_NOTE,
        },
        {
          subsections: [
            {
              title: "Betaler du for det samme to steder?",
              text: "Dobbeltdækning kan fx være en rejseforsikring, du både har gennem et kreditkort og som tilvalg til indboet. Det kan også være en udvidet cykel- eller elektronikdækning, som ligger i to policer. Læs vilkårene for begge, før du fjerner den ene, for de dækker sjældent helt ens.",
            },
            {
              title: "Passer dækningen stadig?",
              text: "Gennemgå forsikringssummen på din [indboforsikring](/indboforsikring), og se, om den svarer til det, du ejer i dag. Har du en ældre bil, kan du overveje, om den stadig skal have kasko på [bilforsikringen](/bilforsikring). Uden kasko betaler du selv for skader på bilen, når du er skyld i uheldet.",
            },
            {
              title: "Er rabatten så god, som den ser ud?",
              text: "En samlerabat siger ikke i sig selv, om prisen er lav. Se, [hvornår samlerabat kan betale sig](/guide/samlerabat).",
            },
          ],
        },
        { cta: "Få tilbud at sammenligne med din nuværende pris" },
      ],
    },
    {
      id: "skifte-selskab",
      title: "Kan man spare penge ved at skifte forsikringsselskab?",
      blocks: [
        { text: SAVE_ANSWERS.switching },
        {
          text: "Et tilbud fra et andet selskab kan også bruges til at bede dit nuværende selskab om en bedre pris. Du skal aldrig tage imod et tilbud, bare fordi du har bedt om det. Vil du skifte, kan du læse om [opsigelse og trinene i et skifte](/guide/hvornaar-skifte-forsikring).",
        },
        {
          text: "Er prisen lige gået op, kan du se, [hvorfor forsikringer stiger](/forsikringen-er-steget). Er du i tvivl om tidspunktet, er der [7 tegn på, at det er tid til nye tilbud](/guide/tid-til-nye-tilbud).",
        },
      ],
    },
    {
      id: "spar-ikke-vaek",
      title: "Hvad du ikke bør spare væk uden at tænke dig om",
      blocks: [
        {
          text: "En lavere pris kan komme af, at du er dækket ringere. Det opdager du først, når skaden er sket. Vær særligt opmærksom på tre ting:",
        },
        {
          exclusions: [
            "En for lav indbosum kan give en mindre erstatning ved en skade, også når kun en del af dine ting er ødelagt.",
            "Lovpligtige dækninger skal blive. Det gælder fx ansvarsforsikring for bilen og for hunden.",
            "En høj [selvrisiko](/guide/selvrisiko) hjælper kun, hvis du kan betale den, den dag du får brug for det.",
          ],
        },
      ],
    },
    {
      id: "tjek-din-pris",
      title: "Sådan tjekker du, om du betaler for meget",
      blocks: [
        {
          steps: [
            {
              title: "Notér din pris i dag",
              text: "Skriv din nuværende årspris ned for hver forsikring. Den står på policen eller årsopgørelsen.",
            },
            {
              title: "Få tilbud",
              text: "Bed om tilbud med samme dækning og selvrisiko, så du sammenligner det samme.",
            },
            {
              title: "Sammenlign",
              text: "Sammenlign den samlede årspris inkl. gebyrer, og se efter forskelle i dækningen.",
            },
          ],
        },
        {
          table: {
            title: "Skema til at sammenligne din nuværende pris med et nyt tilbud",
            rowHeader: "Forsikring",
            columns: ["Din nuværende årspris", "Nyt tilbud", "Samme dækning og selvrisiko?"],
            rows: [
              "Bilforsikring",
              "Husforsikring",
              "Indboforsikring",
              "Ulykkesforsikring",
              "Øvrige forsikringer",
              "Samlet årspris inkl. gebyrer",
            ].map((label) => ({ label, cells: ["", "", ""] })),
          },
          note: TABLE_NOTE,
        },
        {
          text: "Vil du vide, hvad du skal kigge efter i tilbuddene, er der tjeklister til [husforsikring](/husforsikring) og [ulykkesforsikring](/ulykkesforsikring). Du kan også se, [hvilke partnere der kan give dig tilbud](/partnere).",
        },
      ],
    },
  ],
  faq: [
    { question: "Hvor meget kan man spare på forsikringer?", answer: SAVE_ANSWERS.howMuch },
    { question: "Hvordan kan jeg spare penge på forsikringer?", answer: SAVE_ANSWERS.how },
    { question: "Kan man spare penge ved at skifte forsikringsselskab?", answer: SAVE_ANSWERS.switching },
    {
      question: "Hvorfor er min forsikring blevet dyrere?",
      answer:
        "De fleste selskaber hæver prisen hvert år i takt med lønudviklingen, også selv om du ikke har haft en skade. Konkurrence- og Forbrugerstyrelsen har desuden fundet, at selskaberne tjener mere på kunder, der har været hos dem længe. Derfor kan det være en god anledning at se, hvad andre selskaber vil tilbyde dig.",
    },
    {
      question: "Skal jeg selv opsige min gamle forsikring, hvis jeg skifter?",
      answer:
        "Som regel ikke. Flytter du dine forsikringer til et andet selskab, sørger det nye selskab for opsigelsen. De fleste forsikringer kan opsiges med mindst en måneds varsel til udløbet af forsikringsåret, eller med 30 dages varsel til udgangen af en måned mod et gebyr.",
    },
    CONTACT_FAQ,
  ],
  sources: [KFST_SOURCE],
  ctaBand: { title: "Få tilbud på dine forsikringer, gratis og uforpligtende", text: CTA_BAND_TEXT },
};

const CANCEL_SOURCE: Source = {
  label: "Forsikringsoplysningen: Hvis du vil opsige din forsikring",
  href: "https://forsikringsoplysningen.dk/hvis-du-vil-opsige-din-forsikring/",
};

/** Under tables about cover and terms, not prices. */
const COVER_NOTE = "Dækning og vilkår varierer mellem selskaber.";

const HOW_TO_COMPARE =
  "Sammenlign tilbud med samme dækning og samme selvrisiko, og se på den samlede pris for et helt år inkl. gebyrer. Tjek også undtagelser og forsikringssum. Er to priser forskellige, kan det skyldes, at dækningen er det.";

const PRICE_ANSWERS = {
  whyWithoutClaim:
    "Fordi de fleste forsikringer bliver reguleret én gang om året, uanset om du har haft en skade. Reguleringen følger typisk lønudviklingen. Selskabet kan også hæve prisen for en hel gruppe kunder, fx fordi udgifterne til skader er steget.",
  index:
    "Indeksregulering betyder, at prisen bliver justeret én gang om året efter et fast tal, fx lønudviklingen. Det sker typisk ved hovedforfald, altså den dato, hvor et nyt forsikringsår begynder. Hvilket indeks dit selskab bruger, står i betingelserne. Forsikringssummen kan også blive reguleret.",
  notice:
    "Det afhænger af vilkårene og af, hvor stor stigningen er. Den årlige indeksregulering står i betingelserne og bliver ikke nødvendigvis varslet. Højesteret fastslog i februar 2026, at et vilkår om, at kun væsentlige ændringer skal varsles, er lovligt. Læs derfor afsnittet om prisændringer i dine egne betingelser.",
  cancel:
    "Ja. De fleste forsikringer kan du altid opsige gratis til hovedforfald, typisk med mindst en måneds varsel. Du kan også bruge kort opsigelse med 30 dages varsel, normalt mod et gebyr. En prisstigning giver dig ikke automatisk ret til at opsige uden gebyr. Det afhænger af vilkårene.",
} as const;

/**
 * Problem-aware visitors (ICP doc, 2026-12-08): a household that has had its
 * insurances with one company for years and has just seen the price go up.
 */
export const PRICE_GUIDE: GuideArticleContent = {
  path: "/forsikringen-er-steget",
  breadcrumb: "Er din forsikring steget?",
  metaTitle: "Er din forsikring steget? Derfor stiger prisen",
  metaDescription:
    "Er din forsikring blevet dyrere? Læs, hvorfor prisen stiger, hvad indeksregulering betyder, hvilke varsler der gælder, og hvordan du sammenligner tilbud.",
  heading: "Er din forsikring blevet dyrere igen?",
  updated: "28. december 2026",
  summary:
    "De fleste forsikringer bliver reguleret hvert år efter et indeks, fx lønudviklingen. Det står i betingelserne og bliver ikke nødvendigvis varslet. Om en større stigning skal varsles, afhænger af vilkårene. Du kan som regel altid opsige gratis til hovedforfald, eller med 30 dages varsel mod et gebyr.",
  image: {
    src: "/images/guides/brev-ved-koekkenbordet.webp",
    alt: "En kvinde ved køkkenbordet læser et brev med en kop kaffe og en stak post foran sig",
  },
  types: [],
  insurancePicker: true,
  howItWorks: true,
  sections: [
    {
      id: "derfor-stiger-prisen",
      title: "Derfor stiger prisen",
      blocks: [
        {
          text: "Der er sjældent kun én forklaring. Konkurrence- og Forbrugerstyrelsen undersøgte markedet for private skadesforsikringer i april 2025. De tre første punkter bygger på den undersøgelse.",
        },
        {
          subsections: [
            {
              title: "Prisen følger lønnen",
              text: "De fleste selskaber hæver prisen hvert år i takt med lønudviklingen. Det står i forsikringsbetingelserne, så det bliver ikke nødvendigvis varslet. I 2023 og 2024 steg priserne mere end lønningerne.",
            },
            {
              title: "Loyale kunder betaler mere",
              text: "Selskaberne tjener mere på kunder, der har været hos dem længe. For en kunde med ti års anciennitet eller mere er den årlige merbetaling 425 kr. på bilforsikringen, 443 kr. på husforsikringen og 240 kr. på indboforsikringen. Det er gennemsnit, så din egen pris kan ligge et andet sted.",
            },
            {
              title: "Alt ligger samme sted",
              text: "Ni ud af ti kunder med to eller flere af de store forsikringer (hus, indbo, bil og ulykke) har dem alle i samme selskab. Så opdager man sjældnere, hvad andre selskaber vil tage for det samme. Læs, [om samlerabat kan betale sig](/guide/samlerabat).",
            },
            {
              title: "Skaderne er blevet dyrere",
              text: "Selskabet kan også hæve prisen for en hel gruppe kunder, fordi udgifterne til skader er steget. Det kan fx skyldes dyrere reparationer eller flere skader af en bestemt slags. Den slags stigning kan ramme dig, også selv om du aldrig har haft en skade.",
            },
          ],
        },
        {
          text: "Kig også på, om der er sket noget hos dig selv. En ny adresse, en skade, en ændret dækning eller en rabat, der er faldet væk, kan flytte prisen lige så meget som en generel stigning.",
        },
      ],
    },
    {
      id: "indeksregulering",
      title: "Hvad er indeksregulering?",
      blocks: [
        { text: PRICE_ANSWERS.index },
        {
          text: "Tanken er, at prisen skal følge med udgifterne i samfundet. Når lønninger og reparationer koster mere, bliver skaderne også dyrere at erstatte. Derfor kan prisen stige hvert år, uden at du har fået en bedre dækning.",
        },
        {
          text: "Bliver forsikringssummen reguleret samtidig, følger dækningen med. Det gælder fx det beløb, dit indbo er forsikret for. Tjek på den nye police, om summen har ændret sig, og om den stadig passer til det, du ejer.",
        },
        {
          text: "Står der en stigning på din police, du ikke kan forklare, så bed selskabet om at dele den op. Spørg, hvor meget der er indeksregulering, og hvor meget der er en generel prisændring.",
        },
      ],
    },
    {
      id: "varsling",
      title: "Skal selskabet varsle en prisstigning?",
      blocks: [
        { text: PRICE_ANSWERS.notice },
        {
          text: "Dommen handlede om et bestemt vilkår og nogle konkrete stigninger. Hvad der er en væsentlig ændring, står der ikke ét fast tal for. Derfor kan to selskaber have forskellige regler for, hvornår de skriver til dig.",
        },
        {
          text: "Får du et varsel, så læs det til ende. Der skal stå, hvad der ændrer sig, og hvornår det gælder fra. Se efter, om der også står noget om at opsige, og hvilken frist du har. Får du ikke et varsel, kan du finde den nye pris på policen eller opkrævningen.",
        },
      ],
    },
    {
      id: "opsige",
      title: "Hvornår kan du opsige din forsikring?",
      blocks: [
        {
          text: "Der er typisk tre muligheder. Hvilke der gælder for dig, står i dine betingelser.",
        },
        {
          table: {
            title: "Tre måder at opsige en forsikring på",
            rowHeader: "Mulighed",
            columns: ["Varsel", "Pris"],
            rows: [
              {
                label: "Til hovedforfald",
                cells: ["Typisk mindst en måned før hovedforfald", "Altid gratis"],
              },
              {
                label: "Kort opsigelse",
                cells: [
                  "30 dages varsel til den 1. i en måned. Gælder ikke livsforsikring, ejerskifteforsikring og korttidsforsikringer",
                  "Normalt et gebyr pr. forsikring",
                ],
              },
              {
                label: "Efter en skade",
                cells: [
                  "14 dages varsel, typisk indtil en måned efter, at du har fået erstatning eller afslag",
                  "Se dine vilkår",
                ],
              },
            ],
          },
          note: `${COVER_NOTE} Det, der står i dine egne betingelser, gælder.`,
        },
        {
          text: "Hovedforfald er den dato, hvor dit forsikringsår slutter, og et nyt begynder. Den står på policen. Dine forsikringer kan godt have hver sin dato.",
        },
        {
          text: "Skifter du selskab, klarer det nye selskab ofte opsigelsen, når du har givet lov til det. Se [trinene i et skifte](/guide/hvornaar-skifte-forsikring), før du selv siger noget op.",
        },
      ],
    },
    {
      id: "tjekliste",
      title: "Tjekliste: når din forsikring er steget",
      blocks: [
        {
          text: "Gå listen igennem, før du beslutter dig for noget. Det meste kan du finde i policen og opkrævningen.",
        },
        {
          checklist: [
            "Sammenlign den nye årspris med sidste års, forsikring for forsikring.",
            "Se efter, om dækning, selvrisiko eller forsikringssum også er ændret.",
            "Spørg selskabet, hvor meget af stigningen der er indeksregulering.",
            "Tjek, om en rabat er faldet væk, fx fordi du har flyttet en forsikring.",
            "Ret oplysninger, der ikke passer længere, fx kørte kilometer eller antal i husstanden.",
            "Find datoen for hovedforfald, så du kender din frist for at opsige gratis.",
            "Få tilbud fra andre på samme dækning, og brug dem også, hvis du vil forhandle med dit nuværende selskab.",
          ],
        },
        {
          text: "I styrelsens undersøgelse havde 27 % forhandlet prisen, efter at de havde skrevet under. Når kunderne forhandlede, fik de fleste en lavere pris. Du kan finde flere steder at se efter i guiden om at [spare penge på forsikringer](/guide/spare-paa-forsikringer).",
        },
      ],
    },
    {
      id: "sammenlign",
      title: "Sådan sammenligner du tilbud",
      blocks: [
        { text: HOW_TO_COMPARE },
        {
          checklist: [
            "Samme dækning: er de samme skader og tilvalg med?",
            "Samme selvrisiko: en højere selvrisiko giver ofte en lavere pris",
            "Samlet årspris: er gebyrer for betaling og administration regnet med?",
            "Hele pakken: hvad koster resten, hvis du kun flytter én forsikring?",
          ],
        },
        {
          text: "Vil du starte med bilen, kan du bruge skemaet til at [sammenligne tilbud på bilforsikring](/bilforsikring). Har du campingvogn eller autocamper, kan du få tilbud på en [campingforsikring](/campingforsikring) i samme formular. Er du i tvivl, om det er tid, kan du læse [7 tegn på, at det er tid til nye tilbud](/guide/tid-til-nye-tilbud).",
        },
        { cta: "Få tilbud at sammenligne med" },
      ],
    },
  ],
  faq: [
    {
      question: "Hvorfor er min forsikring steget, når jeg ikke har haft en skade?",
      answer: PRICE_ANSWERS.whyWithoutClaim,
    },
    { question: "Hvad er indeksregulering af en forsikring?", answer: PRICE_ANSWERS.index },
    { question: "Skal forsikringsselskabet varsle en prisstigning?", answer: PRICE_ANSWERS.notice },
    { question: "Kan jeg opsige min forsikring, hvis prisen stiger?", answer: PRICE_ANSWERS.cancel },
    {
      question: "Hvad er kort opsigelse med 30 dages varsel?",
      answer:
        "Det er en måde at komme ud af forsikringen på, uden at du skal vente til hovedforfald. Du opsiger med 30 dages varsel til den 1. i en måned og betaler normalt et gebyr pr. forsikring. Det gælder ikke livsforsikring, ejerskifteforsikring og korttidsforsikringer.",
    },
    {
      question: "Skal jeg selv opsige min gamle forsikring, hvis jeg skifter?",
      answer:
        "Som regel ikke. Det nye selskab klarer ofte opsigelsen, når du har givet lov til det. Vil du selv gøre det, så vent, til den nye forsikring er på plads, så du ikke står uden dækning.",
    },
    {
      question: "Hvor meget kan man spare ved at skifte forsikring?",
      answer:
        "Det kan man ikke sige på forhånd. Det afhænger af, hvad du betaler i dag, og hvilken dækning og selvrisiko du vælger. Du finder ud af det ved at sammenligne din årspris med tilbud på samme dækning. Det er ikke sikkert, at et nyt tilbud er billigere.",
    },
  ],
  sources: [
    KFST_SOURCE,
    CANCEL_SOURCE,
    {
      label: "Lovguiden: Højesteret godkender forsikringsvilkår om varsling af prisstigninger (februar 2026)",
      href: "https://www.lovguiden.dk/det-offentlige/hoejesteret/2026-02-05-hoejesteret-godkender-forsikringsvilkaar-om-varsling-af-prisstigninger",
    },
    {
      label: "Forbrugerombudsmanden: pressemeddelelse om Højesterets dom (februar 2026)",
      href: "https://forbrugerombudsmanden.dk/pressemeddelelser/2026/20260205-hoejesteret-tryg-kunne-haeve-priser-uden-varsel",
    },
  ],
  ctaBand: {
    title: "Se, hvad andre selskaber vil tilbyde dig",
    text: "Én formular. Gratis og uforpligtende, og du vælger selv.",
  },
};

/** Seven moments to look at one's insurances, for problem-aware visitors (ICP doc, 2026-12-08). */
export const SIGNS_GUIDE: GuideArticleContent = {
  path: "/guide/tid-til-nye-tilbud",
  breadcrumb: "Tid til nye tilbud?",
  metaTitle: "Tid til nye forsikringstilbud? 7 tegn",
  brandInTitle: true,
  metaDescription:
    "Prisen er steget, du har været kunde i mange år, eller dit liv har ændret sig? Her er 7 gode anledninger til at se, hvad andre selskaber vil tilbyde dig.",
  heading: "7 tegn på, at det er tid til at hente nye tilbud på dine forsikringer",
  updated: "28. december 2026",
  summary:
    "De fleste forsikringer stiger automatisk hvert år, og selskaberne tjener mere på loyale kunder end på nye. Kan du genkende et eller flere af de syv tegn her, kan det være en god anledning til at se dine muligheder. Du kan få tilbud med én formular, gratis og uforpligtende.",
  image: {
    src: "/images/guides/gamle-mapper.webp",
    alt: "En mand i sofaen gennemgår en stak gamle ringbind og mapper",
  },
  types: [],
  sections: [
    {
      id: "prisen-er-steget",
      title: "1. Prisen er steget, uden at du har haft en skade",
      blocks: [
        {
          text: "De fleste selskaber hæver prisen hvert år i takt med lønudviklingen. Det står i forsikringsbetingelserne og bliver ikke nødvendigvis varslet, så mange opdager det først på opkrævningen. I 2023 og 2024 steg priserne mere end lønningerne.",
        },
        {
          text: "Find sidste års police frem, og sammenlign årsprisen. Læs mere om, [hvorfor forsikringer stiger, og hvilke varsler der gælder](/forsikringen-er-steget).",
        },
      ],
    },
    {
      id: "kunde-i-mange-aar",
      title: "2. Du har været kunde i samme selskab i mange år",
      blocks: [
        {
          text: "Konkurrence- og Forbrugerstyrelsen har fundet, at selskaberne tjener mere på loyale kunder end på nye. For en kunde med ti års anciennitet eller mere er den årlige merbetaling 425 kr. på bilforsikringen, 443 kr. på husforsikringen og 240 kr. på indboforsikringen. Det er gennemsnit og ikke et løfte om, hvad du selv kan spare.",
        },
      ],
    },
    {
      id: "aldrig-spurgt",
      title: "3. Du har aldrig spurgt om en bedre pris",
      blocks: [
        {
          image: {
            src: "/images/guides/telefon-og-notesbog.webp",
            alt: "En mand ved køkkenbordet taler i telefon og tager noter",
          },
        },
        {
          text: "I styrelsens undersøgelse havde 40 % forhandlet prisen, før de skrev under, og 27 % gjorde det bagefter. Når de forhandlede, fik de fleste en lavere pris. Et tilbud fra et andet selskab er et godt udgangspunkt for den samtale.",
        },
      ],
    },
    {
      id: "alt-samme-sted",
      title: "4. Du har alle dine forsikringer samme sted og har aldrig fået et andet tilbud",
      blocks: [
        {
          text: "Ni ud af ti kunder med to eller flere af de store forsikringer har dem alle i samme selskab, ofte med samlerabat. Det gør det besværligt at flytte én ad gangen. Du kan i stedet få [tilbud på hus, indbo og bil på én gang](/tilbud?forsikring=hus,indbo,bil) og se på den samlede pris.",
        },
      ],
    },
    {
      id: "flyttet-eller-koebt-bolig",
      title: "5. Du er flyttet eller har købt bolig",
      blocks: [
        {
          image: {
            src: "/images/guides/flyttekasser.webp",
            alt: "Et par bærer flyttekasser op ad trappen i en gammel opgang",
          },
        },
        {
          text: "Prisen på husforsikring og indboforsikring afhænger blandt andet af, hvor du bor, og af boligen selv. Når adressen skifter, skifter grundlaget for prisen også. Læs mere om [flytning og forsikring](/forsikring-ved-sammenflytning).",
        },
        {
          text: "Har du solgt en bolig, er der også en husforsikring og måske en ejerskifteforsikring at tage stilling til. Se, hvad der sker med dem, i guiden om [forsikring ved boligsalg](/guide/forsikring-ved-boligsalg).",
        },
      ],
    },
    {
      id: "ny-bil",
      title: "6. Du har fået ny bil",
      blocks: [
        {
          text: "Bilens mærke, model, alder og værdi påvirker prisen på bilforsikringen. En ny bil er en naturlig anledning til at se, hvad flere selskaber vil tilbyde. Skriv nummerpladen, så finder vi bilen, når du beder om [tilbud på bilforsikring](/tilbud?forsikring=bil).",
        },
        {
          text: "Er den nye bil elektrisk, kan du læse, hvad der er særligt ved en [elbilforsikring](/elbilforsikring). Har du også campingvogn eller autocamper, kan du få tilbud på en [campingforsikring til vognen](/campingforsikring) i samme formular.",
        },
      ],
    },
    {
      id: "livet-har-aendret-sig",
      title: "7. Dit liv har ændret sig",
      blocks: [
        {
          image: {
            src: "/images/guides/tomt-vaerelse.webp",
            alt: "Et par står i døren til et tømt værelse med en flyttekasse",
          },
        },
        {
          text: "Mange forsikringer er købt til det liv, man havde dengang. Sker der noget nyt, kan du have fået for lidt, for meget eller det samme to gange. Se især efter i disse situationer:",
        },
        {
          checklist: [
            "I er flyttet sammen eller er blevet gift: I har måske to indboforsikringer, og forsikringssummen skal passe til jer begge.",
            "I har fået børn, eller børnene er flyttet hjemmefra: tjek, hvem der er dækket af indbo- og ulykkesforsikringen.",
            "Du har købt eller solgt bolig: hus, indbo og ejerskifte skal passe til den nye situation.",
            "Du har fået nyt job eller er gået på pension: en forsikring gennem arbejdet kan stoppe, og dit årlige kørselsbehov kan være et andet.",
            "Du har fået hund, båd eller campingvogn: de er normalt ikke dækket af de forsikringer, du har i forvejen. Hunde skal have en ansvarsforsikring.",
          ],
        },
        {
          text: "En ændring i dit liv giver dig ikke automatisk ret til at opsige med det samme. Det er stadig varslerne i dine betingelser, der gælder. Men giv altid selskabet besked, når noget ændrer sig, så dækningen passer.",
        },
      ],
    },
    {
      id: "sammenlign",
      title: "Sådan sammenligner du dækning og selvrisiko",
      blocks: [
        {
          text: "Den laveste pris siger ikke meget, hvis dækningen er en anden. Læg din nuværende police ved siden af tilbuddet, og stil de samme spørgsmål til begge.",
        },
        {
          table: {
            title: "Spørgsmål, når du sammenligner forsikringer",
            rowHeader: "Sammenlign",
            columns: ["Spørgsmål"],
            rows: [
              { label: "Dækning", cells: ["Hvilke skader er med, og hvilke er ikke?"] },
              { label: "Undtagelser", cells: ["Er der situationer, hvor du ikke får erstatning?"] },
              { label: "Selvrisiko", cells: ["Hvor meget betaler du selv, og gælder det for alle skader?"] },
              { label: "Forsikringssum", cells: ["Svarer beløbet til værdien af det, du vil forsikre?"] },
              { label: "Tilvalg", cells: ["Hvad har du valgt til i dag, og bruger du det stadig?"] },
              { label: "Samlet pris", cells: ["Hvad koster det for et helt år inkl. gebyrer?"] },
            ],
          },
          note: COVER_NOTE,
        },
        {
          text: "Vælger du en højere selvrisiko, bliver prisen ofte lavere, men du betaler selv mere, når skaden sker. Se flere steder at tjekke i guiden om at [spare penge på forsikringer](/guide/spare-paa-forsikringer), og læs, [hvornår samlerabat kan betale sig](/guide/samlerabat).",
        },
      ],
    },
    {
      id: "skift-uden-hul",
      title: "Sådan skifter du uden hul i dækningen",
      blocks: [
        {
          text: "Den nye forsikring skal begynde, når den gamle stopper. Er der dage imellem, står du uden dækning. Følg de fem trin i rækkefølge.",
        },
        {
          subsections: [
            {
              title: "Trin 1: Find dine datoer",
              text: "Find hovedforfald på policen for hver forsikring. Det er den dato, du skal regne dit varsel ud fra.",
            },
            {
              title: "Trin 2: Få tilbud, og sammenlign",
              text: "Bed om tilbud på samme dækning, og brug spørgsmålene i skemaet ovenfor.",
            },
            {
              title: "Trin 3: Aftal startdatoen",
              text: "Aftal med det nye selskab, at forsikringen begynder samme dag, som den gamle stopper.",
            },
            {
              title: "Trin 4: Lad det nye selskab opsige",
              text: "Det nye selskab klarer ofte opsigelsen, når du har givet lov til det. Sig ikke selv op, før den nye forsikring er på plads.",
            },
            {
              title: "Trin 5: Tjek bekræftelsen",
              text: "Se efter, at du har fået den nye police og en bekræftelse på, at den gamle er opsagt, og at datoerne passer sammen.",
            },
          ],
        },
        {
          text: "Ifølge Forsikringsoplysningen kan du altid opsige gratis til hovedforfald, typisk med mindst en måneds varsel. Du kan også opsige med 30 dages varsel til den 1. i en måned, normalt mod et gebyr pr. forsikring. Den korte opsigelse gælder ikke livsforsikring, ejerskifteforsikring og korttidsforsikringer. Læs mere om [opsigelse og skift af selskab](/guide/hvornaar-skifte-forsikring).",
        },
      ],
    },
    {
      id: "faa-tilbud",
      title: "Se, hvad andre selskaber vil tilbyde dig",
      blocks: [
        {
          checklist: [
            "Én formular i stedet for at ringe rundt: vælg alle de forsikringer, du vil have tilbud på, og udfyld det hele ét sted.",
            "Tilbud ud fra dine svar: du bliver kontaktet af de forsikringsselskaber og formidlere, du giver samtykke til. Se [vores partnere](/partnere).",
            "Mindre at skrive: vi henter data om din bolig og din bil i de offentlige registre, når du skriver adressen eller nummerpladen.",
            "Gratis, og du bestemmer: du vælger selv, om du vil tage imod et tilbud.",
          ],
        },
        {
          text: "Vi giver ikke råd om, hvilken forsikring du skal vælge. Tilbuddene kommer fra selskaberne, og du bestemmer selv.",
        },
        { cta: true },
      ],
    },
  ],
  faq: [
    {
      question: "Hvornår er det en god idé at hente nye tilbud på forsikringer?",
      answer:
        "Typiske anledninger er, at prisen er steget, at du har været kunde i mange år, eller at du er flyttet, har fået ny bil eller har fået en anden husstand. Du kan også gøre det i god tid før hovedforfald, så du kan nå at opsige gratis, hvis du vil skifte.",
    },
    {
      question: "Hvorfor stiger min forsikring hvert år?",
      answer:
        "De fleste selskaber regulerer prisen én gang om året efter et indeks, typisk lønudviklingen. Det står i betingelserne. Prisen kan også stige, fordi selskabets udgifter til skader er steget, eller fordi dine egne oplysninger har ændret sig.",
    },
    {
      question: "Betaler jeg mere, hvis jeg har været kunde længe?",
      answer:
        "Det gør mange. Konkurrence- og Forbrugerstyrelsen fandt i april 2025, at selskaberne tjener mere på kunder, der har været hos dem længe, end på nye kunder. Det er et gennemsnit, så det er ikke sikkert, at det gælder for dig. Du kan se det ved at sammenligne din pris med nye tilbud.",
    },
    { question: "Hvordan sammenligner jeg tilbud på forsikring?", answer: HOW_TO_COMPARE },
    {
      question: "Hvordan skifter jeg forsikring uden hul i dækningen?",
      answer:
        "Vent med at opsige, til den nye forsikring er på plads, og aftal, at den begynder samme dag, som den gamle stopper. Det nye selskab klarer ofte opsigelsen for dig. Tjek til sidst, at du har fået en bekræftelse, og at datoerne passer sammen.",
    },
    {
      question: "Kan jeg få tilbud på flere forsikringer på én gang?",
      answer:
        "Ja. Du vælger de forsikringer, du vil have tilbud på, og udfylder én formular. Du kan tilføje eller fjerne forsikringer undervejs.",
    },
    FREE_FAQ,
  ],
  sources: [KFST_SOURCE, CANCEL_SOURCE],
  ctaBand: { title: "Kunne du genkende et af tegnene?", text: CTA_BAND_TEXT },
};

const SALE_ANSWERS = {
  house:
    "Husforsikringen dækker som udgangspunkt, til køberen overtager boligen, typisk kl. 12 på overtagelsesdagen. Den stopper ikke automatisk, fordi du sælger. Kontakt selskabet, når handlen er på plads, oplys overtagelsesdagen, og bed om en skriftlig bekræftelse på, hvornår forsikringen ophører.",
  refund:
    "Måske. Ejerskifteforsikringen ophører, når du sælger boligen, og den kan ikke gå videre til den nye ejer. Nogle selskaber betaler en del af prisen tilbage, andre gør ikke. Det afhænger af vilkårene, af hvor længe forsikringen har løbet, og om den er tegnet for 5 eller 10 år.",
  dispositionDay:
    "Dispositionsdagen er den dag, køberen må råde over boligen, før den officielle overtagelsesdag. Det kan fx være for at male eller flytte ting ind. Risikoen for boligen kan gå over til køberen allerede den dag, så aftal skriftligt, hvem der er forsikret fra hvornår.",
  sellersHalf:
    "Ja, hvis sælger vil være fri for det meste af ansvaret for skjulte fejl. Så skal sælger fremlægge en tilstandsrapport og en elinstallationsrapport og tilbyde at betale halvdelen af prisen på den ejerskifteforsikring, der bliver tilbudt. Vælger køber en dyrere forsikring, betaler køber selv forskellen.",
  contents:
    "Giv selskabet besked om den nye adresse og flyttedatoen. Indboforsikringen kan normalt flytte med, men prisen og forsikringssummen kan ændre sig. Spørg også, om dine ting er dækket begge steder, mens du flytter, og under selve transporten.",
} as const;

/** For people selling their home: what to do with the insurances they already have. */
export const HOME_SALE_GUIDE: GuideArticleContent = {
  path: "/guide/forsikring-ved-boligsalg",
  breadcrumb: "Forsikring ved boligsalg",
  metaTitle: "Forsikring ved boligsalg: refusion af ejerskifteforsikring",
  metaDescription:
    "Sælger du bolig? Se, hvad der sker med husforsikringen, hvornår den stopper, om du kan få refusion af ejerskifteforsikringen, og hvad du gør med indboet.",
  heading: "Forsikring ved boligsalg: hvad sker der med dine forsikringer, når du sælger?",
  updated: "28. december 2026",
  summary:
    "Husforsikringen dækker som udgangspunkt til overtagelsesdagen, typisk kl. 12, og stopper ikke automatisk. Bed om en skriftlig bekræftelse på, hvornår den ophører. Om du kan få refusion af ejerskifteforsikringen, afhænger af vilkårene. Husk også at opdatere indboforsikringen, når du flytter til en ny adresse.",
  image: {
    src: "/images/guides/tomt-vaerelse.webp",
    alt: "Et par står i døren til et tømt værelse med en flyttekasse",
  },
  types: ["house", "home_contents"],
  sections: [
    {
      id: "husforsikring",
      title: "Hvad sker der med husforsikringen, når du sælger?",
      blocks: [
        { text: SALE_ANSWERS.house },
        {
          text: "Opsig ikke [husforsikringen](/husforsikring), før køberen har overtaget huset. Indtil da er det som udgangspunkt dig, der har risikoen, hvis der fx sker en brand eller en vandskade. Det gælder også, selv om huset er tømt, og du selv er flyttet.",
        },
        {
          text: "Køberen tegner sin egen husforsikring fra overtagelsesdagen. Efter en aftale i forsikringsbranchen kan købers nye selskab give dit selskab besked, så din police bliver slettet fra den dag. Regn ikke med, at det sker af sig selv. Har du ikke hørt noget kort efter overtagelsen, så ring til dit selskab.",
        },
        {
          text: "Har du betalt for en periode efter salget, så spørg, om du får beløbet tilbage, og hvornår det bliver udbetalt.",
        },
      ],
    },
    {
      id: "overtagelse-og-disposition",
      title: "Overtagelsesdag og dispositionsdag",
      blocks: [
        {
          text: "Overtagelsesdagen er den dag, boligen officielt skifter ejer. Datoen står i købsaftalen, og i mange købsaftaler sker det kl. 12. Tjek, hvad der står i din.",
        },
        { text: SALE_ANSWERS.dispositionDay },
        {
          text: "Får køberen nøglerne før tid, bør I have tre ting på plads:",
        },
        {
          checklist: [
            "Datoen, hvor ansvaret for boligen går over til køberen, står i købsaftalen eller i et tillæg.",
            "Køberens husforsikring gælder fra den dato, og I har set bekræftelsen.",
            "Dit eget selskab ved, at køberen får adgang til boligen, før den er overtaget.",
          ],
        },
        {
          text: "Er du i gang med en skadesag på huset, så afklar den, inden I skifter ejer. Aftal med køberen og selskabet, hvem der får erstatningen, og hvem der får skaden udbedret. En skade, der er sket, mens du ejede huset, skal du melde til dit eget selskab.",
        },
      ],
    },
    {
      id: "ejerskifteforsikring",
      title: "Ejerskifteforsikring, når du sælger",
      blocks: [
        {
          text: "Som sælger kan du have ansvar for skjulte fejl og mangler i op til 10 år efter salget. Bruger du huseftersynsordningen, slipper du for det meste af det ansvar. Det kræver, at du giver køberen en gyldig tilstandsrapport, en gyldig elinstallationsrapport og et tilbud på en [ejerskifteforsikring](/ejerskifteforsikring), hvor du betaler halvdelen.",
        },
        {
          text: "Ordningen gælder, selv om køberen siger nej til forsikringen. Den fritager dig ikke, hvis du har handlet svigagtigt eller groft uagtsomt, fx ved ikke at fortælle om en fejl, du kendte til.",
        },
        {
          subsections: [
            {
              title: "Sælgers andel",
              text: "Du skal tilbyde at betale halvdelen af prisen på den ejerskifteforsikring, du har indhentet tilbud på. Vælger køberen et andet selskab eller en dyrere forsikring, betaler du stadig kun halvdelen af prisen på den, du har tilbudt. Aftal med ejendomsmægleren, hvordan beløbet bliver afregnet.",
            },
            {
              title: "Sælgeransvarsforsikring",
              text: "Der kan være et ansvar tilbage, også når du bruger ordningen. Det gælder fx ulovlige bygningsindretninger, ulovlige kloakinstallationer eller en forurenet grund. En sælgeransvarsforsikring kan dække den slags krav, hvis du bliver dømt til at betale. Den er frivillig. Se efter i vilkårene, hvad der er med.",
            },
          ],
        },
      ],
    },
    {
      id: "refusion",
      title: "Refusion af ejerskifteforsikring: kan du få penge tilbage?",
      blocks: [
        { text: SALE_ANSWERS.refund },
        {
          text: "Spørgsmålet handler om den ejerskifteforsikring, du selv tegnede, da du købte boligen. Den er betalt på én gang for hele perioden. Sælger du, før perioden er gået, er der altså år, du har betalt for, men ikke bruger.",
        },
        {
          text: "Du kan ikke få pengene tilbage ved at bruge den korte opsigelse med 30 dages varsel. Den gælder ikke for ejerskifteforsikringer. Kontakt i stedet selskabet, når boligen er solgt, og hav disse oplysninger klar:",
        },
        {
          table: {
            title: "Det skal du tjekke, før du beder om refusion af ejerskifteforsikringen",
            rowHeader: "Tjek",
            columns: ["Hvorfor"],
            rows: [
              {
                label: "Om tilbagebetaling står i vilkårene",
                cells: ["Det er vilkårene, der afgør, om du har ret til noget"],
              },
              {
                label: "Om forsikringen løber i 5 eller 10 år",
                cells: ["Løbetiden har betydning for, hvor meget af perioden der er tilbage"],
              },
              {
                label: "Startdato og overtagelsesdag",
                cells: ["Selskabet skal vide, hvor længe forsikringen har været i brug"],
              },
              {
                label: "Dokumentation for salget",
                cells: ["Selskabet kan bede om fx købsaftalen eller det tinglyste skøde"],
              },
              {
                label: "Hvem der har betalt præmien",
                cells: ["Sælger betalte måske halvdelen, da du købte. Spørg, hvad det betyder for beløbet"],
              },
            ],
          },
          note: `${COVER_NOTE} Læs betingelserne for din egen ejerskifteforsikring.`,
        },
        {
          text: "Har du en skade, som ejerskifteforsikringen måske dækker, så meld den, før du sælger. Spørg samtidig selskabet, om en skade har betydning for en eventuel tilbagebetaling.",
        },
      ],
    },
    {
      id: "indbo",
      title: "Indboforsikring, når du flytter",
      blocks: [
        { text: SALE_ANSWERS.contents },
        {
          text: "Hvad du ellers skal gøre, afhænger af, hvor du flytter hen. Læs om [indboforsikring](/indboforsikring), hvis du flytter til en lejebolig, og om [forsikring til lejligheden](/lejlighedsforsikring), hvis du køber eller lejer en lejlighed. Køber du hus, er der en tjekliste i guiden om [forsikring ved boligkøb](/forsikring-ved-boligkoeb).",
        },
        {
          text: "Er der en periode, hvor dine ting står på et lager eller hos familien, så spørg, om de er dækket der. Du kan læse mere om overgangen mellem to adresser i guiden om [flytning og forsikring](/forsikring-ved-sammenflytning).",
        },
      ],
    },
    {
      id: "tjekliste",
      title: "Tjekliste: forsikring ved boligsalg",
      blocks: [
        {
          checklist: [
            "Find policerne på hus, ejerskifte og indbo frem, når boligen bliver sat til salg.",
            "Få lavet tilstandsrapport og elinstallationsrapport, og indhent et tilbud på ejerskifteforsikring til køberen.",
            "Aftal overtagelsesdag og en eventuel dispositionsdag skriftligt.",
            "Giv husforsikringsselskabet besked om datoen, og hold forsikringen i gang til overtagelsen.",
            "Bed om en skriftlig bekræftelse på, hvornår husforsikringen ophører.",
            "Spørg, om du kan få en del af din egen ejerskifteforsikring tilbage.",
            "Meld den nye adresse til indboforsikringen, og ret forsikringssummen, hvis du har fået mere eller mindre plads.",
          ],
        },
        {
          text: "Skal du have forsikringer til en ny bolig, kan du få tilbud på hus og indbo i samme formular.",
        },
        { cta: "Få tilbud på hus og indbo" },
      ],
    },
  ],
  faq: [
    {
      question: "Kan jeg få refusion af min ejerskifteforsikring, hvis jeg sælger huset?",
      answer: SALE_ANSWERS.refund,
    },
    { question: "Hvad sker der med husforsikringen, når man sælger?", answer: SALE_ANSWERS.house },
    {
      question: "Hvornår skal jeg opsige husforsikringen ved salg?",
      answer:
        "Først når køberen overtager boligen. Giv selskabet besked om overtagelsesdagen i god tid, så forsikringen kan stoppe på den rigtige dato. Opsiger du for tidligt, står du uden dækning, mens du stadig har ansvaret for huset.",
    },
    { question: "Hvad er en dispositionsdag?", answer: SALE_ANSWERS.dispositionDay },
    {
      question: "Skal sælger betale halvdelen af ejerskifteforsikringen?",
      answer: SALE_ANSWERS.sellersHalf,
    },
    {
      question: "Hvad sker der, hvis køber ikke vil have ejerskifteforsikring?",
      answer:
        "Du er stadig fri for det meste af ansvaret for skjulte fejl, hvis du har fremlagt de to rapporter og tilbudt at betale halvdelen af forsikringen. Køberen tager så selv risikoen for de fejl, forsikringen ville have dækket. Du skal stadig fortælle om fejl, du kender til.",
    },
    {
      question: "Hvad skal jeg gøre med indboforsikringen, når jeg flytter?",
      answer: SALE_ANSWERS.contents,
    },
  ],
  sources: [
    {
      label: "Boliga: Hvad sker der med dine forsikringer, når du sælger din bolig?",
      href: "https://www.boliga.dk/artikel/hvad-sker-der-med-dine-forsikringer-naar-du-saelger-din-bolig",
    },
    {
      label: "Forsikringsoplysningen: Spørgsmål og svar om ejerskifteforsikring",
      href: "https://forsikringsoplysningen.dk/faq/ejerskifteforsikring",
    },
    CANCEL_SOURCE,
    {
      label: "Forsikring & Pension: Aftale om overtagelse af bygningsforsikring ved ejerskifte",
      href: "https://fogp.dk/media/cwqh3bty/bilag-aftale-om-overtagelse-af-bygningsforsikring-ved-ejerskifte.pdf",
    },
  ],
  ctaBand: { title: "Få tilbud på forsikringer til din nye bolig", text: CTA_BAND_TEXT },
};

const CHECK_ANSWERS = {
  required:
    "Har du bil, motorcykel eller knallert, skal køretøjet have en ansvarsforsikring. Det samme gælder en ATV med nummerplader. Har du hund, skal den også have en ansvarsforsikring, og det skal en hest, en speedbåd og en vandscooter også. Indbo-, hus-, ulykkes-, livs- og rejseforsikring er frivillige.",
  house:
    "Nej, loven kræver ikke, at du har en husforsikring. Men har du lån i huset, kræver banken eller realkreditinstituttet stort set altid, at det er brandforsikret. Brandforsikringen er typisk en del af husforsikringen. Uden den står du selv med udgiften, hvis huset bliver skadet.",
  liabilityOrKasko:
    "Ansvarsforsikringen dækker skader, du laver på andre personer og deres ting, og den er lovpligtig for biler, motorcykler og knallerter. Kaskoforsikringen dækker skader på dit eget køretøj, fx ved uheld eller tyveri. Den er frivillig, men kan være et krav, hvis du har lån i køretøjet.",
} as const;

/** The guide around the checklist (config/insurance-check.ts). */
export const CHECK_GUIDE: GuideArticleContent = {
  path: "/guide/forsikringstjek",
  breadcrumb: "Forsikringstjek",
  metaTitle: "Forsikringstjek: lovpligtige og relevante forsikringer",
  metaDescription:
    "Tjek hvilke forsikringer der er lovpligtige, og hvilke der typisk er relevante for din bolig, bil, husstand og rejser. Få tilbud med én formular.",
  heading: "Forsikringstjek: hvilke forsikringer skal du have?",
  intro:
    "Kun få forsikringer er et lovkrav. Resten afhænger af, hvordan du bor, hvad du kører i, og hvem du deler hverdagen med.",
  updated: "28. december 2026",
  summary:
    "Har du bil, motorcykel, knallert eller hund, skal du have en ansvarsforsikring. Andre forsikringer er frivillige, men indboforsikring er typisk relevant for alle, og har du lån i huset, kræver banken stort set altid en brandforsikring. Svar på spørgsmålene herunder, og se en liste, der passer til dine svar.",
  image: {
    src: "/images/guides/telefon-og-notesbog.webp",
    alt: "En mand ved køkkenbordet taler i telefon og tager noter",
  },
  types: [],
  sections: [
    {
      id: REQUIRED_SECTION_ID,
      title: "Lovpligtige forsikringer i Danmark",
      blocks: [
        { text: CHECK_ANSWERS.required },
        {
          table: {
            title: "Hvem skal have en ansvarsforsikring?",
            rowHeader: "Har du",
            columns: ["Lovkrav", "Læs mere"],
            rows: [
              { label: "Bil eller elbil", cells: ["Ansvarsforsikring", "[Bilforsikring](/bilforsikring) og [elbilforsikring](/elbilforsikring)"] },
              { label: "Motorcykel eller knallert", cells: ["Ansvarsforsikring", "[MC- og knallertforsikring](/mc-forsikring)"] },
              { label: "ATV med nummerplader", cells: ["Ansvarsforsikring", "[ATV-forsikring](/mc-forsikring)"] },
              { label: "Hund", cells: ["Ansvarsforsikring", "[Hundeforsikring](/dyreforsikring)"] },
              { label: "Hest", cells: ["Ansvarsforsikring for skader, hesten laver, når den er løs", "[Hesteforsikring](/dyreforsikring)"] },
              { label: "Speedbåd eller vandscooter", cells: ["Ansvarsforsikring", "[Bådforsikring](/baadforsikring)"] },
            ],
          },
          note: "Tabellen gælder private. Driver du virksomhed eller har du ansatte, gælder der andre krav. Dækning og vilkår varierer mellem selskaber.",
        },
        {
          text: "Fælles for lovkravene er, at de beskytter andre. Forsikringen betaler, når dit køretøj eller dit dyr laver skade på andre mennesker eller deres ting. Den dækker ikke dine egne ting eller dig selv.",
        },
      ],
    },
    {
      id: "bolig",
      title: "Forsikringer til din bolig",
      blocks: [
        {
          text: "Hvilke forsikringer der er relevante for hjemmet, afhænger mest af, hvem der ejer bygningen. Dine ting er dit eget ansvar, uanset hvordan du bor.",
        },
        {
          subsections: [
            {
              title: "Ejerbolig",
              text: "Ejer du et hus, er en [husforsikring](/husforsikring) typisk relevant, fordi den dækker selve bygningen. Den er ikke et lovkrav, men har du lån i huset, kræver banken eller realkreditinstituttet stort set altid en brandforsikring. Ejer du en lejlighed, er bygningen som regel forsikret gennem ejerforeningen. Læs mere om [forsikring til lejlighed](/lejlighedsforsikring).",
            },
            {
              title: "Andelsbolig",
              text: "Andelsforeningen forsikrer som regel bygningen. Spørg foreningen, hvad dens forsikring dækker, og hvad du selv skal sørge for. En [indboforsikring](/indboforsikring) dækker dine ting og typisk også dit ansvar over for andre.",
            },
            {
              title: "Lejebolig",
              text: "Udlejers forsikring dækker kun bygningen. Den dækker hverken dine møbler, dit tøj eller din elektronik, hvis der sker en brand, en vandskade eller et indbrud. Er du lige flyttet hjemmefra, kan du læse om [flytning og forsikring](/forsikring-ved-sammenflytning).",
            },
            {
              title: "Sommerhus",
              text: "Et sommerhus har sin egen forsikring. En [fritidshusforsikring](/fritidshusforsikring) dækker bygningen. Tingene i huset er ofte ikke dækket af den almindelige indboforsikring, så spørg selskabet, hvordan de er dækket. Lejer du huset ud, skal selskabet også vide det.",
            },
          ],
        },
      ],
    },
    {
      id: "bil-og-mc",
      title: "Forsikringer til bil, elbil og MC",
      blocks: [
        { text: CHECK_ANSWERS.liabilityOrKasko },
        {
          subsections: [
            {
              title: "Bil og elbil",
              text: "Kravet om ansvarsforsikring er det samme for [bil](/bilforsikring) og [elbil](/elbilforsikring). Forsikringen skal gælde, før bilen kører på offentlig vej. Læs om [forsikring ved køb og salg af bil](/forsikring-til-ny-bil), hvis du er ved at skifte bil.",
            },
            {
              title: "Motorcykel, ATV og knallert",
              text: "En motorcykel skal have en ansvarsforsikring, og det skal en knallert 30 og en knallert 45 også. En ATV skal have en, når den er indregistreret. Ansvarsforsikringen dækker ikke dig selv som fører. Læs mere om [forsikring til MC, ATV og knallert](/mc-forsikring).",
            },
          ],
        },
      ],
    },
    {
      id: "husstand",
      title: "Forsikringer til husstanden",
      blocks: [
        {
          text: "Når andre er afhængige af dig, eller du har ansvar for et dyr, kommer der flere forsikringer i spil. Her er kun hundens og hestens ansvarsforsikring et lovkrav.",
        },
        {
          subsections: [
            {
              title: "Børn",
              text: "En [ulykkesforsikring](/ulykkesforsikring) udbetaler et beløb, hvis en ulykke giver varigt mén. Den følger den enkelte person, så tjek, om børnene står på policen. Nogle børn er dækket gennem en af forældrenes forsikringer. Det står i betingelserne.",
            },
            {
              title: "Samlever",
              text: "Én indboforsikring kan ofte dække hele husstanden, men ulykkesforsikringen er personlig. Har I lån sammen, ser mange også på en [livsforsikring](/livsforsikring), der udbetaler et beløb til de efterladte. Mange har allerede en gennem pensionen, og det kan du se på PensionsInfo.",
            },
            {
              title: "Kæledyr",
              text: "En hund skal have en ansvarsforsikring, men det skal en kat ikke. Hundens ansvar kan være med i indboforsikringen, og det er det ikke altid, så se efter i policen. En sygeforsikring til dyret er frivillig og kan dække en del af regningen hos dyrlægen. Læs mere om [dyreforsikring](/dyreforsikring).",
            },
          ],
        },
      ],
    },
    {
      id: "rejser",
      title: "Rejseforsikring og dækning gennem andre forsikringer",
      blocks: [
        {
          text: "En [rejseforsikring](/rejseforsikring) er frivillig. Den dækker typisk behandling og hjemtransport, hvis du bliver akut syg eller kommer til skade på rejsen. Det blå EU-sygesikringskort dækker nødvendig behandling i det offentlige i de europæiske lande, hvor det gælder, men ikke hjemtransport.",
        },
        {
          text: "Før du køber en ny forsikring, kan du se, om du allerede har dækningen et andet sted. Det gælder ikke kun rejser:",
        },
        {
          checklist: [
            "Indboforsikringen kan have rejsedækning, hundeansvar eller dækning af en lille jolle med.",
            "Et betalingskort kan have rejsedækning. Den er forskellig fra bank til bank.",
            "Pensionen og arbejdet kan give dig en livs-, ulykkes- eller [sundhedsforsikring](/sundhedsforsikring).",
            "Bolig- eller ejerforeningen har som regel forsikret bygningen.",
          ],
        },
        {
          text: "Betaler du for den samme dækning to steder, er det et af de steder, du kan [spare penge på forsikringer](/guide/spare-paa-forsikringer). Tjek vilkårene, før du siger noget op.",
        },
      ],
    },
    {
      id: "faa-tilbud",
      title: "Sådan bruger du dit forsikringstjek til at få tilbud",
      blocks: [
        {
          text: "Knappen under din liste åbner formularen med de samme forsikringer valgt. Du bestemmer selv, om du vil have tilbud på dem alle.",
        },
        {
          steps: [
            {
              title: "Sammenlign listen med dine policer",
              text: "Se, hvilke forsikringer du har i dag, hvad de dækker, og om noget mangler eller står to steder.",
            },
            {
              title: "Vælg det, du vil have tilbud på",
              text: "Du kan tilføje eller fjerne forsikringer i formularen. Vi spørger aldrig om dit helbred.",
            },
            {
              title: "Hold tilbuddet op mod din police",
              text: "Se på dækning, selvrisiko og samlet pris for et år. Du siger selv ja eller nej.",
            },
          ],
        },
        {
          text: "Skifter du selskab, så vent med at opsige den gamle forsikring, til den nye er på plads. På siden om, [hvornår og hvordan du skifter](/guide/hvornaar-skifte-forsikring), kan du beregne din seneste opsigelsesdato. Du kan også se, [hvem der kan give dig tilbud](/partnere).",
        },
        { cta: "Få tilbud på dine forsikringer" },
      ],
    },
  ],
  faq: [
    { question: "Hvilke forsikringer er lovpligtige i Danmark?", answer: CHECK_ANSWERS.required },
    {
      question: "Skal jeg have indboforsikring, når jeg bor til leje?",
      answer:
        "Det er ikke et lovkrav. Men udlejers forsikring dækker kun bygningen, ikke dine ting eller dit ansvar over for andre. Det gør en indboforsikring typisk, og derfor er den relevant for de fleste lejere.",
    },
    { question: "Er husforsikring lovpligtig?", answer: CHECK_ANSWERS.house },
    { question: "Hvad er forskellen på ansvar og kasko?", answer: CHECK_ANSWERS.liabilityOrKasko },
    {
      question: "Skal min hund have en ansvarsforsikring?",
      answer:
        "Ja. Alle hunde i Danmark skal have en ansvarsforsikring. Den dækker skader, som hunden laver på andre. Den kan være med i din indboforsikring, men det er den ikke altid, så se efter i policen.",
    },
    {
      question: "Er jeg dækket på rejsen gennem min indboforsikring?",
      answer:
        "Måske. Nogle indboforsikringer har rejsedækning med, og hos andre er den et tilvalg. Tjek, hvem der er dækket, hvilke lande dækningen gælder i, og hvor længe rejsen må vare.",
    },
    {
      question: "Kan jeg få tilbud på flere forsikringer på én gang?",
      answer:
        "Ja. Du vælger de forsikringer, du vil have tilbud på, og udfylder én formular. Bruger du forsikringstjekket, er de valgt på forhånd, og du kan tilføje eller fjerne nogen undervejs.",
    },
  ],
  sources: [
    {
      label: "Info Norden (Nordisk Ministerråd): Privatforsikring i Danmark",
      href: "https://www.norden.org/da/info-norden/privatforsikring-i-danmark",
    },
    {
      label: "borger.dk: Bilforsikringer",
      href: "https://www.borger.dk/transport-trafik-rejser/biler-og-koerekort/biler/bilforsikringer",
    },
    {
      label: "Forsikringsoplysningen: ATV-forsikring",
      href: "https://forsikringsoplysningen.dk/bil-og-motor/atv-forsikring/",
    },
    {
      label: "Mark- og vejfredsloven § 4 b om hestens ansvarsforsikring",
      href: "https://danskelove.dk/mark-og-vejfredsloven/4b",
    },
    { label: "Lex: Hundeansvarsforsikring", href: "https://lex.dk/hundeansvarsforsikring" },
    {
      label: "Bolius: Brandforsikring af boligen",
      href: "https://www.bolius.dk/brandforsikring-af-boligen-18406",
    },
    {
      label: "Forsikringsoplysningen: Rejseforsikring",
      href: "https://forsikringsoplysningen.dk/ferie-og-rejse/rejseforsikring/",
    },
  ],
  ctaBand: { title: "Få tilbud på forsikringerne fra dit tjek", text: CTA_BAND_TEXT },
};

const COVER_SOURCES = {
  kasko: {
    label: "Forsikringsoplysningen: Kaskoforsikring",
    href: "https://forsikringsoplysningen.dk/bil-og-motor/kaskoforsikring",
  },
  motorFaq: {
    label: "Forsikringsoplysningen: Spørgsmål og svar om motorforsikring",
    href: "https://forsikringsoplysningen.dk/faq/motorforsikring/",
  },
  houseFaq: {
    label: "Forsikringsoplysningen: Spørgsmål og svar om hus- og fritidshusforsikring",
    href: "https://forsikringsoplysningen.dk/faq/hus-og-fritidshusforsikring/",
  },
  borger: {
    label: "borger.dk: Bilforsikringer",
    href: "https://www.borger.dk/transport-trafik-rejser/biler-og-koerekort/biler/bilforsikringer",
  },
  youngDriver: {
    label: "FDM: Ung bilist? Sådan skal du forsikres",
    href: "https://fdm.dk/guides/rettigheder-garanti-og-forsikring/ung-bilist-saadan-skal-du-forsikres",
  },
} as const satisfies Record<string, Source>;

const KASKO_ANSWERS = {
  difference:
    "Forskellen er, hvad der er dækket på din egen bil. Ansvarsforsikringen er lovpligtig og dækker kun skader, du laver på andre. Delkasko er et frivilligt tillæg, der typisk dækker brand og tyveri, men ikke uheld. Kasko er også frivillig og dækker typisk både uheld, tyveri, brand og hærværk.",
  liability:
    "Ansvarsforsikringen dækker skader, du laver på andre mennesker og deres ting med bilen. Den dækker også dine passagerer. Den dækker aldrig skader på din egen bil eller på dig selv som fører. Alle biler, der kører på offentlig vej, skal have den.",
  partial:
    "Delkasko dækker typisk brand og tyveri, men ikke skader på din egen bil efter et uheld. Der er ikke en fast standard for, hvad delkasko skal indeholde. To selskaber kan bruge det samme ord om to forskellige dækninger, så det er betingelserne, der afgør, hvad du får.",
  full: "Kasko dækker skader på din egen bil, fx efter et uheld, også når du selv er skyld i det. Den dækker også tyveri, hærværk og brand. Du betaler normalt selv en del af skaden, som kaldes selvrisiko.",
} as const;

/** What the three levels of car cover hold. The car page has the short version. */
export const CAR_COVER_GUIDE: GuideArticleContent = {
  path: "/guide/ansvar-delkasko-kasko",
  breadcrumb: "Ansvar, delkasko og kasko",
  metaTitle: "Ansvar, delkasko og kasko: hvad er forskellen?",
  metaDescription:
    "Hvad er forskellen på ansvar, delkasko og kasko? Se, hvad hver dækning typisk omfatter, hvornår kasko giver mening, og hvad der gælder for elbiler.",
  heading: "Ansvar, delkasko og kasko på bil: hvad er forskellen?",
  updated: "29. december 2026",
  summary:
    "Ansvarsforsikringen er lovpligtig og dækker skader på andre, aldrig din egen bil eller dig som fører. Delkasko er et frivilligt tillæg, der typisk dækker brand og tyveri, men ikke uheld. Kasko dækker typisk også uheld og hærværk. Er bilen købt på lån eller afbetaling, er kasko normalt et krav.",
  image: {
    src: "/images/guides/ny-bil.webp",
    alt: "En kvinde holder bilnøglen op ved siden af sin nye bil på en villavej",
  },
  types: ["car"],
  sections: [
    {
      id: "forskellen",
      title: "Hvad er forskellen på ansvar, delkasko og kasko?",
      blocks: [
        { text: KASKO_ANSWERS.difference },
        {
          text: "Du kan tænke på det som tre trin. Ansvar er bunden, som alle biler skal have. Oven på den kan du lægge enten delkasko eller kasko. Uanset hvad du vælger, er ansvarsforsikringen med. Har du brug for det korte overblik over pris og dækning, kan du læse om [bilforsikring](/bilforsikring).",
        },
      ],
    },
    {
      id: "sammenligning",
      title: "Sammenligning: ansvar, delkasko og kasko",
      panel: true,
      blocks: [
        {
          table: {
            title: "Det dækker ansvar, delkasko og kasko typisk",
            rowHeader: "Skade",
            columns: ["Ansvar", "Delkasko", "Kasko"],
            rows: [
              {
                label: "Skader på andre",
                cells: ["Ja", "Ja, gennem ansvarsforsikringen", "Ja, gennem ansvarsforsikringen"],
              },
              { label: "Egne skader ved uheld", cells: ["Nej", "Typisk nej", "Ja"] },
              { label: "Tyveri", cells: ["Nej", "Typisk ja", "Ja"] },
              { label: "Brand", cells: ["Nej", "Typisk ja", "Ja"] },
              { label: "Hærværk", cells: ["Nej", "Varierer", "Ja"] },
              {
                label: "Glasskader, fx stenslag i ruden",
                cells: ["Nej", "Varierer, ofte et tilvalg", "Ja, normalt med selvrisiko"],
              },
              {
                label: "Parkeringsskade med ukendt ansvarlig",
                cells: ["Nej", "Typisk nej", "Ja, normalt med selvrisiko"],
              },
              {
                label: "Redningshjælp i udlandet",
                cells: ["Nej", "Varierer", "Ja, når bilens totalvægt er højst 3,5 tons"],
              },
              { label: "Personskade på føreren", cells: ["Nej", "Nej", "Nej"] },
            ],
          },
          note: "Dækning og vilkår varierer mellem selskaber, især for delkasko. Tjek altid betingelserne for det konkrete tilbud.",
        },
        {
          text: "Læg mærke til den nederste række. Kommer du selv til skade, mens du kører, hjælper hverken ansvar, delkasko eller kasko. Det kræver en førerulykkesforsikring eller en almindelig [ulykkesforsikring](/ulykkesforsikring).",
        },
      ],
    },
    {
      id: "ansvar",
      title: "Hvad dækker den lovpligtige ansvarsforsikring?",
      blocks: [
        { text: KASKO_ANSWERS.liability },
        {
          text: "Kører du ind i en anden bil, betaler din ansvarsforsikring altså for den anden bil og for de mennesker, der er kommet til skade. Din egen bil må du selv betale for at få repareret, hvis du kun har ansvar.",
        },
        {
          text: "Betaler du ikke ansvarsforsikringen, kan politiet inddrage nummerpladerne. Sker der en skade imens, kan du selv komme til at betale den. Det kan blive meget dyrt, især hvis mennesker er kommet til skade.",
        },
      ],
    },
    {
      id: "delkasko",
      title: "Hvad dækker delkasko?",
      blocks: [
        { text: KASKO_ANSWERS.partial },
        {
          text: "Hos nogle selskaber dækker delkasko kun, hvis bilen bliver stjålet og ikke fundet igen, eller hvis den bliver totalskadet. Hos andre er der flere slags skader med. Vejhjælp, glasdækning, dækning af føreren og lånebil er ofte noget, du skal vælge til.",
        },
        {
          text: "Får du tilbudt delkasko, kan du stille selskabet disse spørgsmål:",
        },
        {
          checklist: [
            "Hvilke skader er dækket, og er brand, tyveri og hærværk alle med?",
            "Er glasskader med, eller er det et tilvalg?",
            "Er der hjælp at få, hvis bilen går i stykker i udlandet?",
            "Hvor stor er selvrisikoen, og er den den samme for alle skader?",
          ],
        },
      ],
    },
    {
      id: "kasko",
      title: "Hvad dækker kasko, og hvad dækker den ikke?",
      blocks: [
        { text: KASKO_ANSWERS.full },
        {
          text: "Kasko dækker også, når en ukendt bilist har ramt din parkerede bil. I en kaskoforsikring er der desuden altid en redningsforsikring til ture i udlandet, når bilens totalvægt er højst 3,5 tons.",
        },
        {
          subsections: [
            {
              title: "Det dækker kasko typisk ikke",
              text: "Kasko er til pludselige skader, ikke til bilens almindelige alder og slid. Den dækker heller ikke, hvis du selv har brudt nogle helt grundlæggende regler. Listen herunder viser de typiske undtagelser.",
            },
          ],
        },
        {
          exclusions: [
            "Rust og almindeligt slid",
            "Små stenslag i lakken og ridser",
            "Fejl i motor, mekanik og elektronik, medmindre de skyldes fx brand, lynnedslag, eksplosion, tyveri, røveri, hærværk eller transport af bilen",
            "Skader, du har lavet med vilje eller ved grov uagtsomhed",
            "Skader, der sker, mens føreren er påvirket af alkohol eller andet",
            "Skader, der sker, mens føreren ikke har gyldigt kørekort",
          ],
        },
        {
          subsections: [
            {
              title: "Tilvalg til kasko",
              text: "Med friskade slipper du for selvrisiko ved udvalgte skader, fx på glas. Bilafsavn giver et beløb, mens du må undvære bilen. Værdiforringelse dækker, at en nyere bil kan være mindre værd efter en stor reparation, og kan normalt kun vælges til biler på højst 3 år. En lånebil er som udgangspunkt også et tilvalg.",
            },
          ],
        },
      ],
    },
    {
      id: "hvornaar",
      title: "Hvornår giver ansvar, delkasko eller kasko typisk mening?",
      blocks: [
        {
          text: "Ansvar skal du have. Resten handler om, hvor meget bilen er værd, og hvad det ville betyde for dig at miste den. Vi kan ikke sige, hvad der er rigtigt for dig, men her er det, mange ser på.",
        },
        {
          subsections: [
            {
              title: "Ny bil",
              text: "Jo mere bilen er værd, jo større er tabet, hvis den bliver totalskadet. Derfor er kasko almindeligt på nye og nyere biler. Læs, hvad du skal have styr på, før du henter bilen, i guiden om [forsikring til ny bil](/forsikring-til-ny-bil).",
            },
            {
              title: "Lån og leasing",
              text: "Er bilen købt på lån eller afbetaling, kræver långiveren normalt kasko. Leaser du bilen, står kravet til forsikringen i leasingaftalen. Læs aftalen, før du beder om tilbud, så du ved, hvilken dækning tilbuddet mindst skal have.",
            },
            {
              title: "Ældre bil",
              text: "Er bilen ikke så meget værd længere, kan du sammenligne prisen på kasko for et år med det, du kunne få for bilen i dag. Nogle vælger så delkasko eller kun ansvar. Til gengæld betaler du selv for skaden, når den ikke er dækket, og i værste fald mister du hele bilens værdi.",
            },
          ],
        },
      ],
    },
    {
      id: "elbil",
      title: "Elbil: det skal du være opmærksom på",
      blocks: [
        {
          text: "En elbil har de samme tre muligheder som andre biler: ansvar, delkasko og kasko. Forskellen er udstyret. Ifølge Forsikringsoplysningen er ladekablet dækket af bilens kaskoforsikring, hvis det bliver stjålet eller udsat for hærværk.",
        },
        {
          text: "Ladeboksen derhjemme kan høre til i bilens forsikring eller i husets. Det er forskelligt fra selskab til selskab, så spørg, før du får brug for det. Spørg også, hvilke skader på batteriet der er dækket, for det er en af de dyreste dele i bilen. Du finder flere spørgsmål til selskabet på siden om [elbilforsikring](/elbilforsikring).",
        },
      ],
    },
    {
      id: "sammenlign",
      title: "Sådan sammenligner du tilbud på samme dækning",
      blocks: [
        {
          text: "Et tilbud på delkasko er typisk billigere end et på kasko, men det dækker også mindre. Sammenlign derfor kun priser på den samme slags dækning.",
        },
        {
          steps: [
            {
              title: "Vælg dækningen først",
              text: "Bestem dig for ansvar, delkasko eller kasko, og bed om det samme i alle tilbud.",
            },
            {
              title: "Hold selvrisikoen ens",
              text: "Læs, hvad [selvrisiko på en forsikring](/guide/selvrisiko) betyder for prisen, og brug det samme beløb hver gang.",
            },
            {
              title: "Tjek tilvalg og undtagelser",
              text: "Se efter, om glas, vejhjælp og dækning af føreren er med i prisen.",
            },
            {
              title: "Se på hele året",
              text: "Sammenlign den samlede pris for et år inkl. gebyrer.",
            },
          ],
        },
        { cta: "Få tilbud på bilforsikring" },
        {
          text: "Du finder flere emner i oversigten over [alle vores guides om forsikring](/guide).",
        },
      ],
    },
  ],
  faq: [
    { question: "Hvad er forskellen på ansvar, delkasko og kasko?", answer: KASKO_ANSWERS.difference },
    {
      question: "Er kaskoforsikring lovpligtig?",
      answer:
        "Nej. Det er kun ansvarsforsikringen, der er lovpligtig. Kasko er frivillig, men er bilen købt på lån eller afbetaling, er kasko normalt et krav fra långiveren. Leaser du bilen, står kravet i leasingaftalen.",
    },
    {
      question: "Dækker ansvarsforsikringen skader på min egen bil?",
      answer:
        "Nej. Ansvarsforsikringen dækker kun skader, du laver på andre mennesker og deres ting. Skader på din egen bil efter et uheld kræver en kaskoforsikring, medmindre en anden er skyld i skaden og skal betale.",
    },
    {
      question: "Dækker delkasko skader ved uheld?",
      answer:
        "Typisk ikke. Delkasko dækker som regel brand og tyveri, men ikke skader på din egen bil efter et sammenstød. Indholdet varierer, og nogle selskaber dækker fx, hvis bilen bliver totalskadet. Læs betingelserne, før du vælger.",
    },
    {
      question: "Skal jeg have kasko, hvis bilen er købt på lån?",
      answer:
        "Normalt ja. Banken eller den, der har solgt bilen på afbetaling, kræver som regel kasko, så længe du skylder penge. Det er ikke et lovkrav, men et krav i din låneaftale. Se efter i aftalen, eller spørg långiveren.",
    },
    {
      question: "Dækker kasko glasskader og parkeringsskader?",
      answer:
        "Ja, normalt med selvrisiko. Det gælder også, når du ikke ved, hvem der har ramt din parkerede bil. Med en friskadedækning kan du hos nogle selskaber slippe for selvrisiko ved udvalgte skader, fx på glas.",
    },
    {
      question: "Er ladekablet dækket på en elbil?",
      answer:
        "Ja, hvis bilen har kasko. Ifølge Forsikringsoplysningen dækker bilens kaskoforsikring, hvis ladekablet bliver stjålet eller udsat for hærværk. Ladeboksen kan være dækket af enten bilens eller husets forsikring, så spørg selskabet.",
    },
  ],
  sources: [
    COVER_SOURCES.kasko,
    COVER_SOURCES.motorFaq,
    COVER_SOURCES.houseFaq,
    COVER_SOURCES.borger,
    {
      label: "FDM: Forskellen på bilforsikring og forsikring til elbil",
      href: "https://fdm.dk/vaerd-at-vide/forsikringer/forskellen-p%C3%A5-bilforsikring-og-forsikring-til-elbil",
    },
    COVER_SOURCES.youngDriver,
    {
      label: "LB Forsikring: Ansvar, delkasko eller kasko (eksempel på et selskabs delkasko)",
      href: "https://www.lb.dk/-/media/files/bilsiden/dkning-grafik-web-2.pdf",
    },
  ],
  ctaBand: { title: "Få tilbud på din bilforsikring", text: CTA_BAND_TEXT },
};

const DEDUCTIBLE_ANSWERS = {
  what: "Selvrisiko er det beløb, du selv betaler, når du får en skade. Forsikringen betaler resten, hvis skaden er dækket. Selvrisikoen står i din police og betales typisk én gang for hver skade, du anmelder.",
  highOrLow:
    "Det afhænger af, hvor stort et beløb du kan undvære, når skaden sker. En lav selvrisiko gør typisk forsikringen dyrere, men du får mere udbetalt ved små skader. En høj selvrisiko kan give en lavere pris, men så betaler du selv de små skader.",
  onceForAll:
    "Ja, typisk. Du betaler som regel selvrisiko én gang for hver skade, du anmelder, også når der er stjålet flere ting ved det samme indbrud. Er både dit indbo og selve huset skadet, kan det være to forsikringer og to gange selvrisiko.",
} as const;

export const DEDUCTIBLE_GUIDE: GuideArticleContent = {
  path: "/guide/selvrisiko",
  breadcrumb: "Selvrisiko",
  metaTitle: "Selvrisiko på forsikring: sådan vælger du niveau",
  metaDescription:
    "Hvad er selvrisiko, og skal den være høj eller lav? Se, hvordan selvrisiko virker på bil, hus og indbo, og hvad du skal sammenligne, når du får tilbud.",
  heading: "Selvrisiko på forsikring: sådan vælger du det rigtige niveau",
  updated: "29. december 2026",
  summary:
    "Selvrisiko er det beløb, du selv betaler ved en skade. En lavere selvrisiko gør typisk forsikringen dyrere, mens en højere kan give en lavere pris. Du betaler den typisk én gang for hver skade, du anmelder. Sammenlign kun tilbud, der har den samme dækning og den samme selvrisiko.",
  image: {
    src: "/images/guides/papirer-ved-bordet.webp",
    alt: "En kvinde ved spisebordet om aftenen gennemgår en mappe med papirer ved siden af en bærbar computer",
  },
  types: [],
  sections: [
    {
      id: "hvad-er-selvrisiko",
      title: "Hvad er selvrisiko?",
      blocks: [
        { text: DEDUCTIBLE_ANSWERS.what },
        {
          text: "Er skaden mindre end selvrisikoen, får du ikke noget udbetalt. Konkurrence- og Forbrugerstyrelsen nævner det i sin rapport fra april 2025 som en af grundene til, at mange anmeldte skader ender uden erstatning. En anden grund er, at skaden slet ikke er dækket.",
        },
        {
          text: "Du kan ofte selv vælge, hvor høj selvrisikoen skal være, når du køber forsikringen. Nogle forsikringer kan også købes helt uden. Selskabet kan senere ændre både pris og selvrisiko, så læs de breve, du får om ændringer i forsikringen.",
        },
      ],
    },
    {
      id: "bil-hus-og-indbo",
      title: "Sådan virker selvrisiko på bil, hus og indbo",
      blocks: [
        {
          text: "Princippet er det samme på alle tre forsikringer, men der er forskel på, hvornår du kommer til at betale.",
        },
        {
          subsections: [
            {
              title: "Bilforsikring",
              text: "På en [bilforsikring](/bilforsikring) er det især kaskodelen, der har selvrisiko. Du betaler den normalt også ved glasskader, og når en ukendt bilist har ramt din parkerede bil. Med en friskadedækning kan du hos nogle selskaber slippe ved udvalgte skader. Se, hvad der hører til kasko, i guiden om [ansvar, delkasko og kasko](/guide/ansvar-delkasko-kasko).",
            },
            {
              title: "Husforsikring",
              text: "På en [husforsikring](/husforsikring) står selvrisikoen i policen, og den kan være forskellig fra skade til skade. Bor du i en ejer- eller andelsforening, og er forsikringen tegnet af foreningen, er det som udgangspunkt også foreningen, der betaler selvrisikoen. Der kan stå noget andet i vedtægterne.",
            },
            {
              title: "Indboforsikring",
              text: "På en [indboforsikring](/indboforsikring) betyder selvrisikoen mest ved små skader, fx når en cykel eller en enkelt ting bliver stjålet. Ved et stort indbrud eller en brand fylder den mindre, fordi resten af erstatningen er langt større.",
            },
          ],
        },
      ],
    },
    {
      id: "fast-eller-skiftende",
      title: "Fast selvrisiko og selvrisiko, der afhænger af skaden",
      blocks: [
        {
          text: "En fast selvrisiko er et aftalt beløb, som er det samme, hver gang du anmelder en skade. Den er nem at regne med, fordi du kender beløbet på forhånd.",
        },
        {
          text: "Mange policer har også særlige regler for bestemte skader. Selvrisikoen kan være højere for nogle skader, lavere for andre eller helt væk. Friskade er et eksempel på det sidste: Her betaler du ikke selvrisiko ved de skader, der står på selskabets liste.",
        },
        {
          text: "Derfor er det ikke nok at kende det ene tal på forsiden af tilbuddet. Se efter i policen, om der står flere beløb, og hvilke skader de gælder for.",
        },
      ],
    },
    {
      id: "saerlige-selvrisici",
      title: "Særlige selvrisici, du kan møde",
      panel: true,
      blocks: [
        {
          text: "Her er fire situationer, hvor selvrisikoen kan være en anden end den, du regner med:",
        },
        {
          checklist: [
            "Glas: kasko dækker glasskader, men normalt med selvrisiko. Nogle selskaber fjerner den med en friskadedækning.",
            "Påkørsel af dyr: du betaler normalt selvrisiko, selv om du er uden skyld, for der er ingen at sende regningen til. Hos nogle selskaber hører skaden til friskade.",
            "Unge førere: ifølge FDM har nogle selskaber en højere selvrisiko, når føreren er under 26 år.",
            "Skybrud og vandskade: en almindelig husforsikring dækker typisk skader efter skybrud. Der kan stå en særlig selvrisiko for bestemte skader i policen, så se efter.",
          ],
        },
        {
          table: {
            title: "Det kan du tjekke i policen",
            rowHeader: "Forsikring",
            columns: ["Tjek selvrisikoen for", "Spørg selskabet om"],
            rows: [
              {
                label: "Bil",
                cells: ["Uheld, glas, parkeringsskader og dyr", "Hvilke skader er uden selvrisiko?"],
              },
              {
                label: "Bil med ung fører",
                cells: ["Førere under en bestemt alder", "Kan en højere selvrisiko fjernes eller sættes ned?"],
              },
              {
                label: "Hus",
                cells: ["Vandskade, skybrud, storm og brand", "Er selvrisikoen den samme for alle skader?"],
              },
              {
                label: "Ejer- eller andelsbolig",
                cells: ["Foreningens bygningsforsikring", "Hvem betaler selvrisikoen ifølge vedtægterne?"],
              },
              {
                label: "Indbo",
                cells: ["Tyveri, cykel og elektronik", "Betaler jeg kun én gang, hvis flere ting er med?"],
              },
            ],
          },
          note: COVER_NOTE,
        },
      ],
    },
    {
      id: "lav-eller-hoej",
      title: "Lav eller høj selvrisiko?",
      blocks: [
        { text: DEDUCTIBLE_ANSWERS.highOrLow },
        {
          text: "Forbrugerrådet Tænk foreslår, at du spørger dig selv, hvad du har råd til at miste. Der er fordele og ulemper ved begge dele:",
        },
        {
          subsections: [
            {
              title: "Lav selvrisiko",
              text: "Du kan bruge forsikringen til flere af de små skader, fx en stjålet cykel, og du ved, at du ikke får en stor regning. Til gengæld betaler du typisk mere for forsikringen hvert år, også i de år hvor der ikke sker noget.",
            },
            {
              title: "Høj selvrisiko",
              text: "Du betaler typisk mindre om året og bruger mest forsikringen til de store skader, fx brand eller indbrud. Til gengæld skal du selv kunne betale de små skader og have pengene klar, når en stor skade sker.",
            },
          ],
        },
        {
          text: "Tænk skriver også, at mange anmeldte skader kan få prisen til at stige, eller at selskabet kan opsige kunden. Det er endnu en ting at have med, når du overvejer, om forsikringen skal bruges til små skader.",
        },
      ],
    },
    {
      id: "sammenlign",
      title: "Sådan sammenligner du tilbud med samme selvrisiko",
      blocks: [
        {
          text: "To tilbud kan se meget forskellige ud, bare fordi selvrisikoen er forskellig. Det billigste tilbud er måske kun billigst, fordi du selv skal betale mere ved en skade.",
        },
        {
          steps: [
            {
              title: "Find din selvrisiko i dag",
              text: "Den står i policen. Skriv også ned, om der er særlige beløb for bestemte skader.",
            },
            {
              title: "Bed om den samme i alle tilbud",
              text: "Så viser prisen forskellen på selskaberne og ikke på selvrisikoen.",
            },
            {
              title: "Spørg til et andet niveau",
              text: "Bed om prisen med en højere og en lavere selvrisiko, så du kan se, hvad forskellen er om året.",
            },
            {
              title: "Sammenlign dækningen",
              text: "Tjek undtagelser og tilvalg, og se på den samlede pris for et år inkl. gebyrer.",
            },
          ],
        },
        {
          text: "Selvrisikoen er kun ét af de steder, du kan kigge. Se de andre i guiden om at [spare penge på forsikringer](/guide/spare-paa-forsikringer).",
        },
        { cta: "Få tilbud på dine forsikringer" },
        {
          text: "Du finder flere emner i oversigten over [alle vores guides om forsikring](/guide).",
        },
      ],
    },
  ],
  faq: [
    { question: "Hvad er selvrisiko?", answer: DEDUCTIBLE_ANSWERS.what },
    { question: "Skal selvrisikoen være høj eller lav?", answer: DEDUCTIBLE_ANSWERS.highOrLow },
    {
      question: "Betaler jeg selvrisiko, hvis jeg ikke selv er skyld i skaden?",
      answer:
        "Ofte ja, hvis ingen anden kan gøres ansvarlig. Det gælder fx ved hærværk, storm, påkørsel af et rådyr, eller når en ukendt bilist har ramt din bil. Er en anden skyld i skaden, kan selskabet vente med at betale selvrisikoen tilbage, til modparten har anerkendt sit ansvar.",
    },
    {
      question: "Kan jeg undgå selvrisiko ved glasskader?",
      answer:
        "Hos nogle selskaber ja. Kasko dækker glasskader på bilen, men normalt med selvrisiko. Med en friskadedækning kan du slippe for den ved udvalgte skader, fx på glas. Det er ofte et tilvalg, så spørg, om det er med i tilbuddet.",
    },
    {
      question: "Er selvrisikoen højere for unge bilister?",
      answer:
        "Typisk ja. FDM skriver, at selvrisikoen typisk er højere for unge bilister, og at nogle selskaber har en forhøjet selvrisiko, når føreren er under 26 år. Mange selskaber tilbyder en særlig dækning, som kan fjerne den eller sætte den ned.",
    },
    {
      question: "Betaler jeg selvrisiko én gang, hvis flere ting bliver stjålet?",
      answer: DEDUCTIBLE_ANSWERS.onceForAll,
    },
    {
      question: "Hvorfor skal tilbud have samme selvrisiko?",
      answer:
        "Fordi selvrisikoen påvirker prisen. Har det ene tilbud en højere selvrisiko, ser det billigere ud, men du betaler selv mere, når skaden sker. Med samme dækning og samme selvrisiko kan du se, hvilket tilbud der reelt koster mindst.",
    },
  ],
  sources: [
    {
      label: "Forbrugerrådet Tænk: Selvrisiko: Skal den være høj eller lav?",
      href: "https://taenk.dk/privatoekonomi/forsikringer/selvrisiko-skal-den-vaere-hoej-eller-lav",
    },
    COVER_SOURCES.motorFaq,
    COVER_SOURCES.kasko,
    COVER_SOURCES.houseFaq,
    {
      label: "Bolius: Husforsikring: hvad dækker den, og hvad dækker den ikke?",
      href: "https://www.bolius.dk/husforsikring-hvad-daekker-den-og-hvad-daekker-den-ikke-16636",
    },
    {
      label: "Bolius: Sådan er du forsikret, når huset rammes af skybrud",
      href: "https://www.bolius.dk/saadan-er-du-forsikret-naar-huset-rammes-af-skybrud-11605",
    },
    COVER_SOURCES.borger,
    KFST_SOURCE,
    COVER_SOURCES.youngDriver,
  ],
  ctaBand: { title: "Få tilbud med den selvrisiko, du vil have", text: CTA_BAND_TEXT },
};

const YOUNG_ANSWERS = {
  overview:
    "Unge og studerende har typisk brug for en indboforsikring, en ulykkesforsikring og en rejseforsikring, når turen går til udlandet. Har du bil, skal den have en ansvarsforsikring. Hvad du selv skal købe, afhænger af, om du bor hjemme, og hvad dine forældres forsikringer dækker.",
  atHome:
    "Ja, som udgangspunkt. Bor du hjemme, er du dækket af dine forældres indboforsikring, også når du er studerende. Det gælder fx din computer og din telefon, når du har dem med hjemmefra. Tjek policen for beløbsgrænser.",
  movedOut:
    "Måske. Bor du alene, kan du hos nogle selskaber stadig være dækket, når du er under 18 eller 21 år. Aldersgrænsen varierer fra selskab til selskab, og der kan være andre krav. Bed dine forældre om at spørge deres selskab, før du flytter.",
  ownContents:
    "Når du ikke længere er dækket af dine forældres. Det er du typisk ikke, når du er flyttet hjemmefra og er over selskabets aldersgrænse. Få svar, før du flytter, så din egen forsikring kan begynde samme dag, som den anden stopper.",
} as const;

export const YOUNG_GUIDE: GuideArticleContent = {
  path: "/guide/forsikring-til-unge",
  breadcrumb: "Forsikring til unge",
  metaTitle: "Forsikring til unge og studerende: hvad skal du have?",
  metaDescription:
    "Hvilke forsikringer har unge og studerende brug for? Se, hvornår du er dækket af forældrenes indboforsikring, og hvad der gælder for ulykke, rejse og bil.",
  heading: "Forsikring til unge og studerende: hvilke forsikringer har du brug for?",
  updated: "29. december 2026",
  summary:
    "Bor du hjemme, er du dækket af dine forældres indboforsikring. Bor du alene, kan du være dækket under 18 eller 21 år, men grænsen varierer mellem selskaber. Indboforsikringen dækker også dit ansvar over for andre. Som studerende skal du typisk selv have en ulykkesforsikring og en rejseforsikring til studierejser i udlandet.",
  image: {
    src: "/images/guides/flytter-sammen.webp",
    alt: "To unge mænd bærer en sofa ind i en lys lejlighed med flyttekasser og to kaffemaskiner på køkkenbordet",
  },
  types: ["home_contents"],
  sections: [
    {
      id: "hvilke",
      title: "Hvilke forsikringer har unge og studerende brug for?",
      blocks: [
        { text: YOUNG_ANSWERS.overview },
        {
          text: "Mange tror, at skolen eller uddannelsesstedet har en forsikring, der dækker dem. Det har den i de fleste tilfælde ikke. Både dine ting og du selv skal derfor være dækket et andet sted fra, enten gennem dine forældre eller af din egen forsikring.",
        },
      ],
    },
    {
      id: "foraeldres-indbo",
      title: "Er du dækket af dine forældres indboforsikring?",
      panel: true,
      blocks: [
        {
          text: "Det afgørende er, hvor du bor, og hvor gammel du er. Skemaet viser, hvad der typisk gælder.",
        },
        {
          table: {
            title: "Forældrenes indboforsikring eller din egen",
            rowHeader: "Din situation",
            columns: ["Er du dækket?", "Det kan du tjekke"],
            rows: [
              {
                label: "Bor hjemme",
                cells: [
                  "Ja, som udgangspunkt af dine forældres indboforsikring",
                  "Om forsikringssummen også passer til dine ting",
                ],
              },
              {
                label: "Flyttet hjemmefra og bor alene",
                cells: [
                  "Måske, hvis du er under selskabets aldersgrænse, fx 18 eller 21 år",
                  "Aldersgrænsen og de andre krav i dine forældres police",
                ],
              },
              {
                label: "Bor sammen med andre",
                cells: [
                  "Regn ikke med det, før selskabet har bekræftet det",
                  "Om I hver skal have jeres egen indboforsikring",
                ],
              },
              {
                label: "Egen indboforsikring",
                cells: [
                  "Ja, efter betingelserne i din egen police",
                  "Adresse, forsikringssum, selvrisiko og dækning af cykel",
                ],
              },
            ],
          },
          note: "Dækning, aldersgrænser og vilkår varierer mellem selskaber. Spørg det selskab, dine forældre har.",
        },
        {
          text: "Flytter du sammen med en kæreste eller en ven, kan du læse mere om, [hvad der sker med forsikringerne, når I flytter sammen](/forsikring-ved-sammenflytning).",
        },
      ],
    },
    {
      id: "egen-indboforsikring",
      title: "Hvornår skal du have din egen indboforsikring?",
      blocks: [
        { text: YOUNG_ANSWERS.ownContents },
        {
          text: "Selv om du ikke synes, at du ejer så meget, løber det hurtigt op, hvis computer, telefon, tøj og møbler skal købes igen. En [indboforsikring](/indboforsikring) dækker typisk dine ting ved brand, vandskade og tyveri. Din cykel er som hovedregel også med, men der er ofte krav til låsen og en grænse for beløbet.",
        },
        {
          text: "Den vigtigste del kan være noget helt andet: ansvarsdækningen. Den betaler, hvis du er skyld i, at andre kommer til skade, eller hvis du ved et uheld ødelægger deres ting. Det kan blive langt dyrere end dine egne møbler.",
        },
        {
          text: "Bor du til leje på et værelse, et kollegium eller i en lejlighed, dækker udlejerens forsikring kun bygningen. Den dækker ikke dine ting. Læs mere om [forsikring, når du bor i lejlighed](/lejlighedsforsikring).",
        },
      ],
    },
    {
      id: "ulykke",
      title: "Ulykkesforsikring til unge og studerende",
      blocks: [
        {
          text: "Kommer du til skade på dit uddannelsessted, er du normalt ikke dækket af skolens forsikring. Du kan kun kræve erstatning af skolen, hvis den har begået en fejl eller forsømt noget, så ulykken skete. Derfor skal du som hovedregel selv have en ulykkesforsikring for at få erstatning.",
        },
        {
          text: "En [ulykkesforsikring](/ulykkesforsikring) kan udbetale et beløb, hvis du får varigt mén efter en ulykke. Bor du hjemme, kan dine forældre have en, som du er med på. Spørg dem, og find ud af, hvornår den stopper.",
        },
        {
          text: "Dyrker du boksning, dykning, motorsport eller andet, som selskaberne kalder farlig sport, kræver det en udvidet dækning. Fortæl selskabet, hvad du dyrker, når du beder om tilbud.",
        },
      ],
    },
    {
      id: "rejse",
      title: "Rejseforsikring på studie- og ferierejser",
      blocks: [
        {
          text: "Går studierejsen til udlandet, skal du i de fleste tilfælde selv have en rejseforsikring. Det samme gælder på ferie, på udveksling og på en lang rejse i sabbatåret. Spørg skolen, om den har købt en forsikring til turen, og hvad den dækker, før du køber din egen.",
        },
        {
          text: "Det blå EU-sygesikringskort er godt at have med i Europa, men det erstatter ikke en [rejseforsikring](/rejseforsikring). Kortet giver adgang til den offentlige behandling i landet, og du kan komme til at betale en del selv. Det dækker ikke hjemtransport til Danmark.",
        },
        {
          text: "Skal du afsted i lang tid, så tjek, hvor mange dage i træk forsikringen dækker. En rejseforsikring, som følger med en anden forsikring, dækker ofte kun rejser af en vis længde.",
        },
      ],
    },
    {
      id: "bil",
      title: "Bilforsikring til unge og nye bilister",
      blocks: [
        {
          text: "Forsikring til unge bilister er ofte dyrere end til bilister med mange års erfaring. Det kan være fristende at gå uden om reglerne, men det kan koste dækningen. Det afgørende er, hvem der ejer bilen, og hvem der kører i den til daglig.",
        },
        {
          subsections: [
            {
              title: "Din egen bil",
              text: "Bilen skal forsikres i navnet på den, der ejer eller bruger den. Dine forældre må ikke forsikre din bil, som om den var deres. Ifølge FDM er det ulovligt, fordi det er bedrageri, og dækningen kan blive sat ned ved en skade. Er du under 18 år, kan du ikke selv tegne forsikringen.",
            },
            {
              title: "Du låner dine forældres bil",
              text: "Låner du bilen en gang imellem, behøver du ikke stå på forsikringen. Kører du i den hver dag eller flere gange om ugen, skal du registreres som fast bruger både hos Motorstyrelsen og hos forsikringsselskabet. Ellers risikerer I, at en skade ikke er dækket, som I regner med.",
            },
            {
              title: "Selvrisiko og anciennitet",
              text: "Selvrisikoen er typisk højere for unge, og nogle selskaber har en forhøjet selvrisiko under 26 år. Aftal med dine forældre, hvem der betaler den. Som fast bruger optjener du din egen anciennitet, dvs. år uden skader, som kan gøre din næste forsikring billigere. Nogle selskaber har et tillæg, ofte kaldet Ung fører, som giver anciennitet, selv om du kun låner bilen indimellem.",
            },
            {
              title: "Er du 17 år",
              text: "Som 17-årig skal du have en ledsager med, når du kører mellem kl. 20 og 05. Kører du alene i det tidsrum, svarer det til at køre uden kørekort, og så kan forsikringen lade være med at dække. Ledsageren skal også opfylde kravene i loven.",
            },
          ],
        },
        {
          text: "Skal du have din første bil, kan du læse mere om [bilforsikring](/bilforsikring) og om, hvad [selvrisiko](/guide/selvrisiko) betyder for prisen.",
        },
      ],
    },
    {
      id: "tjekliste",
      title: "Tjekliste, når du flytter hjemmefra eller starter på studie",
      blocks: [
        {
          checklist: [
            "Spørg dine forældres selskab, om du stadig er dækket af deres indboforsikring, og til hvilken alder.",
            "Læg sammen, hvad det vil koste at købe dine ting igen, så forsikringssummen passer.",
            "Aftal, at din egen indboforsikring begynder den dag, du ikke længere er dækket af den gamle.",
            "Tjek, om du har en ulykkesforsikring, og om den dækker den sport, du dyrker.",
            "Få styr på rejseforsikringen, før du tager på studierejse, udveksling eller ferie.",
            "Kører du i dine forældres bil, så find ud af, om du skal registreres som fast bruger.",
          ],
        },
        { cta: "Få tilbud på indboforsikring" },
        {
          text: "Du finder flere emner i oversigten over [alle vores guides om forsikring](/guide).",
        },
      ],
    },
  ],
  faq: [
    {
      question: "Er jeg dækket af mine forældres indboforsikring, når jeg bor hjemme?",
      answer: YOUNG_ANSWERS.atHome,
    },
    {
      question: "Er jeg dækket af mine forældres indboforsikring, når jeg er flyttet hjemmefra?",
      answer: YOUNG_ANSWERS.movedOut,
    },
    { question: "Hvornår skal jeg have min egen indboforsikring?", answer: YOUNG_ANSWERS.ownContents },
    {
      question: "Dækker skolen, hvis jeg kommer til skade?",
      answer:
        "Normalt ikke. Du kan kun kræve erstatning af skolen, hvis skaden skyldes en fejl eller forsømmelse fra skolens side. I andre tilfælde kræver det din egen ulykkesforsikring, eller at du er med på dine forældres.",
    },
    {
      question: "Skal jeg have rejseforsikring som studerende?",
      answer:
        "Det er ikke et lovkrav, men i de fleste tilfælde er du ikke dækket af skolen, når studierejsen går til udlandet. Så skal du selv have en rejseforsikring. Det blå EU-sygesikringskort erstatter den ikke, fordi det fx ikke dækker hjemtransport.",
    },
    {
      question: "Må mine forældre forsikre min bil?",
      answer:
        "Nej, ikke hvis det er dig, der ejer og bruger den. Bilen skal forsikres i navnet på den rette ejer eller bruger. FDM kalder det ulovligt og bedrageri, og det kan betyde, at du får mindre i erstatning efter en skade.",
    },
    {
      question: "Skal jeg stå på mine forældres bilforsikring, hvis jeg låner bilen?",
      answer:
        "Ikke hvis du kun låner den en gang imellem. Bruger du bilen dagligt eller flere gange om ugen, skal du registreres som fast bruger hos Motorstyrelsen og hos forsikringsselskabet. Spørg også, hvad selvrisikoen er, når du kører.",
    },
  ],
  sources: [
    {
      label: "Forsikringsoplysningen: Forsikring til studerende",
      href: "https://forsikringsoplysningen.dk/ung/forsikring-studerende/",
    },
    {
      label: "Forsikringsoplysningen: Indboforsikring",
      href: "https://forsikringsoplysningen.dk/bolig-og-familie/indboforsikring/",
    },
    COVER_SOURCES.motorFaq,
    COVER_SOURCES.youngDriver,
    COVER_SOURCES.borger,
    {
      label: "Forsikringsoplysningen: Rejseforsikring i Europa",
      href: "https://forsikringsoplysningen.dk/ferie-og-rejse/rejseforsikring-i-europa/",
    },
  ],
  ctaBand: { title: "Få tilbud på din første forsikring", text: CTA_BAND_TEXT },
};

export const GUIDE_ARTICLES = [
  BUNDLE_GUIDE,
  SAVE_GUIDE,
  PRICE_GUIDE,
  SIGNS_GUIDE,
  HOME_SALE_GUIDE,
  CHECK_GUIDE,
  CAR_COVER_GUIDE,
  DEDUCTIBLE_GUIDE,
  YOUNG_GUIDE,
] as const;
