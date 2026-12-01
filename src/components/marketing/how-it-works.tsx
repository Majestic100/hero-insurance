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
          <ol className="relative mt-10 grid gap-4 sm:grid-cols-3 sm:gap-6">
            {STEPS.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="flex flex-col gap-4 rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-full bg-white text-primary">
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <span aria-hidden className="font-heading text-5xl font-semibold text-white/20">
                    {index + 1}
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">
                    <span className="sr-only">{index + 1}. </span>
                    {title}
                  </h3>
                  <p className="text-white/85">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
