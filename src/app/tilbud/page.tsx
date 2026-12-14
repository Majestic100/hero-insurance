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
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pt-6 sm:pt-10 sm:pb-16 lg:max-w-[calc(var(--container-6xl)+2rem)] lg:px-4 lg:pt-6 lg:pb-0">
      {/* The wizard reads the URL (current step), so it renders on the client. */}
      <Suspense fallback={<FormWizardSkeleton />}>
        <QuoteForm config={formConfig} />
      </Suspense>
    </main>
  );
}
