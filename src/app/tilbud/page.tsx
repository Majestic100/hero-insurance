import Link from "next/link";
import { Suspense } from "react";

import { FormWizardSkeleton } from "@/components/form/form-wizard";
import { formConfig } from "@/config/forms";
import { QuoteForm } from "./quote-form";
import { pageMetadata } from "@/lib/seo/page-metadata";

export const metadata = pageMetadata({
  path: "/tilbud",
  title: "Få tilbud på dine forsikringer",
  description:
    "Vælg de forsikringer, du vil have tilbud på, og udfyld én formular. Op til 3 forsikringsselskaber og formidlere giver dig et tilbud. Gratis.",
});

export default function QuotePage() {
  return (
    // Desktop: exactly as wide as the column (17.5rem), the gap (3rem) and the
    // form in FormWizard, so the two together sit in the middle of the screen.
    <main className="group/quote mx-auto flex w-full max-w-[calc(var(--container-form)+2*var(--space-page))] flex-1 flex-col px-page pt-6 sm:pt-12 sm:pb-16 lg:max-w-[calc(17.5rem+3rem+var(--container-form)+2*var(--space-page))] lg:pt-6 lg:pb-0">
      {/* The page's one h1; the steps are h2. On the server, so search engines
          see it. After the first step it is only for screen readers, so the
          later steps keep their place on the screen. */}
      <div className="mb-6 space-y-2 group-has-data-later-step/quote:sr-only">
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          Få tilbud på dine forsikringer
        </h1>
        <p className="text-muted-foreground">
          Udfyld én formular, og få tilbud fra op til 3 forsikringsselskaber og formidlere.
        </p>
        {/* Gone after the first step, not only for screen readers: a hidden
            link would still take keyboard focus. */}
        <div className="text-sm group-has-data-later-step/quote:hidden">
          <p>Gratis og uforpligtende. Du vælger selv, om du vil tage imod et tilbud.</p>
          <Link
            href="/partnere"
            className="inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4"
          >
            Se, hvem der kan kontakte dig
          </Link>
        </div>
      </div>
      {/* The wizard reads the URL (current step), so it renders on the client. */}
      <Suspense fallback={<FormWizardSkeleton />}>
        <QuoteForm config={formConfig} />
      </Suspense>
    </main>
  );
}
