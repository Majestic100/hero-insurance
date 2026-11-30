import { CheckIcon, XIcon } from "lucide-react";

import { SAVINGS_CLAIM } from "@/config/site";

/**
 * What users get out of using us: the same task with and without us, and
 * how to get the most out of the form. Only claims that are true of the
 * process itself; numbers from users (e.g. average saving) are added when
 * we have them.
 */
const WITHOUT = [
  "Find selv selskaberne, og ring eller skriv til hvert af dem",
  "Fortæl det samme om bil og bolig igen og igen",
  "Find registreringsattest, BBR-oplysninger og skøde frem",
  "Brug tid, du hellere ville bruge på noget andet",
];

const WITH = [
  "Én formular for alle de forsikringer, du vil have tilbud på",
  "Vi henter data om bil og bolig i de offentlige registre",
  "Op til 3 forsikringsselskaber og formidlere kontakter dig",
  "Det tager få minutter, og det er gratis og uforpligtende",
];

const TIPS = [
  {
    title: "Hav nummerplade og adresse klar",
    text: "Så henter vi resten, og du kan rette det, hvis noget ikke passer.",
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

export function BenefitsSection() {
  return (
    <section aria-labelledby="det-faar-du" className="mx-auto w-full max-w-5xl px-4 py-12 sm:py-16">
      <h2 id="det-faar-du" className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
        Det får du ud af at bruge Bliv Godt Forsikret
      </h2>
      <p className="mt-2 text-lg font-medium text-brand">{SAVINGS_CLAIM}, og du sparer tiden.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border bg-muted/60 p-6">
          <h3 className="font-semibold text-muted-foreground">Uden os</h3>
          <ul className="mt-4 space-y-3">
            {WITHOUT.map((text) => (
              <li key={text} className="flex gap-3 text-muted-foreground">
                <XIcon aria-hidden className="mt-0.5 size-5 shrink-0" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border-2 border-primary bg-card p-6 shadow-sm">
          <h3 className="font-semibold text-primary">Med Bliv Godt Forsikret</h3>
          <ul className="mt-4 space-y-3">
            {WITH.map((text) => (
              <li key={text} className="flex gap-3 font-medium">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <CheckIcon aria-hidden className="size-3.5" strokeWidth={3} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h3 className="mt-12 font-heading text-xl font-semibold tracking-tight">Sådan får du mest ud af det</h3>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2">
        {TIPS.map((tip, index) => (
          <li key={tip.title} className="flex gap-4 rounded-xl border bg-card p-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-primary">
              {index + 1}
            </span>
            <div>
              <h4 className="font-semibold">{tip.title}</h4>
              <p className="text-muted-foreground">{tip.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
