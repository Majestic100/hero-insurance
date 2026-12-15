import { ArrowRightLeftIcon, BadgeCheckIcon, PiggyBankIcon } from "lucide-react";
import type { ReactNode } from "react";

type Highlight = {
  key: string;
  icon: ReactNode;
  value: string;
  label: string;
};

/** One row per point on phones (icon left, text right), three columns from lg. */
const ITEM = "flex h-full items-center gap-4 px-1 py-5 text-left lg:gap-3 lg:px-5 lg:py-3";

function IconBubble({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-foreground lg:size-11 lg:rounded-xl">
      {children}
    </span>
  );
}

/** The three selling points (owner's copy, 2026-12-15). */
const HIGHLIGHTS: Highlight[] = [
  {
    key: "free",
    icon: <BadgeCheckIcon aria-hidden className="size-6" />,
    value: "Helt gratis",
    label: "Du vælger selv, om du vil skifte",
  },
  {
    // The owner's documented figure (docs/huskeliste.md).
    key: "savings",
    icon: <PiggyBankIcon aria-hidden className="size-6" />,
    value: "2 ud af 3 sparer penge",
    label: "når de tjekker deres forsikringer hos os",
  },
  {
    key: "switch",
    icon: <ArrowRightLeftIcon aria-hidden className="size-6" />,
    value: "Skift uden besvær",
    label: "Dit nye selskab opsiger den gamle for dig",
  },
];

/** Three selling points in a white band right under the hero. */
export function UspHighlights() {
  return (
    // A full-width white band right under the blue hero (owner, 2026-12-01).
    // Phones: the three points as a list, one under the other (owner,
    // 2026-12-09), so the text is readable instead of squeezed into three
    // narrow columns (at 640px the columns were 150px tall).
    // From lg: one compact, wide row of three, so the whole band shows on a
    // laptop screen without scrolling (owner, 2026-12-15).
    <section aria-label="Derfor Bliv Godt Forsikret" className="border-b bg-white">
      <ul className="mx-auto grid w-full max-w-5xl grid-cols-1 divide-y divide-primary/10 px-4 py-2 lg:max-w-6xl lg:grid-cols-3 lg:divide-x lg:divide-y-0 lg:py-3">
        {HIGHLIGHTS.map((item) => (
          <li key={item.key} className={ITEM}>
            <IconBubble>{item.icon}</IconBubble>
            <span className="min-w-0">
              <span className="block font-heading text-xl leading-tight font-semibold text-foreground lg:text-lg">
                {item.value}
              </span>
              <span className="mt-1 block text-base leading-snug text-muted-foreground lg:mt-0.5 lg:text-sm">
                {item.label}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
