import type { InsuranceType } from "@/config/forms/insurance-types";

/**
 * The checklist on /guide/forsikringstjek: which insurances the law
 * requires, and which are typically relevant, for the home, vehicles,
 * household and travels the visitor ticks. General information, never "you
 * should" (CLAUDE.md rule 7). The answers stay in the browser.
 *
 * Kept apart from the guide's own texts (config/guide-articles.ts), which
 * the browser does not need.
 */
export const HOMES = [
  { id: "owned", label: "Ejerbolig" },
  { id: "coop", label: "Andelsbolig" },
  { id: "rented", label: "Lejebolig" },
  { id: "holiday", label: "Sommerhus" },
] as const;

export const VEHICLES = [
  { id: "car", label: "Bil" },
  { id: "electric", label: "Elbil" },
  { id: "motorcycle", label: "MC, ATV eller knallert" },
  { id: "none", label: "Intet køretøj" },
] as const;

export const HOUSEHOLD = [
  { id: "children", label: "Børn" },
  { id: "partner", label: "Samlever" },
  { id: "pets", label: "Kæledyr" },
] as const;

export const TRAVELS = [
  { id: "europe", label: "Rejser i Europa" },
  { id: "world", label: "Rejser uden for Europa" },
] as const;

/** The section of the guide that lists every compulsory insurance, also the rare ones. */
export const REQUIRED_SECTION_ID = "lovpligtige";

type Id<Options extends readonly { id: string }[]> = Options[number]["id"];

export type CheckAnswers = {
  home?: Id<typeof HOMES>;
  vehicles: readonly Id<typeof VEHICLES>[];
  household: readonly Id<typeof HOUSEHOLD>[];
  /** Asked when there are pets. */
  dog?: boolean;
  travels: readonly Id<typeof TRAVELS>[];
};

export const NO_ANSWERS: CheckAnswers = { vehicles: [], household: [], travels: [] };

export type CheckItem = { title: string; text: string; path: string; linkLabel: string };

export type CheckResult = {
  /** Required by law. */
  required: CheckItem[];
  /** Voluntary, and typically relevant. */
  relevant: CheckItem[];
  /** Preselected in the form. */
  types: InsuranceType[];
};

const CONTENTS_TEXT: Record<Id<typeof HOMES>, string> = {
  owned: "Dækker dine ting, fx ved brand, vandskade og indbrud, og typisk også dit ansvar over for andre.",
  coop: "Dækker dine ting og typisk dit ansvar. Bygningen er som regel forsikret af andelsforeningen.",
  rented: "Dækker dine ting og typisk dit ansvar. Udlejers forsikring dækker kun bygningen.",
  holiday:
    "Tingene i sommerhuset er ofte ikke dækket af den almindelige indboforsikring. Spørg, hvordan de kan blive det.",
};

/** What the visitor's answers point to. */
export function checkInsurances({ home, vehicles, household, dog, travels }: CheckAnswers): CheckResult {
  const required: CheckItem[] = [];
  const relevant: CheckItem[] = [];
  const types = new Set<InsuranceType>();

  if (home) {
    types.add("home_contents");
    relevant.push({
      title: "Indboforsikring",
      text: CONTENTS_TEXT[home],
      path: "/indboforsikring",
      linkLabel: "Om indboforsikring",
    });
  }
  if (home === "owned") {
    types.add("house");
    relevant.push({
      title: "Husforsikring",
      text: "Er ikke et lovkrav, men har du lån i huset, kræver banken eller realkreditinstituttet stort set altid en brandforsikring. I en ejerlejlighed er bygningen som regel forsikret gennem ejerforeningen.",
      path: "/husforsikring",
      linkLabel: "Om husforsikring",
    });
  }
  if (home === "holiday") {
    types.add("holiday_home");
    relevant.push({
      title: "Fritidshusforsikring",
      text: "Dækker selve sommerhuset, fx ved brand, storm og skybrud. Lejer du huset ud, skal selskabet vide det.",
      path: "/fritidshusforsikring",
      linkLabel: "Om fritidshusforsikring",
    });
  }

  const vehicle = (type: InsuranceType, name: string, path: string, linkLabel: string, liability: string) => {
    types.add(type);
    required.push({ title: `Ansvarsforsikring til ${name}`, text: liability, path, linkLabel });
    relevant.push({
      title: `Kasko til ${name}`,
      text: "Er frivillig og dækker skader på dit eget køretøj, fx ved uheld eller tyveri. Har du lån i det, kan långiveren kræve kasko.",
      path,
      linkLabel,
    });
  };
  if (vehicles.includes("car")) {
    vehicle("car", "bilen", "/bilforsikring", "Om bilforsikring", "Dækker skader, som bilen laver på andre personer og deres ting.");
  }
  if (vehicles.includes("electric")) {
    vehicle("car", "elbilen", "/elbilforsikring", "Om elbilforsikring", "Kravet er det samme som for andre biler. Den dækker skader på andre personer og deres ting.");
  }
  if (vehicles.includes("motorcycle")) {
    vehicle(
      "motorcycle_atv_moped",
      "MC, ATV eller knallert",
      "/mc-forsikring",
      "Om MC-, ATV- og knallertforsikring",
      "Gælder motorcykel, knallert og en ATV med nummerplader. Den dækker skader på andre personer og deres ting.",
    );
  }

  if (household.includes("pets")) {
    types.add("pet");
    if (dog) {
      required.push({
        title: "Ansvarsforsikring til hunden",
        text: "Dækker skader, som hunden laver på andre. Den kan være med i indboforsikringen, men er det ikke altid.",
        path: "/dyreforsikring",
        linkLabel: "Om dyreforsikring",
      });
    }
    relevant.push({
      title: "Sygeforsikring til kæledyret",
      text: "Kan dække en del af regningen hos dyrlægen, når dyret bliver sygt eller kommer til skade.",
      path: "/dyreforsikring",
      linkLabel: "Om dyreforsikring",
    });
  }
  if (household.includes("children") || household.includes("partner")) {
    types.add("accident_health");
    relevant.push(
      {
        title: "Ulykkesforsikring",
        text: "Udbetaler et beløb, hvis en ulykke giver varigt mén. Den følger den enkelte person, også børn.",
        path: "/ulykkesforsikring",
        linkLabel: "Om ulykkesforsikring",
      },
      {
        title: "Eventuelt livsforsikring",
        text: "Udbetaler et beløb til de efterladte. Mange har allerede en gennem pensionen, og det kan du se på PensionsInfo.",
        path: "/livsforsikring",
        linkLabel: "Om livsforsikring",
      },
    );
  }
  if (travels.length > 0) {
    types.add("travel");
    relevant.push({
      title: "Rejseforsikring",
      text: travels.includes("world")
        ? "Det blå EU-sygesikringskort gælder kun i Europa, og uden for de lande er der ingen offentlig sygesikring på ferien. Se, om du allerede har rejsedækning gennem indboforsikringen eller et betalingskort, og hvilke lande den gælder i."
        : "Det blå EU-sygesikringskort dækker ikke hjemtransport. Se, om du allerede har rejsedækning gennem indboforsikringen eller et betalingskort.",
      path: "/rejseforsikring",
      linkLabel: "Om rejseforsikring",
    });
  }

  return { required, relevant, types: [...types] };
}

/** Ticks or unticks an option. "Intet køretøj" and the vehicles rule each other out. */
export function toggleVehicle(
  vehicles: CheckAnswers["vehicles"],
  id: Id<typeof VEHICLES>,
): CheckAnswers["vehicles"] {
  if (vehicles.includes(id)) return vehicles.filter((vehicle) => vehicle !== id);
  return id === "none" ? ["none"] : [...vehicles.filter((vehicle) => vehicle !== "none"), id];
}
