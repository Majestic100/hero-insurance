import { COMPANY, SITE } from "@/config/site";

import { UNION_VALUES } from "./steps/membership";
import type { FieldConfig } from "./types";

/**
 * The consents shown on the last step. The exact text and version are
 * stored with every lead as proof (table `consents`), so bump the version
 * whenever a text changes.
 *
 * TODO(owner): legal review before launch, see docs/huskeliste.md. The
 * partner text must name the recipients (or a clear category) and how
 * many partners receive each lead.
 */
export const consentFields: readonly FieldConfig[] = [
  {
    type: "consent",
    name: "consentPartnerContact",
    label: "Samtykke til at blive kontaktet med tilbud",
    consentType: "partner_contact",
    // 2026-11-30.1: same text, now shown as a short version with the full
    // text in a dialog (layered, like Findforsikring).
    // 2026-12-09.2: same text; the partner list now names the first
    // partner, BA Agentur (formidler for Tryg). 2026-12-09.1 named Tryg
    // Forsikring A/S by mistake for a few minutes.
    version: "2026-12-09.2",
    // Market practice (Findforsikring, Forsikringsportalen, 2026-11-10):
    // named recipients via the partner list, "op til 3", phone, e-mail and
    // SMS, our own follow-up, and how to withdraw. MAX_PARTNERS_PER_LEAD in
    // src/config/partners.ts must match "op til 3".
    text:
      "Jeg giver samtykke til, at mine oplysninger fra denne formular sendes " +
      "til op til 3 forsikringsselskaber og forsikringsformidlere på " +
      "partnerlisten, som tilbyder de forsikringer, jeg har valgt, så de kan " +
      "kontakte mig på telefon, e-mail " +
      "og SMS med et tilbud. Bliv Godt Forsikret må kontakte mig for at følge " +
      "op på min forespørgsel. Jeg kan til enhver tid trække samtykket tilbage " +
      "ved at skrive til kontakt@blivgodtforsikret.dk.",
    shortText: "Ja tak, kontakt mig med tilbud.",
    link: { href: "/partnere", label: "Se partnerlisten" },
    requiredMessage:
      "Du skal give samtykke, for at selskaberne og formidlerne kan sende dig tilbud.",
  },
  {
    type: "consent",
    name: "consentMarketing",
    label: "Samtykke til nyheder og tilbud",
    consentType: "marketing",
    // 2026-12-10.1 (owner: nurture leads over time on e-mail and SMS):
    // names the sender (markedsføringsloven § 10 requires the consent to
    // name who may send) and the channels, and how to unsubscribe on each.
    // Stays optional and unticked, separate from the partner consent, so
    // it is freely given (GDPR art. 7(4)). Only our own marketing about
    // insurance: marketing on behalf of the partners would need them named.
    // Not yet seen by the lawyer (2026-11-01.1 was).
    version: "2026-12-10.1",
    optional: true,
    text:
      `Ja tak, ${COMPANY.name} (${SITE.name}, CVR ${COMPANY.cvr}) må sende mig ` +
      "nyheder, gode råd og tilbud om forsikring på e-mail og SMS og ringe til " +
      "mig om det, også efter min forespørgsel er afsluttet. Det er frivilligt. " +
      "Jeg kan altid afmelde mig via linket i e-mailen, ved at svare STOP på en " +
      `SMS eller ved at skrive til ${SITE.email}.`,
  },
  {
    // GDPR art. 9: trade union membership needs explicit consent for this
    // purpose. Only shown (and required) when a union is picked; without
    // it, the user picks "Nej" or another answer instead.
    type: "consent",
    name: "consentMembership",
    label: "Samtykke til at dele medlemskab",
    consentType: "membership",
    version: "2026-11-18.2",
    text:
      "Jeg giver udtrykkeligt samtykke til, at oplysningen om mit medlemskab " +
      "af en fagforening sendes til forsikringsselskaberne og " +
      "forsikringsformidlerne sammen med min " +
      "forespørgsel, så de kan give mig medlemsrabat. Samtykket er frivilligt, " +
      "og jeg kan trække det tilbage ved at skrive til kontakt@blivgodtforsikret.dk.",
    requiredMessage:
      "Giv samtykke, eller vælg et andet svar ved medlemskab, hvis du ikke vil dele det.",
    showIf: { field: "membership", equals: UNION_VALUES },
  },
];
