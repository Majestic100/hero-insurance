import { InsurancePicker } from "@/components/marketing/insurance-picker";
import { SavingsHeadline } from "@/components/marketing/savings-headline";

/** The last call to action: the hero's promise and the type picker again. */
export function FinalCta() {
  return (
    <section aria-labelledby="kom-i-gang" className="page-container pb-section">
      <div className="section-panel bg-secondary">
        <h2 id="kom-i-gang" className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-4xl">
          {/* Two parts below 1024 px, like the hero. */}
          <span className="block lg:inline"><SavingsHeadline /></span>{" "}
          <span className="block lg:inline">på dine forsikringer</span>
        </h2>
        <p className="mt-3 text-lg text-muted-foreground">
          Udfyld én formular på 2 minutter, og få tilbud fra op til 3 forsikringsselskaber.
        </p>
        <div className="mt-8">
          <InsurancePicker label="Vælg forsikringer igen" compact />
        </div>
      </div>
    </section>
  );
}
