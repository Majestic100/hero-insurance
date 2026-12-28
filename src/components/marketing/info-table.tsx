import { LinkedText } from "@/components/marketing/linked-text";
import { SectionHeading } from "@/components/marketing/section-heading";
import type { ArticleTable } from "@/config/article";
import { cn } from "@/lib/utils";

/** A table with its title as the section's heading. */
export function InfoTable({ id, table }: { id: string; table: ArticleTable }) {
  return (
    <>
      <SectionHeading id={id} title={table.title} />
      <DataTable table={table} className="mt-8" />
    </>
  );
}

/**
 * A table on a marketing page. On phones each row becomes a card with the
 * column name above every cell, so nothing has to scroll sideways. The
 * roles are written out because `display: block` makes browsers drop the
 * table semantics.
 */
export function DataTable({
  table: { title, rowHeader, sideBySide = false, columns, rows },
  className,
}: {
  table: ArticleTable;
  className?: string;
}) {
  const Label = sideBySide ? "td" : "th";
  if (rows.every(({ cells }) => cells.every((cell) => !cell))) {
    return <ComparisonForm table={{ title, rowHeader, columns, rows }} className={className} />;
  }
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
              <Label
                {...(sideBySide ? { role: "cell" } : { role: "rowheader", scope: "row" })}
                className={cn(
                  "block md:table-cell md:p-4 md:align-top",
                  sideBySide ? "text-muted-foreground" : "font-semibold",
                )}
              >
                {sideBySide && <ColumnName>{rowHeader}</ColumnName>}
                <LinkedText text={label} />
              </Label>
              {cells.map((cell, index) => (
                <td
                  key={columns[index]}
                  role="cell"
                  className="mt-2 block text-muted-foreground md:mt-0 md:table-cell md:p-4 md:align-top"
                >
                  {/* With one column the name would only repeat itself on every card. */}
                  {(columns.length > 1 || sideBySide) && <ColumnName>{columns[index]}</ColumnName>}
                  <LinkedText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The column's name above a cell, on phones where the header row is hidden. */
function ColumnName({ children }: { children: React.ReactNode }) {
  return (
    <span aria-hidden className="block text-sm font-medium text-foreground md:hidden">
      {children}
    </span>
  );
}

/**
 * An empty form for the visitor's own offers. It stays a table on phones:
 * the cells hold no text, so the columns can be narrow.
 */
function ComparisonForm({
  table: { title, rowHeader, columns, rows },
  className,
}: {
  table: ArticleTable;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-card", className)}>
      <table aria-label={title} className="w-full table-fixed text-left text-sm md:text-base">
        <thead>
          <tr className="border-b bg-secondary align-bottom">
            <th scope="col" className="w-2/5 p-3 font-semibold md:w-1/4 md:p-4">
              {rowHeader ?? <span className="sr-only">Emne</span>}
            </th>
            {columns.map((column) => (
              <th key={column} scope="col" className="border-l p-2 font-semibold hyphens-auto md:p-4">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label }) => (
            <tr key={label} className="border-b last:border-b-0">
              <th scope="row" className="p-3 font-semibold hyphens-auto md:p-4">
                {label}
              </th>
              {columns.map((column) => (
                <td key={column} className="border-l">
                  <span className="sr-only">Tom</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
