import { ClipboardListIcon, MousePointerClickIcon, PhoneCallIcon } from "lucide-react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    icon: MousePointerClickIcon,
    title: "Vælg forsikringer",
    text: "Vælg de forsikringer, du vil have tilbud på. Du kan vælge flere på én gang.",
  },
  {
    icon: ClipboardListIcon,
    title: "Svar på få spørgsmål",
    text: "Én formular for det hele. Det tager kun få minutter.",
  },
  {
    icon: PhoneCallIcon,
    title: "Modtag tilbud",
    text: "Forsikringsselskaber og forsikringsformidlere kontakter dig med et tilbud. Du vælger selv, om du vil tage imod det.",
  },
];

/**
 * The three steps, on a blue card inset from the edges like the footer
 * (owner, 2026-12-01: break the page into clearer sections).
 */
export function HowItWorks({ className }: { className?: string }) {
  return (
    <section id="saadan-virker-det" aria-labelledby="saadan-virker-det-titel" className={cn("scroll-mt-24 px-2 sm:px-4", className)}>
      <div className="rounded-[28px] bg-primary text-primary-foreground">
        <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeading
            id="saadan-virker-det-titel"
            inverse
            eyebrow="Sådan virker det"
            title="Tre trin, så kommer selskaberne til dig"
          />
          {/* Connected steps, not three equal cards (taste-skill): a line
              joins the icons, across on desktop and down on phones. */}
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="relative flex gap-5 md:flex-col md:gap-6">
                {index < STEPS.length - 1 ? (
                  <span
                    aria-hidden
                    className="absolute top-14 bottom-[-2.5rem] left-7 w-px bg-white/25 md:top-7 md:right-[-2rem] md:bottom-auto md:left-16 md:h-px md:w-auto"
                  />
                ) : null}
                <span className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-primary shadow-lg shadow-black/10">
                  <Icon aria-hidden className="size-6" />
                </span>
                <div className="space-y-2 pt-3 md:pt-0">
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="max-w-xs text-white/85">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
