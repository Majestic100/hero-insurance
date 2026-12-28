import Link from "next/link";

import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { CompanyDetails } from "@/components/marketing/company-details";
import { ContentPage } from "@/components/marketing/content-page";
import { CtaBand } from "@/components/marketing/cta-band";
import { ADJUST_IN_FORM } from "@/components/marketing/quote-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { GUIDE_HUB } from "@/config/guides";
import { describePartners, PARTNERS } from "@/config/partners";
import { COMPANY, SITE } from "@/config/site";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { aboutPageSchema } from "@/lib/seo/structured-data";

const PATH = "/om-os";
const HEADING = `Om ${SITE.name}`;
const DESCRIPTION = `${SITE.name} drives af ${COMPANY.name} i Aarhus. Læs, hvordan tjenesten er finansieret, hvordan vi laver vores guides, og hvem der får dine oplysninger.`;

export const metadata = pageMetadata({
  path: PATH,
  title: `Om os: ${COMPANY.name} bag ${SITE.name}`,
  brandInTitle: false,
  description: DESCRIPTION,
});

/** Danish publishers the guides build on. They neither work with us nor recommend us. */
const GUIDE_SOURCES = [
  { label: "Forsikringsoplysningen", href: "https://forsikringsoplysningen.dk/" },
  { label: "Konkurrence- og Forbrugerstyrelsen", href: "https://kfst.dk/" },
  { label: "Bolius", href: "https://www.bolius.dk/" },
  { label: "FDM", href: "https://fdm.dk/" },
  { label: "borger.dk", href: "https://www.borger.dk/" },
];

/**
 * Who runs the site, how it earns money and how the guides are made. The
 * ids are linked from elsewhere: the byline on every guide leads to
 * #redaktionelle-principper. That section is a promise about how we work,
 * so change it if the way of working changes.
 */
export default function AboutPage() {
  const partners = describePartners();
  const mail = <a href={`mailto:${SITE.email}`}>{SITE.email}</a>;

  return (
    <ContentPage
      title={HEADING}
      breadcrumbs={<Breadcrumbs crumbs={[{ path: PATH, label: "Om os" }]} />}
      intro={
        <p>
          {SITE.name} er en gratis tjeneste til private, som drives af{" "}
          {COMPANY.name} i Aarhus. Du udfylder én formular, og med dit samtykke
          sender vi din forespørgsel videre til en partner, der kontakter dig
          med et tilbud på dine forsikringer. Du vælger selv, om du vil tage
          imod det.
        </p>
      }
      after={
        <CtaBand
          title="Få tilbud på dine forsikringer"
          text={`Gratis og uforpligtende. ${ADJUST_IN_FORM}`}
        />
      }
    >
      <JsonLd data={aboutPageSchema({ path: PATH, name: HEADING, description: DESCRIPTION })} />

      <h2 id="hvem-staar-bag">Hvem står bag</h2>
      <p>
        {SITE.name} drives af {COMPANY.name} i Aarhus. {COMPANY.name} er
        dataansvarlig for de oplysninger, du giver på {SITE.domain}.
      </p>
      <CompanyDetails />
      <p>
        Se alle måder at <Link href="/kontakt">kontakte os</Link>.
      </p>

      <h2>Vores mission</h2>
      <p>
        Vi vil ændre den måde, danskerne får tilbud på forsikringer. Du har
        ret til at kende dine muligheder, men mange bliver hængende i den
        samme forsikring i årevis, fordi det tager tid at ringe rundt og
        udfylde de samme oplysninger igen og igen.
      </p>

      <h2>Sådan virker tjenesten</h2>
      <p>
        Hos os udfylder du det hele én gang, og vi henter så meget som muligt
        i de offentlige registre for dig: boligens data i BBR og bilens data i
        Motorregistret.
      </p>
      <p>
        Vi sælger ikke forsikringer og giver ikke rådgivning om, hvilken
        forsikring du skal vælge. Vi viser ikke priser og sammenligner ikke
        selskaber eller produkter. Tilbud, priser og vilkår kommer fra
        forsikringsselskaberne og forsikringsformidlerne.
      </p>

      <h2 id="saadan-tjener-vi-penge">Sådan tjener vi penge</h2>
      <p>
        Det er gratis og uforpligtende for dig at bruge {SITE.name}. Vi får
        betaling fra forsikringsselskaberne og forsikringsformidlerne for at
        sende forespørgsler videre. Du er ikke forpligtet til at tage imod et
        tilbud, og der indgås ingen aftale, før du selv accepterer et tilbud
        fra et selskab eller en formidler.
      </p>
      <p>
        {PARTNERS.length > 0 && (
          <>
            I øjeblikket viser vores partnerliste {partners.count}:{" "}
            {partners.names}.{" "}
          </>
        )}
        Se <Link href="/partnere">vores partnere</Link>, og læs mere i vores{" "}
        <Link href="/betingelser">betingelser</Link>.
      </p>

      <h2 id="redaktionelle-principper">Sådan laver vi vores guides</h2>
      <p>
        Vores guides er udgivet af Redaktionen hos {SITE.name}. De giver
        generel information om forsikringer og erstatter ikke personlig
        rådgivning eller dit forsikringsselskabs betingelser.
      </p>
      <ul>
        <li>
          Vi bygger vores guides på danske kilder som{" "}
          {GUIDE_SOURCES.map(({ label, href }, index) => (
            <span key={href}>
              {index > 0 && (index === GUIDE_SOURCES.length - 1 ? " og " : ", ")}
              <a href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            </span>
          ))}
          .
        </li>
        <li>
          Vi tjekker fakta, tal og regler i kilderne, før en guide udgives, og
          angiver kilderne på siden.
        </li>
        <li>
          Vi skriver på hver guide, hvornår den sidst er opdateret, og retter
          fejl, når vi bliver opmærksomme på dem.
        </li>
        <li>
          Vi sælger ikke placeringer i vores guides og kårer ikke betalte
          &quot;bedste&quot; eller &quot;billigste&quot; forsikringsselskaber.
        </li>
        <li>
          Dækning og vilkår varierer mellem selskaber, så læs altid
          betingelserne for det konkrete tilbud.
        </li>
      </ul>
      <p>
        Har du fundet en fejl i en guide? Skriv til {mail} eller brug{" "}
        <Link href="/kontakt">kontaktsiden</Link>. Du kan også se{" "}
        <Link href={GUIDE_HUB.path}>alle vores guides</Link>.
      </p>

      <h2>Dine oplysninger</h2>
      <p>
        Vi spørger kun om det, selskaberne skal bruge for at give dig en pris,
        og aldrig om dit helbred. Vi sender kun dine oplysninger til de
        selskaber på vores <Link href="/partnere">partnerliste</Link>, og kun
        når du har givet samtykke. Læs mere i vores{" "}
        <Link href="/privatlivspolitik">privatlivspolitik</Link>.
      </p>
      <p>
        Du kan læse den præcise samtykketekst på{" "}
        <Link href="/samtykke">Samtykke</Link>. Vil du trække dit samtykke
        tilbage, så skriv til {mail}.
      </p>
      <p>
        Er du et forsikringsselskab eller en forsikringsformidler?{" "}
        <Link href="/bliv-partner">Bliv partner</Link>.
      </p>
    </ContentPage>
  );
}
