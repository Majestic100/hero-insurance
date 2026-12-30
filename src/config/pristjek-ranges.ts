/**
 * The guiding price ranges of "Betaler du for meget?" (/lp/pristjek, owner,
 * 2026-12-30): what the insurance typically costs in Denmark, in kroner per
 * YEAR.
 *
 * [PLACEHOLDER] The real numbers are missing. Fill in `min` and `max` from a
 * documented source, and write the source next to them. Never put in a
 * guess. While a type is null it is not offered on the live site, and while
 * all are null the page does not exist there (404). See docs/huskeliste.md.
 */
export type PristjekType = "bil" | "elbil" | "hus" | "indbo";
export type PristjekRange = { min: number | null; max: number | null };

export const PRISTJEK_RANGES: Record<PristjekType, PristjekRange> = {
  bil: { min: null, max: null }, // [PLACEHOLDER] kr. per year, source:
  elbil: { min: null, max: null }, // [PLACEHOLDER] kr. per year, source:
  hus: { min: null, max: null }, // [PLACEHOLDER] kr. per year, source:
  indbo: { min: null, max: null }, // [PLACEHOLDER] kr. per year, source:
};

/**
 * Not prices. Round numbers so the page can be tried outside the live site
 * (local builds and CI, see next.config.ts). Always shown with "[PLACEHOLDER]".
 */
export const PLACEHOLDER_RANGE = { min: 1000, max: 2000 } as const;
export const USE_PLACEHOLDERS = process.env.NEXT_PUBLIC_PRISTJEK_PLACEHOLDERS === "true";

/** Shown under every result. */
export const PRISTJEK_NOTE =
  "Prisspændet er vejledende. Din pris afhænger blandt andet af dækning og selvrisiko.";
