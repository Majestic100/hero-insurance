"use client";

import { useId, useState } from "react";

import { ChoiceTile } from "@/components/marketing/choice-tile";
import {
  cancelAtDueDate,
  cancelWithShortNotice,
  isDayOfYear,
  localToday,
  type CalendarDate,
} from "@/lib/guides/cancellation-date";
import { danishDate, MONTHS } from "@/lib/text/danish-date";

type Notice = "due-date" | "short";

const NOTICES: readonly { id: Notice; label: string }[] = [
  { id: "due-date", label: "Til hovedforfald" },
  { id: "short", label: "Med kort varsel (30 dage til udgangen af en måned)" },
];

const SELECT =
  "mt-2 block h-12 w-full rounded-xl border border-border-control bg-card px-3 text-base hover:border-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none";

/**
 * "Beregn din seneste opsigelsesdato" on /guide/hvornaar-skifte-forsikring.
 * The rules are in lib/guides/cancellation-date.ts. No fees in kroner: they
 * differ between insurers.
 */
export function CancellationCalculator() {
  const id = useId();
  const [notice, setNotice] = useState<Notice>("due-date");
  const [day, setDay] = useState(0);
  const [month, setMonth] = useState(0);
  const [overOneYear, setOverOneYear] = useState<boolean>();
  // Read when the visitor answers, so the page itself can be prerendered.
  const [today, setToday] = useState<CalendarDate>();

  function answer(update: () => void) {
    update();
    setToday(localToday());
  }

  const dateChosen = day > 0 && month > 0;
  const invalidDate = notice === "due-date" && dateChosen && !isDayOfYear(day, month);
  const result =
    !today || invalidDate
      ? undefined
      : notice === "short"
        ? cancelWithShortNotice(today)
        : dateChosen
          ? cancelAtDueDate({ day, month }, today)
          : undefined;

  return (
    <div className="mt-8 rounded-2xl border bg-card p-4 shadow-md sm:p-6">
      <h3 id={`${id}-title`} className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
        Beregn din seneste opsigelsesdato
      </h3>
      <p className="mt-2 text-muted-foreground">
        Hovedforfald er den dag, forsikringsåret udløber og fornys. Datoen står i din police.
      </p>

      <form
        aria-labelledby={`${id}-title`}
        className="mt-6 space-y-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <fieldset>
          <legend className="font-semibold">Hvordan vil du opsige?</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 sm:gap-3">
            {NOTICES.map(({ id: value, label }) => (
              <ChoiceTile
                key={value}
                type="radio"
                name={`${id}-notice`}
                label={label}
                checked={notice === value}
                onChange={() => answer(() => setNotice(value))}
              />
            ))}
          </div>
        </fieldset>

        {notice === "due-date" ? (
          <fieldset aria-describedby={invalidDate ? `${id}-error` : undefined}>
            <legend className="font-semibold">Hvornår er dit hovedforfald?</legend>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor={`${id}-day`} className="text-sm font-medium">
                  Dag
                </label>
                <select
                  id={`${id}-day`}
                  className={SELECT}
                  value={day}
                  aria-invalid={invalidDate}
                  onChange={(event) => answer(() => setDay(Number(event.target.value)))}
                >
                  <option value={0}>Vælg dag</option>
                  {Array.from({ length: 31 }, (_, index) => (
                    <option key={index} value={index + 1}>
                      {index + 1}.
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${id}-month`} className="text-sm font-medium">
                  Måned
                </label>
                <select
                  id={`${id}-month`}
                  className={SELECT}
                  value={month}
                  aria-invalid={invalidDate}
                  onChange={(event) => answer(() => setMonth(Number(event.target.value)))}
                >
                  <option value={0}>Vælg måned</option>
                  {MONTHS.map((name, index) => (
                    <option key={name} value={index + 1}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>
        ) : (
          <fieldset>
            <legend className="font-semibold">Har du haft forsikringen i over 1 år?</legend>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
              {[true, false].map((value) => (
                <ChoiceTile
                  key={String(value)}
                  type="radio"
                  name={`${id}-year`}
                  label={value ? "Ja" : "Nej"}
                  checked={overOneYear === value}
                  onChange={() => answer(() => setOverOneYear(value))}
                />
              ))}
            </div>
          </fieldset>
        )}
      </form>

      <div aria-live="polite" className="mt-6 min-h-52 rounded-2xl bg-secondary p-4 sm:min-h-44 sm:p-6">
        {invalidDate ? (
          <p id={`${id}-error`} className="font-semibold">
            Den dato findes ikke. Tjek dag og måned.
          </p>
        ) : result ? (
          <>
            <p>Opsig senest</p>
            <p className="font-heading text-2xl font-semibold sm:text-3xl">{danishDate(result.latest)}</p>
            <p className="mt-2">
              Så stopper forsikringen <strong className="font-semibold">{danishDate(result.end)}</strong>.
            </p>
            <p className="mt-2 text-muted-foreground">
              {notice === "due-date" ? "Det er gratis at opsige til hovedforfald." : shortNoticeFee(overOneYear)}
            </p>
          </>
        ) : (
          <>
            <p className="font-semibold">Vælg dag og måned, så vises datoen her</p>
            <p className="mt-2 text-muted-foreground">
              Som regel er det senest en måned før hovedforfald. Med kort varsel er det 30 dage før
              den 1. i en måned.
            </p>
            <noscript>
              <p className="mt-2">Beregneren kræver JavaScript. Reglerne står i tabellen ovenfor.</p>
            </noscript>
          </>
        )}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Det præcise varsel og et eventuelt gebyr for kort opsigelse afhænger af dit selskabs
        betingelser og Forsikringsoplysningens regler. Tjek din police.
      </p>
    </div>
  );
}

function shortNoticeFee(overOneYear: boolean | undefined): string {
  const fee =
    overOneYear === false
      ? "Der er normalt et gebyr, og det er typisk højere det første år."
      : overOneYear
        ? "Der er normalt et gebyr for kort varsel."
        : "Der er normalt et gebyr, og det er typisk højere, hvis du har haft forsikringen under 1 år.";
  return `${fee} Kort varsel gælder ikke livsforsikring, ejerskifteforsikring og korttidsforsikring.`;
}
