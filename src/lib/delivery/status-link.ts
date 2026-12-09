import { createHmac, timingSafeEqual } from "node:crypto";

import type { OutcomeStatus } from "./outcomes";

/**
 * One-click status links in the e-mail a partner gets per lead. Server only
 * (node:crypto), pure apart from the secret, which is passed in, so it is
 * unit tested.
 *
 * A link points at /partner/status?t=<token>&valg=<choice>. The token is
 * `<delivery id>.<signature>`, where the signature is HMAC-SHA256 of the
 * delivery id with LEAD_STATUS_SECRET (base64url, 256 bits). So a link
 * names one delivery (one lead to one partner), cannot be forged or
 * guessed from another one, and holds no personal data. Opening a link
 * only shows a confirmation page; the status is saved by a POST from
 * that page, so mail scanners that open links change nothing.
 *
 * Changing LEAD_STATUS_SECRET makes every link that was sent invalid.
 */

const TOKEN_CONTEXT = "partner-status:v1:";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function signature(secret: string, deliveryId: string): string {
  return createHmac("sha256", secret).update(`${TOKEN_CONTEXT}${deliveryId}`).digest("base64url");
}

export function createStatusToken(secret: string, deliveryId: string): string {
  return `${deliveryId}.${signature(secret, deliveryId)}`;
}

/** The delivery id of a valid token, or null. */
export function verifyStatusToken(secret: string, token: string | undefined | null): string | null {
  if (!token || token.length > 200) return null;
  const [deliveryId, given, extra] = token.split(".");
  if (extra !== undefined || !deliveryId || !given || !UUID.test(deliveryId)) return null;
  const expected = Buffer.from(signature(secret, deliveryId));
  const actual = Buffer.from(given);
  return expected.length === actual.length && timingSafeEqual(expected, actual) ? deliveryId : null;
}

/**
 * The choices in the e-mail, in the order shown. The URL uses short
 * Danish words (`valg`), stored as the outcome statuses partners also
 * report over the API.
 */
export const STATUS_CHOICES = [
  { choice: "kontaktet", status: "contacted", label: "Kontaktet" },
  { choice: "tilbud", status: "quoted", label: "Tilbud givet" },
  { choice: "solgt", status: "sold", label: "Solgt" },
  { choice: "daarligt", status: "invalid", label: "Dårligt lead" },
] as const satisfies readonly { choice: string; status: OutcomeStatus; label: string }[];

export type StatusChoice = (typeof STATUS_CHOICES)[number];

export function findStatusChoice(choice: string | undefined | null): StatusChoice | undefined {
  return STATUS_CHOICES.find((item) => item.choice === choice);
}

/** How a status reads for the partner, also for statuses reported over the API. */
export const PARTNER_STATUS_LABELS: Record<OutcomeStatus, string> = {
  contacted: "Kontaktet",
  quoted: "Tilbud givet",
  sold: "Solgt",
  invalid: "Dårligt lead",
  not_interested: "Ikke interesseret",
  unreachable: "Kunne ikke kontaktes",
};

/** The reason a partner may add, trimmed; at most this long (DB check). */
export const MAX_NOTE_LENGTH = 500;

export function cleanNote(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const note = value.replace(/\s+/g, " ").trim().slice(0, MAX_NOTE_LENGTH);
  return note || null;
}

export function statusLinkUrl(baseUrl: string, token: string, choice?: string): string {
  const url = `${baseUrl}/partner/status?t=${encodeURIComponent(token)}`;
  return choice ? `${url}&valg=${choice}` : url;
}

/** The buttons in the partner e-mail for one delivery. */
export function buildStatusLinks(
  secret: string,
  baseUrl: string,
  deliveryId: string,
): { label: string; url: string }[] {
  const token = createStatusToken(secret, deliveryId);
  return STATUS_CHOICES.map((item) => ({
    label: item.label,
    url: statusLinkUrl(baseUrl, token, item.choice),
  }));
}
