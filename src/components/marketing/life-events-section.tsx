import {
  CarIcon,
  ChevronRightIcon,
  HouseIcon,
  PawPrintIcon,
  PlaneIcon,
  TrendingUpIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { SectionHeading } from "@/components/marketing/section-heading";
import { INSURANCE_TYPE_INFO, type InsuranceType } from "@/config/forms/insurance-types";
import { quoteFormHref } from "@/lib/form/url-params";

/**
 * Shortcuts into the form from the moments people typically get new
 * insurance offers (owner, 2026-12-08: replaces the "problems" section,
 * which did not give the visitor anything to do).
 *
 * Each card opens the selection step with the related types ticked, so the
 * visitor sees the choice and can add or remove types. It is a shortcut,
 * not a recommendation: the copy never says what someone should insure
 * (CLAUDE.md rule 7), only which insurance the card opens.
 */
const EVENTS: { icon: LucideIcon; title: string; types: InsuranceType[] }[] = [
  // First: the moment of the primary ICP (ICP doc, 2026-12-08).
  { icon: TrendingUpIcon, title: "Prisen på din forsikring er steget", types: [] },
  { icon: CarIcon, title: "Du har købt bil", types: ["car"] },
  { icon: TruckIcon, title: "Du flytter", types: ["home_contents"] },
  { icon: HouseIcon, title: "Du køber hus", types: ["house", "home_contents"] },
  { icon: PlaneIcon, title: "Du skal ud at rejse", types: ["travel"] },
  { icon: PawPrintIcon, title: "Du har fået hund eller kat", types: ["pet"] },
];


function subtitle(types: InsuranceType[]) {
  if (types.length === 0) return "Vælg selv forsikringerne";
  const labels = types.map((type, i) =>
    i === 0 ? INSURANCE_TYPE_INFO[type].label : INSURANCE_TYPE_INFO[type].label.toLowerCase(),
  );
  return labels.join(" og ");
}

export function LifeEventsSection() {
  return (
    <section aria-labelledby="situationer">
      <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:py-24">
        <SectionHeading
          id="situationer"
          title="Er der sket noget nyt?"
          intro="Mange henter nye tilbud, når livet ændrer sig. Vælg din situation, så er forsikringen valgt i formularen. Du kan altid tilføje flere."
        />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EVENTS.map(({ icon: Icon, title, types }) => (
            <li key={title}>
              <Link
                href={quoteFormHref(types)}
                className="group flex h-full items-center gap-4 rounded-2xl border border-border-control bg-card p-4 shadow-control transition-colors hover:border-brand hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none sm:p-5"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-brand">
                  <Icon aria-hidden className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{subtitle(types)}</span>
                </span>
                <ChevronRightIcon
                  aria-hidden
                  className="size-5 shrink-0 text-brand transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6">
          <Link
            href="/guide/hvornaar-skifte-forsikring"
            className="font-medium text-brand underline underline-offset-4"
          >
            Se flere anledninger til at hente nye tilbud
          </Link>
        </p>
      </div>
    </section>
  );
}
