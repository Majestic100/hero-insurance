import Link from "next/link";

import { ContentPage } from "@/components/marketing/content-page";
import { GOOGLE_ADS_ENABLED, STATISTICS_ENABLED } from "@/lib/tracking/consent";
import { pageMetadata } from "@/lib/seo/page-metadata";

export const metadata = pageMetadata({
  path: "/cookiepolitik",
  title: "Cookiepolitik",
  description: "Hvilke cookies vi bruger, og hvordan du ændrer dit valg.",
});

type CookieRow = {
  name: string;
  provider: string;
  purpose: string;
  duration: string;
};

/** Keep in sync with src/lib/tracking (consent cookie, Meta ids). */
const NECESSARY: CookieRow[] = [
  {
    name: "hi_consent",
    provider: "Os",
    purpose: "Husker dit valg i cookiebanneret.",
    duration: "6 måneder",
  },
  {
    name: "Formularkladde (sessionStorage)",
    provider: "Os",
    purpose:
      "Gemmer dine svar og kontaktoplysninger i din browser, mens du udfylder formularen, så du ikke skal udfylde dem igen, hvis du går tilbage, besøger en anden side eller genindlæser. Samtykker og medlemskab af fagforening gemmes ikke. Oplysningerne forlader ikke din browser, før du sender formularen.",
    duration: "Til du sender formularen eller lukker fanen",
  },
  {
    name: "Vercel BotID",
    provider: "Vercel",
    purpose: "Beskytter formularen mod automatiske forespørgsler fra robotter.",
    duration: "Under besøget",
  },
];

/** Only listed while Microsoft Clarity is on (NEXT_PUBLIC_CLARITY_PROJECT_ID). */
const STATISTICS: CookieRow[] = [
  {
    name: "_clck",
    provider: "Microsoft Clarity",
    purpose: "Genkender din browser, så vi kan se, hvordan siden bliver brugt over flere besøg.",
    duration: "1 år",
  },
  {
    name: "_clsk",
    provider: "Microsoft Clarity",
    purpose: "Samler de sider, du ser under ét besøg, til én optagelse.",
    duration: "1 dag",
  },
];

const MARKETING: CookieRow[] = [
  {
    name: "Kampagne (sessionStorage)",
    provider: "Os",
    purpose:
      "Husker, hvilken annonce du kom fra (utm-parametre, fbclid og den første side), så det stadig gælder, hvis du genindlæser siden. Kun når du har sagt ja til marketing. Slettes, hvis du afviser eller trækker samtykket tilbage.",
    duration: "Til du lukker fanen",
  },
  {
    name: "_fbp",
    provider: "Meta",
    purpose: "Genkender din browser, så vi kan måle, om vores annoncer virker.",
    duration: "90 dage",
  },
  {
    name: "_fbc",
    provider: "Meta",
    purpose: "Husker, at du kom fra en annonce på Facebook eller Instagram.",
    duration: "90 dage",
  },
];

/** Only listed while Google Ads is on (NEXT_PUBLIC_GOOGLE_ADS_ID). */
const GOOGLE_ADS: CookieRow[] = [
  {
    name: "_gcl_aw",
    provider: "Google Ads",
    purpose: "Husker, at du kom fra en annonce på Google.",
    duration: "90 dage",
  },
  {
    name: "_gcl_au",
    provider: "Google Ads",
    purpose: "Genkender din browser, så vi kan måle, om vores annoncer på Google virker.",
    duration: "90 dage",
  },
];

/** One card per cookie: a table is too cramped at 375px. */
function CookieTable({ rows }: { rows: CookieRow[] }) {
  return (
    <dl className="space-y-3">
      {rows.map((row) => (
        <div key={row.name} className="rounded-lg border p-4 text-sm">
          <dt className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="font-mono font-semibold">{row.name}</span>
            <span className="text-muted-foreground">
              {row.provider} · {row.duration}
            </span>
          </dt>
          <dd className="mt-2">{row.purpose}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function CookiePolicyPage() {
  return (
    <ContentPage
      title="Cookiepolitik"
      // Campaign parameters in sessionStorage (2026-12-18). The Clarity
      // sections still show only while Clarity is on.
      updated={GOOGLE_ADS_ENABLED ? "30. december 2026" : "18. december 2026"}
      intro={
        <p>
          Cookies er små filer, som hjemmesider gemmer i din browser. Vi
          bruger så få som muligt, og{" "}
          {STATISTICS_ENABLED ? "statistik- og marketingcookies" : "marketingcookies"}{" "}
          kun, hvis du siger ja.
        </p>
      }
    >
      <h2>Nødvendige</h2>
      <p>
        Får siden og formularen til at virke. De kræver ikke samtykke, og du
        kan ikke fravælge dem.
      </p>
      <CookieTable rows={NECESSARY} />

      {STATISTICS_ENABLED ? (
        <>
          <h2>Statistik</h2>
          <p>
            Bruges kun, hvis du siger ja til statistik. Microsoft Clarity viser
            os, hvordan siden bliver brugt: hvor der bliver klikket og scrollet,
            og optagelser af besøg, så vi kan finde det, der driller. Det, du
            skriver eller vælger i formularen, og din kvittering bliver skjult
            og sendes ikke til Microsoft. Siger du nej, indlæser vi slet ikke
            Clarity. Microsofts egen kode kan også sætte cookies på Microsofts
            domæner; læs mere i{" "}
            <a href="https://learn.microsoft.com/en-us/clarity/setup-and-installation/cookie-list" rel="noopener noreferrer">
              Microsofts liste over Clarity-cookies
            </a>
            .
          </p>
          <CookieTable rows={STATISTICS} />
        </>
      ) : null}

      <h2>Marketing</h2>
      <p>
        {STATISTICS_ENABLED
          ? "Bruges kun, hvis du siger ja til marketing. Siger du nej, indlæser vi slet ikke Metas kode."
          : <>Bruges kun, hvis du trykker &quot;Accepter&quot;. Trykker du &quot;Afvis&quot;, indlæser vi slet ikke Metas kode.</>} Metas egen kode
        kan også sætte cookies på Metas domæner, fx <code>fr</code>; læs mere
        i{" "}
        <a href="https://www.facebook.com/privacy/policies/cookies/" rel="noopener noreferrer">
          Metas cookiepolitik
        </a>
        .
      </p>
      {GOOGLE_ADS_ENABLED ? (
        <p>
          Det samme gælder Googles kode, som måler vores annoncer på Google.
          Den kan også sætte cookies på Googles domæner; læs mere i{" "}
          <a href="https://policies.google.com/technologies/cookies" rel="noopener noreferrer">
            Googles oversigt over cookies
          </a>
          .
        </p>
      ) : null}
      <CookieTable rows={GOOGLE_ADS_ENABLED ? [...MARKETING, ...GOOGLE_ADS] : MARKETING} />

      <h2>Sådan ændrer du dit valg</h2>
      <p>
        Tryk på &quot;Cookieindstillinger&quot; nederst på siden. Du kan også
        slette cookies i din browser. Læs mere om, hvordan vi bruger
        oplysningerne, i vores{" "}
        <Link href="/privatlivspolitik">privatlivspolitik</Link>.
      </p>
    </ContentPage>
  );
}
