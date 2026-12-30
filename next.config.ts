import type { NextConfig } from "next";

/**
 * Google Ads (owner, 2026-12-30): tag id and label of the "Lead" conversion.
 * Both are public. Defaults only for the live site, so previews, CI and local
 * builds never send conversions to the real account. The Vercel variables of
 * the same name win; NEXT_PUBLIC_GOOGLE_ADS_ID=off switches it off.
 */
const isLiveSite = process.env.VERCEL_ENV === "production";
const googleAdsId =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || (isLiveSite ? "AW-18666435257" : "");
const googleAdsLeadLabel =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || (isLiveSite ? "g763CNjO0tgdELnl7MRF" : "");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  async redirects() {
    return [
      // The car ad page was merged into /bilforsikring (owner, 2026-12-14).
      // Query strings (UTM, fbclid) are passed on.
      { source: "/bil", destination: "/bilforsikring", permanent: true },
    ];
  },
  partialPrefetching: true,
  env: {
    // Vercel BotID only works on Vercel (VERCEL=1 during its builds). A
    // production build run elsewhere (next start in CI and e2e tests) must
    // not load the BotID client, or every protected request fails.
    NEXT_PUBLIC_BOTID_ENABLED: process.env.VERCEL === "1" ? "true" : "false",
    // The price check without real ranges yet: only outside Vercel.
    NEXT_PUBLIC_PRISTJEK_PLACEHOLDERS: process.env.VERCEL === "1" ? "false" : "true",
    // The insurers' terms side by side: a draft, only outside Vercel until the
    // owner and the lawyer have approved it (config/terms-comparison.ts).
    NEXT_PUBLIC_TERMS_COMPARISON: process.env.VERCEL === "1" ? "false" : "true",
    NEXT_PUBLIC_GOOGLE_ADS_ID: googleAdsId,
    NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL: googleAdsLeadLabel,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
