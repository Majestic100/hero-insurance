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
