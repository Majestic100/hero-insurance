import { GUIDE_HUB, GUIDE_PAGES } from "@/config/guides";
import { LANDING_PAGE_LIST, landingPageLabel } from "@/config/landing-pages";
import { COMPANY, SITE, SITE_URL } from "@/config/site";

/**
 * /llms.txt: a short summary for AI assistants, built from the same config
 * as the pages. Same rules as the copy (CLAUDE.md rule 7): a service that
 * passes a request on, no advice, prices or rankings.
 */
export function GET() {
  const link = (label: string, path: string, note?: string) =>
    `- [${label}](${SITE_URL}${path})${note ? `: ${note}` : ""}`;

  const body = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.name} er en gratis dansk tjeneste til private. Du udfylder én formular og får tilbud fra forsikringsselskaber og formidlere. Det er uforpligtende, og du vælger selv, om du vil tage imod et tilbud.`,
    "",
    `Tjenesten sender kun forespørgslen videre til de partnere, brugeren giver samtykke til. Den sælger ikke forsikringer, giver ikke råd om valg af forsikring og viser ikke priser. Bag tjenesten står ${COMPANY.name} i Aarhus${COMPANY.cvr ? `, CVR ${COMPANY.cvr}` : ""}.`,
    "",
    "## Få tilbud",
    link("Få tilbud på dine forsikringer", "/tilbud", "formularen, hvor du vælger en eller flere forsikringer"),
    "",
    "## Forsikringer",
    ...LANDING_PAGE_LIST.map((page) =>
      link(landingPageLabel(page), page.path, page.metaDescription),
    ),
    "",
    "## Guides",
    link(
      "Alle guides om forsikring",
      GUIDE_HUB.path,
      "oversigt over guides og sider om forsikring ved køb og salg af bolig, bilkøb, flytning, børn, cykel og skader, og fakta om forsikringsselskaber",
    ),
    ...GUIDE_PAGES.map((page) => link(page.label, page.path)),
    "",
    "## Om tjenesten",
    link("Om os", "/om-os"),
    link("Vores partnere", "/partnere", "hvem der kan modtage din forespørgsel"),
    link("Privatlivspolitik", "/privatlivspolitik"),
    link("Kontakt", "/kontakt"),
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
