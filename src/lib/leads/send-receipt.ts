import "server-only";

import { SITE } from "@/config/site";
import { sendEmail } from "@/lib/email/send";
import { getSmtpEnv } from "@/lib/env/server";

import { buildReceiptEmail, type Receipt } from "./receipt";

/** Whether receipts can be e-mailed in this environment (SMTP is set). */
export function canSendReceipt(): boolean {
  return getSmtpEnv() !== undefined;
}

/**
 * E-mails the receipt to the user. Runs after the response; a failure is
 * logged with an error code only and never affects the lead.
 */
export async function sendLeadReceipt(receipt: Receipt): Promise<void> {
  if (!canSendReceipt()) return;
  const email = buildReceiptEmail(receipt);
  const result = await sendEmail({ to: receipt.email, replyTo: SITE.email, ...email });
  if (!result.ok) {
    console.error("[receipt] not sent:", result.error);
  }
}
