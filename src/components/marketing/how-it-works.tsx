import { ClipboardListIcon, MousePointerClickIcon, PhoneCallIcon } from "lucide-react";
import Image from "next/image";

const STEPS = [
  {
    icon: MousePointerClickIcon,
    title: "Vælg forsikringer",
    text: "Vælg de forsikringer, du vil have tilbud på. Du kan vælge flere på én gang.",
  },
  {
    icon: ClipboardListIcon,
    title: "Svar på få spørgsmål",
    text: "Én formular for det hele. Vi udfylder meget af det for dig ud fra din adresse og nummerplade.",
  },
  {
    icon: PhoneCallIcon,
    title: "Modtag tilbud",
    text: "Forsikringsselskaber og forsikringsformidlere kontakter dig med et tilbud. Du vælger selv, om du vil tage imod det.",
  },
];

/**
 * The three steps. `showPhone` adds the real form on a phone below lg (the
 * homepage hero shows it on wider screens).
 */
export function HowItWorks({ showPhone = false }: { showPhone?: boolean }) {
  return (
    <section id="saadan-virker-det" className="mx-auto w-full max-w-5xl scroll-mt-20 px-4 py-12 sm:py-16">
      <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        Sådan virker det
      </h2>
      <ol className="mt-8 grid gap-6 sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, index) => (
          <li key={title} className="flex gap-4 sm:flex-col">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Icon aria-hidden className="size-5" />
            </span>
            <div className="space-y-1">
              <h3 className="font-semibold">
                {index + 1}. {title}
              </h3>
              <p className="text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      {showPhone && (
        <Image
          src="/images/formular-paa-mobil.png"
          alt="Formularen på en mobil: nummerpladen er skrevet ind, og bilen er fundet i Motorregistret."
          width={478}
          height={932}
          sizes="16rem"
          className="mx-auto mt-10 h-auto w-64 lg:hidden"
        />
      )}
    </section>
  );
}
