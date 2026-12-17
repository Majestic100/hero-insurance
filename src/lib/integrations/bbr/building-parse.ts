/**
 * Picks the home among the buildings on an address and reads the facts the
 * form asks for. Pure, so it is unit tested.
 */

export type BbrBuilding = {
  id_lokalId?: string | null;
  /** The plot (BBR_Grund id), for the owner of the property. */
  grund?: string | null;
  status?: string | null;
  byg021BygningensAnvendelse?: string | null;
  byg026Opfoerelsesaar?: number | null;
  byg033Tagdaekningsmateriale?: string | null;
  byg039BygningensSamledeBoligAreal?: number | null;
};

export type BbrBygningResponse = {
  BBR_Bygning?: { nodes?: BbrBuilding[] };
};

/** What we fill in. Every fact is optional: BBR is often incomplete. */
export type BuildingFacts = {
  buildYear?: number;
  livingArea?: number;
  /** A value of ROOF_TYPES in src/config/forms/steps/shared.ts. */
  roofType?: string;
  /** A residenceType option of the home contents step. */
  residenceType?: string;
  /** A houseType option of the house step (only for houses). */
  houseType?: string;
  /** A holidayHomeType option of the holiday home step. */
  holidayHomeType?: string;
  /** A tenure option of the home contents step, only when BBR is clear. */
  tenure?: "owner" | "tenant" | "cooperative";
};

/** A BBR unit (enhed): an apartment, or the home in a house. */
export type BbrUnit = {
  id_lokalId?: string | null;
  status?: string | null;
  bygning?: string | null;
  enh020EnhedensAnvendelse?: string | null;
  enh026EnhedensSamledeAreal?: number | null;
  enh027ArealTilBeboelse?: number | null;
  enh045Udlejningsforhold?: string | null;
};

/** Unit use codes (enh020) for homes: apartments and houses. */
const HOME_UNIT_CODES: Record<string, string> = {
  "110": "detached_house",
  "120": "detached_house",
  "121": "terraced_house",
  "122": "detached_house",
  "130": "terraced_house",
  "131": "terraced_house",
  "132": "terraced_house",
  "140": "apartment",
  "150": "other", // dormitory
  "190": "other",
};

/**
 * The facts of an apartment from its own BBR unit (an address with floor
 * and door): the kind of home and its living area (enh027, else enh026).
 */
export function unitFacts(unit: BbrUnit | undefined): BuildingFacts | undefined {
  if (!unit || GONE_STATUS.has(unit.status ?? "")) {
    return undefined;
  }
  const residence = HOME_UNIT_CODES[unit.enh020EnhedensAnvendelse ?? ""];
  if (!residence) {
    return undefined;
  }
  const facts: BuildingFacts = { residenceType: residence };
  const area = unit.enh027ArealTilBeboelse || unit.enh026EnhedensSamledeAreal;
  if (area && area > 0) {
    facts.livingArea = area;
  }
  return facts;
}

/**
 * Owner, tenant or cooperative member, only when BBR is clear (owner,
 * 2026-12-17; in doubt, nothing is picked and the customer answers):
 * - ownership code 41 (private housing cooperative): cooperative
 * - code 20 (social housing) or the unit is let (enh045 "1"): tenant
 * - code 10 (private person) and used by the owner (enh045 "2"): owner
 */
export function tenureFromBbr(
  ownershipCode: string | null | undefined,
  letting: string | null | undefined,
): BuildingFacts["tenure"] {
  if (ownershipCode === "41") return "cooperative";
  if (ownershipCode === "20" || letting === "1") return "tenant";
  if (ownershipCode === "10" && letting === "2") return "owner";
  return undefined;
}

/**
 * BBR use codes (byg021) for a single home: farmhouse, detached, semi-
 * detached and terraced houses, other year-round homes, holiday homes and
 * allotment houses. Apartment blocks (140) are left out on purpose: the
 * building's area is not the apartment's.
 */
const HOME_USE_CODES = new Set([
  "110", "120", "121", "122", "130", "131", "132", "190", "510", "540",
]);

/** Apartment blocks (etageboliger). Only used for the kind of home. */
const APARTMENT_BLOCK_CODE = "140";

/**
 * BBR use code to the home contents step's residenceType. Semi-detached
 * houses (132) count as terraced: the form has no closer option.
 */
export const RESIDENCE_TYPE_BY_BBR_CODE: Record<string, string> = {
  "110": "detached_house", // farmhouse
  "120": "detached_house",
  "121": "terraced_house", // attached single-family house
  "122": "detached_house", // detached house in a low-rise estate
  "130": "terraced_house",
  "131": "terraced_house",
  "132": "terraced_house", // semi-detached
  "140": "apartment",
  "190": "other",
  "510": "other", // holiday home
  "540": "other", // allotment house
};

/** BBR use code to the house step's houseType. Semi-detached counts as terraced. */
export const HOUSE_TYPE_BY_BBR_CODE: Record<string, string> = {
  "110": "farmhouse",
  "120": "detached",
  "121": "terraced",
  "122": "detached",
  "130": "terraced",
  "131": "terraced",
  "132": "terraced",
};

/** BBR use code to the holiday home step's holidayHomeType. */
export const HOLIDAY_HOME_TYPE_BY_BBR_CODE: Record<string, string> = {
  "510": "summer_house",
  "540": "allotment_house",
};

/** BBR status codes for buildings that no longer exist or were cancelled. */
const GONE_STATUS = new Set(["9", "10", "11"]);

/** BBR roof material (byg033) to our ROOF_TYPES values. */
export const ROOF_TYPE_BY_BBR_CODE: Record<string, string | undefined> = {
  "1": "flat", // built-up roofing (flat felt)
  "2": "flat", // roofing felt
  "3": "hard", // fibre cement, incl. asbestos
  "4": "hard", // cement / concrete tiles
  "5": "hard", // clay tiles
  "6": "hard", // metal
  "7": "thatch",
  "10": "hard", // fibre cement without asbestos
  "11": "hard", // PVC (owner, 2026-12-17)
  "12": "other", // glass
  "20": "other", // green roof
  "80": "unknown", // no roof
  "90": "other",
};

function isCurrent(building: BbrBuilding): boolean {
  return !GONE_STATUS.has(building.status ?? "");
}

/** The main home on the address: the largest current home building. */
export function pickHome(buildings: readonly BbrBuilding[]): BbrBuilding | undefined {
  return buildings
    .filter(
      (building) =>
        isCurrent(building) &&
        HOME_USE_CODES.has(building.byg021BygningensAnvendelse ?? ""),
    )
    .sort(
      (a, b) =>
        (b.byg039BygningensSamledeBoligAreal ?? 0) -
        (a.byg039BygningensSamledeBoligAreal ?? 0),
    )[0];
}

export function buildingFacts(data: BbrBygningResponse): BuildingFacts | undefined {
  const buildings = data.BBR_Bygning?.nodes ?? [];
  const home = pickHome(buildings);
  if (!home) {
    // An apartment block: only the kind of home. Its area is the whole
    // block's, its build year and roof are not what the form asks about.
    const block = buildings.some(
      (building) =>
        isCurrent(building) && building.byg021BygningensAnvendelse === APARTMENT_BLOCK_CODE,
    );
    return block ? { residenceType: "apartment" } : undefined;
  }
  const facts: BuildingFacts = {};
  const residence = RESIDENCE_TYPE_BY_BBR_CODE[home.byg021BygningensAnvendelse ?? ""];
  if (residence) {
    facts.residenceType = residence;
  }
  const useCode = home.byg021BygningensAnvendelse ?? "";
  if (HOUSE_TYPE_BY_BBR_CODE[useCode]) {
    facts.houseType = HOUSE_TYPE_BY_BBR_CODE[useCode];
  }
  if (HOLIDAY_HOME_TYPE_BY_BBR_CODE[useCode]) {
    facts.holidayHomeType = HOLIDAY_HOME_TYPE_BY_BBR_CODE[useCode];
  }
  if (home.byg026Opfoerelsesaar && home.byg026Opfoerelsesaar > 1000) {
    facts.buildYear = home.byg026Opfoerelsesaar;
  }
  if (home.byg039BygningensSamledeBoligAreal && home.byg039BygningensSamledeBoligAreal > 0) {
    facts.livingArea = home.byg039BygningensSamledeBoligAreal;
  }
  // No roof material in BBR: "Ved ikke" (owner, 2026-12-17).
  facts.roofType = ROOF_TYPE_BY_BBR_CODE[home.byg033Tagdaekningsmateriale ?? ""] ?? "unknown";
  return Object.keys(facts).length > 0 ? facts : undefined;
}
