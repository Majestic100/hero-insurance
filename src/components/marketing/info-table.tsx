import { SectionHeading } from "@/components/marketing/section-heading";
import type { LandingPageTable } from "@/config/landing-pages";
import { cn } from "@/lib/utils";

/** A table with its title as the section's heading. */
export function InfoTable({ id, table }: { id: string; table: LandingPageTable }) {
  return (
    <>
      <SectionHeading id={id} title={table.title} />
      <DataTable table={table} className="mt-8" />
    </>
  );
}

/**
 * A table on a landing page. On phones each row becomes a card with the
 * column name above every cell, so nothing has to scroll sideways. The
 * roles are written out because `display: block` makes browsers drop the
 * table semantics.
 */
export function DataTable({
  table: { title, rowHeader, columns, rows },
  className,
}: {
  table: LandingPageTable;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-card", className)}>
      <table role="table" aria-label={title} className="block w-full text-left text-base md:table md:table-fixed">
        <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
          <tr role="row" className="border-b bg-secondary">
            <th role="columnheader" scope="col" className="p-4 font-semibold">
              {rowHeader ?? <span className="sr-only">Emne</span>}
            </th>
            {columns.map((column) => (
              <th key={column} role="columnheader" scope="col" className="p-4 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group">
          {rows.map(({ label, cells }) => (
            <tr key={label} role="row" className="block border-b p-4 last:border-b-0 md:table-row md:p-0">
              <th role="rowheader" scope="row" className="block font-semibold md:table-cell md:p-4 md:align-top">
                {label}
              </th>
              {cells.map((cell, index) => (
                <td
                  key={columns[index]}
                  role="cell"
                  className="mt-2 block text-muted-foreground md:mt-0 md:table-cell md:p-4 md:align-top"
                >
                  {/* With one column the name would only repeat itself on every card. */}
                  {columns.length > 1 && (
                    <span aria-hidden className="block text-sm font-medium text-foreground md:hidden">
                      {columns[index]}
                    </span>
                  )}
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
