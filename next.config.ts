import type { NextConfig } from "next";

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
