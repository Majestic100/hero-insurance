import { CarIcon, CheckIcon, GaugeIcon, ShieldCheckIcon, UserRoundIcon } from "lucide-react";
import type { Metadata } from "next";

import { FaqList } from "@/components/marketing/faq-list";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { PlateCheck } from "@/components/marketing/plate-check";
import { SavingsHighlight } from "@/components/marketing/savings-highlight";
import { SectionHeading } from "@/components/marketing/section-heading";
import { UspHighlights } from "@/components/marketing/usp-highlights";
import { LANDING_PAGES } from "@/config/landing-pages";
import { pageMetadata } from "@/lib/seo/page-metadata";

/**
 * Car insurance landing page for paid traffic from Meta (owner,
 * 2026-12-14). One action, the license plate check, at the top and again at
 * the bottom; everything else is there to make that tap feel safe. Noindex
 * and left out of the sitemap, like the listicles: /bilforsikring is the
 * page for search.
 */
export const metadata: Metadata = pageMetadata({
  path: "/bil",
  title: "Bilforsikring: tjek din bil, og få tilbud",
  description:
    "Skriv din nummerplade, så finder vi bilen i Motorregistret. Op til 3 forsikringsselskaber og formidlere giver dig et tilbud. Gratis og uforpligtende.",
  robots: { index: false, follow: true },
});

const HERO_POINTS = [
  "Gratis og uforpligtende",
  "Tager få minutter",
  "Du bestemmer selv, om du vil skifte",
] as const;

const YOU_NEED = [
  {
    icon: CarIcon,
    title: "Nummerpladen",
    text: "Så henter vi mærke, model, årgang og motor i Motorregistret.",
  },
  {
    icon: GaugeIcon,
    title: "Hvor langt bilen kører",
    text: "Et skøn er fint, fx 10.000 til 15.000 km om året.",
  },
  {
    icon: UserRoundIcon,
    title: "Hvem der kører mest",
    text: "Dig eller en anden, og fødselsåret på den, der kører mest.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Dit nuværende selskab",
    text: "Hvis du har en bilforsikring i dag. Du behøver ikke opsige den først.",
  },
] as const;

export default function CarAdLandingPage() {
  return (
    <main className="flex flex-1 flex-col">
      {/* The hero runs up under the floating header, as on the other landing pages. */}
      <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
        <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 pt-8 pb-12 sm:pt-14 sm:pb-16 lg:grid-cols-[1fr_26rem] lg:gap-x-14 lg:gap-y-8">
          <div className="space-y-3 lg:self-end">
            <p className="flex items-center gap-2 text-sm font-medium">
              <CarIcon aria-hidden className="size-5" />
              Bilforsikring
            </p>
            <h1 className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
              Tjek din bil, og få tilbud på bilforsikring
            </h1>
            <SavingsHighlight />
          </div>

          {/* On phones the plate check comes right after the heading, so it
              is in view without scrolling. */}
          <div id="tjek-din-bil" className="scroll-mt-28 lg:row-span-2 lg:self-center">
            <PlateCheck />
          </div>

          <div className="space-y-5">
            <p className="text-lg text-muted-foreground">
              Skriv nummerpladen, så henter vi bilens data i Motorregistret. Svar på få
              spørgsmål, så giver op til 3 forsikringsselskaber og formidlere dig et tilbud.
            </p>
            <ul className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {HERO_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-2 font-medium">
                  <CheckIcon aria-hidden className="size-5 shrink-0 text-success" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <UspHighlights />

      <section aria-labelledby="det-skal-du-bruge" className="mx-auto w-full max-w-5xl px-4 py-14 sm:py-20">
        <SectionHeading
          id="det-skal-du-bruge"
          title="Det skal du bruge"
          intro="Det meste ved du i forvejen. Bilens data henter vi selv."
        />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {YOU_NEED.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 rounded-2xl border bg-card p-5 shadow-sm">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Icon aria-hidden className="size-5 text-foreground" />
              </span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <HowItWorks />

      <FaqList items={LANDING_PAGES.car.faq} />

      <section aria-labelledby="tjek-din-bil-nu" className="px-2 pb-2 sm:px-4 sm:pb-4">
        <div className="rounded-[28px] bg-primary text-primary-foreground">
          <div className="mx-auto grid w-full max-w-5xl items-center gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_26rem] lg:gap-14">
            <div className="space-y-3">
              <h2
                id="tjek-din-bil-nu"
                className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-4xl"
              >
                Se, hvad selskaberne kan tilbyde din bil
              </h2>
              <p className="text-lg text-primary-foreground/80">
                Det tager få minutter, og det er gratis og uforpligtende.
              </p>
            </div>
            <PlateCheck className="text-foreground" />
          </div>
        </div>
      </section>
    </main>
  );
}
