import { SectionHeading } from "@/components/marketing/section-heading";
import { publishableCases } from "@/config/customer-cases";
import { INSURANCE_TYPE_INFO } from "@/config/forms/insurance-types";

const kr = (value: number) => `${value.toLocaleString("da-DK")} kr.`;

/**
 * Real customers and what they saved (owner, 2026-12-15). Renders nothing
 * until config/customer-cases.ts has at least two complete, real cases.
 */
export function CustomerCases() {
  const cases = publishableCases();
  if (cases.length === 0) return null;
  return (
    <section aria-labelledby="cases" className="mx-auto w-full max-w-5xl px-4 py-14 sm:py-20">
      <SectionHeading id="cases" title="Rigtige kunder, rigtige priser" />
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {cases.map((item) => (
          <li key={`${item.firstName}-${item.city}`} className="flex flex-col rounded-2xl border bg-card p-5 shadow-sm">
            <p className="font-semibold">
              {item.firstName}, {item.city}
            </p>
            <p className="text-sm text-muted-foreground">
              {item.types.map((type) => INSURANCE_TYPE_INFO[type].shortLabel).join(", ")}
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
              <div>
                <dt className="text-muted-foreground">Før</dt>
                <dd className="font-medium">{kr(item.priceBefore)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Efter</dt>
                <dd className="font-medium">{kr(item.priceAfter)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Sparet</dt>
                <dd className="font-semibold">{kr(item.priceBefore - item.priceAfter)}</dd>
              </div>
            </dl>
            <blockquote className="mt-4 text-muted-foreground">“{item.quote}”</blockquote>
          </li>
        ))}
      </ul>
    </section>
  );
}
