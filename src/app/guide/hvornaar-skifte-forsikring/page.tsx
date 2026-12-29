import { ArrowRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { AllGuidesLink } from "@/components/marketing/all-guides-link";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { Byline } from "@/components/marketing/byline";
import { CancellationCalculator } from "@/components/marketing/cancellation-calculator";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList, type FaqItem } from "@/components/marketing/faq-list";
import { DataTable } from "@/components/marketing/info-table";
import { LinkedText } from "@/components/marketing/linked-text";
import { QuoteCta } from "@/components/marketing/quote-cta";
import { SectionHeading } from "@/components/marketing/section-heading";
import { SourceList } from "@/components/marketing/source-list";
import { KfstSourceNote } from "@/components/marketing/source-note";
import { QuoteLink } from "@/components/quote-link";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import type { ArticleTable } from "@/config/article";
import { GUIDE_HUB } from "@/config/guides";
import { BOUGHT_HOME, MOVING_IN_TOGETHER, NEW_CAR, SOURCES } from "@/config/life-events";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { guideSchema } from "@/lib/seo/structured-data";

/**
 * Hub page for the trigger map (2026-12-08): every moment that makes
 * people look for new insurance, grouped, with a link to the page that
 * covers it in depth. Triggers too thin for a page of their own get a
 * section here instead. Left out on purpose: claims, cancelled policies
 * and young drivers (partners must agree first), death and illness.
 *
 * The heading asks "when should you switch", the copy never answers it for
 * the reader: it names moments and what changes, not what to choose
 * (CLAUDE.md rule 7). Image: AI-generated photo of a made-up person.
 */
const PATH = "/guide/hvornaar-skifte-forsikring";
const HEADING = "Hvornår skal du skifte forsikring?";
const DESCRIPTION =
  "Hvornår og hvordan skifter du forsikringsselskab? Se de typiske anledninger, opsigelsesvarsler og trinene i et skifte. Få tilbud med én formular.";
const SHARE_IMAGE = "/og/papirer-ved-bordet.jpg";

export const metadata = pageMetadata({
  path: PATH,
  title: "Skift forsikringsselskab: hvornår og hvordan du skifter",
  brandInTitle: false,
  description: DESCRIPTION,
  image: { src: SHARE_IMAGE },
});

/** Shown in the byline. Change it when the content changes. */
const UPDATED = "29. december 2026";

type Moment = {
  title: string;
  /** May hold [anchor](/path) links. */
  text: string;
  link?: { href: string; label: string };
};

const GROUPS: { id: string; title: string; moments: Moment[] }[] = [
  {
    id: "prisen",
    title: "Prisen og din aftale",
    moments: [
      {
        title: "Prisen er steget",
        text: "De fleste forsikringer stiger automatisk hvert år i takt med lønudviklingen, også selv om du ikke har haft en skade. Reguleringen står i betingelserne og bliver ikke nødvendigvis varslet.",
        link: { href: "/forsikringen-er-steget", label: "Læs, hvorfor prisen stiger" },
      },
      {
        title: "Du har været kunde i mange år",
        text: "Konkurrence- og Forbrugerstyrelsen har fundet, at selskaberne tjener mere på kunder, der har været hos dem længe, end på nye kunder.",
        link: { href: "/guide/tid-til-nye-tilbud", label: "Se 7 tegn på, at det er tid til nye tilbud" },
      },
      {
        title: "Myndighederne undersøger priserne",
        text: "Konkurrence- og Forbrugerstyrelsen er i gang med en markedsefterforskning af private skadesforsikringer, blandt andet af den automatiske indeksregulering af priserne. Efter planen skal den være afsluttet i 2027. Indtil da gælder reglerne, som de er.",
      },
    ],
  },
  {
    id: "bolig",
    title: "Bolig",
    moments: [
      {
        title: "Du har købt hus eller lejlighed",
        text: "Husforsikring, [ejerskifteforsikring](/ejerskifteforsikring) og indbo på den nye adresse skal på plads, og banken vil typisk se, at huset er brandforsikret, før lånet bliver udbetalt.",
        link: { href: BOUGHT_HOME.path, label: "Læs om forsikring ved boligkøb" },
      },
      {
        title: "Du sælger din bolig",
        text: "Husforsikringen skal gælde, til køberen overtager, og den stopper ikke af sig selv. Har du en ejerskifteforsikring, kan nogle selskaber betale en del af den tilbage.",
        link: { href: "/guide/forsikring-ved-boligsalg", label: "Læs om forsikring ved boligsalg" },
      },
      {
        title: "Du flytter til en lejebolig",
        text: "Indboforsikringen skal have den nye adresse, og prisen afhænger blandt andet af, hvor du bor. Flytter du til noget større, kan forsikringssummen også have brug for et eftersyn.",
        link: { href: "/indboforsikring", label: "Om indboforsikring" },
      },
      {
        title: "Du har købt sommerhus",
        text: "Et sommerhus står tomt en stor del af året og har sin egen forsikring. Den kan du få tilbud på sammen med dine andre forsikringer.",
        link: { href: "/fritidshusforsikring", label: "Om fritidshusforsikring" },
      },
      {
        title: "Der er kommet noget nyt i hjemmet",
        text: "Solceller, en varmepumpe, en ladeboks eller en dyr elcykel kan ændre, hvad hus- og indboforsikringen skal dække. Nogle ting har særlige regler i betingelserne, fx ved tyveri.",
        link: { href: "/husforsikring", label: "Om husforsikring" },
      },
      {
        title: "Du lejer boligen ud",
        text: "Udlejning af boligen eller sommerhuset, fx gennem en udlejningsplatform, kan påvirke dækningen. Det står i betingelserne.",
      },
    ],
  },
  {
    id: "koeretoejer",
    title: "Bil og andre køretøjer",
    moments: [
      {
        title: "Du har købt bil, også en elbil",
        text: "Bilen skal have en ansvarsforsikring, før den må køre, og har du lånt til den, er kasko normalt et krav. Næsten 7 ud af 10 nye biler i 2025 var elbiler.",
        link: { href: NEW_CAR.path, label: "Læs om forsikring ved køb og salg af bil" },
      },
      {
        title: "Du afleverer firmabilen",
        text: "En firmabil er forsikret gennem arbejdsgiveren. Køber du din egen bil i stedet, skal den have sin egen forsikring.",
        link: { href: "/bilforsikring", label: "Om bilforsikring" },
      },
      {
        title: "Motorcyklen eller knallerten skal frem",
        text: "Mange køber eller sætter motorcykel, knallert og ATV i stand om foråret.",
        link: { href: "/mc-forsikring", label: "Om MC-, ATV- og knallertforsikring" },
      },
      {
        title: "Båden skal i vandet, eller campingvognen på vejen",
        text: "Båd og campingvogn har hver deres forsikring, og foråret er, når de fleste gør dem klar. Læs om [forsikring til campingvogn og autocamper](/campingforsikring).",
        link: { href: "/baadforsikring", label: "Om bådforsikring" },
      },
    ],
  },
  {
    id: "familie",
    title: "Familie og hverdag",
    moments: [
      {
        title: "I flytter sammen",
        text: "To husstande bliver til én, og I har måske to indboforsikringer, der dækker det samme hjem.",
        link: { href: MOVING_IN_TOGETHER.path, label: "Læs om flytning og forsikring" },
      },
      {
        title: "Der er kommet et barn i familien",
        text: "Når familien bliver større, ser mange på ulykkesforsikringen og [livsforsikringen](/livsforsikring) og på, om indboforsikringen stadig passer til husstanden. Barnet kan også have brug for sin egen [ulykkesforsikring](/ulykkesforsikring).",
        link: { href: "/guide/boerneforsikring", label: "Læs om børneforsikring" },
      },
      {
        title: "Du har skiftet job",
        text: "Har du haft en sundhedsforsikring gennem arbejdet, stopper den som regel, når du skifter job. Nogle arbejdsgivere tilbyder en ny, og ellers kan du tegne din egen.",
        link: { href: "/sundhedsforsikring", label: "Om sundhedsforsikring" },
      },
      {
        title: "Børnene flytter hjemmefra",
        text: "Et barn, der flytter hjemmefra, er ikke altid dækket af forældrenes indboforsikring længere. Det afhænger af betingelserne, fx af alder, og om barnet er under uddannelse.",
        link: { href: "/indboforsikring", label: "Om indboforsikring" },
      },
      {
        title: "I går hver til sit",
        text: "Når én husstand bliver til to, skal I begge have styr på indbo og måske bil. Står forsikringerne i den enes navn, skal den anden have sine egne.",
        link: { href: "/guide/forsikring-ved-skilsmisse", label: "Se tjeklisten ved skilsmisse" },
      },
      {
        title: "Du har fået hund eller kat",
        text: "Hunde skal efter hundeloven have en ansvarsforsikring. Derudover kan både hund og kat få en sygeforsikring.",
        link: { href: "/dyreforsikring", label: "Om dyreforsikring" },
      },
      {
        title: "Du skal ud at rejse",
        text: "Mange har en rejseforsikring gennem indboforsikringen eller et betalingskort, men dækningen varierer.",
        link: { href: "/rejseforsikring", label: "Om rejseforsikring" },
      },
    ],
  },
];

const HOW_TO_SWITCH = {
  id: "saadan-skifter-du",
  title: "Sådan skifter du forsikringsselskab",
  answer:
    "Du skifter ved at få tilbud, vælge en startdato og lade det nye selskab opsige den gamle forsikring. Det nye selskab klarer som regel opsigelsen for dig. Sig ikke den gamle forsikring op, før den nye er på plads. Så undgår du en periode, hvor du ikke er dækket.",
  steps: [
    {
      title: "1. Få tilbud og sammenlign",
      text: "Vælg de forsikringer, du vil have tilbud på, og [få tilbud med én formular](/tilbud). Sammenlign dækning, selvrisiko og pris for et helt år med din nuværende police. Et tilbud forpligter dig ikke til noget. Læs også, hvor du kan [spare penge på forsikringer](/guide/spare-paa-forsikringer), og [om samlerabat kan betale sig](/guide/samlerabat). Du kan se, [hvem der kan give dig tilbud](/partnere).",
    },
    {
      title: "2. Vælg startdato for den nye forsikring",
      text: "Den nye forsikring skal begynde samme dag, som den gamle stopper. Spørg det nye selskab, hvilken dato der passer med dit opsigelsesvarsel.",
    },
    {
      title: "3. Lad det nye selskab opsige den gamle",
      text: "Når du siger ja, sørger det nye selskab som regel for opsigelsen. Det skal bruge navnet på dit nuværende selskab og gerne policenummeret. Spørg, om alle de forsikringer, du flytter, er med.",
    },
    {
      title: "4. Tjek bekræftelsen",
      text: "Se efter, at du har fået en bekræftelse på opsigelsen og en police fra det nye selskab. Tjek, at datoerne passer sammen, og at dækningen er den, du har sagt ja til.",
    },
  ],
};

const NOTICE_TABLE: ArticleTable = {
  title: "To måder at opsige en forsikring på",
  columns: ["Til udløbet af forsikringsåret", "Med 30 dages varsel til udgangen af en måned"],
  rows: [
    { label: "Varsel", cells: ["Mindst en måned før forsikringsåret udløber", "30 dage til udgangen af en måned"] },
    { label: "Gebyr", cells: ["Normalt ikke", "Ja. Det koster ekstra i det første år"] },
    {
      label: "Hvornår stopper forsikringen",
      cells: ["Når forsikringsåret udløber", "Ved udgangen af en måned, når de 30 dage er gået"],
    },
    {
      label: "Det skal du kende",
      cells: ["Datoen, hvor forsikringsåret udløber. Den står i policen", "Gebyret. Det står i betingelserne eller på prislisten"],
    },
  ],
};

/** Below the calculator. */
const CANCEL_CHECKLIST = [
  "Sig ikke den gamle forsikring op, før den nye er på plads.",
  "Tjek varsel og eventuelt gebyr i din police.",
  "Lad det nye selskab opsige den gamle, eller gør det skriftligt selv senest på datoen.",
  "Gem bekræftelsen, og se efter, at den nye forsikring begynder samme dag, som den gamle stopper.",
];

const SWITCH_SECTIONS: { id: string; title: string; texts: string[]; table?: ArticleTable; note?: string }[] = [
  {
    id: "opsigelse",
    title: "Hvornår kan du opsige din forsikring?",
    texts: [
      "De fleste forsikringer kan opsiges med mindst en måneds varsel til udløbet af forsikringsåret. Du kan som regel også opsige med 30 dages varsel til udgangen af en måned mod et gebyr. I det første år koster det ekstra. Livsforsikring og ejerskifteforsikring kan have andre regler.",
    ],
    table: NOTICE_TABLE,
    note: "Vilkår og gebyrer varierer mellem selskaberne. Det, der står i dine egne betingelser, gælder.",
  },
  {
    id: "hul-i-daekningen",
    title: "Undgå hul i dækningen",
    texts: [
      "Der må ikke være dage mellem den gamle og den nye forsikring. Sker der en skade i den periode, er du ikke dækket. Det er særligt vigtigt for bilen, fordi ansvarsforsikringen i en [bilforsikring](/bilforsikring) er lovpligtig.",
      "Vent derfor med at opsige selv, til du har en startdato fra det nye selskab. Har du husforsikring og lån i huset, vil banken eller realkreditinstituttet typisk også se, at huset er forsikret hele vejen igennem.",
    ],
  },
  {
    id: "efter-en-skade",
    title: "Skift efter en skade",
    texts: [
      "Der kan gælde særlige vilkår, når du har haft en skade. I nogle betingelser kan både du og selskabet opsige med et kortere varsel i en periode efter skaden. Se efter i dine betingelser, hvad der gælder for dig.",
      "En skade, der er sket, før du skifter, hører til hos det gamle selskab. Oplys dine tidligere skader, når det nye selskab spørger. Forkerte oplysninger kan få betydning for dækningen.",
    ],
  },
];

const FAQ: FaqItem[] = [
  {
    question: "Skal jeg skifte forsikring?",
    answer:
      "Det kan vi ikke svare på for dig, og vi giver ikke råd om, hvad du skal vælge. Det, vi kan, er at skaffe dig tilbud med én formular, så du har noget at sammenligne med din nuværende pris og dækning.",
  },
  {
    question: "Hvor ofte skifter danskerne forsikring?",
    answer:
      "Ikke ret ofte. Konkurrence- og Forbrugerstyrelsen fandt, at omkring 11 % af kunderne skiftede selskab om året fra 2020 til 2022: ca. 15 % på husforsikringen, 13 % på bilforsikringen og 8 % på indboforsikringen. Ni ud af ti kunder med to eller flere af de store forsikringer har dem alle i samme selskab.",
  },
  {
    question: "Kan jeg få tilbud på flere forsikringer på én gang?",
    answer:
      "Ja. Du vælger de forsikringer, du vil have tilbud på, og udfylder én formular. Derefter bliver du kontaktet om dit tilbud.",
  },
  {
    question: "Hvordan skifter man forsikringsselskab?",
    answer:
      "Få tilbud, sammenlign dem med din nuværende police, og vælg en startdato. Når du siger ja, opsiger det nye selskab som regel den gamle forsikring for dig. Tjek til sidst, at datoerne passer sammen.",
  },
  {
    question: "Skal jeg selv opsige min gamle forsikring?",
    answer:
      "Som regel ikke. Det nye selskab sørger normalt for det, når du flytter din forsikring. Vil du selv gøre det, så vent, til den nye er på plads.",
  },
  {
    question: "Hvad er opsigelsesvarslet, når jeg skifter forsikring?",
    answer:
      "For de fleste forsikringer er det mindst en måned til udløbet af forsikringsåret. Du kan som regel også opsige med 30 dages varsel til udgangen af en måned mod et gebyr. I det første år koster det ekstra.",
  },
  {
    question: "Kan jeg skifte forsikring efter en skade?",
    answer:
      "Ja, det kan du som regel, men der kan gælde særlige vilkår efter en skade. Se i dine betingelser, og oplys skaden, når du beder om tilbud.",
  },
];

export default function WhenToSwitchPage() {
  return (
    <main className="flex flex-1 flex-col">
      <JsonLd
        data={guideSchema({
          path: PATH,
          headline: HEADING,
          description: DESCRIPTION,
          image: SHARE_IMAGE,
          updated: UPDATED,
        })}
      />
      <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:py-16">
        <Breadcrumbs
          crumbs={[GUIDE_HUB, { path: PATH, label: HEADING }]}
          className="mb-4"
        />
        <Byline updated={UPDATED} />
        <h1 className="mt-4 font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
          {HEADING}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Vi kan ikke sige, om du skal skifte. Men der er nogle øjeblikke, hvor mange ser deres
          forsikringer efter, fordi prisen eller behovet har ændret sig. Her er de typiske, og hvad
          der ændrer sig. Er du i tvivl om, hvad du har brug for, kan du tage vores{" "}
          <Link href="/guide/forsikringstjek" className="font-medium text-brand underline underline-offset-4">
            forsikringstjek
          </Link>
          .
        </p>
        {/* AI-generated photo of a made-up person: never a customer. */}
        <Image
          src="/images/guides/papirer-ved-bordet.webp"
          alt="En kvinde ved spisebordet om aftenen gennemgår en mappe med papirer ved siden af en bærbar computer"
          width={1024}
          height={576}
          priority
          sizes="(min-width: 768px) 720px, 100vw"
          className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover"
        />

        <nav aria-label="Indhold" className="mt-8 rounded-2xl border-l-4 border-foreground bg-secondary p-6 sm:p-6">
          <p className="font-semibold">Indhold</p>
          <ul className="mt-3 space-y-2">
            {[...GROUPS, HOW_TO_SWITCH, ...SWITCH_SECTIONS].map((group) => (
              <li key={group.id}>
                <a href={`#${group.id}`} className="text-brand underline underline-offset-4">
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {GROUPS.map((group) => (
          <section key={group.id} aria-labelledby={group.id} className="mt-16 scroll-mt-24">
            <h2 id={group.id} className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {group.title}
            </h2>
            <div className="mt-6 space-y-8">
              {group.moments.map((moment) => (
                <div key={moment.title}>
                  <h3 className="text-lg font-semibold">{moment.title}</h3>
                  <p className="mt-2 text-muted-foreground"><LinkedText text={moment.text} /></p>
                  {moment.link && (
                    <p className="mt-2">
                      <Link
                        href={moment.link.href}
                        className="inline-flex items-center gap-1 font-medium text-brand underline underline-offset-4"
                      >
                        {moment.link.label}
                        <ArrowRightIcon aria-hidden className="size-4" />
                      </Link>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        <section aria-labelledby={HOW_TO_SWITCH.id} className="mt-16 scroll-mt-24">
          <SectionHeading id={HOW_TO_SWITCH.id} title={HOW_TO_SWITCH.title} />
          <p className="mt-4">{HOW_TO_SWITCH.answer}</p>
          <div className="mt-6 space-y-6">
            {HOW_TO_SWITCH.steps.map((step) => (
              <div key={step.title}>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-muted-foreground"><LinkedText text={step.text} /></p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-2xl border-2 border-foreground p-6 sm:p-6">
            <p className="font-heading text-xl font-semibold">Få tilbud med én formular</p>
            <p className="mt-2 text-muted-foreground">
              Vælg de forsikringer, du vil have tilbud på. Gratis og uforpligtende, og du vælger selv.
            </p>
            <Button asChild size="lg" variant="cta" className="mt-6 w-full sm:w-auto">
              <QuoteLink href="/tilbud">
                Få tilbud
                <ArrowRightIcon aria-hidden />
              </QuoteLink>
            </Button>
          </div>
        </section>

        {SWITCH_SECTIONS.map(({ id, title, texts, table, note }) => (
          <section key={id} aria-labelledby={id} className="mt-16 scroll-mt-24">
            <SectionHeading id={id} title={title} />
            {texts.map((text) => (
              <p key={text} className="mt-4"><LinkedText text={text} /></p>
            ))}
            {table && <DataTable table={table} className="mt-8" />}
            {note && <p className="mt-3 text-sm text-muted-foreground">{note}</p>}
            {id === "opsigelse" && (
              <>
                <CancellationCalculator />
                <h3 className="mt-8 text-lg font-semibold">Når du kender datoen</h3>
                <ol className="mt-3 list-decimal space-y-2 pl-6 marker:font-semibold">
                  {CANCEL_CHECKLIST.map((step) => (
                    <li key={step} className="pl-1">{step}</li>
                  ))}
                </ol>
                <QuoteCta href="/tilbud" className="mt-6" />
              </>
            )}
          </section>
        ))}

        <SourceList
          sources={[SOURCES.kfstInvestigation, SOURCES.fdmCancel, SOURCES.dstNewCars, SOURCES.boliusFire, SOURCES.lexDog]}
          className="mt-12 text-sm text-muted-foreground"
        />
        <KfstSourceNote className="mt-2 text-sm text-muted-foreground" />
      </article>

      <FaqList items={FAQ} />
      <AllGuidesLink className="page-container pb-section" />

      <CtaBand
        title="Er der sket noget nyt?"
        text="Få tilbud med én formular. Gratis og uforpligtende, og du vælger selv."
      />
    </main>
  );
}
