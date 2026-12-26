import { Suspense } from "react";

import { FormWizardSkeleton } from "@/components/form/form-wizard";
import { formConfig } from "@/config/forms";
import { QuoteForm } from "./quote-form";
import { pageMetadata } from "@/lib/seo/page-metadata";

export const metadata = pageMetadata({
  path: "/tilbud",
  title: "Få tilbud",
  description: "Vælg dine forsikringer og få tilbud.",
});

export default function QuotePage() {
  return (
    // Desktop: exactly as wide as the column (17.5rem), the gap (3rem) and the
    // form in FormWizard, so the two together sit in the middle of the screen.
    <main className="mx-auto flex w-full max-w-[calc(var(--container-form)+2*var(--space-page))] flex-1 flex-col px-page pt-6 sm:pt-12 sm:pb-16 lg:max-w-[calc(17.5rem+3rem+var(--container-form)+2*var(--space-page))] lg:pt-6 lg:pb-0">
      {/* The wizard reads the URL (current step), so it renders on the client. */}
      <Suspense fallback={<FormWizardSkeleton />}>
        <QuoteForm config={formConfig} />
      </Suspense>
    </main>
  );
}
