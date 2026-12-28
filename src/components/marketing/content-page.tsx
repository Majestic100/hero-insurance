import type { ReactNode } from "react";

/**
 * Layout for text pages (legal pages, about, contact): a title, an optional
 * "last updated" line and readable body text. Style plain HTML elements
 * here instead of per page.
 */
export function ContentPage({
  title,
  breadcrumbs,
  intro,
  updated,
  children,
  after,
}: {
  title: string;
  /** A <Breadcrumbs>, above the title. */
  breadcrumbs?: ReactNode;
  intro?: ReactNode;
  /** Danish date, e.g. "10. november 2026". */
  updated?: string;
  children: ReactNode;
  /** Full-width sections after the text, e.g. a CtaBand, still inside <main>. */
  after?: ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:py-16">
        {breadcrumbs && <div className="mb-4">{breadcrumbs}</div>}
        <h1 className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-4xl">
          {title}
        </h1>
        {updated && (
          <p className="mt-2 text-sm text-muted-foreground">Senest opdateret {updated}</p>
        )}
        {intro && <div className="mt-4 text-lg text-muted-foreground">{intro}</div>}
        <div className="mt-8 space-y-4 [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&_h2]:scroll-mt-20 [&_h2]:pt-6 [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h3]:pt-2 [&_h3]:font-semibold [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_table]:w-full [&_table]:text-sm [&_td]:border-t [&_td]:py-2 [&_td]:pr-3 [&_td]:align-top [&_th]:pb-2 [&_th]:pr-3 [&_th]:text-left [&_th]:font-semibold [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
          {children}
        </div>
      </div>
      {after}
    </main>
  );
}
