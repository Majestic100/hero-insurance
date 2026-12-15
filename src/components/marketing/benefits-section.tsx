import { CheckIcon, XIcon } from "lucide-react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { SAVINGS_CLAIM } from "@/config/site";

/**
 * What users get out of using us: the same task with and without us, and
 * how to get the most out of the form. Kept soft (owner, 2026-11-30): no
 * mention of looking up their data, which can scare people. Only claims
 * true of the process itself.
 */
const WITHOUT = [
  "Find selv selskaberne, og kontakt dem én for én",
  "Fortæl det samme igen og igen",
  "Brug tid, du hellere ville bruge på noget andet",
];

const WITH = [
  "Én formular for alle dine forsikringer",
  "Op til 3 forsikringsselskaber og formidlere giver dig et tilbud",
  "Du vælger selv, om du vil tage imod det",
  "Gratis, uforpligtende og klaret på få minutter",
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

/** Without us versus with us. */
export function BenefitsSection() {
  return (
    <section aria-labelledby="det-faar-du" className="mx-auto w-full max-w-5xl px-4 py-16 sm:py-24">
      <SectionHeading
        id="det-faar-du"
        title="Det får du ud af at bruge Bliv Godt Forsikret"
        intro={<span className="font-medium text-foreground">{SAVINGS_CLAIM}, og du sparer tiden.</span>}
      />

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border bg-muted/60 p-6 sm:p-8">
          <h3 className="font-semibold text-muted-foreground">Uden os</h3>
          <ul className="mt-4 space-y-3">
            {WITHOUT.map((text) => (
              <li key={text} className="flex gap-3 text-muted-foreground">
                <XIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-destructive" strokeWidth={2.5} />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border-2 border-foreground bg-card p-6 shadow-lg shadow-primary/10 sm:p-8">
          <h3 className="font-semibold text-foreground">Med Bliv Godt Forsikret</h3>
          <ul className="mt-4 space-y-3">
            {WITH.map((text) => (
              <li key={text} className="flex gap-3 font-medium">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-white">
                  <CheckIcon aria-hidden className="size-3.5" strokeWidth={3} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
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
