/**
 * The form's Danish phone, as it is stored: spaces and hyphens removed,
 * and a leading +45 or 0045 taken off. A valid number is then 8 digits.
 * The form schema and Meta's match keys both use this, so the browser
 * Lead and the server Lead hash the same phone.
 */
export function normalizeDanishPhone(phone: string): string {
  return phone.replace(/[\s-]/g, "").replace(/^(\+45|0045)/, "");
}

/**
 * A Danish phone number as people read it: "+45 70 70 70 70". The form
 * only accepts 8 digits; a number that already carries the country code
 * (+45, 0045 or 45 followed by 8 digits) is shown the same way. Anything
 * else is returned as it was given.
 */
export function formatDanishPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const local = digits.length === 8 ? digits : digits.match(/^(?:0045|45)(\d{8})$/)?.[1];
  if (!local) {
    return phone;
  }
  return `+45 ${local.match(/\d{2}/g)!.join(" ")}`;
}
