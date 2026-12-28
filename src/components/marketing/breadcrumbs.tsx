import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbSchema, type Crumb } from "@/lib/seo/structured-data";

/**
 * "Forside > ... > this page", with BreadcrumbList markup from the same
 * list. `icon` stands before the current page (the insurance type's icon).
 */
export function Breadcrumbs({
  crumbs,
  icon,
  className,
}: {
  /** Without the homepage, which is always first. The last is the current page. */
  crumbs: readonly Crumb[];
  icon?: ReactNode;
  className?: string;
}) {
  const all: Crumb[] = [{ path: "/", label: "Forside" }, ...crumbs];
  return (
    <nav aria-label="Brødkrumme" className={className}>
      <JsonLd data={breadcrumbSchema(all)} />
      <ol className="flex flex-wrap items-center gap-x-1 text-sm">
        {all.map(({ path, label }, index) => {
          const isCurrent = index === all.length - 1;
          return (
            <Fragment key={path}>
              {index > 0 && (
                <li aria-hidden>
                  <ChevronRightIcon className="size-4 text-muted-foreground" />
                </li>
              )}
              <li>
                {isCurrent ? (
                  <span aria-current="page" className="flex items-center gap-2 font-medium">
                    {icon}
                    {label}
                  </span>
                ) : (
                  <Link href={path} className="inline-flex min-h-11 items-center text-brand underline underline-offset-4">
                    {label}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
