import { ArrowRightIcon, CheckIcon, NewspaperIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { KfstSourceNote } from "@/components/marketing/source-note";
import { Button } from "@/components/ui/button";
import { INSURANCE_TYPE_INFO, type InsuranceType } from "@/config/forms/insurance-types";
import { SITE } from "@/config/site";
import { PRESELECT_PARAM } from "@/lib/form/url-params";

/**
 * Listicle for problem-aware visitors (ICP doc, 2026-12-08), in the
 * advertorial format the owner pointed to (2026-12-08): byline, a summary
 * box, then per sign an image, a numbered heading, short text and an
 * inline link to the form, and an offer box at the end. Left out on
 * purpose: countdowns, stock and "sale" urgency and a named author with a
 * photo, which would be invented here (markedsføringsloven).
 *
 * It names moments to look at one's options, never what to insure or which
 * insurer to choose, and ranks nobody (CLAUDE.md rule 7). Facts with a
 * number come from the KFST report (config/guides.ts). The images are
 * AI-generated photos (Nano Banana Pro, 2026-12-08) of made-up people;
 * never present them as customers or put quotes next to them.
 */
export const metadata: Metadata = {
  title: "7 tegn på, at det er tid til at hente nye tilbud på dine forsikringer",
  description:
    "Prisen er steget, du har været kunde i mange år, eller dit liv har ændret sig? Her er 7 gode anledninger til at se, hvad andre selskaber vil tilbyde dig.",
  alternates: { canonical: "/guide/tid-til-nye-tilbud" },
};

/** Shown in the byline. Change it when the content changes. */
const UPDATED = "8. december 2026";

function formHref(types: InsuranceType[] = []) {
  if (types.length === 0) return "/tilbud";
  const slugs = types.map((type) => INSURANCE_TYPE_INFO[type].slug).join(",");
  return `/tilbud?${new URLSearchParams({ [PRESELECT_PARAM]: slugs })}`;
}

const SUMMARY = [
  <>
    De fleste forsikringer <strong>stiger automatisk hvert år</strong>.
  </>,
  <>
    Selskaberne <strong>tjener mere på loyale kunder</strong> end på nye.
  </>,
  <>
    Du kan få <strong>op til 3 tilbud med én formular</strong>, gratis og
    uforpligtende.
  </>,
];

const SIGNS: {
  title: string;
  text: React.ReactNode;
  image: { src: string; alt: string };
  cta: { label: string; types?: InsuranceType[] };
}[] = [
  {
    title: "Prisen er steget, uden at du har haft en skade",
    text: (
      <>
        De fleste selskaber <strong>hæver prisen hvert år</strong> i takt med
        lønudviklingen. Det står i forsikringsbetingelserne og skal ikke
        varsles, så mange opdager det først på årsopgørelsen. I 2023 og 2024
        steg priserne mere end lønningerne.
      </>
    ),
    image: {
      src: "/images/guides/brev-ved-koekkenbordet.webp",
      alt: "En kvinde ved køkkenbordet læser et brev med en kop kaffe og en stak post foran sig",
    },
    cta: { label: "Se, hvad andre selskaber vil tilbyde dig" },
  },
  {
    title: "Du har været kunde i samme selskab i mange år",
    text: (
      <>
        Konkurrence- og Forbrugerstyrelsen har fundet, at selskaberne{" "}
        <strong>tjener mere på loyale kunder</strong> end på nye. For en
        kunde med ti års anciennitet eller mere er den årlige merbetaling 425
        kr. på bilforsikringen, 443 kr. på husforsikringen og 240 kr. på
        indboforsikringen. De fleste forventer det modsatte.
      </>
    ),
    image: {
      src: "/images/guides/gamle-mapper.webp",
      alt: "En mand i sofaen gennemgår en stak gamle ringbind og mapper",
    },
    cta: { label: "Få op til 3 tilbud med én formular" },
  },
  {
    title: "Du har aldrig spurgt om en bedre pris",
    text: (
      <>
        I styrelsens undersøgelse havde 40 % forhandlet prisen, før de skrev
        under, og 27 % gjorde det bagefter. Når de forhandlede,{" "}
        <strong>fik de fleste en lavere pris</strong>. Et tilbud fra et andet
        selskab er et godt udgangspunkt for den samtale.
      </>
    ),
    image: {
      src: "/images/guides/telefon-og-notesbog.webp",
      alt: "En mand ved køkkenbordet taler i telefon og tager noter",
    },
    cta: { label: "Hent et tilbud at holde op mod din pris" },
  },
  {
    title: "Du har alle dine forsikringer samme sted og har aldrig fået et andet tilbud",
    text: (
      <>
        Ni ud af ti kunder med to eller flere af de store forsikringer har dem
        alle i samme selskab, ofte med samlerabat. Det gør det besværligt at
        flytte én ad gangen. Hos os kan du{" "}
        <strong>få tilbud på dem alle på én gang</strong>.
      </>
    ),
    image: {
      src: "/images/guides/parcelhus-med-bil.webp",
      alt: "Et gult parcelhus med børnecykler på plænen og en mørkeblå SUV i indkørslen",
    },
    cta: {
      label: "Få tilbud på hus, indbo og bil på én gang",
      types: ["house", "home_contents", "car"],
    },
  },
  {
    title: "Du er flyttet eller har købt bolig",
    text: (
      <>
        Prisen på husforsikring og indboforsikring afhænger blandt andet af,
        hvor du bor, og af boligen selv. Når adressen skifter,{" "}
        <strong>skifter grundlaget for prisen</strong> også.
      </>
    ),
    image: {
      src: "/images/guides/flyttekasser.webp",
      alt: "Et par bærer flyttekasser op ad trappen i en gammel opgang",
    },
    cta: { label: "Få tilbud til din nye bolig", types: ["house", "home_contents"] },
  },
  {
    title: "Du har fået ny bil",
    text: (
      <>
        Bilens mærke, model, alder og værdi påvirker prisen på
        bilforsikringen. En ny bil er <strong>en naturlig anledning</strong>{" "}
        til at se, hvad flere selskaber vil tilbyde. Skriv nummerpladen, så
        finder vi bilen.
      </>
    ),
    image: {
      src: "/images/guides/ny-bil.webp",
      alt: "En kvinde holder bilnøglen op ved siden af sin nye bil på en villavej",
    },
    cta: { label: "Få tilbud på din bilforsikring", types: ["car"] },
  },
  {
    title: "Dit liv har ændret sig",
    text: (
      <>
        Børn, der flytter hjemmefra, nyt job, pension eller en ny partner kan
        ændre, hvad du har brug for. Mange forsikringer er{" "}
        <strong>købt til det liv, man havde dengang</strong>.
      </>
    ),
    image: {
      src: "/images/guides/tomt-vaerelse.webp",
      alt: "Et par står i døren til et tømt værelse med en flyttekasse",
    },
    cta: { label: "Se dine muligheder" },
  },
];

const OFFER_POINTS = [
  "Gratis og helt uforpligtende",
  "Op til 3 forsikringsselskaber og formidlere giver dig et tilbud",
  "Vi henter boligens og bilens data i de offentlige registre",
  "Du vælger selv, om du vil tage imod et tilbud",
];

export default function SignsGuidePage() {
  return (
    <main className="flex-1">
      <article className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-16">
        {/* Byline: the site's own editors, no invented author. */}
        <div className="flex items-center gap-3 text-sm">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-brand">
            <NewspaperIcon aria-hidden className="size-5" />
          </span>
          <div>
            <p className="font-semibold">Redaktionen hos {SITE.name}</p>
            <p className="text-muted-foreground">
              Sidst opdateret {UPDATED} · 3 minutters læsning
            </p>
          </div>
        </div>

        <h1 className="mt-6 font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-4xl">
          7 tegn på, at det er tid til at hente nye tilbud på dine forsikringer
        </h1>

        <aside
          aria-label="Kort fortalt"
          className="mt-6 rounded-2xl border-l-4 border-brand bg-secondary p-5 sm:p-6"
        >
          <p className="font-semibold">Kort fortalt</p>
          <ul className="mt-3 space-y-2">
            {SUMMARY.map((point, i) => (
              <li key={i} className="flex gap-2">
                <CheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-brand" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </aside>

        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          Mange har de samme forsikringer i årevis uden at se, hvad andre
          selskaber vil tilbyde. Kan du genkende{" "}
          <strong className="text-foreground">et eller flere</strong> af
          tegnene her, kan det være en god anledning til at se dine
          muligheder.
        </p>

        <ol className="mt-10 space-y-14">
          {SIGNS.map(({ title, text, image, cta }, index) => (
            <li key={title}>
              <Image
                src={image.src}
                alt={image.alt}
                width={1024}
                height={576}
                sizes="(min-width: 672px) 640px, 100vw"
                priority={index === 0}
                className="aspect-[16/9] w-full rounded-2xl object-cover"
              />
              <h2 className="mt-6 font-heading text-2xl leading-[1.2] font-semibold tracking-tight">
                {index + 1}. {title}
              </h2>
              <p className="mt-3 leading-relaxed">{text}</p>
              <p className="mt-3">
                <Link
                  href={formHref(cta.types)}
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand underline underline-offset-4"
                >
                  <span aria-hidden>👉</span>
                  {cta.label}
                </Link>
              </p>
            </li>
          ))}
        </ol>

        {/* The offer box at the end, as in the reference, without fake
            urgency: everything on it is always true. */}
        <section
          aria-labelledby="faa-tilbud"
          className="mt-16 rounded-[28px] border-2 border-brand bg-card p-6 shadow-sm sm:p-8"
        >
          <h2
            id="faa-tilbud"
            className="font-heading text-2xl leading-[1.2] font-semibold tracking-tight sm:text-3xl"
          >
            Se, hvad andre selskaber vil tilbyde dig
          </h2>
          <ul className="mt-5 space-y-3">
            {OFFER_POINTS.map((point) => (
              <li key={point} className="flex gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-brand">
                  <CheckIcon aria-hidden className="size-4" />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <Button
            asChild
            size="lg"
            variant="cta"
            className="mt-7 h-12 w-full text-base sm:w-auto sm:px-8"
          >
            <Link href="/tilbud">
              Få op til 3 tilbud
              <ArrowRightIcon aria-hidden />
            </Link>
          </Button>
          <p className="mt-5 text-sm text-muted-foreground">
            Vi giver ikke råd om, hvilken forsikring du skal vælge. Tilbuddene
            kommer fra selskaberne, og du bestemmer selv. Læs også,{" "}
            <Link href="/forsikringen-er-steget" className="underline underline-offset-4">
              hvorfor din forsikring stiger
            </Link>
            .
          </p>
        </section>

        <KfstSourceNote className="mt-8 text-sm text-muted-foreground" />
      </article>
    </main>
  );
}
