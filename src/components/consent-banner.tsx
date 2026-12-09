"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { STATISTICS_ENABLED, type TrackingConsent } from "@/lib/tracking/consent";
import { useConsent } from "@/lib/tracking/consent-context";

const BUTTON = "h-11";

/**
 * Cookie consent. Shown until the user chooses, and again from
 * "Cookieindstillinger" in the footer. "Accepter" and "Afvis" are equally
 * prominent, as the Danish DPA requires. Nothing is sent to Meta or
 * Microsoft, and their scripts are not even loaded, before the user says
 * yes to that category.
 *
 * While Microsoft Clarity is off (no NEXT_PUBLIC_CLARITY_PROJECT_ID) the
 * banner only asks about marketing, exactly as before. With Clarity on it
 * also asks about statistics, and "Vælg selv" lets the user pick each
 * category.
 *
 * The texts are approved by the lawyer (2026-12-09). Changing them needs
 * a new review.
 */
export function ConsentBanner() {
  const { ready, consent, setConsent, settingsOpen } = useConsent();
  const [choosing, setChoosing] = useState(false);
  if (!ready || (consent && !settingsOpen)) {
    return null;
  }

  const all = (value: boolean) => {
    setChoosing(false);
    setConsent({ marketing: value, statistics: STATISTICS_ENABLED && value });
  };

  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-0 bottom-0 z-50 max-h-[85svh] overflow-y-auto border-t bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg"
    >
      {STATISTICS_ENABLED && choosing ? (
        <ChooseCategories
          initial={consent}
          onSave={(choice) => {
            setChoosing(false);
            setConsent(choice);
          }}
        />
      ) : (
        <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <p className="text-sm leading-relaxed">
            {STATISTICS_ENABLED ? (
              <>
                Vi vil gerne bruge cookies til at se, hvordan siden bliver brugt
                (statistik med Microsoft Clarity), og til at måle og forbedre
                vores annoncer på Facebook og Instagram (Meta). Det kræver dit
                samtykke. Cookies, som siden skal bruge for at virke, bruges
                altid.{" "}
              </>
            ) : (
              <>
                Vi vil gerne bruge cookies til at måle og forbedre vores annoncer på
                Facebook og Instagram (Meta). Det kræver dit samtykke. Cookies, som
                siden skal bruge for at virke, bruges altid.{" "}
              </>
            )}
            <Link href="/cookiepolitik" className="underline underline-offset-4">
              Læs mere
            </Link>
          </p>
          <div className={`grid shrink-0 gap-3 ${STATISTICS_ENABLED ? "grid-cols-3" : "grid-cols-2"}`}>
            <Button variant="outline" className={BUTTON} onClick={() => all(false)}>
              Afvis
            </Button>
            {STATISTICS_ENABLED ? (
              <Button variant="outline" className={BUTTON} onClick={() => setChoosing(true)}>
                Vælg selv
              </Button>
            ) : null}
            <Button variant="outline" className={BUTTON} onClick={() => all(true)}>
              Accepter
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

/** One checkbox per optional category, unticked unless chosen before. */
function ChooseCategories({
  initial,
  onSave,
}: {
  initial: TrackingConsent | undefined;
  onSave: (consent: TrackingConsent) => void;
}) {
  const [statistics, setStatistics] = useState(initial?.statistics ?? false);
  const [marketing, setMarketing] = useState(initial?.marketing ?? false);

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <p className="text-sm font-semibold">Vælg, hvilke cookies vi må bruge</p>
      <ul className="space-y-1">
        <CategoryRow
          title="Statistik"
          text="Microsoft Clarity viser os, hvordan siden bliver brugt, så vi kan gøre den bedre. Det du skriver i formularen, bliver skjult."
          checked={statistics}
          onChange={setStatistics}
        />
        <CategoryRow
          title="Marketing"
          text="Måler og forbedrer vores annoncer på Facebook og Instagram (Meta)."
          checked={marketing}
          onChange={setMarketing}
        />
      </ul>
      <p className="text-sm text-muted-foreground">
        Cookies, som siden skal bruge for at virke, bruges altid.{" "}
        <Link href="/cookiepolitik" className="underline underline-offset-4">
          Læs mere
        </Link>
      </p>
      <Button className="h-11 w-full sm:w-auto" onClick={() => onSave({ marketing, statistics })}>
        Gem valg
      </Button>
    </div>
  );
}

function CategoryRow({
  title,
  text,
  checked,
  onChange,
}: {
  title: string;
  text: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <li>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg py-2">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(value) => onChange(value === true)}
          className="mt-0.5 size-5"
        />
        <span className="text-sm leading-snug">
          <span className="block font-medium">{title}</span>
          <span className="block text-muted-foreground">{text}</span>
        </span>
      </label>
    </li>
  );
}

/** Footer link that reopens the banner. */
export function ConsentSettingsButton() {
  const { openSettings } = useConsent();
  return (
    <button
      type="button"
      onClick={openSettings}
      className="flex min-h-11 items-center underline-offset-4 hover:underline"
    >
      Cookieindstillinger
    </button>
  );
}
