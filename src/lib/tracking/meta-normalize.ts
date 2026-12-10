/**
 * Meta's normalization of match keys, shared by the server (hashed for the
 * Conversions API, meta-event.ts) and the browser (pixel advanced matching,
 * track.ts), so both copies of an event carry the same keys. Pure.
 */

/** Lowercase, without spaces and punctuation; Danish letters are kept. */
function compact(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

/**
 * Meta's normalization: lowercase trimmed e-mail, phone digits with country
 * code, names lowercase without punctuation, city and postal code lowercase
 * without spaces or punctuation.
 */
export function normalizeForMeta(input: {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  postalCode: string;
  city: string;
}) {
  const digits = input.phone.replace(/\D/g, "");
  return {
    email: input.email.trim().toLowerCase(),
    phone: digits.length === 8 ? `45${digits}` : digits,
    firstName: compact(input.firstName),
    lastName: compact(input.lastName),
    postalCode: compact(input.postalCode),
    city: compact(input.city),
  };
}

