import Link from "next/link";

import { CompanyDetails } from "@/components/marketing/company-details";
import { ContentPage } from "@/components/marketing/content-page";
import { RETENTION } from "@/config/retention";
import { COMPANY, SITE } from "@/config/site";
import { GOOGLE_ADS_ENABLED, STATISTICS_ENABLED } from "@/lib/tracking/consent";
import { pageMetadata } from "@/lib/seo/page-metadata";

export const metadata = pageMetadata({
  path: "/privatlivspolitik",
  title: "Privatlivspolitik",
  description: `Sådan behandler ${SITE.name} dine personoplysninger.`,
});

/**
 * Privacy policy. Must describe what the code actually does: update it
 * whenever we collect new data, add a processor or change retention.
 * Legal review: docs/huskeliste.md.
 */
export default function PrivacyPolicyPage() {
  return (
    <ContentPage
      title="Privatlivspolitik"
      // Consent proof with IP address and browser, and Google Ads (2026-12-30).
      updated="30. december 2026"
      intro={
        <p>
          Her kan du læse, hvilke oplysninger vi indsamler, hvorfor, hvem vi
          deler dem med, og hvilke rettigheder du har.
        </p>
      }
    >
      <h2>Dataansvarlig</h2>
      <p>
        {COMPANY.name} er dataansvarlig for de oplysninger, du giver på{" "}
        {SITE.domain}. Har du spørgsmål, eller vil du bruge dine rettigheder,
        så kontakt os:
      </p>
      <CompanyDetails />

      <h2>Hvilke oplysninger vi indsamler</h2>
      <h3>Når du udfylder formularen</h3>
      <ul>
        <li>
          <strong>Kontaktoplysninger:</strong> navn, e-mail, telefonnummer,
          adresse, postnummer, by og fødselsår, og om du er registreret i RKI
          (det spørger selskaberne altid om).
        </li>
        <li>
          <strong>Oplysninger om det, der skal forsikres:</strong> de svar, du
          giver om fx din bil, bolig, rejser eller dyr, og hvilket selskab du
          er forsikret i i dag.
        </li>
        <li>
          <strong>Hvad fik dig til at søge tilbud</strong>, hvis du svarer på
          det (fx at du har købt bolig eller flytter sammen med nogen). Det er
          frivilligt.
        </li>
        <li>
          <strong>Oplysninger fra offentlige registre:</strong> skriver du en
          nummerplade, henter vi bilens data (fx mærke, model og motor) i
          Motorregistret. Vælger du en adresse, henter vi boligens data (fx
          areal, byggeår og tagtype) i BBR.
        </li>
        <li>
          <strong>Dine samtykker:</strong> hvilke samtykker du har givet,
          hvornår, og den præcise tekst, du sagde ja til. Vi gemmer også din
          IP-adresse, din browsertype og den side, du gav samtykket på. Det
          bruger vi kun til at dokumentere samtykket.
        </li>
      </ul>
      <p>
        Vi spørger ikke om dit helbred eller andre følsomme oplysninger. Hvis
        et forsikringsselskab har brug for det, spørger det dig selv.
      </p>
      <h3>Når du besøger siden</h3>
      <ul>
        <li>
          Dit valg i cookiebanneret.
        </li>
        <li>
          Siger du ja til marketingcookies: Metas cookies (<code>_fbp</code>{" "}
          og <code>_fbc</code>), som vi gemmer sammen med din forespørgsel.
          Læs mere i vores <Link href="/cookiepolitik">cookiepolitik</Link>.
        </li>
        {STATISTICS_ENABLED ? (
          <li>
            Siger du ja til statistik: hvordan du bruger siden (klik, scroll,
            hvilke sider du ser, din browser og enhed) via Microsoft Clarity.
            Det, du skriver eller vælger i formularen, og din kvittering bliver
            skjult og sendes ikke til Microsoft.
          </li>
        ) : null}
        <li>
          Hvilken annonce eller side du kom fra (kampagneoplysninger i
          linket, fx <code>utm_campaign</code> og <code>fbclid</code>).
          Siger du ja til marketingcookies, gemmer vi dem i din browsers
          sessionStorage, så de følger med, hvis du genindlæser siden eller
          går videre i samme fane. De slettes, når du lukker fanen, eller
          hvis du afviser eller trækker marketingcookies tilbage. Vi gemmer
          dem også sammen med din forespørgsel, så vi kan se, hvilke
          annoncer der giver forespørgsler.
        </li>
        <li>
          Dine svar og kontaktoplysninger gemmes midlertidigt i din egen
          browser, mens du udfylder formularen, så du ikke skal udfylde dem
          igen, hvis du går tilbage eller genindlæser siden. Samtykker og
          medlemskab af fagforening gemmes ikke. Det slettes, når du sender
          formularen eller lukker fanen.
        </li>
      </ul>

      <h2>Hvorfor vi behandler oplysningerne</h2>
      <ol>
        <li>
          <strong>For at sende din forespørgsel til forsikringsselskaber og
          forsikringsformidlere</strong>
          , så de kan kontakte dig med tilbud. Det sker på grundlag af dit
          samtykke (databeskyttelsesforordningens artikel 6, stk. 1, litra a).
        </li>
        <li>
          <strong>For at kunne dokumentere dit samtykke.</strong> Det er
          nødvendigt for at overholde reglerne (artikel 6, stk. 1, litra c, og
          vores legitime interesse efter litra f).
        </li>
        <li>
          <strong>For at sende dig nyheder, gode råd og tilbud om forsikring
          på e-mail og SMS og ringe til dig om det</strong>, hvis du har sagt
          ja til det (artikel 6, stk. 1, litra a, og markedsføringslovens §
          10). Det samtykke er frivilligt og adskilt fra samtykket til at
          blive kontaktet med tilbud.
        </li>
        <li>
          <strong>For at måle og forbedre vores annoncer på Facebook og
          Instagram{GOOGLE_ADS_ENABLED ? " og på Google" : ""}</strong>, hvis du
          har sagt ja til marketingcookies (artikel 6, stk. 1, litra a). Se{" "}
          {GOOGLE_ADS_ENABLED
            ? "afsnittene om Meta og Google Ads"
            : "afsnittet om Meta"}{" "}
          nedenfor.
        </li>
        {STATISTICS_ENABLED ? (
          <li>
            <strong>For at se, hvordan siden bliver brugt, og gøre den
            bedre</strong>, hvis du har sagt ja til statistik (artikel 6, stk.
            1, litra a). Se afsnittet om Microsoft Clarity nedenfor.
          </li>
        ) : null}
        <li>
          <strong>For at forbedre kvaliteten af vores tjeneste.</strong>{" "}
          Vores partnere fortæller os, hvordan det gik med din
          forespørgsel (fx om de fik kontakt med dig, eller om du fik et
          tilbud). Det sker på grundlag af vores legitime interesse i at
          forbedre tjenesten (artikel 6, stk. 1, litra f).
        </li>
        <li>
          <strong>For at sende dig en kvittering.</strong> Når du har sendt
          formularen, får du en kvittering på e-mail med dit referencenummer og
          de oplysninger, selskaberne kontakter dig på, og en SMS om, at vi
          har modtaget din forespørgsel, og hvem der kontakter dig. SMS&apos;en
          er en servicebesked, ikke markedsføring. Det sker på grundlag
          af vores legitime interesse i, at du kan se og rette, hvad du har
          sendt (artikel 6, stk. 1, litra f).
        </li>
        <li>
          <strong>For at følge op på din forespørgsel.</strong> Et par dage
          efter spørger vi dig på e-mail eller SMS, om selskaberne har
          kontaktet dig, og hvor tilfreds du er. Svarer du, at ingen har
          kontaktet dig, kan vi ringe til dig for at hjælpe. Det sker på
          grundlag af vores legitime interesse i at sikre, at tjenesten
          virker (artikel 6, stk. 1, litra f). Du kan altid sige fra.
        </li>
        <li>
          <strong>For at beskytte siden mod misbrug</strong>, fx automatiske
          forespørgsler fra robotter (artikel 6, stk. 1, litra f).
        </li>
      </ol>

      <h2>Hvem vi deler oplysningerne med</h2>
      <h3>Forsikringsselskaber og forsikringsformidlere</h3>
      <p>
        Med dit samtykke sender vi din forespørgsel til op til 3 af de
        forsikringsselskaber og forsikringsformidlere (fx forsikringsmæglere og
        -agenter) på vores <Link href="/partnere">partnerliste</Link>, som
        tilbyder de forsikringer, du har valgt. De er selv dataansvarlige for de
        oplysninger, de modtager, og behandler dem efter deres egen
        privatlivspolitik.
      </p>
      <h3>Meta (Facebook og Instagram)</h3>
      <p>
        Siger du ja til marketingcookies, sender vi besked til Meta Platforms
        Ireland Ltd., når du har sendt en forespørgsel, og senere, hvis
        forespørgslen førte til kontakt, et tilbud eller et køb. Vi sender din
        e-mail, dit telefonnummer, dit navn, postnummer og by i hashet form
        (omdannet til en kode, så de ikke kan læses direkte), din IP-adresse, din browsertype og
        Metas cookie-id&apos;er. Vi sender aldrig dine svar om forsikringerne.
        For at kunne sende de senere beskeder gemmer vi din IP-adresse, din
        browsertype og adressen på den side, du sendte forespørgslen fra,
        sammen med forespørgslen. Meta bruger oplysningerne til at måle og forbedre vores annoncer. Vi og
        Meta er fælles dataansvarlige for indsamlingen og overførslen. Læs
        mere i{" "}
        <a href="https://www.facebook.com/privacy/policy" rel="noopener noreferrer">
          Metas privatlivspolitik
        </a>
        .
      </p>
      <p>
        Med samme samtykke får Meta også besked, når du ser en side eller et
        trin i formularen: sidens adresse, din IP-adresse, din browsertype og
        Metas cookie-id&apos;er. Beskeden sendes både fra din browser og fra
        vores server, så den også kommer frem, hvis din browser blokerer
        Metas kode.
      </p>
      {GOOGLE_ADS_ENABLED ? (
        <>
          <h3>Google Ads</h3>
          <p>
            Siger du ja til marketingcookies, bruger vi Google Ads fra Google
            Ireland Ltd. til at måle, om vores annoncer på Google virker. Google
            får besked, når du ser en side, og når du har sendt en forespørgsel:
            sidens adresse, din IP-adresse, din browsertype, Googles
            cookie-id&apos;er, et nummer for forespørgslen og en værdi, vi selv
            har sat. Vi sender ikke dit navn, din e-mail, dit telefonnummer
            eller dine svar til Google. Læs mere i{" "}
            <a href="https://policies.google.com/privacy" rel="noopener noreferrer">
              Googles privatlivspolitik
            </a>
            .
          </p>
        </>
      ) : null}
      {STATISTICS_ENABLED ? (
        <>
          <h3>Microsoft Clarity</h3>
          <p>
            Siger du ja til statistik, bruger vi Microsoft Clarity fra
            Microsoft Ireland Operations Ltd. Clarity registrerer, hvordan du
            bruger siden: klik, scroll, hvilke sider du ser, din browser,
            enhed og omtrentlige placering ud fra IP-adressen. Det, du skriver
            eller vælger i formularen, og din kvittering bliver skjult i din
            browser og sendes ikke til Microsoft. Vi bruger det kun til at
            finde og rette det, der gør siden svær at bruge. Clarity må ikke
            dele oplysningerne med Microsoft Advertising. Læs mere i{" "}
            <a href="https://privacy.microsoft.com/privacystatement" rel="noopener noreferrer">
              Microsofts privatlivspolitik
            </a>
            .
          </p>
        </>
      ) : null}
      <h3>Databehandlere</h3>
      <p>
        Vi bruger leverandører, der behandler oplysninger på vores vegne og
        efter vores instruks:
      </p>
      <ul>
        <li>
          <strong>Supabase</strong>: database. Oplysningerne gemmes i EU
          (Frankfurt).
        </li>
        <li>
          <strong>Vercel</strong>: drift af hjemmesiden. Serverne, der
          behandler din forespørgsel, står i EU (Frankfurt).
        </li>
        <li>
          <strong>Simply.com</strong>: vores e-mail. Bruges, når vi sender din
          forespørgsel til en partner på e-mail, når vi sender dig en
          kvittering, og når du skriver til os.
          Serverne står i Danmark.
        </li>
        <li>
          <strong>MotorAPI</strong>: opslag af nummerplader. MotorAPI ser kun
          nummerpladen, ikke hvem du er.
        </li>
        <li>
          <strong>GoHighLevel</strong>: vores kundesystem til opfølgning på
          e-mail, SMS og telefon. Får hele din forespørgsel (kontaktoplysninger,
          adresse, fødselsår, svaret om RKI og dine svar i formularen), så vi
          kan hjælpe dig, hvis noget går galt. Slettes efter samme frister som
          hos os.
        </li>
      </ul>
      <p>
        Adresser og boligdata slår vi op i de offentlige registre via
        Datafordeleren, som drives af den danske stat.
      </p>

      <h2>Overførsel til lande uden for EU</h2>
      <p>
        Supabase, Vercel, Meta{GOOGLE_ADS_ENABLED ? ", Google" : ""}{STATISTICS_ENABLED ? ", GoHighLevel og Microsoft" : " og GoHighLevel"} er en del af koncerner med hovedsæde i USA, og
        oplysninger kan derfor blive overført dertil, fx ved support og
        drift. GoHighLevel gemmer oplysningerne i USA. Overførslen sker på
        grundlag af EU-Kommissionens afgørelse om EU-US Data Privacy Framework
        eller EU-Kommissionens standardkontraktbestemmelser.
      </p>

      <h2>Hvor længe vi gemmer oplysningerne</h2>
      <p>Vi sletter automatisk, hver dag:</p>
      <ul>
        <li>
          Din forespørgsel sletter vi {RETENTION.answersMonths} måneder efter,
          at du sendte den: dine svar, din adresse, dit fødselsår, dit svar om
          RKI, og det, vi har gemt til Meta (cookie-id&apos;er, IP-adresse og
          browsertype).
        </li>
        <li>
          Dit navn, din e-mail og dit telefonnummer gemmer vi sammen med dine
          samtykker som dokumentation for, hvem der har givet samtykke til
          hvad. Det gælder også den IP-adresse, den browsertype og den side, der
          hører til samtykket. Det sletter vi efter {RETENTION.consentProofYears} år.
        </li>
        <li>
          Har du sagt ja til markedsføring, bruger vi din e-mail og dit
          telefonnummer til det, indtil du afmelder dig, dog højst i {RETENTION.consentProofYears} år.
        </li>
      </ul>

      <h2>Dine rettigheder</h2>
      <p>Du har ret til at:</p>
      <ul>
        <li>få indsigt i de oplysninger, vi har om dig</li>
        <li>få forkerte oplysninger rettet</li>
        <li>få dine oplysninger slettet</li>
        <li>få behandlingen begrænset</li>
        <li>få dine oplysninger udleveret i et almindeligt format (dataportabilitet)</li>
        <li>gøre indsigelse mod behandling, der sker på grundlag af vores legitime interesse</li>
        <li>
          trække dit samtykke tilbage når som helst. Det påvirker ikke
          lovligheden af den behandling, der skete, før du trak det tilbage.
        </li>
      </ul>
      <p>
        Skriv til <a href={`mailto:${SITE.email}`}>{SITE.email}</a>, så svarer
        vi hurtigst muligt og senest inden for en måned. Vil du trække dit
        samtykke til vores partnere tilbage, giver vi også selskaberne og
        formidlerne besked. Dit samtykke til cookies kan du ændre under
        &quot;Cookieindstillinger&quot; nederst på siden.
      </p>

      <h2>Klage</h2>
      <p>
        Du kan klage over vores behandling af dine oplysninger til
        Datatilsynet,{" "}
        <a href="https://www.datatilsynet.dk" rel="noopener noreferrer">
          datatilsynet.dk
        </a>
        .
      </p>

      <h2>Ændringer</h2>
      <p>
        Vi opdaterer privatlivspolitikken, når vi ændrer, hvordan vi behandler
        oplysninger. Datoen øverst viser, hvornår den sidst blev ændret.
      </p>
    </ContentPage>
  );
}
