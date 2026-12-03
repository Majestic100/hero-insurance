import { ArrowRightIcon, PhoneOffIcon, TrendingUpIcon, UserCheckIcon } from "lucide-react";

import { SectionHeading } from "@/components/marketing/section-heading";

/**
 * The customers' biggest problems with getting insurance offers, from
 * public sources (linked below the cards), and what we do about each.
 * General information only (CLAUDE.md rule 7): no advice, no prices.
 */
const CHALLENGES = [
  {
    icon: TrendingUpIcon,
    problem: "Prisen stiger i det stille",
    fact: "Mange selskaber hæver prisen automatisk hvert år.",
    help: "Få nye tilbud på få minutter.",
  },
  {
    icon: UserCheckIcon,
    problem: "Loyale kunder betaler ofte mere",
    fact: "Merprisen for at være loyal er steget de seneste år.",
    help: "Få et tilbud som ny kunde.",
  },
  {
    icon: PhoneOffIcon,
    problem: "Det er bøvlet at ringe rundt",
    fact: "43 % genforhandler aldrig prisen på deres forsikringer.",
    help: "Udfyld én formular, så kommer selskaberne til dig.",
  },
] as const;

const SOURCES = [
  {
    label: "Forbrugerrådet Tænk om Konkurrence- og Forbrugerstyrelsens rapport (april 2025)",
    href: "https://taenk.dk/privatoekonomi/forsikringer/det-er-dyrt-vaere-en-loyal-kunde-i-forsikringsselskaber",
  },
  {
    label: "Forbrugerrådet Tænk om automatiske prisstigninger (september 2025)",
    href: "https://taenk.dk/privatoekonomi/forsikringer/forsikringsselskaber-prisstigninger-markedsefterforskning",
  },
  {
    label: "Bolius og YouGov (2019)",
    href: "https://www.bolius.dk/glipper-mulig-besparelse-knap-halvdelen-af-danskerne-genforhandler-ikke-forsikringspriser-44655",
  },
  {
    label: "YouGov for Gjensidige, 1.031 danskere (december 2024)",
    href: "https://via.ritzau.dk/pressemeddelelse/14215826/hver-anden-dansker-tjekker-deres-forsikringer-for-sjaeldent?lang=da",
  },
] as const;

export function ChallengesSection() {
  return (
    <section aria-labelledby="udfordringer">
      <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:py-24">
        <SectionHeading
          id="udfordringer"
          // Owner (2026-12-03) wanted an "X ud af 10" headline. No source
          // says how many Danes pay too much, so this uses the newest
          // documented share (YouGov for Gjensidige, December 2024, in SOURCES).
          title="Hver anden dansker tjekker sine forsikringer for sjældent"
          intro="Det er nemt at blive hængende i den samme forsikring."
        />
        {/* Rows, not three equal cards (taste-skill): the problem on the
            left, what we do about it on the right. One column on phones. */}
        <ul className="mt-10 border-b">
          {CHALLENGES.map(({ icon: Icon, problem, fact, help }) => (
            <li
              key={problem}
              className="grid gap-4 border-t py-6 sm:grid-cols-[auto_1fr] md:grid-cols-[auto_3fr_2fr] md:items-center md:gap-8 md:py-8"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-brand">
                <Icon aria-hidden className="size-6" />
              </span>
              <div>
                <h3 className="text-xl font-semibold">{problem}</h3>
                <p className="mt-1 text-muted-foreground">{fact}</p>
              </div>
              <p className="flex gap-2 font-medium text-brand sm:col-start-2 md:col-start-auto">
                <ArrowRightIcon aria-hidden className="mt-0.5 size-5 shrink-0" />
                <span>{help}</span>
              </p>
            </li>
          ))}
        </ul>
        <details className="mt-6 text-sm text-muted-foreground">
          <summary className="inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4">
            Kilder
          </summary>
          <ul className="mt-2 space-y-1">
            {SOURCES.map((source) => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
