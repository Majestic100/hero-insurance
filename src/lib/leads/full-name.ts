/**
 * "Fulde navn" split into first and last name, for the database, the
 * partners, GoHighLevel and Meta (owner, 2026-12-15). The last word is the
 * last name and the rest the first name, so Danish middle names stay with
 * the first name ("Lars Bo Nielsen" -> "Lars Bo" / "Nielsen"). Each part is
 * cut to 100 characters, the database limit. Pure, so it is unit tested.
 */
export function splitFullName(fullName: unknown): { firstName: string; lastName: string } {
  const words = typeof fullName === "string" ? fullName.trim().split(/\s+/).filter(Boolean) : [];
  if (words.length === 0) return { firstName: "", lastName: "" };
  if (words.length === 1) return { firstName: words[0].slice(0, 100), lastName: "" };
  return {
    firstName: words.slice(0, -1).join(" ").slice(0, 100),
    lastName: words.at(-1)!.slice(0, 100),
  };
}
