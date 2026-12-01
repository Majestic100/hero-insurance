import { ArrowRightIcon, PhoneOffIcon, TrendingUpIcon, UserCheckIcon } from "lucide-react";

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
    <section aria-labelledby="udfordringer" className="border-y bg-cream">
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:py-16">
        <h2 id="udfordringer" className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          Derfor betaler mange for meget for deres forsikringer
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground lg:max-w-none">Det er nemt at blive hængende i den samme forsikring.</p>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {CHALLENGES.map(({ icon: Icon, problem, fact, help }) => (
            <li key={problem} className="flex flex-col rounded-2xl border bg-card p-5">
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-brand">
                <Icon aria-hidden className="size-6" />
              </span>
              <h3 className="mt-3 text-lg font-semibold">{problem}</h3>
              <p className="mt-1 text-muted-foreground">{fact}</p>
              <p className="mt-3 flex gap-2 border-t pt-3 font-medium">
                <ArrowRightIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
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
