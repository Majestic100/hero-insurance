import type { InsuranceType } from "@/config/forms/insurance-types";
import type { PristjekType } from "@/config/pristjek-ranges";

/**
 * Landing pages for paid traffic (Meta and Google, owner, 2026-12-30):
 * /lp/<slug>. One start field at the top, then one question per screen,
 * instead of choosing between 13 types on /tilbud. The questions come from
 * the form config (src/config/forms), never from here.
 *
 * All of them are noindex and not in the sitemap, so they do not compete
 * with the search pages (/bilforsikring and so on). Copy rules: CLAUDE.md
 * rule 7, and savings figures only from src/config/site.ts.
 */

/**
 * The first step: a field that follows from the primary type, choosing the
 * insurances, one tap that picks another page's flow, or the price check.
 */
export type LpStart = "plate" | "address" | "choose" | "pick" | "price";

/** The pages whose questions an entry page (start "pick" or "price") can lead into. */
export type LpFlowKey = PristjekType | "saml";

export type LpBundle = {
  type: InsuranceType;
  /** Yes/no question shown after the previous insurance. */
  question: string;
};

export type LpChoice = { type: InsuranceType; label: string };

/** Another insurance in the same request, about the same home. */
export type LpAlso = {
  type: InsuranceType;
  /** Answers that are the same as the primary insurance's, so never asked. */
  same: readonly string[];
};

export type LpPage = {
  slug: string;
  /** The insurance the page is about; its questions come first. Not with start "choose". */
  primary?: InsuranceType;
  /**
   * With start "choose": pick one or more, asked about in this order. House
   * before contents, so the house's address can be reused for the contents.
   */
  choices?: readonly LpChoice[];
  /** Offered one at a time after the primary one. */
  bundles: readonly LpBundle[];
  /** Always asked for together with the primary insurance. */
  also?: LpAlso;
  /** With start "pick" or "price": the flows to choose between. No primary then. */
  entries?: readonly { flow: LpFlowKey; label: string }[];
  /** Answers that follow from the page itself, so never asked. */
  presets?: Readonly<Partial<Record<InsuranceType, Readonly<Record<string, string>>>>>;
  /** Optional questions that make no sense here, as "<type>.<field>". */
  skip?: readonly string[];
  /** Overrides LP_WHY on this page. */
  why?: Readonly<Record<string, string>>;
  start: LpStart;
  /** One promise, for the one insurance. */
  title: string;
  subtitle: string;
  /** Button under the start field. */
  startButton: string;
};

export const LP_PAGES = {
  bil: {
    slug: "bil",
    primary: "car",
    bundles: [
      {
        type: "home_contents",
        question: "Vil du også tjekke, om du kan spare ved at samle bil og indbo?",
      },
    ],
    start: "plate",
    title: "Få tilbud på din bilforsikring",
    subtitle: "Skriv din nummerplade, så finder vi bilen for dig.",
    startButton: "Find min bil",
  },
  hus: {
    slug: "hus",
    primary: "house",
    bundles: [{ type: "home_contents", question: "Vil du også have tilbud på indbo?" }],
    start: "address",
    title: "Få tilbud på din husforsikring",
    subtitle: "Skriv husets adresse, så henter vi boligens data for dig.",
    startButton: "Find mit hus",
  },
  indbo: {
    slug: "indbo",
    primary: "home_contents",
    bundles: [
      {
        type: "car",
        question: "Vil du også tjekke, om du kan spare ved at samle indbo og bil?",
      },
    ],
    start: "address",
    title: "Få tilbud på din indboforsikring",
    subtitle: "Skriv din adresse, så henter vi boligens data for dig.",
    startButton: "Find min bolig",
  },
  saml: {
    slug: "saml",
    // Not everyone has a car, so the visitor picks (owner, 2026-12-30).
    choices: [
      { type: "car", label: "Bil" },
      { type: "house", label: "Hus" },
      { type: "home_contents", label: "Indbo" },
    ],
    bundles: [],
    start: "choose",
    title: "Få tilbud på dine forsikringer samlet",
    subtitle: "Vælg en eller flere forsikringer.",
    startButton: "Fortsæt",
  },
  prisstigning: {
    slug: "prisstigning",
    entries: [
      { flow: "bil", label: "Bil" },
      { flow: "hus", label: "Hus" },
      { flow: "indbo", label: "Indbo" },
      { flow: "saml", label: "Samlet pakke" },
    ],
    bundles: [],
    start: "pick",
    title: "Er din forsikring steget?",
    subtitle: "Få 3 uforpligtende tilbud, og se, om du kan spare.",
    startButton: "",
  },
  elbil: {
    slug: "elbil",
    primary: "car",
    bundles: [
      { type: "home_contents", question: "Vil du også have tilbud på indbo?" },
      { type: "house", question: "Vil du også have tilbud på hus?" },
    ],
    presets: { car: { fuelType: "electric" } },
    // Facts from /elbilforsikring, as questions to ask: cover varies.
    why: {
      "car.coverage":
        "Kasko dækker skader på din egen bil. Spørg selskaberne, hvilke skader på batteriet der er med, og om vejhjælp dækker et tomt batteri.",
    },
    start: "plate",
    title: "Betaler du for meget for din elbilforsikring?",
    subtitle: "Få 3 tilbud på din elbil.",
    startButton: "Find min elbil",
  },
  huskoeb: {
    slug: "huskoeb",
    primary: "house",
    also: { type: "change_of_ownership", same: ["address", "buildYear", "livingArea"] },
    bundles: [
      { type: "home_contents", question: "Vil du også have tilbud på indbo?" },
      { type: "car", question: "Vil du også have tilbud på bil?" },
    ],
    presets: { change_of_ownership: { role: "buyer" } },
    // The visitor does not own the house yet, so there is nothing to switch from.
    skip: ["house.currentInsurer", "house.currentMonthlyPrice"],
    why: {
      "change_of_ownership.salePrice":
        "Selskaberne bruger boligens pris, når de laver et tilbud på ejerskifteforsikring.",
    },
    start: "address",
    title: "Skal du købe hus?",
    subtitle: "Få 3 tilbud på hus og ejerskifteforsikring.",
    startButton: "Find huset",
  },
  /** Not found on the live site until the ranges are filled in (pristjek-ranges.ts). */
  pristjek: {
    slug: "pristjek",
    entries: [
      { flow: "bil", label: "Bil" },
      { flow: "elbil", label: "Elbil" },
      { flow: "hus", label: "Hus" },
      { flow: "indbo", label: "Indbo" },
    ],
    bundles: [],
    start: "price",
    title: "Betaler du for meget?",
    subtitle: "Skriv, hvad du betaler i dag, og se et vejledende prisspænd.",
    startButton: "Tjek min pris",
  },
} as const satisfies Record<string, LpPage>;

export const LP_PAGE_LIST: readonly LpPage[] = Object.values(LP_PAGES);

export function lpPath(page: LpPage): string {
  return `/lp/${page.slug}`;
}

/** Stored with the lead and sent to GoHighLevel, e.g. "lp_bil". */
export function lpSlug(page: LpPage): string {
  return `lp_${page.slug}`;
}

/** The three reassurances under the start field. */
export const LP_TRUST_POINTS = [
  "Gratis og uforpligtende",
  "Op til 3 tilbud",
  "Du vælger selv, om du vil skifte",
] as const;

/**
 * "Hvorfor spørger vi?": one sentence, per "<insurance type>.<field>" or
 * contact field. Only general facts, no advice (rule 7). Fields not listed
 * show their own description from the form config, if they have one.
 */
export const LP_WHY: Readonly<Record<string, string>> = {
  "car.coverage": "Dækningen afgør, hvilke skader forsikringen gælder for, og har betydning for prisen.",
  "car.make": "Selskaberne bruger bilens mærke og model, når de beregner en pris.",
  "car.fuelType": "Drivmidlet er en af de oplysninger, selskaberne bruger om bilen.",
  "car.modelYear": "Bilens alder kan have betydning for prisen.",
  "car.currentInsurer": "Så ved selskaberne, hvor du er forsikret i dag, når de laver dit tilbud.",
  "car.currentMonthlyPrice": "Så kender selskaberne din nuværende pris, når de laver dit tilbud.",
  "house.houseType": "Hustypen er en af de oplysninger, selskaberne bruger til at beregne prisen.",
  "house.livingArea": "Husets størrelse har betydning for prisen.",
  "house.buildYear": "Husets alder kan have betydning for prisen.",
  "house.roofType": "Tagtypen har betydning for prisen, især ved stråtag.",
  "house.currentInsurer": "Så ved selskaberne, hvor du er forsikret i dag, når de laver dit tilbud.",
  "house.currentMonthlyPrice": "Så kender selskaberne din nuværende pris, når de laver dit tilbud.",
  "home_contents.residenceType": "Boligtypen er en af de oplysninger, selskaberne bruger til at beregne prisen.",
  "home_contents.livingArea": "Boligens størrelse kan have betydning for prisen.",
  "home_contents.householdSize": "En indboforsikring dækker normalt hele husstanden.",
  "home_contents.sumInsured": "Forsikringssummen er det højeste beløb, forsikringen kan dække.",
  "home_contents.currentInsurer": "Så ved selskaberne, hvor du er forsikret i dag, når de laver dit tilbud.",
  "home_contents.currentMonthlyPrice": "Så kender selskaberne din nuværende pris, når de laver dit tilbud.",
  birthYear: "Prisen på mange forsikringer afhænger af alder.",
  rkiRegistered:
    "Selskaberne spørger altid om det. Svarer du ja eller ved ikke, kan du stadig få tilbud.",
};
