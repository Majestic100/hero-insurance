"use client";

import { ShieldCheckIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SITE } from "@/config/site";
import {
  CONSENT_MODAL,
  STATISTICS_ENABLED,
  type TrackingConsent,
} from "@/lib/tracking/consent";
import { useConsent } from "@/lib/tracking/consent-context";

const BUTTON = "w-full sm:w-auto";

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
 * The texts are approved by the lawyer (2026-12-09). The first layer was
 * shortened at the owner's request (2026-12-09): it still names the
 * purposes and the companies, and that it needs consent; the details are
 * on /cookiepolitik ("Læs mere") and in "Vælg selv". Changing the wording
 * needs a new review.
 */
/**
 * Pages for partners, not visitors: no banner unless opened from the
 * footer. Without a choice nothing is tracked there either.
 */
const NO_BANNER_PREFIXES = ["/partner/"];

export function ConsentBanner() {
  const { ready, consent, setConsent, settingsOpen } = useConsent();
  const [choosing, setChoosing] = useState(false);
  const pathname = usePathname();
  const partnerPage = NO_BANNER_PREFIXES.some((prefix) => `${pathname}/`.startsWith(prefix));
  if (!ready || (consent && !settingsOpen) || (partnerPage && !settingsOpen)) {
    return null;
  }

  const all = (value: boolean) => {
    setChoosing(false);
    setConsent({ marketing: value, statistics: STATISTICS_ENABLED && value });
  };

  if (CONSENT_MODAL) {
    return (
      <ConsentDialog
        consent={consent}
        choosing={choosing}
        onChoose={() => setChoosing(true)}
        onAll={all}
        onSave={(choice) => {
          setChoosing(false);
          setConsent(choice);
        }}
      />
    );
  }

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
                Med dit samtykke bruger vi cookies til statistik (Microsoft
                Clarity) og til at måle vores annoncer på Facebook og Instagram
                (Meta).{" "}
              </>
            ) : (
              <>
                Med dit samtykke bruger vi cookies til at måle vores annoncer på
                Facebook og Instagram (Meta).{" "}
              </>
            )}
            <Link href="/cookiepolitik" className="underline underline-offset-4">
              Læs mere
            </Link>
          </p>
          <div className={`grid shrink-0 gap-3 ${STATISTICS_ENABLED ? "grid-cols-3" : "grid-cols-2"}`}>
            <Button variant="outline" size="lg" className={BUTTON} onClick={() => all(false)}>
              Afvis
            </Button>
            {STATISTICS_ENABLED ? (
              <Button variant="outline" size="lg" className={BUTTON} onClick={() => setChoosing(true)}>
                Vælg selv
              </Button>
            ) : null}
            <Button variant="outline" size="lg" className={BUTTON} onClick={() => all(true)}>
              Accepter
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * The consent dialog in the middle of the screen (CONSENT_MODAL). It cannot
 * be closed without a choice; the page behind it is dimmed. Wording in the
 * style of totteland.dk (owner, 2026-12-09, seen by the lawyer). The
 * companies (Meta, Microsoft) are named under "Tilpas cookies" and on
 * /cookiepolitik, not in this first layer (owner's choice).
 */
function ConsentDialog({
  consent,
  choosing,
  onChoose,
  onAll,
  onSave,
}: {
  consent: TrackingConsent | undefined;
  choosing: boolean;
  onChoose: () => void;
  onAll: (value: boolean) => void;
  onSave: (consent: TrackingConsent) => void;
}) {
  return (
    <Dialog open modal>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        // Focus the dialog itself, not its first button: a focus ring on
        // "Tilpas cookies" made it look like the main choice.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement | null)?.focus();
        }}
        className="max-h-[90svh] gap-6 overflow-y-auto rounded-2xl p-6 sm:max-w-2xl sm:p-8"
      >
        <DialogHeader className="text-left sm:text-left">
          <DialogTitle className="flex items-center gap-3 font-heading text-xl font-semibold">
            <ShieldCheckIcon aria-hidden className="size-6 shrink-0" />
            Vi respekterer dit privatliv
          </DialogTitle>
        </DialogHeader>
        {choosing ? (
          <ChooseCategories initial={consent} onSave={onSave} />
        ) : (
          <>
            <DialogDescription className="text-sm leading-relaxed text-foreground">
              {SITE.name} bruger cookies og andre teknologier til at holde siden
              pålidelig og sikker
              {STATISTICS_ENABLED ? ", til at se, hvordan den bliver brugt," : ""} og
              til at måle og forbedre vores annoncer. For at gøre det indsamler vi
              oplysninger om besøgende, deres adfærd og deres enheder. Hvis du
              vælger &quot;Accepter&quot;, accepterer du dette og accepterer, at vi
              må dele disse oplysninger med tredjeparter, såsom vores
              marketingpartnere. Hvis du
              vælger &quot;Kun nødvendige&quot;, bruger vi kun de cookies, siden
              skal bruge for at virke.
              {STATISTICS_ENABLED
                ? " Vælg \"Tilpas cookies\" for flere detaljer og for at vælge selv."
                : ""}{" "}
              Du kan til enhver tid ændre dit valg. For mere information kan du
              læse vores{" "}
              <Link href="/cookiepolitik" className="text-brand underline underline-offset-4 hover:text-cta-hover">
                cookiepolitik
              </Link>
              .
            </DialogDescription>
            <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:justify-end">
              {STATISTICS_ENABLED ? (
                <Button
                  variant="ghost"
                  className="order-last col-span-2 font-semibold sm:order-none sm:mr-auto"
                  onClick={onChoose}
                >
                  Tilpas cookies
                </Button>
              ) : null}
              <Button variant="outline" size="lg" className="font-semibold" onClick={() => onAll(false)}>
                Kun nødvendige
              </Button>
              <Button variant="cta" size="lg" onClick={() => onAll(true)}>
                Accepter
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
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
      <Button size="lg" className="w-full sm:w-auto" onClick={() => onSave({ marketing, statistics })}>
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
