"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";

import { ChoiceTile } from "@/components/marketing/choice-tile";
import { QuoteCta } from "@/components/marketing/quote-cta";
import {
  checkInsurances,
  HOMES,
  HOUSEHOLD,
  NO_ANSWERS,
  REQUIRED_SECTION_ID,
  toggleVehicle,
  TRAVELS,
  VEHICLES,
  type CheckAnswers,
  type CheckItem,
} from "@/config/insurance-check";
import { quoteFormHref } from "@/lib/form/url-params";

function toggled<T>(items: readonly T[], item: T): T[] {
  return items.includes(item) ? items.filter((other) => other !== item) : [...items, item];
}

/**
 * The checklist on /guide/forsikringstjek (config/insurance-check.ts). The
 * list follows the answers, and the button opens the form with the same
 * insurances chosen. Without JavaScript the questions, the button to the
 * form and the guide's own explanations below are all still there.
 */
export function InsuranceCheck() {
  const id = useId();
  const [answers, setAnswers] = useState<CheckAnswers>(NO_ANSWERS);
  const { required, relevant, types } = checkInsurances(answers);
  const answered = required.length + relevant.length > 0;

  return (
    <section aria-labelledby={`${id}-title`} className="mt-8 rounded-2xl border bg-card p-4 shadow-md sm:p-6">
      <h2 id={`${id}-title`} className="font-heading text-2xl font-semibold tracking-tight">
        Tag dit forsikringstjek
      </h2>
      <p className="mt-2 text-muted-foreground">
        Sæt kryds ved det, der passer på dig. Dine svar bliver i din browser og bliver ikke gemt.
      </p>

      <form className="mt-6 space-y-6" onSubmit={(event) => event.preventDefault()}>
        <Question legend="Hvordan bor du?">
          {HOMES.map(({ id: home, label }) => (
            <ChoiceTile
              key={home}
              type="radio"
              name={`${id}-home`}
              label={label}
              checked={answers.home === home}
              onChange={() => setAnswers({ ...answers, home })}
            />
          ))}
        </Question>
        <Question legend="Hvilke køretøjer har du?" hint="Vælg gerne flere">
          {VEHICLES.map(({ id: vehicle, label }) => (
            <ChoiceTile
              key={vehicle}
              type="checkbox"
              label={label}
              checked={answers.vehicles.includes(vehicle)}
              onChange={() => setAnswers({ ...answers, vehicles: toggleVehicle(answers.vehicles, vehicle) })}
            />
          ))}
        </Question>
        <Question legend="Hvem bor du sammen med?" hint="Vælg gerne flere">
          {HOUSEHOLD.map(({ id: member, label }) => (
            <ChoiceTile
              key={member}
              type="checkbox"
              label={label}
              checked={answers.household.includes(member)}
              onChange={() => setAnswers({ ...answers, household: toggled(answers.household, member) })}
            />
          ))}
        </Question>
        {answers.household.includes("pets") && (
          <Question legend="Har du hund?">
            {[true, false].map((dog) => (
              <ChoiceTile
                key={String(dog)}
                type="radio"
                name={`${id}-dog`}
                label={dog ? "Ja" : "Nej"}
                checked={answers.dog === dog}
                onChange={() => setAnswers({ ...answers, dog })}
              />
            ))}
          </Question>
        )}
        <Question legend="Rejser du?" hint="Vælg gerne flere">
          {TRAVELS.map(({ id: travel, label }) => (
            <ChoiceTile
              key={travel}
              type="checkbox"
              label={label}
              checked={answers.travels.includes(travel)}
              onChange={() => setAnswers({ ...answers, travels: toggled(answers.travels, travel) })}
            />
          ))}
        </Question>
      </form>

      <div className="mt-8 rounded-2xl bg-secondary p-4 sm:p-6">
        <p aria-live="polite" className="font-heading text-xl font-semibold">
          {answered
            ? `Din liste: ${required.length} lovpligtig${required.length === 1 ? "" : "e"} og ${relevant.length} typisk relevant${relevant.length === 1 ? "" : "e"}`
            : "Din liste kommer her, når du har svaret"}
        </p>
        <noscript>
          <p className="mt-2">
            Listen kræver JavaScript. Du kan i stedet læse om hver forsikring længere nede på siden.
          </p>
        </noscript>
        {answered && (
          <>
            <ResultList
              title="Lovpligtige forsikringer"
              items={required}
              empty="Dine svar peger ikke på en lovpligtig forsikring."
            />
            <p className="mt-3 text-sm text-muted-foreground">
              Har du hest, speedbåd eller vandscooter, gælder der også et krav.{" "}
              <a href={`#${REQUIRED_SECTION_ID}`} className="text-brand underline underline-offset-4">
                Se alle lovkravene
              </a>
            </p>
            <ResultList title="Typisk relevante forsikringer" items={relevant} />
          </>
        )}
        <QuoteCta href={quoteFormHref(types)} className="mt-6" />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Tjekket er generel information og ikke rådgivning. Dækning og vilkår varierer mellem selskaber.
      </p>
    </section>
  );
}

function Question({ legend, hint, children }: { legend: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="font-semibold">
        {legend}
        {hint && <span className="font-normal text-muted-foreground"> {hint}</span>}
      </legend>
      <div className="mt-3 grid gap-2 min-[400px]:grid-cols-2 sm:gap-3">{children}</div>
    </fieldset>
  );
}

function ResultList({ title, items, empty }: { title: string; items: readonly CheckItem[]; empty?: string }) {
  return (
    <>
      <h3 className="mt-6 text-lg font-semibold">{title}</h3>
      {items.length === 0 && <p className="mt-2 text-muted-foreground">{empty ?? "Ingen ud fra dine svar."}</p>}
      <ul className="mt-3 space-y-3">
        {items.map((item) => (
          <li key={item.title} className="rounded-xl border bg-card p-4">
            <p className="font-semibold">{item.title}</p>
            <p className="mt-1 text-muted-foreground">{item.text}</p>
            <Link
              href={item.path}
              className="mt-2 inline-flex items-center gap-1 font-medium text-brand underline underline-offset-4"
            >
              {item.linkLabel}
              <ArrowRightIcon aria-hidden className="size-4" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
