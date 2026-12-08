import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ContentPage } from "@/components/marketing/content-page";
import { CtaBand } from "@/components/marketing/cta-band";
import { KfstSourceNote } from "@/components/marketing/source-note";

/**
 * Listicle for problem-aware visitors (ICP doc, 2026-12-08). It names
 * moments to look at one's options, never what to insure or which insurer
 * to choose, and ranks nobody (CLAUDE.md rule 7). Facts with a number come
 * from the KFST report (config/guides.ts).
 */
export const metadata: Metadata = {
  title: "7 tegn på, at det er tid til at hente nye tilbud på dine forsikringer",
  description:
    "Prisen er steget, du har været kunde i mange år, eller dit liv har ændret sig? Her er 7 gode anledninger til at se, hvad andre selskaber vil tilbyde dig.",
  alternates: { canonical: "/guide/tid-til-nye-tilbud" },
};

/** AI-generated illustrations (2026-12-08): no people, no text. */
const IMAGE_CLASS = "aspect-[16/9] w-full rounded-2xl object-cover";
const IMAGE_SIZES = "(min-width: 672px) 640px, 100vw";

const SIGNS: {
  title: string;
  text: React.ReactNode;
  image?: { src: string; alt: string };
}[] = [
  {
    title: "Prisen er steget, uden at du har haft en skade",
    text: (
      <>
        De fleste selskaber hæver prisen hvert år i takt med lønudviklingen.
        Det står i forsikringsbetingelserne og skal ikke varsles, så mange
        opdager det først på årsopgørelsen. I 2023 og 2024 steg priserne mere
        end lønningerne.
      </>
    ),
  },
  {
    title: "Du har været kunde i samme selskab i mange år",
    text: (
      <>
        Konkurrence- og Forbrugerstyrelsen har fundet, at selskaberne tjener
        mere på loyale kunder end på nye. For en kunde med ti års anciennitet
        eller mere er den årlige merbetaling 425 kr. på bilforsikringen, 443
        kr. på husforsikringen og 240 kr. på indboforsikringen. De fleste
        forventer det modsatte.
      </>
    ),
  },
  {
    title: "Du har aldrig spurgt om en bedre pris",
    text: (
      <>
        I styrelsens undersøgelse havde 40 % forhandlet prisen, før de skrev
        under, og 27 % gjorde det bagefter. Når de forhandlede, fik de fleste
        en lavere pris. Et tilbud fra et andet selskab er et godt udgangspunkt
        for den samtale.
      </>
    ),
  },
  {
    title: "Du har alle dine forsikringer samme sted og har aldrig fået et andet tilbud",
    text: (
      <>
        Ni ud af ti kunder med to eller flere af de store forsikringer har dem
        alle i samme selskab, ofte med samlerabat. Det gør det besværligt at
        flytte én ad gangen. Hos os kan du få tilbud på dem alle på én gang.
      </>
    ),
  },
  {
    title: "Du er flyttet eller har købt bolig",
    image: {
      src: "/images/guides/flyttekasser.webp",
      alt: "Flyttekasser og et sammenrullet tæppe i en lys lejlighed, med nøgler i vindueskarmen",
    },
    text: (
      <>
        Prisen på husforsikring og indboforsikring afhænger blandt andet af,
        hvor du bor, og af boligen selv. Når adressen skifter, skifter
        grundlaget for prisen også.
      </>
    ),
  },
  {
    title: "Du har fået ny bil",
    text: (
      <>
        Bilens mærke, model, alder og værdi påvirker prisen på
        bilforsikringen. En ny
        bil er en naturlig anledning til at se, hvad flere selskaber vil
        tilbyde.
      </>
    ),
  },
  {
    title: "Dit liv har ændret sig",
    text: (
      <>
        Børn, der flytter hjemmefra, nyt job, pension eller en ny partner kan
        ændre, hvad du har brug for. Mange forsikringer er købt til det liv,
        man havde dengang.
      </>
    ),
  },
];

export default function SignsGuidePage() {
  return (
    <ContentPage
        title="7 tegn på, at det er tid til at hente nye tilbud på dine forsikringer"
        after={
          <CtaBand
            title="Se, hvad andre selskaber vil tilbyde dig"
            text="Én formular, op til 3 tilbud. Gratis og uforpligtende."
          />
        }
        intro={
          <p>
            Mange har de samme forsikringer i årevis uden at se, hvad andre
            selskaber vil tilbyde. Kan du genkende et eller flere af tegnene
            her, kan det være en god anledning til at se dine muligheder.
          </p>
        }
      >
        <Image
          src="/images/guides/parcelhus-med-bil.webp"
          alt="Et gult parcelhus i mursten med en bil i indkørslen"
          width={1024}
          height={576}
          sizes={IMAGE_SIZES}
          priority
          className={IMAGE_CLASS}
        />
        {SIGNS.map(({ title, text, image }, index) => (
          <section key={title}>
            <h2>
              {index + 1}. {title}
            </h2>
            <p className="mt-2">{text}</p>
            {image ? (
              <Image
                src={image.src}
                alt={image.alt}
                width={1024}
                height={576}
                sizes={IMAGE_SIZES}
                className={`mt-6 ${IMAGE_CLASS}`}
              />
            ) : null}
          </section>
        ))}

        <h2>Du vælger selv</h2>
        <p>
          Vi giver ikke råd om, hvilken forsikring du skal vælge. Du udfylder
          én formular, op til 3 forsikringsselskaber og formidlere giver dig
          et tilbud, og du bestemmer selv, om du vil tage imod et af dem. Læs
          også, <Link href="/forsikringen-er-steget">hvorfor din forsikring stiger</Link>.
        </p>
        <KfstSourceNote className="pt-4 text-sm text-muted-foreground" />
      </ContentPage>
  );
}
