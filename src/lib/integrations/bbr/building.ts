import "server-only";

import { DAR_ID_PATTERN } from "@/lib/integrations/address/address-search-parse";
import { datafordelerQuery } from "@/lib/integrations/datafordeler/client";
import { createTtlCache } from "../cache";
import {
  buildingFacts,
  tenureFromBbr,
  unitFacts,
  type BbrBygningResponse,
  type BbrUnit,
  type BuildingFacts,
} from "./building-parse";

const cache = createTtlCache<BuildingFacts | null>(24 * 60 * 60 * 1000, 2000);

const QUERY = `query ($address: String, $now: DafDateTime!) {
  BBR_Bygning(
    first: 50
    virkningstid: $now
    registreringstid: $now
    where: { husnummer: { eq: $address } }
  ) {
    nodes {
      status
      byg021BygningensAnvendelse
      byg026Opfoerelsesaar
      byg033Tagdaekningsmateriale
      byg039BygningensSamledeBoligAreal
    }
  }
}`;

// The queries below add to the facts above. Each runs on its own and a
// failure only leaves its fact out, so the facts that work are never lost.

const UNIT_FIELDS = `id_lokalId status bygning enh020EnhedensAnvendelse
  enh026EnhedensSamledeAreal enh027ArealTilBeboelse enh045Udlejningsforhold`;

/** The unit on an address with floor and door (DAR adresse id). */
const UNIT_BY_ADDRESS = `query ($id: String, $now: DafDateTime!) {
  BBR_Enhed(first: 5, virkningstid: $now, registreringstid: $now, where: { adresseIdentificerer: { eq: $id } }) {
    nodes { ${UNIT_FIELDS} }
  }
}`;

/** The home buildings' ids and plots on a house number. */
const BUILDING_IDS = `query ($address: String, $now: DafDateTime!) {
  BBR_Bygning(first: 50, virkningstid: $now, registreringstid: $now, where: { husnummer: { eq: $address } }) {
    nodes { id_lokalId status grund byg021BygningensAnvendelse }
  }
}`;

const UNITS_IN_BUILDING = `query ($id: String, $now: DafDateTime!) {
  BBR_Enhed(first: 20, virkningstid: $now, registreringstid: $now, where: { bygning: { eq: $id } }) {
    nodes { ${UNIT_FIELDS} }
  }
}`;

const PLOT = `query ($id: String, $now: DafDateTime!) {
  BBR_Grund(first: 1, virkningstid: $now, registreringstid: $now, where: { id_lokalId: { eq: $id } }) {
    nodes { bestemtFastEjendom }
  }
}`;

const PROPERTY = `query ($id: String, $now: DafDateTime!) {
  BBR_Ejendomsrelation(first: 1, virkningstid: $now, registreringstid: $now, where: { id_lokalId: { eq: $id } }) {
    nodes { ejendommensEjerforholdskode }
  }
}`;

type Nodes<K extends string, T> = Partial<Record<K, { nodes?: T[] } | null>>;

async function nodes<K extends string, T>(
  entity: K,
  query: string,
  variables: Record<string, unknown>,
): Promise<T[]> {
  const data = await datafordelerQuery<Nodes<K, T>>("BBR", query, variables);
  return data[entity]?.nodes ?? [];
}

/** Runs an extra lookup; undefined when it fails (logged without data). */
async function optional<T>(name: string, lookup: () => Promise<T>): Promise<T | undefined> {
  try {
    return await lookup();
  } catch (error) {
    console.error(`[bbr] ${name} failed:`, error instanceof Error ? error.message : "unknown");
    return undefined;
  }
}

/** Ownership code (ejendommensEjerforholdskode) of a building's plot. */
async function ownershipCode(plotId: string, now: string): Promise<string | undefined> {
  const [plot] = await nodes<"BBR_Grund", { bestemtFastEjendom?: string | null }>("BBR_Grund", PLOT, {
    id: plotId,
    now,
  });
  if (!plot?.bestemtFastEjendom) return undefined;
  const [property] = await nodes<"BBR_Ejendomsrelation", { ejendommensEjerforholdskode?: string | null }>(
    "BBR_Ejendomsrelation",
    PROPERTY,
    { id: plot.bestemtFastEjendom, now },
  );
  return property?.ejendommensEjerforholdskode ?? undefined;
}

async function tenureOf(buildingId: string, plotId: string | null | undefined, unit: BbrUnit | undefined, now: string) {
  const units =
    unit ??
    (await nodes<"BBR_Enhed", BbrUnit>("BBR_Enhed", UNITS_IN_BUILDING, { id: buildingId, now })).find(
      (candidate) => candidate.enh045Udlejningsforhold,
    );
  const code = plotId ? await ownershipCode(plotId, now) : undefined;
  return tenureFromBbr(code, units?.enh045Udlejningsforhold);
}

/** Tenure for a house number: from its largest home building. */
async function houseTenure(addressId: string, now: string): Promise<BuildingFacts["tenure"]> {
  const buildings = await nodes<
    "BBR_Bygning",
    { id_lokalId?: string | null; status?: string | null; grund?: string | null; byg021BygningensAnvendelse?: string | null }
  >("BBR_Bygning", BUILDING_IDS, { address: addressId, now });
  const home = buildings.find(
    (building) => building.id_lokalId && !["9", "10", "11"].includes(building.status ?? "") &&
      /^1[1-4]\d$/.test(building.byg021BygningensAnvendelse ?? ""),
  );
  return home?.id_lokalId ? tenureOf(home.id_lokalId, home.grund, undefined, now) : undefined;
}

/** Facts for an address with floor and door: the apartment's own unit. */
async function apartmentFacts(addressId: string, now: string): Promise<BuildingFacts | undefined> {
  const [unit] = await nodes<"BBR_Enhed", BbrUnit>("BBR_Enhed", UNIT_BY_ADDRESS, { id: addressId, now });
  const facts = unitFacts(unit);
  if (!facts || !unit?.bygning) return facts;
  const bygning = unit.bygning;
  const tenure = await optional("apartment tenure", async () => {
    const [building] = await nodes<"BBR_Bygning", { grund?: string | null }>(
      "BBR_Bygning",
      `query ($id: String, $now: DafDateTime!) {
        BBR_Bygning(first: 1, virkningstid: $now, registreringstid: $now, where: { id_lokalId: { eq: $id } }) {
          nodes { grund }
        }
      }`,
      { id: bygning, now },
    );
    return tenureOf(bygning, building?.grund, unit, now);
  });
  return tenure ? { ...facts, tenure } : facts;
}

/**
 * Build year, living area, roof and kind of the home on a DAR address:
 * a house number (husnummer id), or an address with floor and door
 * (adresse id), which gives the apartment's own area. Plus tenure, when
 * BBR is clear about it. Null when BBR has no home there.
 * Throws DatafordelerError when Datafordeler cannot be reached.
 */
export async function lookupBuilding(addressId: string): Promise<BuildingFacts | null> {
  if (!DAR_ID_PATTERN.test(addressId)) {
    return null;
  }
  const key = addressId.toLowerCase();
  const cached = cache.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const now = new Date().toISOString();
  const data = await datafordelerQuery<BbrBygningResponse>("BBR", QUERY, {
    address: key,
    now,
  });
  let facts = buildingFacts(data);
  if (data.BBR_Bygning?.nodes?.length) {
    // A house number. Tenure only for a single home, not a whole block.
    if (facts && facts.residenceType !== "apartment") {
      const tenure = await optional("house tenure", () => houseTenure(key, now));
      if (tenure) facts = { ...facts, tenure };
    }
  } else {
    // No building on it: an address with floor and door.
    facts = await optional("apartment", () => apartmentFacts(key, now));
  }
  cache.set(key, facts ?? null);
  return facts ?? null;
}
