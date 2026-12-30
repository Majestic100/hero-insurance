import { INSURANCE_TYPE_INFO, isInsuranceType } from "@/config/forms/insurance-types";
import { MEMBERSHIP_OPTIONS } from "@/config/forms/steps/membership";
import { searchReasonLabel } from "@/config/forms/steps/search-reason";
import { SITE } from "@/config/site";
import { formatDanishPhone } from "@/lib/format-phone";
import { buildAnswersSummary } from "@/lib/integrations/ghl/summary";
import type { DeliveryPayload } from "./payload";

/**
 * The e-mail a partner that receives leads by e-mail gets for one delivery:
 * the same data as the webhook payload (schema version 1), in readable
 * Danish. Pure, so it is unit tested. The subject holds no personal data,
 * only the insurance types and a short reference, because subjects often
 * show up in notifications and logs.
 */

const RKI_LABELS: Record<string, string> = { no: "Nej", yes: "Ja", unknown: "Ved ikke" };

export type LeadEmail = { subject: string; text: string; html: string };

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function typeLabel(type: string): string {
  return isInsuranceType(type) ? INSURANCE_TYPE_INFO[type].label : type;
}

export type StatusLink = { label: string; url: string };

/**
 * `statusLinks`: the one-click status buttons (status-link.ts), shown once
 * at the top, so the partner can report without logging in.
 */
export function buildLeadEmail(
  payload: DeliveryPayload,
  options: { statusLinks?: readonly StatusLink[] } = {},
): LeadEmail {
  const links = options.statusLinks ?? [];
  const { contact } = payload;
  const types = payload.insurances.map((item) => typeLabel(item.type));
  const reference = payload.delivery_id.slice(0, 8);
  const subject = `Ny forespørgsel: ${types.join(", ")} (ref. ${reference})`;

  const membership = contact.membership
    ? (MEMBERSHIP_OPTIONS.find((option) => option.value === contact.membership)?.label ??
      contact.membership)
    : undefined;
  const address = [contact.street_address, [contact.postal_code, contact.city].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
  const contactLines: [string, string | undefined][] = [
    ["Navn", `${contact.first_name} ${contact.last_name}`],
    ["Telefon", formatDanishPhone(contact.phone)],
    ["E-mail", contact.email],
    ["Adresse", address || undefined],
    ["Fødselsår", contact.birth_year ? String(contact.birth_year) : undefined],
    ["Registreret i RKI", contact.rki_status ? (RKI_LABELS[contact.rki_status] ?? contact.rki_status) : undefined],
    ["Medlemskab", membership],
    ["Søger tilbud, fordi", searchReasonLabel(contact.search_reason)],
  ];
  const shownContact = contactLines.filter((line): line is [string, string] => Boolean(line[1]));
  const summary = buildAnswersSummary(
    payload.insurances.map((item) => ({ insurance_type: item.type, answers: item.answers })),
  );
  const danishTime = (iso: string) =>
    new Date(iso).toLocaleString("da-DK", {
      timeZone: "Europe/Copenhagen",
      dateStyle: "long",
      timeStyle: "short",
    });
  const submitted = danishTime(payload.submitted_at);
  const consentGiven = danishTime(payload.consent.given_at);

  const { page_url: pageUrl, proof } = payload.consent;
  const proofLines: [string, string][] = [
    ...(pageUrl ? [["Givet på", pageUrl] as [string, string]] : []),
    ...(proof
      ? ([
          ["Bevis-id", proof.id],
          ["Fingeraftryk (SHA-256)", proof.sha256],
        ] as [string, string][])
      : []),
  ];
  const proofNote = proof
    ? "Vi har også gemt IP-adresse og browser. Får I en klage, så skriv til os med bevis-id'et, og så får I dokumentationen."
    : undefined;

  const text = [
    `Ny forespørgsel fra ${SITE.name}, sendt ${submitted}.`,
    `Kunden vil have tilbud på: ${types.join(", ")}.`,
    "",
    "KONTAKTOPLYSNINGER",
    ...shownContact.map(([label, value]) => `${label}: ${value}`),
    "",
    "SVAR",
    summary,
    "",
    "SAMTYKKE",
    `Kunden har givet dette samtykke (version ${payload.consent.version}, givet ${consentGiven}):`,
    payload.consent.text,
    ...proofLines.map(([label, value]) => `${label}: ${value}`),
    ...(proofNote ? [proofNote] : []),
    "",
    ...(links.length > 0
      ? [
          "OPDATER STATUS (et klik, intet login)",
          ...links.map((link) => `${link.label}: ${link.url}`),
          "",
        ]
      : []),
    `Lead-id: ${payload.lead_id}`,
    `Leverings-id: ${payload.delivery_id}`,
    "Kontakt kunden hurtigst muligt. Oplysningerne må kun bruges til at give kunden et tilbud på de valgte forsikringer.",
  ].join("\n");

  // Table-based buttons render in every mail client, also Outlook.
  const statusButtons =
    links.length === 0
      ? ""
      : `<div style="margin:0 0 32px;padding:16px 20px;background:#f2f6f9;border-radius:8px">
<p style="margin:0 0 12px;font-weight:bold">Hvordan gik det? Opdater status med et klik:</p>
<table cellpadding="0" cellspacing="0" role="presentation"><tr>${links
          .map(
            (link) =>
              `<td style="padding:4px 8px 4px 0"><a href="${escapeHtml(link.url)}" style="display:inline-block;padding:10px 14px;background:#005691;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold">${escapeHtml(link.label)}</a></td>`,
          )
          .join("")}</tr></table>
<p style="margin:12px 0 0;font-size:12px;color:#475a6b">Du kan altid ændre status senere via de samme knapper.</p>
</div>`;

  const html = `<!doctype html><html lang="da"><body style="margin:0;font-family:Arial,sans-serif;color:#0f2233;line-height:1.6">
<div style="max-width:640px;padding:24px 16px">
<h2 style="color:#0f2233;line-height:1.3;margin:0 0 6px">Ny forespørgsel: ${escapeHtml(types.join(", "))}</h2>
<p style="margin:0 0 24px;color:#475a6b">Fra ${escapeHtml(SITE.name)}, sendt ${escapeHtml(submitted)}. Ref. ${escapeHtml(reference)}</p>
${statusButtons}
<h3 style="color:#0f2233;margin:0 0 12px">Kontaktoplysninger</h3>
<table cellpadding="0" style="border-collapse:collapse;margin:0 0 32px">${shownContact
    .map(
      ([label, value]) =>
        `<tr><td style="color:#475a6b;padding:5px 24px 5px 0;vertical-align:top">${escapeHtml(label)}</td><td style="padding:5px 0"><strong>${escapeHtml(value)}</strong></td></tr>`,
    )
    .join("")}</table>
<h3 style="color:#0f2233;margin:0 0 12px">Svar</h3>
<pre style="font-family:inherit;white-space:pre-wrap;line-height:1.8;margin:0 0 32px">${escapeHtml(summary)}</pre>
<h3 style="color:#0f2233;margin:0 0 12px">Samtykke</h3>
<p style="color:#475a6b;margin:0 0 8px">Version ${escapeHtml(payload.consent.version)}, givet ${escapeHtml(consentGiven)}</p>
<p style="margin:0">${escapeHtml(payload.consent.text)}</p>${proofLines
    .map(
      ([label, value], index) =>
        `<p style="color:#475a6b;font-size:12px;margin:${index === 0 ? "12px" : "0"} 0 0;word-break:break-all">${escapeHtml(label)}: ${escapeHtml(value)}</p>`,
    )
    .join("")}${proofNote ? `<p style="color:#475a6b;font-size:12px;margin:8px 0 0">${escapeHtml(proofNote)}</p>` : ""}
<hr style="border:0;border-top:1px solid #d3e3ea;margin:32px 0 16px">
<p style="color:#475a6b;font-size:12px;margin:0">Lead-id ${escapeHtml(payload.lead_id)} · Leverings-id ${escapeHtml(payload.delivery_id)}<br>Oplysningerne må kun bruges til at give kunden et tilbud på de valgte forsikringer.</p>
</div>
</body></html>`;

  return { subject, text, html };
}
