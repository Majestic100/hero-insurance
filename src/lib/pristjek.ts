import {
  PLACEHOLDER_RANGE,
  PRISTJEK_RANGES,
  USE_PLACEHOLDERS,
  type PristjekRange,
  type PristjekType,
} from "@/config/pristjek-ranges";

/**
 * The price check "Betaler du for meget?" (/lp/pristjek): compares what the
 * visitor pays with the guiding range. Pure, used in the browser and again
 * on the server when the lead is saved.
 */

export const PRICE_PERIODS = ["monthly", "yearly"] as const;
export type PricePeriod = (typeof PRICE_PERIODS)[number];
export const PRICE_STATUSES = ["over", "within", "under"] as const;
export type PriceStatus = (typeof PRICE_STATUSES)[number];

/** Per year: the limits of "Hvad betaler du ca. om måneden i dag?" times 12. */
const MIN_YEARLY = 120;
const MAX_YEARLY = 1_200_000;

/** Whole kroner: "5.500", "5500 kr." and "458,33" are read as 5500, 5500 and 458. */
export function parseKroner(text: string): number | undefined {
  const digits = text.replace(/,\d*/, "").replace(/\D/g, "");
  return digits ? Number(digits) : undefined;
}

/** What is paid a year, or undefined when it is not a price. */
export function yearlyPrice(price: string | number, period: PricePeriod): number | undefined {
  const value = typeof price === "number" ? price : parseKroner(price);
  if (value === undefined || !Number.isFinite(value)) return undefined;
  const yearly = period === "monthly" ? value * 12 : value;
  return yearly >= MIN_YEARLY && yearly <= MAX_YEARLY ? yearly : undefined;
}

export type KnownRange = { min: number; max: number; placeholder: boolean };

/** The range to compare with, or undefined while it is not filled in. */
export function pristjekRange(
  type: PristjekType,
  ranges: Record<PristjekType, PristjekRange> = PRISTJEK_RANGES,
  usePlaceholders = USE_PLACEHOLDERS,
): KnownRange | undefined {
  const { min, max } = ranges[type];
  if (min !== null && max !== null && min > 0 && max > min) return { min, max, placeholder: false };
  return usePlaceholders ? { ...PLACEHOLDER_RANGE, placeholder: true } : undefined;
}

export function priceStatus(yearly: number, range: { min: number; max: number }): PriceStatus {
  if (yearly > range.max) return "over";
  return yearly < range.min ? "under" : "within";
}

/** Saved with the insurance's answers (`priceCheck`) and sent to GoHighLevel. */
export type PriceCheckRecord = {
  type: PristjekType;
  price: number;
  period: PricePeriod;
  /** Missing when there was no range to compare with. */
  status?: PriceStatus;
};

/** Reads the price check of a submitted lead. The status is worked out here, never trusted. */
export function readPriceCheck(input: unknown): PriceCheckRecord | undefined {
  if (!input || typeof input !== "object") return undefined;
  const { type, price, period } = input as Record<string, unknown>;
  if (typeof type !== "string" || !Object.hasOwn(PRISTJEK_RANGES, type)) return undefined;
  if (typeof price !== "number" || !Number.isInteger(price)) return undefined;
  if (period !== "monthly" && period !== "yearly") return undefined;
  const yearly = yearlyPrice(price, period);
  if (yearly === undefined) return undefined;
  const range = pristjekRange(type as PristjekType);
  return {
    type: type as PristjekType,
    price,
    period,
    ...(range && { status: priceStatus(yearly, range) }),
  };
}
