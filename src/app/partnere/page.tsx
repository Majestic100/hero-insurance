import Link from "next/link";

import { ContentPage } from "@/components/marketing/content-page";
import { INSURANCE_TYPE_INFO } from "@/config/forms/insurance-types";
import { PARTNERS, type PartnerConfig } from "@/config/partners";
import { pageMetadata } from "@/lib/seo/page-metadata";

const PARTNER_KIND_LABEL: Record<PartnerConfig["kind"], string> = {
  insurer: "Forsikringsselskab",
  intermediary: "Forsikringsformidler",
};

export const metadata = pageMetadata({
  path: "/partnere",
  title: "Partnere",
  description:
    "De forsikringsselskaber og forsikringsformidlere, der kan modtage din forespørgsel, og hvilke forsikringer de tilbyder.",
});

/**
 * The recipients of leads, rendered from src/config/partners.ts (the same
 * list that routes the leads), so the consent always points at the real
 * recipients.
 */
export default function PartnersPage() {
  return (
    <ContentPage
      title="Vores partnere"
      intro={
        <p>
          Når du giver samtykke, sender vi din forespørgsel til op til 3 af
          forsikringsselskaberne og forsikringsformidlerne på listen, der
          tilbyder de forsikringer, du har valgt, og ikke til andre.
        </p>
      }
    >
      {PARTNERS.length === 0 ? (
        <p className="rounded-2xl border bg-cream p-4">
          Vi er ved at indgå aftaler med forsikringsselskaber og
          forsikringsformidlere. Listen bliver
          vist her, før vi sender oplysninger videre til nogen.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Partner</th>
                <th>Type</th>
                <th>Modtager forespørgsler på</th>
              </tr>
            </thead>
            <tbody>
              {PARTNERS.map((partner) => (
                <tr key={partner.id}>
                  <td className="font-medium">{partner.name}</td>
                  <td>{PARTNER_KIND_LABEL[partner.kind]}</td>
                  <td>
                    {partner.insuranceTypes
                      .map((type) => INSURANCE_TYPE_INFO[type].shortLabel)
                      .join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p>
        En forsikringsformidler (fx en forsikringsmægler eller -agent) er
        registreret hos Finanstilsynet og kan give dig tilbud fra et eller
        flere forsikringsselskaber. Partnerne er selv dataansvarlige for de
        oplysninger, de modtager. Læs
        mere i vores <Link href="/privatlivspolitik">privatlivspolitik</Link>.
      </p>
      <p>
        Er du et forsikringsselskab eller en forsikringsformidler?{" "}
        <Link href="/bliv-partner">Bliv partner</Link>.
      </p>
    </ContentPage>
  );
}
