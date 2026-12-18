import { normalizeDanishPhone } from "@/lib/format-phone";

/**
 * Meta's normalization of match keys, shared by the server (hashed for the
 * Conversions API, meta-event.ts) and the browser (pixel advanced matching,
 * track.ts), so both copies of an event carry the same keys. Pure.
 *
 * Phone numbers go through the form's own Danish normalization first
 * (`normalizeDanishPhone`), then Meta's country code. The browser Lead is
 * built from the raw field, the server Lead from the 8 digits the schema
 * stored; both must hash to the same `ph`.
 */

/** Lowercase, without spaces and punctuation; Danish letters are kept. */
function compact(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

/**
 * Digits with country code 45. A number the form accepts (8 digits after
 * `normalizeDanishPhone`) is prefixed; anything else keeps the previous
 * digit-only rule, so an already stored 8-digit number still matches.
 */
function phoneForMeta(phone: string): string {
  const local = normalizeDanishPhone(phone);
  const digits = /^\d{8}$/.test(local) ? local : phone.replace(/\D/g, "");
  return digits.length === 8 ? `45${digits}` : digits;
}

export function normalizeForMeta(input: {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  postalCode: string;
  city: string;
}) {
  return {
    email: input.email.trim().toLowerCase(),
    phone: phoneForMeta(input.phone),
    firstName: compact(input.firstName),
    lastName: compact(input.lastName),
    postalCode: compact(input.postalCode),
    city: compact(input.city),
  };
}

