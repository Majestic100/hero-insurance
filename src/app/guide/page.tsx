import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { LANDING_PAGE_ICONS } from "@/components/insurance-icons";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { CtaBand } from "@/components/marketing/cta-band";
import { LinkedText } from "@/components/marketing/linked-text";
import { ADJUST_IN_FORM } from "@/components/marketing/quote-cta";
import { SectionHeading } from "@/components/marketing/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { GUIDE_CATEGORIES, GUIDE_HUB, GUIDE_PAGES, guideCardLabel } from "@/config/guides";
import { LANDING_PAGE_GROUPS, landingPageLabel } from "@/config/landing-pages";
import { SITE } from "@/config/site";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { collectionPageSchema } from "@/lib/seo/structured-data";

const HEADING = "Guides om forsikring";
const DESCRIPTION =
  "Læs vores guides om at skifte forsikring, stigende priser, boligkøb, bilkøb og flytning. Generel information om forsikringer til private.";

export const metadata = pageMetadata({
  path: GUIDE_HUB.path,
  title: `${HEADING}: skift, flytning og boligkøb`,
  brandInTitle: false,
  description: DESCRIPTION,
});

const TYPES_SECTION = { id: "forsikring-efter-type", title: "Find forsikring efter type" };

/**
 * The overview of every guide (config/guides.ts) and insurance page. The
 * cards and the ItemList markup come from the same list, in the same order.
 */
export default function GuidesPage() {
  return (
    <main className="flex flex-1 flex-col">
      <JsonLd
        data={collectionPageSchema({
          path: GUIDE_HUB.path,
          name: HEADING,
          description: DESCRIPTION,
          items: GUIDE_PAGES.map((page) => ({ path: page.path, label: guideCardLabel(page) })),
        })}
      />
      {/* The hero runs up under the floating header, as on the homepage. */}
      <section className="-mt-(--header-h) bg-secondary pt-(--header-h)">
        <div className="page-container py-12 sm:py-16">
          <div className="max-w-3xl space-y-4">
            <Breadcrumbs crumbs={[GUIDE_HUB]} />
            <h1 className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
              {HEADING}
            </h1>
            <p className="text-lg text-muted-foreground">
              Her finder du vores guides om forsikringer til private. Læs om,
              hvornår du kan skifte forsikring, hvad du kan gøre, når prisen
              stiger, og hvilke forsikringer du skal have styr på, når du køber
              bolig eller bil, flytter eller får børn.
            </p>
            <nav aria-label="Indhold på siden">
              <ul className="flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-6">
                {[...GUIDE_CATEGORIES, TYPES_SECTION].map(({ id, title }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4"
                    >
                      {title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>

      {GUIDE_CATEGORIES.map(({ id, title, pages }) => (
        <section key={id} aria-labelledby={id} className="page-container pt-section">
          <SectionHeading id={id} title={title} className="scroll-mt-24" />
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pages.map((page) => (
              <li
                key={page.path}
                className="relative flex flex-col rounded-2xl border border-border-control bg-card p-6 transition-colors hover:border-brand"
              >
                <h3 className="text-lg font-semibold">
                  {/* The link covers the whole card; its name is the title alone. */}
                  <Link
                    href={page.path}
                    className="rounded-sm text-brand underline-offset-4 after:absolute after:inset-0 after:rounded-2xl hover:underline"
                  >
                    {guideCardLabel(page)}
                  </Link>
                </h3>
                <p className="mt-2 text-muted-foreground">{page.description}</p>
                <span className="mt-auto pt-4">
                  <ArrowRightIcon aria-hidden className="size-5 text-brand" />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby={TYPES_SECTION.id} className="page-container pt-section">
        <div className="section-panel bg-secondary">
          <SectionHeading
            id={TYPES_SECTION.id}
            title={TYPES_SECTION.title}
            intro="Vil du læse om en bestemt forsikring?"
            className="scroll-mt-24"
          />
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {LANDING_PAGE_GROUPS.map((pages) => (
              <ul key={pages[0].path} className="space-y-3">
                {pages.map((page) => {
                  const Icon = LANDING_PAGE_ICONS[page.path];
                  return (
                    <li key={page.path}>
                      <Link
                        href={page.path}
                        className="flex min-h-14 items-center gap-3 rounded-2xl border border-border-control bg-card px-4 py-3 font-medium text-brand underline-offset-4 transition-colors hover:border-brand hover:bg-accent hover:underline"
                      >
                        <Icon aria-hidden className="size-6 shrink-0" />
                        {/* "Forsikring til MC, ATV og knallert" says forsikring twice under this heading. */}
                        {landingPageLabel(page).replace(/^Forsikring til /, "")}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="om-vores-guides" className="page-container py-section">
        <SectionHeading id="om-vores-guides" title="Om vores guides" />
        <p className="mt-4 max-w-3xl">
          <LinkedText
            text={`Guides er udgivet af Redaktionen hos ${SITE.name} og giver generel information. Læs [hvem der står bag, og hvordan vi laver vores guides](/om-os#redaktionelle-principper), eller se [vores partnere](/partnere).`}
          />
        </p>
      </section>

      <CtaBand
        title="Få tilbud på dine forsikringer"
        text={`Gratis og uforpligtende. ${ADJUST_IN_FORM}`}
      />
    </main>
  );
}
