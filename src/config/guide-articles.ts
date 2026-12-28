import type { FaqItem } from "@/components/marketing/faq-list";
import type { ArticleSection, Source } from "@/config/article";
import { CONTACT_FAQ } from "@/config/faq";
import type { InsuranceType } from "@/config/forms/insurance-types";
import { KFST_REPORT } from "@/config/guides";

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
  metaDescription: string;
  heading: string;
  /** Shown in the byline. Change it when the content changes. */
  updated: string;
  /** "Kort fortalt", in 40 to 60 words. */
  summary: string;
  image: { src: string; alt: string };
  /** Preselected in the form by every button on the page. None: the form starts empty. */
  types: InsuranceType[];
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
            "En høj selvrisiko hjælper kun, hvis du kan betale den, den dag du får brug for det.",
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

export const GUIDE_ARTICLES = [BUNDLE_GUIDE, SAVE_GUIDE] as const;
