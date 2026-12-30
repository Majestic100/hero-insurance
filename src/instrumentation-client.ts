import { initBotId } from "botid/client/core";

import { rememberAttribution } from "./lib/tracking/attribution";
import { CONSENT_COOKIE, parseConsent, readCookie } from "./lib/tracking/consent";
import { rememberGoogleClick } from "./lib/tracking/google-ads";
import { ensureFbp, rememberClickId, storeFbcFromClickId } from "./lib/tracking/meta-ids";

// Keep a Meta click id (?fbclid=) in memory. It is stored as a cookie, and
// in sessionStorage for this tab, only with marketing consent
// (src/lib/tracking/meta-ids.ts). A visitor who already consented keeps a
// new ad click, including across a reload.
rememberClickId();
rememberGoogleClick();
if (parseConsent(readCookie(document.cookie, CONSENT_COOKIE))?.marketing) {
  storeFbcFromClickId();
  ensureFbp();
}
// UTM parameters and landing page (attribution.ts): memory always, and
// sessionStorage only when marketing consent is already granted.
rememberAttribution();

/**
 * Vercel BotID: runs an invisible check in the browser and attaches its
 * result to requests to the protected routes. The server verifies it with
 * checkBotId() (see src/app/api/leads/route.ts). Every route listed here
 * must call checkBotId(), and every route that calls it must be listed.
 *
 * Loaded on Vercel and in `next dev` (where BotID lets everything through).
 * Not loaded in a production build outside Vercel, where it cannot work;
 * see NEXT_PUBLIC_BOTID_ENABLED in next.config.ts.
 */
if (
  process.env.NEXT_PUBLIC_BOTID_ENABLED === "true" ||
  process.env.NODE_ENV === "development"
) {
  initBotId({
    protect: [
      { path: "/api/leads", method: "POST" },
      { path: "/api/postnummer/*", method: "GET" },
      { path: "/api/adresser", method: "GET" },
      { path: "/api/bbr/*", method: "GET" },
      { path: "/api/nummerplade/*", method: "GET" },
    ],
  });
}
