import type { Metadata } from "next";
import Link from "next/link";

import type { InsuranceType } from "@/config/forms/insurance-types";
import { SOURCES } from "@/config/life-events";
import { pageMetadata } from "@/lib/seo/page-metadata";

/**
 * Listicles: top-of-funnel articles that lead to the quote form, one per
 * switching trigger (trigger map, 2026-12-08). The one under /guide is
 * organic and indexed. The ones under /artikel are written for paid
 * traffic (Meta ads, docs/ads in the project) and are kept out of search
 * engines and the sitemap, so they never compete with the indexed trigger
 * pages on the same subject (/forsikringen-er-steget, /forsikring-ved-*).
 *
 * Rules for the copy (CLAUDE.md rule 7): moments and facts, never what to
 * insure or which insurer to choose, no prices, no rankings. Every number
 * comes from the KFST report (config/guides.ts) or a source in `sources`.
 * No social proof: the site is new, so no user counts, ratings or quotes.
 * The images are AI-generated photos of made-up people: never present them
 * as customers or put a quote next to them.
 */
export type ListicleItem = {
  title: string;
  text: React.ReactNode;
  image?: { src: string; alt: string };
  /** Inline link to the form. `types` defaults to the page's types. */
  cta?: { label: string; types?: InsuranceType[] };
};

export type ListicleContent = {
  path: string;
  metaTitle: string;
  metaDescription: string;
  /** 1200x630 share image in public/og (Facebook, Messenger). */
  shareImage: string;
  /** Paid-only pages are noindex and left out of the sitemap. */
  indexed: boolean;
  heading: string;
  /** Shown in the byline. Change it when the content changes. */
  updated: string;
  readMinutes: number;
  summary: React.ReactNode[];
  intro: React.ReactNode;
  /** Preselected in the form by the offer button and the inline links. */
  types: InsuranceType[];
  items: ListicleItem[];
  offerTitle: string;
  offerButton: string;
  readMore?: { href: string; label: string };
  /** Shows the KFST source line. */
  usesKfst: boolean;
  sources: { label: string; href: string }[];
};

export function listicleMetadata(content: ListicleContent): Metadata {
  return pageMetadata({
    path: content.path,
    title: content.metaTitle,
    description: content.metaDescription,
    image: { src: content.shareImage },
    robots: content.indexed ? undefined : { index: false, follow: true },
  });
}

const IMG = {
  letter: {
    src: "/images/guides/brev-ved-koekkenbordet.webp",
    alt: "En kvinde ved køkkenbordet læser et brev med en kop kaffe og en stak post foran sig",
  },
  binders: {
    src: "/images/guides/gamle-mapper.webp",
    alt: "En mand i sofaen gennemgår en stak gamle ringbind og mapper",
  },
  phone: {
    src: "/images/guides/telefon-og-notesbog.webp",
    alt: "En mand ved køkkenbordet taler i telefon og tager noter",
  },
  house: {
    src: "/images/guides/parcelhus-med-bil.webp",
    alt: "Et gult parcelhus med børnecykler på plænen og en mørkeblå SUV i indkørslen",
  },
  moving: {
    src: "/images/guides/flyttekasser.webp",
    alt: "Et par bærer flyttekasser op ad trappen i en gammel opgang",
  },
  newCar: {
    src: "/images/guides/ny-bil.webp",
    alt: "En kvinde holder bilnøglen op ved siden af sin nye bil på en villavej",
  },
  emptyRoom: {
    src: "/images/guides/tomt-vaerelse.webp",
    alt: "Et par står i døren til et tømt værelse med en flyttekasse",
  },
  ev: {
    src: "/images/guides/elbil-oplades.webp",
    alt: "En mand sætter ladekablet i en grå elbil i indkørslen foran et murstenshus",
  },
  keys: {
    src: "/images/guides/noegler-til-nyt-hus.webp",
    alt: "Et par låser døren op til et rødt murstenshus med flyttekasser på trappen",
  },
  papers: {
    src: "/images/guides/papirer-ved-bordet.webp",
    alt: "En kvinde ved spisebordet om aftenen bladrer i et ringbind med papirer ved siden af sin bærbare computer",
  },
} as const;

/** Organic listicle for problem-aware visitors (ICP doc, 2026-12-08). */
export const SIGNS_LISTICLE: ListicleContent = {
  path: "/guide/tid-til-nye-tilbud",
  shareImage: "/og/gamle-mapper.jpg",
  metaTitle: "Tid til nye forsikringstilbud? 7 tegn",
  metaDescription:
    "Prisen er steget, du har været kunde i mange år, eller dit liv har ændret sig? Her er 7 gode anledninger til at se, hvad andre selskaber vil tilbyde dig.",
  indexed: true,
  heading: "7 tegn på, at det er tid til at hente nye tilbud på dine forsikringer",
  updated: "28. december 2026",
  readMinutes: 3,
  summary: [
    <>
      De fleste forsikringer <strong>stiger automatisk hvert år</strong>.
    </>,
    <>
      Selskaberne <strong>tjener mere på loyale kunder</strong> end på nye.
    </>,
    <>
      Du kan få <strong>op til 3 tilbud med én formular</strong>, gratis og uforpligtende.
    </>,
  ],
  intro: (
    <>
      Mange har de samme forsikringer i årevis uden at se, hvad andre selskaber vil tilbyde. Kan
      du genkende <strong className="text-foreground">et eller flere</strong> af tegnene her, kan
      det være en god anledning til at se dine muligheder.
    </>
  ),
  types: [],
  items: [
    {
      title: "Prisen er steget, uden at du har haft en skade",
      text: (
        <>
          De fleste selskaber <strong>hæver prisen hvert år</strong> i takt med lønudviklingen. Det
          står i forsikringsbetingelserne og skal ikke varsles, så mange opdager det først på
          årsopgørelsen. I 2023 og 2024 steg priserne mere end lønningerne.
        </>
      ),
      image: IMG.letter,
      cta: { label: "Se, hvad andre selskaber vil tilbyde dig" },
    },
    {
      title: "Du har været kunde i samme selskab i mange år",
      text: (
        <>
          Konkurrence- og Forbrugerstyrelsen har fundet, at selskaberne{" "}
          <strong>tjener mere på loyale kunder</strong> end på nye. For en kunde med ti års
          anciennitet eller mere er den årlige merbetaling 425 kr. på bilforsikringen, 443 kr. på
          husforsikringen og 240 kr. på indboforsikringen.
        </>
      ),
      image: IMG.binders,
      cta: { label: "Få op til 3 tilbud med én formular" },
    },
    {
      title: "Du har aldrig spurgt om en bedre pris",
      text: (
        <>
          I styrelsens undersøgelse havde 40 % forhandlet prisen, før de skrev under, og 27 % gjorde
          det bagefter. Når de forhandlede, <strong>fik de fleste en lavere pris</strong>. Et
          tilbud fra et andet selskab er et godt udgangspunkt for den samtale. Se også{" "}
          <Link href="/guide/spare-paa-forsikringer" className="font-medium text-brand underline underline-offset-4">
            syv steder at tjekke, hvis du vil spare penge på forsikringer
          </Link>
          .
        </>
      ),
      image: IMG.phone,
      cta: { label: "Hent et tilbud at holde op mod din pris" },
    },
    {
      title: "Du har alle dine forsikringer samme sted og har aldrig fået et andet tilbud",
      text: (
        <>
          Ni ud af ti kunder med to eller flere af de store forsikringer har dem alle i samme
          selskab, ofte med samlerabat. Det gør det besværligt at flytte én ad gangen. Hos os kan
          du <strong>få tilbud på dem alle på én gang</strong>. Læs, om{" "}
          <Link href="/guide/samlerabat" className="font-medium text-brand underline underline-offset-4">
            samlerabat kan betale sig
          </Link>
          .
        </>
      ),
      image: IMG.house,
      cta: {
        label: "Få tilbud på hus, indbo og bil på én gang",
        types: ["house", "home_contents", "car"],
      },
    },
    {
      title: "Du er flyttet eller har købt bolig",
      text: (
        <>
          Prisen på husforsikring og indboforsikring afhænger blandt andet af, hvor du bor, og af
          boligen selv. Når adressen skifter, <strong>skifter grundlaget for prisen</strong> også.
          Læs mere om{" "}
          <Link href="/forsikring-ved-sammenflytning" className="font-medium text-brand underline underline-offset-4">
            flytning og forsikring
          </Link>
          .
        </>
      ),
      image: IMG.moving,
      cta: { label: "Få tilbud til din nye bolig", types: ["house", "home_contents"] },
    },
    {
      title: "Du har fået ny bil",
      text: (
        <>
          Bilens mærke, model, alder og værdi påvirker prisen på bilforsikringen. En ny bil er{" "}
          <strong>en naturlig anledning</strong> til at se, hvad flere selskaber vil tilbyde. Skriv
          nummerpladen, så finder vi bilen. Har du også campingvogn eller autocamper, kan du få
          tilbud på en{" "}
          <Link
            href="/campingforsikring"
            className="font-medium text-brand underline underline-offset-4"
          >
            campingforsikring til vognen
          </Link>{" "}
          i samme formular.
        </>
      ),
      image: IMG.newCar,
      cta: { label: "Få tilbud på din bilforsikring", types: ["car"] },
    },
    {
      title: "Dit liv har ændret sig",
      text: (
        <>
          Børn, der flytter hjemmefra, nyt job, pension eller en ny partner kan ændre, hvad du har
          brug for. Mange forsikringer er <strong>købt til det liv, man havde dengang</strong>.
        </>
      ),
      image: IMG.emptyRoom,
      cta: { label: "Få tilbud på dine forsikringer" },
    },
  ],
  offerTitle: "Se, hvad andre selskaber vil tilbyde dig",
  offerButton: "Få op til 3 tilbud",
  readMore: { href: "/forsikringen-er-steget", label: "hvorfor din forsikring stiger" },
  usesKfst: true,
  sources: [],
};

/** Paid funnel "for dyre priser": price-increase ads land here. */
export const PRICE_LISTICLE: ListicleContent = {
  path: "/artikel/derfor-stiger-din-forsikring",
  shareImage: "/og/brev-ved-koekkenbordet.jpg",
  metaTitle: "6 ting, du bør vide, når din forsikring stiger igen",
  metaDescription:
    "Din forsikring stiger hvert år, også uden skader. Her er seks ting om, hvordan prisen bliver sat, og hvad du kan gøre.",
  indexed: false,
  heading: "Din forsikring er steget igen? 6 ting, du bør vide",
  updated: "9. december 2026",
  readMinutes: 3,
  summary: [
    <>
      Prisen følger <strong>lønudviklingen</strong>, ikke dine skader.
    </>,
    <>
      Kunder med ti år eller mere i samme selskab <strong>betaler mere</strong> end nye kunder.
    </>,
    <>
      Du kan <strong>få op til 3 tilbud</strong> på alle dine forsikringer med én formular.
    </>,
  ],
  intro: (
    <>
      Mange opdager først, at forsikringen er blevet dyrere, når årsopgørelsen kommer. Her er,
      hvad Konkurrence- og Forbrugerstyrelsen fandt, da de undersøgte markedet, og hvad du selv
      kan gøre.
    </>
  ),
  types: [],
  items: [
    {
      title: "Prisen følger lønnen, ikke dine skader",
      text: (
        <>
          De fleste selskaber <strong>hæver prisen hvert år</strong> i takt med lønudviklingen. Det
          står i forsikringsbetingelserne, så det skal ikke varsles. I 2023 og 2024 steg priserne
          mere end lønningerne.
        </>
      ),
      image: IMG.letter,
    },
    {
      title: "Jo længere du har været kunde, jo mere betaler du",
      text: (
        <>
          Selskaberne <strong>tjener mere på loyale kunder</strong> end på nye. For en kunde med
          ti års anciennitet eller mere er den årlige merbetaling 425 kr. på bilforsikringen, 443
          kr. på husforsikringen og 240 kr. på indboforsikringen.
        </>
      ),
      image: IMG.binders,
      cta: { label: "Se, hvad andre selskaber vil tilbyde dig" },
    },
    {
      title: "Samlerabatten gør det besværligt at flytte",
      text: (
        <>
          Ni ud af ti kunder med to eller flere af de store forsikringer (hus, indbo, bil og
          ulykke) har dem alle i samme selskab, ofte med samlerabat. Det gør det besværligt at flytte én ad
          gangen. Hos os kan du <strong>få tilbud på dem alle på én gang</strong>.
        </>
      ),
      image: IMG.house,
      cta: {
        label: "Få tilbud på hus, indbo og bil på én gang",
        types: ["house", "home_contents", "car"],
      },
    },
    {
      title: "De fleste, der forhandler, får en lavere pris",
      text: (
        <>
          I styrelsens undersøgelse havde 40 % forhandlet prisen, før de skrev under, og 27 %
          gjorde det bagefter. Når de forhandlede, fik de fleste en lavere pris. Et{" "}
          <strong>tilbud fra et andet selskab</strong> giver dig noget konkret at holde op mod din
          pris.
        </>
      ),
      image: IMG.phone,
      cta: { label: "Hent et tilbud at holde op mod din pris" },
    },
    {
      title: "Du kan skifte med en måneds varsel",
      text: (
        <>
          De fleste forsikringer kan opsiges med mindst en måneds varsel til udløbet af
          forsikringsåret, eller med 30 dages varsel til udgangen af en måned mod et gebyr. Flytter
          du til et andet selskab, <strong>sørger det nye selskab som regel for opsigelsen</strong>.
          Alligevel skifter kun omkring 11 % af kunderne selskab om året.
        </>
      ),
      image: IMG.papers,
    },
    {
      title: "Myndighederne undersøger nu prisstigningerne",
      text: (
        <>
          Konkurrence- og Forbrugerstyrelsen er i gang med en markedsefterforskning af private
          skadesforsikringer, blandt andet af den automatiske indeksregulering. Den skal efter
          planen være færdig i 2027. <strong>Indtil da gælder reglerne, som de er</strong>.
        </>
      ),
      cta: { label: "Få op til 3 tilbud med én formular" },
    },
  ],
  offerTitle: "Se, hvad andre selskaber vil tilbyde dig",
  offerButton: "Få op til 3 tilbud",
  readMore: {
    href: "/guide/tid-til-nye-tilbud",
    label: "7 tegn på, at det er tid til at hente nye tilbud",
  },
  usesKfst: true,
  sources: [SOURCES.fdmCancel, SOURCES.kfstInvestigation],
};

/**
 * Paid funnel "bilskifte": people who just bought a car and need it
 * insured. Built toward getting offers (owner, 2026-12-09); it does not
 * explain what a car insurance covers. Never promise "the best price":
 * the facts are that new customers are cheaper to the insurers than loyal
 * ones and that most who negotiate get a lower price (KFST).
 */
export const CAR_LISTICLE: ListicleContent = {
  path: "/artikel/forsikring-naar-du-koeber-bil",
  shareImage: "/og/ny-bil.jpg",
  metaTitle: "Har du købt ny bil? Sådan får du en god pris på forsikringen",
  metaDescription:
    "Du behøver ikke tage den første forsikring, du bliver tilbudt. Fem ting, der giver dig et bedre udgangspunkt for pris og dækning på din nye bil.",
  indexed: false,
  heading: "Har du købt ny bil? 5 ting, der giver dig en bedre forsikring til den",
  updated: "9. december 2026",
  readMinutes: 3,
  summary: [
    <>
      Du må selv vælge, hvor bilen skal forsikres, <strong>også når forhandleren tilbyder en
      forsikring</strong>.
    </>,
    <>
      Med flere tilbud kan du se <strong>pris og dækning side om side</strong>, før du vælger.
    </>,
    <>
      Skriv nummerpladen, og <strong>få op til 3 tilbud</strong> med én formular.
    </>,
  ],
  intro: (
    <>
      En ny bil skal forsikres, og ofte sker det med den forsikring, der lige er ved hånden. Her
      er fem ting, der giver dig et bedre udgangspunkt, før du skriver under.
    </>
  ),
  types: ["car"],
  items: [
    {
      title: "Du behøver ikke tage den første forsikring, du bliver tilbudt",
      text: (
        <>
          Forhandleren tilbyder ofte en forsikring med i handlen, og det er nemt bare at sige ja.
          Men du må gerne <strong>forsikre bilen et andet sted</strong>. Leaser du bilen, kan
          leasingaftalen dog stille krav til forsikringen.
        </>
      ),
      image: IMG.newCar,
      cta: { label: "Se, hvad andre selskaber vil tilbyde" },
    },
    {
      title: "Som ny kunde står du stærkt",
      text: (
        <>
          Konkurrence- og Forbrugerstyrelsen har fundet, at selskaberne{" "}
          <strong>tjener mere på loyale kunder end på nye</strong>. For en kunde med ti år eller
          mere i samme selskab er merbetalingen 425 kr. om året på bilforsikringen. En ny bil er
          en naturlig anledning til at høre, hvad flere selskaber vil tilbyde.
        </>
      ),
      image: IMG.binders,
    },
    {
      title: "Se på dækningen, ikke kun på prisen",
      text: (
        <>
          To tilbud til samme bil kan have forskellig selvrisiko og forskellige tilvalg, fx
          vejhjælp eller glasskade. Når du har <strong>flere tilbud foran dig</strong>, kan du se,
          hvad du får for pengene, og spørge ind til forskellene, før du vælger.
        </>
      ),
      image: IMG.papers,
      cta: { label: "Få op til 3 tilbud på bilforsikringen" },
    },
    {
      title: "Et konkret tilbud er noget at forhandle med",
      text: (
        <>
          I styrelsens undersøgelse fik de fleste, der forhandlede prisen,{" "}
          <strong>en lavere pris</strong>. Et tilbud fra et andet selskab giver dig noget konkret
          at holde op mod den pris, du har fået.
        </>
      ),
      image: IMG.phone,
      cta: { label: "Hent et tilbud at holde op mod din pris" },
    },
    {
      title: "Tag resten af forsikringerne med i samme omgang",
      text: (
        <>
          Ni ud af ti kunder med to eller flere af de store forsikringer har dem alle i samme
          selskab, ofte med samlerabat. Når du alligevel skal have tilbud på bilen, kan du{" "}
          <strong>tage hus, indbo og ulykke med</strong> i samme formular. Skriv nummerpladen, så
          finder vi bilen for dig.
        </>
      ),
      image: IMG.house,
      cta: {
        label: "Få tilbud på bil, hus og indbo på én gang",
        types: ["car", "house", "home_contents"],
      },
    },
  ],
  offerTitle: "Få tilbud på forsikringen til din nye bil",
  offerButton: "Få tilbud på bilforsikringen",
  readMore: { href: "/forsikring-til-ny-bil", label: "alt om forsikring til ny bil" },
  usesKfst: true,
  sources: [SOURCES.borgerCar],
};

/** Paid funnel "bolig": people who are buying or just bought a home. */
export const HOME_LISTICLE: ListicleContent = {
  path: "/artikel/forsikring-naar-du-koeber-bolig",
  shareImage: "/og/noegler-til-nyt-hus.jpg",
  metaTitle: "Skal du købe bolig? 5 ting om forsikringerne",
  metaDescription:
    "Husforsikring før lånet, ejerskifteforsikring og indbo på den nye adresse. Fem ting om forsikringerne, når du køber bolig.",
  indexed: false,
  heading: "Skal du købe bolig? 5 ting, du skal have styr på med forsikringerne",
  updated: "9. december 2026",
  readMinutes: 3,
  summary: [
    <>
      Banken vil typisk se, at huset er <strong>brandforsikret</strong>, før lånet udbetales.
    </>,
    <>
      Du må <strong>vælge en anden ejerskifteforsikring</strong> end den, sælger tilbyder.
    </>,
    <>
      Du kan <strong>få op til 3 tilbud</strong> på alle boligens forsikringer med én formular.
    </>,
  ],
  intro: (
    <>
      Når du køber bolig, er der meget at nå, og forsikringerne skal være på plads før
      overtagelsesdagen. Her er fem ting, der er gode at have styr på.
    </>
  ),
  types: ["house", "change_of_ownership", "home_contents"],
  items: [
    {
      title: "Husforsikringen skal være klar, før lånet udbetales",
      text: (
        <>
          Banker og realkreditinstitutter kræver stort set altid, at huset er brandforsikret, før
          de vil låne penge i det. Forsikringen skal gælde{" "}
          <strong>senest fra overtagelsesdagen</strong>.
        </>
      ),
      image: IMG.keys,
      cta: { label: "Få tilbud på husforsikringen", types: ["house"] },
    },
    {
      title: "Du må vælge en anden ejerskifteforsikring end sælgers",
      text: (
        <>
          Er handlen sket med tilstandsrapport og elinstallationsrapport, tilbyder sælger en
          ejerskifteforsikring og betaler halvdelen. Du må gerne vælge et andet selskab, og{" "}
          <strong>sælger betaler stadig halvdelen</strong> af prisen på den forsikring, der blev
          tilbudt.
        </>
      ),
      image: IMG.papers,
      cta: {
        label: "Få tilbud på ejerskifteforsikringen",
        types: ["change_of_ownership"],
      },
    },
    {
      title: "Køber du ejerlejlighed, er bygningen som regel dækket",
      text: (
        <>
          I en ejerlejlighed er selve bygningen som regel forsikret gennem ejerforeningen. Det, du
          selv skal sørge for, er <strong>indboet</strong> og eventuelt en ejerskifteforsikring.
        </>
      ),
    },
    {
      title: "Indboforsikringen skal flytte med",
      text: (
        <>
          Har du allerede en indboforsikring, skal selskabet have den nye adresse. Prisen afhænger
          blandt andet af, hvor du bor, og et større hjem kan betyde, at{" "}
          <strong>forsikringssummen ikke længere passer</strong> til det, du ejer.
        </>
      ),
      image: IMG.moving,
      cta: { label: "Få tilbud på indbo til den nye adresse", types: ["home_contents"] },
    },
    {
      title: "En ny bolig er et godt tidspunkt at se det hele igennem",
      text: (
        <>
          Ni ud af ti kunder med to eller flere af de store forsikringer har dem alle i samme
          selskab. Når du alligevel skal have tilbud på boligen, kan du{" "}
          <strong>tage bil og ulykke med</strong> i samme formular.
        </>
      ),
      image: IMG.house,
      cta: {
        label: "Få tilbud på bolig, bil og ulykke på én gang",
        types: ["house", "change_of_ownership", "home_contents", "car", "accident_health"],
      },
    },
  ],
  offerTitle: "Få tilbud på forsikringerne til din nye bolig",
  offerButton: "Få tilbud på boligens forsikringer",
  readMore: { href: "/forsikring-ved-boligkoeb", label: "alt om forsikring ved boligkøb" },
  usesKfst: true,
  sources: [SOURCES.boliusBuying, SOURCES.boliusFire, SOURCES.fdmContents],
};

/** The paid-only listicles, for tests and the ads doc. */
export const PAID_LISTICLES = [PRICE_LISTICLE, CAR_LISTICLE, HOME_LISTICLE] as const;
