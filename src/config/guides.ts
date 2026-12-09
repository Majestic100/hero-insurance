/**
 * Marketing pages that are not about one insurance type: funnels by
 * awareness stage (ICP doc, 2026-12-08). Listed in the footer and the
 * sitemap. Keep the copy within CLAUDE.md rule 7: general information, no
 * advice on what to choose, no rankings or comparisons of insurers.
 */
export const GUIDE_PAGES = [
  { path: "/guide/hvornaar-skifte-forsikring", label: "Hvornår skal du skifte forsikring?" },
  { path: "/forsikringen-er-steget", label: "Er din forsikring steget?" },
  { path: "/guide/tid-til-nye-tilbud", label: "Tid til nye tilbud?" },
  // Life events (config/life-events.ts). Paths kept in sync by seo.test.ts.
  { path: "/forsikring-ved-boligkoeb", label: "Har du købt bolig?" },
  { path: "/forsikring-til-ny-bil", label: "Har du købt bil?" },
  { path: "/forsikring-ved-sammenflytning", label: "Flytter I sammen?" },
] as const;

/**
 * The source of the market facts on the guide pages. Quote it as written
 * in the report and its press slides; never turn the averages into a
 * promise about one person's saving.
 */
export const KFST_REPORT = {
  title: "Konkurrencen på markedet for skadesforsikringer til private",
  publisher: "Konkurrence- og Forbrugerstyrelsen",
  date: "april 2025",
  href: "https://kfst.dk/media/r1bjfolm/20250401-konkurrencen-paa-markedet-for-skadesforsikringer-til-private.pdf",
} as const;
