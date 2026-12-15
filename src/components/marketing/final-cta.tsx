import { InsurancePicker } from "@/components/marketing/insurance-picker";
import { SavingsHeadline } from "@/components/marketing/savings-headline";

/** The last call to action: the hero's promise and the type picker again. */
export function FinalCta() {
  return (
    <section aria-labelledby="kom-i-gang" className="px-4 pb-14 sm:pb-20">
      <div className="mx-auto w-full max-w-6xl rounded-[28px] bg-secondary px-5 py-10 sm:px-10 sm:py-16 lg:px-12">
        <h2 id="kom-i-gang" className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-4xl">
          <SavingsHeadline /> på dine forsikringer
        </h2>
        <p className="mt-3 text-lg text-muted-foreground">
          Udfyld én formular på 2 minutter, og få tilbud fra op til 3 forsikringsselskaber.
        </p>
        <div className="mt-6 sm:mt-8">
          <InsurancePicker label="Vælg forsikringer igen" compact />
        </div>
      </div>
    </section>
  );
}
