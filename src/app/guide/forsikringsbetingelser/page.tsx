import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { Byline } from "@/components/marketing/byline";
import { TermsComparison } from "@/components/marketing/terms-comparison";
import { JsonLd } from "@/components/seo/json-ld";
import { OWN_INTEREST, PAID_FOR } from "@/config/company-pages";
import { GUIDE_HUB } from "@/config/guides";
import { TERMS_CHECKED, TERMS_PATH } from "@/config/terms-comparison";
import { DEFAULT_SHARE_IMAGE, pageMetadata } from "@/lib/seo/page-metadata";
import { guideSchema } from "@/lib/seo/structured-data";

const HEADING = "Hvad står der i betingelserne?";
const DESCRIPTION = "Se, hvad der står i betingelserne for indbo og bil hos Tryg, If og GF, med henvisning til side.";

export const metadata: Metadata = pageMetadata({
  path: TERMS_PATH,
  title: "Tryg, If og GF: betingelserne side om side",
  brandInTitle: false,
  description: DESCRIPTION,
});

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:py-16">
      <JsonLd
        data={guideSchema({
          path: TERMS_PATH,
          headline: HEADING,
          description: DESCRIPTION,
          image: DEFAULT_SHARE_IMAGE.src,
          updated: TERMS_CHECKED,
        })}
      />
      <Breadcrumbs crumbs={[GUIDE_HUB, { path: TERMS_PATH, label: "Betingelser side om side" }]} className="mb-4" />
      <Byline updated={TERMS_CHECKED} />
      <h1 className="mt-4 max-w-3xl font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance min-[360px]:text-4xl sm:text-5xl">
        {HEADING}
      </h1>
      <p className="mt-4 max-w-3xl text-lg text-muted-foreground">
        Vælg en forsikring og de selskaber, du vil se. Hvert punkt er skrevet med vores egne ord og viser, hvilken side
        i selskabets betingelser det kommer fra.
      </p>
      {/* Before the facts, so the reader knows our interest first (markedsføringsloven § 6, stk. 4). */}
      <aside
        aria-labelledby="egen-interesse"
        className="mt-6 max-w-3xl rounded-2xl border-l-4 border-foreground bg-secondary p-6"
      >
        <h2 id="egen-interesse" className="font-semibold">
          Vores egen interesse
        </h2>
        <p className="mt-2">{`${OWN_INTEREST}, en konkurrent til If og GF. ${PAID_FOR}`}</p>
      </aside>
      <TermsComparison />
    </main>
  );
}
