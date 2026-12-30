/**
 * ?by=Aarhus on an ad landing page: the city in the headline (owner,
 * 2026-12-30). It comes from the ad's link, so anyone can write anything in
 * it: only something that looks like a place name is used, and otherwise
 * the headline is the normal one (also when Google or Meta did not fill in
 * its placeholder, e.g. "{LOCATION(City)}").
 */
export const CITY_PARAM = "by";

/** Up to three words of letters, e.g. "Aarhus", "København S", "Nykøbing Falster". */
const CITY = /^\p{L}+(?:[ -]\p{L}+){0,2}$/u;
const MAX_LENGTH = 30;

export function cleanCity(input: unknown): string {
  if (typeof input !== "string") return "";
  const city = input.trim().replace(/\s+/g, " ").normalize("NFC");
  if (city.length < 2 || city.length > MAX_LENGTH || !CITY.test(city)) return "";
  return city.charAt(0).toLocaleUpperCase("da-DK") + city.slice(1);
}

/** Islands and Copenhagen districts take "på", everything else "i". */
const WITH_PAA = new Set([
  "amager", "bornholm", "falster", "fanø", "frederiksberg", "fyn", "langeland", "lolland", "læsø",
  "møn", "nørrebro", "samsø", "sjælland", "vesterbro", "ærø", "østerbro",
]);

/** Fills in "{by}" in a headline: " i Aarhus", or nothing. */
export function withCity(text: string, city: string): string {
  const place = city && ` ${WITH_PAA.has(city.toLocaleLowerCase("da-DK")) ? "på" : "i"} ${city}`;
  return text.replace("{by}", place);
}
