import Link from "next/link";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { DataTable } from "@/components/marketing/info-table";
import { LinkedText } from "@/components/marketing/linked-text";
import { SectionHeading } from "@/components/marketing/section-heading";
import { INSURANCE_TYPE_INFO, INSURANCE_TYPES } from "@/config/forms/insurance-types";
import type { ArticleTable } from "@/config/article";
import { LANDING_PAGES } from "@/config/landing-pages";

/**
 * The homepage's answers to general searches (owner, 2026-12-28): how to
 * compare, what we collect quotes for, and bundling. The visitor compares
 * the offers; we never rank, price or recommend any (CLAUDE.md rule 7).
 */
const COMPARE_TABLE: ArticleTable = {
  title: "Det tjekker du, når du sammenligner forsikringer",
  rowHeader: "Punkt",
  columns: ["Hvad du tjekker"],
  rows: [
    { label: "Pris", cells: ["Prisen for et helt år inkl. gebyrer, ikke kun beløbet pr. måned"] },
    { label: "Selvrisiko", cells: ["Hvor meget du selv betaler ved en skade, og om beløbet er det samme i alle tilbud"] },
    { label: "Dækning", cells: ["Hvilke skader der er med, og op til hvilket beløb"] },
    { label: "Tilvalg", cells: ["Hvad der er med i prisen, og hvad du selv skal vælge til"] },
    { label: "Undtagelser", cells: ["Hvad forsikringen ikke dækker, og hvilke krav du skal overholde"] },
  ],
};

export function CompareInsurances() {
  return (
    <section aria-labelledby="sammenlign-forsikringer" className="page-container pt-section">
      <SectionHeading id="sammenlign-forsikringer" title="Hvordan sammenligner du forsikringer?" />
      <p className="mt-4 max-w-3xl">
        Sammenlign tilbud på samme grundlag. Se på årsprisen inkl. gebyrer, og tjek, om selvrisikoen
        er den samme. Gå derefter dækning, tilvalg og undtagelser igennem. Er de forskellige, kan
        priserne ikke sammenlignes direkte, for et billigere tilbud kan dække mindre. Læs altid
        betingelserne, før du siger ja til et tilbud.
      </p>
      <DataTable table={COMPARE_TABLE} className="mt-8" />
      <p className="mt-3 text-sm text-muted-foreground">Dækning og vilkår varierer mellem selskaberne.</p>
      <p className="mt-4 max-w-3xl">
        <LinkedText text="Er du i tvivl om tidspunktet, kan du læse, [hvornår det er en anledning til at skifte forsikring](/guide/hvornaar-skifte-forsikring). Du kan også læse alle [vores guides om forsikring](/guide)." />
      </p>
    </section>
  );
}

/** Every type in the form, each linking to its own page. */
export function InsuranceTypeLinks() {
  return (
    <section aria-labelledby="hvilke-forsikringer" className="page-container pt-section">
      <div className="section-panel bg-secondary">
        <SectionHeading
          id="hvilke-forsikringer"
          title="Hvilke forsikringer kan du få tilbud på?"
          intro="Du kan få tilbud på 13 slags forsikringer. Læs om dem her, eller vælg flere på én gang i formularen."
        />
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {INSURANCE_TYPES.map((type) => {
            const Icon = INSURANCE_ICONS[type];
            return (
              <li key={type}>
                <Link
                  href={LANDING_PAGES[type].path}
                  className="flex min-h-14 items-center gap-3 rounded-2xl border border-border-control bg-card px-4 py-3 font-medium text-brand underline-offset-4 transition-colors hover:border-brand hover:bg-accent hover:underline"
                >
                  <Icon aria-hidden className="size-6 shrink-0" />
                  {INSURANCE_TYPE_INFO[type].label}
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 max-w-3xl">
          <LinkedText text="Bor du i lejlighed, kan du læse om [lejlighedsforsikring](/lejlighedsforsikring). Kører du på el, er der en side om [elbilforsikring](/elbilforsikring). Du kan også se, [hvilke partnere der kan give dig tilbud](/partnere)." />
        </p>
      </div>
    </section>
  );
}

export function BundleDiscount() {
  return (
    <section aria-labelledby="samlerabat" className="page-container pt-section">
      <SectionHeading id="samlerabat" title="Samlerabat – er det billigst at samle forsikringerne?" />
      <div className="mt-4 max-w-3xl space-y-4">
        <p>
          Ikke altid. Mange selskaber giver samlerabat, når du har flere forsikringer hos dem, og det
          kan sænke prisen. Men en samlet pakke er ikke altid den laveste samlede pris. Læg derfor
          prisen på alle dine forsikringer sammen, før du sammenligner, og tjek, at dækningen er den
          samme.
        </p>
        <p>
          <LinkedText text="Du kan vælge flere forsikringer i den samme formular. Spørg, hvad hver forsikring koster for sig, og hvad der sker med rabatten, hvis du senere opsiger en af dem. Læs mere om, [hvornår samlerabat kan betale sig](/guide/samlerabat)." />
        </p>
      </div>
    </section>
  );
}
