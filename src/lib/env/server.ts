import "server-only";

import { z } from "zod";

/**
 * Server-only environment variables.
 *
 * The `server-only` import makes the build fail if any client component
 * imports this file, so secret keys can never end up in the browser bundle.
 *
 * Validation is lazy (called on demand, not at module load) so the app can
 * build and boot before keys are configured, and so the health endpoint can
 * report "not configured" instead of crashing.
 */
const serverEnvSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_SECRET_KEY: z
    .string()
    .min(1)
    .refine((key) => !key.startsWith("sb_publishable_"), {
      message:
        "SUPABASE_SECRET_KEY contains a publishable key. Use the secret key (sb_secret_...) or the legacy service_role key.",
    }),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv() {
  return serverEnvSchema.safeParse({
    SUPABASE_URL: process.env.SUPABASE_URL || undefined,
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY || undefined,
  });
}

export function getServerEnv(): ServerEnv {
  const result = parseServerEnv();
  if (!result.success) {
    throw new Error(
      `Invalid server environment variables:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

/**
 * Meta Conversions API. Optional: without these, server-side tracking is
 * off and leads are still saved. The pixel id is public (it is also used
 * by the browser Pixel); the access token is secret.
 */
const metaEnvSchema = z.object({
  NEXT_PUBLIC_META_PIXEL_ID: z.string().regex(/^\d+$/),
  META_CAPI_ACCESS_TOKEN: z.string().min(20),
  /** From Events Manager > Test events; set only while testing. */
  META_TEST_EVENT_CODE: z.string().min(1).optional(),
});

export type MetaEnv = z.infer<typeof metaEnvSchema>;

/** The Meta settings, or undefined when tracking is not configured. */
export function getMetaEnv(): MetaEnv | undefined {
  const result = metaEnvSchema.safeParse({
    NEXT_PUBLIC_META_PIXEL_ID: process.env.NEXT_PUBLIC_META_PIXEL_ID || undefined,
    META_CAPI_ACCESS_TOKEN: process.env.META_CAPI_ACCESS_TOKEN || undefined,
    META_TEST_EVENT_CODE: process.env.META_TEST_EVENT_CODE || undefined,
  });
  return result.success ? result.data : undefined;
}

/**
 * Meta Marketing API, for ad spend per ad and day (2026-12-17, read only).
 * Optional: without it, the ad spend cron does nothing and the reports
 * show no spend.
 * - META_ADS_ACCESS_TOKEN: a system user token from Business Settings
 *   with the permission ads_read on the ad account (not the Conversions
 *   API token, which cannot read insights).
 * - META_AD_ACCOUNT_ID: the ad account id, digits only (without "act_").
 */
const metaAdsEnvSchema = z.object({
  META_ADS_ACCESS_TOKEN: z.string().min(20),
  META_AD_ACCOUNT_ID: z.string().regex(/^\d{5,30}$/),
});

export type MetaAdsEnv = z.infer<typeof metaAdsEnvSchema>;

export function getMetaAdsEnv(): MetaAdsEnv | undefined {
  const result = metaAdsEnvSchema.safeParse({
    META_ADS_ACCESS_TOKEN: process.env.META_ADS_ACCESS_TOKEN || undefined,
    META_AD_ACCOUNT_ID: process.env.META_AD_ACCOUNT_ID?.replace(/^act_/, "") || undefined,
  });
  return result.success ? result.data : undefined;
}

/**
 * Datafordeler (Danish public registers: addresses, BBR). Optional: without
 * it, lookups are off and users fill in the fields themselves.
 */
const datafordelerEnvSchema = z.object({
  DATAFORDELER_API_KEY: z.string().min(20),
});

export type DatafordelerEnv = z.infer<typeof datafordelerEnvSchema>;

/** The Datafordeler settings, or undefined when not configured. */
export function getDatafordelerEnv(): DatafordelerEnv | undefined {
  const result = datafordelerEnvSchema.safeParse({
    DATAFORDELER_API_KEY: process.env.DATAFORDELER_API_KEY || undefined,
  });
  return result.success ? result.data : undefined;
}

/**
 * A partner's webhook (module 8), per partner and environment. Leads are
 * personal data, so only https is allowed, except localhost for testing.
 */
const partnerWebhookSchema = z.object({
  url: z.url().refine(
    (url) => {
      const { protocol, hostname } = new URL(url);
      return (
        protocol === "https:" ||
        (protocol === "http:" && ["localhost", "127.0.0.1"].includes(hostname))
      );
    },
    { message: "must be https (http only for localhost)" },
  ),
  secret: z.string().min(32),
});

export type PartnerWebhookEnv = z.infer<typeof partnerWebhookSchema>;

function partnerVar(partnerId: string, name: string): string | undefined {
  return process.env[`PARTNER_${partnerId.toUpperCase()}_${name}`] || undefined;
}

/**
 * Where and how to deliver leads to a partner, or undefined when it is not
 * configured in this environment (then deliveries wait and are retried).
 */
export function getPartnerWebhookEnv(
  partnerId: string,
): PartnerWebhookEnv | undefined {
  const result = partnerWebhookSchema.safeParse({
    url: partnerVar(partnerId, "WEBHOOK_URL"),
    secret: partnerVar(partnerId, "WEBHOOK_SECRET"),
  });
  return result.success ? result.data : undefined;
}

/** The key a partner uses to report outcomes, or undefined when not set. */
export function getPartnerApiKey(partnerId: string): string | undefined {
  const key = partnerVar(partnerId, "API_KEY");
  return key && key.length >= 32 ? key : undefined;
}

/**
 * Vercel sends it as `Authorization: Bearer <CRON_SECRET>` on every cron
 * call. Without it the cron endpoint refuses all calls.
 */
export function getCronSecret(): string | undefined {
  const secret = process.env.CRON_SECRET;
  return secret && secret.length >= 16 ? secret : undefined;
}

const motorApiEnvSchema = z.object({ MOTORAPI_API_KEY: z.string().min(10) });

export type MotorApiEnv = z.infer<typeof motorApiEnvSchema>;

/**
 * MotorAPI (license plate lookups, module 6). Optional: without it the
 * plate is not looked up and leads are saved without vehicle data.
 */
export function getMotorApiEnv(): MotorApiEnv | undefined {
  const result = motorApiEnvSchema.safeParse({
    MOTORAPI_API_KEY: process.env.MOTORAPI_API_KEY || undefined,
  });
  return result.success ? result.data : undefined;
}

/**
 * GoHighLevel (follow-up survey, module 9). Optional: without the webhook
 * URL, leads are not sent to GHL; without the secret, the feedback
 * endpoint refuses every call.
 * - GHL_INBOUND_WEBHOOK_URL: the URL of the "Inbound Webhook" trigger of
 *   the follow-up workflow in GHL. Anyone with it can create contacts, so
 *   treat it as a secret.
 * - GHL_FEEDBACK_SECRET: shared secret GHL sends back with the answers
 *   (`?key=` on /api/ghl/feedback). At least 32 characters.
 */
export function getGhlWebhookUrl(): string | undefined {
  const result = z
    .url()
    .refine((value) => value.startsWith("https://"))
    .safeParse(process.env.GHL_INBOUND_WEBHOOK_URL || undefined);
  return result.success ? result.data : undefined;
}

export function getGhlFeedbackSecret(): string | undefined {
  const secret = process.env.GHL_FEEDBACK_SECRET;
  return secret && secret.length >= 32 ? secret : undefined;
}

/**
 * Outgoing e-mail over SMTP (Simply.com by default): leads to partners that
 * receive by e-mail, and alerts when a delivery gives up. Optional: without
 * SMTP_USER and SMTP_PASSWORD no e-mail is sent, e-mail deliveries wait as
 * not_configured, and alerts are only logged.
 */
const smtpEnvSchema = z.object({
  host: z.string().min(1),
  port: z.coerce.number().int().positive(),
  user: z.email(),
  password: z.string().min(1),
  from: z.string().min(3),
});

export type SmtpEnv = z.infer<typeof smtpEnvSchema>;

export function getSmtpEnv(): SmtpEnv | undefined {
  const user = process.env.SMTP_USER || undefined;
  const result = smtpEnvSchema.safeParse({
    host: process.env.SMTP_HOST || "smtp.simply.com",
    port: process.env.SMTP_PORT || "587",
    user,
    password: process.env.SMTP_PASSWORD || undefined,
    from: process.env.MAIL_FROM || (user ? `Bliv Godt Forsikret <${user}>` : undefined),
  });
  return result.success ? result.data : undefined;
}

/**
 * The address a partner that receives leads by e-mail gets them on
 * (PARTNER_<ID>_EMAIL), or undefined when it is not set in this environment.
 */
export function getPartnerEmail(partnerId: string): string | undefined {
  const result = z.email().safeParse(partnerVar(partnerId, "EMAIL"));
  return result.success ? result.data : undefined;
}

/** Where alerts about failed deliveries go (ALERT_EMAIL), if set. */
export function getAlertEmail(): string | undefined {
  const result = z.email().safeParse(process.env.ALERT_EMAIL || undefined);
  return result.success ? result.data : undefined;
}

/**
 * Signs the one-click status links in the partner e-mail
 * (src/lib/delivery/status-link.ts). At least 32 characters. Without it
 * the e-mail has no status buttons and the status page refuses every
 * link. Changing it makes every link already sent invalid.
 */
export function getLeadStatusSecret(): string | undefined {
  const secret = process.env.LEAD_STATUS_SECRET;
  return secret && secret.length >= 32 ? secret : undefined;
}

/**
 * GoHighLevel API (moving the partner's opportunity between pipeline
 * stages). A Private Integration token of the sub-account with the scopes
 * contacts.write, opportunities.readonly and opportunities.write, and the
 * sub-account (location) id. Optional: without them, statuses are saved
 * and sent to Meta, and the opportunities wait (ghl_status pending).
 */
const ghlApiEnvSchema = z.object({
  token: z.string().min(20),
  locationId: z.string().regex(/^[A-Za-z0-9]{10,40}$/),
});

export type GhlApiEnv = z.infer<typeof ghlApiEnvSchema>;

export function getGhlApiEnv(): GhlApiEnv | undefined {
  const result = ghlApiEnvSchema.safeParse({
    token: process.env.GHL_API_TOKEN || undefined,
    locationId: process.env.GHL_LOCATION_ID || undefined,
  });
  return result.success ? result.data : undefined;
}
