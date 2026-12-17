/**
 * The insurance types we collect quotes for, in the order they are shown.
 * The ids are stored in the database and must match the `insurance_type`
 * check constraint (supabase/migrations). Never rename an id; add a
 * migration when adding one.
 */
export const INSURANCE_TYPES = [
  "car",
  "home_contents",
  "house",
  "accident_health",
  "health",
  "travel",
  "holiday_home",
  "motorcycle_atv_moped",
  "boat",
  "caravan",
  "pet",
  "life",
  "change_of_ownership",
] as const;

export type InsuranceType = (typeof INSURANCE_TYPES)[number];

export type InsuranceTypeInfo = {
  /** Full Danish name, used as step title and in summaries. */
  label: string;
  /** Short Danish name for tiles. */
  shortLabel: string;
  /**
   * Danish URL slug: preselects the type (/tilbud?forsikring=bil) and is
   * the id of its step (?trin=bil). ASCII only.
   */
  slug: string;
};

export const INSURANCE_TYPE_INFO: Record<InsuranceType, InsuranceTypeInfo> = {
  car: { label: "Bilforsikring", shortLabel: "Bil", slug: "bil" },
  home_contents: {
    label: "Indboforsikring",
    shortLabel: "Indbo",
    slug: "indbo",
  },
  house: { label: "Husforsikring", shortLabel: "Hus", slug: "hus" },
  // The id and slug keep "health" for old links and leads; the label says
  // "Ulykke" now that health insurance is its own type (owner, 2026-12-15).
  accident_health: {
    label: "Ulykkesforsikring",
    shortLabel: "Ulykke",
    slug: "ulykke-sundhed",
  },
  health: {
    label: "Sundhedsforsikring",
    shortLabel: "Sundhed",
    slug: "sundhed",
  },
  travel: { label: "Rejseforsikring", shortLabel: "Rejse", slug: "rejse" },
  holiday_home: {
    label: "Fritidshusforsikring",
    shortLabel: "Fritidshus",
    slug: "fritidshus",
  },
  motorcycle_atv_moped: {
    label: "Forsikring til MC, ATV og knallert",
    shortLabel: "MC, ATV og knallert",
    slug: "mc-atv-knallert",
  },
  boat: { label: "Bådforsikring", shortLabel: "Båd", slug: "baad" },
  caravan: {
    label: "Campingforsikring",
    shortLabel: "Camping",
    slug: "camping",
  },
  pet: { label: "Dyreforsikring", shortLabel: "Dyr", slug: "dyr" },
  life: { label: "Livsforsikring", shortLabel: "Liv", slug: "liv" },
  change_of_ownership: {
    label: "Ejerskifteforsikring",
    shortLabel: "Ejerskifte",
    slug: "ejerskifte",
  },
};

export function isInsuranceType(value: unknown): value is InsuranceType {
  return (
    typeof value === "string" &&
    (INSURANCE_TYPES as readonly string[]).includes(value)
  );
}

/**
 * Other words people and ads use in links (owner, 2026-12-17), e.g.
 * ?forsikring=sommerhus. Only for reading links: our own links use the slug.
 */
export const SLUG_ALIASES: Readonly<Record<string, InsuranceType>> = {
  mc: "motorcycle_atv_moped",
  knallert: "motorcycle_atv_moped",
  atv: "motorcycle_atv_moped",
  bolig: "house",
  sommerhus: "holiday_home",
  "båd": "boat",
  hund: "pet",
  kat: "pet",
};

/** The type of a slug or alias, in any letter case; undefined when unknown. */
export function insuranceTypeFromSlug(slug: string): InsuranceType | undefined {
  const key = slug.trim().toLocaleLowerCase("da-DK");
  return (
    INSURANCE_TYPES.find((type) => INSURANCE_TYPE_INFO[type].slug === key) ??
    SLUG_ALIASES[key]
  );
}
