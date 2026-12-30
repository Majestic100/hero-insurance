"use client";

import { CarIcon, ChevronLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Progress } from "@/components/ui/progress";
import { carMakeLogo } from "@/config/car-make-logos";
import type { LpFlowKey, LpPage } from "@/config/lp-pages";
import { withCity } from "@/lib/lp/city";
import { buildScreens, currentIndex, lpSelectedTypes, lpState, type LpScreen } from "@/lib/lp/screens";
import { countLpChoices, countLpCompleted, countLpFlow, countLpLead, trackLpBundle, trackLpStart, trackLpStep } from "@/lib/tracking/lp";
import { LpContact } from "./lp-contact";
import { LpHome } from "./lp-home";
import { LpQuestion } from "./lp-question";
import { LpPriceResult, LpPriceStart } from "./lp-price";
import { LpAddressStart, LpChooseStart, LpPlateStart, LpTrustPoints } from "./lp-start";
import { ChoiceButtons, ScreenHeading } from "./parts";
import { sendLpLead } from "./send-lp-lead";
import { goToScreen, useCity, useLpForm, useRequestedScreen, type LpForm } from "./use-lp-form";

const MATCHING_MS = 1500;

/** An advertorial around the start field, which is then shown twice. */
export type LpArticle = {
  label: string;
  beforeStart: ReactNode;
  afterStart: ReactNode;
  middleTitle: string;
  endTitle: string;
};

/**
 * An ad landing page: the start field, then one question per screen on the
 * same page (owner, 2026-12-30). Which screens there are is worked out from
 * the answers in src/lib/lp/screens.ts.
 */
export function LpFlow({ page, article }: { page: LpPage; article?: LpArticle }) {
  const router = useRouter();
  const title = withCity(page.title, useCity());
  const lp = useLpForm(page);
  const { form, values } = lp;
  const requested = useRequestedScreen();
  const screens = buildScreens(page, values);
  const index = currentIndex(screens, requested);
  const screen = screens[index];

  const [matching, setMatching] = useState(false);
  const matched = useRef(false);
  const submissionId = useRef<string>(undefined);

  // On every new screen: scroll up, and move focus to the heading so screen
  // readers announce it.
  const top = useRef<HTMLDivElement>(null);
  const shown = useRef("start");
  const shownId = matching ? "matching" : screen.id;
  useEffect(() => {
    if (shown.current === shownId) return;
    shown.current = shownId;
    window.scrollTo({ top: 0 });
    top.current?.querySelector<HTMLElement>("[data-screen-heading]")?.focus({ preventScroll: true });
  }, [shownId]);

  useEffect(() => {
    trackLpStep(page, screen.id);
  }, [page, screen.id]);

  useEffect(() => {
    if (!matching) return;
    router.prefetch("/tilbud/tak");
    const timer = setTimeout(() => {
      setMatching(false);
      goToScreen("kontakt");
    }, MATCHING_MS);
    return () => clearTimeout(timer);
  }, [matching, router]);

  /** On to the screen after this one, with the answers as they are now. */
  function advance() {
    const now = buildScreens(page, form.getValues());
    const here = now.findIndex((item) => item.id === screen.id);
    // The answer can take this very screen away (the plate is used after all,
    // so the make is not asked for): then on to the first open question.
    const next = here === -1 ? now.find((item) => !item.done()) : now[here + 1];
    if (!next) return;
    countLpCompleted(page, screen.id);
    if (next.kind === "contact" && !matched.current) {
      matched.current = true;
      setMatching(true);
      return;
    }
    goToScreen(next.id);
  }

  async function submit(): Promise<string | undefined> {
    // One id per lead, reused on retries, so a double click never makes two.
    submissionId.current ??= crypto.randomUUID();
    const error = await sendLpLead(page, form.getValues(), submissionId.current);
    if (error) return error;
    countLpCompleted(page, "kontakt");
    countLpLead(page);
    submissionId.current = undefined;
    matched.current = false;
    lp.finish();
    router.push("/tilbud/tak");
    return undefined;
  }

  function countChoices() {
    countLpChoices(page, lpSelectedTypes(page, lpState(form.getValues())));
  }

  /** Back to the plate, to correct it or go on without. */
  function toPlate() {
    lp.patchCar({ rejected: true });
    const plate = buildScreens(page, form.getValues()).find((item) => item.kind === "plate");
    goToScreen(plate?.id ?? "start");
  }

  function start() {
    trackLpStart(page);
    advance();
  }

  if (index === 0) {
    const startField = (heading?: string) => (
      <div className="mt-4 rounded-2xl border bg-card p-4 shadow-md sm:mt-6 sm:p-6">
        {heading && (
          <h2 className="mb-4 font-heading text-xl font-semibold tracking-tight text-balance sm:text-2xl">
            {heading}
          </h2>
        )}
        {screen.kind === "choose" && (
          <LpChooseStart
            lp={lp}
            choices={page.choices ?? []}
            buttonLabel={page.startButton}
            onDone={() => {
              countChoices();
              start();
            }}
          />
        )}
        {screen.kind === "pick" && (
          <>
            <p className="mb-3 font-heading text-lg font-semibold">Hvilken forsikring er steget?</p>
            <ChoiceButtons
              label="Hvilken forsikring er steget?"
              columns
              options={(page.entries ?? []).map(({ flow, label }) => ({ value: flow, label }))}
              value={lpState(values).flow}
              onChoose={(flow) => {
                lp.setFlow(flow as LpFlowKey);
                countLpFlow(page, flow);
                start();
              }}
            />
          </>
        )}
        {screen.kind === "price" && <LpPriceStart lp={lp} page={page} onDone={start} />}
        {screen.kind === "plate" && (
          <LpPlateStart lp={lp} buttonLabel={page.startButton} onDone={start} />
        )}
        {screen.kind === "address" && (
          <LpAddressStart lp={lp} type={screen.type} buttonLabel={page.startButton} onDone={start} />
        )}
      </div>
    );
    return (
      <div ref={top} data-clarity-mask="true" className="pt-5 sm:pt-12">
        {article && <p className="mb-3 text-sm text-muted-foreground">{article.label}</p>}
        <h1
          tabIndex={-1}
          data-screen-heading
          className="font-heading text-3xl font-semibold tracking-tight text-balance outline-none sm:text-4xl"
        >
          {title}
        </h1>
        <p className="mt-2 text-base text-muted-foreground sm:text-lg">{page.subtitle}</p>
        {article ? (
          <>
            {article.beforeStart}
            <div className="mt-8">{startField(article.middleTitle)}</div>
            {article.afterStart}
            <div className="mt-8">{startField(article.endTitle)}</div>
          </>
        ) : (
          startField()
        )}
        <LpTrustPoints />
      </div>
    );
  }

  return (
    // data-clarity-mask: Clarity never records what is typed or chosen here.
    <div ref={top} data-clarity-mask="true" className="flex-1 pt-4 sm:pt-8">
      <p className="sr-only">{title}</p>
      <div className="flex min-h-11 items-center justify-between gap-4">
        {!matching && (
          <button
            type="button"
            onClick={() => goToScreen(screens[index - 1].id)}
            className="-ml-1 inline-flex min-h-11 items-center gap-1 rounded-md pr-3 font-medium text-brand hover:text-cta-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <ChevronLeftIcon aria-hidden className="size-5" />
            Tilbage
          </button>
        )}
        <p className="ml-auto text-sm text-muted-foreground">{screen.progress} % færdig</p>
      </div>
      <Progress value={screen.progress} aria-label="Hvor langt du er" className="mt-1" />
      <div className="pt-6 pb-4 sm:pt-10">
        {matching ? (
          <Matching />
        ) : (
          <Screen
            key={screen.id}
            screen={screen}
            lp={lp}
            onDone={advance}
            onChosen={countChoices}
            toPlate={toPlate}
            onBundle={(yes) => trackLpBundle(page, screen.id, yes)}
            onSubmit={submit}
          />
        )}
      </div>
    </div>
  );
}

function Screen({
  screen,
  lp,
  onDone,
  onChosen,
  toPlate,
  onBundle,
  onSubmit,
}: {
  screen: LpScreen;
  lp: LpForm;
  onDone: () => void;
  onChosen: () => void;
  toPlate: () => void;
  onBundle: (yes: boolean) => void;
  onSubmit: () => Promise<string | undefined>;
}) {
  const { car, bundle } = lpState(lp.values);
  const [busy, setBusy] = useState(false);

  switch (screen.kind) {
    case "pick":
    case "price":
      // Always the first screen, shown by LpFlow.
      return null;
    case "result":
      return <LpPriceResult lp={lp} onDone={onDone} />;
    case "choose":
      return (
        <>
          <ScreenHeading>Hvad vil du have tilbud på?</ScreenHeading>
          <div className="mt-6">
            <LpChooseStart
              lp={lp}
              choices={lp.flow?.choices ?? []}
              buttonLabel="Fortsæt"
              hideLegend
              onDone={() => {
                onChosen();
                onDone();
              }}
            />
          </div>
        </>
      );
    case "plate":
      return (
        <>
          <ScreenHeading type={screen.type}>Hvilken bil skal forsikres?</ScreenHeading>
          <div className="mt-6">
            <LpPlateStart lp={lp} buttonLabel="Find min bil" onDone={onDone} />
          </div>
        </>
      );
    case "vehicle":
      return (
        <>
          <ScreenHeading type={screen.type}>Er det din bil?</ScreenHeading>
          <div className="mt-6 flex items-center gap-4 rounded-2xl border bg-accent p-4 sm:gap-6 sm:p-6">
            <CarMakeLogo vehicle={car?.vehicle} />
            <div className="min-w-0">
              <p className="font-heading text-xl font-semibold text-balance sm:text-2xl">{car?.vehicle}</p>
              <p className="mt-1 text-muted-foreground">Nummerplade {car?.plate}. Data fra Motorregistret.</p>
            </div>
          </div>
          <ChoiceButtons
            label="Er det din bil?"
            className="mt-4"
            columns
            options={YES_NO}
            value={car?.confirmed ? "yes" : undefined}
            onChoose={(answer) => {
              if (answer === "yes") {
                lp.patchCar({ ...car, status: "found", confirmed: true });
                onDone();
              } else {
                toPlate();
              }
            }}
          />
        </>
      );
    case "address":
      return (
        <>
          <ScreenHeading type={screen.type}>
            {screen.type === "holiday_home" ? "Hvilket fritidshus skal forsikres?" : "Hvilken bolig skal forsikres?"}
          </ScreenHeading>
          <div className="mt-6">
            <LpAddressStart lp={lp} type={screen.type} buttonLabel={screen.type === "holiday_home" ? "Find fritidshuset" : "Find boligen"} onDone={onDone} />
          </div>
        </>
      );
    case "home":
      return <LpHome lp={lp} type={screen.type} fields={screen.fields} onDone={onDone} />;
    case "question":
      return <LpQuestion lp={lp} step={screen.step} field={screen.field} onDone={onDone} toPlate={toPlate} />;
    case "bundle":
      return (
        <>
          <ScreenHeading>{screen.question}</ScreenHeading>
          <ChoiceButtons
            label={screen.question}
            className="mt-6"
            columns
            busy={busy}
            options={YES_NO}
            value={bundle?.[screen.type]}
            onChoose={async (choice) => {
              setBusy(true);
              onBundle(choice === "yes");
              await lp.answerBundle(screen.type, choice === "yes");
              onDone();
            }}
          />
        </>
      );
    case "contact":
      return <LpContact lp={lp} onSubmit={onSubmit} />;
  }
}

/** The make's logo in the text colour, or the car icon. The name is next to it. */
function CarMakeLogo({ vehicle }: { vehicle?: string }) {
  const logo = carMakeLogo(vehicle);
  const mask = logo && `url(${logo}) center / contain no-repeat`;
  return (
    <span
      aria-hidden
      className="flex size-16 shrink-0 items-center justify-center rounded-xl border bg-card sm:size-20"
    >
      {mask ? (
        <span
          data-car-logo={logo}
          className="size-10 bg-foreground sm:size-12"
          style={{ mask, WebkitMask: mask }}
        />
      ) : (
        <CarIcon className="size-8 text-muted-foreground" />
      )}
    </span>
  );
}

const YES_NO = [
  { value: "yes", label: "Ja" },
  { value: "no", label: "Nej" },
];

/** A short pause before the contact step. Says nothing about how many partners. */
function Matching() {
  return (
    <div role="status" className="py-12 text-center">
      <p tabIndex={-1} data-screen-heading className="font-heading text-2xl font-semibold outline-none">
        Gør din forespørgsel klar...
      </p>
      <div aria-hidden className="mx-auto mt-6 h-2 max-w-xs overflow-hidden rounded-full bg-brand/15">
        <div className="h-full origin-left rounded-full bg-brand motion-safe:animate-[lp-fill_1.5s_ease-in-out_both]" />
      </div>
    </div>
  );
}
