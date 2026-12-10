import { INSURANCE_TYPE_INFO, isInsuranceType } from "@/config/forms/insurance-types";
import { SITE, SITE_URL } from "@/config/site";
import { formatDanishPhone } from "@/lib/format-phone";

/**
 * The receipt shown on the thank-you page and e-mailed to the user after a
 * lead is saved. Pure (no server-only imports), so the client and the server
 * build the same reference and labels, and it is unit tested.
 */

export type Receipt = {
  /** Short reference the user can quote to us: the start of the submission id. */
  reference: string;
  submittedAt: string;
  firstName: string;
  phone: string;
  email: string;
  insuranceTypes: string[];
};

export function receiptReference(submissionId: string): string {
  return submissionId.replaceAll("-", "").slice(0, 8).toUpperCase();
}

export function insuranceLabels(types: string[]): string[] {
  return types.map((type) => (isInsuranceType(type) ? INSURANCE_TYPE_INFO[type].label : type));
}

export function formatDanishTime(iso: string): string {
  return new Date(iso).toLocaleString("da-DK", {
    timeZone: "Europe/Copenhagen",
    dateStyle: "long",
    timeStyle: "short",
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export const RECEIPT_STEPS = [
  {
    title: "Vi sender din forespørgsel",
    text: "Til op til 3 forsikringsselskaber, der tilbyder de forsikringer, du har valgt.",
  },
  {
    title: "De kontakter dig",
    text: "På telefon eller e-mail, med et tilbud ud fra dine oplysninger.",
  },
  {
    title: "Du vælger selv",
    text: "Du er ikke forpligtet til at sige ja til noget tilbud.",
  },
] as const;

export function buildReceiptEmail(receipt: Receipt): { subject: string; text: string; html: string } {
  const types = insuranceLabels(receipt.insuranceTypes);
  const when = formatDanishTime(receipt.submittedAt);
  const subject = `Kvittering for din forespørgsel (ref. ${receipt.reference})`;
  const privacyUrl = `${SITE_URL}/privatlivspolitik`;

  const text = [
    `Hej ${receipt.firstName}`,
    "",
    `Tak for din forespørgsel hos ${SITE.name}. Vi har modtaget den ${when}.`,
    "",
    `Referencenummer: ${receipt.reference}`,
    `Du har bedt om tilbud på: ${types.join(", ")}`,
    `Vi kontakter dig på: ${formatDanishPhone(receipt.phone)} og ${receipt.email}`,
    "",
    "Det sker nu:",
    ...RECEIPT_STEPS.map((step, index) => `${index + 1}. ${step.title}. ${step.text}`),
    "",
    "Tag telefonen, også fra ukendte numre, og hold øje med din indbakke og spam-mappen.",
    "",
    `Er dit telefonnummer eller din e-mail forkert, eller vil du trække dit samtykke tilbage, så svar på denne e-mail eller skriv til ${SITE.email}, og oplys dit referencenummer.`,
    "",
    `Sådan behandler vi dine oplysninger: ${privacyUrl}`,
    "",
    "Venlig hilsen",
    SITE.name,
  ].join("\n");

  const row = (label: string, value: string) =>
    `<tr><td style="color:#475a6b;padding:6px 20px 6px 0;vertical-align:top">${label}</td><td style="padding:6px 0"><strong>${escapeHtml(value)}</strong></td></tr>`;
  const html = `<!doctype html><html lang="da"><body style="margin:0;background:#fafafa;font-family:Arial,sans-serif;color:#0f2233;line-height:1.6">
<div style="max-width:560px;margin:0 auto;padding:32px 16px">
<p style="font-weight:bold;color:#0f2233;font-size:18px;margin:0 0 24px">${SITE.name}</p>
<div style="background:#fff;border:1px solid #d3e3ea;border-radius:8px;padding:32px">
<h1 style="font-size:22px;line-height:1.3;color:#0f2233;margin:0 0 8px">Tak for din forespørgsel, ${escapeHtml(receipt.firstName)}</h1>
<p style="margin:0 0 24px;color:#475a6b">Vi har modtaget den ${escapeHtml(when)}.</p>
<table cellpadding="0" style="border-collapse:collapse;margin-bottom:32px">
${row("Referencenummer", receipt.reference)}
${row("Forsikringer", types.join(", "))}
${row("Telefon", formatDanishPhone(receipt.phone))}
${row("E-mail", receipt.email)}
</table>
<h2 style="font-size:16px;color:#0f2233;margin:0 0 12px">Det sker nu</h2>
<ol style="padding-left:20px;margin:0 0 28px">${RECEIPT_STEPS.map((step) => `<li style="margin-bottom:12px"><strong>${step.title}.</strong> ${step.text}</li>`).join("")}</ol>
<p style="margin:0 0 28px;background:#e8f1f5;border-radius:6px;padding:16px"><strong>Tag telefonen, også fra ukendte numre,</strong> og hold øje med din indbakke og spam-mappen.</p>
<p style="margin:0">Er dit telefonnummer eller din e-mail forkert, eller vil du trække dit samtykke tilbage, så svar på denne e-mail eller skriv til <a href="mailto:${SITE.email}" style="color:#005691">${SITE.email}</a>, og oplys dit referencenummer.</p>
<hr style="border:0;border-top:1px solid #d3e3ea;margin:28px 0 20px">
<p style="margin:0;font-size:13px"><a href="${privacyUrl}" style="color:#005691">Sådan behandler vi dine oplysninger</a></p>
</div>
<p style="font-size:13px;color:#475a6b;margin:20px 0 0">Du får denne e-mail, fordi du har udfyldt formularen på ${SITE.domain}.</p>
</div></body></html>`;

  return { subject, text, html };
}
