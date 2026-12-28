import Link from "next/link";

import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { ContentPage } from "@/components/marketing/content-page";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList, type FaqItem } from "@/components/marketing/faq-list";
import { ADJUST_IN_FORM } from "@/components/marketing/quote-cta";
import { INSURANCE_TYPE_INFO } from "@/config/forms/insurance-types";
import { describePartners, PARTNERS, type PartnerConfig } from "@/config/partners";
import { SITE } from "@/config/site";
import { pageMetadata } from "@/lib/seo/page-metadata";

const PATH = "/partnere";

const PARTNER_KIND_LABEL: Record<PartnerConfig["kind"], string> = {
  insurer: "Forsikringsselskab",
  intermediary: "Forsikringsformidler",
};

export const metadata = pageMetadata({
  path: PATH,
  title: "Partnere: hvem kan modtage din forespørgsel?",
  brandInTitle: false,
  description:
    "Se, hvilke partnere der kan modtage din forespørgsel, hvordan de kontakter dig, og hvordan forsikringsselskaber og formidlere kan blive partnere.",
});

const BECOME_PARTNER_MAILTO = `mailto:${SITE.email}?subject=${encodeURIComponent("Bliv partner")}`;

/** Where one partner and several need different words. The names come from the list. */
function partnerTexts() {
  const { names } = describePartners();
  const one = PARTNERS.length === 1;
  return {
    recipients:
      PARTNERS.length === 0
        ? "Vi er ved at indgå aftaler med forsikringsselskaber og forsikringsformidlere. Listen bliver vist her, før vi sender oplysninger videre til nogen."
        : // The comma closes "BA Agentur, som er formidler for Tryg".
          `I øjeblikket kan ${names}${names.includes(", som er ") ? "," : ""} modtage din forespørgsel. Vi sender kun din forespørgsel videre, når du har givet samtykke.`,
    sendTo: one ? "partneren" : "partnerne",
    contact: one ? "Partneren kan" : "Partnerne kan",
  };
}

const TEXTS = partnerTexts();

const FAQ: FaqItem[] = [
  { question: "Hvem kan modtage min forespørgsel?", answer: TEXTS.recipients },
  {
    question: "Hvordan bliver jeg kontaktet?",
    answer: `${TEXTS.contact} kontakte dig på telefon, e-mail eller SMS med et tilbud. ${SITE.name} må også kontakte dig for at følge op på din forespørgsel.`,
  },
  {
    question: "Er jeg forpligtet til at tage imod et tilbud?",
    answer:
      "Nej. Tjenesten er gratis og uforpligtende for dig. Der indgås ingen aftale, før du selv accepterer et tilbud fra et selskab eller en formidler.",
  },
  {
    question: "Er jeg sikker på at få et tilbud?",
    answer:
      "Nej. Vi kan ikke garantere, at du får et bestemt antal tilbud eller et tilbud overhovedet.",
  },
  {
    question: "Hvordan trækker jeg mit samtykke tilbage?",
    answer: `Skriv til ${SITE.email}. Så holder vi op med at behandle dine oplysninger til det formål og giver selskaberne og formidlerne besked.`,
  },
  {
    question: `Hvordan bliver man partner hos ${SITE.name}?`,
    answer: `Forsikringsselskaber og forsikringsformidlere kan læse om samarbejdet på siden [Bliv partner](/bliv-partner) eller skrive til ${SITE.email}.`,
  },
];

/**
 * The recipients of leads, rendered from src/config/partners.ts (the same
 * list that routes the leads), so the consent always points at the real
 * recipients.
 */
export default function PartnersPage() {
  const { count, names } = describePartners();

  return (
    <ContentPage
      title="Vores partnere"
      breadcrumbs={<Breadcrumbs crumbs={[{ path: PATH, label: "Partnere" }]} />}
      intro={
        <p>
          Her kan du se, hvem der kan modtage din forespørgsel. Vi sender kun
          din forespørgsel til partnere på listen, som tilbyder de
          forsikringer, du har valgt, og kun når du har givet samtykke.
        </p>
      }
      after={
        <>
          <FaqList items={FAQ} title="Ofte stillede spørgsmål om vores partnere" />
          <CtaBand
            title="Få tilbud på dine forsikringer"
            text={`Gratis og uforpligtende. ${ADJUST_IN_FORM}`}
          />
        </>
      }
    >
      <h2>Vores nuværende partnere</h2>
      {PARTNERS.length === 0 ? (
        <p className="rounded-2xl border bg-cream p-4">{TEXTS.recipients}</p>
      ) : (
        <>
          <p>
            I øjeblikket samarbejder vi med {count}: {names}.
          </p>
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
          <p className="text-sm text-muted-foreground">
            Dækning og vilkår varierer mellem selskaber.
          </p>
        </>
      )}
      <p>
        En forsikringsformidler (fx en forsikringsmægler eller -agent) er
        registreret hos Finanstilsynet og kan give dig tilbud fra et eller
        flere forsikringsselskaber. Partnerne er selv dataansvarlige for de
        oplysninger, de modtager. Læs mere i vores{" "}
        <Link href="/privatlivspolitik">privatlivspolitik</Link>.
      </p>

      <h2>Sådan kontakter partnerne dig</h2>
      <ol>
        <li>
          Du udfylder én formular og vælger de forsikringer, du vil have tilbud
          på.
        </li>
        <li>
          På sidste trin giver du samtykke. Læs den præcise tekst på{" "}
          <Link href="/samtykke">Samtykke</Link>.
        </li>
        <li>
          Vi sender din forespørgsel videre til {TEXTS.sendTo}, som kan
          kontakte dig på telefon, e-mail eller SMS med et tilbud.
        </li>
        <li>
          Du læser tilbuddet og vilkårene og vælger selv, om du vil tage imod
          det.
        </li>
      </ol>
      <p>
        {SITE.name} må også kontakte dig for at følge op på din forespørgsel.
        Vi kan ikke garantere, at du får et tilbud. Du kan til enhver tid
        trække dit samtykke tilbage ved at skrive til{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
      <p>
        Har du spørgsmål til et tilbud, en pris eller vilkår, så kontakt den,
        der har givet dig tilbuddet.
      </p>

      <h2>Sådan betaler partnerne</h2>
      <p>
        Tjenesten er gratis og uforpligtende for dig. Vi får betaling fra
        forsikringsselskaberne og forsikringsformidlerne for at sende
        forespørgsler videre. Læs mere <Link href="/om-os">om {SITE.name}</Link>.
      </p>

      <h2>Bliv partner</h2>
      <p>
        Er du et forsikringsselskab eller en forsikringsformidler og vil
        modtage forespørgsler fra private, der selv har bedt om et tilbud? Læs
        om samarbejdet på <Link href="/bliv-partner">Bliv partner</Link>, eller
        skriv til <a href={BECOME_PARTNER_MAILTO}>{SITE.email}</a>. I aftalen
        bestemmer vi, hvilke forsikringstyper I modtager, og hvad det koster.
      </p>
    </ContentPage>
  );
}
