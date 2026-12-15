import { ArrowRightIcon, BuildingIcon, CheckIcon, LockIcon, ReceiptTextIcon, XIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { KfstSourceNote } from "@/components/marketing/source-note";
import { Button } from "@/components/ui/button";
import { COMPANY } from "@/config/site";

/**
 * Why use us (owner, 2026-12-15): what staying put costs you, set against
 * what you get with us, plus why you can trust us. The "cost" points are
 * the KFST facts already used on the guide pages (cited below the cards);
 * no invented numbers, no fake deadline. General facts only, never advice
 * to switch (CLAUDE.md rule 7).
 */
const STAYING: ReactNode[] = [
  <>Din pris <strong className="font-semibold text-foreground">stiger ofte hvert år</strong>, også uden skader</>,
  <>Som fast kunde <strong className="font-semibold text-foreground">betaler du ofte mere</strong> end en ny kunde</>,
  <>Du ved ikke, om du kunne få det billigere</>,
  <>Vil du tjekke det, skal du selv ringe rundt og fortælle det samme igen og igen</>,
];

const WITH: ReactNode[] = [
  <><strong className="font-semibold">Én formular</strong> til alle dine forsikringer</>,
  <><strong className="font-semibold">Op til 3 selskaber</strong> giver dig et tilbud</>,
  <><strong className="font-semibold">Du bestemmer selv</strong>, om du vil skifte</>,
  <><strong className="font-semibold">Gratis</strong> og klaret på ca. 2 minutter</>,
];

/** Plain, checkable facts about us. */
const TRUST = [
  { icon: BuildingIcon, text: COMPANY.cvr ? `Dansk virksomhed, CVR ${COMPANY.cvr}` : "Dansk virksomhed" },
  { icon: LockIcon, text: "Dine oplysninger bliver i EU" },
  { icon: ReceiptTextIcon, text: "Ingen gebyrer og ingen binding" },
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

/** What staying put costs versus what you get with us, and why to trust us. */
export function BenefitsSection() {
  return (
    <section aria-labelledby="det-faar-du" className="mx-auto w-full max-w-6xl px-4 py-16 sm:py-24">
      <div className="px-1 sm:px-6 lg:px-8">
        <SectionHeading
          id="det-faar-du"
          title="Hvorfor vælger danskere at bruge Bliv Godt Forsikret?"
          intro="Bliver du bare, hvor du er, betaler du måske for meget. Uden at vide det."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-6">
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

        <ul className="mt-8 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:flex-wrap sm:gap-x-8">
          {TRUST.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Icon aria-hidden className="size-4 shrink-0" />
              {text}
            </li>
          ))}
        </ul>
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
