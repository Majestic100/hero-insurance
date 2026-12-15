/**
 * Hands the current yearly price from the homepage price check to the quote
 * form, like plate-prefill.ts: kept in sessionStorage, read once when the
 * form starts. The form fills the type's "Hvad betaler du om året i dag?"
 * field with it, so it reaches the partner and GoHighLevel with the lead.
 */
import { isInsuranceType, type InsuranceType } from "@/config/forms/insurance-types";

const KEY = "hero-insurance:prefill-price";
export const MIN_PRICE = 100;
export const MAX_PRICE = 1_000_000;

/** "6.500" or "6500 kr." -> 6500, or undefined when it is not a yearly price. */
export function parsePriceInput(value: string): number | undefined {
  const digits = value.replace(/[^\d]/g, "");
  if (digits === "") return undefined;
  const price = Number(digits);
  return price >= MIN_PRICE && price <= MAX_PRICE ? price : undefined;
}

export function rememberPriceForForm(type: InsuranceType, price: number): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ type, price }));
  } catch {
    // Storage blocked: the visitor types the price in the form instead.
  }
}

export function readPriceForForm(): { type: InsuranceType; price: number } | undefined {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { type?: unknown; price?: unknown };
    if (!isInsuranceType(parsed.type) || typeof parsed.price !== "number") return undefined;
    if (parsed.price < MIN_PRICE || parsed.price > MAX_PRICE) return undefined;
    return { type: parsed.type, price: Math.round(parsed.price) };
  } catch {
    return undefined;
  }
}

export function forgetPriceForForm(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to forget.
  }
}
