import { consentFields } from "@/config/forms/consents";
import type { LeadPayload } from "./to-payload";

/**
 * The documented proof of how a lead's consents were given (table
 * `consent_proofs`): when, from which IP address and browser, on which page,
 * what the checkbox said, and who received the lead. Pure, so it is unit
 * tested. Used only to document consent, never for ads.
 */

export type ConsentRequest = {
  ipAddress?: string;
  userAgent?: string;
  /** The page the form was sent from (Referer header). */
  pageUrl?: string;
  /** Consent versions the browser says it showed, by field name. */
  shownVersions?: unknown;
};

export type ConsentProof = {
  given_at: string;
  submission_id: string;
  ip_address: string | null;
  user_agent: string | null;
  page_url: string | null;
  /** The deployed commit, so the exact page can be rebuilt. */
  site_version: string | null;
  /** The partners this lead was sent to. */
  recipients: string[];
  /** Everyone on the partner list at that time. */
  partner_list: string[];
  consents: {
    type: string;
    granted: boolean;
    label: string;
    /** The line next to the checkbox, when the full text is in a dialog. */
    short_text: string | null;
    text: string;
    link: string | null;
    version: string;
    /** What the browser showed; differs only for a page opened before a
     *  text change was deployed. Null when the browser did not say. */
    version_shown: string | null;
  }[];
};

const clip = (value: string | undefined, max: number) => (value ? value.slice(0, max) : null);

/** Without query and hash: they can hold a license plate or an ad click id. */
export function cleanPageUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`.slice(0, 500);
  } catch {
    return null;
  }
}

/** Sent by both forms with the lead: the consent versions in the loaded page. */
export function shownConsentVersions(): Record<string, string> {
  return Object.fromEntries(
    consentFields.flatMap((field) =>
      field.type === "consent" ? [[field.name, field.version]] : [],
    ),
  );
}

function shownVersion(shown: unknown, name: string): string | null {
  if (typeof shown !== "object" || shown === null || !Object.hasOwn(shown, name)) return null;
  const version = (shown as Record<string, unknown>)[name];
  return typeof version === "string" ? version.slice(0, 50) : null;
}

export function buildConsentProof(input: {
  payload: Pick<LeadPayload, "submission_id" | "consents">;
  request: ConsentRequest;
  recipients: string[];
  partnerList: string[];
  siteVersion?: string;
  now: Date;
}): ConsentProof {
  const { payload, request } = input;
  return {
    given_at: input.now.toISOString(),
    submission_id: payload.submission_id,
    ip_address: clip(request.ipAddress, 64),
    user_agent: clip(request.userAgent, 500),
    page_url: cleanPageUrl(request.pageUrl),
    site_version: input.siteVersion ?? null,
    recipients: input.recipients,
    partner_list: input.partnerList,
    consents: payload.consents.map((consent) => {
      const field = consentFields.find(
        (item) => item.type === "consent" && item.consentType === consent.consent_type,
      );
      if (field?.type !== "consent") {
        throw new Error(`buildConsentProof: unknown consent ${consent.consent_type}`);
      }
      return {
        type: consent.consent_type,
        granted: consent.granted,
        label: field.label,
        short_text: field.shortText ?? null,
        text: consent.consent_text,
        link: field.link?.href ?? null,
        version: consent.consent_version,
        version_shown: shownVersion(request.shownVersions, field.name),
      };
    }),
  };
}
