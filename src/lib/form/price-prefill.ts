/**
 * Hands the rough monthly price from the homepage price check to the quote
 * form, like plate-prefill.ts: kept in sessionStorage, read once when the
 * form starts. The form fills the type's "Hvad betaler du ca. om måneden?"
 * field with it, so it reaches the partner and GoHighLevel with the lead.
 * Monthly and rough on purpose (owner, 2026-12-15): few know the yearly
 * price, most know roughly what leaves the account each month.
 */
import { isInsuranceType, type InsuranceType } from "@/config/forms/insurance-types";

const KEY = "hero-insurance:prefill-price";
export const MIN_PRICE = 10;
export const MAX_PRICE = 100_000;

/** "1.500" or "500 kr." -> the number, or undefined when it is not a monthly price. */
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
