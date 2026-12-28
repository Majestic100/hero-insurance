import { ArrowRightIcon, CheckIcon, MailIcon, PhoneIcon } from "lucide-react";
import type { ReactNode } from "react";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { LinkedText } from "@/components/marketing/linked-text";
import { SectionHeading } from "@/components/marketing/section-heading";
import { carFields } from "@/config/forms/steps/car";
import { cn } from "@/lib/utils";

/**
 * The three steps, each a numbered card with a small drawing of that step
 * in the real form (owner, 2026-12-15: show exactly what happens). The
 * drawings are built from the same tokens as the form, not screenshots, so
 * they stay sharp and match the site. Step 3 shows no prices or ranking:
 * we never present quotes (CLAUDE.md rule 7).
 */
// Written as the visitor's own question, answered in plain, everyday
// words (owner, 2026-12-15). One short sentence pair per step, with the
// one fact that matters in bold, so it can be read at a glance.
const TITLE = "Hvordan får jeg egentlig et tilbud?";

/** The fact in a step that the eye should land on. */
function Key({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-foreground">{children}</strong>;
}

const STEPS: { title: string; text: ReactNode; picture: ReactNode }[] = [
  {
    title: "Du vælger dine forsikringer",
    text: (
      <>
        Klik på dem, du vil have tilbud på. <Key>Vælg gerne flere.</Key>
      </>
    ),
    picture: <PickerPicture />,
  },
  {
    title: "Du svarer på få spørgsmål",
    text: (
      <>
        Det tager et par minutter, og så slipper du for at ringe rundt til alle
        selskaberne.
      </>
    ),
    picture: <QuestionPicture />,
  },
  {
    title: "Selskaberne kontakter dig",
    text: (
      <>
        Op til 3 selskaber giver dig et tilbud. <Key>Du siger selv ja eller nej.</Key>
      </>
    ),
    picture: <OffersPicture />,
  },
];

export function HowItWorks({
  title = TITLE,
  note,
  className,
}: {
  title?: string;
  /** A line below the steps. May hold [anchor](/path) links. */
  note?: string;
  className?: string;
}) {
  return (
    // The panel sits in the page container, so it lines up with the
    // header, hero and USP band, and the hero's light blue instead of the
    // dark blue (owner, 2026-12-15: a red thread from the hero).
    <section
      id="saadan-virker-det"
      aria-labelledby="saadan-virker-det-titel"
      className={cn("scroll-mt-24", className)}
    >
      <div className="page-container">
        <div className="section-panel bg-secondary">
          <SectionHeading id="saadan-virker-det-titel" eyebrow="Sådan virker det" title={title} />
          <ol className="mt-12 grid gap-gutter sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex flex-col overflow-hidden rounded-2xl bg-card">
                <div
                  aria-hidden
                  className="pointer-events-none flex h-48 items-center justify-center border-b bg-background px-6 py-4 select-none"
                >
                  {step.picture}
                </div>
                <div className="flex gap-4 p-6 sm:p-6">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-lg font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <div className="space-y-2">
                    <h3 className="text-lg leading-snug font-semibold">
                      <span className="sr-only">Trin {index + 1}: </span>
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground">{step.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          {note && (
            <p className="mt-8 max-w-3xl">
              <LinkedText text={note} />
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Step 1: three insurance tiles, two of them ticked, and the button. */
function PickerPicture() {
  const tiles = [
    { type: "car", label: "Bil", checked: true },
    { type: "home_contents", label: "Indbo", checked: true },
    { type: "house", label: "Hus", checked: false },
  ] as const;
  return (
    <div className="w-full max-w-60 space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {tiles.map(({ type, label, checked }) => {
          const Icon = INSURANCE_ICONS[type];
          return (
            <div
              key={type}
              className={cn(
                "relative flex flex-col items-center gap-2 rounded-xl border bg-card py-3 text-[11px] font-medium",
                checked ? "border-brand bg-selected" : "border-border-control",
              )}
            >
              {checked ? (
                <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-brand text-white">
                  <CheckIcon className="size-2.5" strokeWidth={3} />
                </span>
              ) : null}
              <Icon className="size-5 text-brand" />
              {label}
            </div>
          );
        })}
      </div>
      <div className="inline-flex items-center gap-2 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-foreground">
        Få mine tilbud
        <ArrowRightIcon className="size-3.5" />
      </div>
    </div>
  );
}

/**
 * The real mileage question and its first bands, so the drawing always
 * matches the form (owner, 2026-12-15).
 */
const MILEAGE = (() => {
  const field = carFields.find((f) => f.name === "annualMileage");
  if (field?.type !== "single-choice") throw new Error("annualMileage is missing from the car step");
  return field;
})();

/** Step 2: one question from the form, with progress and a choice made. */
function QuestionPicture() {
  const options = MILEAGE.options.slice(0, 3).map((option) => option.label);
  return (
    <div className="w-full max-w-60 rounded-xl border bg-card p-3">
      <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full w-3/5 rounded-full bg-success" />
      </div>
      <p className="mt-3 text-xs font-semibold">{MILEAGE.label}</p>
      <div className="mt-2 space-y-2">
        {options.map((option, i) => (
          <div
            key={option}
            className={cn(
              "flex items-center gap-2 rounded-lg border px-3 py-1 text-[11px]",
              i === 1 ? "border-brand bg-selected font-medium" : "border-border-control",
            )}
          >
            <span
              className={cn(
                "flex size-3.5 items-center justify-center rounded-full border",
                i === 1 ? "border-brand bg-brand text-white" : "border-border-control",
              )}
            >
              {i === 1 ? <CheckIcon className="size-2.5" strokeWidth={3} /> : null}
            </span>
            {option}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Step 3: companies getting in touch, one by phone and one by e-mail, and a
 * dashed third for "op til 3" (text at full contrast, only the icon
 * fades). No prices, names or ranking.
 */
function OffersPicture() {
  const rows = [
    { icon: PhoneIcon, title: "Forsikringsselskab", note: "Ringer til dig", faded: false },
    { icon: MailIcon, title: "Forsikringsselskab", note: "Har sendt et tilbud", faded: false },
    { icon: PhoneIcon, title: "Forsikringsselskab", note: "Kontakter dig snart", faded: true },
  ];
  return (
    <div className="w-full max-w-60 space-y-2">
      {rows.map(({ icon: Icon, title, note, faded }, i) => (
        <div
          key={i}
          className={cn(
            "flex items-center gap-3 rounded-xl border bg-card px-3 py-2",
            faded && "border-dashed",
          )}
        >
          <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full bg-success-soft text-success", faded && "opacity-60")}>
            <Icon className="size-3.5" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block text-[11px] font-semibold">{title}</span>
            <span className="block text-[11px] text-muted-foreground">{note}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
