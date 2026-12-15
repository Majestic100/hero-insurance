import { ArrowRightIcon, CheckIcon, XIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { KfstSourceNote } from "@/components/marketing/source-note";
import { Button } from "@/components/ui/button";

/**
 * Why use us (owner, 2026-12-15): what staying put costs you, set against
 * what you get with us. The "cost" points are the KFST facts used on the
 * guide pages (cited below the cards). The figures are the owner's and are
 * documented (CLAUDE.md, "Claims and numbers are documented"). General facts
 * only, never advice to switch (CLAUDE.md rule 7).
 */
const STAYING: ReactNode[] = [
  <>Din pris <strong className="font-semibold text-foreground">stiger ofte hvert år</strong>, også uden skader</>,
  <>Som fast kunde <strong className="font-semibold text-foreground">betaler du ofte mere</strong> end en ny kunde</>,
  <>Din dækning <strong className="font-semibold text-foreground">passer måske ikke længere</strong> til dit liv</>,
  <>Du går måske glip af <strong className="font-semibold text-foreground">samlerabat</strong></>,
  <>Du skal selv ringe rundt for at finde noget bedre</>,
];

const STATS = [
  { value: "2 ud af 3", label: "sparer penge" },
  { value: "90 %", label: "af dem, der skifter, sparer penge" },
  { value: "65 %", label: "får en bedre dækning" },
];

const WITH: ReactNode[] = [
  <><strong className="font-semibold">Op til 3 tilbud</strong> at vælge imellem</>,
  <><strong className="font-semibold">Du vælger selv</strong>, hvordan du vil være forsikret</>,
  <><strong className="font-semibold">Hurtigt, nemt, gratis</strong> og sikkert</>,
];

const TIPS = [
  {
    title: "Hav nummerplade og adresse klar",
    text: "Så går det endnu hurtigere.",
  },
  {
    title: "Find din nuværende pris frem",
    text: "Så kan du holde tilbuddene op mod det, du betaler i dag.",
  },
  {
    title: "Tag telefonen",
    text: "Selskaberne ringer ofte fra numre, du ikke kender. Hold også øje med din e-mail.",
  },
  {
    title: "Se på mere end prisen",
    text: "Spørg til dækning og selvrisiko, så du ved, hvad du får for pengene.",
  },
];

/** What staying put costs versus what you get with us. */
export function BenefitsSection() {
  return (
    <section aria-labelledby="det-faar-du" className="mx-auto w-full max-w-6xl px-4 py-16 sm:py-24">
      <div className="px-1 sm:px-6 lg:px-8">
        <SectionHeading
          id="det-faar-du"
          title="Hvorfor vælger danskere at bruge Bliv Godt Forsikret?"
          intro="Bliver du bare, hvor du er, betaler du måske for meget. Uden at vide det."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-2 md:items-start md:gap-6">
          <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
            <h3 className="text-lg font-semibold">Hvis du bliver, hvor du er</h3>
            <ul className="mt-5 space-y-4">
              {STAYING.map((text, i) => (
                <li key={i} className="flex gap-3 text-muted-foreground">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive-soft text-destructive">
                    <XIcon aria-hidden className="size-3.5" strokeWidth={3} />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border-2 border-primary bg-card p-6 shadow-sm sm:p-8">
            <h3 className="text-lg font-semibold">Med Bliv Godt Forsikret</h3>
            <dl className="mt-5 space-y-3 border-b pb-5">
              {STATS.map(({ value, label }) => (
                <div key={value} className="flex items-baseline gap-4">
                  <dt className="w-24 shrink-0 font-heading text-2xl font-bold sm:w-28">{value}</dt>
                  <dd className="text-muted-foreground">{label}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-5 space-y-4">
              {WITH.map((text, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                    <CheckIcon aria-hidden className="size-3.5" strokeWidth={3} />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <Button asChild size="lg" variant="cta" className="mt-7 h-12 w-full text-base sm:w-auto sm:px-8">
              <Link href="/tilbud">
                Se, hvad du kan få
                <ArrowRightIcon aria-hidden />
              </Link>
            </Button>
          </div>
        </div>

        <KfstSourceNote className="mt-4 text-xs text-muted-foreground" />

      </div>
    </section>
  );
}

/**
 * How to get the most out of the form, on a light blue card. General tips
 * about the process only, never which insurance to choose (CLAUDE.md rule 7).
 */
export function TipsSection() {
  return (
    // The header's width, like the "Sådan virker det" card (owner, 2026-12-15).
    <section aria-labelledby="tips" className="px-4">
      <div className="mx-auto w-full max-w-6xl rounded-[28px] bg-secondary">
        <div className="px-5 py-14 sm:px-10 sm:py-16 lg:px-12">
          <SectionHeading id="tips" title="Sådan får du mest ud af det" />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2">
            {TIPS.map((tip, index) => (
              <li key={tip.title} className="flex gap-4 rounded-2xl bg-card p-5 shadow-sm sm:p-6">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground font-semibold text-white">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{tip.title}</h3>
                  <p className="mt-1 text-muted-foreground">{tip.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
