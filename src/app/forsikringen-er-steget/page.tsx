import { CalendarClockIcon, LayersIcon, TrendingUpIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { AllGuidesLink } from "@/components/marketing/all-guides-link";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { Byline } from "@/components/marketing/byline";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList } from "@/components/marketing/faq-list";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { InsurancePicker } from "@/components/marketing/insurance-picker";
import { SectionHeading } from "@/components/marketing/section-heading";
import { KfstSourceNote } from "@/components/marketing/source-note";
import { UspHighlights } from "@/components/marketing/usp-highlights";
import { JsonLd } from "@/components/seo/json-ld";
import { HOME_FAQ } from "@/config/faq";
import { GUIDE_HUB } from "@/config/guides";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { guideSchema } from "@/lib/seo/structured-data";

/**
 * Problem-aware funnel for the primary ICP (ICP doc, 2026-12-08): a
 * household that has had its insurances with one company for years and
 * has just seen the price go up. Facts only from the KFST report
 * (config/guides.ts), never advice to switch (CLAUDE.md rule 7).
 */
const PATH = "/forsikringen-er-steget";
const HEADING = "Er din forsikring blevet dyrere igen?";
const DESCRIPTION =
  "Forsikringer stiger automatisk hvert år, og loyale kunder betaler ofte mere end nye. Få op til 3 tilbud på dine forsikringer med én formular.";
const SHARE_IMAGE = "/og/brev-ved-koekkenbordet.jpg";

/** Shown in the byline. Change it when the content changes. */
const UPDATED = "28. december 2026";

export const metadata = pageMetadata({
  path: PATH,
  title: "Er din forsikring blevet dyrere?",
  description: DESCRIPTION,
  image: { src: SHARE_IMAGE },
});

const REASONS = [
  {
    icon: TrendingUpIcon,
    title: "Prisen følger lønnen",
    text: "De fleste selskaber hæver prisen hvert år i takt med lønudviklingen. Det står i forsikringsbetingelserne, så det skal ikke varsles. I 2023 og 2024 steg priserne mere end lønningerne.",
  },
  {
    icon: CalendarClockIcon,
    title: "Loyale kunder betaler mere",
    text: "Selskaberne tjener mere på kunder, der har været hos dem længe. For en kunde med ti års anciennitet eller mere er den årlige merbetaling 425 kr. på bilforsikringen, 443 kr. på husforsikringen og 240 kr. på indboforsikringen.",
  },
  {
    icon: LayersIcon,
    title: "Alt ligger samme sted",
    text: "Ni ud af ti kunder med to eller flere af de store forsikringer (hus, indbo, bil og ulykke) har dem alle i samme selskab. Hos os kan du få tilbud på dem alle på én gang.",
  },
];

export default function PriceIncreasePage() {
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
      {/* The hero runs up under the floating header, as on the homepage. */}
      <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
        <div className="page-container py-12 sm:py-16">
          <div className="max-w-2xl space-y-4 lg:max-w-3xl">
            <Breadcrumbs crumbs={[GUIDE_HUB, { path: PATH, label: "Er din forsikring steget?" }]} />
            <h1 className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
              {HEADING}
            </h1>
            <p className="text-lg text-muted-foreground">
              De fleste forsikringer stiger automatisk hvert år, også selv om
              du ikke har haft en skade. Og har du været kunde længe, betaler
              du ofte mere end en ny kunde. Se, hvad andre selskaber vil
              tilbyde dig: vælg dine forsikringer, og udfyld én formular. Op
              til 3 forsikringsselskaber og formidlere giver dig et tilbud.
            </p>
            <Byline updated={UPDATED} />
          </div>
          <div className="mt-8">
            <InsurancePicker />
          </div>
        </div>
      </section>

      <UspHighlights />

      <section aria-labelledby="derfor-stiger-prisen">
        <div className="page-container py-section">
          {/* AI-generated photo (2026-12-08) of a made-up person: never
              present it as a customer or put a quote next to it. */}
          <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
            <SectionHeading
              id="derfor-stiger-prisen"
              title="Derfor stiger prisen"
              intro="Konkurrence- og Forbrugerstyrelsen har undersøgt markedet for private skadesforsikringer. Det fandt de blandt andet."
            />
            <Image
              src="/images/guides/brev-ved-koekkenbordet.webp"
              alt="En kvinde ved køkkenbordet læser et brev med en kop kaffe og en stak post foran sig"
              width={1024}
              height={576}
              sizes="(min-width: 1024px) 480px, (min-width: 768px) 45vw, 100vw"
              className="aspect-[16/9] w-full rounded-2xl object-cover"
            />
          </div>
          <ul className="mt-12 grid gap-4 md:grid-cols-3">
            {REASONS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-2xl border bg-card p-6 sm:p-6">
                <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <Icon aria-hidden className="size-6" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
          <KfstSourceNote className="mt-6 text-sm text-muted-foreground" />
          <p className="mt-6">
            Er du i tvivl, om det er tid?{" "}
            <Link
              href="/guide/tid-til-nye-tilbud"
              className="font-medium text-brand underline underline-offset-4"
            >
              Læs 7 tegn på, at det er tid til at hente nye tilbud
            </Link>
            . Du kan også se, hvor du kan{" "}
            <Link
              href="/guide/spare-paa-forsikringer"
              className="font-medium text-brand underline underline-offset-4"
            >
              spare penge på forsikringer
            </Link>
            .
          </p>
          <p className="mt-4">
            Vil du starte med bilen, kan du læse, hvordan du{" "}
            <Link
              href="/bilforsikring"
              className="font-medium text-brand underline underline-offset-4"
            >
              sammenligner tilbud på bilforsikring
            </Link>
            . Har du campingvogn eller autocamper, kan du også få tilbud på en{" "}
            <Link
              href="/campingforsikring"
              className="font-medium text-brand underline underline-offset-4"
            >
              campingforsikring
            </Link>{" "}
            i samme formular.
          </p>
        </div>
      </section>

      <HowItWorks />

      <FaqList items={HOME_FAQ} />
      <AllGuidesLink className="page-container pb-section" />

      <CtaBand
        title="Se, hvad andre selskaber vil tilbyde dig"
        text="Én formular, op til 3 tilbud. Gratis og uforpligtende, og du vælger selv."
      />
    </main>
  );
}
