const MONTHS = [
  "januar",
  "februar",
  "marts",
  "april",
  "maj",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "december",
];

/**
 * "28. december 2026" (as shown on the page) to "2026-12-28", so the date
 * in the structured data is always the one the visitor reads. Throws on
 * anything else, so a typo fails the build.
 */
export function isoDate(danish: string): string {
  const [, day, month, year] = danish.match(/^(\d{1,2})\. ([a-z]+) (\d{4})$/) ?? [];
  const monthNumber = MONTHS.indexOf(month) + 1;
  if (!monthNumber) throw new Error(`Not a Danish date: "${danish}"`);
  return `${year}-${String(monthNumber).padStart(2, "0")}-${day.padStart(2, "0")}`;
}
