"use client";

import { ShieldCheckIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useId, useLayoutEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SITE } from "@/config/site";
import {
  CONSENT_MODAL,
  GOOGLE_ADS_ENABLED, STATISTICS_ENABLED,
  type TrackingConsent,
} from "@/lib/tracking/consent";
import { isLpPath } from "@/lib/lp/path";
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
  const all = (value: boolean) => {
    setChoosing(false);
    setConsent({ marketing: value, statistics: STATISTICS_ENABLED && value });
  };

  // A button pressed before React was ready (components/consent-boot.tsx).
  // Before paint, so the dialog does not come back for a moment.
  useLayoutEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    const action = root.dataset.consentAction as ConsentAction | undefined;
    if (!action) return;
    delete root.dataset.consentAction;
    // "choose" was read by ConsentDialog when it opened.
    if (action !== "choose") {
      setConsent({
        marketing: action === "accept",
        statistics: STATISTICS_ENABLED && action === "accept",
      });
    }
  }, [ready, setConsent]);

  const partnerPage = NO_BANNER_PREFIXES.some((prefix) => `${pathname}/`.startsWith(prefix));
  if ((consent && !settingsOpen) || (partnerPage && !settingsOpen)) {
    return null;
  }

  // The ad landing pages (owner, 2026-12-30): a low bar at the bottom, so the
  // start field is never covered.
  const onLp = isLpPath(pathname);
  if (CONSENT_MODAL && !onLp) {
    if (!ready) return <EarlyConsentDialog />;
    return (
      <ConsentDialog
        consent={consent}
        onAll={all}
        onSave={setConsent}
      />
    );
  }

  if (!ready) return null;
  return (
    <section
      aria-label="Cookies"
      className={`fixed inset-x-0 bottom-0 z-50 max-h-[85svh] overflow-y-auto border-t bg-background px-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg ${onLp ? "pt-3 sm:pt-4" : "pt-4"}`}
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
          <p className={onLp ? "text-sm sm:text-base" : "text-base"}>
            {STATISTICS_ENABLED ? (
              <>
                Med dit samtykke bruger vi cookies til statistik (Microsoft
                Clarity) og til at måle vores annoncer på {AD_PLATFORMS}.{" "}
              </>
            ) : (
              <>
                Med dit samtykke bruger vi cookies til at måle vores annoncer på{" "}
                {AD_PLATFORMS}.{" "}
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

/** Who measures our ads with marketing consent. */
const AD_PLATFORMS = GOOGLE_ADS_ENABLED
  ? "Facebook og Instagram (Meta) og Google"
  : "Facebook og Instagram (Meta)";

type ConsentAction = "accept" | "reject" | "choose";

const OVERLAY = "fixed inset-0 z-50 bg-foreground/50";
const PANEL =
  "fixed top-[50%] left-[50%] z-50 grid max-h-[90svh] w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-6 overflow-y-auto rounded-2xl border bg-background p-6 shadow-lg outline-none sm:max-w-2xl sm:p-8";

/**
 * The first layer as it stands in the page's HTML, before React is ready.
 * It looks exactly like ConsentDialog, which takes its place without a
 * visible change. Its buttons are handled by components/consent-boot.tsx.
 * `data-nosnippet`: Google must not quote it under our search results.
 */
function EarlyConsentDialog() {
  const titleId = useId();
  return (
    <div data-consent-early="" data-nosnippet="" className="in-data-[consent=chosen]:hidden">
      <div className={OVERLAY} />
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className={PANEL}>
        <DialogHeading Title="h2" id={titleId} />
        <FirstLayer Description="p" />
      </div>
    </div>
  );
}

/**
 * The consent dialog in the middle of the screen (CONSENT_MODAL). It cannot
 * be closed without a choice; the page behind it is dimmed. Wording in the
 * style of totteland.dk (owner, 2026-12-09, seen by the lawyer). The
 * companies (Meta, Microsoft) are named under "Tilpas cookies" and on
 * /cookiepolitik, not in this first layer (owner's choice).
 *
 * No entrance animation: it takes over from EarlyConsentDialog.
 */
function ConsentDialog({
  consent,
  onAll,
  onSave,
}: {
  consent: TrackingConsent | undefined;
  onAll: (value: boolean) => void;
  onSave: (consent: TrackingConsent) => void;
}) {
  // Only ever rendered in the browser. "Tilpas cookies" may already have
  // been pressed (components/consent-boot.tsx).
  const [choosing, setChoosing] = useState(
    () => document.documentElement.dataset.consentAction === "choose",
  );
  return (
    <DialogPrimitive.Root open modal>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={OVERLAY} />
        <DialogPrimitive.Content
          onEscapeKeyDown={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          // Focus the dialog itself, not its first button: a focus ring on
          // "Tilpas cookies" made it look like the main choice.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement | null)?.focus();
          }}
          className={PANEL}
        >
          <DialogHeading Title={DialogPrimitive.Title} />
          {choosing ? (
            <ChooseCategories initial={consent} onSave={onSave} />
          ) : (
            <FirstLayer
              Description={DialogPrimitive.Description}
              onAction={(action) => (action === "choose" ? setChoosing(true) : onAll(action === "accept"))}
            />
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function DialogHeading({ Title, id }: { Title: "h2" | typeof DialogPrimitive.Title; id?: string }) {
  return (
    // Without an id of our own, Radix sets the one its dialog is named by.
    <Title {...(id ? { id } : {})} className="flex items-center gap-3 text-left font-heading text-xl font-semibold">
      <ShieldCheckIcon aria-hidden className="size-6 shrink-0" />
      Vi respekterer dit privatliv
    </Title>
  );
}

function FirstLayer({
  Description,
  onAction,
}: {
  Description: "p" | typeof DialogPrimitive.Description;
  onAction?: (action: ConsentAction) => void;
}) {
  const button = (action: ConsentAction) => ({
    "data-consent-action": action,
    onClick: () => onAction?.(action),
  });
  return (
    <>
      <Description className="text-base text-foreground">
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
      </Description>
      <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:justify-end">
        {STATISTICS_ENABLED ? (
          <Button
            variant="ghost"
            className="order-last col-span-2 font-semibold sm:order-none sm:mr-auto"
            {...button("choose")}
          >
            Tilpas cookies
          </Button>
        ) : null}
        <Button variant="outline" size="lg" className="font-semibold" {...button("reject")}>
          Kun nødvendige
        </Button>
        <Button variant="cta" size="lg" {...button("accept")}>
          Accepter
        </Button>
      </div>
    </>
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
          text={`Måler og forbedrer vores annoncer på ${AD_PLATFORMS}.`}
          checked={marketing}
          onChange={setMarketing}
        />
      </ul>
      <p className="text-base text-muted-foreground">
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
        <span className="text-base">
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
