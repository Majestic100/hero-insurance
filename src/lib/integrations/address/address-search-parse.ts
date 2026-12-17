/**
 * Parsing for the DAR address search. Pure, so it is unit tested.
 */

export const ADDRESS_QUERY_MIN_LENGTH = 3;
export const ADDRESS_QUERY_MAX_LENGTH = 80;
export const ADDRESS_SUGGESTION_LIMIT = 8;
export const DAR_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type AddressSuggestion = {
  /** DAR husnummer id, or DAR adresse id for an apartment; both work
   *  for the BBR lookup. */
  id: string;
  /** E.g. "Strandvejen 100, 2900 Hellerup". */
  text: string;
};

export type DarAdresseResponse = {
  DAR_Adresse?: {
    nodes?: { id_lokalId?: string | null; adressebetegnelse?: string | null }[];
  };
};

export type DarHusnummerResponse = {
  DAR_Husnummer?: {
    nodes?: { id_lokalId?: string | null; adgangsadressebetegnelse?: string | null }[];
  };
};

/**
 * Trimmed, single spaces, and a comma before a postal code, as DAR writes
 * it ("Tretommervej 30A 8240" -> "Tretommervej 30A, 8240"); undefined when
 * too short or too long.
 */
export function normalizeAddressQuery(query: string): string | undefined {
  const normalized = query
    .replace(/\s+/g, " ")
    .trim()
    .replace(/(\d[A-Za-zÆØÅæøå]?) (\d{4})(?=$| )/, "$1, $2");
  return normalized.length >= ADDRESS_QUERY_MIN_LENGTH &&
    normalized.length <= ADDRESS_QUERY_MAX_LENGTH
    ? normalized
    : undefined;
}

const upperFirst = (word: string) =>
  word.charAt(0).toLocaleUpperCase("da-DK") + word.slice(1);

/** House number letters are uppercase in DAR: "100a" -> "100A". */
const upperHouseLetters = (text: string) =>
  text.replace(/(\d)([a-zæøå])(?=$|[\s,])/g, (_, digit: string, letter: string) =>
    digit + letter.toLocaleUpperCase("da-DK"),
  );

/**
 * DAR's search is case sensitive and only matches the start of the address,
 * so we try the likely spellings: as typed, first letter capitalized, and
 * every word capitalized ("gammel kongevej 1" -> "Gammel Kongevej 1").
 */
export function casingVariants(query: string): string[] {
  const variants = [
    query,
    upperFirst(query),
    query.toLocaleLowerCase("da-DK").split(" ").map(upperFirst).join(" "),
  ].map(upperHouseLetters);
  return [...new Set(variants)];
}

/** Suggestions from all variant answers, without duplicates, in order. */
export function mergeSuggestions(
  responses: readonly DarHusnummerResponse[],
  limit = ADDRESS_SUGGESTION_LIMIT,
): AddressSuggestion[] {
  const byId = new Map<string, AddressSuggestion>();
  for (const response of responses) {
    for (const node of response.DAR_Husnummer?.nodes ?? []) {
      const id = node.id_lokalId;
      const text = node.adgangsadressebetegnelse?.trim();
      if (id && text && !byId.has(id)) {
        byId.set(id, { id, text });
      }
    }
  }
  return [...byId.values()].slice(0, limit);
}

/**
 * The start of a DAR unit address (with floor and door) when the user typed
 * one after the house number: "jyllands allé 20 st 1" -> "jyllands allé 20,
 * st. 1". Undefined when the query has no floor.
 */
export function unitPrefix(query: string): string | undefined {
  const match = /^(.*?\d+[A-Za-zÆØÅæøå]?),? (st|kl|\d{1,2})\.?(?: (\S{1,4}))?(?:,.*)?$/i.exec(query);
  if (!match) {
    return undefined;
  }
  const floor = match[2].toLocaleLowerCase("da-DK");
  const door = match[3]?.replace(/\.$/, "").toLocaleLowerCase("da-DK");
  return `${match[1]}, ${floor}.${door ? ` ${door}` : ""}`;
}

/** Unit suggestions (with floor and door), without duplicates, in order. */
export function unitSuggestions(
  responses: readonly DarAdresseResponse[],
  limit = ADDRESS_SUGGESTION_LIMIT,
): AddressSuggestion[] {
  const byId = new Map<string, AddressSuggestion>();
  for (const response of responses) {
    for (const node of response.DAR_Adresse?.nodes ?? []) {
      const id = node.id_lokalId;
      const text = node.adressebetegnelse?.trim();
      if (id && text && !byId.has(id)) {
        byId.set(id, { id, text });
      }
    }
  }
  return [...byId.values()].slice(0, limit);
}
