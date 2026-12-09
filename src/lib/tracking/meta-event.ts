import { createHash } from "node:crypto";

import { metaValue } from "@/config/meta-values";

/**
 * Builds a Meta Conversions API event. Pure (no network, no env), so it is
 * unit tested; sending happens in meta-capi.ts. Server only (node:crypto).
 *
 * Contact data is normalized and hashed with SHA-256 as Meta requires; it
 * never leaves the server in clear text. More match keys (name, postal
 * code, city, external id) help Meta tie the lead to the ad that drove it.
 * Form answers (the insurance details) are never sent.
 * https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters
 */

export type MetaLeadInput = {
  /** What the lead is worth in DKK (src/config/meta-values.ts). */
  valueDkk?: number;
  /** The lead's submission_id, also used by the browser Pixel event. */
  eventId: string;
  eventTime: Date;
  /** The page the lead was sent from. */
  sourceUrl: string;
  email: string;
  /** Danish number, 8 digits. */
  phone: string;
  firstName: string;
  lastName: string;
  postalCode: string;
  city: string;
  insuranceTypes: readonly string[];
  fbc?: string;
  fbp?: string;
  ipAddress?: string;
  userAgent?: string;
};

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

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

export type MetaUserInput = {
  /** The lead's submission_id; its hash is the `external_id`. */
  submissionId: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  postalCode: string;
  city: string;
  fbc?: string | null;
  fbp?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
};

/** The hashed match keys, the same for every event about one lead. */
export function buildMetaUserData(input: MetaUserInput) {
  const normalized = normalizeForMeta(input);
  return {
    em: [sha256(normalized.email)],
    ph: [sha256(normalized.phone)],
    fn: [sha256(normalized.firstName)],
    ln: [sha256(normalized.lastName)],
    zp: [sha256(normalized.postalCode)],
    ct: [sha256(normalized.city)],
    country: [sha256("dk")],
    // Our id for the lead, so later events (module 8) match the same person.
    external_id: [sha256(input.submissionId)],
    ...(input.fbc && { fbc: input.fbc }),
    ...(input.fbp && { fbp: input.fbp }),
    ...(input.ipAddress && { client_ip_address: input.ipAddress }),
    ...(input.userAgent && { client_user_agent: input.userAgent }),
  };
}

export function buildMetaLeadEvent(input: MetaLeadInput) {
  return {
    event_name: "Lead",
    event_time: Math.floor(input.eventTime.getTime() / 1000),
    event_id: input.eventId,
    action_source: "website",
    event_source_url: input.sourceUrl,
    user_data: buildMetaUserData({ ...input, submissionId: input.eventId }),
    custom_data: {
      content_category: input.insuranceTypes.join(","),
      ...metaValue(input.valueDkk),
    },
  };
}

export type MetaPageEventInput = {
  eventName: string;
  eventId: string;
  eventTime: Date;
  sourceUrl: string;
  customData?: Record<string, string | number>;
  fbc?: string;
  fbp?: string;
  ipAddress?: string;
  userAgent?: string;
};

/**
 * A browser event (PageView, QuoteStepViewed) sent again by the server with
 * the pixel's event id. There is no contact data yet, so the match keys are
 * the browser's IP, user agent and Meta's cookie ids.
 */
export function buildMetaPageEvent(input: MetaPageEventInput) {
  return {
    event_name: input.eventName,
    event_time: Math.floor(input.eventTime.getTime() / 1000),
    event_id: input.eventId,
    action_source: "website",
    event_source_url: input.sourceUrl,
    user_data: {
      ...(input.fbc && { fbc: input.fbc }),
      ...(input.fbp && { fbp: input.fbp }),
      ...(input.ipAddress && { client_ip_address: input.ipAddress }),
      ...(input.userAgent && { client_user_agent: input.userAgent }),
    },
    ...(input.customData && { custom_data: input.customData }),
  };
}

export type MetaOutcomeInput = MetaUserInput & {
  /** Custom event name, e.g. LeadQuoted. */
  eventName: string;
  /** The page the lead was sent from; with userAgent it makes this a
   *  website event, which Meta can use for conversions and optimization. */
  sourceUrl?: string | null;
  /** The lead's value in DKK, the same as on its Lead event. */
  valueDkk?: number;
  /** The partner's status, e.g. quoted. */
  status: string;
  occurredAt: Date;
};

/**
 * A later stage of the same lead, reported by a partner (module 8). The
 * event id is the lead and the status, so the same stage reported twice
 * (or by two partners) is deduplicated by Meta. Sent by our server with the
 * IP, user agent and page url saved from the browser that sent the lead
 * (with consent), so it is a website event; without them, system_generated.
 */
export function buildMetaOutcomeEvent(input: MetaOutcomeInput) {
  // A website event needs the browser's user agent and page url (Meta's
  // rule for server events); without them it can only be system_generated.
  const website = Boolean(input.userAgent && input.sourceUrl);
  return {
    event_name: input.eventName,
    event_time: Math.floor(input.occurredAt.getTime() / 1000),
    event_id: `${input.submissionId}:${input.status}`,
    action_source: website ? "website" : "system_generated",
    ...(website && { event_source_url: input.sourceUrl }),
    user_data: buildMetaUserData(input),
    custom_data: { lead_status: input.status, ...metaValue(input.valueDkk) },
  };
}

/**
 * A one-line summary of a Conversions API answer for the logs: the event
 * names sent, and Meta's events_received, messages, fbtrace_id and error
 * type/code/subcode. Holds no personal data (no user_data, no event ids).
 */
export function describeMetaResponse(events: readonly object[], body: unknown): string {
  const names = events.map((event) =>
    "event_name" in event && typeof event.event_name === "string" ? event.event_name : "?",
  );
  const answer = (typeof body === "object" && body !== null ? body : {}) as {
    events_received?: unknown;
    messages?: unknown;
    fbtrace_id?: unknown;
    error?: {
      type?: unknown;
      code?: unknown;
      error_subcode?: unknown;
      fbtrace_id?: unknown;
    };
  };
  const parts = [`events=${names.join(",")}`];
  if (answer.events_received !== undefined) {
    parts.push(`events_received=${String(answer.events_received)}`);
  }
  if (Array.isArray(answer.messages) && answer.messages.length > 0) {
    parts.push(`messages=${JSON.stringify(answer.messages)}`);
  }
  if (answer.error) {
    parts.push(
      `error=${String(answer.error.type)}/${String(answer.error.code)}/${String(answer.error.error_subcode)}`,
    );
  }
  const trace = answer.fbtrace_id ?? answer.error?.fbtrace_id;
  if (trace !== undefined) {
    parts.push(`fbtrace_id=${String(trace)}`);
  }
  return parts.join(" ");
}
